"""Rebuild standalone showcase reader 刀剑遣流年.html from Source/ worldbook files.

Preserves the exact embedded font, CSS, hero SVG, and 8 ink-wash SVG thumbnails
from the existing 刀剑遣流年.html while refreshing all 5 categories:
  0: 剧情 (Storylines)
  1: 人物 (Character bios + 人物性情 profiles)
  2: 势力 (Factions)
  3: 山河 (Regions + SecretRealms)
  4: 世情 (Overview + Rankings + Items + Schedules + Festivals + Livelihoods)
"""

from __future__ import annotations

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML_PATH = ROOT / "刀剑遣流年.html"
SOURCE = ROOT / "Source"

PROVINCE_ORDER = [
    "汴京", "杭州", "江南", "东越", "九华", "襄州",
    "荆州", "巴蜀", "云滇", "秦川", "徐海", "燕云",
]

# Map province / theme to one of the 8 existing ink-wash SVG thumbnails (0..7)
PROVINCE_THUMB = {
    "杭州": 0,
    "江南": 0,
    "荆州": 0,
    "巴蜀": 1,
    "襄州": 2,
    "九华": 4,
    "东越": 4,
    "云滇": 5,
    "汴京": 6,
    "秦川": 7,
    "燕云": 7,
    "徐海": 7,
}
EXACT_STORY_THUMB = {
    "金雀错牌": 0,
    "断丝画眉": 1,
    "玉华血药劫": 2,
    "秋坪会剑趣": 3,
    "断魄夜账": 4,
    "毒蛊天心": 5,
    "天门千机试": 6,
    "冻蛟开匣": 7,
    "凌霄偷雪酿": 3,
    "万花洁癖劫": 3,
    "樊楼微服趣": 3,
    "锦官火锅局": 3,
    "素月看诊趣": 0,
    "红轿冥婚夜": 0,
    "雨夜空戏楼": 4,
    "无头驼铃驿": 7,
}


def strip_xml_wrapper(text: str) -> str:
    text = text.replace("\r\n", "\n").strip()
    text = re.sub(r"^<[^>\n]+>\s*", "", text)
    text = re.sub(r"\s*</[^>\n]+>$", "", text)
    return text.strip()


def clean_ejs_inline(text: str) -> str:
    """Convert inline EJS if/else branches in prose into clean readable Chinese."""
    text = re.sub(r"<%_\s*if\s*\([^)]*\)\s*\{\s*_%>", "", text)
    text = re.sub(r"<%_\s*\}\s*else\s*if\s*\([^)]*\)\s*\{\s*_%>", "\n另一种情形：", text)
    text = re.sub(r"<%_\s*\}\s*else\s*\{\s*_%>", "\n另一种情形：", text)
    text = re.sub(r"<%_\s*\}\s*_%>", "", text)
    text = re.sub(r"<%[\s\S]*?%>", "", text)
    return text


def clean_lines(raw: str) -> list[str]:
    out: list[str] = []
    for ln in raw.splitlines():
        s = ln.strip()
        if not s or s == "@@private":
            continue
        if s.startswith("<") and s.endswith(">"):
            continue
        if s.startswith("- "):
            s = s[2:].strip()
        if not s:
            continue
        out.append(s)
    return out


