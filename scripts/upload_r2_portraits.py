#!/usr/bin/env python3
"""
Fast concurrent uploader for `portraits/*.webp` + `portraits/manifest.json` to Cloudflare R2
via the official Cloudflare R2 REST API (zero external dependencies beyond `requests`).

Usage (PowerShell):
    $env:CLOUDFLARE_API_TOKEN = "your_r2_edit_api_token"
    python -X utf8 scripts/upload_r2_portraits.py

Optional flags:
    --workers 12      Concurrent upload threads (default: 10)
    --force           Re-upload files even if already present on R2
    --only-manifest   Upload only manifest.json
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.parse import quote

import requests

ROOT = Path(__file__).resolve().parent.parent
PORTRAITS_DIR = ROOT / "portraits"

ACCOUNT_ID = "6d617be2905bb01290cdd61c39f9e141"
BUCKET_NAME = "blades-portraits"
KEY_PREFIX = "portraits"
PUBLIC_BASE = "https://img.qiioseven7.kdns.fr"
API_BASE = f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/r2/buckets/{BUCKET_NAME}"


def list_existing_objects(session: requests.Session) -> dict[str, int]:
    """Return {object_key: size_bytes} for all objects currently in R2 under KEY_PREFIX."""
    existing: dict[str, int] = {}
    cursor = None
    while True:
        params = {"prefix": f"{KEY_PREFIX}/", "per_page": 1000}
        if cursor:
            params["cursor"] = cursor
        resp = session.get(f"{API_BASE}/objects", params=params, timeout=30)
        if not resp.ok:
            print(f"[WARN] Could not list existing R2 objects ({resp.status_code}); will upload all files.")
            return {}
        data = resp.json()
        items = data.get("result") or []
        if isinstance(items, dict):
            items = items.get("objects") or []
        for obj in items:
            k = obj.get("key")
            if k:
                existing[k] = int(obj.get("size") or 0)
        info = data.get("result_info") or {}
        if info.get("is_truncated") and info.get("cursor"):
            cursor = info["cursor"]
        else:
            break
    return existing


def upload_one(token: str, fp: Path, object_key: str) -> tuple[str, bool, str]:
    url = f"{API_BASE}/objects/{quote(object_key, safe='/')}"
    suf = fp.suffix.lower()
    ctype = (
        "application/json; charset=utf-8" if suf == ".json"
        else ("image/jpeg" if suf in (".jpg", ".jpeg") else "image/webp")
    )
    payload = fp.read_bytes()
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": ctype,
        "Content-Length": str(len(payload)),
    }
    if fp.name == "manifest.json":
        headers["Cache-Control"] = "no-cache, no-store, must-revalidate, max-age=0"
    for attempt in range(1, 4):
        try:
            r = requests.put(url, headers=headers, data=payload, timeout=60)
            if r.ok:
                return (object_key, True, "")
            if r.status_code in (429, 500, 502, 503, 504) and attempt < 3:
                time.sleep(1.5 * attempt)
                continue
            return (object_key, False, f"HTTP {r.status_code}: {r.text[:160]}")
        except Exception as exc:
            if attempt < 3:
                time.sleep(1.5 * attempt)
                continue
            return (object_key, False, str(exc))
    return (object_key, False, "max retries exceeded")


def main() -> int:
    parser = argparse.ArgumentParser(description="Upload portraits/ to Cloudflare R2")
    parser.add_argument("--workers", type=int, default=10, help="Concurrent upload threads (default: 10)")
    parser.add_argument("--force", action="store_true", help="Re-upload even if size matches remote R2")
    parser.add_argument("--only-manifest", action="store_true", help="Upload only manifest.json")
    parser.add_argument("--only-avatars", action="store_true", help="Upload only portraits/avatars/*.jpg + manifest.json")
    parser.add_argument("--only-prefix", type=str, default="", help="Upload only portraits matching prefix (e.g. cuipj) + its avatar + manifest.json")
    args = parser.parse_args()

    token = os.environ.get("CLOUDFLARE_API_TOKEN", "").strip()
    if not token:
        env_file = ROOT / ".env.r2"
        if env_file.is_file():
            for raw_line in env_file.read_text(encoding="utf-8").splitlines():
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                if k.strip() == "CLOUDFLARE_API_TOKEN":
                    token = v.strip().strip('"').strip("'")
                    break
    if not token:
        print(
            "[ERROR] Missing CLOUDFLARE_API_TOKEN environment variable.\n"
            "Create a Cloudflare API Token with 'Workers R2 Storage: Edit' permission, then run:\n"
            '  $env:CLOUDFLARE_API_TOKEN = "<your_token>"\n'
            "  python -X utf8 scripts/upload_r2_portraits.py",
            file=sys.stderr,
        )
        return 1

    if not PORTRAITS_DIR.is_dir():
        print(f"[ERROR] Missing directory: {PORTRAITS_DIR}", file=sys.stderr)
        return 1

    avatars_dir = PORTRAITS_DIR / "avatars"
    if args.only_manifest:
        files = [PORTRAITS_DIR / "manifest.json"]
    elif args.only_prefix:
        pref = args.only_prefix.strip().lower()
        files = sorted(PORTRAITS_DIR.glob(f"{pref}_*.webp"))
        av_fp = avatars_dir / f"{pref}.jpg"
        if av_fp.is_file():
            files.append(av_fp)
        manifest_fp = PORTRAITS_DIR / "manifest.json"
        if manifest_fp.is_file():
            files.append(manifest_fp)
    elif args.only_avatars:
        files = sorted(avatars_dir.glob("*.jpg")) if avatars_dir.is_dir() else []
        manifest_fp = PORTRAITS_DIR / "manifest.json"
        if manifest_fp.is_file():
            files.append(manifest_fp)
    else:
        files = sorted(PORTRAITS_DIR.glob("*.webp"))
        if avatars_dir.is_dir():
            files.extend(sorted(avatars_dir.glob("*.jpg")))
        manifest_fp = PORTRAITS_DIR / "manifest.json"
        if manifest_fp.is_file():
            files.append(manifest_fp)

    session = requests.Session()
    session.headers["Authorization"] = f"Bearer {token}"

    existing = {} if args.force else list_existing_objects(session)
    queue: list[tuple[Path, str]] = []
    skipped = 0
    for fp in files:
        rel_key = fp.relative_to(PORTRAITS_DIR).as_posix()
        key = f"{KEY_PREFIX}/{rel_key}"
        if not args.force and fp.name != "manifest.json" and existing.get(key) == fp.stat().st_size:
            skipped += 1
            continue
        queue.append((fp, key))

    total = len(queue)
    print(f"[INFO] Target R2 bucket: {BUCKET_NAME} ({PUBLIC_BASE}/{KEY_PREFIX}/)")
    print(f"[INFO] Total local files: {len(files)} | Skipped (already synced): {skipped} | To upload: {total}")
    if total == 0:
        print("[PASS] Everything is already up to date on Cloudflare R2!")
        return 0

    t0 = time.time()
    ok = 0
    failed: list[tuple[str, str]] = []
    with ThreadPoolExecutor(max_workers=max(1, min(20, args.workers))) as ex:
        futs = {ex.submit(upload_one, token, fp, key): key for fp, key in queue}
        for i, fut in enumerate(as_completed(futs), 1):
            key, success, err = fut.result()
            if success:
                ok += 1
            else:
                failed.append((key, err))
            if i % 50 == 0 or i == total:
                elapsed = time.time() - t0
                rate = i / max(0.1, elapsed)
                print(f"  [{i}/{total}] ok={ok} fail={len(failed)} ({rate:.1f} files/s, {elapsed:.1f}s)")

    if failed:
        print(f"[FAIL] {len(failed)} uploads failed (showing first 10):", file=sys.stderr)
        for k, err in failed[:10]:
            print(f"  - {k}: {err}", file=sys.stderr)
        return 1

    print(f"[PASS] Uploaded {ok} files to R2 in {time.time() - t0:.1f}s!")
    print(f"       Verify manifest: {PUBLIC_BASE}/{KEY_PREFIX}/manifest.json")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
