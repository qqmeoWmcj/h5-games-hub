#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
mkdir -p _art_ref/raw

echo "==> [1/2] 从官方与维基图库下载 8 张无水印高清实机原图到 _art_ref/raw/ ..."
python3 - << 'PY_EOF'
import json
import os
import re
import ssl
import subprocess
import urllib.parse
import urllib.request

ctx = ssl.create_default_context()
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"

def fetch_text(url, timeout=25):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9,ja;q=0.8"})
    with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
        return resp.read().decode("utf-8", errors="replace")

def download_as_png(url, out_png):
    tmp = out_png + ".tmp"
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Referer": url})
    with urllib.request.urlopen(req, timeout=30, context=ctx) as resp:
        data = resp.read()
    if len(data) < 15000:
        raise ValueError(f"File too small ({len(data)} bytes)")
    with open(tmp, "wb") as f:
        f.write(data)
    info = subprocess.check_output(["sips", "-g", "pixelWidth", "-g", "pixelHeight", tmp], text=True, stderr=subprocess.DEVNULL)
    w_m = re.search(r"pixelWidth:\s*(\d+)", info)
    h_m = re.search(r"pixelHeight:\s*(\d+)", info)
    w, h = (int(w_m.group(1)), int(h_m.group(1))) if (w_m and h_m) else (0, 0)
    if w < 640 or h < 360:
        os.remove(tmp)
        raise ValueError(f"Resolution too small: {w}x{h}")
    subprocess.check_call(["sips", "-s", "format", "png", tmp, "--out", out_png], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    os.remove(tmp)
    return w, h, os.path.getsize(out_png)

def parse_mediawiki_gallery(api_base, page_title, base_host):
    url = f"{api_base}?action=parse&page={urllib.parse.quote(page_title)}&prop=text&format=json"
    data = json.loads(fetch_text(url))
    html = data["parse"]["text"]["*"]
    sec_m = re.search(r'id="Screenshots".*', html, re.S | re.I)
    scope = sec_m.group(0) if sec_m else html
    items = []
    for m in re.finditer(r'<li class="gallerybox"[^>]*>(.*?)</li>', scope, re.S):
        block = m.group(1)
        img_m = re.search(r'<img[^>]+src="([^"]+)"', block)
        file_m = re.search(r'href="/wiki/File:([^"]+)"', block)
        cap_m = re.search(r'<div class="gallerytext">(.*?)</div>', block, re.S)
        cap = re.sub(r'<[^>]+>', '', cap_m.group(1)).strip() if cap_m else ""
        cap = re.sub(r'\s+', ' ', cap)
        fname = urllib.parse.unquote(file_m.group(1)) if file_m else ""
        if not img_m:
            continue
        src = img_m.group(1)
        full = src
        if "/thumb/" in src:
            parts = src.split("/thumb/")
            full = parts[0] + "/" + "/".join(parts[1].split("/")[:-1])
        if full.startswith("//"):
            full = "https:" + full
        elif full.startswith("/"):
            full = base_host + full
        low = (fname + " " + cap).lower()
        if any(bad in low for bad in ["icon", "logo", "box_art", "box art", "artwork", "render", "model", "banner", "title_screen", "title screen", ".gif", ".svg"]):
            continue
        items.append({"url": full, "text": low, "file": fname})
    return items

katfl_items, zelda_items, gameui_urls, nintendo_urls = [], [], [], []

try:
    katfl_items = parse_mediawiki_gallery("https://wikirby.com/w/api.php", "Kirby_and_the_Forgotten_Land/gallery", "https://wikirby.com")
    print(f"  WiKirby KatFL 候选实机图: {len(katfl_items)} 张")
except Exception as e:
    print(f"  [警告] WiKirby 拉取失败: {e}")

try:
    zelda_items = parse_mediawiki_gallery("https://zeldawiki.wiki/w/api.php", "Gallery:Link's_Awakening_(Nintendo_Switch)", "https://zeldawiki.wiki")
    print(f"  ZeldaWiki 织梦岛候选实机图: {len(zelda_items)} 张")
except Exception as e:
    print(f"  [警告] ZeldaWiki 拉取失败: {e}")

try:
    html = fetch_text("https://www.gameuidatabase.com/gameData.php?id=1390")
    seen = set()
    for m in re.finditer(r'uploads/[^"\'\s<>]+\.(?:jpg|jpeg|png|webp)', html, re.I):
        u = "https://www.gameuidatabase.com/" + m.group(0)
        u_full = re.sub(r'_thumb(\.[a-z]+)$', r'\1', u, flags=re.I)
        if u_full not in seen and "boxart" not in u_full.lower() and "logo" not in u_full.lower():
            seen.add(u_full)
            gameui_urls.append(u_full)
    print(f"  Game UI Database 候选图: {len(gameui_urls)} 张")
except Exception as e:
    print(f"  [警告] Game UI Database 拉取失败: {e}")

try:
    html = fetch_text("https://www.nintendo.com/jp/games/switch2/aamqa/index.html")
    for m in re.finditer(r'(?:src|data-src)="([^"]+\.(?:jpg|jpeg|png|webp))"', html, re.I):
        u = m.group(1)
        if u.startswith("/"):
            u = "https://www.nintendo.com" + u
        elif not u.startswith("http"):
            u = "https://www.nintendo.com/jp/games/switch2/aamqa/" + u.lstrip("./")
        if u not in nintendo_urls and not any(b in u.lower() for b in ["logo", "icon", "btn", "nav", "badge"]):
            nintendo_urls.append(u)
    print(f"  Nintendo 官网候选图: {len(nintendo_urls)} 张")
except Exception as e:
    print(f"  [警告] Nintendo 官网拉取失败: {e}")

used_urls = set()

def pick_best(pool, keywords):
    scored = []
    for item in pool:
        if item["url"] in used_urls:
            continue
        score = sum(2 if kw in item["text"] else 0 for kw in keywords)
        if "screenshot" in item["text"] or "ss" in item["file"].lower():
            score += 1
        scored.append((score, item))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [x[1]["url"] for x in scored]

targets = [
    ("A1_far_view.png", pick_best(katfl_items + zelda_items, ["natural plains", "plains", "town", "village", "overworld", "field", "island", "panorama", "beach"])),
    ("A2_ground_grass.png", pick_best(zelda_items + katfl_items, ["grass", "mabe", "path", "road", "woods", "forest", "field", "meadow", "bridge"])),
    ("A3_shadow_light.png", pick_best(katfl_items + zelda_items, ["house", "town", "mall", "building", "ruins", "shop", "street", "village", "plaza"])),
    ("A4_depth_fog.png", pick_best(zelda_items + katfl_items, ["koholint", "mabe", "village", "shore", "plains", "evers", "horizon", "valley", "bridge"])),
    ("B1_hero_scale.png", pick_best(katfl_items, ["kirby", "standing", "town", "plains", "waddle", "stage", "walking"])),
    ("B2_drop_shadow.png", pick_best(katfl_items, ["hover", "jump", "float", "air", "fly", "platform", "leap", "mouthful"])),
    ("B3_star_vfx.png", nintendo_urls + pick_best(katfl_items, ["sword", "fire", "ranger", "crash", "ability", "attack", "battle", "boss", "star", "crystal"])),
    ("B4_hud_ui.png", gameui_urls + pick_best(katfl_items, ["hud", "menu", "map", "ui", "screen"])),
]

missing = []
for fname, candidates in targets:
    out_path = os.path.join("_art_ref/raw", fname)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 15000:
        print(f"  [跳过] {fname} 已存在")
        continue
    ok = False
    for u in candidates[:12]:
        if u in used_urls:
            continue
        try:
            w, h, sz = download_as_png(u, out_path)
            used_urls.add(u)
            print(f"  [成功] {fname}: {w}x{h} ({sz/1024:.1f} KB)")
            ok = True
            break
        except Exception:
            continue
    if not ok:
        print(f"  [缺失] {fname}: 未能自动下载")
        missing.append(fname)

if missing:
    print("  缺失项:", ", ".join(missing))
PY_EOF

echo "==> [2/2] 生成两张 1920x1080 参考拼图板 ..."
swift _art_ref/build_boards.swift
ls -lh _art_ref/ _art_ref/raw/