def parse_storyline(path: Path, prov: str, all_char_names: list[str]) -> dict:
    raw = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    title = path.stem.replace("剧情线_", "", 1)

    # Split active block vs inactive rumor block using <%_ } else if ... _%>
    parts = re.split(r"<%_\s*\}\s*else\s*if[\s\S]*?_%>", raw, maxsplit=1)
    active_raw = parts[0]
    rumor_raw = parts[1] if len(parts) > 1 else ""

    # Clean active block
    active_raw = re.sub(r"^[\s\S]*?<剧情线_[^>]+>", "", active_raw)
    active_raw = re.sub(r"</剧情线_[^>]+>[\s\S]*$", "", active_raw)
    active_raw = clean_ejs_inline(active_raw)

    # Clean rumor block
    rumor_title = f"{prov}传闻"
    rumor_lines: list[str] = []
    if rumor_raw:
        rumor_body = re.sub(r"^[\s\S]*?<剧情线_[^>]+>", "", rumor_raw)
        rumor_body = re.sub(r"</剧情线_[^>]+>[\s\S]*$", "", rumor_body)
        rumor_body = clean_ejs_inline(rumor_body)
        for ln in clean_lines(rumor_body):
            m = re.match(r"^([^:：]{2,18})[:：]\s*(.+)$", ln)
            if m and not rumor_lines:
                rumor_title = m.group(1).strip()
                rumor_lines.append(m.group(2).strip())
            else:
                rumor_lines.append(ln)

    # Parse top-level sections from active_raw
    sections: list[tuple[str, list[str]]] = []
    cur_head = ""
    cur_body: list[str] = []
    for ln in active_raw.splitlines():
        if not ln.strip():
            continue
        if ln.startswith("系统指令:") or ln.startswith("【"):
            continue
        # Top-level heading (zero indent, ends with : or ：)
        if not ln.startswith(" ") and not ln.startswith("\t") and re.search(r"[:：]$", ln.strip()):
            if cur_head or cur_body:
                sections.append((cur_head, cur_body))
            cur_head = ln.strip().rstrip(":：")
            cur_body = []
        else:
            s = ln.strip()
            if s.startswith("- "):
                s = s[2:].strip()
            if s:
                cur_body.append(s)
    if cur_head or cur_body:
        sections.append((cur_head, cur_body))

    acts: list[str] = []
    endings: list[str] = []
    behind: list[str] = []
    entry: list[str] = []
    misc: list[str] = []

    for head, body in sections:
        h = head.strip()
        if any(k in h for k in ("结局", "结算", "收获", "散场", "余韵")):
            endings.append(f"{h}:")
            endings.extend(body)
        elif any(k in h for k in ("第一幕", "第二幕", "第三幕", "第四幕", "第五幕", "引信", "趣事", "推演", "分幕", "异象")):
            acts.append(f"{h}:")
            acts.extend(body)
        elif any(k in h for k in ("切入", "入局", "门槛", "为何")):
            entry.append(f"{h}:")
            entry.extend(body)
        elif any(k in h for k in ("核心真相", "幕后", "动机", "死亡检测", "反全知", "禁忌", "底色", "规则", "众人", "势力")):
            behind.append(f"{h}:")
            behind.extend(body)
        else:
            misc.append(f"{h}:" if h else "")
            misc.extend(body)

    blocks: list[list] = []
    desc = rumor_lines[0] if rumor_lines else (acts[1] if len(acts) > 1 else (behind[1] if len(behind) > 1 else title))
    if rumor_lines:
        blocks.append([rumor_title, rumor_lines, False])
    if acts:
        blocks.append(["故事分幕", acts, False])
    elif misc:
        blocks.append(["故事概要", [x for x in misc if x], False])
    if endings:
        blocks.append(["结局分支与结算", endings, True])
    if behind:
        blocks.append(["幕后与局势约束", behind, True])
    if entry:
        blocks.append(["入局视角与门槛", entry, True])
    if acts and misc:
        blocks.append(["附记与细节", [x for x in misc if x], True])

    # Auto-detect registered cast members mentioned in actual story content (exclude 反全知与禁忌 lines)
    story_only = "\n".join(rumor_lines + acts + endings + entry)
    cast = [n for n in all_char_names if n in story_only]
    if cast:
        blocks.append(["局中人", ["、".join(cast)], False])

    thumb_idx = EXACT_STORY_THUMB.get(title, PROVINCE_THUMB.get(prov, 0))
    return {"c": 0, "t": title, "r": prov, "d": desc, "b": blocks, "p": thumb_idx}


def parse_character(bio_path: Path, prov: str, persona_path: Path | None) -> dict:
    raw = strip_xml_wrapper(bio_path.read_text(encoding="utf-8"))
    name = re.sub(r"^(?:骨相_|人物详情_)", "", bio_path.stem)

    core_lines: list[str] = []
    voice_lines: list[str] = []
    in_voice = False
    identity_desc = ""

    for ln in raw.splitlines():
        s = ln.strip()
        if not s or s in (f"人物详情_{name}:", f"骨相_{name}:"):
            continue
        if s == "性情与言行:":
            in_voice = True
            continue
        if s.startswith("- "):
            s = s[2:].strip()
        if in_voice:
            voice_lines.append(s)
        else:
            core_lines.append(s)
            if s.startswith("身份:"):
                identity_desc = s.split(":", 1)[1].strip()
                identity_desc = re.sub(r"（[^（）]*严禁[^（）]*）", "", identity_desc).strip()

    blocks: list[list] = [["人物骨相", core_lines, False]]
    if voice_lines:
        blocks.append(["性情与言行", voice_lines, False])

    if persona_path and persona_path.exists():
        mraw = persona_path.read_text(encoding="utf-8").replace("\r\n", "\n")
        mraw = re.sub(r"^[\s\S]*?<(?:心相|人物性情)_[^>]+>", "", mraw)
        mraw = re.sub(r"</(?:心相|人物性情)_[^>]+>[\s\S]*$", "", mraw)
        mraw = clean_ejs_inline(mraw)
        trait_lines: list[str] = []
        stage_lines: list[str] = []
        in_stage = False
        for ln in mraw.splitlines():
            s = ln.strip()
            if not s:
                continue
            if s.startswith("当前阶段派生"):
                in_stage = True
                s = s.replace("当前阶段派生", "相处阶段", 1)
            elif s.startswith("【当前阶段声部"):
                in_stage = True
                s = s.replace("【当前阶段声部", "【相处阶段", 1)
            if s.startswith("- "):
                s = s[2:].strip()
            if in_stage:
                stage_lines.append(s)
            else:
                trait_lines.append(s)
        if trait_lines:
            blocks.append(["性情与言行", trait_lines, False])
        if stage_lines:
            blocks.append(["相处的不同阶段", stage_lines, True])

    return {"c": 1, "t": name, "r": prov, "d": identity_desc or f"{prov}人物", "b": blocks}


