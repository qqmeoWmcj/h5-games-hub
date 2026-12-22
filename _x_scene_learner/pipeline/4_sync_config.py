#!/usr/bin/env python3
"""第 4 段：项目配置安全回写层（预览 preview → 确认写入 apply --confirm → 一键回滚 rollback --confirm）。"""

from __future__ import annotations

import argparse
import copy
import json
import shutil
import sys
from pathlib import Path
from typing import Any

from common import (
    BASE_DIR,
    load_json,
    make_run_id,
    now_iso,
    save_json_atomic,
    sha256_file,
)


def is_placeholder(val: Any) -> bool:
    if val is None or val == "":
        return True
    if isinstance(val, str) and "<待补充" in val:
        return True
    return False


def compute_preview(entries: list[dict[str, Any]], config: dict[str, Any], run_id: str) -> dict[str, Any]:
    added: list[dict[str, Any]] = []
    modified: list[dict[str, Any]] = []
    removed: list[dict[str, Any]] = []
    conflicts: list[dict[str, Any]] = []

    # 收集本轮对同一 scalar 键的全部建议，检测批内冲突
    scalar_proposals: dict[tuple[str, str], list[dict[str, Any]]] = {}

    for entry in entries:
        for sug in entry.get("config_suggestions") or []:
            sec = sug.get("section")
            sub = sug.get("subsection")
            op = sug.get("op")
            key = sug.get("key")
            val = sug.get("value")

            if op == "append_unique":
                if sec == "engine_workflows":
                    target_list = (config.get("engine_workflows") or {}).get(sub or "general_craft", [])
                    existing_ids = {item.get("entry_id") for item in target_list if isinstance(item, dict)}
                    if isinstance(val, dict) and val.get("entry_id") not in existing_ids:
                        added.append({
                            "path": f"engine_workflows.{sub}",
                            "op": "append_unique",
                            "value": val,
                            "source_url": sug.get("source_url"),
                            "author": sug.get("author"),
                            "rationale": sug.get("rationale"),
                        })
                elif sec == "tools_and_plugins":
                    target_list = config.get("tools_and_plugins") or []
                    existing_ids = {item.get("entry_id") for item in target_list if isinstance(item, dict)}
                    if isinstance(val, dict) and val.get("entry_id") not in existing_ids:
                        added.append({
                            "path": "tools_and_plugins",
                            "op": "append_unique",
                            "value": val,
                            "source_url": sug.get("source_url"),
                            "author": sug.get("author"),
                            "rationale": sug.get("rationale"),
                        })
            elif op == "set_key" and sec and key:
                scalar_proposals.setdefault((sec, key), []).append(sug)

    for (sec, key), sugs in scalar_proposals.items():
        current_sec = config.get(sec) if isinstance(config.get(sec), dict) else {}
        existing_val = current_sec.get(key)
        unique_vals: dict[str, dict[str, Any]] = {}
        for s in sugs:
            v_str = json.dumps(s.get("value"), ensure_ascii=False, sort_keys=True)
            if v_str not in unique_vals:
                unique_vals[v_str] = s

        # 存在多候选冲突，或与既有非占位值冲突 -> 绝不静默覆盖，保留全部候选交由用户裁决
        if len(unique_vals) > 1 or (not is_placeholder(existing_val) and any(s.get("value") != existing_val for s in unique_vals.values())):
            candidates: list[dict[str, Any]] = []
            if not is_placeholder(existing_val):
                candidates.append({
                    "origin": "existing_config",
                    "value": existing_val,
                    "source_url": "project/scene-config.json",
                    "author": "既有项目配置",
                })
            for s in unique_vals.values():
                if s.get("value") != existing_val:
                    candidates.append({
                        "origin": s.get("entry_id"),
                        "value": s.get("value"),
                        "source_url": s.get("source_url"),
                        "author": s.get("author"),
                        "rationale": s.get("rationale"),
                    })
            conflicts.append({
                "path": f"{sec}.{key}",
                "section": sec,
                "key": key,
                "status": "pending_user_decision",
                "candidates": candidates,
            })
        else:
            chosen = next(iter(unique_vals.values()))
            if existing_val == chosen.get("value"):
                continue
            item_change = {
                "path": f"{sec}.{key}",
                "section": sec,
                "key": key,
                "op": "set_key",
                "old_value": existing_val,
                "new_value": chosen.get("value"),
                "source_url": chosen.get("source_url"),
                "author": chosen.get("author"),
                "rationale": chosen.get("rationale"),
            }
            if key not in current_sec:
                added.append(item_change)
            else:
                modified.append(item_change)

    return {
        "diff_id": f"diff_{run_id}",
        "run_id": run_id,
        "generated_at": now_iso(),
        "status": "pending_confirmation",
        "target_config": str(BASE_DIR / "project" / "scene-config.json"),
        "summary": {
            "added": len(added),
            "modified": len(modified),
            "removed": len(removed),
            "conflicts": len(conflicts),
        },
        "added": added,
        "modified": modified,
        "removed": removed,
        "conflicts": conflicts,
        "applied_at": None,
        "snapshot_before_apply": None,
    }


