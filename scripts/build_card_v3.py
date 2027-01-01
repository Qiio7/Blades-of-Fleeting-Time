#!/usr/bin/env python3
"""
Build the complete SillyTavern V3 Character Card (`build/刀剑遣流年_角色卡V3.json`)
and a standalone interactive browser showcase (`build/前端视觉预览.html`).

Features:
- Optimizes all 5 bespoke Song-dynasty ink-wash artworks in `assets/art/` via Windows
  System.Drawing (cached in `assets/art/optimized/`) and embeds them as offline-proof
  Base64 Data URIs.
- Automatically extracts all 44 public factions & their starter-eligible canonical
  martial arts (`馆传 / 山传 / 脉传`) across all 12 provinces from `Source/World Lore/Factions/`
  (excluding secret `蛰龙会` and `大景皇室`) and injects them into `char_creator.html`.
- Compiles all 12 frontend regexes (Welcome, Character Creator, Scene Header, Story Scroll,
  Breakthrough Ink Card, Proficiency Card, Combat Card, Gazette Card, Variable Audit).
- Embeds all 4 TavernHelper scripts (MVU, ZOD, redesigned floating HUD 「流年匣」, Combat Resolver).
- Embeds the compiled Worldbook (`build/刀剑遣流年_世界书.json`) in V3 `character_book` format.
"""
from __future__ import annotations

import base64
import json
import os
import re
import subprocess
import sys
import uuid
from datetime import datetime
from pathlib import Path

INCLUDE_POLYPHONY = os.environ.get("DJQLN_INCLUDE_POLYPHONY", "1") != "0"
APP_VERSION = "4.0.6"
FILE_VERSION = "4.0.6"
ROOT = Path(__file__).resolve().parent.parent
ART_DIR = ROOT / "assets" / "art"
OPT_DIR = ART_DIR / "optimized"
FE_DIR = ROOT / "src" / "frontend"
ENGINE_DIR = ROOT / "src" / "engine"
FACTIONS_DIR = ROOT / "Source" / "World Lore" / "Factions"
ITEMS_DIR = ROOT / "Source" / "World Lore" / "Items"
STORIES_DIR = ROOT / "Source" / "World Lore" / "Storylines"
CHARS_DIR = ROOT / "Source" / "Character"
WORLDBOOK_PATH = ROOT / "build" / "刀剑遣流年_世界书.json"
OUT_CARD = ROOT / "build" / f"刀剑遣流年_v{FILE_VERSION}.json"
OUT_PREVIEW = ROOT / "build" / "前端视觉预览.html"

NS_UUID = uuid.UUID("7c8b2f0e-4d1c-4c88-9b7e-1029384756ab")
PROVINCES = ["襄州", "汴京", "江南", "杭州", "东越", "九华", "荆州", "巴蜀", "云滇", "秦川", "燕云", "徐海"]
HIDDEN_STARTER_FACTIONS = {"蛰龙会", "大景皇室"}
SECRET_YUNJIN = {"牵机"}

ART_SPECS = {
    "__ART_WELCOME_HERO__": ("welcome_hero.jpg", 1120, 630, 82),
    "__ART_CREATOR_BANNER__": ("creator_banner.jpg", 1120, 630, 82),
    "__ART_CREATOR_BANNER_DARK__": ("creator_banner_dark.jpg", 1120, 630, 82),
    "__ART_SEALED_SCROLL__": ("sealed_scroll.jpg", 800, 450, 72),
    "__ART_STORY_MASTHEAD__": ("story_masthead.jpg", 960, 360, 80),
    "__ART_WUJI_EPIPHANY__": ("wuji_epiphany.jpg", 860, 480, 80),
    "__ART_FESTIVAL_SCROLL__": ("festival_scroll.jpg", 960, 480, 80),
    "__ART_SECT_FOUNDING__": ("sect_founding.jpg", 960, 480, 80),
    "__ART_STORY_TREND__": ("story_trend_banner.jpg", 960, 420, 80),
    "__ART_NOTICE_BOARD__": ("notice_board.jpg", 960, 480, 80),
    "__ART_BOND_SCROLL__": ("bond_scroll.jpg", 960, 480, 80),
    "__ART_MAP_DAJING__": ("map_dajing.jpg", 1120, 630, 84),
    "__ART_BREAKTHROUGH_BG__": ("breakthrough_bg.jpg", 960, 540, 80),
    "__ART_SEAL_EMBLEM__": ("seal_emblem.jpg", 240, 240, 86),
    "__ART_BLADE_DOCK__": ("blade_dock_strip.jpg", 960, 290, 80),
    "__ART_BLADE_COMBAT__": ("blade_combat_banner.jpg", 960, 536, 78),
    "__ART_PROFICIENCY_ART__": ("proficiency_art.jpg", 960, 540, 80),
    "__ART_LIVELIHOOD_BANNER__": ("livelihood_banner.jpg", 960, 540, 80),
    "__ART_GAZETTE_BANNER__": ("gazette_banner.jpg", 960, 540, 80),
    "__ART_RUMOR_SLIP__": ("rumor_slip.jpg", 960, 540, 80),
    "__ART_SECT_AFFAIR__": ("sect_affair_banner.jpg", 960, 540, 80),
    "__ART_FORGE_DARK__": ("forge_ink_dark.jpg", 1280, 720, 78),
    "__ART_FORGE_XUAN__": ("forge_ink_xuan.jpg", 1280, 720, 78),
    "__ART_TRAIT_BANNER__": ("trait_banner.jpg", 960, 480, 80),
    "__ART_ART_CAST__": ("art_cast_banner.jpg", 960, 480, 80),
    "__ART_MERIDIAN_TREE_LIGHT__": ("meridian_tree_light.jpg", 1280, 720, 80),
    "__ART_MERIDIAN_TREE_DARK__": ("meridian_tree_dark.jpg", 1280, 720, 80),
    "__ART_XUANMEN_LIGHT__": ("xuanmen_ascent_light.jpg", 1280, 720, 80),
    "__ART_XUANMEN_DARK__": ("xuanmen_ascent_dark.jpg", 1280, 720, 80),
}


def stable_id(name: str) -> str:
    return str(uuid.uuid5(NS_UUID, name))


def _load_public_item_yunjin() -> tuple[list[dict], dict[str, dict]]:
    """Load the 18 public 运劲详考_*.txt entries (strictly excluding secret 牵机 & 玄经)."""
    items: list[dict] = []
    by_faction: dict[str, dict] = {}
    if not ITEMS_DIR.is_dir():
        return items, by_faction

    known_factions = [
        "真武", "衍圣书院", "五毒教", "修罗楼", "玉真观", "姑苏虞氏", "四照书院",
        "白帝阁", "移花仙宫", "杨家峡旧部", "河洛李氏", "丐帮", "天风流",
        "蜀中唐门", "肃王府玄甲军", "昭武镇西军", "大景武成监", "司玄阁",
        "北元黑狼帐", "青城剑派",
    ]
    for fp in sorted(ITEMS_DIR.glob("运劲详考_*.txt")):
        yname = fp.stem.replace("运劲详考_", "", 1).strip()
        if yname in SECRET_YUNJIN or "玄经" in yname:
            continue
        txt = fp.read_text(encoding="utf-8")
        m_src = re.search(r"出处与修习者\s*[:：]\s*([^\n]+)", txt)
        m_tr = re.search(r"固定特质\s*[:：]\s*([^\n]+)", txt)
        src = m_src.group(1).strip() if m_src else ""
        trait = m_tr.group(1).strip() if m_tr else "凝气行脉"
        if len(trait) > 72:
            trait = trait[:71] + "…"

        matched_factions: list[str] = []
        for fn in known_factions:
            if fn in src:
                matched_factions.append(fn)
        if not matched_factions and "肃王" in src:
            matched_factions.append("肃王府玄甲军")
        if not matched_factions:
            matched_factions = re.findall(r"「([^」]+)」", src)
        sect_label = " / ".join(dict.fromkeys(matched_factions)) or "江湖公传"

        entry = {"name": yname, "sect": sect_label, "trait": trait}
        items.append(entry)
        for fn in matched_factions:
            if fn in HIDDEN_STARTER_FACTIONS:
                continue
            # 优先专属运劲（如 司玄阁->霜刑、四照书院->青衿、姑苏虞氏->烟波、昭武镇西军->金汤、肃王府玄甲军->铁马冰河）
            prefer_override = (
                (fn == "司玄阁" and yname == "霜刑")
                or (fn == "四照书院" and yname == "青衿")
                or (fn == "姑苏虞氏" and yname == "烟波")
                or (fn == "昭武镇西军" and yname == "金汤")
                or (fn == "肃王府玄甲军" and yname == "铁马冰河")
            )
            if fn not in by_faction or prefer_override:
                by_faction[fn] = entry
    return items, by_faction


def _extract_faction_yunjin_candidate(txt: str) -> tuple[str, str]:
    """Extract a public faction's own 7-8 realm 运劲法门 from its lore file (never 玄经, 基础吐纳, or secret 牵机)."""
    yj_re = re.compile(
        r"^\s*-\s*([^\n:(（]+?)\s*[（(]([^)）]*运劲[^)）]*)[)）]\s*[:：]\s*([^\n]+)",
        re.M,
    )
    for m in yj_re.finditer(txt):
        yname = m.group(1).strip()
        meta = m.group(2).strip()
        ydesc = m.group(3).strip()
        if (
            yname in SECRET_YUNJIN
            or "玄经" in yname
            or "玄经" in meta
            or any(bad in yname for bad in ("吐纳", "调息", "养气"))
            or any(bad in meta for bad in ("基础", "吐纳", "调息"))
        ):
            continue
        if len(ydesc) > 72:
            ydesc = ydesc[:71] + "…"
        return yname, ydesc
    return "", ""


def extract_public_factions() -> dict[str, list[dict]]:
    """Harvest all public factions & their starter-eligible (馆传/山传/脉传/朝传/蕴意) martial arts + canonical yunjin."""
    result: dict[str, list[dict]] = {}
    total_fac = 0
    total_arts = 0
    _, item_by_faction = _load_public_item_yunjin()
    art_re = re.compile(
        r"^\s*-\s*([^\n:(（]+?)\s*[（(]((?:馆传|山传|脉传|朝传|蕴意)[^)）]*)[)）]\s*[:：]\s*([^\n]+)",
        re.M,
    )
    fallback_art_re = re.compile(r"《([^》]{2,16})》")

    for prov in PROVINCES:
        pdir = FACTIONS_DIR / prov
        flist: list[dict] = []
        if pdir.is_dir():
            for fp in sorted(pdir.glob("势力详情_*.txt")):
                fname = fp.stem.replace("势力详情_", "", 1)
                if fname in HIDDEN_STARTER_FACTIONS:
                    continue
                txt = fp.read_text(encoding="utf-8")
                m_loc = re.search(r"驻地\s*[:：]\s*([^\n（(]+)", txt)
                loc = m_loc.group(1).strip() if m_loc else prov
                m_desc = re.search(r"(?:门风立场|定位|性质)\s*[:：]\s*([^\n]+)", txt)
                desc = m_desc.group(1).strip() if m_desc else ""
                if len(desc) > 54:
                    desc = desc[:53] + "…"

                arts: list[dict] = []
                for m in art_re.finditer(txt):
                    aname = m.group(1).strip()
                    meta = m.group(2).strip()
                    adesc = m.group(3).strip()
                    if "玄经" in aname or "玄经" in meta:
                        continue
                    parts = re.split(r"[·・/]", meta)
                    raw_lin = parts[0].strip() if parts else "馆传"
                    lineage = next((v for v in ("馆传", "山传", "脉传", "朝传", "蕴意", "心传") if raw_lin.startswith(v)), "馆传")
                    kind = parts[1].strip() if len(parts) > 1 else ("枪棍" if "阵" in raw_lin or "棒" in aname else "剑")
                    if len(adesc) > 48:
                        adesc = adesc[:47] + "…"
                    arts.append({"name": aname, "lineage": lineage, "kind": kind, "desc": adesc})

                # Fallback for court/special factions using 《...》 notation
                if not arts:
                    seen_a: set[str] = set()
                    for m in fallback_art_re.finditer(txt):
                        aname = m.group(1).strip()
                        if aname in seen_a or any(x in aname for x in ("世界观", "规则", "玄经", "大景", "十二州", "谱", "录")):
                            continue
                        seen_a.add(aname)
                        kind = "剑" if "剑" in aname else ("刀" if "刀" in aname else ("枪棍" if "枪" in aname or "棍" in aname else "拳脚"))
                        arts.append({"name": aname, "lineage": "山传", "kind": kind, "desc": f"{fname}门内通行基础武学。"})
                        if len(arts) >= 4:
                            break

                cand_yj, _ = _extract_faction_yunjin_candidate(txt)
                item_yj = item_by_faction.get(fname)
                if cand_yj:
                    canonical_yj = cand_yj
                elif item_yj:
                    canonical_yj = item_yj["name"]
                else:
                    canonical_yj = ""

                total_fac += 1
                total_arts += len(arts)
                flist.append({"name": fname, "loc": loc, "desc": desc, "yunjin": canonical_yj, "arts": arts})
        result[prov] = flist

    print(f"[DATA] Harvested {total_fac} public starter factions & {total_arts} starter-eligible martial arts")
    return result