def parse_faction(path: Path, prov: str) -> dict:
    raw = strip_xml_wrapper(path.read_text(encoding="utf-8"))
    name = path.stem.replace("势力详情_", "", 1)
    lines = clean_lines(raw)
    desc = ""
    for ln in lines:
        if ln.startswith("驻地:"):
            desc = ln.split(":", 1)[1].strip()
            break
    if not desc:
        for ln in lines:
            if ln.startswith("门风立场:"):
                desc = ln.split(":", 1)[1].strip()
                break
    return {"c": 2, "t": name, "r": prov, "d": desc or f"{prov}势力", "b": [["", lines, False]]}


def parse_region(path: Path) -> dict:
    raw = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    raw = clean_ejs_inline(raw)
    raw = re.sub(r"^@@private\s*", "", raw.strip())
    raw = strip_xml_wrapper(raw)
    stem = path.stem
    if stem == "景国区域概览":
        title, area = "景国区域概览", "天下"
    else:
        title = stem.replace("区域详情_", "", 1)
        area = title
    lines = [ln for ln in clean_lines(raw) if not ln.startswith("系统指令:")]
    desc = ""
    for ln in lines:
        if ln.startswith("首府:") or ln.startswith("十二州"):
            desc = ln.split(":", 1)[1].strip() if ":" in ln else ln
            break
    if not desc and lines:
        desc = lines[0]
    return {"c": 3, "t": title, "r": area, "d": desc[:120], "b": [["", lines, False]]}


def parse_world_doc(path: Path, area: str) -> dict:
    raw = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    raw = clean_ejs_inline(raw)
    raw = re.sub(r"^@@private\s*", "", raw.strip())
    raw = strip_xml_wrapper(raw)
    title = path.stem
    for prefix in ("世界观_", "奇珍异药_", "奇珍异艺_", "世情秘闻_", "玄经详考_", "传世奇珍_", "传世神兵_", "运劲详考_", "日程_", "节日_", "营生_"):
        if title.startswith(prefix):
            title = title[len(prefix):]
            break
    title = title.replace("_", " · ")
    lines = [ln for ln in clean_lines(raw) if not ln.startswith("系统指令:")]
    desc = ""
    for ln in lines:
        if not ln.endswith(":"):
            desc = ln
            break
    return {"c": 4, "t": title, "r": area, "d": desc[:120], "b": [["", lines, False]]}


def build_noscript(docs: list[dict]) -> str:
    parts = ["<noscript><main><h1>刀剑遣流年</h1>"]
    for d in docs:
        parts.append(f"<details><summary>{html.escape(d['t'])}</summary>")
        for head, rows, _fold in d["b"]:
            if head:
                parts.append(f"<h3>{html.escape(head)}</h3>")
            for r in rows:
                parts.append(f"<p>{html.escape(r)}</p>")
        parts.append("</details>")
    parts.append("</main></noscript>")
    return "".join(parts)