def render_diff_md(diff: dict[str, Any]) -> str:
    s = diff["summary"]
    lines = [
        f"# 项目配置变更预览单（`{diff['diff_id']}`）",
        "",
        f"- 生成时间：`{diff['generated_at']}`",
        f"- 当前状态：**{diff['status']}**（未经确认前绝不会改写项目配置）",
        f"- 变更统计：新增 **{s['added']}** 项 ｜ 修改 **{s['modified']}** 项 ｜ 删除 **{s['removed']}** 项 ｜ 冲突待裁决 **{s['conflicts']}** 项",
        "",
        "## 新增项",
        "",
    ]
    if not diff["added"]:
        lines.append("_无新增项。_")
    else:
        for item in diff["added"]:
            val_preview = item.get("new_value") if "new_value" in item else (item.get("value") or {}).get("takeaway") or (item.get("value") or {}).get("summary")
            lines.append(f"- **`{item['path']}`**：{val_preview}（来源：{item.get('author')} · {item.get('source_url')}）")

    lines.extend(["", "## 修改项", ""])
    if not diff["modified"]:
        lines.append("_无修改项。_")
    else:
        for item in diff["modified"]:
            lines.append(f"- **`{item['path']}`**：`{item.get('old_value')}` → `{item.get('new_value')}`（来源：{item.get('author')} · {item.get('source_url')}）")

    lines.extend(["", "## 冲突候选（保留全部，待您裁决）", ""])
    if not diff["conflicts"]:
        lines.append("_无冲突项。_")
    else:
        for c in diff["conflicts"]:
            lines.append(f"### `{c['path']}`")
            for idx, cand in enumerate(c["candidates"], 1):
                lines.append(f"- 候选 {idx}（{cand.get('author')} · {cand.get('source_url')}）：{cand.get('value')}")

    lines.extend([
        "",
        "## 确认写入与回滚方式",
        "",
        f"- 确认写入：`python3 _x_scene_learner/pipeline/4_sync_config.py --mode apply --diff _x_scene_learner/knowledge/pending-diffs/{diff['diff_id']}.json --confirm`",
        "- 一键回滚：`python3 _x_scene_learner/pipeline/4_sync_config.py --mode rollback --latest --confirm`",
        "",
    ])
    return "\n".join(lines)


