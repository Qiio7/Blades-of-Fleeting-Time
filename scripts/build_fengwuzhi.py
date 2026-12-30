"""Build standalone, strictly anti-spoiler 3A Song-dynasty player companion encyclopedia:
`流年风物志.html` and compact CDN JSON `data/fengwuzhi.json`.

Usage:
    python -X utf8 scripts/build_fengwuzhi.py
"""

from __future__ import annotations

import base64
import json
import os
import re
from pathlib import Path
from typing import Any

INCLUDE_POLYPHONY = os.environ.get("DJQLN_INCLUDE_POLYPHONY", "1") != "0"

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "Source"
DATA_DIR = ROOT / "data"
ART_DIR = ROOT / "assets" / "art"
OUT_HTML = ROOT / "流年风物志.html"
OUT_JSON = DATA_DIR / "fengwuzhi.json"

PROVINCE_ORDER = [
    "汴京", "杭州", "江南", "东越", "九华", "襄州",
    "荆州", "巴蜀", "云滇", "秦川", "徐海", "燕云",
]

# Exact map coordinates & Song poetry synced with src/frontend/hud_liunianxia.js
MAP_NODES: dict[str, dict[str, Any]] = {
    "燕云": {"x": 22, "y": 19, "cap": "苍梧边城", "macro": "西北", "desc": "西北大漠黄沙，龙骧堡与边关长河", "poem": "长河落日归瀚海，大漠霜气冽寒秋。斑驳碧血洗枯藤，万里黄沙葬吴钩。"},
    "徐海": {"x": 68, "y": 21, "cap": "辽阳府", "macro": "西北", "desc": "北疆辽阳草原与赤草戈壁，昭武关与残剑轩", "poem": "斜阳望断尽野草，穷山密林恶狼嚎。白骨嶙峋石滩乱，猎猎罡风吹狂刀。"},
    "秦川": {"x": 18, "y": 41, "cap": "雍州府", "macro": "中原", "desc": "关陇白雪险峰，凌霄峰与白帝阁", "poem": "一点剑意千川缈，两袖白云万仞遥。侠影迷踪知何处？琼宫玉阙空寂寥。"},
    "汴京": {"x": 58, "y": 44, "cap": "开封皇城", "macro": "中原", "desc": "大景帝都，中原大河与武成监", "poem": "天街柳色常入梦，汴水烟华动春风。梁园天光影落日，醉裹貂裘向开封。"},
    "襄州": {"x": 45, "y": 57, "cap": "襄阳府", "macro": "中原", "desc": "汉水要冲，云海真武山与玉华集", "poem": "茫茫高岭千云驻，巍巍秋风万木苏。玄冥何足画真武？以天为墨地为书。"},
    "巴蜀": {"x": 16, "y": 65, "cap": "锦官城", "macro": "西南", "desc": "剑门翠竹峡谷，青城剑派与唐门", "poem": "瞿塘白帝梦瑶女，巴山蜀道困朱颜。翠竹黄花犹似梦，情关不渡剑门关。"},
    "荆州": {"x": 43, "y": 80, "cap": "江陵府", "macro": "东南", "desc": "洞庭烟波大泽，水陆州与聚贤围", "poem": "楚地烟波蒸云梦，潇湘雁叫锁晴岚。何须渔樵送风月？一片江天绕远帆。"},
    "九华": {"x": 65, "y": 72, "cap": "池州府", "macro": "东南", "desc": "皖南灵秀山岳，池州九华、石佛禅钟与幽谷剑影", "poem": "水榭藏锋山得意，孔雀离魂燕归来。敢与云台争秀色，妙雨莲华九重开。"},
    "江南": {"x": 78, "y": 58, "cap": "姑苏府", "macro": "东南", "desc": "太湖烟雨水乡，素月医庐与世家茶岭", "poem": "淡淡炊烟窄窄桥，青青莲子熟菱角。点点流光醉浮灯，寸寸水墨怜芳草。"},
    "杭州": {"x": 84, "y": 71, "cap": "杭州城", "macro": "东南", "desc": "钱塘江湾大潮，衍圣书院与金雀画舫", "poem": "千风不解杨柳态，明月看尽长堤媚。迤逦花港锁绣户，白鹭惊得烟波碎。"},
    "东越": {"x": 75, "y": 86, "cap": "福州府", "macro": "东南", "desc": "东南海疆群山，移花仙宫与宁海市舶", "poem": "山青青，水盈盈，两岸翠袖绕闲云。寂寞芙蓉寻江岸，晚霞泼溅石榴裙。"},
    "云滇": {"x": 18, "y": 87, "cap": "大理府", "macro": "西南", "desc": "南疆云雾苍山，茶马古驿与古蛊秘传", "poem": "毒火瘴烟何鲜妍，花海流萤抵万劫。焚断夕阳空山尽，枯树如灰鸦如血。"},
}

SECRET_ARTS = ("太虚归尘", "无极纳川", "枯荣吸煞", "焚天裂阳")

STORY_TAG_OVERRIDES = {
    "樊楼微服趣": "市井趣事",
    "万花洁癖劫": "市井趣事",
    "锦官火锅局": "市井趣事",
    "凌霄偷雪酿": "市井趣事",
    "素月看诊趣": "市井趣事",
    "秋坪会剑趣": "市井趣事",
    "红轿冥婚夜": "志怪悬疑",
    "雨夜空戏楼": "志怪悬疑",
    "无头驼铃驿": "志怪悬疑",
    "断丝画眉": "志怪悬疑",
    "御街弹藩录": "朝堂暗流",
    "慈宁丹案": "朝堂暗流",
    "武成秋闱大比": "朝堂暗流",
    "龙首开面局": "朝堂暗流",
    "烟柳叠翠劫": "朝堂暗流",
    "赤草狼烟": "边塞烽烟",
    "孤剑折沙": "边塞烽烟",
    "鬼啸断粮案": "边塞烽烟",
    "瀚海焚香劫": "边塞烽烟",
}


def b64_data_uri(path: Path) -> str:
    raw = path.read_bytes()
    ext = path.suffix.lower().lstrip(".")
    mime = "image/jpeg" if ext in ("jpg", "jpeg") else f"image/{ext}"
    return f"data:{mime};base64,{base64.b64encode(raw).decode('ascii')}"


def strip_ejs_and_xml(text: str) -> str:
    text = text.replace("\r\n", "\n")
    text = re.sub(r"^@@private\s*\n?", "", text, flags=re.M)
    text = re.sub(r"<%[\s\S]*?%>", "", text)
    text = re.sub(r"^<[^>\n]+>\s*\n?", "", text.strip())
    text = re.sub(r"\n?</[^>\n]+>$", "", text.strip())
    return text.strip()


def strip_system_directives(text: str) -> str:
    lines = text.splitlines()
    out: list[str] = []
    skip_block = False
    for ln in lines:
        s = ln.strip()
        if re.match(r"^系统指令(?:_[^:：]*)?[:：]", s):
            skip_block = True
            continue
        if skip_block:
            if not s or re.match(r"^[一二三四五六七八九十]+_", s):
                skip_block = False
                if s:
                    out.append(ln)
            continue
        out.append(ln)
    return "\n".join(out)


def scrub_text(text: str) -> str:
    """Remove any anti-spoiler directives, secret parentheticals, or mastermind leaks."""
    if not text:
        return ""
    s = text.strip()
    # Remove explicit spoiler parentheticals
    s = re.sub(r"[（(][^()（）]*(?:绝密|严禁|实为|真身|隐秘过往|女扮男装|幽月楼暗桩|强冲|蛰龙会|公子阙|李空厌|沈知白|绯夜玥|赤血魔门|摘戒|平日藏拙|藏于禅房经匣暗格|伪装)[^()（）]*[)）]", "", s)
    # Remove "; 注：..." internal plot reminders inside parentheticals
    s = re.sub(r"[；;]\s*注[:：][^()（）]*", "", s)
    # Remove any "; 绝密：..." trailing clauses
    s = re.sub(r"[；;]\s*(?:绝密|隐秘)[^；;。\n]*", "", s)
    # Strip "表面：" prefix when secret half is stripped
    s = re.sub(r"^表面[:：]\s*", "", s)
    # Remove stray system tags
    s = re.sub(r"</?(?:sect_affair_panel|festival_scene|livelihood_card)[^>]*>", "", s)
    # Clean specific sensitive wording if leftover
    for bad, rep in [
        ("蛰龙会外围黑手与北元盗秘刺客", "外州盗秘黑手与北元刺客"),
        ("蛰龙会外围黑手与北元盗秘者", "外州盗秘黑手与北元刺客"),
        ("潜岩盗秘的蛰龙会与北元强敌", "潜岩盗秘的域外与黑道强敌"),
        ("蛰龙会", "隐秘黑手"),
        ("公子阙", "神秘买主"),
        ("李空厌", "旧日权臣"),
        ("无相阙", "无名玉面"),
        ("严禁提前泄密", ""),
        ("绝密关联", ""),
        ("绝密", ""),
        ("严禁", "切忌"),
        ("实为", "乃是"),
    ]:
        s = s.replace(bad, rep)
    s = re.sub(r"\s{2,}", " ", s).strip(" ，；;、")
    return s


def parse_provinces() -> list[dict[str, Any]]:
    road_cfg = json.loads((DATA_DIR / "十二州路网.json").read_text(encoding="utf-8"))
    prov_roads = road_cfg.get("provinces", {})
    out: list[dict[str, Any]] = []
    for prov in PROVINCE_ORDER:
        pfile = SOURCE / "World Lore" / "Region" / f"区域详情_{prov}.txt"
        raw = strip_ejs_and_xml(pfile.read_text(encoding="utf-8"))
        fields: dict[str, Any] = {}
        cur_list_key: str | None = None
        for ln in raw.splitlines():
            s = ln.strip()
            if not s or s.startswith("区域详情_"):
                continue
            m = re.match(r"^(首府|主要城镇|场景概览|地理|要地|风物|江湖)[:：]\s*(.*)$", s)
            if m:
                k, v = m.group(1), m.group(2).strip()
                if k == "要地":
                    fields[k] = [] if not v else [scrub_text(v)]
                    cur_list_key = k
                else:
                    fields[k] = scrub_text(v)
                    cur_list_key = None
            elif s.startswith("- ") and cur_list_key == "要地":
                fields["要地"].append(scrub_text(s[2:].strip()))
        node = MAP_NODES[prov]
        road_info = prov_roads.get(prov, {})
        neighbors = []
        for nb, info in road_info.get("neighbors", {}).items():
            neighbors.append({
                "to": nb,
                "days_foot": info.get("days_foot"),
                "days_horse": info.get("days_horse"),
                "route": info.get("route", ""),
            })
        out.append({
            "name": prov,
            "macro": node["macro"],
            "capital": node["cap"],
            "x": node["x"],
            "y": node["y"],
            "short_desc": node["desc"],
            "poem": node["poem"],
            "overview": fields.get("场景概览", ""),
            "towns": fields.get("主要城镇", ""),
            "geography": fields.get("地理", ""),
            "landmarks": fields.get("要地", []),
            "flavors": fields.get("风物", ""),
            "jianghu": fields.get("江湖", ""),
            "neighbors": neighbors,
        })
    return out


def parse_factions() -> list[dict[str, Any]]:
    factions: list[dict[str, Any]] = []
    base = SOURCE / "World Lore" / "Factions"
    for prov in PROVINCE_ORDER:
        pdir = base / prov
        if not pdir.exists():
            continue
        for p in sorted(pdir.glob("势力详情_*.txt")):
            name = p.stem.replace("势力详情_", "", 1)
            # STRICT ANTI-SPOILER: Exclude Zhelonghui completely
            if name == "蛰龙会":
                continue
            # Keep Youyuelou only as a brief public tavern rumor card
            if name == "幽月楼":
                factions.append({
                    "name": "幽月楼（南疆传闻）",
                    "raw_name": "幽月楼",
                    "province": prov,
                    "is_rumor_only": True,
                    "base": "云滇深山瘴林（行踪隐秘，外人难觅真容）",
                    "stance": "传闻盘踞西南毒瘴深处的买凶暗楼，世人只闻其收银接单，官府与正道皆不识其真名与总楼所在。",
                    "scenery": ["西南茶肆行商常讳莫如深地提及南疆花瘴夜影，然朝廷海捕文书与州府卷宗皆无其真容实据。"],
                    "ranks": [],
                    "arts": [],
                    "leaders": [],
                    "diplomacy": [
                        {"target": "五毒教、三十六寨", "tier": "势同水火", "note": "敌对"},
                        {"target": "大景官府、司玄阁", "tier": "势同水火", "note": "严防追缉"},
                    ],
                })
                continue

            raw = strip_ejs_and_xml(p.read_text(encoding="utf-8"))
            lines = raw.splitlines()
            sec = ""
            subsec = ""
            info: dict[str, Any] = {
                "name": name,
                "raw_name": name,
                "province": prov,
                "is_rumor_only": False,
                "base": "",
                "stance": "",
                "scenery": [],
                "ranks": [],
                "arts": [],
                "leaders": [],
                "diplomacy": [],
            }
            for ln in lines:
                s = ln.strip()
                if not s:
                    continue
                indent = len(ln) - len(ln.lstrip(" "))
                # Top-level sections
                if indent <= 2 and s.endswith(":"):
                    sec_name = s[:-1]
                    sec = sec_name
                    subsec = ""
                    continue
                # Sub-sections (indent 4)
                if indent == 4 and s.endswith(":"):
                    subsec = s[:-1]
                    continue

                # STRICT EXCLUDE: 门内暗流与可借之机
                if subsec == "门内暗流与可借之机":
                    continue

                if sec == "基础信息":
                    if s.startswith("驻地:"):
                        info["base"] = scrub_text(s.split(":", 1)[1].strip())
                    elif s.startswith("门风立场:"):
                        info["stance"] = scrub_text(s.split(":", 1)[1].strip())
                elif sec == "驻地风物与日常烟火":
                    txt = s[2:].strip() if s.startswith("- ") else s
                    if ":" in txt and not txt.startswith("http"):
                        k, v = txt.split(":", 1)
                        info["scenery"].append(f"{k.strip()}：{scrub_text(v)}")
                    else:
                        info["scenery"].append(scrub_text(txt))
                elif sec == "组织架构":
                    if subsec in ("层级划分", "门内晋升阶梯与规矩"):
                        txt = s[2:].strip() if s.startswith("- ") else s
                        # Strip 在编玄门底蕴 & <sect_affair_panel>
                        if "在编玄门底蕴" in txt:
                            continue
                        txt = re.sub(r"并经门派事务榜文\s*<sect_affair_panel>\s*公示全宫", "并按门规公示全宗", txt)
                        txt = re.sub(r"<sect_affair_panel>", "门派公榜", txt)
                        # Scrub any secret lines
                        if any(bad in txt for bad in ("蛰龙会", "公子阙", "李空厌", "沈知白")):
                            txt = scrub_text(txt)
                        info["ranks"].append(scrub_text(txt))
                elif sec == "核心功法传承":
                    txt = s[2:].strip() if s.startswith("- ") else s
                    if any(sa in txt for sa in SECRET_ARTS):
                        continue
                    cat = subsec or "招式"
                    if ":" in txt:
                        aname, adesc = txt.split(":", 1)
                        info["arts"].append({"cat": cat, "name": aname.strip(), "desc": scrub_text(adesc)})
                    else:
                        info["arts"].append({"cat": cat, "name": scrub_text(txt), "desc": ""})
                elif sec == "核心人物":
                    txt = s[2:].strip() if s.startswith("- ") else s
                    if any(bad in txt for bad in ("李空厌", "公子阙")):
                        continue
                    info["leaders"].append(scrub_text(txt))
                elif sec == "江湖外交":
                    txt = s[2:].strip() if s.startswith("- ") else s
                    if "蛰龙会" in txt:
                        if "神秘海外买主" in txt:
                            txt = "神秘海外买主: [井水不犯] 黑市买主"
                        else:
                            continue
                    m = re.match(r"^([^:：]+)[:：]\s*\[([^\]]+)\]\s*(.*)$", txt)
                    if m:
                        info["diplomacy"].append({
                            "target": scrub_text(m.group(1)),
                            "tier": m.group(2).strip(),
                            "note": scrub_text(m.group(3)),
                        })
                    else:
                        info["diplomacy"].append({"target": scrub_text(txt), "tier": "井水不犯", "note": ""})
            factions.append(info)
    return factions