def extract_public_yunjin(factions_data: dict[str, list[dict]]) -> list[dict]:
    """Build curated public_yunjin list ({name, sect, trait}) from 18 public Items + major public faction yunjin."""
    items, item_by_faction = _load_public_item_yunjin()
    out: list[dict] = []
    seen: set[str] = set()
    for it in items:
        if it["name"] in SECRET_YUNJIN or "玄经" in it["name"] or it["name"] in seen:
            continue
        seen.add(it["name"])
        out.append(it)

    for prov in PROVINCES:
        for fac in factions_data.get(prov, []):
            fname = fac["name"]
            if fname in item_by_faction or not fac.get("yunjin"):
                continue
            yname = fac["yunjin"]
            if yname in seen or yname in SECRET_YUNJIN or "玄经" in yname:
                continue
            fp = FACTIONS_DIR / prov / f"势力详情_{fname}.txt"
            trait = f"{fname}门内公开运劲法门，凝气行脉。"
            if fp.is_file():
                _, cand_trait = _extract_faction_yunjin_candidate(fp.read_text(encoding="utf-8"))
                if cand_trait:
                    trait = cand_trait
            seen.add(yname)
            out.append({"name": yname, "sect": fname, "trait": trait})

    print(f"[DATA] Built curated public_yunjin pool: {len(out)} entries (0 secret 牵机, 0 玄经)")
    return out


def extract_public_chars() -> dict[str, dict]:
    """Harvest surface-only public character summaries (strictly zero hidden-identity spoilers)."""
    SECRET_SURFACE_OVERRIDE = {
        "戚梦洲": {"faction": "大景武成监", "surfaceRealm": 8},
        "曹寂": {"faction": "大景内廷", "surfaceRealm": 2},
        "李空厌": {"faction": "隐世散人", "surfaceRealm": 12},
        "姜无断": {"faction": "独行大侠", "surfaceRealm": 10},
        "阴重华": {"faction": "西北散人", "surfaceRealm": 11},
        "崔衡之": {"faction": "衍圣书院", "surfaceRealm": 9},
        "江照野": {"faction": "青城剑派", "surfaceRealm": 8},
        "李衡岳": {"faction": "河洛李氏", "surfaceRealm": 7},
        "七时": {"faction": "江湖散人", "surfaceRealm": 4},
        "陆离": {"faction": "江湖散人", "surfaceRealm": 0},
        "长夜欢": {"faction": "金雀画舫", "surfaceRealm": 3},
        "雾岛萤": {"faction": "江湖散人", "surfaceRealm": 5},
        "厉声": {"faction": "江湖散人", "surfaceRealm": 6},
        "阿依古丽": {"faction": "江湖散人", "surfaceRealm": 5},
        "涂山小雀": {"faction": "江湖散人", "surfaceRealm": 0},
    }
    realm_map = [
        ("天楼", 12), ("玄三", 11), ("玄二", 10), ("玄一", 9),
        ("八生", 8), ("七生", 7), ("六生", 6), ("五生", 5),
        ("四生", 4), ("三生", 3), ("二生", 2), ("一生", 1), ("未开脉", 0),
    ]
    out: dict[str, dict] = {}
    for prov in PROVINCES:
        pdir = CHARS_DIR / prov
        if not pdir.is_dir():
            continue
        for fp in sorted(pdir.glob("人物详情_*.txt")):
            name = fp.stem.replace("人物详情_", "", 1)
            poly_bio = ROOT / "Source" / "Polyphony" / prov / f"骨相_{name}.txt"
            txt = (poly_bio if (INCLUDE_POLYPHONY and poly_bio.exists()) else fp).read_text(encoding="utf-8")
            m_g = re.search(r"性别\s*[:：]\s*(男|女)", txt)
            m_f = re.search(r"(?:所属势力|势力)\s*[:：]\s*([^\n（(]+)", txt)
            m_r = re.search(r"(?:武道境界|境界)\s*[:：]\s*([^\n]+)", txt)
            r_raw = m_r.group(1) if m_r else ""
            r_num = 3
            for kw, val in realm_map:
                if kw in r_raw:
                    r_num = val
                    break
            fac = m_f.group(1).strip() if m_f else "独行"
            if name in SECRET_SURFACE_OVERRIDE:
                fac = SECRET_SURFACE_OVERRIDE[name]["faction"]
                r_num = SECRET_SURFACE_OVERRIDE[name]["surfaceRealm"]
            out[name] = {
                "prov": prov,
                "gender": m_g.group(1) if m_g else "未知",
                "faction": fac,
                "surfaceRealm": r_num,
            }
    print(f"[DATA] Harvested {len(out)} anti-spoiler public character index entries")
    return out


def build_fengwuzhi_lite() -> dict | None:
    """Build compact offline fallback payload for in-card 《流年风物志》 from data/fengwuzhi.json."""
    fw_path = ROOT / "data" / "fengwuzhi.json"
    if not fw_path.is_file():
        return None
    raw = json.loads(fw_path.read_text(encoding="utf-8"))
    provinces = [
        {k: p[k] for k in ("name", "capital", "macro", "poem", "neighbors", "x", "y") if k in p}
        for p in raw.get("provinces", [])
    ]
    storylines = [
        {k: s[k] for k in ("title", "province", "location", "threshold", "tag", "rumor", "public_cast") if k in s}
        for s in raw.get("storylines", [])
    ]
    characters = [
        {k: c[k] for k in ("name", "province", "faction", "realm", "gender", "age", "identity") if k in c}
        for c in raw.get("characters", [])
    ]
    return {"provinces": provinces, "storylines": storylines, "characters": characters}


def extract_rumor_pool(public_chars: dict[str, dict]) -> dict:
    """Build anti-spoiler 不由己 rumor pool from public characters & 38 storylines."""
    # Exclude ultra-secret hidden boss / dead ghost from generic daytime sighting pool
    EXCLUDE_CHAR_RUMORS = {"李空厌", "苏绛雪", "戚晏", "李持盈", "曹寂", "张梦白", "白衡", "陆怀远"}
    SURFACE_ALIAS = {"戚梦洲": "沈知白", "涂山小雀": "小雀", "阴重华": "阴散人"}
    chars_pool: list[dict] = []
    for name, info in sorted(public_chars.items()):
        if name in EXCLUDE_CHAR_RUMORS:
            continue
        disp = SURFACE_ALIAS.get(name, name)
        prov = info["prov"]
        fac = info["faction"]
        no_fac = (not fac) or fac in ("无", "独行") or fac.startswith("无（")
        who_prefix = "" if no_fac else f"{fac}的"
        chars_pool.append({
            "name": name,
            "prov": prov,
            "faction": fac,
            "spot": f"{prov}茶肆" if no_fac else fac,
            "text": f"茶楼客旅闲谈间提及，{who_prefix}{disp}近几日曾在{prov}一带露过面，似在料理一桩门中或江湖旧事，有心人或可在当地打听其行踪。",
        })

    stories_pool: list[dict] = []
    for prov in PROVINCES:
        sdir = STORIES_DIR / prov
        if not sdir.is_dir():
            continue
        for fp in sorted(sdir.glob("剧情线_*.txt")):
            sname = fp.stem.replace("剧情线_", "", 1)
            txt = fp.read_text(encoding="utf-8")
            # Extract safe rumor snippet from the else-if rumor section (never from active plot or secret spoilers)
            m_rum = re.search(r"传闻[：:]\s*([^\n<]{12,140})", txt)
            if m_rum:
                rtxt = m_rum.group(1).strip()
            else:
                rtxt = f"{prov}街巷近来悄悄流传一桩奇事，茶肆里老客提起「{sname}」都压低嗓门，说是非同寻常的江湖风波。"
            # Strict anti-spoiler check: never leak Zhelonghui or hidden identities in rumors
            if any(bad in rtxt for bad in ("蛰龙会", "李空厌", "公子阙", "绯夜玥", "五毒教")):
                rtxt = f"{prov}坊间近旬暗流频动，老茶客隐约提起城外近来怪事连连，似有一桩牵动多方的风波正在酝酿。"
            stories_pool.append({
                "name": sname,
                "prov": prov,
                "hookTitle": f"{prov}市井奇闻",
                "text": rtxt,
            })

    print(f"[DATA] Built 不由己 rumor pool: {len(chars_pool)} character sightings + {len(stories_pool)} storyline hooks")
    return {"chars": chars_pool, "stories": stories_pool}


def optimize_art() -> dict[str, str]:
    OPT_DIR.mkdir(parents=True, exist_ok=True)
    spec_cache_path = OPT_DIR / "_spec_cache.json"
    prev_specs = {}
    if spec_cache_path.exists():
        try:
            prev_specs = json.loads(spec_cache_path.read_text(encoding="utf-8"))
        except Exception:
            prev_specs = {}
    cur_specs = {fname: [w, h, q] for _, (fname, w, h, q) in ART_SPECS.items()}
    ps_cmds = [
        "Add-Type -AssemblyName System.Drawing",
        "$enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1",
    ]
    need_run = False
    for _, (fname, w, h, q) in ART_SPECS.items():
        src = ART_DIR / fname
        dst = OPT_DIR / fname
        if not src.exists():
            raise FileNotFoundError(f"Missing generated art: {src}")
        spec_changed = prev_specs.get(fname) != [w, h, q]
        if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime or spec_changed:
            need_run = True
            s_esc = str(src).replace("'", "''")
            d_esc = str(dst).replace("'", "''")
            ps_cmds.append(
                f"$img = [System.Drawing.Image]::FromFile('{s_esc}'); "
                f"$bmp = New-Object System.Drawing.Bitmap({w}, {h}); "
                f"$g = [System.Drawing.Graphics]::FromImage($bmp); "
                f"$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic; "
                f"$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality; "
                f"$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality; "
                f"$g.DrawImage($img, 0, 0, {w}, {h}); "
                f"$ep = New-Object System.Drawing.Imaging.EncoderParameters(1); "
                f"$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]{q}); "
                f"$bmp.Save('{d_esc}', $enc, $ep); "
                f"$g.Dispose(); $bmp.Dispose(); $img.Dispose();"
            )

    if need_run:
        subprocess.run(["pwsh", "-NoProfile", "-Command", "\n".join(ps_cmds)], check=True)
        spec_cache_path.write_text(json.dumps(cur_specs, ensure_ascii=False, indent=2), encoding="utf-8")

    art_map: dict[str, str] = {}
    total_raw = 0
    for token, (fname, *_rest) in ART_SPECS.items():
        raw = (OPT_DIR / fname).read_bytes()
        total_raw += len(raw)
        art_map[token] = "data:image/jpeg;base64," + base64.b64encode(raw).decode("ascii")
    print(f"[ART]  Optimized {len(ART_SPECS)} artworks -> {total_raw:,} bytes raw (~{int(total_raw * 1.34):,} bytes Base64)")
    return art_map


