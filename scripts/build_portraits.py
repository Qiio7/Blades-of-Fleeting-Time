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
import sys
from collections import defaultdict
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    Image = None

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "Source" / "Portraits"
OUT_DIR = ROOT / "portraits"
CFG_PATH = ROOT / "data" / "人物立绘配置.json"
PROMPTS_CFG_PATH = ROOT / "data" / "nai_portrait_prompts.json"
MANIFEST_PATH = OUT_DIR / "manifest.json"

R2_BASE_URL = "https://img.qiioseven7.kdns.fr"
GITHUB_OWNER = "Qiio7"
GITHUB_REPO = "Blades-of-Fleeting-Time"
GITHUB_BRANCH = "main"
GITHUB_BASE_PATH = "portraits"

PREFIX_META: dict[str, tuple[str, str, int]] = {
    "acai": ("阿彩", "云滇 · 漱玉集百草香坊苗族女药商", 20),
    "asnzy": ("阿史那昭月", "徐海 · 北元黑狼帐草原郡主", 20),
    "bahj": ("巴红椒", "巴蜀 · 自贡井盐帮大小姐", 20),
    "baiyn": ("白玉奴", "汴京 · 樊楼云想雅院二牌舞伎", 20),
    "baiys": ("白云裳", "云滇 · 五毒教当代教主", 20),
    "baiyuen": ("白月娘", "云滇 · 三十六寨药寨寨主", 20),
    "bingqy": ("冰清颐", "襄州 · 玉真观真传大师姐", 20),
    "cenqz": ("岑清昼", "秦川 · 白帝阁首席大弟子", 20),
    "chengs": ("澄霜", "汴京 · 慈云别庵戒律大师姐", 20),
    "chenam": ("陈阿蛮", "东越 · 闽海潮生帮小女水手", 20),
    "chuhz": ("楚寒枝", "秦川 · 白帝阁剑律女首座", 20),
    "cuipj": ("崔佩玖", "燕云 · 肃王正妃（听梅小院）", 20),
    "fengqq": ("冯卿卿", "徐海 · 《绛衣牡丹图》百年画魅艳鬼", 22),
    "hengw": ("蘅芜", "荆州 · 洞庭雾隐孤岛山鬼少女", 20),
    "huawy": ("花无夜", "云滇 · 幽月楼当代楼主", 20),
    "jial": ("迦兰", "巴蜀 · 西域娑罗教当代圣女", 20),
    "jilh": ("纪流徽", "东越 · 移花仙宫宫主", 20),
    "jingsh": ("静姝", "汴京 · 慈云别庵带发遗妃", 20),
    "lancd": ("蓝彩蝶", "九华 · 修罗楼当代女楼主", 20),
    "lanss": ("蓝素素", "云滇 · 五毒教尤奴儿关门弟子", 20),
    "lanyt": ("蓝玉蜓", "云滇 · 五毒教灵蛇使", 20),
    "leixw": ("雷小宛", "秦川 · 陈仓铁马局少镖头", 20),
    "lengy": ("冷月", "云滇 · 幽月楼刺客头领", 20),
    "licy": ("李持盈", "汴京 · 大景崇宁太后", 20),
    "lingsh": ("凌霜华", "东越 · 移花仙宫护溪女执事", 20),
    "linqz": ("林青栀", "襄州 · 玉真观巡诊女冠", 20),
    "lirz": ("黎沅芷", "荆州 · 荆楚武庠主事女教习", 20),
    "lisy": ("李舒窈", "汴京 · 河洛李氏嫡脉二小姐", 20),
    "liuqs": ("柳青霜", "襄州 · 玉真观外务执事女冠", 20),
    "liwy": ("李雾月", "江南 · 素月医庐游方女医", 20),
    "lul": ("陆离", "九华 · 栖凤集游方女医", 20),
    "meisl": ("梅素兰", "江南 · 姑苏平江坊听雪坊坊主", 20),
    "miaoy": ("妙音", "汴京 · 慈云别庵药堂女尼", 20),
    "mingx": ("明心", "汴京 · 慈云别庵当代庵主", 20),
    "peiqn": ("裴青霓", "汴京 · 司玄阁汴京总阁女缉事", 20),
    "qimz": ("戚梦洲", "汴京 · 大景永宁长公主", 20),
    "qingh": ("青禾", "杭州 · 西湖醉月楼侍女兼小账房", 20),
    "qinhy": ("秦红缨", "秦川 · 雍州武庠女枪手兼骑射助教", 20),
    "qinw": ("秦绾", "江南 · 姑苏平江坊听雪坊头牌琴姬", 20),
    "qis": ("七时", "杭州 · 市井滑头女贼", 20),
    "qixs": ("祁小霜", "秦川 · 白帝阁雪宫外门守碑弟子", 20),
    "qizy": ("戚云澜", "江南 · 静海大长公主", 20),
    "rongsx": ("容素弦", "东越 · 移花仙宫药阁兼音律大长老", 20),
    "saren": ("萨仁", "徐海 · 北元黑狼帐年轻女萨满祭司", 20),
    "shangmz": ("商明珠", "东越 · 闽海潮生帮少帮主", 20),
    "shuqs": ("舒青商", "东越 · 移花仙宫年轻真传兼桃源医庐执事", 20),
    "sujx": ("苏绛雪", "江南 · 红枫荒渡雾夜素衣女", 20),
    "sumy": ("苏暮烟", "杭州 · 西湖醉月楼首席花魁", 20),
    "suxy": ("苏小芸", "襄州 · 玉真观记名采药女徒", 20),
    "tangxt": ("唐锦棠", "巴蜀 · 蜀中唐门嫡脉小师妹", 20),
    "tangyx": ("唐映雪", "巴蜀 · 蜀中唐门内楼毒药房女执事", 20),
    "tushanxq": ("涂山小雀", "九华 · 三百岁嗜酒老狐（真形）", 18),
    "wangxt": ("王小桃", "杭州 · 清河坊流动奇门小卦师", 20),
    "wudaoy": ("雾岛萤", "东越 · 天风流影忍暗组中坚女忍者", 20),
    "xiaoj": ("小觉", "汴京 · 慈云别庵守门小沙弥尼", 20),
    "xiaoq": ("小雀", "九华 · 栖凤集爱蹭酒的红衣野丫头", 20),
    "xiaoqx": ("萧清雪", "秦川 · 白帝阁雪宫冰弦师姐", 20),
    "xiazq": ("夏知秋", "襄州 · 真武内门小师妹", 20),
    "xiesh": ("谢素蘅", "襄州 · 玉真观主事师叔", 20),
    "xiewt": ("谢晚棠", "汴京 · 教坊司录籍头牌清倌", 20),
    "xuyq": ("许云栖", "襄州 · 玉真观现任观主", 20),
    "yangqy": ("杨青缨", "燕云 · 杨家峡旧部少主", 20),
    "yeqx": ("叶清弦", "襄州 · 真武内门大师姐", 20),
    "yinch": ("阴重华", "云滇 · 孤行神秘散人", 20),
    "youne": ("尤奴儿", "云滇 · 五毒教毒蛛使", 20),
    "yucw": ("虞采薇", "江南 · 叠翠茶庄少东家", 20),
    "zhaoy": ("长夜欢", "杭州 · 西湖金雀画舫隔雨轩神秘女客", 20),
}

