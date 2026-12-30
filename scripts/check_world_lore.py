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
    "武道真意",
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
    "丹徒",
    "赤阳续脉丹",
    "主修心法",
    "玄经心法",
    "运劲·心法",
    "玄经·心法",
    "记忆锚点",
    "旧忆锚点",
    "玄阶古兽",
    "散修",
    "宋明",
    "宝钞",
    "交子",
    "会子",
    "绿营",
    "飞鱼服",
    "建炎",
    "秦汉",
    "宋词",
    "临安",
    "福建",
    "四川",
    "牡丹亭",
    "州牧",
    "督抚",
    "巡抚",
    "总督",
    "京兆",
    "票拟",
    "厢军",
    "县令",
    "批红",
    "宗人府",
    "盐运判官",
    "均州判官",
    "转运使",
    "守备总兵",
    "守备老总兵",
    "太医署",
    "军器局",
    "长安城",
    "兼节度",
)


LEGACY_REALM_CTX_RE = re.compile(
    r"(?:境界[:：]|境[一二三四五六七八九十]|踏入|突破|晋升|初入|稳固|巅峰)\s*[^，。；\n《》]{0,4}"
    r"(?:挽弓|听风|踏雪|观潮|裁云|见山|叩心|折柳|登楼|扶摇|忘机)"
)
LEGACY_PROF_YUANMAN_RE = re.compile(
    r"(?:练至|修至|臻至|招式|熟练度|领悟度|火候)[^，。；\n]{0,4}(?<![一二三四五六七八]生)(?<!玄[一二三])(?<!天楼)圆满"
)
REAL_DYNASTY_RE = re.compile(r"(?:秦始皇|秦时|汉武帝|唐太宗|明太祖|清廷)")
NATURAL_SPRING_WHITELIST_RE = re.compile(r"(?:清冽|微温|甘冽|冷冽|石缝)山泉")


def check_banned_in_text(text: str, label: str, errors: list[str], *, check_dynasty: bool = False) -> None:
    cleaned = NATURAL_SPRING_WHITELIST_RE.sub("", text)
    for term in BANNED_TERMS:
        if term in cleaned:
            errors.append(f"{label} contains banned term: {term}")
    no_titles = re.sub(r"《[^》\n]{1,20}》", "", cleaned)
    m_old = LEGACY_REALM_CTX_RE.search(no_titles)
    if m_old:
        errors.append(f"{label} contains legacy 11-realm wording: {m_old.group(0)}")
    m_ym = LEGACY_PROF_YUANMAN_RE.search(no_titles)
    if m_ym:
        errors.append(f"{label} contains legacy proficiency wording: {m_ym.group(0)}")
    if check_dynasty:
        m_dyn = REAL_DYNASTY_RE.search(no_titles)
        if m_dyn:
            errors.append(f"{label} contains real-world dynasty term: {m_dyn.group(0)}")