def parse_portrait_cfg() -> dict[str, Any]:
    raw = json.loads((DATA_DIR / "人物立绘配置.json").read_text(encoding="utf-8"))
    chars = raw.get("characters", {})
    clean_chars: dict[str, Any] = {}
    for k, v in chars.items():
        if k in ("李空厌", "公子阙"):
            continue
        entry = dict(v)
        # Public Fengwuzhi strictly strips NSFW filenames
        entry.pop("nsfwFiles", None)
        cap = str(entry.get("caption", ""))
        if k == "阴重华" or "蛰龙会" in cap:
            entry["caption"] = "云滇 · 孤行神秘散人"
        elif k == "苏绛雪" or "阴灵" in cap:
            entry["caption"] = "江南 · 红枫荒渡雾夜素衣女"
        elif k == "涂山小雀":
            entry["caption"] = "九华 · 栖凤集山野嗜酒丫头"
        elif k == "雾岛萤":
            entry["caption"] = "东越 · 宁海西巷外乡渔女"
        elif k == "阿依古丽":
            entry["caption"] = "燕云 · 绝尘镇西域胡姬舞女"
        elif k == "长夜欢":
            entry["caption"] = "杭州 · 西湖金雀画舫隔雨轩神秘女客"
        elif k == "陆离":
            entry["caption"] = "九华 · 栖凤集游方女医"
        else:
            entry["caption"] = scrub_text(cap)
        clean_chars[k] = entry
    return {
        "r2BaseUrl": raw.get("r2BaseUrl", ""),
        "githubOwner": raw.get("githubOwner", "Qiio7"),
        "githubRepo": raw.get("githubRepo", "Blades-of-Fleeting-Time"),
        "branch": raw.get("branch", "main"),
        "basePath": raw.get("basePath", "portraits"),
        "mirrors": raw.get("mirrors", []),
        "defaultFocusY": raw.get("defaultFocusY", 20),
        "characters": clean_chars,
    }


def clean_character_skills(raw_skills: str, name: str) -> list[str]:
    if not raw_skills or raw_skills.strip() == "无":
        return []
    # Split on `，《` or `、` outside parens
    items = re.findall(r"《[^》]+》(?:（[^）]*）|\([^)]*\))?", raw_skills)
    if not items:
        return [scrub_text(raw_skills)]
    out: list[str] = []
    for it in items:
        if any(sa in it for sa in SECRET_ARTS):
            continue
        if name == "戚梦洲" and ("龟息" in it or "藏兵" in it):
            continue
        if name == "江照野" and "青城太清" in it:
            out.append("《青城太清》（残参）")
            continue
        if name == "李雾月" and "五毒" in it:
            out.append("《牵机》（运劲·意）")
            continue
        if name == "陆离":
            if "金针" in it:
                out.append("《渡魂金针》（医道针术）")
            continue
        if name == "涂山小雀":
            continue
        if name == "长夜欢":
            if "无相" in it or "李空厌" in it or "蛰龙" in it:
                continue
        if name == "雾岛萤" and any(k in it for k in ("忍", "天风", "东瀛", "暗杀", "苦无", "烟遁")):
            continue
        if name == "厉声" and any(k in it for k in ("修罗", "血影", "断魄")):
            continue
        if name == "阿依古丽" and any(k in it for k in ("娑罗", "赤莲", "魔", "密宗")):
            continue
        cleaned = re.sub(r"（[^）]*(?:蛰龙会|残经|摘戒|平日只使|邪法|魔教|沈知白|五毒|天风流|修罗楼|娑罗教|血观音|李空厌)[^）]*）", "", it)
        cleaned = scrub_text(cleaned)
        if cleaned:
            out.append(cleaned)
    return out


def clean_character_appearance(raw_app: str, name: str) -> str:
    s = raw_app.strip()
    if name == "七时":
        s = re.sub(r"[，,]\s*右手中指[戴套]一枚[^；;。]*", "", s)
        s = re.sub(r"[，,；;]\s*(?:唯)?摘戒[^。]*。", "。", s)
    elif name == "戚梦洲":
        return "二十九岁，身量在女子中极高挑，肩平腰窄、骨架劲韧。深眉骨直鼻，黑眸修长，肤色冷白，常着素白暗纹常服、簪素玉，冷肃沉静，自带镇场气度。"
    elif name == "陆离":
        return "二十七岁，身量纤瘦单薄，穿宽大素白广袖麻纱长裙，腕间缠一串沉香佛珠，走动时带苦药香与冷梅气。肤色冷白，眉眼纤柔下垂、眼尾带一点湿红，垂眸轻声慢语，看似温婉病弱。"
    elif name == "涂山小雀":
        return "约十五六岁模样，身量纤巧灵动，眉眼弯弯带几分山野狡黠，常穿洗得泛旧的粗布短衫与红绳扎发，腰间总挂一只拍得锃亮的大漆酒葫芦，走起路来轻快带风。"
    return scrub_text(s)


PAST_OVERRIDES: dict[str, str] = {
    "阴重华": "早年独行西北与西南荒野，凭一身诡谲玄功成名，江湖人称“阴散人”，极少现身中原名门，近岁行迹偶现云滇山林。",
    "七时": "早年自关陇一路流落江南，常年混迹杭州与汴京市井赌坊茶肆，手法极快、黑白两道熟人颇多，从不细谈少年来历。",
    "姜无断": "少时无门无派，孤身提无锋宽刃古剑《沧溟》行走江淮与中原，曾在九华、荆襄屡平绿林匪患与豪强恶案，以高义孤侠闻名天下。",
    "戚梦洲": "先皇后嫡长女、今上戚晏亲姐。年幼丧母后自请离京远游潜修十余载，两年前先帝崩逝后归居汴京深府礼佛，偶赴西郊慈云别庵进香，鲜少在朝堂公开露面。",
    "崔衡之": "早年以科举入仕累迁礼部右侍郎，致仕后南归钱塘任衍圣书院名誉大祭酒，与山长程既明相交二十余载，在东南士林清流中极负清望。",
    "江照野": "青城剑派辈分极高的宿老，早年曾随川中正道北赴关陇历练，晚年不问门内俗务，独居后山古柏庵隐修剑道，连掌门杜长青亦礼敬三分。",
    "李雾月": "出身移花仙宫药阁，医术与解毒之艺极精，近岁奉派游方江南，在姑苏水巷开设“素月医庐”悬壶济世，性情清静，极少提早年旧事。",
    "严伯衡": "均州城经营“百草大药行”二十余载的老东家，掌控襄州大半山药收购与南北药路，平日捐桥修路、言辞客气，在均州商界颇有体面。",
    "李衡岳": "河洛李氏旁支年高族叔，三十余年独守汴京河洛李氏祖祠香火，沉默寡言、不涉朝堂外戚与族务纷争。",
    "苏绛雪": "姑苏旧县志仅存一笔：约百年前寒门绣女于十里红枫荒渡遭豪强水匪逼害沉潭，此后渡口偶有雾夜唢呐与素衣异闻流传。",
    "钱九爷": "早年混迹太湖与钱塘水路市井，二十余年前发迹后在西湖深水孤坞造起三层朱漆大画舫“金雀”，集丝竹、叶子骰局与暗拍于一体，往来东南黑白两道，深居简出、极少亲自露面。",
    "温如晦": "承继余杭温氏丝茶祖业，将桑园绸庄扩至钱塘古埠大货栈，执东南半壁丝茶海贸牛耳。灾荒年常开棚施粥、逢节向衍圣书院捐献孤本，在杭城官商两界甚具声望。",
    "段尺": "早年系太湖渔盗出身，廿四岁入云帆水帮并升至二把头，熟知太湖水路与船务。十年前叛出帮门并涉惊雷堡旧案，与帮主范沧波反目后逃匿太湖深处芦荡自立水匪一脉至今。",
    "陆沉渊": "池州陆氏嫡长子，自幼习《青阳剑》并随父辈操持茶盐账务。廿八岁接掌家业后稳坐九华茶盐首富之位，平日重金捐修石佛禅寺、言辞谦和，卅九岁破入七生，城府深沉。",
    "赵克明": "早年凭中等武举资历入仕，在沿海卫所历练数年后调任东越宁海市舶司正五品提举，执掌海港稽查与税课事务，深谙沿海商路规矩。",
    "高德海": "早年净身入内侍省，自低阶洒扫内侍一路升至御前随堂太监，侍奉宫廷二十余载谨小慎微。两年前元狩改元后凭旧恩升任内侍省掌印大珰，总管皇庄盐铁私库，深居大内极少涉足江湖。",
    "严恪": "出身关中寒微吏员，早年考中武举后投身司玄阁，自基层缉事与外放分司一路升迁，七年前调入京畿署内办案，凭雷厉手段升任司玄阁左提督并名列《龑榜》。",
    "李持盈": "河洛李氏当代嫡女，靖远国舅李承宗亲妹。二十四年前十八岁入宫为景武宗继后，居慈宁宫。两年前先帝崩逝后协同朝臣稳住京畿大局，拥立元狩天子戚晏登基，自此居慈宁宫礼佛参政。",
    "静姝": "姑苏虞氏嫡长女，先帝晚年虞贵人，两年前先帝崩逝后礼送西郊慈云别庵带发清修，平日极少出庵，深居简出。",
    "裴枯": "原系江南偏门毒医一脉弟子，因私炼毒功被师门逐出吴地，约十余年前沿大江溯汉水逃入襄州深山废庄匿迹炼毒，极少在均州城内露面。",
    "陆离": "生于江南没落杏林世家，自幼体弱多病，常在祖宅研读医方、辨识百草。近十载离乡游方，久居九华栖凤集与青阳村一带行医赠药，平日深居简出、鲜少谈及旧年家事。",
    "长夜欢": "一掷千金长租杭州西湖金雀画舫尾楼「隔雨轩」两载的神秘富贵女客，熟稔古玩字画鉴真与江南琵琶。画舫东家钱九爷亦对其客气三分，偶请她隔帘替三层暗拍掌眼辨伪，从不向客旅提及来历。",
    "涂山小雀": "常年混迹九华栖凤集老酒坊与后山荒野的嗜酒野丫头，乡人多呼其「小雀」。自幼不知何处流落山野，贪杯嘴馋、鬼灵精怪，常帮酒坊打杂换酒喝，谁也说不清她的来历。",
    "雾岛萤": "自称流落闽海的外乡孤女，说话略带海岛尾音，平日里在东越宁海西巷与商行码头打零工、帮衬渔户度日，性子安静少言。",
    "厉声": "早年出身江淮草莽，咽喉留有旧刀疤、嗓音沙哑难辨，近岁常在九华池州渡口与外路江湖间独来独往，行事冷僻，鲜少在人前显露跟脚。",
    "阿依古丽": "生于西域绿洲集市，幼随香料驼队沿碎叶至燕云商道东行，长驻绝尘镇与苍梧酒肆献舞卖艺，能歌善舞、熟识塞外商客风俗。",
}

PAST_FORBIDDEN_CLAUSE_RE = re.compile(
    r"(?:绝密|严禁|反全知|蛰龙会|公子阙|李空厌|绯夜玥|赤血魔门|清心戒|双鱼暗印|枯荣吸煞|归尘|子母圣蛊|子母同心圣蛊|五毒弃徒|私生女|黑药幕后|无相阙|强冲玄三|女儿身)"
)


def clean_character_past(raw_past: str, name: str) -> str:
    if name in PAST_OVERRIDES:
        return PAST_OVERRIDES[name]
    s = (raw_past or "").strip()
    if not s:
        return ""
    if name == "程既明":
        s = re.sub(r"[，,；;]\s*而他至今不知身边好友崔衡之[^。；;]*", "", s)
    elif name == "戚晏":
        s = s.replace("，却清醒纵容大珰高德海牵制外戚，把身家性命与大景底牌全系于返京化名掌管武成监的亲姐戚梦洲", "，却在朝堂多方势力制衡间艰难周旋，守住福宁殿安稳")
    elif name == "耿河":
        s = s.replace("，却不知其女儿身", "")
    elif name == "戚云澜":
        s = s.replace("一面将静园化作永宁长公主在江南的暗眼，只待证据凑齐便反手敲打外戚", "一面暗中照应旧故，静观江南局势")
    elif name == "杜长青":
        s = s.replace("，却尚不知后山太上师叔江照野暗中已投蛰龙会", "")
    elif name == "李承宗":
        s = s.replace("顺势将李空厌自族谱除名", "顺势将前掌院自族谱除名")
    elif name == "严福":
        s = re.sub(r"近两载他暗中雇樊口镇无旗乌篷船[^。]*。", "近两载仍随百草大药行操持玉华集分号货务。", s)
    elif name == "方济":
        s = s.replace("严禁", "明令禁止")
    elif name == "尤奴儿":
        s = re.sub(r"[；;]\s*近年她执掌药市外销[^。]*。", "。", s)

    # Strip any parenthetical mentioning anti-spoiler or secret-identity markers
    s = re.sub(
        r"[（(][^()（）]*(?:绝密|严禁|反全知|蛰龙会|公子阙|李空厌|沈知白|绯夜玥|赤血魔门|清心戒|双鱼暗印|枯荣吸煞|归尘|子母圣蛊|子母同心圣蛊|五毒弃徒|私生女|黑药幕后|无相阙|强冲玄三|隐秘过往|真身|实为|未查实前|未揭破前|女儿身)[^()（）]*[)）]",
        "",
        s,
    )
    # Strip any clause containing forbidden secret keywords (except沈知白 when purely referenced as 武成监掌院)
    sentences = re.split(r"(?<=[。！？])", s)
    kept_sentences: list[str] = []
    for sent in sentences:
        if not sent:
            continue
        clauses = re.split(r"([，,；;])", sent)
        buf = ""
        i = 0
        while i < len(clauses):
            part = clauses[i]
            sep = clauses[i + 1] if i + 1 < len(clauses) else ""
            if PAST_FORBIDDEN_CLAUSE_RE.search(part):
                i += 2
                continue
            buf += part + sep
            i += 2
        buf = re.sub(r"^[，,；;\s]+", "", buf).strip()
        if buf and not buf.endswith(("。", "！", "？")):
            buf = buf.rstrip("，,；;") + "。"
        if buf:
            kept_sentences.append(buf)
    res = "".join(kept_sentences)
    res = scrub_text(res)
    return res


def realm_bucket(realm: str) -> str:
    if any(k in realm for k in ("玄一", "玄二", "玄三", "天楼")):
        return "玄门以上"
    if any(k in realm for k in ("七生", "八生")):
        return "七生至八生"
    if any(k in realm for k in ("四生", "五生", "六生")):
        return "四生至六生"
    return "未开脉至三生"


