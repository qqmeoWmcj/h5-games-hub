#!/usr/bin/env python3
"""第 2 段：三判过滤与三重去重层（相关性 / 链接+作者+指纹去重 / 信息密度分流）。"""

from __future__ import annotations

import argparse
import json
import re
from collections import Counter
from pathlib import Path
from typing import Any

from common import (
    BASE_DIR,
    canonicalize_url,
    load_json,
    now_iso,
    parse_dt,
    save_json_atomic,
)

BREAKDOWN_DOMAINS = {"80.lv", "gamesartist.co.uk", "www.artstation.com", "artstation.com", "behance.net"}
TOOL_SIGNALS = ("plugin", "addon", "add-on", "tool", "extension", "library", "engine update", "new feature", "release", "volumetric fire", "clustered lighting", "插件", "工具", "新特性")
TUTORIAL_SIGNALS = ("tutorial", "course", "guide", "how to", "blog", "article", "breakdown", "learn to", "教程", "长文", "拆解", "课程")
WORKFLOW_SIGNALS = ("workflow", "pipeline", "modular", "trim sheet", "lighting", "shader", "geometry nodes", "blockout", "pbr", "roughness", "fog", "lumen", "nanite", "draco", "lod", "工作流", "布光", "材质", "节点", "白模")


def match_keywords(text_low: str, keywords: list[str]) -> list[str]:
    hits: list[str] = []
    for kw in keywords:
        k = kw.lower().strip()
        if not k:
            continue
        if re.search(r"[a-z0-9]", k) and len(k) <= 4 and " " not in k:
            if re.search(rf"\b{re.escape(k)}\b", text_low):
                hits.append(kw)
        elif k in text_low:
            hits.append(kw)
    return hits


def classify_asset_type(text_low: str, domain: str, craft_hits: list[str]) -> str:
    if any(s in text_low for s in TOOL_SIGNALS):
        return "工具与插件线索"
    if domain in BREAKDOWN_DOMAINS or any(s in text_low for s in TUTORIAL_SIGNALS):
        return "教程长帖"
    if any(s in text_low for s in WORKFLOW_SIGNALS) or craft_hits:
        return "工作流分享"
    return "参考图"


