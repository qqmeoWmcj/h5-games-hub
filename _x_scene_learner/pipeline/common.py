#!/usr/bin/env python3
"""公共工具模块：路径、上海时区时间、原子读写、URL规范化与指纹去重。"""

from __future__ import annotations

import hashlib
import html
import json
import os
import re
import shutil
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

BASE_DIR = Path(__file__).resolve().parent.parent
SHANGHAI_TZ = timezone(timedelta(hours=8))

TRACKING_QUERY_KEYS = {
    "s", "t", "lang", "ref_src", "ref_url", "utm_source", "utm_medium",
    "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid",
}

EXTRA_BIN_DIRS = [
    "/Users/jackma/.hermes/node/bin",
    "/Users/jackma/.local/bin",
    "/opt/homebrew/bin",
    "/usr/local/bin",
]


def now_shanghai() -> datetime:
    return datetime.now(SHANGHAI_TZ)


def now_iso() -> str:
    return now_shanghai().isoformat(timespec="seconds")


def today_str() -> str:
    return now_shanghai().strftime("%Y-%m-%d")


def make_run_id() -> str:
    return now_shanghai().strftime("%Y%m%d_%H%M%S")


def parse_dt(value: str | None) -> datetime | None:
    if not value or not isinstance(value, str):
        return None
    raw = value.strip()
    if not raw:
        return None
    try:
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=SHANGHAI_TZ)
        return dt.astimezone(SHANGHAI_TZ)
    except ValueError:
        pass
    for fmt in ("%B %d, %Y", "%b %d, %Y", "%Y-%m-%d"):
        try:
            dt = datetime.strptime(raw, fmt).replace(tzinfo=SHANGHAI_TZ)
            return dt
        except ValueError:
            continue
    return None


def load_json(path: Path, default: Any = None) -> Any:
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def save_json_atomic(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(dir=str(path.parent), suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")
        os.replace(tmp_name, path)
    except Exception:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def canonicalize_url(raw_url: str) -> str:
    if not raw_url:
        return ""
    url = raw_url.strip()
    if not url:
        return ""
    parsed = urlparse(url)
    scheme = (parsed.scheme or "https").lower()
    netloc = parsed.netloc.lower()
    if netloc in ("twitter.com", "www.twitter.com", "mobile.twitter.com", "mobile.x.com", "www.x.com"):
        netloc = "x.com"
    path = re.sub(r"/+", "/", parsed.path).rstrip("/")
    kept_query = [
        (k, v) for k, v in parse_qsl(parsed.query, keep_blank_values=False)
        if k.lower() not in TRACKING_QUERY_KEYS
    ]
    query = urlencode(kept_query)
    return urlunparse((scheme, netloc, path, "", query, ""))


def extract_x_meta(url: str) -> dict[str, str | None]:
    canon = canonicalize_url(url)
    parsed = urlparse(canon)
    if parsed.netloc != "x.com":
        return {"is_x": False, "handle": None, "status_id": None}
    m = re.match(r"^/([A-Za-z0-9_]{1,30})/status/(\d+)", parsed.path)
    if m:
        return {"is_x": True, "handle": f"@{m.group(1)}", "status_id": m.group(2)}
    m_profile = re.match(r"^/([A-Za-z0-9_]{1,30})$", parsed.path)
    if m_profile:
        return {"is_x": True, "handle": f"@{m_profile.group(1)}", "status_id": None}
    return {"is_x": True, "handle": None, "status_id": None}


def strip_html(raw_html: str) -> str:
    text = re.sub(r"<br\s*/?>", "\n", raw_html, flags=re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def content_fingerprint(author: str, text: str) -> str:
    norm_author = re.sub(r"\s+", "", (author or "").lower())
    norm_text = re.sub(r"https?://\S+", "", (text or "").lower())
    norm_text = re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "", norm_text)
    return sha256_text(f"{norm_author}|{norm_text[:280]}")[:24]


def image_fingerprint(image_urls: list[str]) -> str | None:
    cleaned = sorted({canonicalize_url(u) for u in image_urls if u})
    if not cleaned:
        return None
    return sha256_text("|".join(cleaned))[:24]


def build_exec_env() -> dict[str, str]:
    env = os.environ.copy()
    existing = env.get("PATH", "")
    parts = [d for d in EXTRA_BIN_DIRS if os.path.isdir(d)]
    if existing:
        parts.append(existing)
    env["PATH"] = ":".join(parts)
    return env


def find_firecrawl_bin() -> str | None:
    env = build_exec_env()
    return shutil.which("firecrawl", path=env["PATH"])
