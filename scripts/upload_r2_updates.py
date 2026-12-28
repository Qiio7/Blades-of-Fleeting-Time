#!/usr/bin/env python3
"""
Upload `updates/*.json` (latest.json + versioned manifests + differential patches)
to Cloudflare R2 via the official Cloudflare R2 REST API.

Usage (PowerShell):
    $env:CLOUDFLARE_API_TOKEN = "your_r2_edit_api_token"
    python -X utf8 scripts/upload_r2_updates.py

Optional:
    - Or save `CLOUDFLARE_API_TOKEN=...` into local gitignored `.env.r2`
    - Pass `--force` to re-upload versioned files even if size already matches R2
      (`latest.json` is ALWAYS re-uploaded with no-cache headers)
"""
from __future__ import annotations

import argparse
import os
import sys
import time
from pathlib import Path
from urllib.parse import quote

import requests

ROOT = Path(__file__).resolve().parent.parent
UPDATES_DIR = ROOT / "updates"

ACCOUNT_ID = "6d617be2905bb01290cdd61c39f9e141"
BUCKET_NAME = "blades-portraits"
KEY_PREFIX = "updates"
PUBLIC_BASE = "https://img.qiioseven7.kdns.fr"
API_BASE = f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/r2/buckets/{BUCKET_NAME}"


def load_token() -> str:
    tok = os.environ.get("CLOUDFLARE_API_TOKEN", "").strip()
    if tok:
        return tok
    env_file = ROOT / ".env.r2"
    if env_file.is_file():
        for raw_line in env_file.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            if k.strip() == "CLOUDFLARE_API_TOKEN":
                return v.strip().strip('"').strip("'")
    return ""


def list_existing_objects(session: requests.Session) -> dict[str, int]:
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


def is_immutable_patch(fp: Path) -> bool:
    """Only `from-to.json` differential patch files are immutable; `latest.json` and `{build}.json` manifests change on every release."""
    return "-" in fp.stem


def upload_one(token: str, fp: Path, object_key: str) -> tuple[bool, str]:
    url = f"{API_BASE}/objects/{quote(object_key, safe='/')}"
    payload = fp.read_bytes()
    cache_control = (
        "public, max-age=31536000, immutable"
        if is_immutable_patch(fp)
        else "no-cache, no-store, must-revalidate, max-age=0"
    )
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": cache_control,
        "Content-Length": str(len(payload)),
    }
    for attempt in range(1, 4):
        try:
            r = requests.put(url, headers=headers, data=payload, timeout=60)
            if r.ok:
                return True, ""
            if r.status_code in (429, 500, 502, 503, 504) and attempt < 3:
                time.sleep(1.5 * attempt)
                continue
            return False, f"HTTP {r.status_code}: {r.text[:180]}"
        except Exception as exc:
            if attempt < 3:
                time.sleep(1.5 * attempt)
                continue
            return False, str(exc)
    return False, "max retries exceeded"


def delete_one(token: str, object_key: str) -> tuple[bool, str]:
    url = f"{API_BASE}/objects/{quote(object_key, safe='/')}"
    headers = {"Authorization": f"Bearer {token}"}
    for attempt in range(1, 4):
        try:
            r = requests.delete(url, headers=headers, timeout=60)
            if r.ok or r.status_code == 404:
                return True, ""
            if r.status_code in (429, 500, 502, 503, 504) and attempt < 3:
                time.sleep(1.5 * attempt)
                continue
            return False, f"HTTP {r.status_code}: {r.text[:180]}"
        except Exception as exc:
            if attempt < 3:
                time.sleep(1.5 * attempt)
                continue
            return False, str(exc)
    return False, "max retries exceeded"


