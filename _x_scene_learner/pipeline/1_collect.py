#!/usr/bin/env python3
"""第 1 段：合规采集层（Firecrawl 公开索引搜索 + X 官方公开 oEmbed 零额度核验 + 限流降级）。"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

from common import (
    BASE_DIR,
    build_exec_env,
    canonicalize_url,
    content_fingerprint,
    extract_x_meta,
    find_firecrawl_bin,
    image_fingerprint,
    load_json,
    make_run_id,
    now_iso,
    save_json_atomic,
    strip_html,
    today_str,
)

RATE_LIMIT_PATTERNS = ("429", "rate limit", "too many requests", "quota", "insufficient credits", "credit")


def is_rate_limit_msg(msg: str) -> bool:
    low = (msg or "").lower()
    return any(p in low for p in RATE_LIMIT_PATTERNS)


def check_firecrawl_remaining_credits(fc_bin: str, env: dict[str, str], timeout_sec: int) -> int | None:
    try:
        proc = subprocess.run(
            [fc_bin, "credit-usage"],
            capture_output=True,
            text=True,
            timeout=min(timeout_sec, 15),
            env=env,
        )
        m = re.search(r"Remaining Credits:\s*([\d,]+)", proc.stdout or "")
        if m:
            return int(m.group(1).replace(",", ""))
    except Exception:
        return None
    return None


def run_firecrawl_search(
    fc_bin: str,
    query: str,
    limit: int,
    tbs: str | None,
    timeout_sec: int,
    env: dict[str, str],
    send_feedback: bool,
) -> tuple[list[dict[str, Any]], int, dict[str, Any] | None]:
    cmd = [fc_bin, "search", query, "--limit", str(limit), "--json"]
    if tbs:
        cmd.extend(["--tbs", tbs])
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout_sec, env=env)
    except subprocess.TimeoutExpired:
        return [], 0, {"stage": "collect.search", "query": query, "reason": "timeout", "degraded": "skipped_query"}
    except Exception as exc:
        return [], 0, {"stage": "collect.search", "query": query, "reason": str(exc), "degraded": "skipped_query"}

    raw_out = (proc.stdout or "").strip()
    raw_err = (proc.stderr or "").strip()
    if proc.returncode != 0:
        reason = "rate_limited_or_quota" if is_rate_limit_msg(raw_out + " " + raw_err) else f"exit_{proc.returncode}"
        return [], 0, {
            "stage": "collect.search",
            "query": query,
            "reason": reason,
            "detail": (raw_err or raw_out)[:240],
            "degraded": "skipped_query_no_fabrication",
        }

    # 从可能带更新提示框的输出中提取最后一个 JSON 对象
    json_start = raw_out.find("{")
    if json_start < 0:
        return [], 0, {
            "stage": "collect.search",
            "query": query,
            "reason": "non_json_output",
            "detail": raw_out[:200],
            "degraded": "skipped_query",
        }
    try:
        payload = json.loads(raw_out[json_start:])
    except json.JSONDecodeError as exc:
        return [], 0, {
            "stage": "collect.search",
            "query": query,
            "reason": f"json_decode_error: {exc}",
            "degraded": "skipped_query",
        }

    if not payload.get("success"):
        err_msg = str(payload.get("error") or payload)
        reason = "rate_limited_or_quota" if is_rate_limit_msg(err_msg) else "api_returned_false"
        return [], 0, {
            "stage": "collect.search",
            "query": query,
            "reason": reason,
            "detail": err_msg[:240],
            "degraded": "skipped_query_no_fabrication",
        }

    web_results = (payload.get("data") or {}).get("web") or []
    credits_used = int(payload.get("creditsUsed") or 2)
    search_id = payload.get("id")

    if send_feedback and search_id and web_results:
        top_url = web_results[0].get("url", "")
        valuable = json.dumps([{"url": top_url, "reason": "Matched game scene search"}]) if top_url else "[]"
        try:
            subprocess.run(
                [fc_bin, "search-feedback", str(search_id), "--rating", "good", "--valuable-sources", valuable, "--silent"],
                capture_output=True,
                text=True,
                timeout=10,
                env=env,
            )
            credits_used = max(1, credits_used - 1)
        except Exception:
            pass

    return web_results, credits_used, None


def fetch_x_oembed(url: str, endpoint: str, timeout_sec: int) -> tuple[dict[str, Any] | None, str | None]:
    full_url = f"{endpoint}?url={urllib.parse.quote(url, safe='')}"
    req = urllib.request.Request(full_url, headers={"User-Agent": "GrandSceneLearner/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
    except urllib.error.HTTPError as exc:
        if exc.code == 429:
            return None, "oembed_rate_limited_429"
        return None, f"oembed_http_{exc.code}"
    except Exception as exc:
        return None, f"oembed_error: {type(exc).__name__}"

    html_block = data.get("html") or ""
    clean_text = strip_html(html_block)
    # 从 blockquote 末尾日期链接中提取发布日期
    date_match = re.search(r">([A-Z][a-z]+ \d{1,2}, \d{4})</a>\s*</blockquote>", html_block)
    pub_date = date_match.group(1) if date_match else None
    ext_links = re.findall(r'href="(https?://[^"]+)"', html_block)
    ext_links = [u for u in ext_links if "x.com/" not in u and "twitter.com/" not in u]
    return {
        "author_name": data.get("author_name") or "",
        "author_url": canonicalize_url(data.get("author_url") or ""),
        "text": clean_text,
        "published_raw": pub_date,
        "external_links": ext_links[:5],
    }, None


def run_firecrawl_scrape(fc_bin: str, url: str, timeout_sec: int, env: dict[str, str]) -> tuple[str | None, list[str], str | None]:
    try:
        proc = subprocess.run(
            [fc_bin, "scrape", url],
            capture_output=True,
            text=True,
            timeout=timeout_sec,
            env=env,
        )
    except subprocess.TimeoutExpired:
        return None, [], "scrape_timeout"
    except Exception as exc:
        return None, [], f"scrape_error: {exc}"

    out = (proc.stdout or "").strip()
    err = (proc.stderr or "").strip()
    if proc.returncode != 0 or not out:
        reason = "scrape_rate_limited" if is_rate_limit_msg(out + " " + err) else f"scrape_exit_{proc.returncode}"
        return None, [], reason

    img_urls = re.findall(r"!\[[^\]]*\]\((https?://[^)\s]+)\)", out)
    # 去掉首行 Scrape ID 提示
    lines = [ln for ln in out.splitlines() if not ln.startswith("Scrape ID:")]
    return "\n".join(lines)[:3200], img_urls[:8], None


def load_manual_inbox(inbox_path: Path) -> list[str]:
    if not inbox_path.exists():
        return []
    urls: list[str] = []
    for line in inbox_path.read_text(encoding="utf-8").splitlines():
        s = line.strip()
        if not s or s.startswith("#"):
            continue
        if s.startswith("http://") or s.startswith("https://"):
            urls.append(s)
    return urls


def main() -> int:
    parser = argparse.ArgumentParser(description="第 1 段：采集 X 与补充游戏场景拆解来源")
    parser.add_argument("--sources", default=str(BASE_DIR / "pipeline" / "sources.json"))
    parser.add_argument("--state", default=str(BASE_DIR / "pipeline" / "state.json"))
    parser.add_argument("--inbox", default=str(BASE_DIR / "inbox" / "manual_urls.txt"))
    parser.add_argument("--out", default="")
    parser.add_argument("--run-id", default="")
    parser.add_argument("--track", default="")
    parser.add_argument("--max-queries", type=int, default=0)
    parser.add_argument("--max-scrapes", type=int, default=-1)
    parser.add_argument("--tbs", default="")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--simulate-failure", action="store_true", help="模拟限流故障，用于验收降级路径")
    args = parser.parse_args()

    run_id = args.run_id or make_run_id()
    out_path = Path(args.out) if args.out else (BASE_DIR / "runs" / run_id / "1_collected.json")
    sources = load_json(Path(args.sources), {})
    state = load_json(Path(args.state), {})
    policy = sources.get("collection_policy", {})
    tracks = sources.get("tracks", [])
    if not tracks:
        print("ERROR: sources.json 缺少 tracks 配置", file=sys.stderr)
        return 2

    if args.track:
        selected_track = next((t for t in tracks if t["id"] == args.track), tracks[0])
    else:
        cursor = int(state.get("track_cursor") or 0) % len(tracks)
        selected_track = tracks[cursor]

    sub_cursors = state.get("query_sub_cursor") or {}
    q_idx = int(sub_cursors.get(selected_track["id"], 0)) % len(selected_track["queries"])
    max_queries = args.max_queries or int(policy.get("max_queries_per_run") or 1)
    planned_queries = [
        selected_track["queries"][(q_idx + i) % len(selected_track["queries"])]
        for i in range(min(max_queries, len(selected_track["queries"])))
    ]

    tbs = args.tbs or (
        policy.get("incremental_search_tbs", "qdr:d")
        if state.get("last_run_at")
        else policy.get("default_search_tbs", "qdr:w")
    )
    max_scrapes = int(policy.get("max_deep_scrapes_per_run", 2)) if args.max_scrapes < 0 else args.max_scrapes

    started_at = now_iso()
    result: dict[str, Any] = {
        "stage": "1_collect",
        "run_id": run_id,
        "started_at": started_at,
        "finished_at": None,
        "since_timestamp": state.get("last_run_at"),
        "track_id": selected_track["id"],
        "track_label": selected_track["label"],
        "tbs_used": tbs,
        "queries_executed": [],
        "credits_estimated": 0,
        "firecrawl_remaining_credits": None,
        "items": [],
        "failures": [],
        "degraded_events": [],
    }

    if args.dry_run:
        result["planned_queries"] = planned_queries
        result["finished_at"] = now_iso()
        save_json_atomic(out_path, result)
        print(json.dumps({"dry_run": True, "track": selected_track["id"], "queries": planned_queries, "out": str(out_path)}, ensure_ascii=False))
        return 0

    if args.simulate_failure:
        result["failures"].append({
            "stage": "collect.search",
            "query": planned_queries[0],
            "reason": "simulated_rate_limit_429",
            "detail": "验收模拟：上游返回 HTTP 429 Too Many Requests",
            "degraded": "skipped_query_no_fabrication",
        })
        result["degraded_events"].append("检测到限流(429)，已显式记录故障并降级跳过，未编造任何替代内容。")
        result["finished_at"] = now_iso()
        save_json_atomic(out_path, result)
        print(json.dumps({"run_id": run_id, "simulated_failure": True, "items": 0, "failures": 1, "out": str(out_path)}, ensure_ascii=False))
        return 0

    env = build_exec_env()
    fc_bin = find_firecrawl_bin()
    daily_info = state.get("daily_credits") or {}
    used_today = int(daily_info.get("estimated_used") or 0) if daily_info.get("date") == today_str() else 0
    daily_budget = int(policy.get("daily_credit_budget") or 36)
    min_floor = int(policy.get("min_credit_safety_floor") or 50)
    timeout_sec = int(policy.get("firecrawl_timeout_sec") or 45)
    oembed_timeout = int(policy.get("oembed_timeout_sec") or 12)

    raw_candidates: list[dict[str, Any]] = []
    seen_canon: set[str] = set()

    # 1. 读取手动投喂收件箱（0 额度）
    for manual_url in load_manual_inbox(Path(args.inbox)):
        c_url = canonicalize_url(manual_url)
        if c_url and c_url not in seen_canon:
            seen_canon.add(c_url)
            raw_candidates.append({
                "url": c_url,
                "title": "",
                "snippet": "",
                "discovery_source": "manual_inbox",
                "query": "inbox/manual_urls.txt",
            })

    # 2. 检查 Firecrawl 可用性与每日/安全底线配额
    can_use_fc = bool(fc_bin)
    if not fc_bin:
        result["failures"].append({"stage": "collect.init", "reason": "firecrawl_not_found", "degraded": "only_manual_inbox"})
        result["degraded_events"].append("未找到 firecrawl 命令，本轮降级为仅处理手动收件箱。")
    else:
        rem = check_firecrawl_remaining_credits(fc_bin, env, timeout_sec)
        result["firecrawl_remaining_credits"] = rem
        if rem is not None and rem < min_floor:
            can_use_fc = False
            result["degraded_events"].append(f"账户剩余额度({rem})低于安全底线({min_floor})，触发保护性降级跳过付费检索。")
        elif used_today >= daily_budget:
            can_use_fc = False
            result["degraded_events"].append(f"今日已用估算额度({used_today})达到每日预算({daily_budget})，本轮降级跳过检索。")

    if can_use_fc and fc_bin:
        for q in planned_queries:
            if used_today + result["credits_estimated"] >= daily_budget:
                result["degraded_events"].append("达到当日预算上限，停止本轮后续检索。")
                break
            result["queries_executed"].append(q)
            web_rows, credits, err = run_firecrawl_search(
                fc_bin=fc_bin,
                query=q,
                limit=int(policy.get("results_per_query") or 6),
                tbs=tbs,
                timeout_sec=timeout_sec,
                env=env,
                send_feedback=bool(policy.get("send_search_feedback_refund", True)),
            )
            result["credits_estimated"] += credits
            if err:
                result["failures"].append(err)
                result["degraded_events"].append(f"检索降级跳过：{err.get('reason')}")
                continue
            for row in web_rows:
                c_url = canonicalize_url(row.get("url") or "")
                dom = urllib.parse.urlparse(c_url).netloc.lower()
                if not c_url or c_url in seen_canon or dom in ("google.com", "www.google.com"):
                    continue
                seen_canon.add(c_url)
                raw_candidates.append({
                    "url": c_url,
                    "title": (row.get("title") or "").strip(),
                    "snippet": (row.get("description") or "").strip(),
                    "discovery_source": "firecrawl_search",
                    "query": q,
                })

    # 3. 逐条核验正文（X 优先走零额度官方 oEmbed；高价值外链按上限深度读取）
    scrapes_done = 0
    for cand in raw_candidates:
        url = cand["url"]
        x_meta = extract_x_meta(url)
        domain = urllib.parse.urlparse(url).netloc
        author = x_meta["handle"] or domain
        author_url = f"https://x.com/{author.lstrip('@')}" if x_meta["handle"] else ""
        full_text = f"{cand['title']} {cand['snippet']}".strip()
        published_raw = None
        external_links: list[str] = []
        image_urls: list[str] = []
        enrich_method = "search_snippet"

        if x_meta["is_x"] and x_meta["status_id"]:
            oembed, o_err = fetch_x_oembed(url, policy.get("oembed_endpoint", "https://publish.x.com/oembed"), oembed_timeout)
            if oembed:
                author_name = oembed.get("author_name") or ""
                author = f"{author_name} ({x_meta['handle']})".strip() if author_name else (x_meta["handle"] or author)
                author_url = oembed.get("author_url") or author_url
                full_text = oembed.get("text") or full_text
                published_raw = oembed.get("published_raw")
                external_links = oembed.get("external_links") or []
                enrich_method = "x_oembed_free"
            else:
                result["degraded_events"].append(f"X oEmbed 核验失败({o_err})，保留公开索引摘要: {url}")
                if can_use_fc and fc_bin and scrapes_done < max_scrapes and (used_today + result["credits_estimated"] < daily_budget):
                    scraped, imgs, s_err = run_firecrawl_scrape(fc_bin, url, timeout_sec, env)
                    if scraped:
                        scrapes_done += 1
                        result["credits_estimated"] += 1
                        full_text = scraped
                        image_urls.extend(imgs)
                        enrich_method = "firecrawl_scrape_fallback"
                    elif s_err:
                        result["failures"].append({"stage": "collect.scrape", "url": url, "reason": s_err})
        elif not x_meta["is_x"] and can_use_fc and fc_bin and scrapes_done < max_scrapes and (used_today + result["credits_estimated"] < daily_budget):
            scraped, imgs, s_err = run_firecrawl_scrape(fc_bin, url, timeout_sec, env)
            if scraped:
                scrapes_done += 1
                result["credits_estimated"] += 1
                full_text = scraped
                image_urls.extend(imgs)
                enrich_method = "firecrawl_scrape_article"
            elif s_err:
                result["failures"].append({"stage": "collect.scrape", "url": url, "reason": s_err})

        item = {
            "source_url": url,
            "domain": domain,
            "is_x": bool(x_meta["is_x"]),
            "x_status_id": x_meta["status_id"],
            "author": author,
            "author_url": author_url,
            "title": cand["title"],
            "snippet": cand["snippet"],
            "content_text": full_text,
            "published_raw": published_raw,
            "external_links": external_links,
            "image_urls": image_urls,
            "image_fingerprint": image_fingerprint(image_urls),
            "content_fingerprint": content_fingerprint(author, full_text),
            "track_id": selected_track["id"],
            "track_label": selected_track["label"],
            "discovery_source": cand["discovery_source"],
            "enrich_method": enrich_method,
            "fetched_at": now_iso(),
        }
        result["items"].append(item)

    result["finished_at"] = now_iso()
    save_json_atomic(out_path, result)
    print(json.dumps({
        "stage": "1_collect",
        "run_id": run_id,
        "track": selected_track["id"],
        "collected": len(result["items"]),
        "failures": len(result["failures"]),
        "credits_estimated": result["credits_estimated"],
        "out": str(out_path),
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
