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
import re
import subprocess
import uuid
from datetime import datetime
from pathlib import Path

APP_VERSION = "0.6.1"
ROOT = Path(__file__).resolve().parent.parent
ART_DIR = ROOT / "assets" / "art"
OPT_DIR = ART_DIR / "optimized"
FE_DIR = ROOT / "src" / "frontend"
ENGINE_DIR = ROOT / "src" / "engine"
FACTIONS_DIR = ROOT / "Source" / "World Lore" / "Factions"
STORIES_DIR = ROOT / "Source" / "World Lore" / "Storylines"
CHARS_DIR = ROOT / "Source" / "Character"
WORLDBOOK_PATH = ROOT / "build" / "刀剑遣流年_世界书.json"
OUT_CARD = ROOT / "build" / f"刀剑遣流年_v{APP_VERSION}.json"
OUT_PREVIEW = ROOT / "build" / "前端视觉预览.html"

NS_UUID = uuid.UUID("7c8b2f0e-4d1c-4c88-9b7e-1029384756ab")
PROVINCES = ["襄州", "汴京", "江南", "杭州", "东越", "九华", "荆州", "巴蜀", "云滇", "秦川", "燕云", "徐海"]
HIDDEN_STARTER_FACTIONS = {"蛰龙会", "大景皇室"}

ART_SPECS = {
    "__ART_WELCOME_HERO__": ("welcome_hero.jpg", 1120, 630, 82),
    "__ART_CREATOR_BANNER__": ("creator_banner.jpg", 1040, 585, 82),
    "__ART_MAP_DAJING__": ("map_dajing.jpg", 1120, 630, 84),
    "__ART_BREAKTHROUGH_BG__": ("breakthrough_bg.jpg", 960, 540, 80),
    "__ART_SEAL_EMBLEM__": ("seal_emblem.jpg", 240, 240, 86),
}


def stable_id(name: str) -> str:
    return str(uuid.uuid5(NS_UUID, name))


