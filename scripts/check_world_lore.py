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
    stage_exempt = {
        "世界观_武道十三境总纲.txt",
        "特殊规则条目_境界与破境规则.txt",
        "特殊规则条目_战力与交锋规则.txt",
        "特殊规则条目_后台思维链与自检准则.txt",
    }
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
        ("特殊规则条目_随机人物与小势力生成规则.txt", "<特殊规则条目_随机人物与小势力生成规则>"),
        ("特殊规则条目_门派内部与师承规则.txt", "<特殊规则条目_门派内部与师承规则>"),
        ("特殊规则条目_谈婚论嫁与深层情谊规则.txt", "<特殊规则条目_谈婚论嫁与深层情谊规则>"),
        ("特殊规则条目_江湖声望与风云榜规则.txt", "<特殊规则条目_江湖声望与风云榜规则>"),
        ("特殊规则条目_奇遇险地与天材地宝规则.txt", "<特殊规则条目_奇遇险地与天材地宝规则>"),
        ("特殊规则条目_NPC动态成长与传闻规则.txt", "<特殊规则条目_NPC动态成长与传闻规则>"),
        ("特殊规则条目_后台思维链与自检准则.txt", "<特殊规则条目_后台思维链与自检准则>"),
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
    expected_rosters = ["襄州", "云滇", "九华", "汴京", "杭州", "秦川", "巴蜀", "东越", "燕云", "徐海", "荆州", "江南"]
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
        "汴京": ["大景皇室", "司玄阁", "大景武成监", "河洛李氏", "蛰龙会"],
        "杭州": ["余杭温氏", "衍圣书院", "金雀画舫"],
        "秦川": ["白帝阁", "陈仓铁马局", "暮霜雪刀会"],
        "巴蜀": ["蜀中唐门", "青城剑派", "自贡井盐帮"],
        "燕云": ["娑罗教", "肃王府玄甲军", "杨家峡旧部", "瀚海沙帮"],
        "东越": ["移花仙宫", "闽海潮生帮", "天风流", "宁海市舶司"],
        "徐海": ["昭武镇东军", "北元黑狼帐", "残剑轩", "赤草关东刀盟"],
        "荆州": ["丐帮", "洞庭芦花水寨", "江陵荆楚武庠", "巴丘楚商船行"],
        "江南": ["姑苏虞氏", "四照书院", "云帆水帮", "惊雷残脉"],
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
        "襄州": ["冰清颐", "严伯衡", "裴枯", "周断水", "宋玄度", "苏小芸", "林青栀", "谢素蘅", "叶守阳", "许玄微", "齐半策"],
        "九华": ["蓝彩蝶", "陆沉渊", "陆明薇", "净尘", "顾铁桨", "沈寒", "姜无断", "慧明", "厉声", "顾青篙"],
        "云滇": ["蓝玉蜓", "白云裳", "花无夜", "阴重华", "刀天德", "白月娘", "严铁山", "曲寒鸦"],
        "杭州": ["七时", "温如晦", "温行舟", "钱九爷", "红菱", "程既明", "崔衡之"],
        "汴京": ["李持盈", "戚梦洲", "戚晏", "戚怀璋", "魏长风", "李承宗", "李衡岳", "李空厌", "戚明朗", "高德海", "吕正清", "岳山河"],
        "秦川": ["岑清昼", "莫寒江", "雷震关", "霍苍狼", "赫连赤", "楚寒枝"],
        "巴蜀": ["唐无漪", "祝南星", "唐玄策", "唐守仁", "唐景尧", "唐锦棠", "薛半斤", "杜长青", "江照野", "巴铁手", "唐寄尘", "迦兰"],
        "东越": ["纪流徽", "舒青商", "商明珠", "雾岛萤", "风间玄藏", "陈老栓", "赵克明", "郑怀舟", "陶枕石", "容素弦"],
        "燕云": ["戚承霆", "杨青缨", "安锦娘", "傅青萍", "摩诃寂", "韩破虏", "杨铁山", "巴图尔"],
        "徐海": ["阿史那昭月", "秦折玉", "徐镇东", "铁木尔巴颜", "乌日娜", "关老铁", "耿长河", "托雷"],
        "荆州": ["辛小满", "黎沅芷", "鲁大川", "曹文仲", "涂万顷", "邵伯安", "熊二愣", "邹克己"],
        "江南": ["虞采薇", "阮惊秋", "李雾月", "苏绛雪", "虞怀瑾", "戚昭仪", "柳无尘", "范沧波", "段千尺", "董小楼"],
    }
    expected_personalities = {
        "襄州": ["冰清颐", "林青栀"],
        "九华": ["蓝彩蝶", "姜无断", "陆明薇"],
        "云滇": ["蓝玉蜓", "阴重华"],
        "杭州": ["七时", "红菱"],
        "汴京": ["李持盈", "戚梦洲", "李空厌"],
        "秦川": ["岑清昼"],
        "巴蜀": ["唐无漪", "唐锦棠", "迦兰"],
        "东越": ["纪流徽", "舒青商", "商明珠", "雾岛萤", "容素弦"],
        "燕云": ["戚承霆", "杨青缨", "安锦娘"],
        "徐海": ["阿史那昭月", "秦折玉"],
        "荆州": ["辛小满", "黎沅芷"],
        "江南": ["虞采薇", "阮惊秋", "李雾月", "苏绛雪"],
    }
    mbti_name_set = {name for names in expected_personalities.values() for name in names}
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
            if name in mbti_name_set:
                if len(text) > 650:
                    errors.append(f"{prov}/{p.name} (has MBTI) too long ({len(text)} chars > 650); keep hard card lean")
            else:
                if "性情与言行:" not in text:
                    errors.append(f"{prov}/{p.name} (no MBTI) missing 性情与言行: section")
                if len(text) < 580:
                    errors.append(f"{prov}/{p.name} (no MBTI) too thin ({len(text)} chars < 580); enrich personality & voice")
            for k in required_char_keys:
                if k not in text:
                    errors.append(f"{prov}/{p.name} missing wuxia bio field: {k}")
            if re.search(r"(气血|真气|体况|伤势)[:：]", text):
                errors.append(f"{prov}/{p.name} must NOT contain runtime HP/qi/injury state")
            # Anti-inflation check for 拙/灵/意/心/道 (comprehension, NOT mere proficiency)
            m_realm = re.search(r"(?m)^\s*境界:\s*(.+)$", text)
            m_zy = re.search(r"(?m)^\s*武道真意:\s*(.+)$", text)
            m_sk = re.search(r"(?m)^\s*使用武学:\s*(.+)$", text)
            if m_realm and m_zy and m_sk:
                realm_s = m_realm.group(1).strip()
                zy_s = m_zy.group(1).strip()
                lvls = re.findall(r"·([拙灵意心道])", m_sk.group(1))
                # Determine effective comprehension ceiling (handle sealed 七时 & fallen 傅青萍)
                if name == "七时":
                    eff = "玄二"
                elif name == "傅青萍":
                    eff = "七生"
                elif realm_s.startswith("天楼"):
                    eff = "天楼"
                elif realm_s.startswith("玄三"):
                    eff = "玄三"
                elif realm_s.startswith("玄二"):
                    eff = "玄二"
                elif realm_s.startswith("玄一"):
                    eff = "玄一"
                elif realm_s.startswith("八生"):
                    eff = "八生"
                elif realm_s.startswith("七生"):
                    eff = "七生"
                elif realm_s.startswith("六生"):
                    eff = "六生"
                else:
                    eff = "低中境"
                if zy_s == "无" or zy_s.startswith("未触"):
                    if any(x in {"意", "心", "道"} for x in lvls):
                        errors.append(f"{prov}/{p.name} has no 武道真意 yet uses 意/心/道 in 使用武学: {lvls}")
                elif eff == "低中境":
                    if any(x in {"意", "心", "道"} for x in lvls):
                        errors.append(f"{prov}/{p.name} ({eff}) exceeds 灵 ceiling in 使用武学: {lvls}")
                elif eff == "六生":
                    if any(x in {"心", "道"} for x in lvls) or lvls.count("意") > 1:
                        errors.append(f"{prov}/{p.name} (六生) exceeds max 1×意 ceiling in 使用武学: {lvls}")
                elif eff == "七生":
                    if any(x in {"心", "道"} for x in lvls) or lvls.count("意") > 2:
                        errors.append(f"{prov}/{p.name} (七生) exceeds max 2×意 ceiling in 使用武学: {lvls}")
                elif eff == "八生":
                    if "道" in lvls or lvls.count("心") > 1:
                        errors.append(f"{prov}/{p.name} (八生) exceeds max 1×心 ceiling in 使用武学: {lvls}")
                elif eff == "玄一":
                    if "道" in lvls or lvls.count("心") > 2:
                        errors.append(f"{prov}/{p.name} (玄一) exceeds max 2×心 ceiling in 使用武学: {lvls}")
                elif eff == "玄二":
                    if lvls.count("道") > 1:
                        errors.append(f"{prov}/{p.name} (玄二) exceeds max 1×道 ceiling in 使用武学: {lvls}")
                elif eff == "玄三":
                    if lvls.count("道") > 2:
                        errors.append(f"{prov}/{p.name} (玄三) exceeds max 2×道 ceiling in 使用武学: {lvls}")
                elif eff == "天楼":
                    if lvls.count("道") > 3:
                        errors.append(f"{prov}/{p.name} (天楼) exceeds max 3×道 ceiling in 使用武学: {lvls}")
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
        ("世情秘闻_天地异兽考.txt", "<世情秘闻_天地异兽考>"),
        ("世情秘闻_国运与军煞大势.txt", "<世情秘闻_国运与军煞大势>"),
        ("世情秘闻_北患与天下大势.txt", "<世情秘闻_北患与天下大势>"),
        ("世情秘闻_阴灵鬼煞考.txt", "<世情秘闻_阴灵鬼煞考>"),
        ("玄经详考_太初无极玄经.txt", "<玄经详考_太初无极玄经>"),
        ("玄经详考_白帝太素玄经.txt", "<玄经详考_白帝太素玄经>"),
        ("玄经详考_太阿剑玄经.txt", "<玄经详考_太阿剑玄经>"),
        ("玄经详考_明玉澄心经.txt", "<玄经详考_明玉澄心经>"),
        ("玄经详考_云梦吞江玄经.txt", "<玄经详考_云梦吞江玄经>"),
        ("玄经详考_金刚不坏玄经.txt", "<玄经详考_金刚不坏玄经>"),
        ("玄经详考_碧落千机玄经.txt", "<玄经详考_碧落千机玄经>"),
        ("玄经详考_紫微皇极诀.txt", "<玄经详考_紫微皇极诀>"),
        ("玄经详考_紫微镇北玄经.txt", "<玄经详考_紫微镇北玄经>"),
        ("玄经详考_书院静气玄经.txt", "<玄经详考_书院静气玄经>"),
        ("玄经详考_万蛊噬天玄经.txt", "<玄经详考_万蛊噬天玄经>"),
        ("玄经详考_娑罗幻世玄经.txt", "<玄经详考_娑罗幻世玄经>"),
        ("玄经详考_苍天狼煞玄经.txt", "<玄经详考_苍天狼煞玄经>"),
        ("玄经详考_焚天裂阳诀.txt", "<玄经详考_焚天裂阳诀>"),
        ("玄经详考_无极纳川玄经.txt", "<玄经详考_无极纳川玄经>"),
        ("玄经详考_枯荣吸煞玄经.txt", "<玄经详考_枯荣吸煞玄经>"),
        ("玄经详考_太虚归尘玄经.txt", "<玄经详考_太虚归尘玄经>"),
        ("传世奇珍_清心戒.txt", "<传世奇珍_清心戒>"),
        ("传世奇珍_子母同心圣蛊.txt", "<传世奇珍_子母同心圣蛊>"),
        ("传世奇珍_无相阙.txt", "<传世奇珍_无相阙>"),
        ("传世奇珍_龟息假死散.txt", "<传世奇珍_龟息假死散>"),
        ("传世奇珍_绛雪红玉簪.txt", "<传世奇珍_绛雪红玉簪>"),
        ("传世神兵_太白.txt", "<传世神兵_太白>"),
        ("传世神兵_太阿剑胚.txt", "<传世神兵_太阿剑胚>"),
        ("传世神兵_玉露.txt", "<传世神兵_玉露>"),
        ("传世神兵_素弦.txt", "<传世神兵_素弦>"),
        ("传世神兵_龙骧.txt", "<传世神兵_龙骧>"),
        ("传世神兵_照夜.txt", "<传世神兵_照夜>"),
        ("传世神兵_斩胡.txt", "<传世神兵_斩胡>"),
        ("传世神兵_雪霁.txt", "<传世神兵_雪霁>"),
        ("传世神兵_沧溟.txt", "<传世神兵_沧溟>"),
        ("传世神兵_墨鲤与千机.txt", "<传世神兵_墨鲤与千机>"),
        ("传世神兵_镇泽.txt", "<传世神兵_镇泽>"),
        ("传世神兵_静渊.txt", "<传世神兵_静渊>"),
        ("传世神兵_元狩.txt", "<传世神兵_元狩>"),
        ("传世神兵_断魄.txt", "<传世神兵_断魄>"),
        ("传世神兵_归尘.txt", "<传世神兵_归尘>"),
        ("运劲详考_两仪太和运劲法.txt", "<运劲详考_两仪太和运劲法>"),
        ("运劲详考_冰泉运劲法.txt", "<运劲详考_冰泉运劲法>"),
        ("运劲详考_太白凝霜运劲法.txt", "<运劲详考_太白凝霜运劲法>"),
        ("运劲详考_明玉回风运劲法.txt", "<运劲详考_明玉回风运劲法>"),
        ("运劲详考_洞庭叠浪运劲法.txt", "<运劲详考_洞庭叠浪运劲法>"),
        ("运劲详考_青云运劲法.txt", "<运劲详考_青云运劲法>"),
        ("运劲详考_紫微基础运劲法.txt", "<运劲详考_紫微基础运劲法>"),
        ("运劲详考_河洛归元运劲法.txt", "<运劲详考_河洛归元运劲法>"),
        ("运劲详考_书院静气运劲法.txt", "<运劲详考_书院静气运劲法>"),
        ("运劲详考_太湖柔水运劲法.txt", "<运劲详考_太湖柔水运劲法>"),
        ("运劲详考_牵丝控偶运劲法.txt", "<运劲详考_牵丝控偶运劲法>"),
        ("运劲详考_五毒化瘴运劲法.txt", "<运劲详考_五毒化瘴运劲法>"),
        ("运劲详考_修罗断魄运劲法.txt", "<运劲详考_修罗断魄运劲法>"),
        ("运劲详考_寒渊流毒劲.txt", "<运劲详考_寒渊流毒劲>"),
        ("运劲详考_杨家破虏枪劲.txt", "<运劲详考_杨家破虏枪劲>"),
        ("运劲详考_破朔镇关运劲法.txt", "<运劲详考_破朔镇关运劲法>"),
        ("运劲详考_玄甲破阵运劲法.txt", "<运劲详考_玄甲破阵运劲法>"),
        ("运劲详考_浪切居合运劲法.txt", "<运劲详考_浪切居合运劲法>"),
        ("运劲详考_苍狼血气运劲法.txt", "<运劲详考_苍狼血气运劲法>"),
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
        "襄州": ["玉华血药劫", "秋坪会剑趣", "潜龙清修辩"],
        "云滇": ["毒蛊天心", "盘虬茶马劫"],
        "九华": ["断魄夜账", "绝壁僧楼案"],
        "杭州": ["金雀错牌", "雨夜空戏楼", "沧海焚舶_下"],
        "汴京": ["武成秋闱大比", "慈宁丹案", "御街弹藩录", "樊楼微服趣", "龙首开面局"],
        "秦川": ["冻蛟开匣", "凌霄问梅", "凌霄偷雪酿"],
        "巴蜀": ["天门千机试", "断丝画眉", "锦官火锅局"],
        "东越": ["潮生沉珠录", "嵊溪残碑", "百花琴劫", "万花洁癖劫", "沧海焚舶_上"],
        "燕云": ["鬼啸断粮案", "孤剑折沙", "瀚海焚香劫", "无头驼铃驿"],
        "徐海": ["赤草狼烟", "残剑问天"],
        "荆州": ["青螺净污局", "聚贤楚风会"],
        "江南": ["惊雷残图", "烟柳叠翠劫", "素月看诊趣", "红轿冥婚夜"],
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
            if "结局收获与变量结算" not in text:
                errors.append(f"Storylines/{prov}/{p.name} missing 结局收获与变量结算 section")
            if "stat_data.江湖.剧情线.已完成" not in text:
                errors.append(f"Storylines/{prov}/{p.name} missing 已完成 completion guard")
            if "_cur === ''" not in text and "_curPlot === ''" not in text:
                errors.append(f"Storylines/{prov}/{p.name} missing single-active-storyline mutual exclusion lock")
            for term in BANNED_TERMS:
                if term in text:
                    errors.append(f"Storylines/{prov}/{p.name} contains banned term: {term}")

    # 8. Atomic Schedules (14), Festivals (8), and Livelihoods (8)
    expected_schedules = [
        "日程_大景武举乡试.txt", "日程_汴京武成监秋闱会试.txt", "日程_大景文科春闱.txt",
        "日程_大景风云榜放榜.txt", "日程_真武玉真开山招生.txt", "日程_移花仙宫花朝选徒.txt",
        "日程_丐帮端午聚贤收徒.txt", "日程_白帝阁重阳试剑招生.txt", "日程_唐门霜降外堂招匠.txt",
        "日程_书院春秋入院考.txt", "日程_门派年终大比.txt", "日程_金雀画舫孤坞大拍.txt",
        "日程_云滇端午百毒药市.txt", "日程_秦川暮霜雪市.txt",
    ]
    expected_festivals = [
        "节日_除夕与春节.txt", "节日_上元灯会.txt", "节日_花朝与清明.txt", "节日_端午节.txt",
        "节日_七夕节.txt", "节日_中元鬼节.txt", "节日_中秋节.txt", "节日_重阳节.txt",
    ]
    expected_livelihoods = [
        "营生_镖师走镖.txt", "营生_文士润笔.txt", "营生_乐伶弹唱.txt", "营生_猎户药农.txt",
        "营生_远洋出海.txt", "营生_赏金缉盗.txt", "营生_坐堂行医.txt", "营生_跨州行商.txt",
    ]
    sched_count = fest_count = live_count = 0
    for fname in expected_schedules:
        p = ROOT / "Source" / "World Lore" / "Schedules" / fname
        if not p.exists():
            errors.append(f"Missing schedule file: {fname}")
            continue
        sched_count += 1
        text = p.read_text(encoding="utf-8")
        tag = f"<{p.stem}>"
        if tag not in text or "@@private" not in text or "stat_data." not in text:
            errors.append(f"Schedules/{fname} missing XML wrapper or EJS guard")
        for term in BANNED_TERMS:
            if term in text:
                errors.append(f"Schedules/{fname} contains banned term: {term}")
    for fname in expected_festivals:
        p = ROOT / "Source" / "World Lore" / "Festivals" / fname
        if not p.exists():
            errors.append(f"Missing festival file: {fname}")
            continue
        fest_count += 1
        text = p.read_text(encoding="utf-8")
        tag = f"<{p.stem}>"
        if tag not in text or "@@private" not in text or "stat_data.时序.月" not in text:
            errors.append(f"Festivals/{fname} missing XML wrapper or month EJS guard")
        for term in BANNED_TERMS:
            if term in text:
                errors.append(f"Festivals/{fname} contains banned term: {term}")
    for fname in expected_livelihoods:
        p = ROOT / "Source" / "World Lore" / "Livelihoods" / fname
        if not p.exists():
            errors.append(f"Missing livelihood file: {fname}")
            continue
        live_count += 1
        text = p.read_text(encoding="utf-8")
        tag = f"<{p.stem}>"
        if tag not in text or "主角.营生" not in text:
            errors.append(f"Livelihoods/{fname} missing XML wrapper or 主角.营生 variable link")
        for term in BANNED_TERMS:
            if term in text:
                errors.append(f"Livelihoods/{fname} contains banned term: {term}")

    # 9. MVU 4-Piece Variable Layer
    expected_mvu = [
        ("[initvar]变量初始化.txt", "天下大势:"),
        ("变量列表_EJS压缩投影.txt", "<status_current_variable>"),
        ("[mvu_update]变量输出格式.txt", "<mvu_update_format>"),
        ("[mvu_update]变量更新规则.txt", "<mvu_update_rules>"),
    ]
    mvu_count = 0
    for fname, marker in expected_mvu:
        p = ROOT / "Source" / "MVU" / fname
        if not p.exists():
            errors.append(f"Missing MVU file: {fname}")
            continue
        mvu_count += 1
        text = p.read_text(encoding="utf-8")
        if marker not in text:
            errors.append(f"MVU/{fname} missing required marker: {marker}")
        for term in BANNED_TERMS:
            if term == "圆满" and fname == "[mvu_update]变量更新规则.txt":
                continue
            if term in text:
                errors.append(f"MVU/{fname} contains banned term: {term}")

    if errors:
        for e in errors:
            print(f"[FAIL] {e}")
        return 1

    print(f"[PASS] Overview ({len(expected_overview)}) & Rules ({len(expected_rules)}): pure XML/YAML, zero Markdown.")
    print(f"[PASS] data/武学_襄州.json: {len(skills)} original skills verified.")
    print(f"[PASS] 势力人名: {len(expected_rosters)} rosters verified.")
    print(f"[PASS] 势力详情: {faction_count} standard factions across {len(expected_factions)} provinces verified.")
    print(f"[PASS] 人物详情 & 性格: {bio_count} bios + {pers_count} MBTI personality files verified.")
    print(f"[PASS] 奇珍玄经神兵运劲: {item_count} atomic item entries verified.")
    print(f"[PASS] 剧情线: {story_count} storyline entries verified (all single-active locked & settled).")
    print(f"[PASS] 日程/节日/营生: {sched_count} schedules + {fest_count} festivals + {live_count} livelihoods verified.")
    print(f"[PASS] MVU 变量层: {mvu_count} core MVU files verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
