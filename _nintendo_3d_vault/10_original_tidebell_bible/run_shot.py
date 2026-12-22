#!/usr/bin/env python3
"""Whitelist-enforced prompt catalog & serial gflow runner for Tidebell Sanctuary."""

from __future__ import annotations

import argparse
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timezone

BASE_DIR = pathlib.Path("/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/10_original_tidebell_bible")
BIBLE_MD = BASE_DIR / "game_bible_and_prompts.md"
CATALOG_JSON = BASE_DIR / "prompts_catalog.json"
MANIFEST_JSON = BASE_DIR / "bible_manifest.json"
VAULT_CONCEPTS = BASE_DIR / "concepts"
ARTIFACT_CONCEPTS = pathlib.Path(
    "/Users/jackma/.gemini/antigravity/brain/646af4e4-6de4-472d-b131-074813b12a42/tidebell_original_concepts"
)
GFLOW_BIN = "/Users/jackma/.local/bin/gflow"
LEGACY_PROJECT_ID = "ecd24147-e812-4a27-a6c0-4f5e71dd99cf"

STATIC_WHITELIST: dict[str, str] = {
    "REF_NAIWA_SHEET": "/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey/art-refs/raw/naiwa_ref_sheet.png",
    "REF_NAIWA_34": "/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey/art-refs/raw/naiwa_ref_2.png",
    "REF_NAIWA_CLOSE": "/Users/jackma/Jackma/H5小游戏合集/h5-naiwa-odyssey/art-refs/raw/nailoong_naiwa.png",
    "REF_CC0_BRICK": "/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_07_close_mossy_brick_pbr.png",
    "REF_CC0_ROCK": "/Users/jackma/Jackma/H5小游戏合集/_nintendo_3d_vault/09_grand_scene_preprod/refs/ref_08_close_moss_rock_blend_pbr.png",
}

FORBIDDEN_REF_SUBSTRINGS = [
    "ref_01_",
    "ref_02_",
    "ref_03_",
    "ref_04_",
    "ref_05_",
    "ref_06_",
    "09_grand_scene_preprod/concepts",
    LEGACY_PROJECT_ID,
]

EXPECTED_SHOTS: list[tuple[str, str, list[str]]] = [
    ("M01", "P0", ["REF_CC0_BRICK", "REF_CC0_ROCK"]),
    ("S01", "P0", ["REF_NAIWA_SHEET", "REF_NAIWA_34", "REF_CC0_BRICK", "REF_CC0_ROCK"]),
    ("S02", "P0", ["REF_NAIWA_SHEET", "REF_NAIWA_34", "REF_NAIWA_CLOSE", "REF_CC0_BRICK", "REF_CC0_ROCK", "SELF_S01"]),
    ("MAT01", "P0", ["REF_CC0_BRICK", "REF_CC0_ROCK"]),
    ("ARC01", "P1", ["SELF_S01", "REF_CC0_BRICK", "REF_CC0_ROCK"]),
    ("CHR01", "P1", ["REF_NAIWA_SHEET", "REF_NAIWA_34", "REF_NAIWA_CLOSE"]),
    ("NPC01", "P1", ["REF_NAIWA_SHEET", "SELF_S01"]),
    ("ENM01", "P1", ["SELF_S01", "REF_CC0_ROCK"]),
    ("BOS01", "P1", ["SELF_S01", "REF_NAIWA_SHEET", "REF_CC0_BRICK"]),
    ("VFX01", "P2", ["REF_NAIWA_SHEET", "SELF_S01"]),
    ("SKN01", "P2", ["REF_NAIWA_SHEET", "REF_NAIWA_34", "REF_NAIWA_CLOSE"]),
    ("WPN01", "P2", ["SELF_S01", "REF_CC0_BRICK"]),
    ("S03", "P2", ["SELF_S01", "REF_NAIWA_SHEET", "REF_CC0_BRICK", "REF_CC0_ROCK"]),
]
SHOT_META = {sid: (batch, refs) for sid, batch, refs in EXPECTED_SHOTS}