def apply_diff(diff_path: Path, config_path: Path, snapshots_dir: Path, confirmed: bool) -> int:
    if not confirmed:
        print("REFUSED: 必须显式传入 --confirm 才能写入项目配置（禁止静默覆盖）。", file=sys.stderr)
        return 2
    diff = load_json(diff_path)
    if not diff:
        print(f"ERROR: 找不到预览单 {diff_path}", file=sys.stderr)
        return 2
    if diff.get("status") == "applied":
        print(json.dumps({"skipped": True, "reason": "diff_already_applied", "diff_id": diff.get("diff_id")}, ensure_ascii=False))
        return 0

    config = load_json(config_path)
    if not config:
        print(f"ERROR: 找不到项目配置文件 {config_path}", file=sys.stderr)
        return 2

    # 写入前创建不可变回滚快照
    snapshots_dir.mkdir(parents=True, exist_ok=True)
    snap_name = f"scene-config_{make_run_id()}_before_{diff['diff_id']}.json"
    snap_path = snapshots_dir / snap_name
    shutil.copy2(config_path, snap_path)
    pre_hash = sha256_file(snap_path)

    manifest_path = snapshots_dir / "manifest.json"
    manifest = load_json(manifest_path, {"snapshots": []})
    manifest["snapshots"].append({
        "snapshot_file": str(snap_path),
        "created_at": now_iso(),
        "before_diff_id": diff["diff_id"],
        "sha256": pre_hash,
    })
    save_json_atomic(manifest_path, manifest)

    updated = copy.deepcopy(config)
    applied_counts = {"added": 0, "modified": 0, "conflicts_recorded": 0}

    for item in diff.get("added") or []:
        if item.get("op") == "append_unique":
            path_parts = item["path"].split(".")
            if path_parts[0] == "engine_workflows" and len(path_parts) == 2:
                eng = path_parts[1]
                updated.setdefault("engine_workflows", {}).setdefault(eng, [])
                existing_ids = {x.get("entry_id") for x in updated["engine_workflows"][eng] if isinstance(x, dict)}
                if item["value"].get("entry_id") not in existing_ids:
                    updated["engine_workflows"][eng].append(item["value"])
                    applied_counts["added"] += 1
            elif item["path"] == "tools_and_plugins":
                updated.setdefault("tools_and_plugins", [])
                existing_ids = {x.get("entry_id") for x in updated["tools_and_plugins"] if isinstance(x, dict)}
                if item["value"].get("entry_id") not in existing_ids:
                    updated["tools_and_plugins"].append(item["value"])
                    applied_counts["added"] += 1
        elif item.get("op") == "set_key":
            updated.setdefault(item["section"], {})[item["key"]] = item["new_value"]
            applied_counts["added"] += 1

    for item in diff.get("modified") or []:
        if item.get("op") == "set_key":
            updated.setdefault(item["section"], {})[item["key"]] = item["new_value"]
            applied_counts["modified"] += 1

    if diff.get("conflicts"):
        updated.setdefault("pending_conflicts", [])
        existing_c_paths = {c.get("path") for c in updated["pending_conflicts"] if isinstance(c, dict)}
        for c in diff["conflicts"]:
            if c["path"] not in existing_c_paths:
                updated["pending_conflicts"].append(c)
                applied_counts["conflicts_recorded"] += 1

    updated["last_synced_at"] = now_iso()
    updated["last_applied_diff"] = diff["diff_id"]
    save_json_atomic(config_path, updated)
    post_hash = sha256_file(config_path)

    diff["status"] = "applied"
    diff["applied_at"] = now_iso()
    diff["snapshot_before_apply"] = str(snap_path)
    save_json_atomic(diff_path, diff)
    md_path = diff_path.with_suffix(".md")
    md_path.write_text(render_diff_md(diff), encoding="utf-8")

    print(json.dumps({
        "stage": "4_sync_config",
        "mode": "apply",
        "diff_id": diff["diff_id"],
        "applied_counts": applied_counts,
        "snapshot": str(snap_path),
        "pre_sha256": pre_hash,
        "post_sha256": post_hash,
    }, ensure_ascii=False))
    return 0