def inject_tokens(text: str, mapping: dict[str, str]) -> str:
    out = text
    for k, v in mapping.items():
        out = out.replace(k, v)
    return out


def make_regex(
    name: str,
    find_regex: str,
    replace_str: str,
    *,
    placement: list[int] | None = None,
    markdown_only: bool = True,
    prompt_only: bool = False,
    disabled: bool = False,
    min_depth: int | None = None,
    max_depth: int | None = None,
) -> dict:
    return {
        "id": stable_id("regex:" + name),
        "scriptName": name,
        "findRegex": find_regex,
        "replaceString": replace_str,
        "trimStrings": [],
        "placement": placement if placement is not None else [2],
        "disabled": disabled,
        "markdownOnly": markdown_only,
        "promptOnly": prompt_only,
        "runOnEdit": True,
        "substituteRegex": 0,
        "minDepth": min_depth,
        "maxDepth": max_depth,
    }


def make_th_script(name: str, content: str, *, info: str = "", buttons: list[dict] | None = None) -> dict:
    return {
        "type": "script",
        "enabled": True,
        "name": name,
        "id": stable_id("th:" + name),
        "info": info,
        "content": content,
        "button": {"enabled": bool(buttons), "buttons": buttons or []},
        "data": {},
        "export_with": {"data": True, "button": True},
    }


def convert_worldbook_to_v3(wb: dict) -> dict:
    pos_map = {0: "before_char", 1: "after_char", 4: "after_char"}
    entries_out = []
    raw_entries = wb.get("entries", {})
    it = raw_entries.values() if isinstance(raw_entries, dict) else raw_entries
    for idx, e in enumerate(it):
        pos_num = e.get("position", 0)
        entries_out.append({
            "id": e.get("uid", idx),
            "keys": e.get("key", []),
            "secondary_keys": e.get("keysecondary", []),
            "comment": e.get("comment", ""),
            "content": e.get("content", ""),
            "constant": bool(e.get("constant", False)),
            "selective": bool(e.get("selective", True)),
            "insertion_order": int(e.get("order", 100)),
            "enabled": not bool(e.get("disable", False)),
            "position": pos_map.get(pos_num, "before_char"),
            "use_regex": True,
            "extensions": {
                "position": pos_num,
                "exclude_recursion": bool(e.get("excludeRecursion", False)),
                "display_index": e.get("displayIndex", idx),
                "probability": e.get("probability", 100),
                "useProbability": bool(e.get("useProbability", True)),
                "depth": e.get("depth", 4),
                "selectiveLogic": e.get("selectiveLogic", 0),
                "group": e.get("group", ""),
                "group_override": bool(e.get("groupOverride", False)),
                "group_weight": e.get("groupWeight", 100),
                "prevent_recursion": bool(e.get("preventRecursion", False)),
                "delay_until_recursion": bool(e.get("delayUntilRecursion", False)),
                "scan_depth": e.get("scanDepth", None),
                "match_whole_words": e.get("matchWholeWords", None),
                "use_group_scoring": bool(e.get("useGroupScoring", False)),
                "case_sensitive": e.get("caseSensitive", None),
                "automation_id": e.get("automationId", ""),
                "role": 0 if e.get("role") is None else e.get("role"),
                "ignore_budget": bool(e.get("ignoreBudget", False)),
                "vectorized": bool(e.get("vectorized", False)),
                "sticky": e.get("sticky", 0),
                "cooldown": e.get("cooldown", 0),
                "delay": e.get("delay", 0),
            },
        })
    return {"name": "刀剑遣流年", "entries": entries_out}