def atomic_write_json(path: pathlib.Path, data: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
            f.write("\n")
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)


def parse_bible() -> dict[str, dict[str, object]]:
    text = BIBLE_MD.read_text("utf-8")
    for bad in ("高级感", "电影感", "大片感", "<待补充"):
        if bad in text:
            raise SystemExit(f"ABORT: forbidden placeholder/buzzword found in bible: {bad}")

    pattern = re.compile(
        r"####\s+\[(P[012]-\d+)\]\s+`([A-Z0-9]+)`｜([^\n]+)\n```text\n(.*?)\n```",
        re.DOTALL,
    )
    matches = pattern.findall(text)
    if len(matches) != len(EXPECTED_SHOTS):
        raise SystemExit(f"ABORT: expected {len(EXPECTED_SHOTS)} prompts, found {len(matches)}")

    catalog: dict[str, dict[str, object]] = {}
    for idx, (tag, sid, desc, prompt) in enumerate(matches):
        exp_id, exp_batch, exp_refs = EXPECTED_SHOTS[idx]
        if sid != exp_id:
            raise SystemExit(f"ABORT: order mismatch at #{idx}: got {sid}, expected {exp_id}")
        clean_prompt = prompt.strip()
        if len(clean_prompt) < 800:
            raise SystemExit(f"ABORT: prompt {sid} unexpectedly short ({len(clean_prompt)} chars)")
        catalog[sid] = {
            "id": sid,
            "tag": tag,
            "batch": exp_batch,
            "title": desc.strip(),
            "refKeys": exp_refs,
            "prompt": clean_prompt,
        }

    for key, p in STATIC_WHITELIST.items():
        if not os.path.isfile(p) or os.path.getsize(p) < 10 * 1024:
            raise SystemExit(f"ABORT: missing or tiny whitelist ref {key}: {p}")

    atomic_write_json(CATALOG_JSON, catalog)
    print(f"PARSED OK: {len(catalog)} prompts written to {CATALOG_JSON}; static whitelist verified (5 files).")
    return catalog


def extract_json_payload(stdout: str) -> dict[str, object]:
    decoder = json.JSONDecoder()
    best: dict[str, object] | None = None
    for idx, ch in enumerate(stdout):
        if ch != "{":
            continue
        try:
            obj, _ = decoder.raw_decode(stdout[idx:])
        except json.JSONDecodeError:
            continue
        if isinstance(obj, dict) and ("status" in obj or "images" in obj or "error" in obj):
            best = obj
    if best is None:
        raise RuntimeError(f"Could not locate JSON output in gflow stdout tail:\n{stdout[-1200:]}")
    return best


def run_sips(path: pathlib.Path) -> dict[str, object]:
    out = subprocess.check_output(["sips", "-g", "pixelWidth", "-g", "pixelHeight", "-g", "format", str(path)], text=True)
    w = h = None
    fmt = None
    for ln in out.splitlines():
        if "pixelWidth:" in ln:
            w = int(ln.split(":", 1)[1].strip())
        elif "pixelHeight:" in ln:
            h = int(ln.split(":", 1)[1].strip())
        elif "format:" in ln:
            fmt = ln.split(":", 1)[1].strip()
    if not w or not h or not fmt:
        raise RuntimeError(f"Invalid sips output for {path}: {out}")
    return {"width": w, "height": h, "format": fmt}


