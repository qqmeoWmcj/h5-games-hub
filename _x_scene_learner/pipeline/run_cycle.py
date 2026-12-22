#!/usr/bin/env python3
"""单轮全流程调度器：串联 1_collect -> 2_filter -> 3_ingest -> 4_sync_config(preview)，维护增量状态、运行日志与低命中自调建议。"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path
from typing import Any

from common import (
    BASE_DIR,
    load_json,
    make_run_id,
    now_iso,
    save_json_atomic,
    today_str,
)


def run_stage(cmd: list[str]) -> tuple[int, str, str]:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    return proc.returncode, (proc.stdout or "").strip(), (proc.stderr or "").strip()


def build_tuning_recommendations(state: dict[str, Any], sources: dict[str, Any]) -> list[str]:
    cfg = sources.get("adaptive_tuning") or {}
    zero_thresh = int(cfg.get("zero_new_streak_threshold") or 3)
    hit_thresh = float(cfg.get("low_hit_rate_threshold") or 0.2)
    win = int(cfg.get("rolling_window_runs") or 5)

    recs: list[str] = []
    streak = int(state.get("consecutive_zero_new_runs") or 0)
    recent = (state.get("recent_runs") or [])[-win:]
    avg_hit = round(sum(r.get("hit_rate", 0.0) for r in recent) / len(recent), 3) if recent else 1.0

    if streak >= zero_thresh:
        recs.append(
            f"已连续 {streak} 轮无新增入库：建议在 pipeline/sources.json 中把时间窗临时放宽到 qdr:w，并补充 2–3 个新的细分环境美术师账号或中文关键词（如「场景白模」「风格化着色器」「关卡灯光拆解」）。"
        )
    if len(recent) >= 3 and avg_hit < hit_thresh:
        recs.append(
            f"近 {len(recent)} 轮平均命中率偏低（{avg_hit:.1%} < {hit_thresh:.0%}）：建议检查日志中的跳过原因分布，收紧高噪音关键词并向 inbox/manual_urls.txt 补充高质种子帖。"
        )
    return recs


def append_history_md(log_entry: dict[str, Any], history_path: Path) -> None:
    history_path.parent.mkdir(parents=True, exist_ok=True)
    if not history_path.exists():
        history_path.write_text("# 自动化学习流水线运行日志\n\n", encoding="utf-8")

    skip_dist = ", ".join(f"{k}:{v}" for k, v in (log_entry.get("skip_reason_counts") or {}).items()) or "无"
    fail_cnt = len(log_entry.get("failures") or [])
    deg_cnt = len(log_entry.get("degraded_events") or [])
    diff_sum = log_entry.get("config_preview_summary") or {}
    lines = [
        f"## `{log_entry['run_id']}` · {log_entry['finished_at']} · 赛道：{log_entry['track_label']}",
        f"- **抓取条数**：{log_entry['collected_count']} ｜ **去重后新增**：{log_entry['dedup_new_count']} ｜ **入库**：核心 {log_entry['ingested_knowledge_count']} + 视觉池 {log_entry['ingested_visual_count']}",
        f"- **跳过原因分布**：{skip_dist}",
        f"- **失败与降级项**：失败 {fail_cnt} 项 / 降级提示 {deg_cnt} 项（估算消耗额度：{log_entry['credits_estimated']}）",
        f"- **配置变更状态**：仅生成预览（未自动改写项目配置）→ 新增 {diff_sum.get('added', 0)} / 修改 {diff_sum.get('modified', 0)} / 冲突 {diff_sum.get('conflicts', 0)}（`{log_entry.get('pending_diff_md')}`）",
    ]
    if log_entry.get("tuning_recommendations"):
        lines.append("- **关键词与账号调整建议**：" + "；".join(log_entry["tuning_recommendations"]))
    lines.append("")
    with history_path.open("a", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


def main() -> int:
    parser = argparse.ArgumentParser(description="运行一轮完整的 X 场景学习流水线（仅预览配置，不自动覆盖）")
    parser.add_argument("--track", default="", help="可选：指定赛道 ID")
    parser.add_argument("--tbs", default="", help="可选：覆盖搜索时间窗（如 qdr:d / qdr:w）")
    parser.add_argument("--max-queries", type=int, default=0)
    parser.add_argument("--max-scrapes", type=int, default=-1)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--simulate-failure", action="store_true")
    args = parser.parse_args()

    py = sys.executable
    pipe_dir = BASE_DIR / "pipeline"
    sources_path = pipe_dir / "sources.json"
    state_path = pipe_dir / "state.json"
    run_id = make_run_id()
    run_dir = BASE_DIR / "runs" / run_id
    run_dir.mkdir(parents=True, exist_ok=True)

    c_out = run_dir / "1_collected.json"
    f_out = run_dir / "2_filtered.json"
    i_out = run_dir / "3_ingested.json"

    cmd1 = [py, str(pipe_dir / "1_collect.py"), "--run-id", run_id, "--out", str(c_out)]
    if args.track:
        cmd1.extend(["--track", args.track])
    if args.tbs:
        cmd1.extend(["--tbs", args.tbs])
    if args.max_queries > 0:
        cmd1.extend(["--max-queries", str(args.max_queries)])
    if args.max_scrapes >= 0:
        cmd1.extend(["--max-scrapes", str(args.max_scrapes)])
    if args.dry_run:
        cmd1.append("--dry-run")
    if args.simulate_failure:
        cmd1.append("--simulate-failure")

    rc1, out1, err1 = run_stage(cmd1)
    if rc1 != 0:
        print(f"Stage 1 failed: {err1 or out1}", file=sys.stderr)
        return rc1

    if args.dry_run:
        print(out1)
        return 0

    rc2, out2, err2 = run_stage([py, str(pipe_dir / "2_filter.py"), "--in", str(c_out), "--out", str(f_out)])
    if rc2 != 0:
        print(f"Stage 2 failed: {err2 or out2}", file=sys.stderr)
        return rc2

    rc3, out3, err3 = run_stage([py, str(pipe_dir / "3_ingest.py"), "--in", str(f_out), "--out", str(i_out)])
    if rc3 != 0:
        print(f"Stage 3 failed: {err3 or out3}", file=sys.stderr)
        return rc3

    rc4, out4, err4 = run_stage([py, str(pipe_dir / "4_sync_config.py"), "--mode", "preview", "--in", str(i_out)])
    if rc4 != 0:
        print(f"Stage 4 failed: {err4 or out4}", file=sys.stderr)
        return rc4

    collected = load_json(c_out, {})
    filtered = load_json(f_out, {})
    ingested = load_json(i_out, {})
    preview_meta = json.loads(out4) if out4.startswith("{") else {}

    sources = load_json(sources_path, {})
    state = load_json(state_path, {})
    tracks = sources.get("tracks") or []

    # 仅在非模拟故障时推进轮转游标与增量时间戳
    finished_at = now_iso()
    new_total = int(ingested.get("new_knowledge_count") or 0) + int(ingested.get("new_visual_count") or 0)
    if not args.simulate_failure:
        state["last_run_at"] = finished_at
        state["last_run_id"] = run_id
        state["total_runs"] = int(state.get("total_runs") or 0) + 1
        if tracks:
            tid = collected.get("track_id")
            sub = state.setdefault("query_sub_cursor", {})
            if tid:
                sub[tid] = int(sub.get(tid) or 0) + max(1, len(collected.get("queries_executed") or []))
            state["track_cursor"] = (int(state.get("track_cursor") or 0) + 1) % len(tracks)

        daily = state.setdefault("daily_credits", {"date": today_str(), "estimated_used": 0})
        if daily.get("date") != today_str():
            daily["date"] = today_str()
            daily["estimated_used"] = 0
        daily["estimated_used"] = int(daily.get("estimated_used") or 0) + int(collected.get("credits_estimated") or 0)

        if new_total == 0:
            state["consecutive_zero_new_runs"] = int(state.get("consecutive_zero_new_runs") or 0) + 1
        else:
            state["consecutive_zero_new_runs"] = 0

        hit_rate = float((filtered.get("stats") or {}).get("hit_rate") or 0.0)
        recent = state.setdefault("recent_runs", [])
        recent.append({"run_id": run_id, "at": finished_at, "new_total": new_total, "hit_rate": hit_rate})
        state["recent_runs"] = recent[-12:]
        save_json_atomic(state_path, state)

    tuning_recs = build_tuning_recommendations(state, sources)

    # 刷新主对话速览，附带最新非空待确认预览单与自调建议（避免空轮次覆盖已有待确认单）
    kb = load_json(BASE_DIR / "knowledge" / "entries.json", {"entries": []})
    vp = load_json(BASE_DIR / "knowledge" / "visual-pool.json", {"items": []})
    diff_md_rel = ""
    if preview_meta.get("diff_md"):
        try:
            diff_md_rel = str(Path(preview_meta["diff_md"]).relative_to(BASE_DIR.parent))
        except ValueError:
            diff_md_rel = preview_meta["diff_md"]

    active_pending_md = diff_md_rel
    p_sum = preview_meta.get("summary") or {}
    if sum(int(p_sum.get(k) or 0) for k in ("added", "modified", "removed", "conflicts")) == 0:
        diffs_dir = BASE_DIR / "knowledge" / "pending-diffs"
        for dj in sorted(diffs_dir.glob("diff_*.json"), reverse=True):
            d_obj = load_json(dj, {})
            if d_obj.get("status") in ("pending_confirmation", "rolled_back"):
                ds = d_obj.get("summary") or {}
                if sum(int(ds.get(k) or 0) for k in ("added", "modified", "removed", "conflicts")) > 0:
                    try:
                        active_pending_md = str(dj.with_suffix(".md").relative_to(BASE_DIR.parent))
                    except ValueError:
                        active_pending_md = str(dj.with_suffix(".md"))
                    break

    # 直接导入第 3 段渲染函数刷新 ACTIVE_BRIEF.md
    sys.path.insert(0, str(pipe_dir))
    import importlib
    mod3 = importlib.import_module("3_ingest")
    (BASE_DIR / "knowledge" / "ACTIVE_BRIEF.md").write_text(
        mod3.render_active_brief_md(kb["entries"], vp["items"], active_pending_md, tuning_recs),
        encoding="utf-8",
    )

    log_entry = {
        "run_id": run_id,
        "started_at": collected.get("started_at"),
        "finished_at": finished_at,
        "since_timestamp": collected.get("since_timestamp"),
        "track_id": collected.get("track_id"),
        "track_label": collected.get("track_label"),
        "collected_count": len(collected.get("items") or []),
        "dedup_new_count": int((filtered.get("stats") or {}).get("dedup_new_total") or 0),
        "ingested_knowledge_count": int(ingested.get("new_knowledge_count") or 0),
        "ingested_visual_count": int(ingested.get("new_visual_count") or 0),
        "skip_reason_counts": filtered.get("skip_reason_counts") or {},
        "failures": collected.get("failures") or [],
        "degraded_events": collected.get("degraded_events") or [],
        "credits_estimated": int(collected.get("credits_estimated") or 0),
        "firecrawl_remaining_credits": collected.get("firecrawl_remaining_credits"),
        "config_applied": False,
        "config_preview_summary": preview_meta.get("summary") or {},
        "pending_diff_json": preview_meta.get("diff_json"),
        "pending_diff_md": diff_md_rel,
        "tuning_recommendations": tuning_recs,
    }
    log_path = BASE_DIR / "logs" / f"run_{run_id}.json"
    save_json_atomic(log_path, log_entry)
    append_history_md(log_entry, BASE_DIR / "logs" / "history.md")

    print(json.dumps(log_entry, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