def build_preview_html(cards: dict[str, str], welcome_html: str, creator_html: str, engine_scripts: list[str], hud_js: str) -> None:
    def render_sample(tpl: str, vals: list[str]) -> str:
        s = tpl
        for i, v in enumerate(vals, start=1):
            s = s.replace(f"${i}", v)
        return s

    sample_scene = render_sample(cards["scene"], [
        "元狩二年四月初三 · 申时六刻", "谷雨", "昼", "细雨微凉", "江南·姑苏·平江坊素月医庐", "素月看诊趣·第二幕"
    ])
    sample_combat = render_sample(cards["combat"], [
        "汴京·慈宁宫偏阁廊下 · 烛影微动",
        "沈清舟｜六生（稳固）｜百炼青钢剑·《绕指柔剑》（意）兼《涉泥行》（灵）｜伴兽乘黄守侧未入内阁",
        "戚梦洲｜玄一（稳固）｜《紫微垣》（意）｜素鞘名器《静渊》·《静渊秋水剑》（心）未出鞘，以鞘代剑压腕试锋",
        "敌高三境兼玄气压制，气势宛如秋水压檐；永宁长公主未拔剑出鞘，仅以剑鞘三寸劲试探来人根骨与心性",
        "斜撤半步以《绕指柔剑》化开剑鞘点腕三寸之劲，旋身借廊柱卸力抢回半尺身位",
        "己方气血 -8、真气 -14，腕脉微震；戚梦洲收鞘颔首，未再逼近"
    ])
    sample_wuji = render_sample(cards["wuji"], [
        "偶有所得",
        "演武坪晨练《绕指柔剑》转《真武两仪剑》真气滞涩时，得玄二掌教叶守阳真人当面点拨「先把自家门户守圆、气机留腕三分」之剑理关窍，腕底燥气归海，对两仪剑势有所触动。"
    ])
    sample_trait = render_sample(cards["trait"], [
        "天生剑骨",
        "指节扣住剑柄刹那，腕底寒铁隐隐轻鸣，顺势捕捉到对方剑鞘前探的半寸滞隙，抢先半息沉步化开劲锋。"
    ])
    sample_art_cast = render_sample(cards["art_cast"], [
        "戚梦洲",
        "玄经 · 招式",
        "《紫微垣》 · 静渊秋水剑",
        "素鞘未出而秋水气机先压檐角，廊下烛火齐齐向内一敛，三寸劲风凝如寒冰直点手腕。"
    ])
    sample_bond = render_sample(cards["bond"], [
        "情缘既定 · 两心相知",
        "沈清舟 × 李持盈",
        "这慈宁宫冷夜漫长，往后你若肯留一盏灯，哀家便许你半座皇城风雨无虞。",
        "赤金凤首玉步摇 · 情谊：定情（好感 +165）"
    ])
    sample_story_1 = render_sample(cards["story"], [
        "<p>暮春细雨斜斜掠过玉华集青石长街，檐角垂落的水珠敲在茶棚油布上，沙沙作响。茶棚深处碳炉微红，一袭烟青大氅裹着月白道衫的女子正垂眸拢着铜手炉，鼻尖被山风吹得微粉。</p>"
        "<p>{冰清颐}「外头雨势一时半刻停不了。若只是避雨，坐西边长凳便是。」</p>"
        "<p>{冰清颐}「若是为药行那批断供的三七而来，趁早别在贫道跟前绕弯子。」</p>"
        "<p>旁边炭火噼啪一响，柳青霜合上膝头泛黄的账册，纤指轻轻叩了两下铜算盘，嘴角噙着一抹精明笑意。</p>"
        "<p>{柳青霜}「师姐话糙理不糙。均州百草大药行压价压了整整两月，这位少侠既从真武山下来，总不会真是专程来玉华集喝碗粗茶的吧？」</p>"
        "<p>{沈清舟}「在下途经玉华集，听闻樊口水路近来常有封蜡药箱夜出，特来向二位道长讨教一二。」</p>"
        "<p>灶旁提着粗陶茶壶的小道童闻言手一抖，险些把滚水浇到茶碗外头，忙缩着脖子插话。</p>"
        "<p>{阿木}「少侠小声些！刚才药行那两个收账伙计才从街口转过去呢！」</p>"
        "<p>冰清颐不再多言，只把铜手炉往袖里又缩了半寸，淡声补了一句。</p>"
        "<p>{冰清颐}「天黑前若查不清樊口水路的暗船，咱们便各走各的路。」</p>"
    ])
    sample_story_2 = render_sample(cards["story"], [
        "<p>三日后入夜，汴京慈宁宫暖阁内龙涎香袅袅浮动。灯影摇曳间，紫绸绣凤的长袍轻曳过金砖，崇宁太后李持盈倚在雕花紫檀榻上，指尖漫不经心转着半盏温热的安神茶。</p>"
        "<p>{李持盈}「哀家听闻你在襄州替玉真观办了桩极漂亮的差事。如今进了汴京，外戚与清流两头都在盯着你的落脚处，今夜敢独闯慈宁宫偏阁，凭的是胆气，还是真带了能让哀家动心的筹码？」</p>"
        "<p>廊外竹影微动，一袭素白暗纹常服的戚梦洲按着素鞘长剑立于廊柱暗影里，冷眸静静掠过阁内烛火，声线清峭如秋水。</p>"
        "<p>{戚梦洲}「太后娘娘，武成监的密折已递至御前。今夜这盏茶，还是莫让外人喝太久为好。」</p>"
        + sample_combat.strip()
        + sample_bond.strip()
        + sample_wuji.strip()
    ])
    sample_story_3 = render_sample(cards["story"], [
        "<p>暮雨顺着乌瓦檐角连成细线，滴在青石阶上溅起淡淡水烟。平江坊素月医庐门帘挑开一角，药香混着微凉水汽漫进堂内。桌案后白发垂肩的李雾月并未抬头，只用银匙慢条斯理地刮着瓷碗里的青黛药膏。</p>"
        "<p>{李雾月}「伸手。脉象虚浮成这副模样还敢淋着雨赶路，江湖上的年轻人都觉着自己长了九条命不成？」</p>"
        "<p>窗外廊下撑伞走来一道月白道影，冰清颐抖落伞沿水珠，顺手将油纸包着的驱寒姜糖搁在案角。</p>"
        "<p>{冰清颐}「顺路买的，别自作多情。再淋湿了染上风寒，药谷可没空替你煎第二副汤药。」</p>"
    ])
    sample_prof = render_sample(cards["prof"], [
        "绕指柔剑（山传·剑）",
        "拙 → 灵",
        "伏牛山雨夜苦战之后连日拆招复盘，又在平江坊听雨默演三百余遍，手腕一沉，原先转折滞涩之处忽然圆转如流水。",
        "冰清颐曾言：「剑势不在快，在收放由心，你这一步总算踏进门了。」",
        "出招衔接再无半分僵滞，借力粘剑卸劲更稳，同境切磋可从容化开对方三成抢攻。"
    ])
    sample_bt = render_sample(cards["bt"], [
        "二生 → 三生（四脉初成）",
        "伏牛山雨夜苦战脱身，回客栈借温水活血、静坐吐纳一整夜，将雨中应变所得化入气息收放，两脉周流不乱，方引劲分化，四脉豁然贯通。",
        "窗外晓雾散尽，案头铁剑轻颤发出一声清越低鸣，檐角露珠坠地无声。",
        "正式踏入江湖正式弟子行列（四脉贯流），真气续航与回气速率大增。"
    ])
    sample_gazette = render_sample(cards["gazette"], [
        "大景江湖录",
        "元狩二年四月初四 · 江南分印",
        "春闱武举放榜在即，钱塘演武台现神秘白衣剑客",
        "昨夜钱塘临渊演武台外三名关东悍匪寻衅滋事，未及十息便被一袭青衫过客连挑三刃，剑未出鞘而劲气透木三分。围观者疑其至少已入六生之境，却不留名号飘然入雨。",
        "「江南今年春水涨得急，藏在暗处的老龙旧蛇怕是都要翻身了。」—— 四照书院客卿·陆老夫子",
        "① 汴京春闱杏榜新揭；② 东越宁海港近旬频传海舶夜燃异火，市舶司已加派暗哨。"
    ])
    sample_rumor = render_sample(cards["rumor"], [
        "芳闻",
        "江南·姑苏平江坊",
        "茶楼客旅闲谈间提及，素月医庐那位白发女大夫近几日傍晚常去云帆古渡收鲜药，手旁总提着一盏青竹药笼，有心人顺着河埠走上一遭或许能碰个正着。"
    ])
    sample_sealed = render_sample(cards["sealed"], [
        "戚南烛",
        "襄州·真武山",
        "真武",
        "四生",
        "已写入角色卡世界书「刀剑遣流年_世界书」· 主角入世档案·戚南烛"
    ])
    sample_festival = render_sample(cards["festival"], [
        "东海祭海神节 · 宁海大典",
        "元狩二年二月十九 · 东越宁海大埠十三行栈桥",
        "早春东南海雾如纱，千艘福船降帆齐鸣海螺。红绸平安符系满桅杆，三牲清酒敬入深浪，木栈尽头鼓声震耳，年轻海客踏浪抢旗水花飞溅。",
        "祭海期间忌言翻沉漏破；潮生帮与市舶司同颁开春远洋水牌。"
    ])
    sample_notice = render_sample(cards["notice"], [
        "开山立派 · 听雪剑庐门规令谕",
        "元狩二年六月初八 · 江南姑苏",
        "今于太湖畔立匾开山，设听雪剑庐，以《绕指柔剑》镇山。凡入门者须重信守诺、护弱不欺，每月初一演武考校，违规欺民者立逐山门。",
        "宗门规模：草创 ｜ 驻地：江南·姑苏 ｜ 宗主：戚南烛"
    ])
    sample_sect_affair = render_sample(cards["sect_affair"], [
        "晋升",
        "真武",
        "晋升内门入室弟子令",
        "外门弟子戚南烛于伏牛山护药除匪有功，又于秋坪考校演练两仪剑架沉稳无滞，经戒律堂与传功堂合议核验无误。",
        "即日升入内门入室弟子，月俸增至八两，赐百炼青钢佩剑一柄，准入藏经阁二层请阅脉传剑谱。",
        "宋玄度：「师弟这一步走得扎实，往后山门巡守的重担可要分你一肩了。」",
        "元狩二年四月初九 · 襄州真武山紫霄宫"
    ])
    sample_livelihood = render_sample(cards["livelihood"], [
        "海客 · 熟手",
        "宁海大埠踏浪抢红旗",
        "借东南涌浪三步踏过湿滑铁锚链，反手稳稳摘下海神红旗，衣摆仅沾半寸咸水。",
        "赏银 30 两 ｜ 海客口碑大涨 ｜ 潮生帮商明珠青眼相看"
    ])
    sample_vu = render_sample(cards["var_done"], [
        "时序：推进至元狩二年四月初三·申时（谷雨）\n所在：切换至 江南·姑苏·平江坊素月医庐\n主角：银两 -120 文（诊金与金疮药），绕指柔剑领悟度升至「灵」\n人物：李雾月在场置 true，好感 +8（当前 +42）",
        json.dumps([
            {"op": "replace", "path": "/时序/日", "value": 3},
            {"op": "replace", "path": "/主角/银两", "value": 4880},
            {"op": "replace", "path": "/主角/武学/招式/绕指柔剑/领悟度", "value": "灵"},
            {"op": "replace", "path": "/人物/李雾月/好感", "value": 42}
        ], ensure_ascii=False, indent=2)
    ])

    welcome_srcdoc = welcome_html.replace("&", "&amp;").replace('"', "&quot;")
    creator_srcdoc = creator_html.replace("&", "&amp;").replace('"', "&quot;")

    demo_state = {
        "时序": {"年": 2, "月": 4, "日": 3, "时辰": "申", "刻": 6, "节气": "谷雨", "出生月": 3},
        "所在": {"州": "江南", "具体地点": "姑苏府·平江坊素月医庐", "环境": "细雨微凉", "归属势力": "移花游方医庐"},
        "主角": {
            "姓名": "沈清舟", "性别": "男", "年龄": 19, "生死": "存活", "势力": "真武",
            "境界": {"境": 6, "名称": "六生", "阶段": "稳固", "主修招式": "绕指柔剑"},
            "气血": {"当前": 92, "上限": 100}, "真气": {"当前": 84, "上限": 100},
            "经脉": {"状态": "通畅", "受损处": []},
            "伤势": [{"名称": "左肩擦伤", "类别": "外伤", "严重度": "轻伤", "已处理": True}],
            "银两": 350000,
            "手持兵刃": {"名称": "青钢长剑", "品阶": "精良"},
            "护具衣物": {"名称": "洗白青布袍", "品阶": "寻常"},
            "坐骑与伴兽": {
                "名称": "乘黄",
                "类别": "异兽",
                "品阶": "山海异兽",
                "折合境界": 7,
                "脚力减免": 60,
                "亲近": 78,
                "体况": "充盈",
                "鞍甲": "",
                "特质": "体大如骏马、修长似雪狐、背生玉角，跨州脚力减免 60%，危难负主脱身可甩开玄一"
            },
            "武学": {
                "招式": {
                    "十路剑": {"流派": "剑", "传承": "馆传", "领悟度": "灵"},
                    "绕指柔剑": {"流派": "剑", "传承": "山传", "领悟度": "拙"},
                    "松风长拳": {"流派": "拳脚", "传承": "山传", "领悟度": "拙"}
                },
                "身法": {
                    "涉泥行": {"传承": "馆传", "领悟度": "灵"}
                },
                "运劲与玄经": {},
                "秘艺": {}
            },
            "悟机": {"当前": 12, "保底计数": 2},
            "待报突破": [],
            "营生": {"镖师": "初入行", "游医": "初入行"},
            "破境": {
                "下一目标": "六生·圆满",
                "目标条件": [],
                "气脉积淀": 33,
                "实绩计数": 1,
                "末次真战日": "",
                "立意叩关": False,
                "虐菜累计": 0,
                "调息累计": 0,
                "待演破境": ""
            }
        },
        "行囊": {
            "金疮药": {"数量": 3, "效用": "素月医庐精配止血散"},
            "干粮饼": {"数量": 4, "效用": "耐放麦饼"},
            "真武青铜腰牌": {"数量": 1, "效用": "真武山入室弟子信物"}
        },
        "人物": {
            "李持盈": {
                "在场": True, "性别": "女", "年龄": 42, "身份": "大景崇宁太后", "势力": "大景皇室",
                "位置": "汴京·开封皇城·慈宁宫暖阁", "生死": "存活",
                "境界": {"境": 6, "阶段": "圆满"},
                "气血": {"当前": 100, "上限": 100}, "真气": {"当前": 100, "上限": 100},
                "运劲与玄经": {"紫河车": {"类别": "运劲", "领悟度": "意"}},
                "常用招式": {
                    "河洛素心掌": {"流派": "拳脚", "传承": "脉传", "领悟度": "意", "耗气": 12},
                    "凤钗点穴": {"流派": "奇门", "传承": "山传", "领悟度": "灵", "耗气": 7}
                },
                "手持兵刃": {"名称": "赤金凤首玉步摇", "品阶": "名器"},
                "随身物": {"凤纹密令": {"名称": "凤纹密令", "数量": 1}},
                "客观关系": "两心相知", "好感": 165, "情谊": "定情",
                "心声": "这傻孩子连性命都肯押在哀家榻前，往后这慈宁宫冷夜，总算有个热乎人了。"
            },
            "李雾月": {
                "在场": True, "性别": "女", "年龄": 24, "身份": "素月医庐游方女医", "势力": "移花仙宫（暗）",
                "位置": "江南·姑苏·平江坊", "生死": "存活",
                "境界": {"境": 5, "阶段": "稳固"},
                "气血": {"当前": 100, "上限": 100}, "真气": {"当前": 94, "上限": 100},
                "运劲与玄经": {"回风引": {"类别": "运劲", "领悟度": "意"}},
                "常用招式": {
                    "落英拂袖掌": {"流派": "拳脚", "传承": "脉传", "领悟度": "意", "耗气": 10},
                    "素问渡脉针": {"流派": "暗器", "传承": "脉传", "领悟度": "意", "耗气": 8}
                },
                "手持兵刃": {"名称": "青竹药针匣", "品阶": "精良"},
                "随身物": {"青黛止血膏": {"名称": "青黛止血膏", "数量": 2}, "玉露银针": {"名称": "玉露银针", "数量": 1}},
                "客观关系": "医庐熟客", "好感": 42, "情谊": "萌芽",
                "心声": "这小子脉象倒是干净，比姑苏城里那群满嘴客套的世家子弟顺眼几分，只是别查到我药匣最底那层才好。"
            },
            "冰清颐": {
                "在场": True, "性别": "女", "年龄": 23, "身份": "玉真观大师姐", "势力": "玉真观",
                "位置": "襄州·朝阳岭", "生死": "存活",
                "境界": {"境": 6, "阶段": "稳固"},
                "气血": {"当前": 100, "上限": 100}, "真气": {"当前": 100, "上限": 100},
                "运劲与玄经": {"半夏": {"类别": "运劲", "领悟度": "灵"}},
                "常用招式": {
                    "雪霁绕云剑": {"流派": "剑", "传承": "脉传", "领悟度": "意", "耗气": 12},
                    "踏雪寻梅步": {"流派": "身法", "传承": "脉传", "领悟度": "灵", "耗气": 8}
                },
                "手持兵刃": {"名称": "青萍软剑", "品阶": "名器"},
                "随身物": {"暖手铜炉": {"名称": "暖手铜炉", "数量": 1}},
                "客观关系": "邻峰道脉同道", "好感": 65, "情谊": "倾心",
                "心声": "山风又冷了，也不知他下山这几日有没有好好添衣，上次茶摊的事还没来得及郑重谢过。"
            },
            "戚梦洲": {
                "在场": True, "性别": "女", "年龄": 29, "身份": "大景永宁长公主", "势力": "大景皇室",
                "位置": "汴京·永宁长公主府", "生死": "存活",
                "境界": {"境": 9, "阶段": "稳固"},
                "气血": {"当前": 100, "上限": 100}, "真气": {"当前": 100, "上限": 100},
                "运劲与玄经": {"紫微垣": {"类别": "玄经", "领悟度": "意"}},
                "常用招式": {
                    "静渊秋水剑": {"流派": "剑", "传承": "心传", "领悟度": "心", "耗气": 28},
                    "六合游身": {"流派": "身法", "传承": "脉传", "领悟度": "意", "耗气": 10}
                },
                "手持兵刃": {"名称": "长剑《静渊》", "品阶": "名器"},
                "随身物": {}, "客观关系": "暗中试探", "好感": 24, "情谊": "无",
                "心声": "根骨倒还端正，且看他面对慈宁宫那位时守不守得住本心。"
            },
            "柳青霜": {
                "在场": False, "性别": "女", "年龄": 24, "身份": "玉真观外务执事", "势力": "玉真观",
                "位置": "襄州·玉华集药市", "生死": "存活",
                "境界": {"境": 4, "阶段": "稳固"},
                "气血": {"当前": 100, "上限": 100}, "真气": {"当前": 100, "上限": 100},
                "运劲与玄经": {},
                "常用招式": {"青锋截脉剑": {"流派": "剑", "传承": "山传", "领悟度": "灵", "耗气": 6}},
                "手持兵刃": {"名称": "青钢细剑", "品阶": "精良"},
                "随身物": {}, "客观关系": "同道", "好感": 32, "情谊": "无"
            },
            "姜无断": {
                "在场": False, "性别": "男", "年龄": 46, "身份": "江南高义儒侠", "势力": "独行大侠（明）",
                "位置": "杭州·西湖茶舫", "生死": "存活", "客观关系": "陌路",
                "好感": 18, "情谊": "无"
            }
        },
        "江湖": {
            "天下大势": "承平暗涌",
            "日程": [],
            "剧情线": {
                "当前": "素月看诊趣",
                "已触发": ["玉华集风波", "素月看诊趣"],
                "已完成": ["玉华集风波"],
                "结局记录": {"玉华集风波": "仗义解围"},
                "节点状态": {"素月看诊趣": {"当前幕": "第二幕"}}
            }
        }
    }

    safe_hud_js = hud_js.replace("</script>", "<\\/script>")
    safe_engines_html = "".join(
        f"<script>\n{s.replace('</script>', '<\\/script>')}\n</script>\n" for s in engine_scripts
    )

    preview = f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>刀剑遣流年 v{APP_VERSION} · 宋韵前端全模块视觉预览（Cloudflare R2 实图）</title>