def resolve_refs(sid: str, manifest: dict[str, object]) -> list[str]:
    _, ref_keys = SHOT_META[sid]
    resolved: list[str] = []
    allowed_dynamic = manifest.get("selfS01Path")
    allowed_set = set(STATIC_WHITELIST.values())
    if isinstance(allowed_dynamic, str) and allowed_dynamic:
        allowed_set.add(allowed_dynamic)

    for key in ref_keys:
        if key == "SELF_S01":
            if not isinstance(allowed_dynamic, str) or not allowed_dynamic:
                raise SystemExit(f"ABORT: {sid} requires SELF_S01, but manifest['selfS01Path'] is not set yet.")
            if str(VAULT_CONCEPTS) not in allowed_dynamic:
                raise SystemExit(f"ABORT: selfS01Path must live inside {VAULT_CONCEPTS}, got: {allowed_dynamic}")
            path = allowed_dynamic
        else:
            path = STATIC_WHITELIST[key]

        for bad in FORBIDDEN_REF_SUBSTRINGS:
            if bad in path:
                raise SystemExit(f"ABORT FIREWALL: forbidden reference path substring '{bad}' in {path}")
        if path not in allowed_set:
            raise SystemExit(f"ABORT FIREWALL: path not in strict whitelist: {path}")
        if not os.path.isfile(path) or os.path.getsize(path) < 10 * 1024:
            raise SystemExit(f"ABORT: ref missing or too small: {path}")
        resolved.append(path)
    return resolved