def rollback_config(config_path: Path, snapshots_dir: Path, snapshot_arg: str, use_latest: bool, confirmed: bool) -> int:
    if not confirmed:
        print("REFUSED: 回滚需显式传入 --confirm。", file=sys.stderr)
        return 2
    manifest = load_json(snapshots_dir / "manifest.json", {"snapshots": []})
    snaps = manifest.get("snapshots") or []

    if snapshot_arg:
        snap_path = Path(snapshot_arg)
        expected_hash = next((s.get("sha256") for s in snaps if s.get("snapshot_file") == str(snap_path)), None)
    elif use_latest and snaps:
        last_snap = snaps[-1]
        snap_path = Path(last_snap["snapshot_file"])
        expected_hash = last_snap.get("sha256")
    else:
        print("ERROR: 没有可用的回滚快照。", file=sys.stderr)
        return 2

    if not snap_path.exists():
        print(f"ERROR: 快照文件不存在 {snap_path}", file=sys.stderr)
        return 2

    before_rb_hash = sha256_file(config_path) if config_path.exists() else None
    shutil.copy2(snap_path, config_path)
    restored_hash = sha256_file(config_path)
    verified = (expected_hash is None) or (restored_hash == expected_hash)

    # 若对应预览单存在，将其状态改回 rolled_back 以便后续重新确认写入
    matched_snap = next((s for s in snaps if s.get("snapshot_file") == str(snap_path)), None)
    if matched_snap and matched_snap.get("before_diff_id"):
        diff_file = BASE_DIR / "knowledge" / "pending-diffs" / f"{matched_snap['before_diff_id']}.json"
        if diff_file.exists():
            d_obj = load_json(diff_file)
            if d_obj:
                d_obj["status"] = "rolled_back"
                save_json_atomic(diff_file, d_obj)
                diff_file.with_suffix(".md").write_text(render_diff_md(d_obj), encoding="utf-8")

    rb_log_path = BASE_DIR / "logs" / "rollback_history.json"
    rb_log = load_json(rb_log_path, {"events": []})
    rb_log["events"].append({
        "rolled_back_at": now_iso(),
        "snapshot_used": str(snap_path),
        "hash_before_rollback": before_rb_hash,
        "hash_after_rollback": restored_hash,
        "hash_matches_snapshot": verified,
    })
    save_json_atomic(rb_log_path, rb_log)

    print(json.dumps({
        "stage": "4_sync_config",
        "mode": "rollback",
        "snapshot_used": str(snap_path),
        "restored_sha256": restored_hash,
        "hash_verified": verified,
    }, ensure_ascii=False))
    return 0 if verified else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="第 4 段：项目配置预览、确认写入与一键回滚")
    parser.add_argument("--mode", choices=["preview", "apply", "rollback"], default="preview")
    parser.add_argument("--in", dest="in_path", default="", help="preview 模式：第 3 段输出的 ingested.json")
    parser.add_argument("--config", default=str(BASE_DIR / "project" / "scene-config.json"))
    parser.add_argument("--diffs-dir", default=str(BASE_DIR / "knowledge" / "pending-diffs"))
    parser.add_argument("--snapshots-dir", default=str(BASE_DIR / "project" / "snapshots"))
    parser.add_argument("--diff", default="", help="apply 模式：待确认的 diff json 路径")
    parser.add_argument("--snapshot", default="", help="rollback 模式：指定快照路径")
    parser.add_argument("--latest", action="store_true", help="rollback 模式：回滚到最新快照")
    parser.add_argument("--confirm", action="store_true", help="apply/rollback 必填确认闸门")
    args = parser.parse_args()

    config_path = Path(args.config)
    snapshots_dir = Path(args.snapshots_dir)

    if args.mode == "preview":
        if not args.in_path:
            print("ERROR: preview 模式必须传入 --in <3_ingested.json>", file=sys.stderr)
            return 2
        ingested = load_json(Path(args.in_path), {})
        run_id = ingested.get("run_id") or make_run_id()
        config = load_json(config_path, {})
        diff = compute_preview(ingested.get("new_entries") or [], config, run_id)
        diffs_dir = Path(args.diffs_dir)
        diffs_dir.mkdir(parents=True, exist_ok=True)
        diff_json_path = diffs_dir / f"{diff['diff_id']}.json"
        diff_md_path = diffs_dir / f"{diff['diff_id']}.md"
        save_json_atomic(diff_json_path, diff)
        diff_md_path.write_text(render_diff_md(diff), encoding="utf-8")
        print(json.dumps({
            "stage": "4_sync_config",
            "mode": "preview",
            "diff_id": diff["diff_id"],
            "summary": diff["summary"],
            "diff_json": str(diff_json_path),
            "diff_md": str(diff_md_path),
            "config_modified": False,
        }, ensure_ascii=False))
        return 0

    if args.mode == "apply":
        if not args.diff:
            print("ERROR: apply 模式必须传入 --diff <diff.json>", file=sys.stderr)
            return 2
        return apply_diff(Path(args.diff), config_path, snapshots_dir, args.confirm)

    return rollback_config(config_path, snapshots_dir, args.snapshot, args.latest, args.confirm)


if __name__ == "__main__":
    raise SystemExit(main())
