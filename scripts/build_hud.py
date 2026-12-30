#!/usr/bin/env python3
"""
Modular bundler for `src/frontend/hud/` -> `src/frontend/hud_liunianxia.js`.

Usage:
    python -X utf8 scripts/build_hud.py          # Bundle modules into src/frontend/hud_liunianxia.js
    python -X utf8 scripts/build_hud.py --check  # Fail non-zero if hud_liunianxia.js is out of sync
"""
from __future__ import annotations

import argparse
import hashlib
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HUD_DIR = ROOT / "src" / "frontend" / "hud"
OUT_FILE = ROOT / "src" / "frontend" / "hud_liunianxia.js"

# Explicit deterministic assembly order (keeps closure/hoisting order 100% exact).
HUD_PARTS: tuple[str, ...] = (
    "00_core_config_and_mvu.js",
    "01_styles_shell.js",
    "02_styles_panels.js",
    "03_dom_shell_and_layout.js",
    "04_portraits_and_cg.js",
    "05_story_scroll_enhancer.js",
    "05b_inline_cards.js",
    "06_reader_and_theme.js",
    "07_live_updater.js",
    "08_onboard_traits_dialogue.js",
    "09_tab_self_meridian_bag_story.js",
    "10_tab_sect_train_craft_cal.js",
    "11_tab_npcs_map_beasts_play_spar.js",
    "12_render_and_events.js",
    "13_orb_drawer_and_mvu_bus.js",
    "14_fengwuzhi_and_boot.js",
)


def assemble_hud() -> bytes:
    if not HUD_DIR.is_dir():
        raise FileNotFoundError(f"Missing modular HUD directory: {HUD_DIR}")

    actual = sorted(p.name for p in HUD_DIR.glob("*.js"))
    expected = sorted(HUD_PARTS)
    if actual != expected:
        extra = set(actual) - set(expected)
        missing = set(expected) - set(actual)
        raise RuntimeError(
            f"HUD module mismatch in {HUD_DIR}: missing={sorted(missing)}, unregistered={sorted(extra)}"
        )

    chunks: list[bytes] = []
    for name in HUD_PARTS:
        part_path = HUD_DIR / name
        chunks.append(part_path.read_bytes())
    return b"".join(chunks)


def build_hud(*, check_only: bool = False, quiet: bool = False) -> bool:
    bundled = assemble_hud()
    new_sha = hashlib.sha256(bundled).hexdigest()[:12]

    if check_only:
        if not OUT_FILE.is_file():
            print(f"[FAIL] Missing bundled HUD: {OUT_FILE}", file=sys.stderr)
            return False
        cur = OUT_FILE.read_bytes()
        if cur != bundled:
            cur_sha = hashlib.sha256(cur).hexdigest()[:12]
            print(
                f"[FAIL] {OUT_FILE.relative_to(ROOT)} (sha={cur_sha}) is out of sync with "
                f"src/frontend/hud/ (sha={new_sha}). Run: python -X utf8 scripts/build_hud.py",
                file=sys.stderr,
            )
            return False
        if not quiet:
            print(f"[PASS] HUD bundle in sync ({len(HUD_PARTS)} modules, {len(bundled):,} bytes, sha={new_sha}).")
        return True

    changed = (not OUT_FILE.is_file()) or (OUT_FILE.read_bytes() != bundled)
    if changed:
        OUT_FILE.write_bytes(bundled)
    if not quiet:
        status = "Updated" if changed else "Up-to-date"
        print(f"[HUD]  {status} {OUT_FILE.relative_to(ROOT)} from {len(HUD_PARTS)} modules ({len(bundled):,} bytes, sha={new_sha}).")
    return True


def main() -> int:
    parser = argparse.ArgumentParser(description="Bundle src/frontend/hud/*.js -> src/frontend/hud_liunianxia.js")
    parser.add_argument("--check", action="store_true", help="Verify bundle matches modular sources without writing")
    parser.add_argument("--quiet", action="store_true", help="Suppress normal output")
    args = parser.parse_args()
    return 0 if build_hud(check_only=args.check, quiet=args.quiet) else 1


if __name__ == "__main__":
    raise SystemExit(main())
