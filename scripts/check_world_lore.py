"""Cross-province & worldbook foundation integrity check (no Markdown, 13-realm終版)."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

VALID_BRANCHES = {"招式", "运劲", "玄经", "身法", "秘艺"}
VALID_LINEAGES = {"馆传", "山传", "脉传", "朝传", "蕴意", "心传"}
MARKDOWN_PATTERNS = (
    ("**", r"\*\*"),
    ("backtick", r"`"),
    ("markdown_heading", r"(?m)^#{1,6}\s"),
    ("markdown_table", r"\|---"),
)
BANNED_TERMS = (
    "内功",
    "奇功",
    "stat_data.世界",
    "登场人物",
    "好感度数值",
    "守序善良",
    "混乱中立",
    "守序邪恶",
    "中立邪恶",
    "关键活人",
    "体魄",
    "悟性定力",
    "硬核面板",
    "私物与暗线",
    "琉璃晶",
    "琉璃镜",
    "靉靆",
    "留影石",
    "留影玉",
    "乾坤袋",
    "山泉",
    "绣囊",
    "五仙教",
    "玄天会",
    "盗版",
    "厉九幽",
    "蓝羽蝶",
    "凡品",
    "良逸",
    "上乘",
    "绝学",
    "无上",
    "初窥",
    "纯熟",
    "化境",
    "圆满",
    "挽弓",
    "听风",
    "踏雪",
    "观潮",
    "裁云",
    "见山",
    "叩心",
    "折柳",
    "登楼",
    "扶摇",
    "忘机",
    "丹徒",
    "赤阳续脉丹",
)


def main() -> int:
    errors: list[str] = []

    # 0. Zero Markdown formatting anywhere in SillyTavern Source/*.txt
    for txt_path in (ROOT / "Source").rglob("*.txt"):
        raw = txt_path.read_text(encoding="utf-8")
        for label, pat in MARKDOWN_PATTERNS:
            if re.search(pat, raw):
                errors.append(f"{txt_path.relative_to(ROOT)} contains Markdown formatting ({label})")

    # 1. 武学_襄州.json
    skills_path = ROOT / "data" / "武学_襄州.json"
    skills_data = json.loads(skills_path.read_text(encoding="utf-8"))
    skills = skills_data.get("skills", [])
    seen_names: set[str] = set()
    for s in skills:
        name = s.get("name", "")
        if not name or name in seen_names:
            errors.append(f"Duplicate or empty skill name: {name!r}")
        seen_names.add(name)
        branch = s.get("branch")
        if branch not in VALID_BRANCHES:
            errors.append(f"Invalid branch on {name}: {branch}")
        if branch in {"招式", "身法", "秘艺"} and s.get("lineage") not in VALID_LINEAGES:
            errors.append(f"Invalid lineage on {name}: {s.get('lineage')}")

    # 2. Expanded Worldbook Foundation: Source/Overview (9) + Source/Rules (10)
    expected_overview = [
        ("世界观_大景行政与科举.txt", "<世界观_大景行政与科举>"),
        ("世界观_大景朝廷与官场.txt", "<世界观_大景朝廷与官场>"),
        ("世界观_戚氏皇室谱系.txt", "<世界观_戚氏皇室谱系>"),
        ("世界观_大景武制与武庠.txt", "<世界观_大景武制与武庠>"),
        ("世界观_大景世情与物价.txt", "<世界观_大景世情与物价>"),
        ("世界观_武道十三境总纲.txt", "<世界观_武道十三境总纲>"),
        ("世界观_境界表现_下中段.txt", "<世界观_境界表现_下中段>"),
        ("世界观_境界表现_上段与玄门.txt", "<世界观_境界表现_上段与玄门>"),
        ("世界观_武学与兵装品评.txt", "<世界观_武学与兵装品评>"),
    ]
    stage_exempt = {"世界观_武道十三境总纲.txt", "特殊规则条目_境界与破境规则.txt", "特殊规则条目_战力与交锋规则.txt"}
    overview_dir = ROOT / "Source" / "Overview"
    if (ROOT / "Source" / "World Lore" / "Overview").exists():
        errors.append("Legacy Source/World Lore/Overview folder still exists; keep Overview at Source/Overview")
    for fname, tag in expected_overview:
        p = overview_dir / fname
        if not p.exists():
            errors.append(f"Missing Overview file: {fname}")
            continue
        text = p.read_text(encoding="utf-8")
        if tag not in text:
            errors.append(f"Overview/{fname} missing XML wrapper {tag}")
        for term in BANNED_TERMS:
            if term == "圆满" and fname in stage_exempt:
                continue
            if term in text:
                errors.append(f"Overview/{fname} contains banned term: {term}")

    expected_rules = [
        ("特殊规则条目_扮演与文风规则.txt", "<特殊规则条目_扮演与文风规则>"),
        ("特殊规则条目_反全知与隐匿规则.txt", "<特殊规则条目_反全知与隐匿规则>"),
        ("特殊规则条目_战力与交锋规则.txt", "<特殊规则条目_战力与交锋规则>"),
        ("特殊规则条目_境界与破境规则.txt", "<特殊规则条目_境界与破境规则>"),
        ("特殊规则条目_伤病与救治规则.txt", "<特殊规则条目_伤病与救治规则>"),
        ("特殊规则条目_人情与相处规则.txt", "<特殊规则条目_人情与相处规则>"),
        ("特殊规则条目_通缉与追杀规则.txt", "<特殊规则条目_通缉与追杀规则>"),
        ("特殊规则条目_经济与生计规则.txt", "<特殊规则条目_经济与生计规则>"),
        ("特殊规则条目_势力与外交规则.txt", "<特殊规则条目_势力与外交规则>"),
        ("特殊规则条目_时序与剧情规则.txt", "<特殊规则条目_时序与剧情规则>"),
    ]
    rules_dir = ROOT / "Source" / "Rules"
    for fname, tag in expected_rules:
        p = rules_dir / fname
        if not p.exists():
            errors.append(f"Missing Rules file: {fname}")
            continue
        text = p.read_text(encoding="utf-8")
        if tag not in text:
            errors.append(f"Rules/{fname} missing XML wrapper {tag}")
        for term in BANNED_TERMS:
            if term == "圆满" and fname in stage_exempt:
                continue
            if term in text:
                errors.append(f"Rules/{fname} contains banned term: {term}")

    # 3. 势力人名_*.txt (must carry stat_data.所在.州 EJS guard)
    expected_rosters = ["襄州", "云滇", "九华", "汴京", "杭州", "秦川", "巴蜀"]
    for r in expected_rosters:
        rp = ROOT / "Source" / "World Lore" / "Region" / f"势力人名_{r}.txt"
        if not rp.exists():
            errors.append(f"Missing roster file: {rp.name}")
            continue
        text = rp.read_text(encoding="utf-8")
        if "stat_data.所在.州" not in text:
            errors.append(f"{rp.name} missing stat_data.所在.州 EJS guard")
        for term in BANNED_TERMS:
            if term in text:
                errors.append(f"{rp.name} contains banned term: {term}")

    # 4. 势力详情_*.txt (no outer EJS guard; standard 6 sections)
    expected_factions = {
        "襄州": ["真武", "玉真观", "伏牛黑旗", "百草大药行"],
        "云滇": ["五毒教", "幽月楼", "三十六寨", "茶马帮"],
        "九华": ["修罗楼", "石佛禅寺", "池州陆氏", "飞鸥帮"],
        "汴京": ["大景皇室", "司玄阁", "大景武成监"],
        "杭州": ["余杭温氏", "衍圣书院", "金雀画舫"],
        "秦川": ["白帝阁", "陈仓铁马局", "暮霜雪刀会"],
        "巴蜀": ["蜀中唐门", "青城剑派", "自贡井盐帮"],
        "燕云": ["娑罗教"],
    }
    required_sect_keys = ("基础信息:", "核心理念与行事作风:", "组织架构:", "核心功法传承:", "核心人物:", "江湖外交:")
    faction_count = 0
    for prov, names in expected_factions.items():
        for name in names:
            p = ROOT / "Source" / "World Lore" / "Factions" / prov / f"势力详情_{name}.txt"
            if not p.exists():
                errors.append(f"Missing faction file: {prov}/{p.name}")
                continue
            faction_count += 1
            text = p.read_text(encoding="utf-8")
            if "<%_" in text or "stat_data." in text:
                errors.append(f"{prov}/{p.name} should NOT embed outer EJS wrapper (driven by 势力人名)")
            for k in required_sect_keys:
                if k not in text:
                    errors.append(f"{prov}/{p.name} missing standard section: {k}")
            for term in BANNED_TERMS:
                if term in text:
                    errors.append(f"{prov}/{p.name} contains banned term: {term}")

    # 5. 人物详情_*.txt & MBTI_*.txt
    expected_bios = {
        "襄州": ["冰清颐", "严伯衡", "裴枯", "周断水", "宋玄度", "苏小芸", "林青栀", "谢素蘅"],
        "九华": ["蓝彩蝶", "陆沉渊", "陆明薇", "净尘", "顾铁桨", "沈寒", "姜无断"],
        "云滇": ["蓝玉蜓", "白云裳", "花无夜", "阴重华"],
        "杭州": ["七时", "温如晦", "钱九爷", "红菱", "程既明"],
        "汴京": ["李持盈", "戚梦洲"],
        "秦川": ["岑清昼", "莫寒江", "雷震关", "霍苍狼", "赫连赤"],
        "巴蜀": ["唐无漪", "祝南星", "唐玄策", "唐守仁", "唐景尧", "唐锦棠", "薛半斤", "杜长青", "巴铁手", "唐寄尘", "迦兰"],
    }
    expected_personalities = {
        "襄州": ["冰清颐", "林青栀"],
        "九华": ["蓝彩蝶", "姜无断", "陆明薇"],
        "云滇": ["蓝玉蜓", "阴重华"],
        "杭州": ["七时", "红菱"],
        "汴京": ["李持盈", "戚梦洲"],
        "秦川": ["岑清昼"],
        "巴蜀": ["唐无漪", "唐锦棠", "迦兰"],
    }
    required_char_keys = ("境界:", "武道真意:", "身份:", "所属势力:", "年龄:", "性别:", "特征:", "使用武学:", "兵刃:", "护具:", "奇珍信物:")
    bio_count = 0
    pers_count = 0
    for prov, names in expected_bios.items():
        for name in names:
            p = ROOT / "Source" / "Character" / prov / f"人物详情_{name}.txt"
            if not p.exists():
                errors.append(f"Missing bio file: {prov}/{p.name}")
                continue
            bio_count += 1
            text = p.read_text(encoding="utf-8")
            if "<%_" in text or "stat_data." in text:
                errors.append(f"{prov}/{p.name} should NOT contain EJS guards")
            if len(text) > 900:
                errors.append(f"{prov}/{p.name} too long ({len(text)} chars > 900); keep bio as concise hard card")
            for k in required_char_keys:
                if k not in text:
                    errors.append(f"{prov}/{p.name} missing wuxia bio field: {k}")
            if re.search(r"(气血|真气|体况|伤势)[:：]", text):
                errors.append(f"{prov}/{p.name} must NOT contain runtime HP/qi/injury state")
            for term in BANNED_TERMS:
                if term == "圆满" and "（圆满）" in text:
                    continue
                if term in text:
                    errors.append(f"{prov}/{p.name} contains banned term: {term}")

    for prov, names in expected_personalities.items():
        for name in names:
            p = ROOT / "Source" / "Character" / prov / f"MBTI_{name}.txt"
            if not p.exists():
                errors.append(f"Missing MBTI file: {prov}/{p.name}")
                continue
            pers_count += 1
            text = p.read_text(encoding="utf-8")
            if f"<MBTI_{name}>" not in text or f"</MBTI_{name}>" not in text:
                errors.append(f"{prov}/{p.name} missing <MBTI_{name}> wrapper tags")
            if "@@private" not in text or "stat_data.人物" not in text:
                errors.append(f"{prov}/{p.name} missing @@private or stat_data.人物 guard")
            for required_section in ("基调:", "核心切面:", "语料切片:", "禁忌与边界:"):
                if required_section not in text:
                    errors.append(f"{prov}/{p.name} missing living-character section: {required_section}")
            for tier_marker in ("<= -21", "-20 ~ 20", "21 ~ 50", "51 ~ 100", "101 ~ 150", ">= 151"):
                alt = tier_marker.replace("<=", "≤").replace(">=", "≥")
                if tier_marker not in text and alt not in text:
                    errors.append(f"{prov}/{p.name} missing standard affection tier: {tier_marker}")
            for term in BANNED_TERMS:
                if term in text:
                    errors.append(f"{prov}/{p.name} contains banned term: {term}")

    # 6. Items/*.txt
    expected_items = [
        ("奇珍异药_血竭开脉丹.txt", "<奇珍异药_血竭开脉丹>"),
        ("奇珍异药_玄阙剑匣残契.txt", "<奇珍异药_玄阙剑匣残契>"),
        ("奇珍异艺_唐门机关傀儡.txt", "<奇珍异艺_唐门机关傀儡>"),
    ]
    items_dir = ROOT / "Source" / "World Lore" / "Items"
    item_count = 0
    for fname, tag in expected_items:
        p = items_dir / fname
        if not p.exists():
            errors.append(f"Missing item file: {fname}")
            continue
        item_count += 1
        text = p.read_text(encoding="utf-8")
        if tag not in text:
            errors.append(f"Items/{fname} missing XML wrapper {tag}")
        for term in BANNED_TERMS:
            if term in text:
                errors.append(f"Items/{fname} contains banned term: {term}")

    # 7. Storylines/*/*.txt
    expected_storylines = {
        "襄州": ["玉华血药劫", "秋坪会剑趣"],
        "云滇": ["毒蛊天心"],
        "九华": ["断魄夜账"],
        "杭州": ["金雀错牌"],
        "秦川": ["冻蛟开匣"],
        "巴蜀": ["天门千机试", "断丝画眉"],
    }
    story_count = 0
    for prov, names in expected_storylines.items():
        for name in names:
            p = ROOT / "Source" / "World Lore" / "Storylines" / prov / f"剧情线_{name}.txt"
            if not p.exists():
                errors.append(f"Missing storyline file: {prov}/{p.name}")
                continue
            story_count += 1
            text = p.read_text(encoding="utf-8")
            if f"<剧情线_{name}>" not in text or f"</剧情线_{name}>" not in text:
                errors.append(f"Storylines/{prov}/{p.name} missing <剧情线_{name}> wrapper tags")
            if "stat_data.江湖.剧情线.当前" not in text:
                errors.append(f"Storylines/{prov}/{p.name} missing stat_data.江湖.剧情线.当前 guard")
            if "死亡检测" not in text:
                errors.append(f"Storylines/{prov}/{p.name} missing 死亡检测 section")
            for term in BANNED_TERMS:
                if term in text:
                    errors.append(f"Storylines/{prov}/{p.name} contains banned term: {term}")

    if errors:
        for e in errors:
            print(f"[FAIL] {e}")
        return 1

    print(f"[PASS] Overview ({len(expected_overview)}) & Rules ({len(expected_rules)}): pure XML/YAML, zero Markdown.")
    print(f"[PASS] data/武学_襄州.json: {len(skills)} original skills verified.")
    print(f"[PASS] 势力人名: {len(expected_rosters)} rosters verified.")
    print(f"[PASS] 势力详情: {faction_count} standard factions across {len(expected_factions)} provinces verified.")
    print(f"[PASS] 人物详情 & 性格: {bio_count} bios + {pers_count} MBTI personality files verified.")
    print(f"[PASS] 奇珍异药: {item_count} item entries verified.")
    print(f"[PASS] 剧情线: {story_count} storyline entries verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