def parse_characters(portrait_cfg: dict[str, Any]) -> list[dict[str, Any]]:
    pchars = portrait_cfg["characters"]
    chars: list[dict[str, Any]] = []
    char_root = SOURCE / "Character"
    for prov in PROVINCE_ORDER:
        pdir = char_root / prov
        if not pdir.exists():
            continue
        for p in sorted(pdir.glob("人物详情_*.txt")):
            name = p.stem.replace("人物详情_", "", 1)
            # Prioritize Polyphony 骨相_*.txt; NEVER read 心相/人物性情_*.txt
            poly_bio = SOURCE / "Polyphony" / prov / f"骨相_{name}.txt"
            src_p = poly_bio if (INCLUDE_POLYPHONY and poly_bio.exists()) else p
            if name in ("李空厌", "公子阙"):
                continue
            raw = strip_ejs_and_xml(src_p.read_text(encoding="utf-8"))
            fields: dict[str, str] = {}
            for ln in raw.splitlines():
                s = ln.strip()
                if s.startswith("性情与言行"):
                    break
                m = re.match(r"^(境界|身份|所属势力|年龄|性别|外貌|出身与往事|使用武学|兵刃)[:：]\s*(.+)$", s)
                if m:
                    fields[m.group(1)] = m.group(2).strip()

            raw_faction = fields.get("所属势力", "江湖散人")
            has_portrait = name in pchars

            # Exclude unportraited Zhelonghui members
            if raw_faction == "蛰龙会" and not has_portrait:
                continue

            faction = raw_faction
            identity = fields.get("身份", "")
            realm = fields.get("境界", "")
            weapon = fields.get("兵刃", "")
            appearance = fields.get("外貌", "")

            if name == "阴重华":
                faction = "云滇散人"
                realm = "玄三·谒阙（稳固）"
                identity = "云滇神秘散人（江湖人称“阴散人”，孤身行迹西南）"
            elif name == "戚梦洲":
                faction = "大景皇室"
                identity = "大景永宁长公主（先皇后嫡长女、今上戚晏亲姐）"
            elif name == "七时":
                realm = "四生"
                identity = "混迹杭州与汴京市井赌坊的滑头女贼（人称七姐或七姨）"
                weapon = "无固定重兵（顺手抄竹筷、铜钱或象牙骰子应敌）"
            elif name == "李雾月":
                realm = "五生"
                identity = "移花仙宫药阁外派游方女医兼姑苏水巷「素月医庐」馆主"
            elif name == "严伯衡":
                identity = "百草大药行大东家（均州知名善贾）"
            elif name == "高德海":
                identity = "内侍省掌印大珰（元狩天子戚晏贴身内侍总管）"
            elif name == "严恪":
                identity = "司玄阁左提督（执掌京畿天牢审讯与州府缉捕调令）"
            elif name == "段尺":
                identity = "太湖芦荡叛帮枭匪（外号“水底鬼尺”，原云帆水帮二把头，涉十年前惊雷堡旧案）"
            elif name == "厉声":
                faction = "江湖散人"
                realm = "六生（稳固）"
                identity = "池州渡口与外路江湖间行踪冷僻的干瘦凶客"
            elif name == "雾岛萤":
                faction = "江湖散人"
                realm = "五生（初入）"
                identity = "东越宁海西巷与码头打零工的外乡渔女杂役（带海岛尾音）"
            elif name == "阿依古丽":
                faction = "江湖散人"
                realm = "五生（稳固）"
                identity = "长驻燕云绝尘镇与苍梧酒肆的西域胡姬舞女兼酒肆歌客"
            elif name == "涂山小雀":
                faction = "江湖散人"
                realm = "未开脉"
                identity = "九华栖凤集老酒坊一带混迹的嗜酒野丫头（乡人多唤其「小雀」）"
                weapon = "大漆酒葫芦（寻常杂物）"
            elif name == "温行舟":
                identity = "杭州余杭温氏三少爷（大当家温如晦嫡三子，常驻钱塘与西湖代管商号杂务）"
            elif name == "苏绛雪":
                faction = "无（江南志怪异闻）"
                identity = "姑苏十里红枫荒渡雾夜偶现的素衣绣女（坊间百年志怪传闻）"
                realm = "未明（传闻难测）"
            elif name == "陆离":
                faction = "江湖散人"
                realm = "未开脉（体弱）"
                identity = "九华栖凤集与青阳村一带游方病弱女医（常免费施针赠药，乡人多称陆大夫）"
                weapon = "银针药囊（寻常医具）"
            elif name == "长夜欢":
                faction = "金雀画舫"
                realm = "三生（稳固）"
                identity = "杭州西湖金雀画舫尾楼「隔雨轩」神秘富贵女客兼三层暗拍隔帘鉴宝客卿"
            elif name == "幽月楼" or faction == "幽月楼":
                identity = scrub_text(identity)

            # General strict scrubbing on all extracted fields
            realm = scrub_text(realm)
            identity = scrub_text(identity)
            appearance = clean_character_appearance(appearance, name)
            past = clean_character_past(fields.get("出身与往事", ""), name)
            weapon = scrub_text(weapon)
            skills = clean_character_skills(fields.get("使用武学", ""), name)

            age_str = "约十六岁" if name == "涂山小雀" else fields.get("年龄", "")
            gender = fields.get("性别", "")

            portrait_info = pchars.get(name)
            chars.append({
                "name": name,
                "province": prov,
                "gender": gender,
                "age": age_str,
                "realm": realm,
                "realm_group": realm_bucket(realm),
                "identity": identity,
                "faction": faction,
                "appearance": appearance,
                "past": past,
                "public_skills": skills,
                "public_weapon": weapon,
                "portraits": portrait_info,
                "has_portrait": bool(portrait_info),
            })
    return chars


def classify_story_tag(title: str, prov: str, rumor: str) -> str:
    if title in STORY_TAG_OVERRIDES:
        return STORY_TAG_OVERRIDES[title]
    text = title + rumor
    if any(k in text for k in ("鬼", "冥婚", "戏楼", "白骨", "无头", "棺", "异闻", "志怪", "迷香")):
        return "志怪悬疑"
    if any(k in text for k in ("皇", "御史", "太后", "朝廷", "武成监", "肃王", "藩", "国舅", "慈宁")):
        return "朝堂暗流"
    if prov in ("燕云", "徐海") and any(k in text for k in ("军粮", "边", "关", "烽", "狼烟", "玄甲", "北元", "折沙")):
        return "边塞烽烟"
    if any(k in title for k in ("趣", "火锅", "偷雪酿", "看诊", "洁癖")):
        return "市井趣事"
    return "江湖奇案"


STORY_THRESHOLD_LABELS = {
    "无头驼铃驿": "零至五生专属",
    "玉华血药劫": "一生及以上", "陈仓雪镖劫": "一生及以上", "聚贤楚风会": "一生及以上",
    "雨夜空戏楼": "一生及以上", "红轿冥婚夜": "一生及以上", "金雀错牌": "一生及以上",
    "素月看诊趣": "一生及以上（轻趣）",
    "秋坪会剑趣": "一生及以上（需先经玉华血药劫）",
    "万花洁癖劫": "六生及以上（需先经东越大案）",
    "锦官火锅局": "一生及以上（需先经巴蜀大案）",
    "樊楼微服趣": "一生及以上（需先经京城大案）",
    "凌霄偷雪酿": "一生及以上（需先经白帝大案）",
    "潜龙清修辩": "四生及以上", "孤剑折沙": "四生及以上", "鬼啸断粮案": "四生及以上",
    "巴丘夜航录": "四生及以上", "盘虬茶马劫": "四生及以上", "沧海焚舶_上": "四生及以上",
    "潮生沉珠录": "四生及以上", "烟柳叠翠劫": "四生及以上", "惊雷残图": "四生及以上",
    "断魄夜账": "四生及以上", "武成秋闱大比": "四生及以上", "青螺净污局": "四生及以上",
    "断丝画眉": "四生及以上", "凌霄问梅": "四生及以上",
    "百花琴劫": "六生及以上", "绝壁僧楼案": "六生及以上", "瘴海花影录": "六生及以上",
    "天门千机试": "六生及以上", "沧海焚舶_下": "六生及以上（需先通上卷）",
    "毒蛊天心": "六生及以上", "冻蛟开匣": "六生及以上", "御街弹藩录": "六生及以上",
    "慈宁丹案": "六生及以上", "残剑问天": "六生及以上", "嵊溪残碑": "六生及以上",
    "赤草狼烟": "七生及以上", "瀚海焚香劫": "七生及以上",
    "龙首开面局": "七生及以上（需先通两桩大案）",
}


def extract_clean_threshold(active_raw: str, title: str = "") -> str:
    if title in STORY_THRESHOLD_LABELS:
        return STORY_THRESHOLD_LABELS[title]
    # Check 推荐境界 or 触发门槛 first (NOT 前置条件 unless safe)
    m = re.search(r"^(?:\s*)(?:触发门槛|推荐境界)[:：]\s*(.+)$", active_raw, re.M)
    if m:
        val = m.group(1).strip()
        # Keep only the clean tier token before any explanatory spoiler parenthetical
        tier = re.split(r"[（(；;]", val)[0].strip()
        tier = re.sub(r"^主角修为(?:须)?达【?([^】]+)】?", r"\1", tier)
        return scrub_text(tier) or "江湖历练"
    m2 = re.search(r"^(?:\s*)前置条件[:：]\s*(.+)$", active_raw, re.M)
    if m2:
        val = m2.group(1).strip()
        if "日常" in val or "喜剧" in val:
            return "不限境界（熟后日常）"
        return "不限境界"
    return "随缘触发"


def infer_location_from_rumor(prov: str, rumor: str, title: str) -> str:
    # Extract known place phrases from rumor header or opening
    m = re.search(r"【([^】]+)】", rumor)
    if m:
        place = m.group(1).replace("风声", "").replace("趣闻", "").replace("闲闻", "").replace("异闻", "").replace("夜话", "").replace("传信", "").strip()
        if place:
            return f"{prov} · {place}"
    return prov


def parse_storylines(public_char_names: list[str]) -> list[dict[str, Any]]:
    stories: list[dict[str, Any]] = []
    base = SOURCE / "World Lore" / "Storylines"
    sorted_names = sorted(public_char_names, key=len, reverse=True)
    for prov in PROVINCE_ORDER:
        pdir = base / prov
        if not pdir.exists():
            continue
        for p in sorted(pdir.glob("剧情线_*.txt")):
            title = p.stem.replace("剧情线_", "", 1)
            raw = p.read_text(encoding="utf-8").replace("\r\n", "\n")
            parts = re.split(r"<%_\s*\}\s*else\s*if[\s\S]*?_%>", raw, maxsplit=1)
            active_raw = parts[0]
            rumor_raw = parts[1] if len(parts) > 1 else ""

            # Extract ONLY location, clean threshold, and rumor (<闲闻>)
            loc_m = re.search(r"^(?:\s*)(?:发生地|地点)[:：]\s*(.+)$", active_raw, re.M)
            rumor_clean = re.sub(r"</?剧情线_[^>]+>|<%[\s\S]*?%>", "", rumor_raw).strip()
            rumor_clean = re.sub(r"^\s*[-*]\s*", "", rumor_clean, flags=re.M)
            rumor_clean = scrub_text(rumor_clean)

            location = scrub_text(loc_m.group(1).strip()) if loc_m else infer_location_from_rumor(prov, rumor_clean, title)
            threshold = extract_clean_threshold(active_raw, title)
            tag = classify_story_tag(title, prov, rumor_clean)

            # Match public cast ONLY against (location + threshold + rumor_clean) - NEVER active plot/truth!
            scan_surface = f"{location}\n{threshold}\n{rumor_clean}"
            cast: list[str] = []
            for nm in sorted_names:
                if nm in scan_surface and nm not in cast:
                    cast.append(nm)
                    if len(cast) >= 6:
                        break

            stories.append({
                "title": title,
                "province": prov,
                "location": location,
                "threshold": threshold,
                "tag": tag,
                "rumor": rumor_clean,
                "public_cast": cast,
            })
    return stories


def parse_rankings() -> list[dict[str, Any]]:
    order = [
        ("流年鉴_龑榜.txt", "龑榜", "流年鉴 · 天下踏玄宗师"),
        ("流年鉴_鸷榜.txt", "鸷榜", "流年鉴 · 廿六岁以上七八生名宿"),
        ("流年鉴_虬榜.txt", "虬榜", "流年鉴 · 廿五岁及以下青年俊杰"),
    ]
    out: list[dict[str, Any]] = []
    for fname, label, subtitle in order:
        p = SOURCE / "World Lore" / "Rankings" / fname
        txt = strip_system_directives(strip_ejs_and_xml(p.read_text(encoding="utf-8")))
        sections: list[dict[str, Any]] = []
        cur_sec: dict[str, Any] | None = None
        for ln in txt.splitlines():
            s = ln.strip()
            if not s:
                continue
            if re.match(r"^[一二三四五六七八九十]+_", s):
                sec_title = re.sub(r"^[一二三四五六七八九十]+_", "", s).rstrip(":：")
                if "绝密" in sec_title:
                    cur_sec = None
                    continue
                sec_title = sec_title.replace("反全知不入公榜说明", "不入公榜说明").replace("不入本公榜之反全知说明", "不入公榜说明")
                cur_sec = {"title": scrub_text(sec_title), "entries": []}
                sections.append(cur_sec)
                continue
            if cur_sec is None:
                continue
            item = s[2:].strip() if s.startswith("- ") else s
            # Exclude secret anti-omniscience lines
            if "南疆幽月楼" in item:
                item = "南疆幽月楼行踪飘忽，朝廷只闻其名而不识真容，故不入本公榜。"
            elif any(bad in item for bad in ("绝密暗桩", "李空厌", "姜无断", "崔衡之", "阴重华", "严禁", "平日藏拙显露五生", "隐姓经营扇铺")):
                if "不入公榜说明" in item:
                    item = "不入公榜说明: 元狩天子系九五之尊不入江湖榜；另有少数隐名藏拙高人不在本榜之列。"
                else:
                    continue
            item = scrub_text(item)
            if item:
                cur_sec["entries"].append(item)
        sections = [sec for sec in sections if sec["entries"]]
        out.append({"id": fname, "name": label, "subtitle": subtitle, "sections": sections})
    return out


def parse_livelihoods() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for p in sorted((SOURCE / "World Lore" / "Livelihoods").glob("营生_*.txt")):
        name = p.stem.replace("营生_", "", 1)
        txt = strip_system_directives(strip_ejs_and_xml(p.read_text(encoding="utf-8")))
        sections: list[dict[str, Any]] = []
        cur_sec: dict[str, Any] | None = None
        for ln in txt.splitlines():
            s = ln.strip()
            if not s or s.startswith("江湖营生_"):
                continue
            # Strip MVU variable hints
            s = re.sub(r"（变量写入《[^》]+》[^）]*）", "", s)
            s = re.sub(r"（[^）]*直接升级\s*/[^）]*）", "", s)
            s = re.sub(r"可配\s*<livelihood_card>.*", "", s)
            s = re.sub(r"<livelihood_card>", "营生札记", s)
            indent = len(ln) - len(ln.lstrip(" "))
            if indent <= 2 and ":" in s and not s.startswith("- "):
                k, v = s.split(":", 1)
                cur_sec = {"title": scrub_text(k), "items": []}
                if v.strip():
                    cur_sec["items"].append(scrub_text(v))
                sections.append(cur_sec)
            else:
                item = s[2:].strip() if s.startswith("- ") else s
                item = scrub_text(item)
                if item and cur_sec is not None:
                    cur_sec["items"].append(item)
        out.append({"name": name, "sections": sections})
    return out


FESTIVAL_ORDER = [
    "上元灯会", "花朝与清明", "祭海神节", "浴佛法会", "万寿节",
    "端午节", "七夕节", "中元鬼节", "中秋节", "重阳节",
    "寒衣节", "冬至祭典", "腊八封剑", "除夕与春节",
]