# Alias short / variant filename prefixes -> canonical prefix in PREFIX_META / nai_portrait_prompts.json
PREFIX_ALIASES: dict[str, str] = {
    "ac": "acai",
    "arn": "aruna",
    "aygl": "ayiguli",
    "baiyniang": "baiyuen",
    "daoad": "daoard",
    "jings": "jingsh",
    "liyz": "lirz",
    "qimg": "qimuge",
    "sar": "saren",
    "tangjt": "tangxt",
    "wudy": "wudaoy",
    "yinzh": "yinch",
}

SLOTS_OVERRIDE_PATH = ROOT / "data" / "portrait_slots.json"
IMG_EXTS = {".png", ".jpg", ".jpeg", ".webp"}


def load_prefix_meta() -> dict[str, tuple[str, str, int]]:
    """Merge static PREFIX_META with entries from `data/nai_portrait_prompts.json` if present."""
    merged = dict(PREFIX_META)
    if not PROMPTS_CFG_PATH.is_file():
        return merged

    data = json.loads(PROMPTS_CFG_PATH.read_text(encoding="utf-8"))
    for ch in data.get("characters", []):
        if not isinstance(ch, dict):
            continue
        prefix = str(ch.get("prefix", "")).strip().lower()
        name = str(ch.get("name", "")).strip()
        if not prefix or not name:
            continue
        caption = str(ch.get("caption", "")).strip()
        if not caption:
            prov = str(ch.get("province", "")).strip()
            caption = f"{prov} · {name}" if prov else name
        existing_focus = merged[prefix][2] if prefix in merged else 20
        focus_y = int(ch.get("focusY", existing_focus))
        merged[prefix] = (name, caption, focus_y)
    return merged