def extract_public_factions() -> dict[str, list[dict]]:
    """Harvest all public factions & their starter-eligible (馆传/山传/脉传) martial arts by province."""
    result: dict[str, list[dict]] = {}
    total_fac = 0
    total_arts = 0
    art_re = re.compile(
        r"^\s*-\s*([^\n:(（]+?)\s*[（(]((?:馆传|山传|脉传|朝传)[^)）]*)[)）]\s*[:：]\s*([^\n]+)",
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
                    parts = re.split(r"[·・/]", meta)
                    lineage = parts[0].strip() if parts else "馆传"
                    kind = parts[1].strip() if len(parts) > 1 else "剑"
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

                total_fac += 1
                total_arts += len(arts)
                flist.append({"name": fname, "loc": loc, "desc": desc, "arts": arts})
        result[prov] = flist

    print(f"[DATA] Harvested {total_fac} public starter factions & {total_arts} starter-eligible martial arts")
    return result


def extract_public_chars() -> dict[str, dict]:
    """Harvest surface-only public character summaries (strictly zero hidden-identity spoilers)."""
    SECRET_SURFACE_OVERRIDE = {
        "戚梦洲": {"faction": "大景武成监", "surfaceRealm": 8},
        "李空厌": {"faction": "隐世散人", "surfaceRealm": 12},
        "姜无断": {"faction": "独行大侠", "surfaceRealm": 10},
        "阴重华": {"faction": "西北散人", "surfaceRealm": 11},
        "崔衡之": {"faction": "衍圣书院", "surfaceRealm": 9},
        "江照野": {"faction": "青城剑派", "surfaceRealm": 8},
        "李衡岳": {"faction": "河洛李氏", "surfaceRealm": 7},
        "七时": {"faction": "杭州客栈东家", "surfaceRealm": 3},
        "李雾月": {"faction": "素月医庐", "surfaceRealm": 5},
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
            txt = fp.read_text(encoding="utf-8")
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


def extract_rumor_pool(public_chars: dict[str, dict]) -> dict:
    """Build anti-spoiler 不由己 rumor pool from public characters & 38 storylines."""
    # Exclude ultra-secret hidden boss / dead ghost from generic daytime sighting pool
    EXCLUDE_CHAR_RUMORS = {"李空厌", "苏绛雪", "戚晏", "李持盈"}
    SURFACE_ALIAS = {"戚梦洲": "沈知白"}
    chars_pool: list[dict] = []
    for name, info in sorted(public_chars.items()):
        if name in EXCLUDE_CHAR_RUMORS:
            continue
        disp = SURFACE_ALIAS.get(name, name)
        prov = info["prov"]
        fac = info["faction"]
        chars_pool.append({
            "name": name,
            "prov": prov,
            "faction": fac,
            "spot": fac if fac != "独行" else f"{prov}茶肆",
            "text": f"茶楼客旅闲谈间提及，{fac}的{disp}近几日曾在{prov}一带露过面，似在料理一桩门中或江湖旧事，有心人或可在当地打听其行踪。",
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
        if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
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

    art_map: dict[str, str] = {}
    total_raw = 0
    for token, (fname, *_rest) in ART_SPECS.items():
        raw = (OPT_DIR / fname).read_bytes()
        total_raw += len(raw)
        art_map[token] = "data:image/jpeg;base64," + base64.b64encode(raw).decode("ascii")
    print(f"[ART]  Optimized 5 artworks -> {total_raw:,} bytes raw (~{int(total_raw * 1.34):,} bytes Base64)")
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
    pos_map = {0: "before_char", 1: "after_char"}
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
                "role": e.get("role", 0),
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
        "元狩二年四月初三 · 申时", "谷雨", "昼", "细雨微凉", "江南·姑苏·平江坊素月医庐", "素月看诊趣·第二幕"
    ])
    sample_story = render_sample(cards["story"], [
        "<p>暮雨顺着乌瓦檐角连成细线，滴在青石阶上溅起淡淡水烟。医庐门帘挑开一角，药香混着微凉水汽漫进堂内。桌案后那位白发垂肩的女大夫并未抬头，只用银匙慢条斯理地刮着瓷碗里的青黛药膏。</p>"
        "<blockquote>「伸手。脉象虚浮成这副模样还敢淋着雨赶路，江湖上的年轻人都觉着自己长了九条命不成？」</blockquote>"
        "<p>你落座伸出右腕，三指冰凉搭上寸关尺，力道极轻却稳得不像寻常医女。窗外河埠传来摇橹咿呀声，远处街角茶棚里，几个挎刀汉子正压低嗓门议论钱塘衍圣书院近来的怪事。</p>"
    ])
    sample_prof = render_sample(cards["prof"], [
        "绕指柔云剑（山传·剑）",
        "拙 → 灵",
        "伏牛山雨夜苦战之后连日拆招复盘，又在平江坊听雨默演三百余遍，手腕一沉，原先转折滞涩之处忽然圆转如流水。",
        "冰清颐曾言：「剑势不在快，在收放由心，你这一步总算踏进门了。」",
        "出招衔接再无半分僵滞，借力粘剑卸劲更稳，同境切磋可从容化开对方三成抢攻。"
    ])
    sample_combat = render_sample(cards["combat"], [
        "襄州·伏牛山古道 · 暮色微雨",
        "沈清舟｜三生（四脉）｜青钢剑·绕指柔云剑（灵）",
        "黑风寨二当家·赵铁手｜四生（八脉）｜精钢虎爪",
        "敌高一境，气势略占上风；雨地湿滑兼狭窄山道限制其重步扑杀，己方占地形之利",
        "斜撤半步借青苔滑势避过当胸铁爪，长剑贴臂反撩其腕脉，逼退三尺抢出脱身空档",
        "己方气血 -14、真气 -18，左肩微擦伤；敌方右腕受划轻伤，暂未敢孤身深追"
    ])
    sample_bt = render_sample(cards["bt"], [
        "二生 → 三生（四脉初成）",
        "伏牛山雨夜苦战脱身，回客栈借温水活血、静坐吐纳一整夜，两脉蓄满之真气终借长剑一缕「灵」意破关分化，四脉豁然贯通。",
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
    sample_vu = render_sample(cards["var_done"], [
        "时序：推进至元狩二年四月初三·申时（谷雨）\n所在：切换至 江南·姑苏·平江坊素月医庐\n主角：银两 -120 文（诊金与金疮药），绕指柔云剑领悟度升至「灵」\n人物：李雾月在场置 true，好感 +8（当前 +42）",
        json.dumps([
            {"op": "replace", "path": "/时序/日", "value": 3},
            {"op": "replace", "path": "/主角/银两", "value": 4880},
            {"op": "replace", "path": "/主角/武学/招式/绕指柔云剑/熟练度", "value": "灵"},
            {"op": "replace", "path": "/人物/李雾月/好感", "value": 42}
        ], ensure_ascii=False, indent=2)
    ])

    welcome_srcdoc = welcome_html.replace("&", "&amp;").replace('"', "&quot;")
    creator_srcdoc = creator_html.replace("&", "&amp;").replace('"', "&quot;")

    demo_state = {
        "时序": {"年": 2, "月": 4, "日": 3, "时辰": "申", "节气": "谷雨", "出生月": 3},
        "所在": {"州": "江南", "具体地点": "姑苏府·平江坊素月医庐", "环境": "细雨微凉", "归属势力": "移花游方医庐"},
        "主角": {
            "姓名": "沈清舟", "性别": "男", "年龄": 19, "生死": "存活", "势力": "真武",
            "境界": {"境": 6, "名称": "六生", "阶段": "无", "主修招式": "绕指柔云剑"},
            "气血": {"当前": 92, "上限": 100}, "真气": {"当前": 84, "上限": 100},
            "经脉": {"状态": "通畅", "受损处": []},
            "伤势": [{"名称": "左肩擦伤", "类别": "外伤", "严重度": "轻伤", "检定减益": 0, "已处理": True}],
            "银两": 4880,
            "手持兵刃": {"名称": "青钢长剑", "品阶": "精良"},
            "护具衣物": {"名称": "洗白青布袍", "品阶": "寻常"},
            "武学": {
                "招式": {
                    "起手十式剑": {"流派": "剑", "传承": "馆传", "熟练度": "灵"},
                    "绕指柔云剑": {"流派": "剑", "传承": "山传", "熟练度": "拙"},
                    "松风长拳": {"流派": "拳脚", "传承": "山传", "熟练度": "拙"}
                },
                "身法": {
                    "踏泥行路步": {"传承": "馆传", "熟练度": "灵"}
                },
                "心法": {},
                "秘艺": {}
            },
            "悟机": {"当前": 12, "保底计数": 2},
            "待报突破": [],
            "营生": {"镖师": "初入行", "坐堂行医": "初入行"},
            "破境": {
                "下一目标": "七生·初入",
                "目标条件": [
                    {"类型": "火候", "内容": "一门主修招式触及「意」作导引", "状态": "未完成"},
                    {"类型": "试锋", "内容": "历经一场强敌实战斗法", "状态": "已完成"},
                    {"类型": "契机", "内容": "习得七八生运劲法门凝束真气", "状态": "未完成"}
                ],
                "已完成里程碑": []
            }
        },
        "行囊": {
            "金疮药": {"数量": 3, "效用": "素月医庐精配止血散"},
            "干粮饼": {"数量": 4, "效用": "耐放麦饼"},
            "真武青铜腰牌": {"数量": 1, "效用": "真武山入室弟子信物"}
        },
        "人物": {
            "李雾月": {
                "在场": True, "性别": "女", "年龄": 24, "身份": "素月医庐游方女医", "势力": "移花仙宫（暗）",
                "位置": "江南·姑苏·平江坊", "生死": "存活", "客观关系": "友邻",
                "好感": 42, "情谊": "萌芽", "记忆锚点": ["雨夜诊脉留药", "识破假药贩子骗局"]
            },
            "冰清颐": {
                "在场": False, "性别": "女", "年龄": 23, "身份": "玉真观大师姐", "势力": "玉真观",
                "位置": "襄州·朝阳岭", "生死": "存活", "客观关系": "友邻",
                "好感": 65, "情谊": "倾心", "记忆锚点": ["玉华集赠剑指点", "伏牛山外遥相一揖"]
            },
            "苏绛雪": {
                "在场": False, "性别": "女", "年龄": 21, "身份": "红玉簪寄魂旧主", "势力": "独行灵体",
                "位置": "江南·枫林古宅", "生死": "已死", "客观关系": "友邻",
                "好感": 58, "情谊": "萌芽", "记忆锚点": ["红轿冥婚夜解怨", "月下暂寄绛雪红玉簪"]
            },
            "姜无断": {
                "在场": False, "性别": "男", "年龄": 46, "身份": "江南高义儒侠", "势力": "独行大侠（明）",
                "位置": "杭州·西湖茶舫", "生死": "存活", "客观关系": "陌路",
                "好感": 18, "情谊": "无", "记忆锚点": ["钱塘雨棚共饮半盏龙井"]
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
                "节点状态": {"素月看诊趣": {"当前幕": "第二幕", "关键选择": ["替医庐挡下地痞赖账"]}}
            }
        },
        "牵挂与恩怨": {
            "当前牵挂": ["查清平江坊假药来路", "研习绕指柔云剑至纯熟"],
            "恩怨": {}
        }
    }

    preview = f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>刀剑遣流年 v{APP_VERSION} · 宋韵前端全模块视觉预览</title>
<style>
  body {{
    margin: 0; padding: 24px 14px 110px;
    background: #e7dfd0;
    color: #1a242b;
    font-family: "Noto Serif SC", "Songti SC", "STSong", serif;
  }}
  .pv-top {{
    max-width: 860px; margin: 0 auto 22px;
    padding: 16px 22px; border-radius: 8px;
    background: #f7f3e8; border: 1px solid rgba(184,148,79,.4);
    box-shadow: 0 10px 28px rgba(16,24,30,.08);
  }}
  .pv-top h1 {{ margin: 0; font-size: 19px; letter-spacing: .18em; }}
  .pv-top p {{ margin: 6px 0 0; font-size: 12.5px; color: #546067; line-height: 1.7; }}
  .pv-sec {{ max-width: 860px; margin: 0 auto 28px; }}
  .pv-lbl {{
    font-size: 12px; letter-spacing: .22em; color: #2f5e62; font-weight: 600;
    margin: 0 0 8px 4px;
  }}
  iframe.pv-frame {{ width: 100%; border: none; background: transparent; display: block; }}
</style>
</head>
<body>
  <div class="pv-top">
    <h1>刀剑遣流年 v{APP_VERSION} · 宋韵前端视觉预览</h1>
    <p>点击右下角「流年匣」圆印可体验完整引擎联动：<strong>研武（无锁 1/3/5/10 破招 + 自创武学）</strong>、<strong>岁时（全年十二月江湖历）</strong>、<strong>十二州舆图</strong>、<strong>营生委托榜与十二州行市买卖</strong>及<strong>场景门控瓦市骰宝</strong>。</p>
  </div>

  <div class="pv-sec">
    <div class="pv-lbl">壹 · 开卷欢迎页（三段式古卷留白 · first_mes）</div>
    <iframe class="pv-frame" style="height:820px;" srcdoc="{welcome_srcdoc}"></iframe>
  </div>

  <div class="pv-sec">
    <div class="pv-lbl">贰 · 入世卷（官方身世/自行造册 · 12州44势力180+真武学 · 仿龙卡交给AI）</div>
    <iframe class="pv-frame" style="height:860px;" srcdoc="{creator_srcdoc}"></iframe>
  </div>

  <div class="pv-sec">
    <div class="pv-lbl">叁 · 正文宣纸卷（可在流年匣「身世」底部实时调字号/行距/纸色）+ 六张专属武侠卡片 + 岁录校验抽屉</div>
    {sample_scene}
    {sample_story}
    {sample_rumor}
    {sample_prof}
    {sample_combat}
    {sample_bt}
    {sample_gazette}
    {sample_vu}
  </div>

  <script>
    window.__DJQLN_DEMO_STATE__ = {json.dumps(demo_state, ensure_ascii=False)};
  </script>
  {"".join(f"<script>\n{s}\n</script>\n" for s in engine_scripts)}
  <script>
{hud_js}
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
    public_chars = extract_public_chars()
    rumor_pool = extract_rumor_pool(public_chars)
    realms_raw = json.loads((ROOT / "data" / "境界.json").read_text(encoding="utf-8"))
    road_raw = json.loads((ROOT / "data" / "十二州路网.json").read_text(encoding="utf-8"))
    truth_bundle = {
        "realms": realms_raw.get("realms", []),
        "provinces": road_raw.get("provinces", {}),
        "factions": factions_data,
        "publicChars": public_chars,
    }
    token_map = {
        **art_map,
        "__DATA_FACTIONS_JSON__": json.dumps(factions_data, ensure_ascii=False),
        "__DATA_TRUTH_JSON__": json.dumps(truth_bundle, ensure_ascii=False),
        "__DATA_RUMOR_POOL_JSON__": json.dumps(rumor_pool, ensure_ascii=False),
    }

    welcome_html = inject_tokens((FE_DIR / "welcome.html").read_text(encoding="utf-8"), token_map)
    creator_html = inject_tokens((FE_DIR / "char_creator.html").read_text(encoding="utf-8"), token_map)
    hud_js = inject_tokens((FE_DIR / "hud_liunianxia.js").read_text(encoding="utf-8"), token_map)
    static_truth_js = inject_tokens((ENGINE_DIR / "static_truth.js").read_text(encoding="utf-8"), token_map)
    time_engine_js = (ENGINE_DIR / "time_calendar_engine.js").read_text(encoding="utf-8")
    cult_engine_js = (ENGINE_DIR / "cultivation_wuji_engine.js").read_text(encoding="utf-8")
    combat_auto_js = (ENGINE_DIR / "combat_auto_engine.js").read_text(encoding="utf-8")
    econ_engine_js = (ENGINE_DIR / "economy_livelihood_engine.js").read_text(encoding="utf-8")
    rumor_guard_js = inject_tokens((ENGINE_DIR / "rumor_snapshot_engine.js").read_text(encoding="utf-8"), token_map)

    cards = {
        "scene": inject_tokens((FE_DIR / "cards" / "scene_header.html").read_text(encoding="utf-8"), token_map),
        "story": inject_tokens((FE_DIR / "cards" / "story_scroll.html").read_text(encoding="utf-8"), token_map),
        "bt": inject_tokens((FE_DIR / "cards" / "breakthrough_card.html").read_text(encoding="utf-8"), token_map),
        "prof": inject_tokens((FE_DIR / "cards" / "proficiency_card.html").read_text(encoding="utf-8"), token_map),
        "combat": inject_tokens((FE_DIR / "cards" / "combat_card.html").read_text(encoding="utf-8"), token_map),
        "gazette": inject_tokens((FE_DIR / "cards" / "gazette_card.html").read_text(encoding="utf-8"), token_map),
        "rumor": inject_tokens((FE_DIR / "cards" / "rumor_slip.html").read_text(encoding="utf-8"), token_map),
        "var_pend": inject_tokens((FE_DIR / "cards" / "var_pending.html").read_text(encoding="utf-8"), token_map),
        "var_done": inject_tokens((FE_DIR / "cards" / "var_complete.html").read_text(encoding="utf-8"), token_map),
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
            "```html\n" + creator_html + "\n```",
            markdown_only=True, prompt_only=False,
        ),
        make_regex(
            "[欢迎]刀剑遣流年 · 卷首",
            r"/<\/djqln_welcome>/gi",
            "```html\n" + welcome_html + "\n```",
            markdown_only=True, prompt_only=False,
        ),
        make_regex(
            "只发送最新3楼的变量更新",
            r"/<UpdateVariable>[\s\S]*?<\/UpdateVariable>/gm",
            "",
            markdown_only=False, prompt_only=True, min_depth=3,
        ),
        make_regex(
            "[美化]破境水墨卷",
            r"/<breakthrough_panel>\s*\[破境跨度\|([^\]]+)\]\s*\[破关经过\|([^\]]+)\]\s*\[天地余韵\|([^\]]+)\]\s*\[破境获益\|([^\]]+)\]\s*<\/breakthrough_panel>/gs",
            cards["bt"],
        ),
        make_regex(
            "[美化]招式领悟破招笺",
            r"/<proficiency_panel>\s*\[招式\|([^\]]+)\]\s*\[领悟跨度\|([^\]]+)\]\s*\[破招契机\|([^\]]+)\]\s*\[旁观评语\|([^\]]+)\]\s*\[招式蜕变\|([^\]]+)\]\s*<\/proficiency_panel>/gs",
            cards["prof"],
        ),
        make_regex(
            "[美化]交锋演武笺",
            r"/<combat_panel>\s*\[战场\|([^\]]+)\]\s*\[己方\|([^\]]+)\]\s*\[敌方\|([^\]]+)\]\s*\[境差态势\|([^\]]+)\]\s*\[关键一招\|([^\]]+)\]\s*\[战果消耗\|([^\]]+)\]\s*<\/combat_panel>/gs",
            cards["combat"],
        ),
        make_regex(
            "[美化]大景邸报与江湖录",
            r"/<jianghu_gazette>\s*\[刊名\|([^\]]+)\]\s*\[刊期\|([^\]]+)\]\s*\[头版\|([^\]]+)\]\s*\[纪事\|([^\]]+)\]\s*\[名家短评\|([^\]]+)\]\s*\[江湖风声\|([^\]]+)\]\s*<\/jianghu_gazette>/gs",
            cards["gazette"],
        ),
        make_regex(
            "[美化]江湖听风笺",
            r"/<rumor_slip>\s*\[类目\|([^\]]+)\]\s*\[地点\|([^\]]+)\]\s*\[风声\|([^\]]+)\]\s*<\/rumor_slip>/gs",
            cards["rumor"],
        ),
        make_regex(
            "[美化]大景时空页眉",
            r"/<scene_card>\s*([^｜|\n<]+?)\s*[｜|]\s*([^｜|\n<]+?)\s*[｜|]\s*([^｜|\n<]+?)\s*[｜|]\s*([^｜|\n<]+?)\s*[｜|]\s*([^｜|\n<]+?)\s*[｜|]\s*([^｜|\n<]+?)\s*<\/scene_card>/gs",
            cards["scene"],
        ),
        make_regex(
            "[美化]刀剑遣流年正文宣纸卷",
            r"/<content>\s*([\s\S]*?)\s*<\/content>/gs",
            cards["story"],
        ),
        make_regex(
            "[美化]岁录校验·流式中",
            r"/<UpdateVariable>(?![\s\S]*<\/UpdateVariable>)[\s\S]*$/g",
            cards["var_pend"],
        ),
        make_regex(
            "[美化]岁录校验·已落账",
            r"/<UpdateVariable>\s*<(?:[Aa]nalysis|[Aa]nalyze)>\s*([\s\S]*?)\s*<\/(?:[Aa]nalysis|[Aa]nalyze)>\s*<JSONPatch>\s*(\[[\s\S]*?\])\s*<\/JSONPatch>\s*<\/UpdateVariable>/g",
            cards["var_done"],
        ),
    ]

    zod_src = (ROOT / "src" / "schema" / "stat_data.zod.js").read_text(encoding="utf-8")
    zod_th = (
        "import { registerMvuSchema } from 'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js';\n\n"
        + zod_src
        + "\n\nif (typeof registerMvuSchema === 'function' && typeof z !== 'undefined') {\n"
        + "  registerMvuSchema(createStatDataSchema(z));\n"
        + "}\n"
    )
    th_scripts = [
        make_th_script(
            "01 · mvu",
            "import 'https://testingcf.jsdelivr.net/gh/MagicalAstrogy/MagVarUpdate@beta/artifact/bundle.js'\n",
            info="MagVarUpdate 核心变量运行时",
            buttons=[
                {"name": "重新读取初始变量", "visible": False},
                {"name": "重新处理变量", "visible": False},
                {"name": "清除旧楼层变量", "visible": False},
                {"name": "快照楼层", "visible": False},
                {"name": "重演楼层", "visible": False},
            ],
        ),
        make_th_script("02 · ZOD 变量结构", zod_th, info="十三境经脉树与无锁悟机 MVU ZOD 校验模型"),
        make_th_script("03 · 大景静态真理库", static_truth_js, info="零 Token 只读真理源：13 境、12 州 Dijkstra 路网、44 势力武学、110 明面人物与 28 岁时历"),
        make_th_script("04 · 时序与路网结算引擎", time_engine_js, info="自动解析时空页眉推进日历/节气/生辰/日程，跨州自动算最短路径与路费"),
        make_th_script("05 · 研武与悟机结算引擎", cult_engine_js, info="纯悟机 1/3/5/10 无锁破招、5 次保底悟机、自创武功与待报队列"),
        make_th_script("06 · 十三境战力自动裁决引擎", combat_auto_js, info="浏览器原生十三境战力自动裁决注入，兼顾天才高领悟加值与差二/差三境壁"),
        make_th_script("07 · 双轨赌坊与营生行市引擎", econ_engine_js, info="主轨剧情无感赌局仲裁与营生行情风波锚定 + 副轨场景门控十二州货栈与委托榜"),
        make_th_script("08 · 不由己听风与快照守护", rumor_guard_js, info="四重门控空闲江湖听风（芳闻/恶闻/奇闻）+ 30楼快照防串档 + 上下文预算精简守护"),
        make_th_script("09 · 流年匣宋韵状态栏", hud_js, info="宋版书刻悬浮状态面板：身世与阅读调校、研武自创武功、岁时日历、人物志、十二州舆图听风录与营生行市"),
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
        "creatorcomment": "配套使用专属预设《绘绘遣流年_v1.0.json》，并开启酒馆助手（TavernHelper）与卡内正则/脚本。",
        "avatar": "none",
        "talkativeness": "0.5",
        "fav": False,
        "tags": ["武侠", "古风", "开放世界", "MVU", "大景", "刀剑遣流年"],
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
            "creator_notes": "配套导入专属预设《绘绘遣流年_v1.0.json》体验最佳；第一楼为开卷欢迎页，右滑第 2 条开场白进入「入世卷」身世定制。",
            "system_prompt": "",
            "post_history_instructions": "",
            "tags": ["武侠", "古风", "开放世界", "MVU", "刀剑遣流年"],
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

    OUT_CARD.parent.mkdir(parents=True, exist_ok=True)
    OUT_CARD.write_text(json.dumps(card, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"[PASS] Built {OUT_CARD.relative_to(ROOT)} ({OUT_CARD.stat().st_size:,} bytes)\n"
        f"       Worldbook entries: {len(char_book['entries'])} | Regex scripts: {len(regex_scripts)} | TH scripts: {len(th_scripts)}"
    )

    build_preview_html(cards, welcome_html, creator_html, [static_truth_js, cult_engine_js, econ_engine_js, rumor_guard_js], hud_js)


if __name__ == "__main__":
    main()