def parse_festivals() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    fdir = SOURCE / "World Lore" / "Festivals"
    files = {p.stem.replace("节日_", "", 1): p for p in fdir.glob("节日_*.txt")}
    ordered = [n for n in FESTIVAL_ORDER if n in files] + [n for n in sorted(files) if n not in FESTIVAL_ORDER]
    for name in ordered:
        txt = strip_system_directives(strip_ejs_and_xml(files[name].read_text(encoding="utf-8")))
        sections: list[dict[str, Any]] = []
        cur_sec: dict[str, Any] | None = None
        season = ""
        for ln in txt.splitlines():
            s = ln.strip()
            if not s or s.startswith("大景"):
                continue
            indent = len(ln) - len(ln.lstrip(" "))
            if indent <= 2 and ":" in s and not s.startswith("- "):
                k, v = s.split(":", 1)
                k = k.strip()
                if "暗流" in k or "结算" in k or "界面" in k:
                    cur_sec = None
                    continue
                if k == "时令与地域":
                    season = scrub_text(v)
                    cur_sec = None
                    continue
                cur_sec = {"title": scrub_text(k), "items": []}
                if v.strip():
                    cur_sec["items"].append(scrub_text(v))
                sections.append(cur_sec)
            else:
                if cur_sec is None:
                    continue
                item = s[2:].strip() if s.startswith("- ") else s
                item = re.sub(r"可输出\s*<festival_scene>.*", "", item)
                item = scrub_text(item)
                if item:
                    cur_sec["items"].append(item)
        out.append({"name": name, "season": season, "sections": sections})
    return out


def parse_secret_realms() -> list[dict[str, Any]]:
    """STRICT ANTI-SPOILER: Include ONLY name, province, recommended_realm, and public rumor/entrance atmosphere.
    Exclude 二_三重险阻 / 三_真实机缘 / BOSS weaknesses / rewards / variable settlements.
    """
    out: list[dict[str, Any]] = []
    for p in sorted((SOURCE / "World Lore" / "SecretRealms").glob("秘境_*.txt")):
        raw_name = p.stem.replace("秘境_", "", 1)
        prov = next((pr for pr in PROVINCE_ORDER if raw_name.startswith(pr)), "十二州")
        name = raw_name[len(prov):] if raw_name.startswith(prov) else raw_name
        txt = strip_system_directives(strip_ejs_and_xml(p.read_text(encoding="utf-8")))

        location = ""
        rumor = ""
        prep = ""
        rec_realm = ""
        in_sec = ""
        for ln in txt.splitlines():
            s = ln.strip()
            if not s:
                continue
            if re.match(r"^[一二三四五]+_", s):
                in_sec = s
                continue
            item = s[2:].strip() if s.startswith("- ") else s
            if in_sec.startswith("一_"):
                if item.startswith("所在:"):
                    location = scrub_text(item.split(":", 1)[1])
                elif item.startswith("民间传闻:"):
                    rumor = scrub_text(item.split(":", 1)[1])
                elif item.startswith("探") and "准备" in item and ":" in item:
                    prep = scrub_text(item.split(":", 1)[1])
            elif in_sec.startswith("二_"):
                if item.startswith("推荐境界:"):
                    # Keep ONLY clean realm recommendation without mechanic spoilers
                    rec_realm = scrub_text(re.split(r"[（(]", item.split(":", 1)[1])[0])
        out.append({
            "name": name,
            "full_name": raw_name,
            "province": prov,
            "recommended_realm": rec_realm or "待探",
            "location": location,
            "rumor": rumor,
            "prep": prep,
        })
    return out


OVERVIEW_META = [
    ("世界观_武道十三境总纲.txt", "武道十三境总纲", "武道标尺"),
    ("世界观_境界表现_下中段.txt", "境界表现 · 下中段", "未开脉至六生"),
    ("世界观_境界表现_上段与玄门.txt", "境界表现 · 上段与玄门", "七生至天楼"),
    ("世界观_武学与兵装品评.txt", "武学与兵装品评", "传承与品阶"),
    ("Rules/规则_玄经运劲推演与自创.txt", "玄经叩玄鼎炉与运劲自创考", "六十四脉至百廿八脉"),
    ("世界观_大景武道现状与名兵玄经归属.txt", "名兵玄经公开谱", "公开归属"),
    ("世界观_大景百年编年史.txt", "大景百年编年史", "百载大事记"),
    ("世界观_戚氏皇室谱系.txt", "戚氏皇室公开谱系", "两代宗室"),
    ("世界观_大景朝廷与官场.txt", "大景朝廷与官场", "中枢格局"),
    ("世界观_大景行政与科举.txt", "大景行政与科举", "州府官制"),
    ("世界观_大景武制与武庠.txt", "大景武制与武庠", "司玄阁与武成监"),
    ("世界观_大景世情与物价.txt", "大景世情与物价", "银两行情"),
    ("世界观_大景周边与塞外势力总览.txt", "塞外与周边势力", "域外风物"),
]


def sanitize_overview_text(fname: str, raw: str) -> str:
    txt = strip_system_directives(strip_ejs_and_xml(raw))
    lines = txt.splitlines()
    out: list[str] = []
    skip_sec = False
    for ln in lines:
        s = ln.strip()
        if fname == "世界观_大景武道现状与名兵玄经归属.txt" and s.startswith("四_反全知绝密隔离红线"):
            skip_sec = True
            continue
        if skip_sec:
            if re.match(r"^[一二三四五六七八九十]+_", s):
                skip_sec = False
            else:
                continue
        if fname == "世界观_戚氏皇室谱系.txt":
            if s.startswith("真实死因（绝密）:") or s.startswith("隐秘身份（绝密）:"):
                continue
            if "而将真正的心腹底牌与身家性命，悉数托付于隐身武成监的亲姐戚梦洲" in s:
                s = ln.replace("，而将真正的心腹底牌与身家性命，悉数托付于隐身武成监的亲姐戚梦洲", "，内朝局势仍在拉锯平衡之中")
                ln = s
            if "武成监少监兼掌院" in s and "戚梦洲" in s:
                continue
        if fname == "世界观_大景朝廷与官场.txt":
            if s.startswith("长公主与暗桩党"):
                out.append("  武成监与寒门实干派:")
                continue
            if "永宁长公主戚梦洲女扮男装化名沈知白" in s:
                out.append("    依托: 少监兼掌院沈知白坐镇大景武成监；一头盯紧在京就学的诸王世子，一头拔擢杭州、襄州、荆州、九华、秦川五座州武庠递上来的寒门武生。")
                continue
        if fname == "Rules/规则_玄经运劲推演与自创.txt":
            if s.startswith("四_推演与证经正文演绎规尺") or s.startswith("玄经叩玄鼎炉、运劲两路起源与自创推演演绎规则:"):
                if s.startswith("四_"):
                    skip_sec = True
                continue
            ln = re.sub(r"（如先帝戚玄晦[^）]*）", "", ln)
        if fname == "世界观_大景百年编年史.txt":
            if "亦自那年起，高境江湖暗处偶传双鱼暗印" in s:
                ln = re.sub(r"亦自那年起[^。]*。", "", ln)
            ln = ln.replace("，无人知晓幸存嫡女隐于枫林镇扇铺", "")
            ln = ln.replace("，真实死因绝密", "")
            ln = ln.replace("（其女儿身与皇室身份为最高绝密，对外仅作冷峻少监）", "")
        out.append(ln)
    return "\n".join(out)


def parse_overview() -> list[dict[str, Any]]:
    reader_path = DATA_DIR / "fengwuzhi_overview_reader.json"
    if reader_path.is_file():
        data = json.loads(reader_path.read_text(encoding="utf-8"))
        if isinstance(data, list) and data:
            return data
    out: list[dict[str, Any]] = []
    for fname, title, badge in OVERVIEW_META:
        p = (SOURCE / fname) if "/" in fname else (SOURCE / "Overview" / fname)
        cleaned = sanitize_overview_text(fname, p.read_text(encoding="utf-8"))
        sections: list[dict[str, Any]] = []
        cur_sec: dict[str, Any] | None = None
        for ln in cleaned.splitlines():
            s = ln.strip()
            if not s:
                continue
            if re.match(r"^[一二三四五六七八九十]+_", s):
                sec_title = re.sub(r"^[一二三四五六七八九十]+_", "", s).rstrip(":：")
                cur_sec = {"title": scrub_text(sec_title), "items": []}
                sections.append(cur_sec)
                continue
            if cur_sec is None:
                cur_sec = {"title": "总述", "items": []}
                sections.append(cur_sec)
            item = s[2:].strip() if s.startswith("- ") else s
            item = scrub_text(item)
            if item:
                cur_sec["items"].append(item)
        out.append({"id": fname, "title": title, "badge": badge, "sections": sections})
    return out


def build_payload() -> dict[str, Any]:
    portrait_cfg = parse_portrait_cfg()
    provinces = parse_provinces()
    factions = parse_factions()
    characters = parse_characters(portrait_cfg)
    public_char_names = [c["name"] for c in characters]
    storylines = parse_storylines(public_char_names)
    rankings = parse_rankings()
    livelihoods = parse_livelihoods()
    festivals = parse_festivals()
    secret_realms = parse_secret_realms()
    overview = parse_overview()

    return {
        "provinces": provinces,
        "factions": factions,
        "characters": characters,
        "storylines": storylines,
        "rankings": rankings,
        "livelihoods": livelihoods,
        "festivals": festivals,
        "secret_realms": secret_realms,
        "overview": overview,
        "portraitCfg": {
            "r2BaseUrl": portrait_cfg["r2BaseUrl"],
            "githubOwner": portrait_cfg["githubOwner"],
            "githubRepo": portrait_cfg["githubRepo"],
            "branch": portrait_cfg["branch"],
            "basePath": portrait_cfg["basePath"],
            "mirrors": portrait_cfg["mirrors"],
            "defaultFocusY": portrait_cfg["defaultFocusY"],
        },
        "stats": {
            "provinces": len(provinces),
            "factions": len(factions),
            "characters": len(characters),
            "portraits": sum(1 for c in characters if c["has_portrait"]),
            "storylines": len(storylines),
            "rankings": len(rankings),
            "livelihoods": len(livelihoods),
            "festivals": len(festivals),
            "secret_realms": len(secret_realms),
            "overview": len(overview),
        },
    }