def main() -> int:
    old_html = HTML_PATH.read_text(encoding="utf-8")
    old_lines = old_html.splitlines(keepends=True)

    # Extract existing 8 SVG ink-wash thumbnails from line 115
    data_line_idx = next(i for i, l in enumerate(old_lines) if l.startswith("const docs="))
    data_line = old_lines[data_line_idx]
    p_idx = data_line.find(",pics=")
    if p_idx < 0:
        raise RuntimeError("Could not find ,pics= in existing HTML")
    pics = json.loads(data_line[p_idx + len(",pics="):].rstrip(";\r\n"))

    # Collect all registered character names first (for auto-cast detection)
    char_entries: list[tuple[str, Path, Path | None]] = []
    for prov in PROVINCE_ORDER:
        cdir = SOURCE / "Character" / prov
        if not cdir.exists():
            continue
        for bio in sorted(cdir.glob("人物详情_*.txt")):
            name = bio.stem.replace("人物详情_", "", 1)
            poly_bio = SOURCE / "Polyphony" / prov / f"骨相_{name}.txt"
            src_bio = poly_bio if poly_bio.exists() else bio
            poly_heart = SOURCE / "Polyphony" / prov / f"心相_{name}.txt"
            poly_legacy = SOURCE / "Polyphony" / prov / f"人物性情_{name}.txt"
            persona = poly_heart if poly_heart.exists() else (poly_legacy if poly_legacy.exists() else (cdir / f"人物性情_{name}.txt"))
            char_entries.append((prov, src_bio, persona if persona.exists() else None))
    all_char_names = [re.sub(r"^(?:骨相_|人物详情_)", "", bio.stem) for _, bio, _ in char_entries]

    docs: list[dict] = []

    # 0. Storylines
    for prov in PROVINCE_ORDER:
        sdir = SOURCE / "World Lore" / "Storylines" / prov
        if not sdir.exists():
            continue
        for sp in sorted(sdir.glob("剧情线_*.txt")):
            docs.append(parse_storyline(sp, prov, all_char_names))

    # 1. Characters
    for prov, bio, persona in char_entries:
        docs.append(parse_character(bio, prov, persona))

    # 2. Factions
    for prov in PROVINCE_ORDER:
        fdir = SOURCE / "World Lore" / "Factions" / prov
        if not fdir.exists():
            continue
        for fp in sorted(fdir.glob("势力详情_*.txt")):
            docs.append(parse_faction(fp, prov))

    # 3. Regions + Standalone SecretRealms (8)
    reg_dir = SOURCE / "World Lore" / "Region"
    overview_reg = reg_dir / "景国区域概览.txt"
    if overview_reg.exists():
        docs.append(parse_region(overview_reg))
    for prov in PROVINCE_ORDER:
        rp = reg_dir / f"区域详情_{prov}.txt"
        if rp.exists():
            docs.append(parse_region(rp))
    sr_dir = SOURCE / "World Lore" / "SecretRealms"
    if sr_dir.exists():
        for srp in sorted(sr_dir.glob("秘境_*.txt")):
            doc = parse_world_doc(srp, "秘境")
            doc["c"] = 3
            docs.append(doc)

    # 4. Overview + Rankings + Items + Schedules + Festivals + Livelihoods
    ov_dir = SOURCE / "Overview"
    for op in sorted(ov_dir.glob("*.txt")):
        docs.append(parse_world_doc(op, "大景"))
    rk_dir = SOURCE / "World Lore" / "Rankings"
    if rk_dir.exists():
        for rkp in sorted(rk_dir.glob("*.txt")):
            docs.append(parse_world_doc(rkp, "榜单"))
    it_dir = SOURCE / "World Lore" / "Items"
    for ip in sorted(it_dir.glob("*.txt")):
        if ip.stem.startswith("世情秘闻_"):
            tag = "世情"
        elif ip.stem.startswith("玄经详考_"):
            tag = "玄经"
        elif ip.stem.startswith("传世神兵_"):
            tag = "神兵"
        elif ip.stem.startswith("运劲详考_"):
            tag = "运劲"
        else:
            tag = "奇珍"
        docs.append(parse_world_doc(ip, tag))
    for sub, tag in (("Schedules", "日程"), ("Festivals", "节日"), ("Livelihoods", "营生")):
        sdir = SOURCE / "World Lore" / sub
        if sdir.exists():
            for sp in sorted(sdir.glob("*.txt")):
                docs.append(parse_world_doc(sp, tag))

    # Serialize new data line and noscript fallback
    new_data_line = (
        "const docs="
        + json.dumps(docs, ensure_ascii=False, separators=(",", ":"))
        + ",pics="
        + json.dumps(pics, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
    )
    new_noscript_line = build_noscript(docs) + "\n"

    # Replace noscript line, data line, and fix thumbnail/links logic in JS
    out_lines: list[str] = []
    for idx, ln in enumerate(old_lines):
        if ln.startswith("<noscript>"):
            out_lines.append(new_noscript_line)
        elif idx == data_line_idx:
            out_lines.append(new_data_line)
        else:
            # Fix hardcoded pics[i] -> pics[d.p??(i%pics.length)]
            ln = ln.replace("pics[i]", "pics[d.p??(i%pics.length)]")
            # Fix hardcoded [0,1,2,3,4,5,6,7] storyline links -> all storylines (c===0)
            ln = ln.replace(
                ":[0,1,2,3,4,5,6,7].filter(j=>index[j].includes(d.t))",
                ":[...docs.keys()].filter(j=>docs[j].c===0&&index[j].includes(d.t))",
            )
            out_lines.append(ln)

    HTML_PATH.write_text("".join(out_lines), encoding="utf-8")

    counts = {c: sum(1 for d in docs if d["c"] == c) for c in range(5)}
    print(
        f"[OK] Rebuilt {HTML_PATH.name}: total={len(docs)} docs "
        f"(剧情={counts[0]}, 人物={counts[1]}, 势力={counts[2]}, 山河={counts[3]}, 世情={counts[4]}), "
        f"size={HTML_PATH.stat().st_size:,} bytes"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
