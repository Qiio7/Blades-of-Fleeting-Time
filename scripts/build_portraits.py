#!/usr/bin/env python3
"""
Batch-convert raw character CG portraits from `Source/Portraits/` into lightweight
WebP assets in `portraits/` (for GitHub + jsDelivr CDN hosting) and generate both:
  1. `portraits/manifest.json` (remote hot-reload manifest)
  2. `data/人物立绘配置.json` (built-in card portrait config for Qiio7/Blades-of-Fleeting-Time)

Supports multi-variant portraits per character (`files: [...]`) for random initial
selection and click-to-cycle interaction in the HUD frontend.
"""
from __future__ import annotations

import json
import re
from collections import defaultdict
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "Source" / "Portraits"
OUT_DIR = ROOT / "portraits"
CFG_PATH = ROOT / "data" / "人物立绘配置.json"
MANIFEST_PATH = OUT_DIR / "manifest.json"

GITHUB_OWNER = "Qiio7"
GITHUB_REPO = "Blades-of-Fleeting-Time"
GITHUB_BRANCH = "main"
GITHUB_BASE_PATH = "portraits"

PREFIX_META: dict[str, tuple[str, str, int]] = {
    "asnzy": ("阿史那昭月", "徐海 · 北元黑狼帐草原郡主", 20),
    "bingqy": ("冰清颐", "襄州 · 玉真观真传大师姐", 20),
    "cenqz": ("岑清昼", "秦川 · 白帝阁首席大弟子", 20),
    "jial": ("迦兰", "巴蜀 · 西域娑罗教当代圣女", 20),
    "jilh": ("纪流徽", "东越 · 移花仙宫宫主", 20),
    "lancd": ("蓝彩蝶", "九华 · 修罗楼当代女楼主", 20),
    "licy": ("李持盈", "汴京 · 大景崇宁太后", 20),
    "lirz": ("黎沅芷", "荆州 · 荆楚武庠主事女教习", 20),
    "liwy": ("李雾月", "江南 · 素月医庐游方女医", 20),
    "peiqn": ("裴青霓", "汴京 · 司玄阁汴京总阁女缉事", 20),
    "qimz": ("戚梦洲", "汴京 · 大景永宁长公主", 20),
    "qis": ("七时", "杭州 · 市井滑头女贼", 20),
    "shangmz": ("商明珠", "东越 · 闽海潮生帮少帮主", 20),
    "sujx": ("苏绛雪", "江南 · 红枫荒渡阴灵故魂", 20),
    "tangxt": ("唐锦棠", "巴蜀 · 蜀中唐门嫡脉小师妹", 20),
    "yangqy": ("杨青缨", "燕云 · 杨家峡旧部少主", 20),
    "yinch": ("阴重华", "云滇 · 蛰龙会南路高层散人", 20),
}

IMG_EXTS = {".png", ".jpg", ".jpeg", ".webp"}


def natural_num(path: Path) -> tuple[int, str]:
    m = re.search(r"(\d+)$", path.stem)
    return (int(m.group(1)) if m else 0, path.name.lower())


def main() -> None:
    if not SRC_DIR.is_dir():
        raise FileNotFoundError(f"Missing portrait source dir: {SRC_DIR}")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    grouped: dict[str, list[Path]] = defaultdict(list)
    unknown: list[str] = []

    for fp in sorted(SRC_DIR.iterdir()):
        if not fp.is_file() or fp.suffix.lower() not in IMG_EXTS:
            continue
        prefix = fp.stem.split("_")[0].lower()
        if prefix not in PREFIX_META:
            unknown.append(fp.name)
            continue
        grouped[prefix].append(fp)

    if unknown:
        raise ValueError(f"Unmapped portrait filenames in {SRC_DIR}: {unknown}")

    characters: dict[str, dict] = {}
    total_raw = 0
    total_webp = 0
    total_imgs = 0
    expected_webps: set[str] = set()

    for prefix in sorted(grouped.keys(), key=lambda k: PREFIX_META[k][0]):
        char_name, caption, focus_y = PREFIX_META[prefix]
        files_sorted = sorted(grouped[prefix], key=natural_num)
        out_files: list[str] = []
        for idx, src_fp in enumerate(files_sorted, 1):
            out_name = f"{prefix}_{idx:02d}.webp"
            out_fp = OUT_DIR / out_name
            expected_webps.add(out_name)
            total_raw += src_fp.stat().st_size

            with Image.open(src_fp) as im:
                if im.mode not in ("RGB", "RGBA"):
                    im = im.convert("RGB")
                elif im.mode == "RGBA":
                    # Flatten opaque RGBA to RGB for smaller crisp WebP
                    alpha = im.getchannel("A")
                    if alpha.getextrema() == (255, 255):
                        im = im.convert("RGB")
                im.save(out_fp, format="WEBP", quality=86, method=6)

            total_webp += out_fp.stat().st_size
            total_imgs += 1
            out_files.append(out_name)

        characters[char_name] = {
            "files": out_files,
            "focusY": focus_y,
            "caption": caption,
        }

    # Remove stale webp files not in current set
    for old in OUT_DIR.glob("*.webp"):
        if old.name not in expected_webps:
            old.unlink()

    manifest = {
        "version": 2,
        "aspectRatio": "832 / 1216",
        "defaultFocusY": 20,
        "aliases": {},
        "characters": characters,
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    cfg = {
        "schemaVersion": 2,
        "githubOwner": GITHUB_OWNER,
        "githubRepo": GITHUB_REPO,
        "branch": GITHUB_BRANCH,
        "basePath": GITHUB_BASE_PATH,
        "aspectRatio": "832 / 1216",
        "defaultFocusY": 20,
        "mirrors": [
            "https://fastly.jsdelivr.net/gh/{owner}/{repo}@{branch}/{basePath}/{file}",
            "https://testingcf.jsdelivr.net/gh/{owner}/{repo}@{branch}/{basePath}/{file}",
            "https://cdn.jsdelivr.net/gh/{owner}/{repo}@{branch}/{basePath}/{file}",
            "https://raw.githubusercontent.com/{owner}/{repo}/{branch}/{basePath}/{file}",
        ],
        "autoFetchManifest": True,
        "aliases": {},
        "characters": characters,
    }
    CFG_PATH.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(
        f"[PASS] Converted {total_imgs} portraits across {len(characters)} characters -> {OUT_DIR.relative_to(ROOT)}/\n"
        f"       Raw PNGs: {total_raw / 1024 / 1024:.2f} MB -> WebP: {total_webp / 1024 / 1024:.2f} MB "
        f"(avg {total_webp / max(1, total_imgs) / 1024:.1f} KB/img)\n"
        f"       Wrote {MANIFEST_PATH.relative_to(ROOT)} and {CFG_PATH.relative_to(ROOT)}"
    )


if __name__ == "__main__":
    main()