def run_single(
    sid: str,
    version: str,
    prompt_override: str | None,
    catalog: dict[str, dict[str, object]],
    *,
    skip_done: bool = False,
) -> None:
    if sid not in catalog:
        raise SystemExit(f"ABORT: unknown shot id {sid}")
    manifest = json.loads(MANIFEST_JSON.read_text("utf-8"))
    if skip_done:
        existing = manifest.get("shots", {}).get(sid, {}).get("versions", {}).get(version)
        if isinstance(existing, dict):
            vp = str(existing.get("vaultPath") or "")
            ap = str(existing.get("artifactPath") or "")
            if vp and ap and os.path.isfile(vp) and os.path.isfile(ap) and os.path.getsize(vp) > 10 * 1024 and os.path.getsize(ap) > 10 * 1024:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] SKIP {sid} ({version}) already done", flush=True)
                return
    project_id = str(manifest.get("flowProjectId") or "")
    if not project_id or project_id == LEGACY_PROJECT_ID:
        raise SystemExit(f"ABORT FIREWALL: invalid or legacy flowProjectId={project_id!r}")

    refs = resolve_refs(sid, manifest)
    prompt = prompt_override.strip() if prompt_override else str(catalog[sid]["prompt"])

    cmd = [
        GFLOW_BIN,
        "-v",
        "image",
        "i2i",
        prompt,
        "--profile",
        "jackma6666",
        "--project",
        project_id,
        "--model",
        "nano2",
        "--aspect",
        "16:9",
        "--count",
        "1",
        "--json",
    ]
    for r in refs:
        cmd.extend(["--ref", r])

    print(f"[{datetime.now().strftime('%H:%M:%S')}] START {sid} ({version}) refs={len(refs)} -> {[os.path.basename(r) for r in refs]}", flush=True)
    t0 = time.time()
    proc = subprocess.run(cmd, capture_output=True, text=True)
    elapsed = round(time.time() - t0, 1)
    combined = (proc.stdout or "") + ("\n" + proc.stderr if proc.stderr else "")
    if (
        proc.returncode != 0
        and "EditorGateMixin.ensure_editor" in combined
        and "TimeoutError" in combined
    ):
        print(
            f"[{datetime.now().strftime('%H:%M:%S')}] RETRY {sid} once after pre-submit ensure_editor TimeoutError",
            flush=True,
        )
        time.sleep(5.0)
        t0 = time.time()
        proc = subprocess.run(cmd, capture_output=True, text=True)
        elapsed = round(time.time() - t0, 1)
        combined = (proc.stdout or "") + ("\n" + proc.stderr if proc.stderr else "")
    if proc.returncode != 0:
        print(f"[{datetime.now().strftime('%H:%M:%S')}] FAIL {sid} ({version}) rc={proc.returncode} in {elapsed}s", flush=True)
        print(combined[-2500:], flush=True)
        raise SystemExit(proc.returncode)

    payload = extract_json_payload(proc.stdout or "")
    if payload.get("status") != "ok":
        print(f"FAIL {sid}: payload status={payload.get('status')}", flush=True)
        print(json.dumps(payload, indent=2, ensure_ascii=False), flush=True)
        raise SystemExit(1)

    warnings = payload.get("warnings") or []
    bad_warn = [w for w in warnings if any(k in str(w) for k in ("echoed_reference", "tiny_file", "aspect_mismatch"))]
    if bad_warn:
        raise SystemExit(f"ABORT: {sid} returned blocking warnings: {bad_warn}")

    images = payload.get("images") or []
    if not images:
        raise SystemExit(f"ABORT: {sid} returned empty images list")
    img = images[0]
    src = pathlib.Path(str(img["local_path"]))
    if not src.is_file() or src.stat().st_size < 10 * 1024:
        raise SystemExit(f"ABORT: output file missing or tiny: {src}")

    ext = src.suffix.lower() or ".jpg"
    VAULT_CONCEPTS.mkdir(parents=True, exist_ok=True)
    ARTIFACT_CONCEPTS.mkdir(parents=True, exist_ok=True)
    dst_vault = VAULT_CONCEPTS / f"{sid}_{version}{ext}"
    dst_art = ARTIFACT_CONCEPTS / f"{sid}_{version}{ext}"
    shutil.copy2(src, dst_vault)
    shutil.copy2(src, dst_art)

    sips_info = run_sips(dst_vault)
    size_bytes = dst_vault.stat().st_size

    # Re-read manifest fresh before writing to avoid clobbering concurrent metadata updates
    manifest = json.loads(MANIFEST_JSON.read_text("utf-8"))
    shots = manifest.setdefault("shots", {})
    entry = shots.setdefault(
        sid,
        {
            "id": sid,
            "batch": catalog[sid]["batch"],
            "title": catalog[sid]["title"],
            "refKeys": catalog[sid]["refKeys"],
            "versions": {},
            "recommendedVersion": version,
        },
    )
    entry["versions"][version] = {
        "version": version,
        "media_name": img.get("media_name"),
        "workflow_id": img.get("workflow_id"),
        "seed": img.get("seed"),
        "sourceLocalPath": str(src),
        "vaultPath": str(dst_vault),
        "artifactPath": str(dst_art),
        "dimensions": sips_info,
        "sizeBytes": size_bytes,
        "refs": refs,
        "route": payload.get("route"),
        "visibility": payload.get("visibility"),
        "warnings": warnings,
        "elapsedSec": elapsed,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    if version == "v1":
        entry["recommendedVersion"] = "v1"
    atomic_write_json(MANIFEST_JSON, manifest)
    print(
        f"[{datetime.now().strftime('%H:%M:%S')}] DONE {sid} ({version}) in {elapsed}s | {sips_info['width']}x{sips_info['height']} {sips_info['format']} {size_bytes//1024}KB | seed={img.get('seed')} | media={img.get('media_name')}",
        flush=True,
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("parse")
    run_p = sub.add_parser("run")
    run_p.add_argument("shot_ids", nargs="+")
    run_p.add_argument("--version", default="v1")
    run_p.add_argument("--prompt-file", default=None)
    run_p.add_argument("--skip-done", action="store_true")

    args = parser.parse_args()
    catalog = parse_bible() if args.cmd == "parse" or not CATALOG_JSON.exists() else json.loads(CATALOG_JSON.read_text("utf-8"))
    if args.cmd == "parse":
        return

    prompt_override = None
    if args.prompt_file:
        if len(args.shot_ids) != 1:
            raise SystemExit("ABORT: --prompt-file only allowed for single shot id")
        prompt_override = pathlib.Path(args.prompt_file).read_text("utf-8")

    for i, sid in enumerate(args.shot_ids):
        if i > 0:
            time.sleep(2.0)
        run_single(sid, args.version, prompt_override, catalog, skip_done=args.skip_done)


if __name__ == "__main__":
    main()