def natural_num(path: Path) -> tuple[int, str]:
    m = re.search(r"_(\d+)(?:[a-z]*)?$", path.stem, re.IGNORECASE)
    if not m:
        m = re.search(r"(\d+)", path.stem)
    return (int(m.group(1)) if m else 0, path.name.lower())


def is_nsfw_file(path: Path) -> bool:
    s = path.stem.lower()
    return "_nsfw_" in s or s.endswith("_nsfw")


def load_slot_overrides() -> dict[str, dict[str, int]]:
    if not SLOTS_OVERRIDE_PATH.is_file():
        return {}
    try:
        raw = json.loads(SLOTS_OVERRIDE_PATH.read_text(encoding="utf-8"))
        return raw if isinstance(raw, dict) else {}
    except Exception:
        return {}


def main() -> None:
    metadata_only = "--metadata-only" in sys.argv
    incremental = "--incremental" in sys.argv
    if not metadata_only and Image is None:
        raise RuntimeError("Pillow (PIL) is required for WebP conversion; pass --metadata-only to update JSON metadata only.")
    if not SRC_DIR.is_dir():
        raise FileNotFoundError(f"Missing portrait source dir: {SRC_DIR}")

    prefix_meta = load_prefix_meta()
    slot_overrides = load_slot_overrides()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    grouped_sfw: dict[str, list[Path]] = defaultdict(list)
    grouped_nsfw: dict[str, list[Path]] = defaultdict(list)
    unknown: list[str] = []

    for fp in sorted(SRC_DIR.iterdir()):
        if not fp.is_file() or fp.suffix.lower() not in IMG_EXTS:
            continue
        if fp.stem.startswith("刀剑遣流年"):
            continue
        raw_prefix = fp.stem.split("_")[0].lower()
        prefix = PREFIX_ALIASES.get(raw_prefix, raw_prefix)
        if prefix not in prefix_meta:
            unknown.append(fp.name)
            continue
        if is_nsfw_file(fp):
            grouped_nsfw[prefix].append(fp)
        else:
            grouped_sfw[prefix].append(fp)

    if unknown:
        raise ValueError(f"Unmapped portrait filenames in {SRC_DIR}: {unknown}")

    all_prefixes = sorted(set(grouped_sfw.keys()) | set(grouped_nsfw.keys()), key=lambda k: prefix_meta[k][0])
    characters: dict[str, dict] = {}
    total_raw = 0
    total_webp = 0
    total_sfw = 0
    total_nsfw = 0
    expected_webps: set[str] = set()

    def convert_one(src_fp: Path, out_name: str) -> None:
        nonlocal total_raw, total_webp
        out_fp = OUT_DIR / out_name
        expected_webps.add(out_name)
        total_raw += src_fp.stat().st_size
        if not metadata_only and not (incremental and out_fp.is_file() and out_fp.stat().st_mtime >= src_fp.stat().st_mtime):
            with Image.open(src_fp) as im:
                if im.mode not in ("RGB", "RGBA"):
                    im = im.convert("RGB")
                elif im.mode == "RGBA":
                    alpha = im.getchannel("A")
                    if alpha.getextrema() == (255, 255):
                        im = im.convert("RGB")
                im.save(out_fp, format="WEBP", quality=86, method=6)
        if out_fp.is_file():
            total_webp += out_fp.stat().st_size

    for prefix in all_prefixes:
        char_name, caption, focus_y = prefix_meta[prefix]
        sfw_sorted = sorted(grouped_sfw[prefix], key=natural_num)
        nsfw_sorted = sorted(grouped_nsfw[prefix], key=natural_num)

        out_sfw: list[str] = []
        for idx, src_fp in enumerate(sfw_sorted, 1):
            out_name = f"{prefix}_{idx:02d}.webp"
            convert_one(src_fp, out_name)
            total_sfw += 1
            out_sfw.append(out_name)

        out_nsfw: list[str] = []
        for idx, src_fp in enumerate(nsfw_sorted, 1):
            out_name = f"{prefix}_nsfw_{idx:02d}.webp"
            convert_one(src_fp, out_name)
            total_nsfw += 1
            out_nsfw.append(out_name)

        # Default role slots for standard 5-image SFW layout:
        # 0=中景展示, 1=微擦边, 2=闲暇/战斗, 3=近景(团扇外), 4=角色+场景(风物志)
        n_sfw = len(out_sfw)
        default_slots = {
            "card": 0,
            "closeup": min(3, max(0, n_sfw - 1)),
            "scene": max(0, n_sfw - 1),
        }
        ov = slot_overrides.get(char_name)
        if isinstance(ov, dict):
            for k in ("card", "closeup", "scene"):
                if isinstance(ov.get(k), int) and 0 <= ov[k] < n_sfw:
                    default_slots[k] = ov[k]

        entry: dict = {
            "files": out_sfw,
            "focusY": focus_y,
            "caption": caption,
            "slots": default_slots,
        }
        avatar_fp = OUT_DIR / "avatars" / f"{prefix}.jpg"
        if avatar_fp.is_file():
            entry["avatar"] = f"avatars/{prefix}.jpg"
        if out_nsfw:
            entry["nsfwFiles"] = out_nsfw
        characters[char_name] = entry

    # Remove stale webp files not in current set
    if not metadata_only:
        for old in OUT_DIR.glob("*.webp"):
            if old.name not in expected_webps:
                old.unlink()

    manifest = {
        "version": 3,
        "r2BaseUrl": R2_BASE_URL,
        "aspectRatio": "832 / 1216",
        "defaultFocusY": 20,
        "aliases": {},
        "characters": characters,
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    cfg = {
        "schemaVersion": 3,
        "r2BaseUrl": R2_BASE_URL,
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

    total_imgs = total_sfw + total_nsfw
    mode_tag = "Metadata updated" if metadata_only else "Converted"
    print(
        f"[PASS] {mode_tag} {total_imgs} portraits ({total_sfw} SFW + {total_nsfw} NSFW) across {len(characters)} characters -> {OUT_DIR.relative_to(ROOT)}/\n"
        f"       Raw PNGs: {total_raw / 1024 / 1024:.2f} MB -> WebP: {total_webp / 1024 / 1024:.2f} MB "
        f"(avg {total_webp / max(1, total_imgs) / 1024:.1f} KB/img)\n"
        f"       Wrote {MANIFEST_PATH.relative_to(ROOT)} and {CFG_PATH.relative_to(ROOT)}"
    )


if __name__ == "__main__":
    main()