def main() -> int:
    parser = argparse.ArgumentParser(description="Upload updates/ to Cloudflare R2")
    parser.add_argument("--force", action="store_true", help="Re-upload all files even if size matches remote R2")
    parser.add_argument("--prune", action="store_true", help="Delete remote obsolete updates/*-*.json patches not present locally")
    args = parser.parse_args()

    token = load_token()
    if not token:
        print(
            "[ERROR] Missing CLOUDFLARE_API_TOKEN (set env var or create local .env.r2).\n"
            '  $env:CLOUDFLARE_API_TOKEN = "<your_token>"\n'
            "  python -X utf8 scripts/upload_r2_updates.py",
            file=sys.stderr,
        )
        return 1

    if not UPDATES_DIR.is_dir():
        print(f"[ERROR] Missing directory: {UPDATES_DIR}", file=sys.stderr)
        return 1

    all_files = sorted(UPDATES_DIR.rglob("*.json"))
    # Upload versioned patches & manifests FIRST, and latest.json files LAST so clients never see a dangling pointer!
    ordered = [f for f in all_files if f.name != "latest.json"]
    ordered.extend([f for f in all_files if f.name == "latest.json"])

    session = requests.Session()
    session.headers["Authorization"] = f"Bearer {token}"
    existing = {} if args.force else list_existing_objects(session)

    queue: list[tuple[Path, str]] = []
    skipped = 0
    for fp in ordered:
        rel_posix = fp.relative_to(UPDATES_DIR).as_posix()
        key = f"{KEY_PREFIX}/{rel_posix}"
        if not args.force and is_immutable_patch(fp) and existing.get(key) == fp.stat().st_size:
            skipped += 1
            continue
        queue.append((fp, key))

    print(f"[INFO] Target R2 bucket: {BUCKET_NAME} ({PUBLIC_BASE}/{KEY_PREFIX}/)")
    print(f"[INFO] Local files: {len(ordered)} | Skipped: {skipped} | To upload: {len(queue)}")

    t0 = time.time()
    for fp, key in queue:
        ok, err = upload_one(token, fp, key)
        if not ok:
            print(f"[FAIL] {key}: {err}", file=sys.stderr)
            return 1
        print(f"  [OK] {key} ({fp.stat().st_size:,} bytes)")

    latest_targets = [f for f in all_files if f.name == "latest.json"]
    print(f"[PASS] Uploaded {len(queue)} files in {time.time() - t0:.1f}s!")

    if args.prune:
        local_keys = {f"{KEY_PREFIX}/{f.relative_to(UPDATES_DIR).as_posix()}" for f in ordered}
        remote_map = list_existing_objects(session) if args.force else existing
        stale = sorted(
            (k, sz)
            for k, sz in remote_map.items()
            if k not in local_keys
            and k.startswith(f"{KEY_PREFIX}/")
            and k.endswith(".json")
            and is_immutable_patch(Path(k))
        )
        freed = 0
        for key, sz in stale:
            ok, err = delete_one(token, key)
            if not ok:
                print(f"[FAIL] DELETE {key}: {err}", file=sys.stderr)
                return 1
            freed += sz
        print(f"[PRUNE] Deleted {len(stale)} obsolete remote patches under {KEY_PREFIX}/ ({freed / 1048576:.1f} MB freed).")

    for lfp in latest_targets:
        rel_posix = lfp.relative_to(UPDATES_DIR).as_posix()
        verify_url = f"{PUBLIC_BASE}/{KEY_PREFIX}/{rel_posix}?t={int(time.time())}"
        try:
            vr = requests.get(verify_url, timeout=15)
            if vr.ok:
                j = vr.json()
                print(
                    f"       Public check OK: {PUBLIC_BASE}/{KEY_PREFIX}/{rel_posix}"
                    f" -> channel={j.get('channel', 'stable')} build={j.get('build')} version={j.get('version')}"
                )
            else:
                print(f"[WARN] Public check returned HTTP {vr.status_code}: {verify_url}")
        except Exception as exc:
            print(f"[WARN] Public check failed for {rel_posix}: {exc}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