def main() -> int:
    parser = argparse.ArgumentParser(description="第 2 段：三判过滤与去重")
    parser.add_argument("--in", dest="in_path", required=True, help="第 1 段输出的 collected.json")
    parser.add_argument("--kb", default=str(BASE_DIR / "knowledge" / "entries.json"))
    parser.add_argument("--visual-pool", default=str(BASE_DIR / "knowledge" / "visual-pool.json"))
    parser.add_argument("--sources", default=str(BASE_DIR / "pipeline" / "sources.json"))
    parser.add_argument("--state", default=str(BASE_DIR / "pipeline" / "state.json"))
    parser.add_argument("--out", default="")
    args = parser.parse_args()

    collected_path = Path(args.in_path)
    collected = load_json(collected_path, {})
    run_id = collected.get("run_id") or "manual"
    out_path = Path(args.out) if args.out else (collected_path.parent / "2_filtered.json")

    kb = load_json(Path(args.kb), {"entries": []})
    vpool = load_json(Path(args.visual_pool), {"items": []})
    sources = load_json(Path(args.sources), {})
    state = load_json(Path(args.state), {})
    rules = sources.get("filter_rules", {})

    existing_urls: set[str] = set()
    existing_xids: set[str] = set()
    existing_cfps: set[str] = set()
    existing_ifps: set[str] = set()

    for rec in (kb.get("entries") or []) + (vpool.get("items") or []):
        if rec.get("source_url"):
            existing_urls.add(canonicalize_url(rec["source_url"]))
        if rec.get("x_status_id"):
            existing_xids.add(str(rec["x_status_id"]))
        if rec.get("content_fingerprint"):
            existing_cfps.add(rec["content_fingerprint"])
        if rec.get("image_fingerprint"):
            existing_ifps.add(rec["image_fingerprint"])

    last_run_dt = parse_dt(state.get("last_run_at"))
    min_rel = int(rules.get("min_relevance_score") or 2)
    pos_kws = rules.get("strong_positive_keywords") or []
    craft_kws = rules.get("craft_signal_keywords") or []
    vis_kws = rules.get("visual_showcase_keywords") or []
    reject_kws = rules.get("hard_reject_keywords") or []
    slop_kws = rules.get("ai_slop_warning_keywords") or []

    accepted_knowledge: list[dict[str, Any]] = []
    accepted_visual: list[dict[str, Any]] = []
    skipped: list[dict[str, Any]] = []
    skip_counts: Counter[str] = Counter()

    batch_urls: set[str] = set()
    batch_xids: set[str] = set()
    batch_cfps: set[str] = set()
    batch_ifps: set[str] = set()

    for item in collected.get("items") or []:
        url = canonicalize_url(item.get("source_url") or "")
        xid = str(item.get("x_status_id") or "")
        cfp = item.get("content_fingerprint") or ""
        ifp = item.get("image_fingerprint")
        text = f"{item.get('title') or ''} {item.get('snippet') or ''} {item.get('content_text') or ''}".strip()
        text_low = text.lower()
        domain = (item.get("domain") or "").lower()

        def do_skip(reason: str, note: str) -> None:
            skip_counts[reason] += 1
            skipped.append({
                "source_url": url,
                "author": item.get("author"),
                "skip_reason": reason,
                "note": note,
            })

        # 判 0：内容可达与非空校验
        if not url or len(text) < 20:
            do_skip("unreachable_or_empty", "链接缺失或正文过短/不可达")
            continue

        # 判 1：三重去重（链接 / X帖子ID / 作者+内容指纹 / 图像指纹）
        if url in existing_urls or url in batch_urls:
            do_skip("duplicate_url", "来源链接已收录")
            continue
        if xid and (xid in existing_xids or xid in batch_xids):
            do_skip("duplicate_x_status_id", "X 帖子 ID 已收录")
            continue
        if cfp and (cfp in existing_cfps or cfp in batch_cfps):
            do_skip("duplicate_content_fingerprint", "作者与正文指纹重复")
            continue
        if ifp and (ifp in existing_ifps or ifp in batch_ifps):
            do_skip("duplicate_image_fingerprint", "图像链接指纹重复")
            continue

        # 增量时间戳检查：仅在存在明确发布日期且严格早于上次运行日期 2 天前（防跨时区日级误杀）时记为历史旧帖
        # 说明：X 搜索索引存在数小时延迟，因此日级以内的新发现交给三重去重把关，严格更早的历史老帖在非首次全量时拦截
        pub_dt = parse_dt(item.get("published_raw"))
        if last_run_dt and pub_dt and item.get("discovery_source") != "manual_inbox":
            if (last_run_dt - pub_dt).days > 14 and not item.get("external_links"):
                do_skip("older_than_incremental_window", f"发布日期 {item.get('published_raw')} 早于增量窗口")
                continue

        # 判 2：相关性检查（硬过滤噪音 + 正向得分）
        reject_hits = match_keywords(text_low, reject_kws)
        if reject_hits:
            do_skip("hard_reject_noise_or_promo", f"命中过滤词: {', '.join(reject_hits[:3])}")
            continue

        # 跳过无具体帖子的纯个人主页链接
        if item.get("is_x") and not xid:
            do_skip("profile_page_not_post", "仅为主页链接，无具体单帖可回溯")
            continue

        pos_hits = match_keywords(text_low, pos_kws)
        if len(pos_hits) < min_rel:
            do_skip("irrelevant_to_game_scene", f"相关性得分不足({len(pos_hits)}/{min_rel})")
            continue

        # 判 3：信息密度分流（核心知识库 vs 纯视觉素材池 vs 纯情绪跳过）
        craft_hits = match_keywords(text_low, craft_kws)
        vis_hits = match_keywords(text_low, vis_kws)
        slop_hits = match_keywords(text_low, slop_kws)
        asset_type = classify_asset_type(text_low, domain, craft_hits)

        enriched = dict(item)
        enriched["source_url"] = url
        enriched["asset_type"] = asset_type
        enriched["relevance_score"] = len(pos_hits)
        enriched["positive_hits"] = pos_hits[:12]
        enriched["craft_hits"] = craft_hits[:10]
        enriched["ai_slop_warnings"] = slop_hits

        has_actionable_craft = (
            len(craft_hits) >= 1
            or domain in BREAKDOWN_DOMAINS
            or bool(item.get("external_links"))
            or asset_type in ("教程长帖", "工作流分享", "工具与插件线索")
        )

        batch_urls.add(url)
        if xid:
            batch_xids.add(xid)
        if cfp:
            batch_cfps.add(cfp)
        if ifp:
            batch_ifps.add(ifp)

        if has_actionable_craft:
            enriched["route"] = "knowledge"
            accepted_knowledge.append(enriched)
        elif vis_hits:
            enriched["asset_type"] = "参考图"
            enriched["route"] = "visual_pool"
            accepted_visual.append(enriched)
        else:
            do_skip("pure_emotion_or_low_info", "缺乏可提炼制作方法且非明确视觉参考展示")

    total_in = len(collected.get("items") or [])
    result = {
        "stage": "2_filter",
        "run_id": run_id,
        "processed_at": now_iso(),
        "track_id": collected.get("track_id"),
        "track_label": collected.get("track_label"),
        "stats": {
            "total_collected": total_in,
            "dedup_new_total": len(accepted_knowledge) + len(accepted_visual),
            "accepted_knowledge": len(accepted_knowledge),
            "accepted_visual_pool": len(accepted_visual),
            "skipped_total": len(skipped),
            "hit_rate": round((len(accepted_knowledge) + len(accepted_visual)) / total_in, 3) if total_in else 0.0,
        },
        "skip_reason_counts": dict(skip_counts),
        "accepted_knowledge": accepted_knowledge,
        "accepted_visual": accepted_visual,
        "skipped": skipped,
    }
    save_json_atomic(out_path, result)
    print(json.dumps({
        "stage": "2_filter",
        "run_id": run_id,
        "stats": result["stats"],
        "skip_reason_counts": result["skip_reason_counts"],
        "out": str(out_path),
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