<style>
  body {{
    margin: 0; padding: 24px 14px 110px;
    background: #e7dfd0;
    color: #1a242b;
    font-family: "Noto Serif SC", "Songti SC", "STSong", serif;
    transition: background .25s ease, color .25s ease;
  }}
  html[data-dj-tone="warm"] body {{ background: #e2d2ae; color: #261d12; }}
  html[data-dj-tone="night"] body {{ background: #11100f; color: #ece5d8; }}
  .pv-top {{
    max-width: 860px; margin: 0 auto 22px;
    padding: 16px 22px; border-radius: 8px;
    background: var(--dj-card-bg, #f7f3e8); border: 1px solid var(--dj-card-bd, var(--dj-card-line, rgba(184,148,79,.4)));
    box-shadow: 0 10px 28px rgba(16,24,30,.08);
    color: var(--dj-card-ink, #1a242b);
  }}
  .pv-top h1 {{ margin: 0; font-size: 19px; letter-spacing: .18em; }}
  .pv-top p {{ margin: 6px 0 0; font-size: 12.5px; color: var(--dj-card-soft, #546067); line-height: 1.7; }}
  .pv-sec {{ max-width: 860px; margin: 0 auto 28px; }}
  .pv-lbl {{
    font-size: 12px; letter-spacing: .22em; color: var(--dj-card-cel, #2f5e62); font-weight: 600;
    margin: 0 0 8px 4px;
  }}
  .pv-floor-tag {{
    font-size: 11px; letter-spacing: .14em; color: var(--dj-card-mute, #6c777d);
    margin: 14px 6px 4px;
  }}
  iframe.pv-frame {{ width: 100%; border: none; background: transparent; display: block; }}
</style>
</head>
<body>
  <div class="pv-top">
    <h1>刀剑遣流年 v{APP_VERSION} · 宋韵前端视觉预览</h1>
    <p><strong>卷面与丹青调校：</strong>点任意正文卷右上角「⚙ 阅读设置」或底部岁录/流年匣里的「阅读」，即可切三套皮肤、字体字号、正文丹青显示档位、在场团扇与私密秘卷（本预览已为李持盈设定情 +165，开启秘卷后点其小像即可切看 7 幅秘卷；默认配 350 两银子与山海异兽「乘黄」，可在流年匣测试坊市购马、养护与撤回）。</p>
    <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <span style="font-size:12px;color:#747f84;">驭兽预览态一键切换：</span>
      <button type="button" onclick="__pvSetMount('beast')" style="padding:4px 10px;border:1px solid #2f5e62;background:#2f5e62;color:#f6f2e8;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">山海异兽 · 乘黄</button>
      <button type="button" onclick="__pvSetMount('horse')" style="padding:4px 10px;border:1px solid rgba(184,148,79,.55);background:#f6f2e8;color:#1a242b;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">良驹 · 塞外名驹（疲惫态）</button>
      <button type="button" onclick="__pvSetMount('none')" style="padding:4px 10px;border:1px solid rgba(184,148,79,.55);background:#f6f2e8;color:#1a242b;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">无坐骑（空态）</button>
      <span style="font-size:12px;color:#747f84;margin-left:8px;">先天命格补录测试：</span>
      <button type="button" onclick="__pvResetTraitBackfill()" style="padding:4px 10px;border:1px solid #a5342e;background:#fff6f0;color:#8c201b;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">重置老档补录入口</button>
    </div>
    <div style="margin-top:12px;padding-top:10px;border-top:1px dashed rgba(173,138,75,.36);">
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
        <span style="font-size:12px;color:#747f84;font-weight:700;">脉境十三境全态预览：</span>
        <span id="pvRealmBtns" style="display:inline-flex;gap:4px;flex-wrap:wrap;"></span>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12px;color:#5d6a70;">
        <span>小阶：</span>
        <button type="button" class="pv-st-btn" data-pv-stage="初入" onclick="__pvSetStage('初入')" style="padding:2px 9px;border:1px solid rgba(173,138,75,.45);background:#faf6ec;color:#1a242b;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">初入</button>
        <button type="button" class="pv-st-btn" data-pv-stage="稳固" onclick="__pvSetStage('稳固')" style="padding:2px 9px;border:1px solid rgba(173,138,75,.45);background:#faf6ec;color:#1a242b;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">稳固</button>
        <button type="button" class="pv-st-btn" data-pv-stage="圆满" onclick="__pvSetStage('圆满')" style="padding:2px 9px;border:1px solid rgba(173,138,75,.45);background:#faf6ec;color:#1a242b;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">圆满</button>
        <span style="margin-left:8px;">实绩蓄势：</span>
        <button type="button" class="pv-st-fill" data-pv-fill="0" onclick="__pvSetFill(0)" style="padding:2px 8px;border:1px solid rgba(173,138,75,.45);background:#faf6ec;color:#1a242b;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">初凝</button>
        <button type="button" class="pv-st-fill" data-pv-fill="50" onclick="__pvSetFill(50)" style="padding:2px 8px;border:1px solid rgba(173,138,75,.45);background:#faf6ec;color:#1a242b;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">渐盈</button>
        <button type="button" class="pv-st-fill" data-pv-fill="100" onclick="__pvSetFill(100)" style="padding:2px 8px;border:1px solid rgba(173,138,75,.45);background:#faf6ec;color:#1a242b;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">满溢</button>
        <span style="margin-left:8px;">硬关隘：</span>
        <button type="button" id="pvGateBtn" onclick="__pvToggleGate()" style="padding:2px 9px;border:1px solid rgba(46,102,92,.45);background:#f2f8f6;color:#2e5d52;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">已配齐</button>
        <span style="margin-left:8px;">经脉：</span>
        <button type="button" id="pvMerBtn" onclick="__pvToggleMeridian()" style="padding:2px 9px;border:1px solid rgba(46,102,92,.45);background:#f2f8f6;color:#2e5d52;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">通畅</button>
        <span style="margin-left:8px;">卷面：</span>
        <button type="button" onclick="__pvSetTone('paper')" style="padding:2px 9px;border:1px solid rgba(173,138,75,.45);background:#f7f4ec;color:#1a242b;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">素宣</button>
        <button type="button" onclick="__pvSetTone('warm')" style="padding:2px 9px;border:1px solid rgba(173,138,75,.45);background:#f3e7cc;color:#2b2116;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">暖笺</button>
        <button type="button" onclick="__pvSetTone('night')" style="padding:2px 9px;border:1px solid rgba(214,182,118,.45);background:#1b1814;color:#ede5d4;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;">玄墨</button>
      </div>
    </div>
  </div>

  <div class="pv-sec" id="chat">
    <div class="pv-lbl">壹 · 宋韵剧场正文美化（显式 &#123;角色名&#125;「对白」协议 · 108×108 玉框方像 + 无立绘篆印 + 主角右对齐 + 同人续言合并）</div>

    <div class="pv-floor-tag">第 1 楼 · 襄州玉华集雨廊（冰清颐连续两句自动合并气泡 + 柳青霜 + 沈清舟右对齐主角笺 + 阿木无立绘宋版篆印 + 冰清颐隔段续言笺）</div>
    <div class="mes"><div class="mes_text">{sample_scene}{sample_story_1}</div></div>

    <div class="pv-floor-tag">第 2 楼 · 汴京慈宁宫暖阁（李持盈/戚梦洲宫廷绛金剧场卡 + 演武笺 + 情缘卷立绘 + 悟机笺）</div>
    <div class="mes"><div class="mes_text">{sample_story_2}</div></div>

    <div class="pv-floor-tag">第 3 楼 · 江南素月医庐重逢（李雾月烟雨苍碧剧场卡；冰清颐再次登场不再落「初逢」印）</div>
    <div class="mes"><div class="mes_text">{sample_story_3}</div></div>

    <div class="pv-lbl" style="margin-top:26px;">贰 · 其余宋画场景卡与岁录校验抽屉</div>
    <div class="mes"><div class="mes_text">
      {sample_sealed}
      {sample_trait}
      {sample_art_cast}
      {sample_festival}
      {sample_notice}
      {sample_sect_affair}
      {sample_livelihood}
      {sample_rumor}
      {sample_prof}
      {sample_bt}
      {sample_gazette}
      {sample_vu}
    </div></div>
  </div>

  <div class="pv-sec">
    <div class="pv-lbl">叁 · 开卷欢迎页（三段式古卷留白 · first_mes）</div>
    <iframe class="pv-frame" style="height:820px;" srcdoc="{welcome_srcdoc}"></iframe>
  </div>

  <div class="pv-sec">
    <div class="pv-lbl">肆 · 入世卷（官方身世/自行造册 · 12州44势力261真武学 · 实时天道推演可二次修改）</div>
    <iframe class="pv-frame" style="height:860px;" srcdoc="{creator_srcdoc}"></iframe>
  </div>

  <script>
    window.__DJQLN_DEMO_STATE__ = {json.dumps(demo_state, ensure_ascii=False)};
    window.__pvSetMount = function(mode) {{
      var st = window.__DJQLN_DEMO_STATE__;
      if (!st || !st.主角) return;
      if (mode === 'beast') {{
        st.主角.坐骑与伴兽 = {{ 名称: '乘黄', 类别: '异兽', 品阶: '山海异兽', 折合境界: 7, 脚力减免: 60, 亲近: 78, 体况: '充盈', 鞍甲: '', 特质: '体大如骏马、修长似雪狐、背生玉角，跨州脚力减免 60%，危难负主脱身可甩开玄一' }};
      }} else if (mode === 'horse') {{
        st.主角.坐骑与伴兽 = {{ 名称: '塞外名驹', 类别: '良驹', 品阶: '名驹', 折合境界: 0, 脚力减免: 45, 亲近: 64, 体况: '疲惫', 鞍甲: '', 特质: '日行五百里，险途极速脱身（当前疲惫，可点延医调理或草料照料）' }};
      }} else {{
        st.主角.坐骑与伴兽 = null;
      }}
      window.dispatchEvent(new CustomEvent('djqln:preview-refresh'));
    }};
    window.__pvResetTraitBackfill = function() {{
      var st = window.__DJQLN_DEMO_STATE__;
      if (st && st.主角) st.主角.先天特质 = [];
      window.__DJQLN_PREVIEW_TRAITS_LOCKED__ = false;
      window.dispatchEvent(new CustomEvent('djqln:preview-refresh'));
    }};
    (function initMeridianPreviewBar() {{
      var REALMS = [
        [0, '未开脉'], [1, '一生'], [2, '二生'], [3, '三生'], [4, '四生'],
        [5, '五生'], [6, '六生'], [7, '七生'], [8, '八生'],
        [9, '玄一·缁衣'], [10, '玄二·抟身'], [11, '玄三·谒阙'], [12, '天楼']
      ];
      var STAKES_TABLE = [2, 2, 2, 2, 3, 3, 3, 4, 4, 2, 2, 2, 0];
      var curR = 6, curSt = '圆满', curFill = 100, curGateReady = true, curMer = '通畅', curTone = null;
      var wrap = document.getElementById('pvRealmBtns');
      function syncBtns() {{
        if (wrap) {{
          wrap.querySelectorAll('button').forEach(function(b) {{
            var on = Number(b.dataset.r) === curR;
            b.style.background = on ? '#2f5e62' : '#faf6ec';
            b.style.color = on ? '#f6f2e8' : '#1a242b';
            b.style.borderColor = on ? '#2f5e62' : 'rgba(173,138,75,.45)';
          }});
        }}
        document.querySelectorAll('.pv-st-btn').forEach(function(b) {{
          var on = b.dataset.pvStage === curSt && curR > 0;
          b.style.background = on ? '#ad8a4b' : '#faf6ec';
          b.style.color = on ? '#fffdf8' : '#1a242b';
        }});
        document.querySelectorAll('.pv-st-fill').forEach(function(b) {{
          var on = Number(b.dataset.pvFill) === curFill;
          b.style.background = on ? '#2f5e62' : '#faf6ec';
          b.style.color = on ? '#f6f2e8' : '#1a242b';
        }});
        var gb = document.getElementById('pvGateBtn');
        if (gb) {{
          gb.textContent = curGateReady ? '已配齐' : '缺硬锁';
          gb.style.background = curGateReady ? '#f2f8f6' : '#fdf2f1';
          gb.style.color = curGateReady ? '#2e5d52' : '#9b2f2a';
          gb.style.borderColor = curGateReady ? 'rgba(46,102,92,.45)' : 'rgba(155,47,42,.55)';
        }}
        var mb = document.getElementById('pvMerBtn');
        if (mb) {{
          mb.textContent = curMer;
          mb.style.background = curMer === '通畅' ? '#f2f8f6' : '#fdf2f1';
          mb.style.color = curMer === '通畅' ? '#2e5d52' : '#9b2f2a';
          mb.style.borderColor = curMer === '通畅' ? 'rgba(46,102,92,.45)' : 'rgba(155,47,42,.55)';
        }}
      }}
      function applyState(openMer) {{
        var st = window.__DJQLN_DEMO_STATE__;
        if (!st || !st.主角) return;
        st.主角.境界 = st.主角.境界 || {{}};
        st.主角.境界.境 = curR;
        st.主角.境界.阶段 = curR === 0 ? '无' : curSt;
        var need = STAKES_TABLE[curR] != null ? STAKES_TABLE[curR] : 3;
        var stakes = curFill >= 100 ? need : (curFill >= 50 ? Math.max(1, Math.floor(need / 2)) : 0);
        st.主角.破境 = st.主角.破境 || {{ 下一目标: '', 目标条件: [] }};
        st.主角.破境.目标条件 = [];
        st.主角.破境.实绩计数 = stakes;
        st.主角.破境.气脉积淀 = need > 0 ? Math.min(100, Math.round((stakes / need) * 100)) : 100;
        st.主角.破境.立意叩关 = false;
        st.主角.破境.末次真战日 = '';
        st.主角.破境.虐菜累计 = 0;
        st.主角.破境.调息累计 = 0;
        st.主角.破境.待演破境 = '';
        st.主角.经脉 = {{
          状态: curMer,
          受损处: curMer === '通畅' ? [] : ['乘势连破新枝未老（须先压实）']
        }};
        // 根据“硬关隘已配齐 / 缺硬锁”动态配置功法，直观测试「立意叩关」与「前往研武 →」
        var ready = curGateReady;
        var mainProf = curR >= 12 ? '道'
          : (curR === 11 ? (ready ? '道' : '心')
          : (curR >= 9 ? (ready ? '心' : '意')
          : (curR >= 6 ? (ready ? '意' : '灵') : '灵')));
        var hasExtraYi = (curR >= 8 && ready) || curR >= 9;
        var hasXuan = curR >= 9 || (curR === 8 && ready);
        var hasYj = !hasXuan && (curR >= 7 || (curR === 6 && ready));
        st.主角.武学 = {{
          招式: (curR === 0 && !ready) ? {{}} : {{
            行路剑: {{ 流派: '剑', 传承: '馆传', 领悟度: mainProf, 耗气: 14, 路数: '轻快', 配套同源: false }},
            太岳刀: hasExtraYi ? {{ 流派: '刀', 传承: '脉传', 领悟度: '意', 耗气: 14, 路数: '沉雄', 配套同源: true }} : undefined,
            落英掌: hasExtraYi ? {{ 流派: '拳脚', 传承: '山传', 领悟度: '意', 耗气: 14, 路数: '绵密', 配套同源: false }} : undefined
          }},
          运劲与玄经: hasXuan ? {{ 太微玄经: {{ 类别: '玄经', 领悟度: curR >= 11 ? '心' : '意', 特质: '' }} }} : (hasYj ? {{ 归元劲: {{ 类别: '运劲', 领悟度: '灵', 特质: '' }} }} : {{}}),
          身法: {{}},
          秘艺: {{}}
        }};
        if (st.主角.武学.招式) {{
          Object.keys(st.主角.武学.招式).forEach(function(k) {{ if (st.主角.武学.招式[k] === undefined) delete st.主角.武学.招式[k]; }});
        }}
        syncBtns();
        var detail = {{}};
        if (openMer) detail.openDrawerTab = 'meridian';
        if (curTone) detail.tone = curTone;
        window.dispatchEvent(new CustomEvent('djqln:preview-refresh', {{ detail: detail }}));
      }}
      if (wrap) {{
        REALMS.forEach(function(pair) {{
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.dataset.r = String(pair[0]);
          btn.textContent = pair[1];
          btn.style.cssText = 'padding:2px 8px;border:1px solid rgba(173,138,75,.45);background:#faf6ec;color:#1a242b;border-radius:3px;cursor:pointer;font-family:inherit;font-size:12px;';
          btn.onclick = function() {{ curR = pair[0]; if (curR === 12) curSt = '圆满'; applyState(true); }};
          wrap.appendChild(btn);
        }});
      }}
      window.__pvSetStage = function(stName) {{ curSt = stName; if (curR === 0) curR = 4; applyState(true); }};
      window.__pvSetFill = function(v) {{ curFill = Number(v) || 0; applyState(true); }};
      window.__pvToggleGate = function() {{ curGateReady = !curGateReady; applyState(true); }};
      window.__pvToggleMeridian = function() {{ curMer = curMer === '通畅' ? '虚浮岔脉' : '通畅'; applyState(true); }};
      window.__pvSetTone = function(t) {{ curTone = t; applyState(true); }};
      syncBtns();
    }})();
  </script>
  {safe_engines_html}
  <script>
{safe_hud_js}
  </script>
</body>
</html>
"""
    OUT_PREVIEW.write_text(preview, encoding="utf-8")
    print(f"[PASS] Built {OUT_PREVIEW.relative_to(ROOT)} ({OUT_PREVIEW.stat().st_size:,} bytes)")


def main() -> None:
    if not WORLDBOOK_PATH.exists():
        raise FileNotFoundError(f"Run scripts/build_worldbook.py first: {WORLDBOOK_PATH}")

    art_map = optimize_art()
    factions_data = extract_public_factions()
    public_yunjin = extract_public_yunjin(factions_data)
    public_chars = extract_public_chars()
    rumor_pool = extract_rumor_pool(public_chars)
    realms_raw = json.loads((ROOT / "data" / "境界.json").read_text(encoding="utf-8"))
    road_raw = json.loads((ROOT / "data" / "十二州路网.json").read_text(encoding="utf-8"))
    traits_path = ROOT / "data" / "先天特质.json"
    traits_raw = json.loads(traits_path.read_text(encoding="utf-8")) if traits_path.exists() else {"rules": {}, "tiers": {}, "traits": []}
    portraits_path = ROOT / "data" / "人物立绘配置.json"
    portraits_cfg = json.loads(portraits_path.read_text(encoding="utf-8")) if portraits_path.exists() else {}
    live_upd_path = ROOT / "data" / "live_update_config.json"
    live_upd_cfg = json.loads(live_upd_path.read_text(encoding="utf-8")) if live_upd_path.exists() else {}
    live_upd_cfg["version"] = APP_VERSION
    live_upd_cfg["hudScriptId"] = stable_id("th:10 · 流年匣宋韵状态栏")
    fw_lite = build_fengwuzhi_lite()
    fw_lite_js = (
        json.dumps(fw_lite, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
        if fw_lite is not None
        else "null"
    )
    if fw_lite is not None:
        print(
            f"[DATA] Built compact fw_lite fallback ({len(fw_lite_js.encode('utf-8')):,} bytes: "
            f"{len(fw_lite['provinces'])} provinces, {len(fw_lite['storylines'])} storylines, {len(fw_lite['characters'])} characters)"
        )
    deduce_world: dict[str, dict] = {}
    fw_full_path = ROOT / "data" / "fengwuzhi.json"
    if fw_full_path.exists():
        fw_full = json.loads(fw_full_path.read_text(encoding="utf-8"))
        gated_story_titles = {
            "万花洁癖劫", "锦官火锅局", "樊楼微服趣", "凌霄偷雪酿",
            "秋坪会剑趣", "沧海焚舶_下", "龙首开面局", "冻蛟开匣", "毒蛊天心",
        }
        prov_map = {p.get("name", ""): p for p in fw_full.get("provinces", [])}
        for pr in PROVINCES:
            pinfo = prov_map.get(pr, {})
            spots = [s.split("：", 1)[0].split(":", 1)[0].strip() for s in (pinfo.get("要地") or [])[:6] if s]
            reg_str = "｜".join(x for x in [
                f"首府：{pinfo.get('capital', '')}" if pinfo.get("capital") else "",
                pinfo.get("short_desc", ""),
                f"要地：{'、'.join(spots)}" if spots else "",
            ] if x)
            roster = []
            for ch in fw_full.get("characters", []):
                if ch.get("province") != pr:
                    continue
                ident = str(ch.get("identity", "") or "").strip()
                if len(ident) > 46:
                    ident = ident[:45] + "…"
                roster.append({
                    "n": ch.get("name", ""),
                    "f": ch.get("faction", ""),
                    "g": ch.get("gender", ""),
                    "a": ch.get("age", ""),
                    "r": str(ch.get("realm", "") or "").split("（")[0].strip(),
                    "id": ident,
                })
            hooks = []
            for st_item in fw_full.get("storylines", []):
                if st_item.get("province") != pr:
                    continue
                t = st_item.get("title", "")
                if t in gated_story_titles:
                    continue
                rm = str(st_item.get("rumor", "") or "").strip()
                if len(rm) > 120:
                    rm = rm[:119] + "…"
                if t and rm:
                    hooks.append({"t": t, "h": rm})
            deduce_world[pr] = {"region": reg_str, "roster": roster, "hooks": hooks}
        deduce_world_js = json.dumps(deduce_world, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
        print(
            f"[DATA] Built anti-spoiler deduce_world truth ({len(deduce_world_js.encode('utf-8')):,} bytes across {len(deduce_world)} provinces)"
        )
    else:
        deduce_world_js = "{}"
    truth_bundle = {
        "realms": realms_raw.get("realms", []),
        "provinces": road_raw.get("provinces", {}),
        "traits": traits_raw.get("traits", []),
        "traitRules": traits_raw.get("rules", {}),
        "traitTiers": traits_raw.get("tiers", {}),
        "factions": factions_data,
        "publicChars": public_chars,
    }
    token_map = {
        **art_map,
        "__DATA_FACTIONS_JSON__": json.dumps(factions_data, ensure_ascii=False),
        "__DATA_PUBLIC_YUNJIN_JSON__": json.dumps(public_yunjin, ensure_ascii=False),
        "__DATA_TRAITS_JSON__": json.dumps(traits_raw, ensure_ascii=False),
        "__DATA_DEDUCE_WORLD_JSON__": deduce_world_js,
        "__DATA_TRUTH_JSON__": json.dumps(truth_bundle, ensure_ascii=False),
        "__DATA_RUMOR_POOL_JSON__": json.dumps(rumor_pool, ensure_ascii=False),
        "__DATA_PORTRAITS_JSON__": json.dumps(portraits_cfg, ensure_ascii=False),
        "__DATA_LIVE_UPDATE_JSON__": json.dumps(live_upd_cfg, ensure_ascii=False, separators=(",", ":")),
        "/*__DJH_FW_LITE__*/null": fw_lite_js,
    }

    # Extract inline card <style> blocks once from src/frontend/cards/*.html (single CSS source of truth)
    inline_xcard_specs = [
        ("bt", "breakthrough", "breakthrough_card.html"),
        ("prof", "proficiency", "proficiency_card.html"),
        ("combat", "combat", "combat_card.html"),
        ("gazette", "gazette", "gazette_card.html"),
        ("rumor", "rumor", "rumor_slip.html"),
        ("festival", "festival", "festival_scroll.html"),
        ("notice", "notice", "notice_board.html"),
        ("sect_affair", "sect_affair", "sect_affair_card.html"),
        ("livelihood", "livelihood", "livelihood_card.html"),
        ("bond", "bond", "bond_scroll.html"),
    ]
    inline_card_css_parts = []
    for _key, _kind, fname in inline_xcard_specs:
        raw_card_html = (FE_DIR / "cards" / fname).read_text(encoding="utf-8")
        sm = re.search(r"<style>([\s\S]*?)</style>", raw_card_html, re.IGNORECASE)
        if not sm:
            raise RuntimeError(f"Missing <style> block in inline card template: {fname}")
        css_chunk = inject_tokens(sm.group(1), token_map)
        css_chunk = re.sub(r"\s*\n+\s*", "", css_chunk).strip()
        inline_card_css_parts.append(css_chunk)
    merged_inline_card_css = "\n".join(inline_card_css_parts)
    token_map["'__DJ_INLINE_CARD_STYLES__'"] = json.dumps(merged_inline_card_css, ensure_ascii=False).replace("</", "<\\/")

    # Auto-bundle modular HUD sources (src/frontend/hud/*.js -> src/frontend/hud_liunianxia.js)
    from build_hud import build_hud
    build_hud()

    welcome_html = inject_tokens((FE_DIR / "welcome.html").read_text(encoding="utf-8"), token_map)
    creator_html = inject_tokens((FE_DIR / "char_creator.html").read_text(encoding="utf-8"), token_map)
    hud_js = inject_tokens((FE_DIR / "hud_liunianxia.js").read_text(encoding="utf-8"), token_map)
    static_truth_js = inject_tokens((ENGINE_DIR / "static_truth.js").read_text(encoding="utf-8"), token_map)
    time_engine_js = (ENGINE_DIR / "time_calendar_engine.js").read_text(encoding="utf-8")
    cult_engine_js = (ENGINE_DIR / "cultivation_wuji_engine.js").read_text(encoding="utf-8")
    combat_auto_js = (ENGINE_DIR / "combat_auto_engine.js").read_text(encoding="utf-8")
    econ_engine_js = (ENGINE_DIR / "economy_livelihood_engine.js").read_text(encoding="utf-8")
    rumor_guard_js = inject_tokens((ENGINE_DIR / "rumor_snapshot_engine.js").read_text(encoding="utf-8"), token_map)
    world_sit_js = (ENGINE_DIR / "world_situation_engine.js").read_text(encoding="utf-8")

    def compact_card(raw: str) -> str:
        # Collapse multi-line card HTML/CSS into one clean line so cards can be safely nested
        # inside <content> without CommonMark/marked.js prematurely closing .dj-story-frame.
        return re.sub(r"\s*\n+\s*", "", raw).strip()

    def inline_card(raw: str) -> str:
        # Wrap inline-embeddable story cards with blank lines so marked.js always treats them as
        # standalone HTML blocks inside .dj-story-body while keeping surrounding story text as <p>.
        return "\n\n" + compact_card(raw) + "\n\n"

    def xcard_placeholder(kind: str) -> str:
        # Type 1 HTML block (<pre>) survives blank lines inside raw model output without breaking
        # .dj-story-frame; 05b_inline_cards.js parses tolerantly and replaces it in place.
        return f'\n\n<pre class="dj-xc-raw dj-xc-{kind}">$1</pre>\n\n'

    cards = {
        "scene": compact_card(inject_tokens((FE_DIR / "cards" / "scene_header.html").read_text(encoding="utf-8"), token_map)),
        "story": inject_tokens((FE_DIR / "cards" / "story_scroll.html").read_text(encoding="utf-8"), token_map),
        "bt": inline_card(inject_tokens((FE_DIR / "cards" / "breakthrough_card.html").read_text(encoding="utf-8"), token_map)),
        "prof": inline_card(inject_tokens((FE_DIR / "cards" / "proficiency_card.html").read_text(encoding="utf-8"), token_map)),
        "combat": inline_card(inject_tokens((FE_DIR / "cards" / "combat_card.html").read_text(encoding="utf-8"), token_map)),
        "gazette": inline_card(inject_tokens((FE_DIR / "cards" / "gazette_card.html").read_text(encoding="utf-8"), token_map)),
        "rumor": inline_card(inject_tokens((FE_DIR / "cards" / "rumor_slip.html").read_text(encoding="utf-8"), token_map)),
        "wuji": inline_card(inject_tokens((FE_DIR / "cards" / "wuji_epiphany.html").read_text(encoding="utf-8"), token_map)),
        "trait": inline_card(inject_tokens((FE_DIR / "cards" / "trait_trigger.html").read_text(encoding="utf-8"), token_map)),
        "art_cast": inline_card(inject_tokens((FE_DIR / "cards" / "art_cast.html").read_text(encoding="utf-8"), token_map)),
        "sealed": compact_card(inject_tokens((FE_DIR / "cards" / "sealed_scroll.html").read_text(encoding="utf-8"), token_map)),
        "festival": inline_card(inject_tokens((FE_DIR / "cards" / "festival_scroll.html").read_text(encoding="utf-8"), token_map)),
        "notice": inline_card(inject_tokens((FE_DIR / "cards" / "notice_board.html").read_text(encoding="utf-8"), token_map)),
        "sect_affair": inline_card(inject_tokens((FE_DIR / "cards" / "sect_affair_card.html").read_text(encoding="utf-8"), token_map)),
        "livelihood": inline_card(inject_tokens((FE_DIR / "cards" / "livelihood_card.html").read_text(encoding="utf-8"), token_map)),
        "bond": inline_card(inject_tokens((FE_DIR / "cards" / "bond_scroll.html").read_text(encoding="utf-8"), token_map)),
        "var_pend": compact_card(inject_tokens((FE_DIR / "cards" / "var_pending.html").read_text(encoding="utf-8"), token_map)),
        "var_done": compact_card(inject_tokens((FE_DIR / "cards" / "var_complete.html").read_text(encoding="utf-8"), token_map)),
    }

    regex_scripts = [
        make_regex(
            "刀剑遣流年·入世卷（提示清理）",
            r"/<start>([\s\S]*?)<\/start>/gsi",
            "（玩家已通过「入世卷」完成身世定制）",
            markdown_only=False, prompt_only=True,
        ),
        make_regex(
            "刀剑遣流年·入世卷（显示）",
            r"/<start>([\s\S]*?)<\/start>/gsi",
            "```html\n" + creator_html.strip() + "\n```",
            markdown_only=True, prompt_only=False,
        ),
        make_regex(
            "[封卷]刀剑遣流年 · 已封卷（提示清理）",
            r"/<djqln_sealed>[\s\S]*?<\/djqln_sealed>/gsi",
            "（玩家已通过「入世卷」完成身世定格并封卷）",
            markdown_only=False, prompt_only=True,
        ),
        make_regex(
            "[封卷]刀剑遣流年 · 已封卷（显示）",
            r"/<djqln_sealed>\s*([^｜|\n<]*?)\s*[｜|]\s*([^｜|\n<]*?)\s*[｜|]\s*([^｜|\n<]*?)\s*[｜|]\s*([^｜|\n<]*?)\s*[｜|]\s*([^｜|\n<]*?)\s*<\/djqln_sealed>/gs",
            cards["sealed"],
            markdown_only=True, prompt_only=False,
        ),
        make_regex(
            "[欢迎]刀剑遣流年 · 卷首",
            r"/<\/djqln_welcome>/gi",
            "```html\n" + welcome_html.strip() + "\n```",
            markdown_only=True, prompt_only=False,
        ),
        make_regex(
            "只发送最新3楼的变量更新",
            r"/<UpdateVariable>[\s\S]*?<\/UpdateVariable>/gm",
            "",
            markdown_only=False, prompt_only=True, min_depth=6,
        ),
        make_regex(
            "过滤截断历史变量块",
            r"/<UpdateVariable(?:\s[^<>]*)?>(?:(?!<\/UpdateVariable\s*>)[\s\S])*$|<Analysis(?:\s[^<>]*)?>(?:(?!<\/Analysis\s*>)[\s\S])*$/gi",
            "",
            markdown_only=False, prompt_only=True, min_depth=1,
        ),
        make_regex(
            "[美化]破境水墨卷",
            r"/(?<!`)<breakthrough_panel\b[^>]*>([\s\S]*?)<\/breakthrough_panel\s*>(?!`)/gi",
            xcard_placeholder("breakthrough"),
        ),
        make_regex(
            "[美化]招式领悟破招笺",
            r"/(?<!`)<proficiency_panel\b[^>]*>([\s\S]*?)<\/proficiency_panel\s*>(?!`)/gi",
            xcard_placeholder("proficiency"),
        ),
        make_regex(
            "[美化]交锋演武笺",
            r"/(?<!`)<combat_panel\b[^>]*>([\s\S]*?)<\/combat_panel\s*>(?!`)/gi",
            xcard_placeholder("combat"),
        ),
        make_regex(
            "[美化]大景邸报与江湖录",
            r"/(?<!`)<jianghu_gazette\b[^>]*>([\s\S]*?)<\/jianghu_gazette\s*>(?!`)/gi",
            xcard_placeholder("gazette"),
        ),
        make_regex(
            "[美化]江湖听风笺",
            r"/(?<!`)<rumor_slip\b[^>]*>([\s\S]*?)<\/rumor_slip\s*>(?!`)/gi",
            xcard_placeholder("rumor"),
        ),
        make_regex(
            "[美化]大景时空页眉",
            r"/(?<!`)<scene_card>\s*([^｜|\n<>]+?)\s*[｜|]\s*([^｜|\n<>]+?)\s*[｜|]\s*([^｜|\n<>]+?)\s*[｜|]\s*([^｜|\n<>]+?)\s*[｜|]\s*([^｜|\n<>]+?)\s*[｜|]\s*([^｜|\n<>]+?)\s*<\/scene_card>(?!`)/gs",
            cards["scene"],
        ),
        make_regex(
            "[美化]武道悟机契机",
            r"/(?<!`)<悟机契机>\s*(?:([^：:｜|\n<>]{2,10})[：:｜|]\s*)?([^<>]{2,500}?)\s*<\/悟机契机>(?!`)/gs",
            cards["wuji"],
        ),
        make_regex(
            "[美化]先天命格显验笺",
            r"/(?<!`)<命格>\s*([^｜|\n<>]{1,24}?)\s*[｜|]\s*([^<>]{2,320}?)\s*<\/命格>(?!`)/gs",
            cards["trait"],
        ),
        make_regex(
            "[美化]绝学出手锋芒笺",
            r"/(?<!`)<招式>\s*([^｜|\n<>]{1,20}?)\s*[｜|]\s*([^｜|\n<>]{1,16}?)\s*[｜|]\s*([^｜|\n<>]{1,32})\s*(?:[｜|]\s*)?([^<>]{0,240}?)\s*<\/招式>(?!`)/gs",
            cards["art_cast"],
        ),
        make_regex(
            "[美化]岁时节庆盛景卷轴",
            r"/(?<!`)<festival_scene\b[^>]*>([\s\S]*?)<\/festival_scene\s*>(?!`)/gi",
            xcard_placeholder("festival"),
        ),
        make_regex(
            "[美化]榜文与门派令谕帖",
            r"/(?<!`)<notice_board\b[^>]*>([\s\S]*?)<\/notice_board\s*>(?!`)/gi",
            xcard_placeholder("notice"),
        ),
        make_regex(
            "[美化]门派事务令喻帖",
            r"/(?<!`)<sect_affair(?:_panel)?\b[^>]*>([\s\S]*?)<\/sect_affair(?:_panel)?\s*>(?!`)/gi",
            xcard_placeholder("sect_affair"),
        ),
        make_regex(
            "[美化]江湖营生雅艺牌",
            r"/(?<!`)<livelihood_card\b[^>]*>([\s\S]*?)<\/livelihood_card\s*>(?!`)/gi",
            xcard_placeholder("livelihood"),
        ),
        make_regex(
            "[美化]结义与情定红笺",
            r"/(?<!`)<bond_scroll\b[^>]*>([\s\S]*?)<\/bond_scroll\s*>(?!`)/gi",
            xcard_placeholder("bond"),
        ),
        make_regex(
            "[净化]剥除草稿前孤立content开标签",
            r"/<content>\s*(?=<erii_draft>)/gi",
            "",
            placement=[2],
            markdown_only=True,
            prompt_only=False,
        ),
        make_regex(
            "[美化]刀剑遣流年正文宣纸卷",
            r"/(?<!`)<content>\s*((?:(?!<content>)[\s\S])*?)\s*<\/content>(?!`)/gs",
            cards["story"],
        ),
        make_regex(
            "[美化]岁录校验·流式中",
            r"/(?:^|\n)\s*<UpdateVariable>(?![\s\S]*<\/UpdateVariable>)[\s\S]*$/g",
            cards["var_pend"],
        ),
        make_regex(
            "[美化]岁录校验·已落账",
            r"/<UpdateVariable>\s*(?:<(?:[Aa]nalysis|[Aa]nalyze)>\s*([\s\S]*?)\s*<\/(?:[Aa]nalysis|[Aa]nalyze)>\s*)?<JSONPatch>\s*(\[[\s\S]*?\])\s*<\/JSONPatch>\s*<\/UpdateVariable>/g",
            cards["var_done"],
        ),
        make_regex(
            "[净化]古风语感轻润·墨菲定律",
            r"/墨菲定律/g",
            "怕什么来什么",
            placement=[2],
            markdown_only=True,
            prompt_only=False,
        ),
    ]

    mvu_loader_th = (
        "// Guard against duplicate MVU instances (short 120ms wait for global MVU/@beta), with dual CDN fallback\n"
        "(async () => {\n"
        "  const hasMvu = () => { try { return Boolean(globalThis.Mvu || (globalThis.parent && globalThis.parent.Mvu) || (globalThis.top && globalThis.top.Mvu)); } catch (e) { return false; } };\n"
        "  if (hasMvu()) return;\n"
        "  await new Promise((r) => setTimeout(r, 120));\n"
        "  if (hasMvu()) return;\n"
        "  const path = '/gh/MagicalAstrogy/MagVarUpdate/artifact/bundle.js';\n"
        "  for (const host of ['testingcf.jsdelivr.net', 'cdn.jsdelivr.net']) {\n"
        "    try { await import(`https://${host}${path}`); return; } catch (e) {}\n"
        "  }\n"
        "})();\n"
    )
    zod_src = (ROOT / "src" / "schema" / "stat_data.zod.js").read_text(encoding="utf-8")
    zod_th = (
        zod_src
        + "\n\n// Wait for MVU global initialization before registering schema, with dual CDN mirror fallback\n"
        + "(async () => {\n"
        + "  const waitMvu = async () => {\n"
        + "    try {\n"
        + "      const w = (typeof waitGlobalInitialized === 'function' && waitGlobalInitialized)\n"
        + "        || globalThis.waitGlobalInitialized\n"
        + "        || (globalThis.parent && globalThis.parent.waitGlobalInitialized);\n"
        + "      if (typeof w === 'function') {\n"
        + "        await Promise.race([Promise.resolve(w('Mvu')), new Promise((r) => setTimeout(r, 10000))]);\n"
        + "      }\n"
        + "    } catch (e) {}\n"
        + "  };\n"
        + "  const path = '/gh/StageDog/tavern_resource@a796a5da2cc5993182d2ed44ddefac156e11af1c/dist/util/mvu_zod.js';\n"
        + "  let registerMvuSchema = null;\n"
        + "  let modZ = null;\n"
        + "  for (const host of ['testingcf.jsdelivr.net', 'cdn.jsdelivr.net']) {\n"
        + "    try {\n"
        + "      const mod = await import(`https://${host}${path}`);\n"
        + "      if (mod && typeof mod.registerMvuSchema === 'function') {\n"
        + "        registerMvuSchema = mod.registerMvuSchema;\n"
        + "        modZ = mod.z || null;\n"
        + "        break;\n"
        + "      }\n"
        + "    } catch (e) {}\n"
        + "  }\n"
        + "  await waitMvu();\n"
        + "  const zRef = (typeof z !== 'undefined' && z)\n"
        + "    || globalThis.z\n"
        + "    || (globalThis.parent && globalThis.parent.z)\n"
        + "    || modZ;\n"
        + "  if (typeof registerMvuSchema !== 'function') {\n"
        + "    console.error('[刀剑遣流年 ZOD] registerMvuSchema load failed from all mirrors.');\n"
        + "    return;\n"
        + "  }\n"
        + "  if (!zRef) {\n"
        + "    console.error('[刀剑遣流年 ZOD] Zod global (z) not found; schema registration skipped.');\n"
        + "    return;\n"
        + "  }\n"
        + "  try {\n"
        + "    registerMvuSchema(createStatDataSchema(zRef));\n"
        + "  } catch (err) {\n"
        + "    console.error('[刀剑遣流年 ZOD] registerMvuSchema failed:', err);\n"
        + "  }\n"
        + "})();\n"
    )
    th_scripts = [
        make_th_script(
            "01 · mvu",
            mvu_loader_th,
            info="MagVarUpdate 核心变量运行时（锁定稳定提交哈希 + 双 CDN 镜像回退）",
            buttons=[
                {"name": "重新读取初始变量", "visible": False},
                {"name": "重新处理变量", "visible": False},
                {"name": "清除旧楼层变量", "visible": False},
                {"name": "快照楼层", "visible": False},
                {"name": "重演楼层", "visible": False},
            ],
        ),
        make_th_script("02 · ZOD 变量结构", zod_th, info="十三境经脉树与无锁悟机 MVU ZOD 校验模型"),
        make_th_script("03 · 大景静态真理库", static_truth_js, info="零 Token 只读真理源：13 境、12 州 Dijkstra 路网、公开势力武学、明面人物与 41 岁时历"),
        make_th_script("04 · 时序与路网结算引擎", time_engine_js, info="自动解析时空页眉推进日历/节气/生辰/日程，跨州自动算最短路径与路费"),
        make_th_script("05 · 研武与悟机结算引擎", cult_engine_js, info="纯悟机 3/8/15/36 无锁破招、5 次保底悟机、自创武功与待报队列"),
        make_th_script("06 · 十三境真随机骰池与底盘快照", combat_auto_js, info="发送前注入真随机 d20 骰池；字段为 type / scope / rolls_d20 / hero_snapshot / present_actors"),
        make_th_script("07 · 双轨赌坊与营生行市引擎", econ_engine_js, info="主轨剧情无感赌局仲裁与营生行情风波锚定 + 副轨场景门控十二州货栈与委托榜"),
        make_th_script("08 · 不由己听风与快照守护", rumor_guard_js, info="四重门控空闲江湖听风（芳闻/恶闻/奇闻）+ 30楼快照防串档 + 上下文预算精简守护"),
        make_th_script("09 · 天下大势与三方暗流引擎", world_sit_js, info="零常驻Token驱动北疆战云、朝堂权衡与反全知加密暗涌，自动切变天下大势、触发大景邸报与分州边警物价"),
        make_th_script("10 · 流年匣宋韵状态栏", hud_js, info="宋版书刻悬浮状态面板：身世与全卷明暗调校、研武自创武功、岁时日历、人物志、十二州题诗舆图边报与营生行市"),
    ]

    wb = json.loads(WORLDBOOK_PATH.read_text(encoding="utf-8"))
    char_book = convert_worldbook_to_v3(wb)

    now_iso = datetime.now().strftime("%Y-%m-%d@%Hh%Mm%Ss")
    card = {
        "name": "刀剑遣流年",
        "description": "大景元狩二年，承平之下暗潮初动。十二州山河各藏刀兵与人情，十三境经脉寸步皆须实修。",
        "personality": "",
        "scenario": "大景朝元狩二年，承平之下暗潮初动。",
        "first_mes": "</djqln_welcome>",
        "mes_example": "",
        "creatorcomment": "",
        "avatar": "none",
        "talkativeness": "0.5",
        "fav": False,
        "tags": [],
        "spec": "chara_card_v3",
        "spec_version": "3.0",
        "create_date": now_iso,
        "data": {
            "name": "刀剑遣流年",
            "description": "大景元狩二年，承平之下暗潮初动。十二州山河各藏刀兵与人情，十三境经脉寸步皆须实修。",
            "personality": "",
            "scenario": "大景朝元狩二年，承平之下暗潮初动。",
            "first_mes": "</djqln_welcome>",
            "mes_example": "",
            "creator_notes": "",
            "system_prompt": "",
            "post_history_instructions": "",
            "tags": [],
            "creator": "Qiio7",
            "character_version": APP_VERSION,
            "alternate_greetings": ["<start>\n开始\n</start>"],
            "extensions": {
                "talkativeness": "0.5",
                "fav": False,
                "world": "刀剑遣流年",
                "depth_prompt": {"prompt": "", "depth": 4, "role": "system"},
                "regex_scripts": regex_scripts,
                "tavern_helper": {"scripts": th_scripts, "variables": {}},
            },
            "character_book": char_book,
        },
    }

    preview_only = "--preview-only" in sys.argv
    if preview_only:
        build_preview_html(cards, welcome_html, creator_html, [static_truth_js, world_sit_js, cult_engine_js, econ_engine_js, rumor_guard_js], hud_js)
        return

    OUT_CARD.parent.mkdir(parents=True, exist_ok=True)
    OUT_CARD.write_text(json.dumps(card, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"[PASS] Built {OUT_CARD.relative_to(ROOT)} ({OUT_CARD.stat().st_size:,} bytes)\n"
        f"       Worldbook entries: {len(char_book['entries'])} | Regex scripts: {len(regex_scripts)} | TH scripts: {len(th_scripts)}"
    )

    build_preview_html(cards, welcome_html, creator_html, [static_truth_js, world_sit_js, cult_engine_js, econ_engine_js, rumor_guard_js], hud_js)


if __name__ == "__main__":
    main()