def main() -> int:
    errors: list[str] = []

    # 0. Zero Markdown formatting anywhere in runtime SillyTavern Source/*.txt (skip offline Source/Prompt/)
    for txt_path in (ROOT / "Source").rglob("*.txt"):
        rel_parts = txt_path.relative_to(ROOT).parts
        if len(rel_parts) >= 2 and rel_parts[1] == "Prompt":
            continue
        raw = txt_path.read_text(encoding="utf-8")
        # Strip EJS code blocks before Markdown scan so JS expressions never false-trigger
        stripped = re.sub(r"<%_.*?_%>|<%-?.*?%>", "", raw, flags=re.S)
        for label, pat in MARKDOWN_PATTERNS:
            if re.search(pat, stripped):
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
        ("世界观_大景百年编年史.txt", "<世界观_大景百年编年史>"),
        ("世界观_大景周边与塞外势力总览.txt", "<世界观_大景周边与塞外势力总览>"),
        ("世界观_大景武道现状与名兵玄经归属.txt", "<世界观_大景武道现状与名兵玄经归属>"),
    ]
    stage_exempt = {
        "世界观_武道十三境总纲.txt",
        "世界观_大景周边与塞外势力总览.txt",
        "规则_境界与破境.txt",
        "规则_战力与交锋.txt",
        "规则_匪患与剿匪悬赏.txt",
        "规则_后台思维链与自检准则.txt",
        "规则_NPC动态成长与传闻.txt",
        "规则_随机人物与小势力生成.txt",
        "规则_门派内部与师承.txt",
        "规则_奇遇险地与天材地宝.txt",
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
        check_banned_in_text(text, f"Overview/{fname}", errors, check_dynasty=True)

    expected_rules = [
        ("规则_扮演与文风.txt", "<规则_扮演与文风>"),
        ("前端规范_正文输出格式.txt", "<前端规范_正文输出格式>"),
        ("规则_反全知与隐匿.txt", "<规则_反全知与隐匿>"),
        ("规则_战力与交锋.txt", "<规则_战力与交锋>"),
        ("规则_境界与破境.txt", "<规则_境界与破境>"),
        ("规则_伤病与救治.txt", "<规则_伤病与救治>"),
        ("规则_人情与相处.txt", "<规则_人情与相处>"),
        ("规则_通缉与追杀.txt", "<规则_通缉与追杀>"),
        ("规则_经济与生计.txt", "<规则_经济与生计>"),
        ("规则_势力与外交.txt", "<规则_势力与外交>"),
        ("规则_时序与剧情.txt", "<规则_时序与剧情>"),
        ("规则_随机人物与小势力生成.txt", "<规则_随机人物与小势力生成>"),
        ("规则_门派内部与师承.txt", "<规则_门派内部与师承>"),
        ("规则_谈婚论嫁与深层情谊.txt", "<规则_谈婚论嫁与深层情谊>"),
        ("规则_江湖声望与流年鉴.txt", "<规则_江湖声望与流年鉴>"),
        ("规则_奇遇险地与天材地宝.txt", "<规则_奇遇险地与天材地宝>"),
        ("规则_NPC动态成长与传闻.txt", "<规则_NPC动态成长与传闻>"),
        ("规则_招式领悟与悟机.txt", "<规则_招式领悟与悟机>"),
        ("规则_江湖盛会与节庆运作.txt", "<规则_江湖盛会与节庆运作>"),
        ("规则_开宗立派与堂口经营.txt", "<规则_开宗立派与堂口经营>"),
        ("规则_匪患与剿匪悬赏.txt", "<规则_匪患与剿匪悬赏>"),
        ("前端规范_节庆盛会卷轴.txt", "<前端规范_节庆盛会卷轴>"),
        ("前端规范_令谕悬赏告示.txt", "<前端规范_令谕悬赏告示>"),
        ("前端规范_门派事务令喻.txt", "<前端规范_门派事务令喻>"),
        ("前端规范_营生雅艺牌.txt", "<前端规范_营生雅艺牌>"),
        ("前端规范_结义情定红笺.txt", "<前端规范_结义情定红笺>"),
        ("规则_后台思维链与自检准则.txt", "<规则_后台思维链与自检准则>"),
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
        check_banned_in_text(text, f"Rules/{fname}", errors)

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
        check_banned_in_text(text, rp.name, errors)

    # 3b. 区域详情_*.txt (12) + 景国区域概览.txt (1)
    region_dir = ROOT / "Source" / "World Lore" / "Region"
    region_detail_count = 0
    for r in expected_rosters:
        dp = region_dir / f"区域详情_{r}.txt"
        if not dp.exists():
            errors.append(f"Missing region detail file: {dp.name}")
            continue
        region_detail_count += 1
        dtext = dp.read_text(encoding="utf-8")
        check_banned_in_text(dtext, f"Region/{dp.name}", errors, check_dynasty=True)
    overview_reg = region_dir / "景国区域概览.txt"
    if overview_reg.exists():
        check_banned_in_text(overview_reg.read_text(encoding="utf-8"), "Region/景国区域概览.txt", errors, check_dynasty=True)

    # 4. 势力详情_*.txt (no outer EJS guard; standard 6 sections)
    expected_factions = {
        "襄州": ["真武", "玉真观", "伏牛黑旗", "百草大药行", "襄阳武庠"],
        "云滇": ["五毒教", "幽月楼", "三十六寨", "茶马帮"],
        "九华": ["修罗楼", "石佛禅寺", "池州陆氏", "飞鸥帮", "池州武庠"],
        "汴京": ["大景皇室", "司玄阁", "大景武成监", "河洛李氏", "蛰龙会", "慈云别庵"],
        "杭州": ["余杭温氏", "衍圣书院", "金雀画舫", "钱塘武庠"],
        "秦川": ["白帝阁", "陈仓铁马局", "暮霜雪刀会", "雍州崔氏", "雍州武庠"],
        "巴蜀": ["蜀中唐门", "青城剑派", "自贡井盐帮"],
        "燕云": ["娑罗教", "肃王府玄甲军", "杨家峡旧部", "瀚海沙帮"],
        "东越": ["移花仙宫", "闽海潮生帮", "天风流", "宁海市舶司"],
        "徐海": ["昭武镇西军", "北元黑狼帐", "残剑轩", "赤草关东刀盟"],
        "荆州": ["丐帮", "洞庭芦花水寨", "江陵荆楚武庠", "巴丘楚商船行"],
        "江南": ["姑苏虞氏", "四照书院", "云帆水帮", "惊雷残脉"],
    }
    required_sect_keys = ("基础信息:", "核心理念与行事作风:", "组织架构:", "核心功法传承:", "核心人物:", "江湖外交:")
    faction_count = 0
    all_faction_names = [n for ns in expected_factions.values() for n in ns]
    diplomacy_edges: dict[tuple[str, str], str] = {}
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
            if re.search(r"未开脉[（(](?:初入|稳固|圆满)[）)]", text):
                errors.append(f"{prov}/{p.name} has forbidden substage (初入/稳固/圆满) on 未开脉")
            m_dip = re.search(r"(?ms)^  江湖外交:\s*\n(.*?)(?=^  \S|</势力详情)", text)
            if m_dip:
                for dln in m_dip.group(1).splitlines():
                    if not dln.strip().startswith("-"):
                        continue
                    mt = re.search(r"\[(血海深仇|势同水火|井水不犯|守望相助|同气连枝)\]", dln)
                    if not mt:
                        errors.append(f"{prov}/{p.name} 江湖外交 line missing 5-tier tag: {dln.strip()[:60]}")
                    else:
                        tag_val = mt.group(1)
                        lhs = dln.split(":", 1)[0]
                        for other in all_faction_names:
                            if other != name and other in lhs:
                                diplomacy_edges[(name, other)] = tag_val
            check_banned_in_text(text, f"{prov}/{p.name}", errors)
    # Severe diplomacy inversion check: [血海深仇] vs [守望相助]/[同气连枝]
    friendly_tags = {"守望相助", "同气连枝"}
    checked_pairs: set[tuple[str, str]] = set()
    for (fa, fb), ta in diplomacy_edges.items():
        pair = tuple(sorted((fa, fb)))
        if pair in checked_pairs:
            continue
        tb = diplomacy_edges.get((fb, fa))
        if not tb:
            continue
        checked_pairs.add(pair)
        if (ta == "血海深仇" and tb in friendly_tags) or (tb == "血海深仇" and ta in friendly_tags):
            errors.append(f"Severe diplomacy conflict: {fa}->[{ta}] vs {fb}->[{tb}]")

    # 5. 人物详情_*.txt & 人物性情_*.txt
    stray_mbti = sorted((ROOT / "Source").rglob("MBTI_*.txt"))
    for sp in stray_mbti:
        errors.append(f"Forbidden obsolete MBTI filename remains: {sp.relative_to(ROOT)}")
    expected_bios = {
        "襄州": ["冰清颐", "严伯衡", "裴枯", "周澜", "宋玄度", "苏小芸", "林青栀", "谢素蘅", "叶守阳", "许玄微", "齐半策", "张梦白", "许云栖", "袁镇岳", "叶清弦", "夏知秋", "叶小茶", "陈玄机", "袁英", "牛大力", "高长弓", "周红袖", "胡老药", "柳青霜", "严福", "陶二娘"],
        "九华": ["蓝彩蝶", "陆沉渊", "陆明薇", "净尘", "顾铁桨", "沈寒", "姜无断", "慧明", "厉声", "顾青篙", "陆怀远", "小泥鳅", "方济", "方知意", "殷赤练", "沈微凉", "陆伯言", "江老六", "老胡头", "阮夭夭", "陆离", "涂山小雀"],
        "云滇": ["蓝玉蜓", "白云裳", "花无夜", "阴重华", "刀天德", "白月娘", "严铁山", "曲寒鸦", "尤奴儿", "高凤鸣", "乌蒙", "蓝素素", "冷月", "夜无声", "严青鸾", "段巴", "刀阿朵", "岩坎", "阿婆扎", "花梦璃", "枯枝", "蓝萤儿", "蛊老七", "杨大碗", "阿彩", "蓝阿糯"],
        "杭州": ["七时", "温如晦", "苏曼珠", "温行舟", "钱九爷", "红菱", "程既明", "崔衡之", "贺云川", "孟川", "苏暮烟", "花满枝", "许清露", "宋知微", "温婉仪", "温如画", "金铃儿", "石老九", "青禾", "吴大脚", "马半仙", "王小桃", "长夜欢"],
        "汴京": ["李持盈", "戚梦洲", "戚晏", "戚怀璋", "魏长风", "李承宗", "李衡岳", "李空厌", "戚明朗", "高德海", "吕正清", "岳山河", "曹寂", "李勋", "严恪", "谢晚棠", "柳三娘", "陆缨", "裴青霓", "李舒窈", "白玉奴", "谢沉", "赵明轩", "周砚", "李怀川", "常嬷嬷", "欧阳铸", "陈瞎子", "糖芽儿", "赵姝宁", "郭小川", "明心", "静姝", "澄霜", "妙音", "小觉"],
        "秦川": ["岑清昼", "莫寒江", "雷震关", "霍狼", "赫连赤", "楚寒枝", "白衡", "秦岳", "萧清雪", "祁小霜", "秦红缨", "雷小宛", "卓寒舟", "施玄冰", "温小雪", "盛武", "霍苍", "齐三刀", "董老汉", "乔三娘", "崔廷砚"],
        "巴蜀": ["唐无漪", "祝南星", "唐玄策", "唐守仁", "唐景尧", "唐锦棠", "薛半斤", "杜长青", "江照野", "巴岳", "唐寄尘", "迦兰", "杜青崖", "杜若兰", "晏明月", "罗清川", "曾道远", "巴红椒", "谭大壮", "蔡老盐", "唐映雪", "唐铁手", "唐豆豆"],
        "东越": ["纪流徽", "舒青商", "商明珠", "雾岛萤", "风间玄藏", "陈老栓", "赵克明", "郑怀舟", "陶石", "容素弦", "郑清婉", "潘彪", "陈阿蛮", "云疏影", "凌霜华", "千鹤子", "黑木源", "花映溪", "谢琼枝"],
        "燕云": ["戚承霆", "杨青缨", "安锦娘", "傅青萍", "摩诃寂", "韩烈", "杨铁山", "巴图尔", "戚明玉", "杨灵霜", "阿依古丽", "阿茹娜", "庞镇", "郭文渊", "苦陀", "铁木", "孙铁砧", "胡沙", "小沙陀", "桑吉玛", "崔佩玖"],
        "徐海": ["阿史那昭月", "秦折玉", "徐镇西", "铁木尔巴颜", "乌日娜", "关老铁", "耿河", "托雷", "徐霁华", "关红药", "宁孤鸿", "其木格", "刘满仓", "齐守粮", "屠刚", "鲁莽", "残铁伯", "巴雅尔", "萨仁", "高驼背", "阿力木", "呼延铃", "徐小禾", "冯卿卿"],
        "荆州": ["辛小满", "黎沅芷", "鲁川", "曹文仲", "涂万顷", "邵伯安", "熊二愣", "邹克己", "楚灵儿", "赵铁柱", "钱少庸", "涂绯烟", "彭黑蛟", "麻杆", "邵清荷", "丁勇", "何算盘", "莫小鱼", "甘三嫂", "菱角儿", "蘅芜"],
        "江南": ["虞采薇", "阮惊秋", "李雾月", "苏绛雪", "虞怀瑾", "戚云澜", "柳无尘", "范沧波", "段尺", "秦绾", "梅素兰", "叶灵犀", "虞青黛", "范云舒", "姜茴", "徐清辞", "阿墨", "周福", "水老三", "阿浪", "孙巧手", "朱胖子"],
    }
    expected_personalities = {
        "襄州": ["冰清颐", "林青栀", "叶清弦", "夏知秋", "袁英", "周红袖", "宋玄度", "叶小茶", "许云栖", "谢素蘅", "柳青霜", "苏小芸", "张梦白", "叶守阳"],
        "九华": ["蓝彩蝶", "姜无断", "陆明薇", "顾青篙", "方知意", "殷赤练", "沈微凉", "阮夭夭", "陆离", "涂山小雀"],
        "云滇": ["蓝玉蜓", "阴重华", "严青鸾", "刀阿朵", "花梦璃", "蓝萤儿", "蓝阿糯", "白云裳", "尤奴儿", "蓝素素", "花无夜", "冷月", "白月娘", "阿彩"],
        "杭州": ["七时", "红菱", "苏暮烟", "花满枝", "许清露", "宋知微", "温婉仪", "金铃儿", "温行舟", "温如画", "青禾", "王小桃", "长夜欢", "苏曼珠"],
        "汴京": ["李持盈", "戚梦洲", "李空厌", "谢晚棠", "柳三娘", "陆缨", "裴青霓", "李舒窈", "白玉奴", "戚晏", "戚明朗", "魏长风", "糖芽儿", "赵姝宁", "明心", "静姝", "澄霜", "妙音", "小觉", "曹寂"],
        "秦川": ["岑清昼", "萧清雪", "祁小霜", "秦红缨", "雷小宛", "温小雪", "楚寒枝", "白衡"],
        "巴蜀": ["唐无漪", "唐锦棠", "迦兰", "杜若兰", "晏明月", "巴红椒", "唐映雪", "祝南星", "唐豆豆"],
        "东越": ["纪流徽", "舒青商", "商明珠", "雾岛萤", "容素弦", "郑清婉", "陈阿蛮", "云疏影", "千鹤子", "花映溪", "谢琼枝", "凌霜华"],
        "燕云": ["戚承霆", "杨青缨", "安锦娘", "戚明玉", "杨灵霜", "阿依古丽", "阿茹娜", "傅青萍", "桑吉玛", "崔佩玖", "摩诃寂"],
        "徐海": ["阿史那昭月", "秦折玉", "徐霁华", "关红药", "宁孤鸿", "其木格", "耿河", "呼延铃", "徐小禾", "萨仁", "冯卿卿"],
        "荆州": ["辛小满", "黎沅芷", "楚灵儿", "涂绯烟", "邵清荷", "莫小鱼", "菱角儿", "蘅芜", "鲁川"],
        "江南": ["虞采薇", "阮惊秋", "李雾月", "苏绛雪", "秦绾", "叶灵犀", "虞青黛", "范云舒", "姜茴", "戚云澜", "梅素兰"],
    }
    persona_name_set = {name for names in expected_personalities.values() for name in names}
    required_char_keys = ("境界:", "身份:", "所属势力:", "年龄:", "性别:", "外貌:", "特征:", "使用武学:", "兵刃:", "护具:", "奇珍信物:")
    bio_count = 0
    poly_bio_count = 0
    pers_count = 0
    voice_pers_count = 0
    voice_modern_slang = ("卧槽", "大奶御姐", "恋爱脑", "傲娇", "社恐", "审美在线", "商业烂货")
    for prov, names in expected_bios.items():
        for name in names:
            poly_bio = ROOT / "Source" / "Polyphony" / prov / f"骨相_{name}.txt"
            char_bio = ROOT / "Source" / "Character" / prov / f"人物详情_{name}.txt"
            using_poly_bio = poly_bio.exists()
            p = poly_bio if using_poly_bio else char_bio
            rel_bio = f"Polyphony/{prov}/{p.name}" if using_poly_bio else f"{prov}/{p.name}"
            if not p.exists():
                errors.append(f"Missing bio file: {prov}/{p.name}")
                continue
            bio_count += 1
            if using_poly_bio:
                poly_bio_count += 1
            text = p.read_text(encoding="utf-8")
            bio_tag = f"骨相_{name}" if using_poly_bio else f"人物详情_{name}"
            if f"<{bio_tag}>" not in text or f"</{bio_tag}>" not in text:
                errors.append(f"{rel_bio} missing <{bio_tag}> wrapper tags")
            if "<%_" in text or "stat_data." in text:
                errors.append(f"{rel_bio} should NOT contain EJS guards")
            if len(text) > 1550:
                errors.append(f"{rel_bio} too long ({len(text)} chars > 1550); keep bio as concise hard card")
            if name in persona_name_set:
                if len(text) > 1350:
                    errors.append(f"{rel_bio} (has 心相/人物性情) too long ({len(text)} chars > 1350); keep hard card lean")
                if len(text) < 520:
                    errors.append(f"{rel_bio} (has 心相/人物性情) too thin ({len(text)} chars < 520); enrich 外貌 & hard card")
            else:
                if "性情与言行:" not in text:
                    errors.append(f"{rel_bio} (no 心相/人物性情) missing 性情与言行: section")
                if len(text) < 700:
                    errors.append(f"{rel_bio} (no 心相/人物性情) too thin ({len(text)} chars < 700); enrich 外貌 & voice")
            for k in required_char_keys:
                if k not in text:
                    errors.append(f"{rel_bio} missing wuxia bio field: {k}")
            m_app = re.search(r"(?m)^\s*外貌:\s*(.+)$", text)
            if m_app and len(m_app.group(1).strip()) < 85:
                errors.append(f"{rel_bio} 外貌 too thin ({len(m_app.group(1).strip())} chars < 85)")
            if re.search(r"(气血|真气|体况|伤势)[:：]", text):
                errors.append(f"{rel_bio} must NOT contain runtime HP/qi/injury state")
            # Anti-inflation check for 拙/灵/意/心/道 (comprehension, NOT mere proficiency)
            m_realm = re.search(r"(?m)^\s*境界:\s*(.+)$", text)
            m_sk = re.search(r"(?m)^\s*使用武学:\s*(.+)$", text)
            if m_realm and m_sk:
                realm_s = m_realm.group(1).strip()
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
                if eff == "低中境":
                    if any(x in {"意", "心", "道"} for x in lvls):
                        errors.append(f"{rel_bio} ({eff}) exceeds 灵 ceiling in 使用武学: {lvls}")
                elif eff == "六生":
                    if any(x in {"心", "道"} for x in lvls) or lvls.count("意") > 1:
                        errors.append(f"{rel_bio} (六生) exceeds max 1×意 ceiling in 使用武学: {lvls}")
                elif eff == "七生":
                    if any(x in {"心", "道"} for x in lvls) or lvls.count("意") > 2:
                        errors.append(f"{rel_bio} (七生) exceeds max 2×意 ceiling in 使用武学: {lvls}")
                elif eff == "八生":
                    if "道" in lvls or lvls.count("心") > 1:
                        errors.append(f"{rel_bio} (八生) exceeds max 1×心 ceiling in 使用武学: {lvls}")
                elif eff == "玄一":
                    if "道" in lvls or lvls.count("心") > 2:
                        errors.append(f"{rel_bio} (玄一) exceeds max 2×心 ceiling in 使用武学: {lvls}")
                elif eff == "玄二":
                    if lvls.count("道") > 1:
                        errors.append(f"{rel_bio} (玄二) exceeds max 1×道 ceiling in 使用武学: {lvls}")
                elif eff == "玄三":
                    if lvls.count("道") > 2:
                        errors.append(f"{rel_bio} (玄三) exceeds max 2×道 ceiling in 使用武学: {lvls}")
                elif eff == "天楼":
                    if lvls.count("道") > 3:
                        errors.append(f"{rel_bio} (天楼) exceeds max 3×道 ceiling in 使用武学: {lvls}")
            if re.search(r"未开脉[（(](?:初入|稳固|圆满)[）)]", text):
                errors.append(f"{rel_bio} has forbidden substage (初入/稳固/圆满) on 未开脉")
            if m_realm:
                rv = m_realm.group(1).strip()
                if re.match(r"^(?:[一二三四五六七八]生|玄[一二三]|天楼)", rv) and not re.search(r"[（(](?:初入|稳固|圆满)[）)]", rv):
                    errors.append(f"{rel_bio} missing substage (初入/稳固/圆满) on 1..12 realm: {rv}")
            check_banned_in_text(text, rel_bio, errors)

    for prov, names in expected_personalities.items():
        for name in names:
            poly_heart = ROOT / "Source" / "Polyphony" / prov / f"心相_{name}.txt"
            poly_legacy = ROOT / "Source" / "Polyphony" / prov / f"人物性情_{name}.txt"
            char_p = ROOT / "Source" / "Character" / prov / f"人物性情_{name}.txt"
            if poly_heart.exists():
                using_poly = True
                p = poly_heart
                wrap_tag = f"心相_{name}"
            elif poly_legacy.exists():
                using_poly = True
                p = poly_legacy
                wrap_tag = f"人物性情_{name}"
            else:
                using_poly = False
                p = char_p
                wrap_tag = f"人物性情_{name}"
            rel_tag = f"Polyphony/{prov}/{p.name}" if using_poly else f"{prov}/{p.name}"
            if not p.exists():
                errors.append(f"Missing 心相/人物性情 file: {prov}/{p.name}")
                continue
            pers_count += 1
            text = p.read_text(encoding="utf-8")
            if f"<{wrap_tag}>" not in text or f"</{wrap_tag}>" not in text:
                errors.append(f"{rel_tag} missing <{wrap_tag}> wrapper tags")
            if re.search(r"mbti", text, re.I):
                errors.append(f"{rel_tag} contains obsolete MBTI label")
            if "@@private" not in text or "stat_data.人物" not in text:
                errors.append(f"{rel_tag} missing @@private or stat_data.人物 guard")
            is_voice = using_poly or ("【履历自述" in text) or ("【声部一·日常互动】" in text)
            compact_voice_names = {
                "明心", "魏长风", "李空厌", "姜无断",
                "戚承霆", "糖芽儿", "温行舟", "唐无漪",
                "张梦白", "叶守阳",
                "曹寂", "白衡", "摩诃寂", "鲁川",
            }
            is_compact_voice = is_voice and (name in compact_voice_names)
            if is_voice:
                voice_pers_count += 1
                for required_section in (
                    "【基调】",
                    "【履历自述",
                    "【声部一·日常互动】",
                    "【声部二·日常心念】",
                    "【声部三·他者视角】",
                    "【声部四·演绎分寸】",
                ):
                    if required_section not in text:
                        errors.append(f"{rel_tag} missing voice-persona section: {required_section}")
                if not is_compact_voice:
                    if "【当前阶段声部" not in text:
                        errors.append(f"{rel_tag} missing 【当前阶段声部】 EJS blocks")
                    for stage_sub in ("阶段态", "阶段互动", "阶段心声"):
                        if not re.search(rf"-\s*{stage_sub}\s*[:：]", text):
                            errors.append(f"{rel_tag} missing stage voice field: {stage_sub}")
                    non_romance_bond_exempt = {
                        "戚晏", "李空厌", "魏长风", "戚明朗", "宋玄度",
                        "祝南星", "傅青萍", "戚承霆", "姜无断", "菱角儿",
                        "耿河", "徐小禾", "温小雪", "花映溪", "唐豆豆", "阮夭夭",
                    }
                    if name not in non_romance_bond_exempt:
                        for bond_kw in ("倾心", "定情", "结发"):
                            if bond_kw not in text:
                                errors.append(f"{rel_tag} missing romance/confidant _bond branch keyword: {bond_kw}")
                if "**" in text or "```" in text or re.search(r"(?m)^#{1,6}\s+", text):
                    errors.append(f"{rel_tag} contains forbidden Markdown syntax")
                for slang in voice_modern_slang:
                    if slang in text:
                        errors.append(f"{rel_tag} contains forbidden modern/2D slang: {slang}")
                min_len = 900 if is_compact_voice else 2200
                if len(text) < min_len:
                    errors.append(f"{rel_tag} voice persona too thin ({len(text)} chars < {min_len})")
            else:
                for required_section in ("基调:", "核心切面:", "语料切片:", "禁忌与边界:"):
                    if required_section not in text:
                        errors.append(f"{rel_tag} missing living-character section: {required_section}")
            if not is_compact_voice:
                for tier_marker in ("<= -21", "-20 ~ 20", "21 ~ 50", "51 ~ 100", "101 ~ 150", ">= 151"):
                    alt = tier_marker.replace("<=", "≤").replace(">=", "≥")
                    if tier_marker not in text and alt not in text:
                        errors.append(f"{rel_tag} missing standard affection tier: {tier_marker}")
            if re.search(r"未开脉[（(](?:初入|稳固|圆满)[）)]", text):
                errors.append(f"{rel_tag} has forbidden substage (初入/稳固/圆满) on 未开脉")
            check_banned_in_text(text, rel_tag, errors)

    # 6. Items/*.txt
    expected_items = [
        ("奇珍异药_血竭开脉丹.txt", "<奇珍异药_血竭开脉丹>"),
        ("奇珍异药_玄阙剑匣残契.txt", "<奇珍异药_玄阙剑匣残契>"),
        ("奇珍异艺_唐门机关傀儡.txt", "<奇珍异艺_唐门机关傀儡>"),
        ("世情秘闻_天地异兽考.txt", "<世情秘闻_天地异兽考>"),
        ("世情秘闻_国运与军煞大势.txt", "<世情秘闻_国运与军煞大势>"),
        ("世情秘闻_北患与天下大势.txt", "<世情秘闻_北患与天下大势>"),
        ("世情秘闻_山精鬼魅考.txt", "<世情秘闻_山精鬼魅考>"),
        ("世情秘闻_教坊司与烟花雅坊.txt", "<世情秘闻_教坊司与烟花雅坊>"),
        ("玄经详考_和光同尘.txt", "<玄经详考_和光同尘>"),
        ("玄经详考_长天.txt", "<玄经详考_长天>"),
        ("玄经详考_悲回风.txt", "<玄经详考_悲回风>"),
        ("玄经详考_风华玉碎.txt", "<玄经详考_风华玉碎>"),
        ("玄经详考_断江.txt", "<玄经详考_断江>"),
        ("玄经详考_杀菩提.txt", "<玄经详考_杀菩提>"),
        ("玄经详考_无生千机.txt", "<玄经详考_无生千机>"),
        ("玄经详考_紫微垣.txt", "<玄经详考_紫微垣>"),
        ("玄经详考_猎风沉舟.txt", "<玄经详考_猎风沉舟>"),
        ("玄经详考_止水.txt", "<玄经详考_止水>"),
        ("玄经详考_九婴.txt", "<玄经详考_九婴>"),
        ("玄经详考_曼陀罗.txt", "<玄经详考_曼陀罗>"),
        ("玄经详考_天狼劫.txt", "<玄经详考_天狼劫>"),
        ("玄经详考_拂心火.txt", "<玄经详考_拂心火>"),
        ("玄经详考_沧浪.txt", "<玄经详考_沧浪>"),
        ("玄经详考_一念枯荣.txt", "<玄经详考_一念枯荣>"),
        ("玄经详考_归墟.txt", "<玄经详考_归墟>"),
        ("玄经详考_落花辞.txt", "<玄经详考_落花辞>"),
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
        ("运劲详考_太和.txt", "<运劲详考_太和>"),
        ("运劲详考_半夏.txt", "<运劲详考_半夏>"),
        ("运劲详考_飞霜.txt", "<运劲详考_飞霜>"),
        ("运劲详考_回风引.txt", "<运劲详考_回风引>"),
        ("运劲详考_鲸吞.txt", "<运劲详考_鲸吞>"),
        ("运劲详考_扶摇.txt", "<运劲详考_扶摇>"),
        ("运劲详考_天策.txt", "<运劲详考_天策>"),
        ("运劲详考_紫河车.txt", "<运劲详考_紫河车>"),
        ("运劲详考_明德.txt", "<运劲详考_明德>"),
        ("运劲详考_春水.txt", "<运劲详考_春水>"),
        ("运劲详考_偃师.txt", "<运劲详考_偃师>"),
        ("运劲详考_乌头.txt", "<运劲详考_乌头>"),
        ("运劲详考_无常.txt", "<运劲详考_无常>"),
        ("运劲详考_牵机.txt", "<运劲详考_牵机>"),
        ("运劲详考_满江红.txt", "<运劲详考_满江红>"),
        ("运劲详考_关山月.txt", "<运劲详考_关山月>"),
        ("运劲详考_破阵子.txt", "<运劲详考_破阵子>"),
        ("运劲详考_一文字.txt", "<运劲详考_一文字>"),
        ("运劲详考_狼烟.txt", "<运劲详考_狼烟>"),
    ]
    items_dir = ROOT / "Source" / "World Lore" / "Items"
    item_count = 0
    checked_item_names: set[str] = set()
    for fname, tag in expected_items:
        p = items_dir / fname
        if not p.exists():
            errors.append(f"Missing item file: {fname}")
            continue
        checked_item_names.add(fname)
        item_count += 1
        text = p.read_text(encoding="utf-8")
        if tag not in text:
            errors.append(f"Items/{fname} missing XML wrapper {tag}")
        check_banned_in_text(text, f"Items/{fname}", errors)
    # Dynamically scan ALL remaining Items/*.txt (e.g. 武学详考 / 运劲详考 / 异兽详考 / 新增玄经与奇珍)
    for p in sorted(items_dir.glob("*.txt")):
        if p.name in checked_item_names:
            continue
        item_count += 1
        text = p.read_text(encoding="utf-8")
        tag = f"<{p.stem}>"
        if tag not in text:
            errors.append(f"Items/{p.name} missing XML wrapper {tag}")
        check_banned_in_text(text, f"Items/{p.name}", errors)

    # 7. Storylines/*/*.txt
    expected_storylines = {
        "襄州": ["玉华血药劫", "秋坪会剑趣", "潜龙清修辩"],
        "云滇": ["毒蛊天心", "盘虬茶马劫", "瘴海花影录"],
        "九华": ["断魄夜账", "绝壁僧楼案", "青灯醉狐录"],
        "杭州": ["金雀错牌", "雨夜空戏楼", "沧海焚舶_下"],
        "汴京": ["武成秋闱大比", "慈宁丹案", "御街弹藩录", "樊楼微服趣", "龙首开面局"],
        "秦川": ["冻蛟开匣", "凌霄问梅", "凌霄偷雪酿", "陈仓雪镖劫"],
        "巴蜀": ["天门千机试", "断丝画眉", "锦官火锅局", "悬棺古僵录"],
        "东越": ["潮生沉珠录", "嵊溪残碑", "百花琴劫", "万花洁癖劫", "沧海焚舶_上"],
        "燕云": ["鬼啸断粮案", "孤剑折沙", "瀚海焚香劫", "无头驼铃驿"],
        "徐海": ["赤草狼烟", "残剑问天", "画中绛衣魅"],
        "荆州": ["青螺净污局", "聚贤楚风会", "巴丘夜航录", "楚泽山鬼谣"],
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
            if re.search(r"(?:未开脉|[一二三四五六]生)[（(](?:初入|稳固|圆满)[）)]", text):
                errors.append(f"{prov}/{p.name} has forbidden substage (初入/稳固/圆满) on 0..6 realm")
            check_banned_in_text(text, f"Storylines/{prov}/{p.name}", errors)

    # 8. Atomic Schedules (21), Festivals (14), and Livelihoods (8)
    expected_schedules = [
        "日程_大景武举乡试.txt", "日程_汴京武成监秋闱会试.txt", "日程_大景文科春闱.txt",
        "日程_流年鉴放榜.txt", "日程_真武玉真开山招生.txt", "日程_移花仙宫花朝选徒.txt",
        "日程_丐帮端午聚贤收徒.txt", "日程_白帝阁重阳试剑招生.txt", "日程_唐门霜降外堂招匠.txt",
        "日程_书院春秋入院考.txt", "日程_门派年终大比.txt", "日程_金雀画舫孤坞大拍.txt",
        "日程_云滇端午百毒药市.txt", "日程_秦川暮霜雪市.txt",
        "日程_春水诗剑会.txt", "日程_祭海大典.txt", "日程_万寿大典.txt",
        "日程_少年潜龙会.txt", "日程_百工机巧会.txt", "日程_群侠论剑会.txt", "日程_边军秋猎.txt",
    ]
    expected_festivals = [
        "节日_除夕与春节.txt", "节日_上元灯会.txt", "节日_祭海神节.txt", "节日_花朝与清明.txt",
        "节日_浴佛法会.txt", "节日_万寿节.txt", "节日_端午节.txt", "节日_七夕节.txt",
        "节日_中元鬼节.txt", "节日_中秋节.txt", "节日_重阳节.txt",
        "节日_寒衣节.txt", "节日_冬至祭典.txt", "节日_腊八封剑.txt",
    ]
    expected_livelihoods = [
        "营生_镖师.txt", "营生_文士.txt", "营生_乐伶.txt", "营生_猎户.txt",
        "营生_海客.txt", "营生_缉盗.txt", "营生_游医.txt", "营生_行商.txt",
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
        check_banned_in_text(text, f"Schedules/{fname}", errors)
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
        check_banned_in_text(text, f"Festivals/{fname}", errors)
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
        check_banned_in_text(text, f"Livelihoods/{fname}", errors)

    # 8b. Rankings/*.txt (流年鉴三榜) + bio age/realm cross-check
    expected_rankings = [
        "流年鉴_虬榜.txt",
        "流年鉴_鸷榜.txt",
        "流年鉴_龑榜.txt",
    ]
    bio_index: dict[str, tuple[str, str]] = {}
    for prov, names in expected_bios.items():
        for name in names:
            poly_bp = ROOT / "Source" / "Polyphony" / prov / f"骨相_{name}.txt"
            bp = poly_bp if poly_bp.exists() else (ROOT / "Source" / "Character" / prov / f"人物详情_{name}.txt")
            if bp.exists():
                bt = bp.read_text(encoding="utf-8")
                am = re.search(r"年龄:\s*([^\n]+)", bt)
                rm = re.search(r"境界:\s*([^\n]+)", bt)
                bio_index[name] = (am.group(1).strip() if am else "", rm.group(1).strip() if rm else "")
    ranking_alias_to_bio = {"沈知白": "戚梦洲"}
    rank_count = 0
    rank_rows_checked = 0
    for fname in expected_rankings:
        p = ROOT / "Source" / "World Lore" / "Rankings" / fname
        if not p.exists():
            errors.append(f"Missing Ranking file: {fname}")
            continue
        rank_count += 1
        text = p.read_text(encoding="utf-8")
        tag = p.stem
        if f"<{tag}>" not in text or f"</{tag}>" not in text:
            errors.append(f"Rankings/{fname} missing <{tag}> wrapper tags")
        for md_name, md_pat in MARKDOWN_PATTERNS:
            if re.search(md_pat, text):
                errors.append(f"Rankings/{fname} contains Markdown ({md_name})")
        if re.search(r"未开脉[（(](?:初入|稳固|圆满)[）)]", text):
            errors.append(f"Rankings/{fname} has forbidden substage on 未开脉")
        check_banned_in_text(text, f"Rankings/{fname}", errors)
        for ln in text.splitlines():
            m_row = re.match(r"^\s*-\s*(?:第[^:：]+[:：]\s*)?([^｜]+?)\s*｜\s*(\d+)岁\s*｜\s*([^｜]+?)\s*｜", ln)
            if not m_row:
                continue
            r_name, r_age, r_realm = m_row.group(1).strip(), m_row.group(2).strip(), m_row.group(3).strip()
            bio_key = ranking_alias_to_bio.get(r_name, r_name)
            if bio_key not in bio_index:
                errors.append(f"Rankings/{fname} lists unknown character: {r_name}")
                continue
            b_age_raw, b_realm_raw = bio_index[bio_key]
            rank_rows_checked += 1
            am_num = re.search(r"(\d+)", b_age_raw)
            if am_num and am_num.group(1) != r_age:
                errors.append(f"Rankings/{fname} age mismatch for {r_name}: board={r_age} vs bio={b_age_raw}")
            if r_realm not in b_realm_raw:
                errors.append(f"Rankings/{fname} realm mismatch for {r_name}: board={r_realm} vs bio={b_realm_raw}")

    # 8c. SecretRealms/*.txt (8 standalone pure-wuxia exploration sites)
    expected_realms = [
        "秘境_襄州潜龙古洞.txt",
        "秘境_荆州洞庭沉兵礁.txt",
        "秘境_江南太湖雾隐残阁.txt",
        "秘境_巴蜀剑门悬棺古栈.txt",
        "秘境_秦川冻蛟古碑林.txt",
        "秘境_燕云黑沙古烽燧.txt",
        "秘境_云滇盘虬古药窟.txt",
        "秘境_东越鬼哭沉舟崖.txt",
        "秘境_杭州西湖残花沉舫.txt",
    ]
    realm_count = 0
    for fname in expected_realms:
        p = ROOT / "Source" / "World Lore" / "SecretRealms" / fname
        if not p.exists():
            errors.append(f"Missing SecretRealm file: {fname}")
            continue
        realm_count += 1
        text = p.read_text(encoding="utf-8")
        tag = p.stem
        if f"<{tag}>" not in text or f"</{tag}>" not in text:
            errors.append(f"SecretRealms/{fname} missing <{tag}> wrapper tags")
        if re.search(r"未开脉[（(](?:初入|稳固|圆满)[）)]", text):
            errors.append(f"SecretRealms/{fname} has forbidden substage on 未开脉")
        check_banned_in_text(text, f"SecretRealms/{fname}", errors)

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
        check_banned_in_text(text, f"MVU/{fname}", errors)

    # 10. 武成监·藏兵阁三层分册一致性与零违禁词校验
    import sys as _sys
    _scripts_dir = str(ROOT / "scripts")
    if _scripts_dir not in _sys.path:
        _sys.path.insert(0, _scripts_dir)
    import build_wucheng_catalog as _wc
    wc_texts, wc_stats = _wc.build_catalog_texts()
    wc_count = 0
    for stem, cpath, *_ in _wc.CATALOG_SPECS:
        if not cpath.exists():
            errors.append(f"Missing 武成监 catalog: {cpath.relative_to(ROOT)} (run scripts/build_wucheng_catalog.py)")
            continue
        actual = cpath.read_text(encoding="utf-8")
        if actual != wc_texts[stem]:
            errors.append(f"Out-of-sync 武成监 catalog: {cpath.relative_to(ROOT)} (run scripts/build_wucheng_catalog.py)")
        if f"<{stem}>" not in actual or f"</{stem}>" not in actual:
            errors.append(f"{cpath.relative_to(ROOT)} missing <{stem}> wrapper tags")
        for md_name, md_pat in MARKDOWN_PATTERNS:
            if re.search(md_pat, actual):
                errors.append(f"Factions/汴京/{cpath.name} contains Markdown formatting ({md_name})")
        check_banned_in_text(actual, f"Factions/汴京/{cpath.name}", errors)
        wc_count += 1

    if errors:
        for e in errors:
            print(f"[FAIL] {e}")
        return 1

    print(f"[PASS] Overview ({len(expected_overview)}) & Rules ({len(expected_rules)}): pure XML/YAML, zero Markdown.")
    print(f"[PASS] data/武学_襄州.json: {len(skills)} original skills verified.")
    print(f"[PASS] 势力人名: {len(expected_rosters)} rosters verified.")
    print(f"[PASS] 势力详情: {faction_count} standard factions across {len(expected_factions)} provinces verified.")
    print(f"[PASS] 藏兵阁三层分册: {wc_count} catalogs ({wc_stats['dedup']} 门: 一层 {wc_stats['f1']} / 二层 {wc_stats['f2']} / 三层 {wc_stats['f3']}) synced & verified.")
    print(f"[PASS] 骨相/详情 & 心相/性情: {bio_count} bios ({poly_bio_count} 新版骨相) + {pers_count} 心相/性情 files verified ({voice_pers_count} 新版心相 + {pers_count - voice_pers_count} 旧版五段式).")
    print(f"[PASS] 流年鉴三榜: {rank_count} boards ({rank_rows_checked} roster rows cross-checked against bios).")
    print(f"[PASS] 独立秘境: {realm_count} standalone secret realms verified.")
    print(f"[PASS] 奇珍玄经神兵运劲: {item_count} atomic item entries verified.")
    print(f"[PASS] 剧情线: {story_count} storyline entries verified (all single-active locked & settled).")
    print(f"[PASS] 日程/节日/营生: {sched_count} schedules + {fest_count} festivals + {live_count} livelihoods verified.")
    print(f"[PASS] MVU 变量层: {mvu_count} core MVU files verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
