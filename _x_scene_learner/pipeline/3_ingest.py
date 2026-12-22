#!/usr/bin/env python3
"""第 3 段：结构化沉淀与知识库入库层（强制 7 字段完整 + 幂等去重 + 生成可读索引与主对话速览）。"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

from common import (
    BASE_DIR,
    canonicalize_url,
    load_json,
    now_iso,
    save_json_atomic,
    sha256_text,
)

ENGINE_PATTERNS = {
    "unreal": ("unreal", "ue5", "ue4", "lumen", "nanite"),
    "blender": ("blender", "b3d", "geometry nodes", "cycles", "eevee"),
    "godot": ("godot", "gdscript", "forward plus"),
    "unity": ("unity", "urp", "hdrp", "madewithunity"),
    "threejs_web": ("threejs", "three.js", "webgl", "webgpu", "r3f", "react-three-fiber", "draco", "gltf"),
}

ASPECT_RULES = [
    ("布光与大气纵深", ("lighting", "volumetric", "fog", "atmosphere", "clustered lighting", "lumen", "shadow", "god rays", "布光", "灯光", "体积光", "雾")),
    ("材质与着色表现", ("material", "shader", "pbr", "roughness", "trim sheet", "texture", "toon", "painterly", "材质", "着色器", "贴图")),
    ("体量关系与模块化构图", ("modular", "blockout", "megastructure", "monumental", "scale", "composition", "ruins", "temple", "diorama", "建筑", "体量", "尺度", "模块化", "白模")),
    ("工具插件与管线效率", ("plugin", "addon", "tool", "geometry nodes", "pipeline", "workflow", "course", "lod", "draco", "插件", "工具", "工作流", "流程")),
]


def detect_engines(text_low: str) -> list[str]:
    found = [eng for eng, kws in ENGINE_PATTERNS.items() if any(k in text_low for k in kws)]
    return found or ["general_craft"]


def clean_excerpt(text: str, max_len: int = 120) -> str:
    cleaned = re.sub(r"https?://\S+", "", text or "")
    cleaned = re.sub(r"\s+", " ", cleaned).strip(" -—|:\"'")
    if len(cleaned) > max_len:
        cleaned = cleaned[: max_len - 1].rstrip() + "…"
    return cleaned


def build_what_i_want(item: dict[str, Any], text_low: str) -> str:
    aspects = [label for label, kws in ASPECT_RULES if any(k in text_low for k in kws)]
    aspect_str = "、".join(aspects[:2]) if aspects else "场景制作步骤与视觉构图拆解"
    excerpt = clean_excerpt(item.get("content_text") or item.get("snippet") or item.get("title") or "", 180)
    return f"提取其「{aspect_str}」做法：{excerpt}"


def extract_keywords(item: dict[str, Any], engines: list[str]) -> list[str]:
    kws: list[str] = []
    for k in (item.get("positive_hits") or []) + (item.get("craft_hits") or []):
        if k not in kws:
            kws.append(k)
    for eng in engines:
        if eng != "general_craft" and eng not in kws:
            kws.append(eng)
    return kws[:12]


def build_config_suggestions(
    entry_id: str,
    item: dict[str, Any],
    engines: list[str],
    what_i_want: str,
    keywords: list[str],
    text_low: str,
) -> list[dict[str, Any]]:
    suggestions: list[dict[str, Any]] = []
    src_url = item["source_url"]
    author = item["author"]
    track_id = item.get("track_id") or "universal_monumental_craft"
    asset_type = item.get("asset_type") or "工作流分享"

    # 1. 映射到对应引擎工作流清单
    for eng in engines[:2]:
        suggestions.append({
            "section": "engine_workflows",
            "subsection": eng,
            "key": f"{eng}_{entry_id}",
            "op": "append_unique",
            "value": {
                "entry_id": entry_id,
                "track": track_id,
                "asset_type": asset_type,
                "takeaway": what_i_want,
                "keywords": keywords[:6],
                "source_url": src_url,
                "author": author,
            },
            "rationale": f"来自 {author} 的 {asset_type}，可复用到 {eng} 管线",
            "source_url": src_url,
            "author": author,
            "entry_id": entry_id,
        })

    # 2. 若属于工具与插件线索，写入工具清单建议
    if asset_type == "工具与插件线索":
        suggestions.append({
            "section": "tools_and_plugins",
            "subsection": None,
            "key": f"tool_{entry_id}",
            "op": "append_unique",
            "value": {
                "entry_id": entry_id,
                "engines": engines,
                "summary": what_i_want,
                "source_url": src_url,
                "author": author,
            },
            "rationale": "新发现的工具/插件/引擎特性线索",
            "source_url": src_url,
            "author": author,
            "entry_id": entry_id,
        })

    # 3. 灯光 / 材质倾向映射到 material_and_lighting 或 candidate_parameters
    if any(k in text_low for k in ("volumetric", "fog", "clustered lighting", "lumen", "lighting", "布光", "体积光")):
        val = "强化主光方向性与体积雾层次，保持暗部轮廓可读"
        if "clustered lighting" in text_low:
            val = "在网页 3D / 实时管线中评估 Clustered Lighting 与体积雾分层方案"
        elif "lumen" in text_low:
            val = "利用实时全局光照（Lumen）配合指数高度雾拉出远中近三层纵深"
        suggestions.append({
            "section": "material_and_lighting",
            "subsection": None,
            "key": f"lighting_{track_id}",
            "op": "set_key",
            "value": val,
            "rationale": what_i_want,
            "source_url": src_url,
            "author": author,
            "entry_id": entry_id,
        })

    if any(k in text_low for k in ("trim sheet", "modular", "blockout", "draco", "lod", "geometry nodes", "白模", "模块化")):
        param_val = "优先白模体块与人类尺度参照物定纵深，复用模块化套件与 Trim Sheet 降绘制开销"
        if "draco" in text_low or "threejs" in text_low:
            param_val = "网页 3D 优先 GLB + Draco 压缩与材质合并控 Draw Call"
        suggestions.append({
            "section": "candidate_parameters",
            "subsection": None,
            "key": f"structure_{track_id}",
            "op": "set_key",
            "value": param_val,
            "rationale": what_i_want,
            "source_url": src_url,
            "author": author,
            "entry_id": entry_id,
        })

    return suggestions


def render_index_md(entries: list[dict[str, Any]], visual_items: list[dict[str, Any]]) -> str:
    lines = [
        "# X 游戏场景学习知识库总览",
        "",
        f"- 更新时间：`{now_iso()}`",
        f"- 核心知识库条目：**{len(entries)}** 条（每条均可直接点回原帖核对）",
        f"- 独立视觉素材池：**{len(visual_items)}** 条（纯展示图，不混入工作流规则）",
        "",
        "## 核心知识库条目（按入库倒序）",
        "",
    ]
    if not entries:
        lines.append("_暂无入库条目。_")
    else:
        for e in reversed(entries):
            kws = ", ".join(e.get("keywords") or [])
            lines.extend([
                f"### `{e['entry_id']}` · [{e['asset_type']}] {e['author']}",
                f"- **来源链接**：{e['source_url']}",
                f"- **抓取时间**：`{e['fetched_at']}` ｜ **赛道**：{e.get('track_label') or e.get('track_id')}",
                f"- **我要的是它的什么**：{e['what_i_want']}",
                f"- **可复用关键词**：{kws or '无'}",
                f"- **项目配置建议数**：{len(e.get('config_suggestions') or [])} 项",
                "",
            ])

    lines.extend(["## 独立视觉参考素材池（近期 20 条）", ""])
    if not visual_items:
        lines.append("_暂无视觉素材池记录。_")
    else:
        for v in reversed(visual_items[-20:]):
            lines.append(f"- [{v.get('author')}]({v.get('source_url')}) · {v.get('what_i_want')}（`{v.get('fetched_at')}`）")
    lines.append("")
    return "\n".join(lines)


def render_active_brief_md(
    entries: list[dict[str, Any]],
    visual_items: list[dict[str, Any]],
    pending_diff_path: str | None = None,
    tuning_notes: list[str] | None = None,
) -> str:
    lines = [
        "# 游戏制作主对话速览（最新 X 学习沉淀）",
        "",
        f"- 最近更新：`{now_iso()}` ｜ 核心条目：**{len(entries)}** ｜ 视觉素材池：**{len(visual_items)}**",
        f"- 项目主配置：`_x_scene_learner/project/scene-config.json`",
        f"- 完整知识库：`_x_scene_learner/knowledge/INDEX.md`",
    ]
    if pending_diff_path:
        lines.append(f"- 最新待确认配置预览：`{pending_diff_path}`")
    lines.extend(["", "## 最新 8 条可复用学习要点", ""])
    if not entries:
        lines.append("_暂无条目，等待首轮采集运行。_")
    else:
        for e in reversed(entries[-8:]):
            lines.append(f"- **`{e['entry_id']}` [{e['asset_type']}]** {e['what_i_want']}（[原帖]({e['source_url']}) · {e['author']}）")
    if tuning_notes:
        lines.extend(["", "## 采集源优化提醒", ""])
        for note in tuning_notes:
            lines.append(f"- {note}")
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description="第 3 段：结构化沉淀并写入知识库")
    parser.add_argument("--in", dest="in_path", required=True, help="第 2 段输出的 filtered.json")
    parser.add_argument("--kb", default=str(BASE_DIR / "knowledge" / "entries.json"))
    parser.add_argument("--visual-pool", default=str(BASE_DIR / "knowledge" / "visual-pool.json"))
    parser.add_argument("--index-md", default=str(BASE_DIR / "knowledge" / "INDEX.md"))
    parser.add_argument("--brief-md", default=str(BASE_DIR / "knowledge" / "ACTIVE_BRIEF.md"))
    parser.add_argument("--out", default="")
    args = parser.parse_args()

    filtered_path = Path(args.in_path)
    filtered = load_json(filtered_path, {})
    run_id = filtered.get("run_id") or "manual"
    out_path = Path(args.out) if args.out else (filtered_path.parent / "3_ingested.json")

    kb_path = Path(args.kb)
    vp_path = Path(args.visual_pool)
    kb = load_json(kb_path, {"schema_version": "1.0.0", "updated_at": None, "entries": []})
    vp = load_json(vp_path, {"schema_version": "1.0.0", "updated_at": None, "items": []})

    existing_urls = {canonicalize_url(e.get("source_url") or "") for e in kb["entries"]}
    existing_xids = {str(e.get("x_status_id")) for e in kb["entries"] if e.get("x_status_id")}
    existing_cfps = {e.get("content_fingerprint") for e in kb["entries"] if e.get("content_fingerprint")}

    vp_urls = {canonicalize_url(i.get("source_url") or "") for i in vp["items"]}

    new_entries: list[dict[str, Any]] = []
    new_visuals: list[dict[str, Any]] = []
    duplicate_blocked = 0

    for item in filtered.get("accepted_knowledge") or []:
        url = canonicalize_url(item.get("source_url") or "")
        xid = str(item.get("x_status_id") or "")
        cfp = item.get("content_fingerprint") or ""
        if url in existing_urls or (xid and xid in existing_xids) or (cfp and cfp in existing_cfps):
            duplicate_blocked += 1
            continue

        text_all = f"{item.get('title') or ''} {item.get('snippet') or ''} {item.get('content_text') or ''}"
        text_low = text_all.lower()
        engines = detect_engines(text_low)
        entry_id = f"KB-{sha256_text(url)[:8].upper()}"
        what_i_want = build_what_i_want(item, text_low)
        keywords = extract_keywords(item, engines)
        config_suggestions = build_config_suggestions(entry_id, item, engines, what_i_want, keywords, text_low)

        # 强制 7 个固定核心字段齐全
        record = {
            "entry_id": entry_id,
            "source_url": url,
            "author": item.get("author") or item.get("domain") or "unknown",
            "fetched_at": item.get("fetched_at") or now_iso(),
            "asset_type": item.get("asset_type") or "工作流分享",
            "what_i_want": what_i_want,
            "keywords": keywords,
            "config_suggestions": config_suggestions,
            # 辅助溯源与去重元数据
            "track_id": item.get("track_id"),
            "track_label": item.get("track_label"),
            "engines": engines,
            "x_status_id": item.get("x_status_id"),
            "content_fingerprint": cfp,
            "image_fingerprint": item.get("image_fingerprint"),
            "published_raw": item.get("published_raw"),
            "external_links": item.get("external_links") or [],
            "ai_slop_warnings": item.get("ai_slop_warnings") or [],
            "run_id": run_id,
        }
        kb["entries"].append(record)
        new_entries.append(record)
        existing_urls.add(url)
        if xid:
            existing_xids.add(xid)
        if cfp:
            existing_cfps.add(cfp)

    for item in filtered.get("accepted_visual") or []:
        url = canonicalize_url(item.get("source_url") or "")
        if not url or url in vp_urls or url in existing_urls:
            duplicate_blocked += 1
            continue
        text_all = f"{item.get('title') or ''} {item.get('snippet') or ''} {item.get('content_text') or ''}"
        v_rec = {
            "visual_id": f"VIS-{sha256_text(url)[:8].upper()}",
            "source_url": url,
            "author": item.get("author") or item.get("domain") or "unknown",
            "fetched_at": item.get("fetched_at") or now_iso(),
            "asset_type": "参考图",
            "what_i_want": build_what_i_want(item, text_all.lower()),
            "keywords": (item.get("positive_hits") or [])[:8],
            "track_id": item.get("track_id"),
            "x_status_id": item.get("x_status_id"),
            "content_fingerprint": item.get("content_fingerprint"),
            "image_fingerprint": item.get("image_fingerprint"),
            "run_id": run_id,
        }
        vp["items"].append(v_rec)
        new_visuals.append(v_rec)
        vp_urls.add(url)

    kb["updated_at"] = now_iso()
    vp["updated_at"] = now_iso()
    save_json_atomic(kb_path, kb)
    save_json_atomic(vp_path, vp)

    Path(args.index_md).write_text(render_index_md(kb["entries"], vp["items"]), encoding="utf-8")
    Path(args.brief_md).write_text(render_active_brief_md(kb["entries"], vp["items"]), encoding="utf-8")

    result = {
        "stage": "3_ingest",
        "run_id": run_id,
        "ingested_at": now_iso(),
        "new_knowledge_count": len(new_entries),
        "new_visual_count": len(new_visuals),
        "duplicate_blocked_at_ingest": duplicate_blocked,
        "total_knowledge_entries": len(kb["entries"]),
        "total_visual_items": len(vp["items"]),
        "new_entries": new_entries,
        "new_visuals": new_visuals,
    }
    save_json_atomic(out_path, result)
    print(json.dumps({
        "stage": "3_ingest",
        "run_id": run_id,
        "new_knowledge": len(new_entries),
        "new_visual": len(new_visuals),
        "total_kb": len(kb["entries"]),
        "out": str(out_path),
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