def build_html(payload: dict[str, Any] | None = None) -> str:
    if payload is None:
        payload = build_payload()

    data_json = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    masthead_light = b64_data_uri(ART_DIR / "codex_masthead_light.jpg")
    masthead_dark = b64_data_uri(ART_DIR / "codex_masthead_dark.jpg")
    map_img = b64_data_uri(ART_DIR / "map_dajing.jpg")

    html_doc = f"""<!DOCTYPE html>
<html lang="zh-CN" data-tone="paper">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>流年风物志 · 刀剑遣流年</title>
<style>
:root, html[data-tone="paper"] {{
  --f-paper: #f5f1e8;
  --f-paper2: #ebe4d4;
  --f-panel: rgba(251, 248, 241, 0.94);
  --f-card: rgba(255, 253, 247, 0.88);
  --f-ink: #1f1c18;
  --f-soft: #4c463c;
  --f-mute: #7c7365;
  --f-red: #9e2a22;
  --f-red-bg: rgba(158, 42, 34, 0.09);
  --f-gold: #9a773c;
  --f-gold-l: rgba(154, 119, 60, 0.36);
  --f-gold-hi: #c49b52;
  --f-cel: #2a5b60;
  --f-cel-bg: rgba(42, 91, 96, 0.09);
  --f-line: rgba(31, 28, 24, 0.11);
  --f-hair: rgba(154, 119, 60, 0.28);
  --f-shadow: 0 12px 34px rgba(31, 24, 16, 0.08);
  --f-modal-bg: rgba(16, 15, 13, 0.62);
  --f-npc-stage: radial-gradient(ellipse at 28% 44%, rgba(255,253,247,.98) 0%, #f5f1e8 58%, #ebe4d4 100%);
  --f-serif: "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "SimSun", serif;
}}
html[data-tone="warm"] {{
  --f-paper: #efe5d3;
  --f-paper2: #e4d4b7;
  --f-panel: rgba(244, 232, 208, 0.94);
  --f-card: rgba(249, 240, 221, 0.90);
  --f-ink: #261d12;
  --f-soft: #544430;
  --f-mute: #806c52;
  --f-red: #9b2f2a;
  --f-red-bg: rgba(155, 47, 42, 0.11);
  --f-gold: #9a7132;
  --f-gold-l: rgba(154, 113, 50, 0.44);
  --f-gold-hi: #bd9048;
  --f-cel: #2b575b;
  --f-cel-bg: rgba(43, 87, 91, 0.10);
  --f-line: rgba(38, 29, 18, 0.12);
  --f-hair: rgba(154, 113, 50, 0.34);
  --f-shadow: 0 12px 34px rgba(42, 30, 14, 0.11);
  --f-modal-bg: rgba(24, 18, 12, 0.65);
  --f-npc-stage: radial-gradient(ellipse at 28% 44%, rgba(250,242,223,.98) 0%, #efe5d3 58%, #e4d4b7 100%);
}}
html[data-tone="night"] {{
  --f-paper: #141311;
  --f-paper2: #1c1a17;
  --f-panel: rgba(22, 20, 18, 0.95);
  --f-card: rgba(28, 25, 22, 0.88);
  --f-ink: #ece4d4;
  --f-soft: #b8b0a1;
  --f-mute: #827b6f;
  --f-red: #d45850;
  --f-red-bg: rgba(212, 88, 80, 0.16);
  --f-gold: #c8a66a;
  --f-gold-l: rgba(200, 166, 106, 0.34);
  --f-gold-hi: #ecd096;
  --f-cel: #7bc2c4;
  --f-cel-bg: rgba(123, 194, 196, 0.12);
  --f-line: rgba(236, 228, 212, 0.10);
  --f-hair: rgba(200, 166, 106, 0.26);
  --f-shadow: 0 18px 46px rgba(0, 0, 0, 0.56);
  --f-modal-bg: rgba(6, 6, 5, 0.84);
  --f-npc-stage: radial-gradient(ellipse at 28% 44%, #1e1b18 0%, #141311 58%, #0d0c0b 100%);
}}

*, *::before, *::after {{ box-sizing: border-box; }}
html, body {{ margin: 0; padding: 0; background: var(--f-paper); color: var(--f-ink); font-family: var(--f-serif); line-height: 1.65; -webkit-font-smoothing: antialiased; transition: background .25s ease, color .25s ease; }}
button, input, select {{ font-family: inherit; color: inherit; }}

/* ── Sticky Top Bar ── */
.fw-topbar {{
  position: sticky; top: 0; z-index: 40;
  background: var(--f-panel); backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--f-hair);
  box-shadow: 0 4px 20px rgba(0,0,0,.06);
}}
.fw-top-inner {{
  max-width: 1320px; margin: 0 auto; padding: 10px 20px;
  display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
}}
.fw-brand {{ display: flex; align-items: center; gap: 10px; cursor: pointer; }}
.fw-seal-box {{
  width: 30px; height: 30px; border: 1.5px solid var(--f-red); color: var(--f-red);
  background: var(--f-red-bg); display: grid; place-items: center; font-size: 11px; font-weight: 700;
  line-height: 1.05; letter-spacing: 0.04em; border-radius: 2px; flex-shrink: 0;
}}
.fw-title-main {{ font-size: 18px; font-weight: 600; letter-spacing: 0.22em; color: var(--f-ink); }}
.fw-title-sub {{ font-size: 11px; color: var(--f-mute); letter-spacing: 0.14em; }}

.fw-nav {{ display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }}
.fw-nav-btn {{
  appearance: none; cursor: pointer; padding: 6px 13px; border: 1px solid transparent;
  background: transparent; color: var(--f-soft); font-size: 13.5px; letter-spacing: 0.12em;
  border-radius: 2px; transition: all .18s; display: inline-flex; align-items: center; gap: 6px;
}}
.fw-nav-btn:hover {{ color: var(--f-ink); border-color: var(--f-hair); }}
.fw-nav-btn.on {{
  color: var(--f-ink); font-weight: 600; border-color: var(--f-gold);
  background: linear-gradient(180deg, rgba(154,119,60,.14), rgba(154,119,60,.04));
}}
.fw-tab-hit {{
  font-size: 10.5px; padding: 0 5px; border-radius: 99px; background: var(--f-red-bg); color: var(--f-red);
  font-weight: 600; letter-spacing: 0;
}}

.fw-tools {{ display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }}
.fw-search-wrap {{ position: relative; }}
.fw-search {{
  width: 210px; max-width: 54vw; padding: 5px 28px 5px 10px;
  border: 1px solid var(--f-hair); background: var(--f-paper); color: var(--f-ink);
  border-radius: 2px; font-size: 12.5px; outline: none; transition: border-color .18s;
}}
.fw-search:focus {{ border-color: var(--f-gold); }}
.fw-search-clear {{
  position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
  appearance: none; border: none; background: transparent; color: var(--f-mute); cursor: pointer; font-size: 13px;
}}
.fw-tones {{ display: inline-flex; border: 1px solid var(--f-hair); border-radius: 2px; overflow: hidden; }}
.fw-tone-btn {{
  appearance: none; border: none; background: transparent; color: var(--f-mute);
  padding: 5px 9px; font-size: 12px; letter-spacing: 0.08em; cursor: pointer; transition: all .15s;
}}
.fw-tone-btn + .fw-tone-btn {{ border-left: 1px solid var(--f-hair); }}
.fw-tone-btn.on {{ background: var(--f-gold); color: #fff; font-weight: 600; }}
html[data-tone="night"] .fw-tone-btn.on {{ color: #141311; }}

/* ── Hero Banner ── */
.fw-hero {{
  position: relative; overflow: hidden; border-bottom: 1px solid var(--f-hair);
  min-height: 220px; display: flex; align-items: center; justify-content: center;
  background: var(--f-paper2);
}}
.fw-hero-bg {{
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 42%;
  pointer-events: none; transition: opacity .35s ease, filter .35s ease;
}}
.fw-hero-bg.light {{ opacity: .88; }}
.fw-hero-bg.dark {{ opacity: 0; }}
html[data-tone="warm"] .fw-hero-bg.light {{ filter: sepia(.24) brightness(.96); }}
html[data-tone="night"] .fw-hero-bg.light {{ opacity: 0; }}
html[data-tone="night"] .fw-hero-bg.dark {{ opacity: .86; }}
.fw-hero-veil {{
  position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(180deg, rgba(245,241,232,.22) 0%, rgba(245,241,232,.56) 56%, var(--f-paper) 100%);
}}
html[data-tone="warm"] .fw-hero-veil {{
  background: linear-gradient(180deg, rgba(239,229,211,.24) 0%, rgba(239,229,211,.58) 56%, var(--f-paper) 100%);
}}
html[data-tone="night"] .fw-hero-veil {{
  background: linear-gradient(180deg, rgba(16,18,21,.22) 0%, rgba(16,18,21,.56) 58%, var(--f-paper) 100%);
}}
.fw-hero-content {{
  position: relative; z-index: 2; max-width: 960px; width: 100%; padding: 34px 20px 26px;
  text-align: center;
}}
.fw-hero-kicker {{
  display: inline-block; font-size: 11.5px; letter-spacing: 0.28em; color: var(--f-red);
  border: 1px solid var(--f-red); background: var(--f-panel); padding: 2px 12px; margin-bottom: 10px;
}}
.fw-hero-title {{
  margin: 0; font-size: clamp(28px, 4.2vw, 42px); font-weight: 600; letter-spacing: 0.3em; text-indent: 0.3em;
  color: var(--f-ink); text-shadow: 0 2px 16px rgba(0,0,0,.08);
}}
.fw-hero-sub {{
  margin: 10px auto 14px; max-width: 660px; font-size: 13.5px; color: var(--f-soft); letter-spacing: 0.08em;
}}
.fw-hero-stats {{
  display: flex; justify-content: center; gap: 10px; flex-wrap: wrap;
}}
.fw-stat-pill {{
  font-size: 11.5px; letter-spacing: 0.08em; padding: 3px 11px;
  background: var(--f-panel); border: 1px solid var(--f-hair); border-radius: 2px; color: var(--f-soft);
}}
.fw-stat-pill b {{ color: var(--f-gold); font-weight: 600; }}

/* ── Main Container ── */
.fw-main {{ max-width: 1320px; margin: 0 auto; padding: 22px 20px 64px; }}
.fw-sec-head {{
  display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  padding-bottom: 10px; margin-bottom: 18px; border-bottom: 1px solid var(--f-hair);
}}
.fw-sec-title {{ margin: 0; font-size: 20px; font-weight: 600; letter-spacing: 0.18em; }}
.fw-sec-note {{ font-size: 12.5px; color: var(--f-mute); }}

/* ── Filter Bar ── */
.fw-filter-bar {{
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 18px;
  padding: 12px 14px; background: var(--f-card); border: 1px solid var(--f-hair); border-radius: 3px;
}}
.fw-select {{
  padding: 5px 10px; border: 1px solid var(--f-hair); background: var(--f-paper); color: var(--f-ink);
  border-radius: 2px; font-size: 12.5px; outline: none;
}}
.fw-chip-btn {{
  appearance: none; cursor: pointer; padding: 4px 11px; border: 1px solid var(--f-hair);
  background: transparent; color: var(--f-soft); font-size: 12px; letter-spacing: 0.08em;
  border-radius: 2px; transition: all .15s;
}}
.fw-chip-btn:hover {{ border-color: var(--f-gold); color: var(--f-ink); }}
.fw-chip-btn.on {{ border-color: var(--f-gold); background: rgba(154,119,60,.16); color: var(--f-ink); font-weight: 600; }}

/* ── Interactive 12-Province Map ── */
.fw-map-grid {{
  display: grid; grid-template-columns: minmax(340px, 1.15fr) minmax(300px, 0.85fr); gap: 20px; margin-bottom: 24px;
}}
.fw-map-frame {{
  position: relative; border: 1px solid var(--f-gold-l); border-radius: 3px; overflow: hidden;
  background: var(--f-paper2); box-shadow: var(--f-shadow); aspect-ratio: 16 / 10;
}}
.fw-map-frame img {{ width: 100%; height: 100%; object-fit: cover; display: block; }}
html[data-tone="night"] .fw-map-frame img {{ filter: brightness(.82) contrast(1.06); }}
.fw-map-svg {{ position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }}
.fw-map-pin {{
  position: absolute; transform: translate(-50%, -50%); appearance: none; cursor: pointer;
  border: none; background: transparent; padding: 3px 6px; color: #1b1712;
  font-family: var(--f-serif); font-size: 13.5px; font-weight: 700; letter-spacing: 0.16em;
  text-shadow: 0 0 8px rgba(248,244,234,.96), 0 0 3px rgba(248,244,234,.98);
  transition: transform .18s ease, color .18s ease;
}}
html[data-tone="night"] .fw-map-pin {{
  color: #f3ead8; text-shadow: 0 1px 8px rgba(0,0,0,.96), 0 0 4px rgba(0,0,0,.95);
}}
.fw-map-pin::after {{
  content: ""; display: block; width: 6px; height: 6px; margin: 2px auto 0; border-radius: 50%;
  background: var(--f-red); box-shadow: 0 0 0 2px rgba(255,250,240,.85); transition: transform .18s;
}}
.fw-map-pin:hover, .fw-map-pin.on {{ transform: translate(-50%, -50%) scale(1.14); color: var(--f-red); }}
.fw-map-pin.on::after {{ transform: scale(1.45); background: var(--f-gold-hi); }}

.fw-prov-card {{
  background: var(--f-card); border: 1px solid var(--f-hair); border-radius: 3px;
  padding: 18px 20px; box-shadow: var(--f-shadow); display: flex; flex-direction: column; gap: 12px;
}}
.fw-prov-poem {{
  padding: 8px 12px; border-left: 2px solid var(--f-gold); font-size: 12.5px;
  color: var(--f-soft); background: rgba(154,119,60,.06); font-style: italic;
}}
.fw-road-list {{ display: flex; flex-wrap: wrap; gap: 6px; }}
.fw-road-btn {{
  appearance: none; cursor: pointer; padding: 4px 10px; border: 1px solid var(--f-hair);
  background: var(--f-paper); color: var(--f-soft); font-size: 11.5px; border-radius: 2px;
  transition: all .15s;
}}
.fw-road-btn:hover {{ border-color: var(--f-gold); color: var(--f-ink); }}

/* ── Factions Cards ── */
.fw-cards-2 {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); gap: 16px; }}
.fw-cards-3 {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 16px; }}
.fw-card {{
  background: var(--f-card); border: 1px solid var(--f-hair); border-radius: 3px;
  padding: 16px 18px; box-shadow: 0 4px 18px rgba(0,0,0,.04);
  display: flex; flex-direction: column; gap: 10px; transition: border-color .18s, transform .18s;
}}
.fw-card:hover {{ border-color: var(--f-gold); }}
.fw-card-head {{ display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }}
.fw-card-title {{ margin: 0; font-size: 16.5px; font-weight: 600; letter-spacing: 0.12em; }}
.fw-badge {{
  display: inline-block; padding: 1px 7px; font-size: 11px; border-radius: 2px;
  border: 1px solid var(--f-hair); color: var(--f-soft); letter-spacing: 0.06em;
}}
.fw-badge.cel {{ border-color: var(--f-cel); color: var(--f-cel); background: var(--f-cel-bg); }}
.fw-badge.red {{ border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg); }}
.fw-badge.gold {{ border-color: var(--f-gold); color: var(--f-gold); background: rgba(154,119,60,.12); }}

/* Diplomacy Badges (5 Tiers) */
.fw-dip-row {{ display: flex; align-items: baseline; gap: 8px; font-size: 12.5px; flex-wrap: wrap; }}
.fw-dip-tag {{
  padding: 1px 6px; font-size: 11px; border-radius: 2px; font-weight: 600; white-space: nowrap;
}}
.fw-dip-ally {{ background: rgba(42,115,96,.13); color: #226654; border: 1px solid rgba(42,115,96,.4); }}
.fw-dip-help {{ background: rgba(176,130,45,.15); color: #8c631c; border: 1px solid rgba(176,130,45,.45); }}
.fw-dip-neutral {{ background: rgba(120,120,115,.12); color: var(--f-soft); border: 1px solid var(--f-line); }}
.fw-dip-hostile {{ background: rgba(206,92,42,.14); color: #b44618; border: 1px solid rgba(206,92,42,.42); }}
.fw-dip-blood {{ background: rgba(169,42,36,.16); color: #9e2a22; border: 1px solid rgba(169,42,36,.5); }}
html[data-tone="night"] .fw-dip-ally {{ color: #7cd4bd; }}
html[data-tone="night"] .fw-dip-help {{ color: #ecc478; }}
html[data-tone="night"] .fw-dip-hostile {{ color: #f19165; }}
html[data-tone="night"] .fw-dip-blood {{ color: #eb736b; }}

.fw-details-toggle {{
  appearance: none; cursor: pointer; align-self: flex-start; padding: 3px 10px;
  border: 1px solid var(--f-hair); background: transparent; color: var(--f-cel);
  font-size: 12px; letter-spacing: 0.08em; border-radius: 2px;
}}
.fw-details-toggle:hover {{ border-color: var(--f-cel); }}
.fw-subblock {{ border-top: 1px dashed var(--f-line); padding-top: 10px; display: flex; flex-direction: column; gap: 8px; font-size: 12.8px; color: var(--f-soft); }}
.fw-subblock h4 {{ margin: 0; font-size: 12.5px; color: var(--f-cel); letter-spacing: 0.12em; }}
.fw-ul {{ margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 4px; }}

/* ── Character Portrait Cards (3A 人物志) ── */
.fw-char-grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(235px, 1fr)); gap: 16px; }}
.fw-char-card {{
  appearance: none; text-align: left; cursor: pointer; padding: 0;
  background: var(--f-card); border: 1px solid var(--f-hair); border-radius: 3px;
  overflow: hidden; display: flex; flex-direction: column; transition: transform .2s, border-color .2s, box-shadow .2s;
}}
.fw-char-card:hover {{ transform: translateY(-3px); border-color: var(--f-gold); box-shadow: var(--f-shadow); }}
.fw-char-art {{
  position: relative; width: 100%; aspect-ratio: 832 / 1100; background: var(--f-paper2);
  overflow: hidden; display: flex; align-items: center; justify-content: center;
}}
.fw-char-art img {{
  width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .35s ease;
}}
.fw-char-card:hover .fw-char-art img {{ transform: scale(1.03); }}
.fw-char-cg-cnt {{
  position: absolute; top: 8px; right: 8px; padding: 1px 7px; font-size: 10.5px;
  background: rgba(15, 16, 18, 0.72); color: #f3e6cc; border: 1px solid rgba(214,182,118,.45); border-radius: 2px;
}}
.fw-char-body {{ padding: 12px 13px; display: flex; flex-direction: column; gap: 5px; flex: 1; }}
.fw-char-name {{ font-size: 16px; font-weight: 600; letter-spacing: 0.14em; color: var(--f-ink); }}
.fw-char-meta {{ font-size: 11.5px; color: var(--f-gold); letter-spacing: 0.06em; }}
.fw-char-id {{
  font-size: 12px; color: var(--f-soft); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}}

/* Song Seal Monogram (for characters without CG or offline fallback) */
.djh-seal-stamp {{
  flex-shrink: 0; width: 72px; height: 72px; border-radius: 3px;
  border: 1.8px solid rgba(186,62,56,.75);
  background: linear-gradient(145deg, rgba(169,50,44,.12), rgba(184,148,79,.07));
  color: var(--f-red); display: inline-flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 2px;
  box-shadow: inset 0 0 0 2.5px rgba(169,50,44,.16);
  font-family: var(--f-serif); user-select: none; line-height: 1.05;
}}
.djh-seal-stamp b {{ font-size: 22px; font-weight: 700; letter-spacing: 0.04em; }}
.djh-seal-stamp span {{ font-size: 10px; opacity: 0.84; letter-spacing: 0.14em; }}
.djh-seal-stamp.is-grid {{
  display: inline-grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr);
  place-items: center; padding: 5px;
}}
.djh-seal-stamp.is-grid b {{ font-size: 20px; line-height: 1; }}
.djh-seal-stamp.is-grid i {{ font-style: normal; font-size: 15px; font-weight: 600; opacity: 0.74; }}

/* ── Split Character Modal (3A 人物志鉴赏窗) ── */
.djh-cg-back {{
  position: fixed; inset: 0; z-index: 100;
  background: var(--f-modal-bg); backdrop-filter: blur(8px);
  display: none; align-items: center; justify-content: center; padding: 16px;
}}
.djh-cg-back.open {{ display: flex; }}
.djh-cg-modal {{
  position: relative; width: min(940px, 100%); max-height: 92vh;
  background: var(--f-npc-stage); color: var(--f-ink);
  border: 1px solid var(--f-gold-l); border-radius: 4px;
  box-shadow: 0 30px 80px rgba(0,0,0,.48), inset 0 0 0 1px var(--f-hair);
  display: grid; grid-template-columns: minmax(280px, 420px) minmax(0, 1fr);
  overflow: hidden;
}}
.djh-cg-modal.no-art {{ grid-template-columns: minmax(220px, 280px) minmax(0, 1fr); }}
.djh-cg-modal.pure {{ width: auto; max-width: min(540px, 96vw); grid-template-columns: minmax(0, 1fr); }}
.djh-cg-modal.pure .djh-cg-side {{ display: none; }}
.djh-cg-art {{
  position: relative; background: transparent; aspect-ratio: 832 / 1216; max-height: 88vh; width: 100%;
  display: flex; align-items: center; justify-content: center; overflow: hidden;
}}
.djh-cg-art.can-cycle {{ cursor: pointer; }}
.djh-cg-art img.djh-cg-main-img {{
  width: 100%; height: 100%; object-fit: cover; display: block;
}}
.djh-cg-modal:not(.pure) .djh-cg-art img.djh-cg-main-img {{
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 76%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 5%, #000 88%, transparent 100%);
  -webkit-mask-composite: source-in;
  mask-image: linear-gradient(90deg, transparent 0%, #000 7%, #000 76%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 5%, #000 88%, transparent 100%);
  mask-composite: intersect;
}}
.djh-cg-art-tools {{ position: absolute; top: 10px; right: 12px; display: flex; gap: 6px; z-index: 4; }}
.djh-cg-art-hint {{
  position: absolute; left: 50%; bottom: 12px; transform: translateX(-50%); z-index: 4;
  padding: 3px 12px; border-radius: 2px; background: var(--f-panel); border: 1px solid var(--f-gold-l);
  color: var(--f-soft); font-size: 11px; letter-spacing: 0.1em; white-space: nowrap;
}}
.djh-cg-pill {{
  appearance: none; cursor: pointer; padding: 4px 10px; border-radius: 2px;
  border: 1px solid var(--f-gold-l); background: var(--f-panel); color: var(--f-ink);
  font-size: 11.5px; letter-spacing: 0.08em; backdrop-filter: blur(6px);
}}
.djh-cg-pill:hover {{ border-color: var(--f-gold); color: var(--f-cel); }}
.djh-cg-side {{
  padding: 24px 26px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px; min-width: 0;
}}
.djh-npc-ed-name {{ margin: 0; font-size: 30px; font-weight: 500; letter-spacing: 0.22em; line-height: 1.2; }}
.djh-npc-ed-sub {{ padding-left: 12px; border-left: 2px solid var(--f-gold); display: flex; flex-direction: column; gap: 3px; }}
.djh-npc-tl {{ position: relative; padding-left: 18px; display: flex; flex-direction: column; gap: 12px; }}
.djh-npc-tl::before {{ content: ""; position: absolute; left: 4px; top: 8px; bottom: 8px; width: 1px; background: var(--f-hair); }}
.djh-tl-node {{ position: relative; }}
.djh-tl-node::before {{ content: ""; position: absolute; left: -17px; top: 7px; width: 5px; height: 5px; border-radius: 50%; background: var(--f-gold); }}
.djh-tl-k {{ font-size: 12px; letter-spacing: 0.16em; color: var(--f-cel); font-weight: 600; margin-bottom: 3px; }}
.djh-tl-v {{ font-size: 13px; line-height: 1.75; color: var(--f-soft); }}
.fw-skill-chips {{ display: flex; flex-wrap: wrap; gap: 6px; }}
.fw-cast-chip {{
  appearance: none; cursor: pointer; padding: 2px 9px; border: 1px solid var(--f-gold-l);
  background: rgba(154,119,60,.08); color: var(--f-ink); font-size: 12px; border-radius: 2px;
  transition: all .15s;
}}
.fw-cast-chip:hover {{ border-color: var(--f-red); color: var(--f-red); }}

/* ── Storylines & Almanac & Overview ── */
.fw-rumor-quote {{
  padding: 10px 13px; border-left: 2px solid var(--f-red); background: var(--f-red-bg);
  font-size: 13px; color: var(--f-ink); line-height: 1.75; white-space: pre-line;
}}
.fw-subtabs {{ display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 18px; }}
.fw-overview-layout {{ display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 20px; align-items: start; }}
.fw-ov-nav {{
  position: sticky; top: 76px; background: var(--f-card); border: 1px solid var(--f-hair);
  border-radius: 3px; padding: 8px; display: flex; flex-direction: column; gap: 3px;
}}
.fw-ov-btn {{
  appearance: none; text-align: left; cursor: pointer; padding: 7px 10px; border: 1px solid transparent;
  background: transparent; color: var(--f-soft); font-size: 12.5px; border-radius: 2px;
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
}}
.fw-ov-btn:hover {{ color: var(--f-ink); background: rgba(154,119,60,.08); }}
.fw-ov-btn.on {{ border-color: var(--f-gold); background: rgba(154,119,60,.14); color: var(--f-ink); font-weight: 600; }}
.fw-ov-body {{
  background: var(--f-card); border: 1px solid var(--f-hair); border-radius: 3px; padding: 22px 24px;
  box-shadow: var(--f-shadow); display: flex; flex-direction: column; gap: 18px;
}}
.fw-ov-sec h3 {{
  margin: 0 0 8px; font-size: 15.5px; letter-spacing: 0.14em; color: var(--f-cel);
  padding-bottom: 5px; border-bottom: 1px solid var(--f-line);
}}

.fw-empty {{
  text-align: center; padding: 48px 16px; color: var(--f-mute); border: 1px dashed var(--f-hair); border-radius: 3px;
}}
.fw-footer {{
  border-top: 1px solid var(--f-hair); padding: 22px 20px; text-align: center;
  font-size: 12px; color: var(--f-mute); letter-spacing: 0.1em;
}}

@media (max-width: 860px) {{
  .fw-map-grid {{ grid-template-columns: 1fr; }}
  .fw-overview-layout {{ grid-template-columns: 1fr; }}
  .fw-ov-nav {{ position: static; flex-direction: row; flex-wrap: wrap; }}
  .fw-cards-2, .fw-cards-3 {{ grid-template-columns: 1fr; }}
  .djh-cg-modal {{ grid-template-columns: 1fr; max-height: 94vh; overflow-y: auto; }}
  .djh-cg-art {{ max-height: 52vh; }}
}}
</style>
</head>
<body>

<header class="fw-topbar">
  <div class="fw-top-inner">
    <div class="fw-brand" id="fwBrandHome" title="返回山河势力">
      <div class="fw-seal-box">流年<br>风物</div>
      <div>
        <div class="fw-title-main">流年风物志</div>
        <div class="fw-title-sub">元狩二年 · 十二州江湖公开风物与人物志</div>
      </div>
    </div>

    <nav class="fw-nav" id="fwNav">
      <button type="button" class="fw-nav-btn on" data-tab="provinces">山河势力</button>
      <button type="button" class="fw-nav-btn" data-tab="characters">江湖人物</button>
      <button type="button" class="fw-nav-btn" data-tab="storylines">江湖风声</button>
      <button type="button" class="fw-nav-btn" data-tab="almanac">榜谱岁时</button>
      <button type="button" class="fw-nav-btn" data-tab="overview">江湖通识</button>
    </nav>

    <div class="fw-tools">
      <div class="fw-search-wrap">
        <input type="text" id="fwSearch" class="fw-search" placeholder="搜人物、门派、风声、通识…">
        <button type="button" id="fwSearchClear" class="fw-search-clear" title="清空搜索" style="display:none;">×</button>
      </div>
      <div class="fw-tones" id="fwTones" aria-label="切换画卷主题">
        <button type="button" class="fw-tone-btn on" data-tone="paper">素宣</button>
        <button type="button" class="fw-tone-btn" data-tone="warm">暖笺</button>
        <button type="button" class="fw-tone-btn" data-tone="night">玄墨</button>
      </div>
    </div>
  </div>
</header>

<section class="fw-hero">
  <img class="fw-hero-bg light" src="{masthead_light}" alt="大景山水画卷">
  <img class="fw-hero-bg dark" src="{masthead_dark}" alt="大景玄墨画卷">
  <div class="fw-hero-veil"></div>
  <div class="fw-hero-content">
    <div class="fw-hero-kicker">元狩二年 · 十二州江湖公开风物与人物志</div>
    <h1 class="fw-hero-title">流年风物志</h1>
    <p class="fw-hero-sub">十二州山河路网、公开宗门势力、江湖百态群像、茶楼风声闲闻与世情通识，恪守无剧透铁律，绝不提前泄破半点幕后玄机。</p>
    <div class="fw-hero-stats" id="fwHeroStats"></div>
  </div>
</section>

<main class="fw-main" id="fwMain"></main>

<footer class="fw-footer">
  流年风物志 · 仅供《刀剑遣流年》行者查览十二州公开风物、名录与茶楼传闻 · 幕后真章请入局亲探
</footer>

<div class="djh-cg-back" id="fwModalBack" aria-hidden="true">
  <div class="djh-cg-modal" id="fwModalBox"></div>
</div>

<script>
(() => {{
  'use strict';
  const DATA = {data_json};
  const MAP_IMG = "{map_img}";

  const DIP_CLASS = {{
    '同气连枝': 'fw-dip-ally',
    '守望相助': 'fw-dip-help',
    '井水不犯': 'fw-dip-neutral',
    '势同水火': 'fw-dip-hostile',
    '血海深仇': 'fw-dip-blood'
  }};

  const state = {{
    tab: 'provinces',
    tone: 'paper',
    q: '',
    activeProv: '全部',
    factionExpanded: new Set(),
    charProv: '全部',
    charFaction: '全部',
    charGender: '全部',
    charRealm: '全部',
    charOnlyPortrait: false,
    storyProv: '全部',
    storyTag: '全部',
    almanacSub: 'rankings',
    overviewId: DATA.overview[0] ? DATA.overview[0].id : '',
    modalChar: null,
    modalPure: false,
    variantIdx: new Map()
  }};

  try {{
    const savedTone = localStorage.getItem('dj_codex_tone');
    if (savedTone && ['paper', 'warm', 'night'].includes(savedTone)) state.tone = savedTone;
  }} catch (_) {{}}

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  function setTone(tone) {{
    state.tone = tone;
    document.documentElement.setAttribute('data-tone', tone);
    document.querySelectorAll('#fwTones .fw-tone-btn').forEach(btn => {{
      btn.classList.toggle('on', btn.dataset.tone === tone);
    }});
    try {{ localStorage.setItem('dj_codex_tone', tone); }} catch (_) {{}}
  }}

  function makeSealHtml(name) {{
    const clean = String(name || '侠').trim().replace(/[（(].*?[)）]/g, '').replace(/[·•・\\s]+/g, '');
    const chars = Array.from(clean || '侠');
    if (chars.length >= 3) {{
      const [c0, c1, c2] = chars.slice(0, 3);
      return `<span class="djh-seal-stamp is-grid" title="${{esc(name)}}"><b>${{esc(c0)}}</b><b>${{esc(c1)}}</b><b>${{esc(c2)}}</b><i>印</i></span>`;
    }}
    return `<span class="djh-seal-stamp" title="${{esc(name)}}"><b>${{esc(chars.join(''))}}</b><span>风物印</span></span>`;
  }}

  function buildPortraitUrls(file) {{
    const cfg = DATA.portraitCfg || {{}};
    const r2 = String(cfg.r2BaseUrl || '').trim().replace(/\\/+$/, '');
    const owner = encodeURIComponent(cfg.githubOwner || 'Qiio7');
    const repo = encodeURIComponent(cfg.githubRepo || 'Blades-of-Fleeting-Time');
    const branch = encodeURIComponent(cfg.branch || 'main');
    const bp = encodeURIComponent(cfg.basePath || 'portraits');
    const safeFile = String(file || '').replace(/^\\/+/, '').split('/').map(seg => encodeURIComponent(seg)).join('/');
    const localUrl = `portraits/${{safeFile}}`;
    const r2Urls = [];
    if (r2) {{
      r2Urls.push(bp && !r2.endsWith('/' + bp) ? `${{r2}}/${{bp}}/${{safeFile}}` : `${{r2}}/${{safeFile}}`);
    }}
    const mirrors = (cfg.mirrors || [
      'https://fastly.jsdelivr.net/gh/{{owner}}/{{repo}}@{{branch}}/{{basePath}}/{{file}}',
      'https://testingcf.jsdelivr.net/gh/{{owner}}/{{repo}}@{{branch}}/{{basePath}}/{{file}}',
      'https://cdn.jsdelivr.net/gh/{{owner}}/{{repo}}@{{branch}}/{{basePath}}/{{file}}',
      'https://raw.githubusercontent.com/{{owner}}/{{repo}}/{{branch}}/{{basePath}}/{{file}}'
    ]).map(tpl => tpl
      .replace(/\\{{owner\\}}/g, owner)
      .replace(/\\{{repo\\}}/g, repo)
      .replace(/\\{{branch\\}}/g, branch)
      .replace(/\\{{basePath\\}}/g, bp)
      .replace(/\\{{file\\}}/g, safeFile)
    );
    return [localUrl, ...r2Urls, ...mirrors];
  }}

  function getCharPortraitSpec(ch, slot) {{
    if (!ch || !ch.portraits || !Array.isArray(ch.portraits.files) || !ch.portraits.files.length) return null;
    const files = ch.portraits.files;
    const slots = (ch.portraits.slots && typeof ch.portraits.slots === 'object') ? ch.portraits.slots : null;
    let idx = 0;
    if (slot === 'scene') {{
      idx = (slots && Number.isInteger(slots.scene) && slots.scene >= 0 && slots.scene < files.length) ? slots.scene : (files.length - 1);
    }} else if (slot === 'closeup') {{
      idx = (slots && Number.isInteger(slots.closeup) && slots.closeup >= 0 && slots.closeup < files.length) ? slots.closeup : Math.min(3, files.length - 1);
    }} else {{
      const saved = state.variantIdx.get(ch.name);
      if (Number.isInteger(saved) && saved >= 0 && saved < files.length) {{
        idx = saved;
      }} else {{
        idx = (slots && Number.isInteger(slots.card) && slots.card >= 0 && slots.card < files.length) ? slots.card : 0;
      }}
    }}
    const focusY = Number.isFinite(Number(ch.portraits.focusY)) ? Number(ch.portraits.focusY) : 20;
    return {{
      urls: buildPortraitUrls(files[idx]),
      idx,
      total: files.length,
      focusY,
      caption: ch.portraits.caption || ''
    }};
  }}

  function portraitImgTag(spec, name, extraClass) {{
    const urlsJson = esc(JSON.stringify(spec.urls));
    return `<img class="${{esc(extraClass || '')}}" src="${{esc(spec.urls[0])}}" data-cg-urls="${{urlsJson}}" data-cg-idx="0" data-cg-name="${{esc(name)}}" alt="${{esc(name)}}" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="object-position:50% ${{spec.focusY}}%;">`;
  }}

  function bindPortraitFallbacks(scope) {{
    if (!scope) return;
    scope.querySelectorAll('img[data-cg-urls]').forEach(img => {{
      if (img.dataset.bound === '1') return;
      img.dataset.bound = '1';
      img.addEventListener('error', () => {{
        let urls = [];
        try {{ urls = JSON.parse(img.dataset.cgUrls || '[]'); }} catch (_) {{}}
        const nextIdx = (Number(img.dataset.cgIdx) || 0) + 1;
        if (nextIdx < urls.length) {{
          img.dataset.cgIdx = String(nextIdx);
          img.src = urls[nextIdx];
        }} else {{
          const wrap = img.parentElement;
          if (wrap) wrap.innerHTML = makeSealHtml(img.dataset.cgName || '侠');
        }}
      }});
    }});
  }}

  const charByName = new Map(DATA.characters.map(c => [c.name, c]));

  function openCharModal(name) {{
    const ch = charByName.get(name);
    if (!ch) return;
    state.modalChar = name;
    state.modalPure = false;
    renderModal();
  }}

  function closeModal() {{
    state.modalChar = null;
    const back = document.getElementById('fwModalBack');
    back.classList.remove('open');
    back.setAttribute('aria-hidden', 'true');
  }}

  function renderModal() {{
    const back = document.getElementById('fwModalBack');
    const box = document.getElementById('fwModalBox');
    const ch = charByName.get(state.modalChar);
    if (!ch) {{ closeModal(); return; }}
    const spec = getCharPortraitSpec(ch);
    box.className = 'djh-cg-modal' + (!spec ? ' no-art' : '') + (state.modalPure && spec ? ' pure' : '');

    let leftHtml = '';
    if (spec) {{
      leftHtml = `
        <div class="djh-cg-art ${{spec.total > 1 ? 'can-cycle' : ''}}" id="fwModalArt">
          ${{portraitImgTag(spec, ch.name, 'djh-cg-main-img')}}
          <div class="djh-cg-art-tools">
            ${{spec.total > 1 ? `<button type="button" class="djh-cg-pill" id="fwModalNext">换装 ${{spec.idx + 1}}/${{spec.total}}</button>` : ''}}
            <button type="button" class="djh-cg-pill" id="fwModalPure">${{state.modalPure ? '显录档案' : '纯图赏鉴'}}</button>
            ${{state.modalPure ? `<button type="button" class="djh-cg-pill" id="fwModalClosePure">关闭</button>` : ''}}
          </div>
          ${{spec.total > 1 ? `<div class="djh-cg-art-hint">轻触画卷可切换多幅丹青</div>` : ''}}
        </div>`;
    }} else {{
      leftHtml = `
        <div class="djh-cg-art" style="background:radial-gradient(circle at 50% 48%, var(--f-red-bg), transparent 72%);">
          ${{makeSealHtml(ch.name)}}
        </div>`;
    }}

    const skillsHtml = ch.public_skills && ch.public_skills.length
      ? `<div class="fw-skill-chips">${{ch.public_skills.map(s => `<span class="fw-badge">${{esc(s)}}</span>`).join('')}}</div>`
      : '<span class="fw-tl-v">未载公开武学</span>';

    const rightHtml = `
      <div class="djh-cg-side">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
          <div>
            <h2 class="djh-npc-ed-name">${{esc(ch.name)}}</h2>
            <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">
              <span class="fw-badge red">${{esc(ch.province)}}</span>
              <span class="fw-badge cel">${{esc(ch.faction)}}</span>
              <span class="fw-badge gold">${{esc(ch.realm)}}</span>
            </div>
          </div>
          <button type="button" class="djh-cg-pill" id="fwModalClose">合卷 ×</button>
        </div>
        <div class="djh-npc-ed-sub">
          <div style="font-size:13px;color:var(--f-ink);">${{esc(ch.gender || '未知')}} · ${{esc(ch.age ? ch.age + '岁' : '年岁不详')}}</div>
          <div style="font-size:13px;color:var(--f-soft);">${{esc(ch.identity || '江湖中人')}}</div>
        </div>
        <div class="djh-npc-tl">
          <div class="djh-tl-node">
            <div class="djh-tl-k">容貌仪态</div>
            <div class="djh-tl-v">${{esc(ch.appearance || '暂无详细绘录。')}}</div>
          </div>
          ${{ch.past ? `<div class="djh-tl-node">
            <div class="djh-tl-k">出身与往事</div>
            <div class="djh-tl-v">${{esc(ch.past)}}</div>
          </div>` : ''}}
          <div class="djh-tl-node">
            <div class="djh-tl-k">公开武学</div>
            ${{skillsHtml}}
          </div>
          <div class="djh-tl-node">
            <div class="djh-tl-k">随身兵刃</div>
            <div class="djh-tl-v">${{esc(ch.public_weapon || '无')}}</div>
          </div>
        </div>
      </div>`;

    box.innerHTML = leftHtml + rightHtml;
    back.classList.add('open');
    back.setAttribute('aria-hidden', 'false');
    bindPortraitFallbacks(box);

    const closeBtn = document.getElementById('fwModalClose');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    const closePure = document.getElementById('fwModalClosePure');
    if (closePure) closePure.addEventListener('click', (e) => {{ e.stopPropagation(); closeModal(); }});
    const pureBtn = document.getElementById('fwModalPure');
    if (pureBtn) pureBtn.addEventListener('click', (e) => {{ e.stopPropagation(); state.modalPure = !state.modalPure; renderModal(); }});

    const cycle = () => {{
      if (!spec || spec.total <= 1) return;
      state.variantIdx.set(ch.name, (spec.idx + 1) % spec.total);
      renderModal();
    }};
    const nextBtn = document.getElementById('fwModalNext');
    if (nextBtn) nextBtn.addEventListener('click', (e) => {{ e.stopPropagation(); cycle(); }});
    const artEl = document.getElementById('fwModalArt');
    if (artEl && spec && spec.total > 1) artEl.addEventListener('click', cycle);
  }}

  function matchesQuery(obj, q) {{
    if (!q) return true;
    const ql = q.toLowerCase();
    return JSON.stringify(obj).toLowerCase().includes(ql);
  }}

  function computeTabHits() {{
    const q = state.q.trim();
    if (!q) return null;
    const provHits = DATA.provinces.filter(p => matchesQuery(p, q)).length + DATA.factions.filter(f => matchesQuery(f, q)).length;
    const charHits = DATA.characters.filter(c => matchesQuery(c, q)).length;
    const storyHits = DATA.storylines.filter(s => matchesQuery(s, q)).length;
    const almHits = DATA.rankings.filter(r => matchesQuery(r, q)).length
      + DATA.livelihoods.filter(l => matchesQuery(l, q)).length
      + DATA.festivals.filter(f => matchesQuery(f, q)).length
      + DATA.secret_realms.filter(sr => matchesQuery(sr, q)).length;
    const ovHits = DATA.overview.filter(o => matchesQuery(o, q)).length;
    return {{ provinces: provHits, characters: charHits, storylines: storyHits, almanac: almHits, overview: ovHits }};
  }}

  function updateNavBadges() {{
    const hits = computeTabHits();
    document.querySelectorAll('#fwNav .fw-nav-btn').forEach(btn => {{
      const tab = btn.dataset.tab;
      btn.classList.toggle('on', tab === state.tab);
      const old = btn.querySelector('.fw-tab-hit');
      if (old) old.remove();
      if (hits && hits[tab] > 0) {{
        const span = document.createElement('span');
        span.className = 'fw-tab-hit';
        span.textContent = hits[tab];
        btn.appendChild(span);
      }}
    }});
  }}

  function renderProvincesTab() {{
    const q = state.q.trim();
    const provMap = new Map(DATA.provinces.map(p => [p.name, p]));
    const activeProvObj = state.activeProv !== '全部' ? provMap.get(state.activeProv) : provMap.get('汴京');

    const pinsHtml = DATA.provinces.map(p =>
      `<button type="button" class="fw-map-pin ${{state.activeProv === p.name ? 'on' : ''}}" data-prov="${{esc(p.name)}}" style="left:${{p.x}}%;top:${{p.y}}%;">${{esc(p.name)}}</button>`
    ).join('');

    const pInfo = activeProvObj;
    const provCardHtml = pInfo ? `
      <div class="fw-prov-card">
        <div class="fw-card-head">
          <div>
            <h3 class="fw-card-title">${{esc(pInfo.name)}} · ${{esc(pInfo.capital)}}</h3>
            <span class="fw-badge gold">${{esc(pInfo.macro)}}</span>
          </div>
          ${{state.activeProv !== '全部' ? `<button type="button" class="fw-chip-btn" id="fwResetProv">查看全十二州</button>` : `<span class="fw-badge">点击舆图州名筛选</span>`}}
        </div>
        <div class="fw-prov-poem">${{esc(pInfo.poem)}}</div>
        <div style="font-size:13px;color:var(--f-soft);">${{esc(pInfo.overview)}}</div>
        <div style="font-size:12.5px;color:var(--f-soft);"><b>重镇：</b>${{esc(pInfo.towns)}}</div>
        <div style="font-size:12.5px;color:var(--f-soft);"><b>地理：</b>${{esc(pInfo.geography)}}</div>
        ${{pInfo.landmarks.length ? `<div style="font-size:12.5px;color:var(--f-soft);"><b>要地：</b>${{pInfo.landmarks.map(esc).join(' ／ ')}}</div>` : ''}}
        <div style="font-size:12.5px;color:var(--f-soft);"><b>风物：</b>${{esc(pInfo.flavors)}}</div>
        <div style="font-size:12.5px;color:var(--f-soft);"><b>江湖：</b>${{esc(pInfo.jianghu)}}</div>
        <div>
          <div style="font-size:12px;color:var(--f-cel);font-weight:600;margin-bottom:5px;">官道驿程</div>
          <div class="fw-road-list">
            ${{pInfo.neighbors.map(nb => `<button type="button" class="fw-road-btn" data-jump-prov="${{esc(nb.to)}}">→ ${{esc(nb.to)}}（步 ${{nb.days_foot}} 日 / 马 ${{nb.days_horse}} 日 · ${{esc(nb.route)}}）</button>`).join('')}}
          </div>
        </div>
      </div>` : '';

    const filteredFactions = DATA.factions.filter(f => {{
      if (state.activeProv !== '全部' && f.province !== state.activeProv) return false;
      return matchesQuery(f, q);
    }});

    const factionsHtml = filteredFactions.length ? filteredFactions.map(f => {{
      const isOpen = state.factionExpanded.has(f.name) || Boolean(q);
      const dips = f.diplomacy.map(d => {{
        const cls = DIP_CLASS[d.tier] || 'fw-dip-neutral';
        return `<div class="fw-dip-row"><span class="fw-dip-tag ${{cls}}">[${{esc(d.tier)}}]</span><span><b>${{esc(d.target)}}</b>${{d.note ? ' · ' + esc(d.note) : ''}}</span></div>`;
      }}).join('');

      const leadersChips = f.leaders.map(ld => {{
        const nm = ld.split(/[:：]/)[0].trim();
        if (charByName.has(nm)) {{
          return `<button type="button" class="fw-cast-chip" data-open-char="${{esc(nm)}}">${{esc(ld)}}</button>`;
        }}
        return `<span class="fw-badge">${{esc(ld)}}</span>`;
      }}).join('');

      return `
        <article class="fw-card">
          <div class="fw-card-head">
            <h3 class="fw-card-title">${{esc(f.name)}}</h3>
            <span class="fw-badge red">${{esc(f.province)}}</span>
          </div>
          <div style="font-size:12.5px;color:var(--f-cel);"><b>驻地：</b>${{esc(f.base)}}</div>
          <div style="font-size:13px;color:var(--f-soft);">${{esc(f.stance)}}</div>
          ${{dips ? `<div style="display:flex;flex-direction:column;gap:4px;margin-top:2px;">${{dips}}</div>` : ''}}
          <button type="button" class="fw-details-toggle" data-toggle-fac="${{esc(f.name)}}">${{isOpen ? '收起详情 ▲' : '展开风物、阶梯与武学 ▼'}}</button>
          ${{isOpen ? `
            <div class="fw-subblock">
              ${{f.scenery.length ? `<div><h4>驻地风物</h4><ul class="fw-ul">${{f.scenery.map(x => `<li>${{esc(x)}}</li>`).join('')}}</ul></div>` : ''}}
              ${{f.ranks.length ? `<div><h4>门内架构与晋升阶梯</h4><ul class="fw-ul">${{f.ranks.map(x => `<li>${{esc(x)}}</li>`).join('')}}</ul></div>` : ''}}
              ${{f.arts.length ? `<div><h4>核心功法传承</h4><ul class="fw-ul">${{f.arts.map(a => `<li><b>${{esc(a.name)}}</b>（${{esc(a.cat)}}）${{a.desc ? '：' + esc(a.desc) : ''}}</li>`).join('')}}</ul></div>` : ''}}
              ${{leadersChips ? `<div><h4>公开核心人物</h4><div class="fw-skill-chips" style="margin-top:4px;">${{leadersChips}}</div></div>` : ''}}
            </div>
          ` : ''}}
        </article>`;
    }}).join('') : `<div class="fw-empty">当前筛选条件下暂无符合的势力条目。</div>`;

    return `
      <div class="fw-sec-head">
        <h2 class="fw-sec-title">十二州舆图与公开势力</h2>
        <span class="fw-sec-note">点击舆图州名可切换九州路网，并联动筛选本州势力</span>
      </div>
      <div class="fw-map-grid">
        <div class="fw-map-frame">
          <img src="${{MAP_IMG}}" alt="大景十二州水墨舆图">
          ${{pinsHtml}}
        </div>
        ${{provCardHtml}}
      </div>
      <div class="fw-filter-bar">
        <span style="font-size:12.5px;color:var(--f-mute);">当前展示：</span>
        <button type="button" class="fw-chip-btn ${{state.activeProv === '全部' ? 'on' : ''}}" data-prov-chip="全部">全部十二州 (${{DATA.factions.length}})</button>
        ${{DATA.provinces.map(p => `<button type="button" class="fw-chip-btn ${{state.activeProv === p.name ? 'on' : ''}}" data-prov-chip="${{esc(p.name)}}">${{esc(p.name)}}</button>`).join('')}}
      </div>
      <div class="fw-cards-2">${{factionsHtml}}</div>
    `;
  }}

  function renderCharactersTab() {{
    const q = state.q.trim();
    const factions = Array.from(new Set(DATA.characters.map(c => c.faction))).sort();
    const list = DATA.characters.filter(c => {{
      if (state.charProv !== '全部' && c.province !== state.charProv) return false;
      if (state.charFaction !== '全部' && c.faction !== state.charFaction) return false;
      if (state.charGender !== '全部' && c.gender !== state.charGender) return false;
      if (state.charRealm !== '全部' && c.realm_group !== state.charRealm) return false;
      if (state.charOnlyPortrait && !c.has_portrait) return false;
      return matchesQuery(c, q);
    }});

    const cardsHtml = list.length ? list.map(ch => {{
      const spec = getCharPortraitSpec(ch, 'scene');
      const artHtml = spec
        ? `${{portraitImgTag(spec, ch.name, '')}}${{spec.total > 1 ? `<span class="fw-char-cg-cnt">${{spec.total}}幅丹青</span>` : ''}}`
        : makeSealHtml(ch.name);
      return `
        <button type="button" class="fw-char-card" data-open-char="${{esc(ch.name)}}">
          <div class="fw-char-art">${{artHtml}}</div>
          <div class="fw-char-body">
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:6px;">
              <span class="fw-char-name">${{esc(ch.name)}}</span>
              <span class="fw-badge red">${{esc(ch.province)}}</span>
            </div>
            <div class="fw-char-meta">${{esc(ch.faction)}} · ${{esc(ch.realm)}}</div>
            <div class="fw-char-id">${{esc(ch.identity || '江湖中人')}}</div>
          </div>
        </button>`;
    }}).join('') : `<div class="fw-empty">未找到符合条件的江湖人物。</div>`;

    return `
      <div class="fw-sec-head">
        <h2 class="fw-sec-title">大景人物志</h2>
        <span class="fw-sec-note">共收录 ${{list.length}} / ${{DATA.characters.length}} 位公开人物（含 ${{DATA.stats.portraits}} 位已绘丹青立绘）</span>
      </div>
      <div class="fw-filter-bar">
        <select id="fwCharProv" class="fw-select" aria-label="按州筛选">
          <option value="全部">全部十二州</option>
          ${{DATA.provinces.map(p => `<option value="${{esc(p.name)}}" ${{state.charProv === p.name ? 'selected' : ''}}>${{esc(p.name)}}</option>`).join('')}}
        </select>
        <select id="fwCharFac" class="fw-select" aria-label="按势力筛选">
          <option value="全部">全部势力</option>
          ${{factions.map(f => `<option value="${{esc(f)}}" ${{state.charFaction === f ? 'selected' : ''}}>${{esc(f)}}</option>`).join('')}}
        </select>
        <select id="fwCharGen" class="fw-select" aria-label="按性别筛选">
          <option value="全部">男女不限</option>
          <option value="男" ${{state.charGender === '男' ? 'selected' : ''}}>男</option>
          <option value="女" ${{state.charGender === '女' ? 'selected' : ''}}>女</option>
        </select>
        <select id="fwCharRealm" class="fw-select" aria-label="按境界筛选">
          <option value="全部">全部境界</option>
          ${{['未开脉至三生', '四生至六生', '七生至八生', '玄门以上'].map(r => `<option value="${{r}}" ${{state.charRealm === r ? 'selected' : ''}}>${{r}}</option>`).join('')}}
        </select>
        <button type="button" class="fw-chip-btn ${{state.charOnlyPortrait ? 'on' : ''}}" id="fwOnlyPortrait">仅看有立绘 (${{DATA.stats.portraits}})</button>
        <button type="button" class="fw-chip-btn" id="fwResetCharFilter">重置筛选</button>
      </div>
      <div class="fw-char-grid">${{cardsHtml}}</div>
    `;
  }}

  function renderStorylinesTab() {{
    const q = state.q.trim();
    const tags = ['全部', '朝堂暗流', '江湖奇案', '市井趣事', '志怪悬疑', '边塞烽烟'];
    const list = DATA.storylines.filter(s => {{
      if (state.storyProv !== '全部' && s.province !== state.storyProv) return false;
      if (state.storyTag !== '全部' && s.tag !== state.storyTag) return false;
      return matchesQuery(s, q);
    }});

    const cardsHtml = list.length ? list.map(st => {{
      const tagClass = st.tag === '朝堂暗流' ? 'red' : (st.tag === '志怪悬疑' ? 'cel' : (st.tag === '边塞烽烟' ? 'gold' : ''));
      const castHtml = st.public_cast.length ? `
        <div class="fw-skill-chips">
          <span style="font-size:11.5px;color:var(--f-mute);align-self:center;">传闻牵涉：</span>
          ${{st.public_cast.map(nm => `<button type="button" class="fw-cast-chip" data-open-char="${{esc(nm)}}">${{esc(nm)}}</button>`).join('')}}
        </div>` : '';
      return `
        <article class="fw-card">
          <div class="fw-card-head">
            <h3 class="fw-card-title">《${{esc(st.title)}}》</h3>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <span class="fw-badge red">${{esc(st.province)}}</span>
              <span class="fw-badge ${{tagClass}}">${{esc(st.tag)}}</span>
            </div>
          </div>
          <div style="font-size:12px;color:var(--f-soft);"><b>涉事地界：</b>${{esc(st.location)}}</div>
          <div style="font-size:12px;color:var(--f-gold);"><b>传闻门槛：</b>${{esc(st.threshold)}}</div>
          <div class="fw-rumor-quote">${{esc(st.rumor)}}</div>
          ${{castHtml}}
        </article>`;
    }}).join('') : `<div class="fw-empty">未找到符合条件的江湖风声。</div>`;

    return `
      <div class="fw-sec-head">
        <h2 class="fw-sec-title">十二州茶楼风声</h2>
        <span class="fw-sec-note">仅录市井茶楼公开闲闻与涉事人名，恪守无剧透原则，不涉幕后隐秘（共 ${{list.length}} / ${{DATA.storylines.length}} 卷）</span>
      </div>
      <div class="fw-filter-bar">
        <select id="fwStoryProv" class="fw-select" aria-label="按州筛选风声">
          <option value="全部">全部十二州</option>
          ${{DATA.provinces.map(p => `<option value="${{esc(p.name)}}" ${{state.storyProv === p.name ? 'selected' : ''}}>${{esc(p.name)}}</option>`).join('')}}
        </select>
        ${{tags.map(t => `<button type="button" class="fw-chip-btn ${{state.storyTag === t ? 'on' : ''}}" data-story-tag="${{esc(t)}}">${{esc(t)}}</button>`).join('')}}
      </div>
      <div class="fw-cards-2">${{cardsHtml}}</div>
    `;
  }}

  function linkifyRankingEntry(txt) {{
    // Highlight character name if present at start before '｜'
    const m = txt.match(/^(?:第[^:：]+[:：]\\s*)?([^｜|：:\\s]{{2,5}})｜/);
    if (m && charByName.has(m[1])) {{
      const nm = m[1];
      return esc(txt).replace(esc(nm), `<button type="button" class="fw-cast-chip" style="padding:0 6px;margin-right:3px;" data-open-char="${{esc(nm)}}">${{esc(nm)}}</button>`);
    }}
    return esc(txt);
  }}

  function renderAlmanacTab() {{
    const q = state.q.trim();
    const subs = [
      ['rankings', `流年鉴三榜 (${{DATA.rankings.length}})`],
      ['livelihoods', `八门营生 (${{DATA.livelihoods.length}})`],
      ['festivals', `十四节令 (${{DATA.festivals.length}})`],
      ['secret_realms', `秘境传闻 (${{DATA.secret_realms.length}})`]
    ];
    let bodyHtml = '';
    if (state.almanacSub === 'rankings') {{
      const items = DATA.rankings.filter(r => matchesQuery(r, q));
      bodyHtml = `<div class="fw-cards-2">${{items.map(r => `
        <article class="fw-card">
          <div class="fw-card-head">
            <h3 class="fw-card-title">${{esc(r.name)}}</h3>
            <span class="fw-badge gold">${{esc(r.subtitle)}}</span>
          </div>
          ${{r.sections.map(sec => `
            <div class="fw-subblock">
              <h4>${{esc(sec.title)}}</h4>
              <ul class="fw-ul">${{sec.entries.map(e => `<li>${{linkifyRankingEntry(e)}}</li>`).join('')}}</ul>
            </div>
          `).join('')}}
        </article>
      `).join('')}}</div>`;
    }} else if (state.almanacSub === 'livelihoods') {{
      const items = DATA.livelihoods.filter(l => matchesQuery(l, q));
      bodyHtml = `<div class="fw-cards-2">${{items.map(l => `
        <article class="fw-card">
          <div class="fw-card-head">
            <h3 class="fw-card-title">营生 · ${{esc(l.name)}}</h3>
            <span class="fw-badge cel">八门生计</span>
          </div>
          ${{l.sections.map(sec => `
            <div class="fw-subblock">
              <h4>${{esc(sec.title)}}</h4>
              <ul class="fw-ul">${{sec.items.map(it => `<li>${{esc(it)}}</li>`).join('')}}</ul>
            </div>
          `).join('')}}
        </article>
      `).join('')}}</div>`;
    }} else if (state.almanacSub === 'festivals') {{
      const items = DATA.festivals.filter(f => matchesQuery(f, q));
      bodyHtml = `<div class="fw-cards-2">${{items.map(f => `
        <article class="fw-card">
          <div class="fw-card-head">
            <h3 class="fw-card-title">${{esc(f.name)}}</h3>
            <span class="fw-badge red">岁时节令</span>
          </div>
          ${{f.season ? `<div style="font-size:12.5px;color:var(--f-gold);">${{esc(f.season)}}</div>` : ''}}
          ${{f.sections.map(sec => `
            <div class="fw-subblock">
              <h4>${{esc(sec.title)}}</h4>
              <ul class="fw-ul">${{sec.items.map(it => `<li>${{esc(it)}}</li>`).join('')}}</ul>
            </div>
          `).join('')}}
        </article>
      `).join('')}}</div>`;
    }} else {{
      const items = DATA.secret_realms.filter(sr => matchesQuery(sr, q));
      bodyHtml = `<div class="fw-cards-2">${{items.map(sr => `
        <article class="fw-card">
          <div class="fw-card-head">
            <h3 class="fw-card-title">${{esc(sr.name)}}</h3>
            <div style="display:flex;gap:5px;">
              <span class="fw-badge red">${{esc(sr.province)}}</span>
              <span class="fw-badge gold">传闻门槛：${{esc(sr.recommended_realm)}}</span>
            </div>
          </div>
          <div style="font-size:12.5px;color:var(--f-cel);"><b>传闻所在：</b>${{esc(sr.location)}}</div>
          <div class="fw-rumor-quote">${{esc(sr.rumor)}}</div>
          ${{sr.prep ? `<div style="font-size:12.5px;color:var(--f-soft);"><b>行前备具传闻：</b>${{esc(sr.prep)}}</div>` : ''}}
        </article>
      `).join('')}}</div>`;
    }}

    return `
      <div class="fw-sec-head">
        <h2 class="fw-sec-title">榜谱岁时与秘境传闻</h2>
        <span class="fw-sec-note">流年鉴三榜、八门营生、十四岁时节令及各地秘境民间传闻</span>
      </div>
      <div class="fw-subtabs">
        ${{subs.map(([k, lbl]) => `<button type="button" class="fw-chip-btn ${{state.almanacSub === k ? 'on' : ''}}" data-alm-sub="${{k}}">${{lbl}}</button>`).join('')}}
      </div>
      ${{bodyHtml || '<div class="fw-empty">未找到匹配内容。</div>'}}
    `;
  }}

  function renderOverviewTab() {{
    const q = state.q.trim();
    const list = DATA.overview.filter(o => matchesQuery(o, q));
    const current = list.find(o => o.id === state.overviewId) || list[0];
    if (!current) return `<div class="fw-empty">未找到符合条件的大景通识卷目。</div>`;
    return `
      <div class="fw-sec-head">
        <h2 class="fw-sec-title">江湖通识百卷</h2>
        <span class="fw-sec-note">写给初入大景的江湖人：武道十三境、玄经自创、兵器名录、百年简史与世情物价</span>
      </div>
      <div class="fw-overview-layout">
        <aside class="fw-ov-nav">
          ${{list.map(o => `
            <button type="button" class="fw-ov-btn ${{o.id === current.id ? 'on' : ''}}" data-ov-id="${{esc(o.id)}}">
              <span>${{esc(o.title)}}</span>
              <span class="fw-badge">${{esc(o.badge)}}</span>
            </button>
          `).join('')}}
        </aside>
        <section class="fw-ov-body">
          <div class="fw-card-head">
            <h2 style="margin:0;font-size:22px;letter-spacing:0.16em;">${{esc(current.title)}}</h2>
            <span class="fw-badge gold">${{esc(current.badge)}}</span>
          </div>
          ${{current.lead ? `<p style="margin:10px 0 16px;padding:10px 14px;border-left:2.5px solid var(--f-gold);background:rgba(166,124,82,0.06);font-size:13.5px;line-height:1.85;color:var(--f-soft);">${{esc(current.lead)}}</p>` : ''}}
          ${{current.sections.map(sec => `
            <div class="fw-ov-sec">
              <h3>${{esc(sec.title)}}</h3>
              <ul class="fw-ul">${{sec.items.map(it => `<li style="font-size:13.5px;color:var(--f-soft);line-height:1.8;">${{esc(it)}}</li>`).join('')}}</ul>
            </div>
          `).join('')}}
        </section>
      </div>
    `;
  }}

  function render() {{
    updateNavBadges();
    const main = document.getElementById('fwMain');
    if (state.tab === 'provinces') main.innerHTML = renderProvincesTab();
    else if (state.tab === 'characters') main.innerHTML = renderCharactersTab();
    else if (state.tab === 'storylines') main.innerHTML = renderStorylinesTab();
    else if (state.tab === 'almanac') main.innerHTML = renderAlmanacTab();
    else main.innerHTML = renderOverviewTab();

    bindPortraitFallbacks(main);
    bindTabEvents(main);
  }}

  function bindTabEvents(scope) {{
    scope.querySelectorAll('[data-prov]').forEach(btn => btn.addEventListener('click', () => {{
      state.activeProv = state.activeProv === btn.dataset.prov ? '全部' : btn.dataset.prov;
      render();
    }}));
    scope.querySelectorAll('[data-prov-chip]').forEach(btn => btn.addEventListener('click', () => {{
      state.activeProv = btn.dataset.provChip;
      render();
    }}));
    scope.querySelectorAll('[data-jump-prov]').forEach(btn => btn.addEventListener('click', () => {{
      state.activeProv = btn.dataset.jumpProv;
      render();
    }}));
    const resetProv = document.getElementById('fwResetProv');
    if (resetProv) resetProv.addEventListener('click', () => {{ state.activeProv = '全部'; render(); }});

    scope.querySelectorAll('[data-toggle-fac]').forEach(btn => btn.addEventListener('click', () => {{
      const nm = btn.dataset.toggleFac;
      if (state.factionExpanded.has(nm)) state.factionExpanded.delete(nm);
      else state.factionExpanded.add(nm);
      render();
    }}));

    scope.querySelectorAll('[data-open-char]').forEach(btn => btn.addEventListener('click', () => {{
      openCharModal(btn.dataset.openChar);
    }}));

    const cProv = document.getElementById('fwCharProv');
    if (cProv) cProv.addEventListener('change', () => {{ state.charProv = cProv.value; render(); }});
    const cFac = document.getElementById('fwCharFac');
    if (cFac) cFac.addEventListener('change', () => {{ state.charFaction = cFac.value; render(); }});
    const cGen = document.getElementById('fwCharGen');
    if (cGen) cGen.addEventListener('change', () => {{ state.charGender = cGen.value; render(); }});
    const cRealm = document.getElementById('fwCharRealm');
    if (cRealm) cRealm.addEventListener('change', () => {{ state.charRealm = cRealm.value; render(); }});
    const cPort = document.getElementById('fwOnlyPortrait');
    if (cPort) cPort.addEventListener('click', () => {{ state.charOnlyPortrait = !state.charOnlyPortrait; render(); }});
    const cReset = document.getElementById('fwResetCharFilter');
    if (cReset) cReset.addEventListener('click', () => {{
      state.charProv = '全部'; state.charFaction = '全部'; state.charGender = '全部'; state.charRealm = '全部'; state.charOnlyPortrait = false;
      render();
    }});

    const sProv = document.getElementById('fwStoryProv');
    if (sProv) sProv.addEventListener('change', () => {{ state.storyProv = sProv.value; render(); }});
    scope.querySelectorAll('[data-story-tag]').forEach(btn => btn.addEventListener('click', () => {{
      state.storyTag = btn.dataset.storyTag;
      render();
    }}));

    scope.querySelectorAll('[data-alm-sub]').forEach(btn => btn.addEventListener('click', () => {{
      state.almanacSub = btn.dataset.almSub;
      render();
    }}));

    scope.querySelectorAll('[data-ov-id]').forEach(btn => btn.addEventListener('click', () => {{
      state.overviewId = btn.dataset.ovId;
      render();
    }}));
  }}

  // Init Hero Stats
  const statsEl = document.getElementById('fwHeroStats');
  statsEl.innerHTML = [
    ['十二州舆图', DATA.stats.provinces + ' 州'],
    ['公开宗门势力', DATA.stats.factions + ' 处'],
    ['江湖人物志', DATA.stats.characters + ' 位'],
    ['丹青立绘', DATA.stats.portraits + ' 席'],
    ['茶楼风声', DATA.stats.storylines + ' 卷'],
    ['榜谱通识', (DATA.stats.rankings + DATA.stats.livelihoods + DATA.stats.festivals + DATA.stats.secret_realms + DATA.stats.overview) + ' 篇']
  ].map(([k, v]) => `<span class="fw-stat-pill">${{k}} <b>${{v}}</b></span>`).join('');

  // Global Topbar Bindings
  document.getElementById('fwBrandHome').addEventListener('click', () => {{ state.tab = 'provinces'; render(); }});
  document.querySelectorAll('#fwNav .fw-nav-btn').forEach(btn => btn.addEventListener('click', () => {{
    state.tab = btn.dataset.tab;
    render();
  }}));
  document.querySelectorAll('#fwTones .fw-tone-btn').forEach(btn => btn.addEventListener('click', () => setTone(btn.dataset.tone)));

  const searchInp = document.getElementById('fwSearch');
  const clearBtn = document.getElementById('fwSearchClear');
  searchInp.addEventListener('input', () => {{
    state.q = searchInp.value;
    clearBtn.style.display = state.q ? 'block' : 'none';
    render();
  }});
  clearBtn.addEventListener('click', () => {{
    state.q = '';
    searchInp.value = '';
    clearBtn.style.display = 'none';
    render();
  }});

  document.getElementById('fwModalBack').addEventListener('click', (e) => {{
    if (e.target.id === 'fwModalBack') closeModal();
  }});
  document.addEventListener('keydown', (e) => {{
    if (e.key === 'Escape' && state.modalChar) closeModal();
  }});

  setTone(state.tone);
  render();
}})();
</script>
</body>
</html>
"""
    return html_doc


def main() -> None:
    payload = build_payload()
    compact_json = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(compact_json, encoding="utf-8")

    html_doc = build_html(payload)
    OUT_HTML.write_text(html_doc, encoding="utf-8")
    json_kb = OUT_JSON.stat().st_size / 1024
    size_mb = OUT_HTML.stat().st_size / (1024 * 1024)
    print(f"Generated {OUT_JSON} ({json_kb:.1f} KB)")
    print(f"Generated {OUT_HTML} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
