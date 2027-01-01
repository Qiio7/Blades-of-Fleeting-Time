"""Compile Source/ worldbook + 5 auto-generated @@generate_before activewi Leaf-Dispatchers
into SillyTavern World Info JSON (`build/刀剑遣流年_世界书.json`).

Dual-Channel Zero-Duplication Architecture (inspired by 大凉龙虎传 v4.2):
  1. Constant Core Backbone (`constant: true, disable: false, key: []`):
       * 3 core Overview entries + 4 core Rules + 3 active MVU entries
       * [initvar]变量初始化 (`constant: true, disable: true, key: []`, loaded once on chat init)
  2. Precision Native Green-Key Entries (`constant: false, disable: false, matchWholeWords: false, scanDepth: 2`):
       * ZERO artificial `__leaf__` keys!
       * Every lore entry (280 bios, 46 factions, 12 regions + overview, 64 items/weapons/xuanjing/yunjin,
         4 ranking/villain boards, 8 standalone secret realms, 8 livelihoods, 21 schedules, 14 festivals,
         41 storylines, 9 green overviews, 20 green rules/frontend specs) carries curated, low-noise
         Chinese keywords so natural conversation always hits the right entry without false-trigger noise.
       * Bidirectional anti-recursion (`excludeRecursion: true, preventRecursion: true`).
  3. State-Gated Empty-Key Entries (`constant: false, disable: false, key: []`):
       * 94 `人物性情_*`, 12 `势力人名_*`, 2 `世界观_境界表现_*` — NEVER triggered by casual name mentions
         or dead/off-scene NPCs; activated strictly by the 5 `@@generate_before` leaf dispatchers via `activewi()`.
  4. 5 `@@generate_before` Leaf-Dispatchers (`constant: true, disable: true, key: []`):
       * Run in ST-Prompt-Template's pre-generation hook and call `await activewi(entryName, true)`
         to activate entries directly in SillyTavern's native WI set (zero duplicate injection even when
         native keywords also match, and zero blank prompt noise!).
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import tempfile
from pathlib import Path

INCLUDE_POLYPHONY = os.environ.get("DJQLN_INCLUDE_POLYPHONY", "1") != "0"

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "Source"
OUT_PATH = ROOT / "build" / "刀剑遣流年_世界书.json"

PROVINCES = [
    "襄州", "云滇", "九华", "杭州", "汴京", "秦川",
    "巴蜀", "东越", "燕云", "徐海", "荆州", "江南",
]

# Province location keywords (for 区域详情_* native keys + region dispatcher fallback)
PROVINCE_LOC_KEYS: dict[str, list[str]] = {
    "襄州": ["襄州", "襄阳", "均州", "樊口", "伏牛关", "真武山", "玉华集", "潜龙峡", "朝阳岭", "伏牛山"],
    "云滇": ["云滇", "大理", "漱玉集", "罗梭关", "罗霄山", "劫花海", "盘虬岭", "茶马古驿"],
    "九华": ["九华", "池州", "栖凤集", "青阳村", "石佛禅寺", "紫云水榭", "修罗楼"],
    "杭州": ["杭州", "余杭", "钱塘", "清河坊", "衍圣书院", "临渊演武台", "西湖", "金雀画舫", "钱塘武庠", "醉月楼"],
    "汴京": ["汴京", "开封", "皇城", "朱仙镇", "通济渠", "相国寺", "琼华苑", "武成监", "司玄阁", "慈宁宫", "福宁殿", "樊楼", "教坊司", "云想雅院"],
    "秦川": ["秦川", "雍州", "崔氏", "陈仓", "暮霜集", "凌霄峰", "埋锋池", "论剑台", "苍雪林", "冻蛟岭", "白帝阁"],
    "巴蜀": ["巴蜀", "锦官城", "成都", "夔州", "自贡井", "剑门关", "天门山", "青城山", "断魂谷", "锦江", "冲霄峡", "苍葭村"],
    "东越": ["东越", "福州", "宁海", "桃源古集", "万花溪", "移花仙宫", "移花宫", "嵊溪", "鬼哭屿"],
    "燕云": ["燕云", "苍梧", "龙骧堡", "杨家峡", "绝尘镇", "风鸣碧洲", "荒沙古刹", "黑石村"],
    "徐海": ["徐海", "辽阳", "昭武关", "陶窑集", "赤草滩", "残剑轩", "黑狼帐", "古龙井"],
    "荆州": ["荆州", "江陵", "巴丘", "洞庭", "青螺泽", "潇湘集", "水陆州", "踏浪滩", "聚贤围"],
    "江南": ["江南", "姑苏", "叠翠茶岭", "四照书院", "云帆古渡", "太湖", "枫林镇", "惊雷堡", "素月医庐", "平江坊", "听雪坊"],
}

# High-specificity character aliases safe for native SillyTavern keywords
# (Excludes generic collision words like 太后/陛下/大师姐/三娘/明月/灵儿/红袖)
CHAR_NATIVE_ALIASES: dict[str, list[str]] = {
    "戚梦洲": ["沈知白", "沈掌院", "永宁长公主"],
    "李持盈": ["崇宁太后", "太后娘娘"],
    "戚晏": ["元狩天子"],
    "李空厌": ["公子阙"],
    "七时": ["绯夜玥"],
    "姜无断": ["姜大侠"],
    "阴重华": ["阴散人"],
    "戚承霆": ["燕云肃王"],
    "唐无漪": ["唐老太君"],
    "纪流徽": ["移花宫主", "纪宫主"],
    "容素弦": ["容长老", "素弦长老"],
    "冰清颐": ["冰师姐"],
    "岑清昼": ["岑师姐"],
    "辛小满": ["八袋女龙头"],
    "阿史那昭月": ["昭月郡主"],
    "李雾月": ["素月大夫", "白发女大夫"],
    "苏绛雪": ["鬼新娘"],
    "蓝彩蝶": ["蓝楼主"],
    "蓝玉蜓": ["灵蛇使"],
    "崔衡之": ["崔侍郎"],
    "鲁川": ["鲁帮主"],
    "莫寒江": ["莫阁主"],
    "叶守阳": ["叶掌教"],
    "楚寒枝": ["楚首座"],
    "孟川": ["孟山长"],
    "袁镇岳": ["袁山长"],
    "方济": ["方山长"],
    "秦岳": ["秦山长"],
    "裴青霓": ["冷面霓", "裴缉事"],
    "顾青篙": ["顾少当家"],
    "涂万顷": ["水蛟王"],
    "段尺": ["水底鬼尺"],
    "涂绯烟": ["芦花妖"],
    "彭黑蛟": ["黑蛟龙"],
    "邵清荷": ["巴丘玉算盘"],
    "莫小鱼": ["洞庭小鱼儿"],
    "甘三嫂": ["潇湘酒娘"],
    "巴红椒": ["巴辣椒"],
    "唐映雪": ["冷雪毒娘"],
    "花梦璃": ["曼陀使"],
    "段巴": ["老滇巴"],
    "乔三娘": ["乔掌柜"],
    "戚明玉": ["明玉郡主"],
    "孙铁砧": ["铁砧老爹"],
    "陆离": ["血观音", "陆大夫"],
    "长夜欢": ["温瓷", "隔雨轩"],
    "崔佩玖": ["肃王妃", "听梅小院"],
    "崔廷砚": ["清河居士"],
    "涂山小雀": ["小雀", "小雀姑娘", "酒蒙子狐妖"],
    "冯卿卿": ["绛衣牡丹图", "画中美人", "画魅"],
    "蘅芜": ["洞庭山鬼", "雾隐孤岛", "孤岛幽兰"],
}

# High-collision 2-char everyday-word character names: do NOT use bare everyday words as green keys!
# (When on-scene, 叶调度_人物与性情 ALWAYS activates them accurately via activewi.)
CHAR_KEY_OVERRIDES: dict[str, list[str]] = {
    "厉声": ["血影使厉声", "厉声使", "修罗楼厉声"],
    "枯枝": ["暗卫枯枝", "枯枝头领", "幽月楼枯枝"],
    "冷月": ["杀手冷月", "冷月头领", "幽月楼冷月"],
    "鲁莽": ["铁匠鲁莽", "关氏鲁莽", "刀盟鲁莽"],
}

# Faction extra short aliases (safe, specific)
FACTION_EXTRA_KEYS: dict[str, list[str]] = {
    "真武": ["真武山", "真武派", "紫霄宫"],
    "白帝阁": ["凌霄峰", "雪剑堂"],
    "移花仙宫": ["移花宫", "万花溪"],
    "蜀中唐门": ["唐门", "唐家堡"],
    "大景武成监": ["武成监", "藏兵阁"],
    "北元黑狼帐": ["黑狼帐", "金雕骑"],
    "娑罗教": ["西域娑罗教", "荒沙古刹"],
    "天风流": ["鬼哭屿", "东瀛倭寇"],
    "昭武镇西军": ["镇西军", "昭武关"],
    "肃王府玄甲军": ["肃王府", "玄甲军"],
    "蛰龙会": ["公子阙"],
    "洞庭芦花水寨": ["芦花水寨", "洞庭水匪"],
    "姑苏虞氏": ["叠翠茶庄"],
    "河洛李氏": ["国舅府"],
    "惊雷残脉": ["惊雷堡", "听雨扇铺"],
    "陈仓铁马局": ["铁马局"],
    "江陵荆楚武庠": ["荆楚武庠"],
    "闽海潮生帮": ["潮生帮"],
    "自贡井盐帮": ["井盐帮"],
    "赤草关东刀盟": ["关东刀盟"],
    "雍州崔氏": ["关中崔氏", "关陇崔氏", "雍州崔府"],
}

# Core constant overview & rules (lightweight backbone always active)
CONSTANT_OVERVIEWS = {
    "世界观_武道十三境总纲",
    "世界观_武学与兵装品评",
    "世界观_大景世情与物价",
}
CONSTANT_RULES = {
    "规则_扮演与文风",
    "前端规范_正文输出格式",
    "规则_反全知与隐匿",
    "规则_时序与剧情",
    "规则_人情与相处",
    "规则_后台思维链与自检准则",
}

# Precision native keywords for green Overview entries (state-only 境界表现 has [])
GREEN_OVERVIEW_KEYS: dict[str, list[str]] = {
    "世界观_境界表现_下中段": [],
    "世界观_境界表现_上段与玄门": [],
    "世界观_大景行政与科举": ["三省六部", "科举", "春闱", "会试", "进士", "按察使", "布政使", "行政区划", "州县官制", "府衙审案"],
    "世界观_大景朝廷与官场": ["朝堂", "官场", "御史台", "内侍省", "外戚", "弹劾", "司玄阁", "慈宁宫", "福宁殿"],
    "世界观_戚氏皇室谱系": ["皇室", "戚氏", "先帝", "景武宗", "宗室", "肃王", "长公主", "崇宁太后", "元狩天子", "皇室谱系", "皇室辈分", "皇室排行"],
    "世界观_大景武制与武庠": ["武庠", "武成监", "武举", "边军", "卫所", "军制", "秋闱会试"],
    "世界观_大景百年编年史": ["编年史", "开国", "景太祖", "十年前", "二十年前", "惊雷堡血案", "赤阳魔宗", "先帝暴崩", "旧朝", "大景历史", "景朝历史", "前朝旧事"],
    "世界观_大景周边与塞外势力总览": ["塞外", "域外", "北元", "黑狼帐", "娑罗教", "天风流", "鬼哭屿", "倭寇", "茶马互市", "边防", "海防"],
    "世界观_大景武道现状与名兵玄经归属": ["传世神兵", "神兵谱", "神兵归属", "玄经归属", "镇宗玄经", "上五门", "武道现状", "武道格局", "天下神兵", "天下名兵"],
}

# Precision native keywords for green Rules & Frontend specs (zero noisy 1-char words!)
GREEN_RULE_KEYS: dict[str, list[str]] = {
    "规则_战力与交锋": ["交手", "拔剑", "拔刀", "拔刃", "挥剑", "挥刀", "抽刀", "出枪", "飞镖", "出招", "出掌", "扑来", "杀向", "刺去", "劈落", "劈向", "刺向", "格开", "抢攻", "过招", "拆招", "偷袭", "突袭", "奇袭", "制伏", "擒拿", "封穴", "点穴", "围攻", "合围", "围杀", "混战", "突围", "约战", "对决", "/切磋(?!(?:一下|一番|下)?(?:琴|棋|书|画|医|药|毒|算|茶|诗|词))/u", "擂台", "死斗", "格挡", "厮杀", "搏杀", "迎战", "截杀", "破壁", "对招"],
    "规则_境界与破境": ["突破", "破境", "破关", "冲关", "冲脉", "压实", "走火", "破芽", "幕间", "闭关", "岔脉", "洗脉", "走火入魔", "运劲", "玄经", "练功", "吐纳", "调息", "丹田", "经脉", "叩玄", "真试锋"],
    "规则_伤病与救治": ["受伤", "内伤", "重伤", "轻伤", "中伤", "中毒", "解毒", "疗伤", "止血", "包扎", "流血", "跌打", "金疮药", "医馆", "抓药", "大夫", "郎中", "针灸", "正骨", "洗脉", "辟瘴", "暗疾", "吐血", "经脉受损"],
    "规则_经济与生计": ["银子", "银两", "白银", "碎银", "铜钱", "盘缠", "赏银", "酬银", "物价", "赊账", "房钱", "诊金", "工钱", "结账", "赌坊", "押大", "押小", "行市", "当铺", "钱庄", "打尖", "雇车", "雇船", "买药", "跑镖", "营生", "委托榜", "暗市"],
    "规则_谈婚论嫁与深层情谊": ["提亲", "成亲", "拜堂", "婚约", "婚嫁", "婚姻", "明媒正娶", "媒人", "结发", "定情", "倾心", "纳妾", "私定终身", "道侣", "修罗场", "聘礼", "六礼", "喜酒", "心悦", "表白", "吃醋", "嫁娶"],
    "规则_门派内部与师承": ["拜师", "拜入师门", "入宗", "门规", "俸禄", "月俸", "真传考核", "升职", "门内考核", "传功", "叛门", "退门", "逐出师门", "门派大比", "宗门任务", "藏经阁", "执法堂"],
    "规则_通缉与追杀": ["通缉", "海捕", "海捕文书", "州捕", "县缉", "衙门拿人", "捕快", "杀官", "劫狱", "追杀", "追兵", "逃亡", "仇家", "司玄阁拿人", "玄字勘合", "画影图形", "销案"],
    "规则_势力与外交": ["结盟", "同盟", "联姻", "敌对", "灭门", "火并", "宣战", "谈判", "和谈", "议和", "外交", "抢地盘", "截货", "拜山", "递帖", "调停", "势力约战", "势力关系", "势力演变", "血海深仇", "势同水火", "守望相助", "同气连枝"],
    "规则_江湖声望与流年鉴": ["流年鉴", "龑榜", "鸷榜", "虬榜", "修册", "风云榜", "潜龙榜", "名宿榜", "玄门谱", "榜单", "开榜", "查榜", "评榜", "榜首", "榜上", "江湖绰号", "说书人", "评书", "声望", "名气", "名声", "名震一方", "扬名", "上榜", "邸报", "江湖录", "名号"],
    "规则_奇遇险地与天材地宝": ["奇遇", "险地", "秘境", "古洞", "洞府", "遗迹", "试炼", "传承", "宝藏", "天材地宝", "老参", "异草", "雪莲", "挖宝", "暗窟", "沉船", "碑林"],
    "规则_随机人物与小势力生成": ["随机人物", "路人", "过客", "无名小卒", "山贼", "土匪", "散人", "喽啰", "遭遇战", "江湖客", "陌生武者", "小帮派", "新帮派", "小门派", "江湖小派", "无名小派", "小武馆", "黑店", "路边打听"],
    "规则_NPC动态成长与传闻": ["传闻", "听风", "茶楼打听", "打听消息", "打听近况", "江湖风声", "江湖近况", "故人近况", "重逢", "数月后", "半年后", "一年后", "说书人"],
    "规则_招式领悟与悟机": ["悟机", "领悟度", "招式领悟", "破招", "研武", "拆招", "磨招", "切磋", "喂招", "指点", "试剑", "演武", "练功", "演练", "对练", "感悟", "剑意", "刀意", "拳意", "枪意", "掌意", "招意", "顿悟", "悟道", "自创武学", "自创招式"],
    "规则_玄经运劲推演与自创": ["自创运劲", "自创玄经", "推演运劲", "推演玄经", "运劲法门", "叩玄鼎炉", "重编经脉", "拆经下放", "破笼之路", "开山证经", "玄经来历", "玄经起源", "百廿八脉", "128脉", "束气导刃", "无名功法", "无名秘籍", "补全残篇"],
    "规则_开宗立派与堂口经营": ["开宗立派", "开山立派", "自立门户", "建派", "立宗", "立派", "创派", "开宗", "门派成立", "招收弟子", "招徒", "掌门议事", "立匾", "踢馆", "束脩"],
    "规则_江湖盛会与节庆运作": ["灯会", "庙会", "祭海", "万寿大典", "浴佛", "诗剑会", "潜龙会", "论剑会", "论武", "比武", "试剑", "大比", "秋猎", "机巧会", "大拍", "武举", "盛会"],
    "规则_匪患与剿匪悬赏": ["匪患", "剿匪", "匪徒", "山匪", "水匪", "水寇", "盗匪", "马匪", "沙盗", "海寇", "海盗", "匪寨", "匪首", "劫镖", "拔寨", "揭榜", "缉盗", "赏银", "海捕", "土匪寨"],
    "前端规范_节庆盛会卷轴": ["灯会", "庙会", "祭海大典", "诗剑会", "潜龙会", "论剑会", "论武", "比武", "试剑", "大比", "秋猎", "机巧会", "佳节", "盛会"],
    "前端规范_令谕悬赏告示": ["告示", "悬赏", "榜文", "放榜", "皇榜", "令谕", "海捕", "通缉", "招生", "招匠", "开山立派"],
    "前端规范_门派事务令喻": ["晋升", "授职", "升任", "收徒", "门规处置", "逐出山门", "清理门户", "执法堂", "宗门大会", "门派议事", "掌门令", "长老任免"],
    "前端规范_营生雅艺牌": ["走镖", "押镖", "润笔", "评弹", "弹唱", "打猎", "采药", "出海", "海客", "缉盗", "游医", "坐堂", "行商", "贩货"],
    "前端规范_结义情定红笺": ["结义", "金兰", "定情", "拜堂", "成亲", "结发", "婚约", "私定终身", "红笺", "生死之交"],
}

# Precision native keywords for Items that could otherwise collide with everyday words (e.g. 元狩/雪霁/玉露/素弦/龙骧/归尘)
ITEM_NATIVE_KEY_OVERRIDES: dict[str, list[str]] = {
    "传世神兵_元狩": ["元狩剑", "元狩御剑", "天子御剑"],
    "传世神兵_太白": ["太白剑", "神兵太白", "岑清昼佩剑", "《太白》"],
    "传世神兵_归尘": ["乌木玉尺", "归尘尺", "神兵归尘"],
    "传世神兵_斩胡": ["斩胡刀", "重陌刀", "斩胡陌刀"],
    "传世神兵_断魄": ["断魄刃", "断魄短刃", "修罗断魄"],
    "传世神兵_沧溟": ["沧溟剑", "无锋古剑", "沧溟破涛"],
    "传世神兵_照夜": ["照夜枪", "亮银枪", "杨家照夜"],
    "传世神兵_玉露": ["玉露笛", "神兵玉露", "碧玉笛"],
    "传世神兵_素弦": ["素弦琴", "焦尾琴", "古琴素弦"],
    "传世神兵_镇泽": ["镇泽杖", "碧竹杖", "打狗竹杖"],
    "传世神兵_雪霁": ["雪霁剑", "名剑雪霁"],
    "传世神兵_静渊": ["静渊剑", "名剑静渊"],
    "传世神兵_龙骧": ["龙骧枪", "神兵龙骧"],
    "传世神兵_墨鲤与千机": ["墨鲤", "千机匣", "灵傀墨鲤"],
    "传世神兵_太阿剑胚": ["太阿剑胚", "太阿剑", "玄阙剑匣"],
    "传世奇珍_无相阙": ["无相阙", "冰玉面具"],
    "传世奇珍_绛雪红玉簪": ["绛雪红玉簪", "红玉簪"],
    "传世奇珍_子母同心圣蛊": ["子母同心圣蛊", "同心圣蛊"],
    "传世奇珍_龟息假死散": ["龟息假死散", "龟息散"],
    "传世奇珍_清心戒": ["清心戒"],
    "世情秘闻_北患与天下大势": ["天下大势", "北元南下", "肃王谋反", "北疆告急", "烽火南燃"],
    "世情秘闻_国运与军煞大势": ["国运", "军煞", "望气", "龙气", "皇城压玄"],
    "世情秘闻_天地异兽考": ["天地异兽", "山海异兽", "异兽录", "山海异兽录", "天下异兽", "异兽", "坐骑与伴兽"],
    "异兽详考_螭吻": ["螭吻", "古冻蛟", "冻蛟冰渊", "寒渊古螭", "镇渊异兽"],
    "异兽详考_驺吾": ["驺吾", "镇国仁兽", "琼华禁苑", "皇城禁苑", "皇家瑞兽", "宫变护驾"],
    "异兽详考_驳": ["山海驳", "独角白驳", "白驳", "岑清昼坐骑", "白帝阁异兽"],
    "异兽详考_旋龟": ["旋龟", "紫霄古潭", "真武古兽", "镇山古龟"],
    "异兽详考_夫诸": ["夫诸", "四角白鹿", "万花溪神鹿", "移花宫灵鹿"],
    "异兽详考_天狗": ["山海天狗", "御凶天狗", "白首天狗", "白首老犬", "丐帮老犬"],
    "异兽详考_钦原": ["钦原", "毒樟树巅", "五毒毒蜂", "山海毒蜂"],
    "异兽详考_毕方": ["毕方", "衔火奇禽", "一足赤鹤", "炎谷奇禽"],
    "异兽详考_狰": ["山海狰", "五尾一角", "章莪赤豹", "塞外赤豹", "石击异兽"],
    "异兽详考_乘黄": ["乘黄", "白狐神骏", "背角神骏", "荒原神骏"],
    "世情秘闻_教坊司与烟花雅坊": ["教坊司", "樊楼", "云想雅院", "醉月楼", "听雪坊", "花魁", "清倌", "勾栏"],
    "世情秘闻_山精鬼魅考": ["山精", "鬼魅", "狐妖", "画魅", "艳鬼", "僵尸", "古僵", "悬棺", "阴灵", "鬼煞", "冥婚", "红轿", "鬼新娘", "中元鬼市"],
    "玄经详考_落花辞": ["落花辞", "惜梦旧主"],
    "玄经详考_修罗": ["《修罗》", "修罗玄经"],
    "玄经详考_潜渊": ["《潜渊》", "潜渊玄功"],
    "玄经详考_无明剑录": ["无明剑录", "扶桑古剑道"],
    "武学详考_孤峰断云十三剑": ["孤峰断云十三剑", "孤峰十三剑"],
    "武学详考_龙骧铁骑冲阵势": ["龙骧铁骑冲阵势", "龙骧冲阵势"],
    "运劲详考_太和": ["《太和》", "真武太和"],
    "运劲详考_飞霜": ["《飞霜》", "白帝飞霜"],
    "运劲详考_霜刑": ["《霜刑》", "诏狱霜刑"],
    "传世奇珍_冻蛟寒鳞护心甲": ["冻蛟寒鳞护心甲", "寒鳞护心甲"],
    "传世奇珍_沉香精钢无面素偶雏形": ["沉香精钢无面素偶雏形", "无面素偶", "沉香素偶"],
    "传世奇珍_蛰龙会双鱼总令": ["蛰龙会双鱼总令", "双鱼总令", "玄铁双鱼总令"],
    "传世奇珍_五毒圣坛避瘴玉坠": ["五毒圣坛避瘴玉坠", "避瘴玉坠"],
    "奇珍异药_东海全屿暗礁海图": ["东海全屿暗礁海图", "暗礁海图"],
    "奇珍异药_吴中水轮机括图残页": ["吴中水轮机括图残页", "水轮机括图"],
    "奇珍异药_前朝破甲机括残图": ["前朝破甲机括残图", "破甲机括残图"],
    "奇珍异药_青萍古剑": ["青萍古剑", "青萍剑", "崩口青萍"],
}

# Precision native keywords for Rankings (single-board queries wake ONLY that board; generic 排名/江湖录 never detonate all 3 boards)
RANKING_KEYS: dict[str, list[str]] = {
    "流年鉴_虬榜": ["虬榜", "流年鉴", "三榜", "查榜", "评榜", "潜龙榜", "风云榜"],
    "流年鉴_鸷榜": ["鸷榜", "流年鉴", "三榜", "查榜", "评榜", "名宿榜", "风云榜"],
    "流年鉴_龑榜": ["龑榜", "流年鉴", "三榜", "查榜", "评榜", "玄门谱", "玄门榜", "风云榜"],
}

# Precision native keywords for 8 standalone Secret Realms (never bare province names!)
SECRET_REALM_KEYS: dict[str, list[str]] = {
    "秘境_襄州潜龙古洞": ["潜龙古洞", "潜龙峡绝壁", "潜龙剑窟", "襄州秘境"],
    "秘境_荆州洞庭沉兵礁": ["洞庭沉兵礁", "沉兵礁", "鬼雾礁", "前朝沉船", "荆州秘境"],
    "秘境_江南太湖雾隐残阁": ["雾隐残阁", "太湖残阁", "水上荒阁", "江南秘境"],
    "秘境_巴蜀剑门悬棺古栈": ["悬棺古栈", "剑门悬棺", "石髓青芝", "巴蜀秘境"],
    "秘境_秦川冻蛟古碑林": ["冻蛟古碑林", "断剑碑林", "雪谷古碑", "秦川秘境"],
    "秘境_燕云黑沙古烽燧": ["黑沙古烽燧", "古烽燧", "前朝军备窖", "燕云秘境"],
    "秘境_云滇盘虬古药窟": ["盘虬古药窟", "古苗药窟", "古药窟", "云滇秘境"],
    "秘境_东越鬼哭沉舟崖": ["鬼哭沉舟崖", "沉舟崖", "前朝海图", "东越秘境"],
    "秘境_杭州西湖残花沉舫": ["残花沉舫", "西湖沉舫", "残花水坞", "荒荷深浦", "杭州秘境"],
}

# Precision native keywords for 21 Schedules
SCHEDULE_KEYS: dict[str, list[str]] = {
    "日程_万寿大典": ["万寿大典", "圣寿", "天子寿诞"],
    "日程_丐帮端午聚贤收徒": ["聚贤收徒", "丐帮收徒", "聚贤围大典"],
    "日程_书院春秋入院考": ["书院入院考", "入院考", "书院招考"],
    "日程_云滇端午百毒药市": ["百毒药市", "端午药市", "漱玉药市"],
    "日程_唐门霜降外堂招匠": ["外堂招匠", "唐门招匠", "霜降招匠"],
    "日程_大景文科春闱": ["文科春闱", "春闱", "礼部会试"],
    "日程_大景武举乡试": ["武举乡试", "武举", "州武试"],
    "日程_流年鉴放榜": ["流年鉴放榜", "春季放榜", "秋季放榜", "季末补录", "风云榜放榜", "放榜", "发榜", "开榜", "春榜", "秋榜", "三月初一", "九月初一"],
    "日程_少年潜龙会": ["少年潜龙会", "潜龙会", "潜龙试剑"],
    "日程_春水诗剑会": ["春水诗剑会", "诗剑会", "诗剑大会"],
    "日程_汴京武成监秋闱会试": ["武成监秋闱", "武会试", "秋闱会试"],
    "日程_白帝阁重阳试剑招生": ["白帝阁招生", "重阳试剑", "论剑台招生", "白帝阁试剑"],
    "日程_百工机巧会": ["百工机巧会", "机巧会"],
    "日程_真武玉真开山招生": ["开山招生", "真武招生", "玉真招生"],
    "日程_祭海大典": ["祭海大典", "祭海神"],
    "日程_秦川暮霜雪市": ["暮霜雪市", "雪市"],
    "日程_移花仙宫花朝选徒": ["花朝选徒", "移花选徒"],
    "日程_群侠论剑会": ["群侠论剑会", "论剑会", "论剑大会"],
    "日程_边军秋猎": ["边军秋猎", "秋猎大演"],
    "日程_金雀画舫孤坞大拍": ["孤坞大拍", "金雀大拍", "暗拍"],
    "日程_门派年终大比": ["年终大比", "门派大比", "宗门大比", "岁末大比"],
}

# Precision native keywords for 14 Festivals
FESTIVAL_KEYS: dict[str, list[str]] = {
    "节日_七夕节": ["七夕", "乞巧"],
    "节日_万寿节": ["万寿节", "圣寿节"],
    "节日_上元灯会": ["上元", "元宵", "灯会"],
    "节日_中元鬼节": ["中元", "鬼节", "放河灯"],
    "节日_中秋节": ["中秋", "赏月", "月饼"],
    "节日_冬至祭典": ["冬至", "冬至祭"],
    "节日_寒衣节": ["寒衣节", "送寒衣"],
    "节日_浴佛法会": ["浴佛", "佛诞"],
    "节日_祭海神节": ["祭海神节", "海神节", "妈祖祭"],
    "节日_端午节": ["端午", "龙舟", "粽子", "雄黄酒"],
    "节日_腊八封剑": ["腊八", "封剑", "腊八粥"],
    "节日_花朝与清明": ["花朝节", "清明", "踏青", "寒食"],
    "节日_重阳节": ["重阳", "登高", "茱萸"],
    "节日_除夕与春节": ["除夕", "守岁", "春节", "正月初一", "元日"],
}


def scope_ejs_entry(content: str) -> str:
    """Wrap any non-dispatcher EJS entry body in a lexical `{ ... }` block scope so
    concurrent entries compiled into one ST-Prompt-Template prompt can NEVER collide
    on top-level `const` / `let` identifiers (e.g. `_curState`, `_curPlot`, `_npcs`, `_m`).
    Preserves leading `@@...` decorator lines at line 1 as required by ST-Prompt-Template.
    """
    text = content.replace("\r\n", "\n")
    if "<%" not in text:
        return text
    lines = text.split("\n")
    decorators: list[str] = []
    idx = 0
    while idx < len(lines) and lines[idx].strip().startswith("@@"):
        decorators.append(lines[idx])
        idx += 1
    if any(d.strip() == "@@generate_before" for d in decorators):
        return text
    body = "\n".join(lines[idx:])
    scoped = "<%_ { _%>\n" + body + "\n<%_ } _%>"
    return ("\n".join(decorators) + "\n" + scoped) if decorators else scoped


def make_entry(
    uid: int,
    comment: str,
    content: str,
    *,
    constant: bool = False,
    disable: bool = False,
    order: int = 100,
    position: int = 0,
    depth: int = 4,
    role: int = 0,
    ignore_budget: bool = False,
    keys: list[str] | None = None,
    secondary_keys: list[str] | None = None,
    scan_depth: int | None = None,
) -> dict:
    final_keys = keys if keys is not None else []
    final_sec_keys = secondary_keys if secondary_keys is not None else []
    is_green_kw = (not constant) and bool(final_keys)
    return {
        "uid": uid,
        "key": final_keys,
        "keysecondary": final_sec_keys,
        "comment": comment,
        "content": scope_ejs_entry(content),
        "constant": constant,
        "vectorized": False,
        "selective": True,
        "selectiveLogic": 0,
        "addMemo": True,
        "order": order,
        "position": position,
        "disable": disable,
        "excludeRecursion": True,
        "preventRecursion": True,
        "delayUntilRecursion": False,
        "probability": 100,
        "useProbability": True,
        "depth": depth,
        "group": "",
        "groupOverride": False,
        "groupWeight": 100,
        "scanDepth": scan_depth if scan_depth is not None else (2 if is_green_kw else None),
        "caseSensitive": False if is_green_kw else None,
        "matchWholeWords": False if is_green_kw else None,
        "useGroupScoring": None,
        "automationId": "",
        "role": role,
        "ignoreBudget": ignore_budget,
        "sticky": 0,
        "cooldown": 0,
        "delay": 0,
    }


def compile_ejs_to_js_body(template: str) -> str:
    """Approximate EJS compilation of a single template into JS statements so `node --check`
    can verify both individual entries AND all entries concatenated into one shared prompt scope."""
    # Strip leading @@decorator lines
    lines = [ln for ln in template.replace("\r\n", "\n").split("\n") if not ln.strip().startswith("@@")]
    src = "\n".join(lines)
    parts: list[str] = []
    pos = 0
    for m in re.finditer(r"<%([_=-]?)([\s\S]*?)(_?)%>", src):
        if m.start() > pos:
            parts.append("__out += '';")
        tag_type = m.group(1)
        code = m.group(2)
        if tag_type in {"=", "-"}:
            parts.append(f"__out += ({code.strip() or 'undefined'});")
        else:
            parts.append(code)
        pos = m.end()
    if pos < len(src):
        parts.append("__out += '';")
    return "\n".join(parts)


def extract_ejs_code(template: str) -> str:
    """Extract JS from EJS template for syntax verification via node --check."""
    return (
        "async function __check(getvar, getwi, activewi, getChatMessages){\n"
        "let __out = '';\n"
        + compile_ejs_to_js_body(template)
        + "\n}\n"
    )


def build_dispatcher_region() -> str:
    loc_json = json.dumps(PROVINCE_LOC_KEYS, ensure_ascii=False, separators=(",", ":"))
    return f"""@@generate_before
<%_
{{ /* 叶调度_山河与人名：按当前所在州与主角境界，于生成前通过 activewi 精准点亮区域/人名/境界表现与边廷总览，本条自身不出一个字 */
  const _st = String(getvar('stat_data.所在.州', {{ defaults: '' }}) || '');
  const _loc = String(getvar('stat_data.所在.具体地点', {{ defaults: '' }}) || '');
  const _r = Number(getvar('stat_data.主角.境界.境', {{ defaults: 1 }}));
  const _locMap = {loc_json};
  let _prov = _st;
  if (!_prov || !_locMap[_prov]) {{
    for (const [p, ks] of Object.entries(_locMap)) {{
      if (ks.some(k => _loc.includes(k))) {{ _prov = p; break; }}
    }}
  }}
  const _on = async (name) => {{ try {{ await activewi(name, true); }} catch (e) {{}} }};
  if (_prov) {{
    await _on('区域详情_' + _prov);
    await _on('势力人名_' + _prov);
  }}
  await _on(_r >= 7 ? '世界观_境界表现_上段与玄门' : '世界观_境界表现_下中段');
  if (_prov === '汴京') {{
    await _on('世界观_大景朝廷与官场');
    await _on('世界观_戚氏皇室谱系');
  }}
  if (_prov === '燕云' || _prov === '徐海' || _prov === '东越') {{
    await _on('世界观_大景周边与塞外势力总览');
  }}
}} _%>"""


def build_dispatcher_characters(all_bios: dict[str, str], all_personas: dict[str, str]) -> str:
    bios_json = json.dumps(all_bios, ensure_ascii=False, separators=(",", ":"))
    personas_json = json.dumps(all_personas, ensure_ascii=False, separators=(",", ":"))
    comment = "叶调度_骨相与心相" if INCLUDE_POLYPHONY else "叶调度_人物与性情"
    return f"""@@generate_before
<%_
{{ /* {comment}：仅点亮【在场且存活】人物之详情与性情（心相/人物性情均无原生关键词，彻底杜绝离场/已死误触），本条自身不出一个字 */
  const _npcs = getvar('stat_data.人物', {{ defaults: {{}} }}) || {{}};
  const _bioEntries = {bios_json};
  const _heartEntries = {personas_json};
  const _aliasToCanon = {{ '沈知白': '戚梦洲', '小雀': '涂山小雀', '温瓷': '长夜欢', '公子阙': '李空厌', '绯夜玥': '七时' }};
  const _on = async (name) => {{ try {{ await activewi(name, true); }} catch (e) {{}} }};
  for (const [name, npc] of Object.entries(_npcs)) {{
    if (!npc || typeof npc !== 'object') continue;
    if (npc.在场 !== false && npc.生死 !== '已死') {{
      const canon = _aliasToCanon[name] || name;
      if (_bioEntries[canon]) await _on(_bioEntries[canon]);
      if (_heartEntries[canon]) await _on(_heartEntries[canon]);
    }}
  }}
}} _%>"""


def build_dispatcher_factions_items_livelihoods(
    factions: list[str],
    items: list[tuple[str, str]],
    livelihoods: list[tuple[str, str]],
) -> str:
    fac_json = json.dumps(factions, ensure_ascii=False, separators=(",", ":"))
    item_json = json.dumps(items, ensure_ascii=False, separators=(",", ":"))
    live_json = json.dumps(livelihoods, ensure_ascii=False, separators=(",", ":"))
    return f"""@@generate_before
<%_
{{ /* 叶调度_势力与器物营生：按主角/在场人物所属势力、随身武学兵刃行囊、天下大势与已入营生点亮对应条目，本条自身不出一个字 */
  const _factions = {fac_json};
  const _items = {item_json};
  const _lives = {live_json};
  const _hero = getvar('stat_data.主角', {{ defaults: {{}} }}) || {{}};
  const _bag = getvar('stat_data.行囊', {{ defaults: {{}} }}) || {{}};
  const _npcs = getvar('stat_data.人物', {{ defaults: {{}} }}) || {{}};
  const _trend = String(getvar('stat_data.江湖.天下大势', {{ defaults: '承平暗涌' }}) || '承平暗涌');
  const _seen = new Set();
  const _on = async (name) => {{
    if (_seen.has(name)) return;
    _seen.add(name);
    try {{ await activewi(name, true); }} catch (e) {{}}
  }};

  const _activeFactions = [String(_hero.势力 || '')];
  for (const npc of Object.values(_npcs)) {{
    if (npc && typeof npc === 'object' && npc.在场 !== false && npc.生死 !== '已死' && npc.势力) {{
      _activeFactions.push(String(npc.势力));
    }}
  }}
  const _facHaystack = _activeFactions.join(' ');
  for (const f of _factions) {{
    if (_facHaystack.includes(f)) await _on('势力详情_' + f);
  }}

  const _npcEquip = [];
  for (const npc of Object.values(_npcs)) {{
    if (npc && typeof npc === 'object' && npc.在场 !== false && npc.生死 !== '已死') {{
      _npcEquip.push(npc.运劲与玄经, npc.常用招式, npc.手持兵刃);
    }}
  }}
  const _equipText = JSON.stringify([_hero.武学, _hero.手持兵刃, _hero.护具衣物, _bag, _npcEquip]);
  for (const [entryName, kw] of _items) {{
    if (entryName === '世情秘闻_北患与天下大势') {{
      if (_trend !== '承平暗涌') await _on(entryName);
      continue;
    }}
    if (!kw || kw.length < 2) continue;
    const _hit = kw.length <= 2
      ? (_equipText.includes('"' + kw + '"') || _equipText.includes('《' + kw + '》'))
      : _equipText.includes(kw);
    if (_hit) await _on(entryName);
  }}

  const _myLives = _hero.营生 || {{}};
  for (const [entryName, varKey] of _lives) {{
    if (Object.hasOwn(_myLives, varKey)) await _on(entryName);
  }}
}} _%>"""


STORY_GATES = {
    # 0~5 生专属（低境上限锁死，防止高境/玄门一剑破局）
    "无头驼铃驿": {"min": 0, "max": 5},
    # 1 生及以上（新手友好 A 级 + 6 条 B 级轻趣线）
    "玉华血药劫": {"min": 1},
    "陈仓雪镖劫": {"min": 1},
    "聚贤楚风会": {"min": 1},
    "雨夜空戏楼": {"min": 1},
    "红轿冥婚夜": {"min": 1},
    "青灯醉狐录": {"min": 1},
    "画中绛衣魅": {"min": 1},
    "金雀错牌": {"min": 1},
    "素月看诊趣": {"min": 1},
    "秋坪会剑趣": {"min": 1, "req": ["玉华血药劫"]},
    "万花洁癖劫": {"min": 6, "any": ["嵊溪残碑", "百花琴劫"]},
    "锦官火锅局": {"min": 1, "any": ["天门千机试", "断丝画眉"]},
    "樊楼微服趣": {"min": 1, "any": ["慈宁丹案", "武成秋闱大比"]},
    "凌霄偷雪酿": {"min": 1, "any": ["残剑问天", "冻蛟开匣", "凌霄问梅"]},
    # 4 生及以上（中阶江湖线）
    "潜龙清修辩": {"min": 4},
    "孤剑折沙": {"min": 4},
    "鬼啸断粮案": {"min": 4},
    "巴丘夜航录": {"min": 4},
    "盘虬茶马劫": {"min": 4},
    "沧海焚舶_上": {"min": 4},
    "潮生沉珠录": {"min": 4},
    "烟柳叠翠劫": {"min": 4},
    "惊雷残图": {"min": 4},
    "断魄夜账": {"min": 4},
    "武成秋闱大比": {"min": 4},
    "青螺净污局": {"min": 4},
    "楚泽山鬼谣": {"min": 4},
    "断丝画眉": {"min": 4},
    "悬棺古僵录": {"min": 4},
    "凌霄问梅": {"min": 4},
    # 6 生及以上（重磅高烈度线，软联动为主、少数硬前置）
    "百花琴劫": {"min": 6},
    "绝壁僧楼案": {"min": 6},
    "瘴海花影录": {"min": 6},
    "天门千机试": {"min": 6},
    "沧海焚舶_下": {"min": 6, "req": ["沧海焚舶_上"], "notFailed": "沧海焚舶_上"},
    "毒蛊天心": {"min": 6},
    "冻蛟开匣": {"min": 6},
    "御街弹藩录": {"min": 6},
    "慈宁丹案": {"min": 6},
    "残剑问天": {"min": 6},
    "嵊溪残碑": {"min": 6},
    # 7 生及以上（北疆决战与全卡终局）
    "赤草狼烟": {"min": 7},
    "瀚海焚香劫": {"min": 7},
    "龙首开面局": {"min": 7, "clues": 2},
}

STORY_COOLDOWN_DAYS = 14


def build_dispatcher_storylines_schedules_festivals(
    story_by_prov: dict[str, list[str]],
    schedules: list[str],
    festivals: list[str],
) -> str:
    story_json = json.dumps(story_by_prov, ensure_ascii=False, separators=(",", ":"))
    gates_json = json.dumps(STORY_GATES, ensure_ascii=False, separators=(",", ":"))
    sched_json = json.dumps(schedules, ensure_ascii=False, separators=(",", ":"))
    fest_json = json.dumps(festivals, ensure_ascii=False, separators=(",", ":"))
    official_plots = sorted({p for lst in story_by_prov.values() for p in lst} | set(STORY_GATES.keys()))
    official_json = json.dumps(official_plots, ensure_ascii=False, separators=(",", ":"))
    return f"""@@generate_before
<%_
{{ /* 叶调度_剧情日程与节日：45 线官方白名单 + 硬境界门禁 + 结线后 {STORY_COOLDOWN_DAYS} 日冷却 + 单线互斥锁 + 暂停自动接入总闸 + 未起线不盲开条目，本条自身不出一个字 */
  const _officialPlots = new Set({official_json});
  const _normPlot = (raw) => {{
    let s = String(raw || '').trim();
    if (!s || s === '$__META_EXTENSIBLE__$') return '';
    s = s.replace(/^[《「『【]+|[》」』】]+$/g, '').trim().replace(/^剧情线_/, '').trim();
    return _officialPlots.has(s) ? s : '';
  }};
  const _rawCurPlot = String(getvar('stat_data.江湖.剧情线.当前', {{ defaults: '' }}) || '').trim();
  let _curPlot = _normPlot(_rawCurPlot);
  const _chatPauseRaw = getvar('djqln_pause_auto_plot', {{ defaults: null }});
  const _statPauseRaw = !!getvar('stat_data.江湖.剧情线.暂停自动接入', {{ defaults: false }});
  const _pauseAutoPlot = (_chatPauseRaw === true || _chatPauseRaw === false) ? _chatPauseRaw : _statPauseRaw;
  const _inCombat = !!getvar('stat_data.交锋.是否交锋', {{ defaults: false }});
  const _rawDone = getvar('stat_data.江湖.剧情线.已完成', {{ defaults: [] }});
  const _donePlots = (Array.isArray(_rawDone) ? _rawDone : []).filter((x) => x && x !== '$__META_EXTENSIBLE__$');
  const _rawTrig = getvar('stat_data.江湖.剧情线.已触发', {{ defaults: [] }});
  const _trigPlots = (Array.isArray(_rawTrig) ? _rawTrig : []).filter((x) => x && x !== '$__META_EXTENSIBLE__$');
  const _rawCooled = getvar('stat_data.江湖.剧情线.已计冷却线', {{ defaults: [] }});
  const _cooledPlots = (Array.isArray(_rawCooled) ? _rawCooled : []).filter((x) => x && x !== '$__META_EXTENSIBLE__$');
  const _endings = getvar('stat_data.江湖.剧情线.结局记录', {{ defaults: {{}} }}) || {{}};
  const _rawRealm = getvar('stat_data.主角.境界.境', {{ defaults: 1 }});
  const _realm = Number.isFinite(Number(_rawRealm)) ? Number(_rawRealm) : 1;
  const _st = String(getvar('stat_data.所在.州', {{ defaults: '' }}) || '');
  const _yNow = Number(getvar('stat_data.时序.年', {{ defaults: 2 }})) || 2;
  const _mNow = Number(getvar('stat_data.时序.月', {{ defaults: 3 }})) || 3;
  const _dNow = Number(getvar('stat_data.时序.日', {{ defaults: 1 }})) || 1;
  const _absDay = (_yNow - 1) * 360 + (_mNow - 1) * 30 + _dNow;
  let _lastEndDay = Number(getvar('stat_data.江湖.剧情线.上次结线日', {{ defaults: -999 }}));
  if (!Number.isFinite(_lastEndDay)) _lastEndDay = -999;

  const _storyByProv = {story_json};
  const _storyGates = {gates_json};
  const _schedules = {sched_json};
  const _festivals = {fest_json};
  const _on = async (name) => {{ try {{ await activewi(name, true); }} catch (e) {{}} }};
  const _set = (k, v) => {{ try {{ setvar('stat_data.' + k, v); }} catch (e) {{}} }};

  // 防 AI 瞎编假线名锁死官方调度器：非 45 条官方剧情线立即静默归空
  if (_rawCurPlot && _rawCurPlot !== _curPlot) {{
    _set('江湖.剧情线.当前', _curPlot);
  }}

  // 重摇自愈：若 chat 级防重摇开关与楼层 stat_data 不一致，先同步回 stat_data
  if ((_chatPauseRaw === true || _chatPauseRaw === false) && _statPauseRaw !== _pauseAutoPlot) {{
    _set('江湖.剧情线.暂停自动接入', _pauseAutoPlot);
  }}

  // 自动兜底：若当前线已记入已完成却忘了清空「当前」，自动归空
  let _justFinished = false;
  if (_curPlot && _donePlots.includes(_curPlot)) {{
    _curPlot = '';
    _set('江湖.剧情线.当前', '');
    _set('江湖.剧情线.空闲计数', 0);
    _justFinished = true;
  }}

  // 监测已完成列表新增项，实时落印 {STORY_COOLDOWN_DAYS} 日结线冷却起点（兼容旧存档）
  const _hasNewDone = _donePlots.some((p) => !_cooledPlots.includes(p));
  if (_hasNewDone || _justFinished) {{
    _lastEndDay = _absDay;
    _set('江湖.剧情线.上次结线日', _absDay);
    _set('江湖.剧情线.已计冷却线', _donePlots.slice());
    _set('江湖.剧情线.空闲计数', 0);
  }}

  const _daysSinceLast = _lastEndDay > -900 ? (_absDay - _lastEndDay) : 999;
  const _inCooldown = _daysSinceLast >= 0 && _daysSinceLast < {STORY_COOLDOWN_DAYS};

  const _cluePlots = ['断魄夜账', '金雀错牌', '冻蛟开匣', '惊雷残图', '沧海焚舶_下', '毒蛊天心', '御街弹藩录', '慈宁丹案'];
  const _clueCount = _cluePlots.filter((p) => _donePlots.includes(p)).length;

  const _isStoryEligible = (sName) => {{
    if (_donePlots.includes(sName)) return false;
    const g = _storyGates[sName];
    if (!g) return false;
    if (typeof g.min === 'number' && _realm < g.min) return false;
    if (typeof g.max === 'number' && _realm > g.max) return false;
    if (Array.isArray(g.req) && !g.req.every((x) => _donePlots.includes(x))) return false;
    if (Array.isArray(g.any) && !g.any.some((x) => _donePlots.includes(x))) return false;
    if (typeof g.clues === 'number' && _clueCount < g.clues) return false;
    if (g.notFailed) {{
      const _pe = String(_endings[g.notFailed] || '');
      if (_pe.includes('失手') || _pe.includes('断线') || _pe.includes('旁观')) return false;
    }}
    return true;
  }};

  const _folklorePlots = new Set(['红轿冥婚夜', '青灯醉狐录', '画中绛衣魅', '楚泽山鬼谣', '悬棺古僵录']);
  if (_curPlot) {{
    await _on('剧情线_' + _curPlot);
    if (_folklorePlots.has(_curPlot)) await _on('世情秘闻_山精鬼魅考');
    if (Number(getvar('stat_data.江湖.剧情线.空闲计数', {{ defaults: 0 }})) !== 0) {{
      _set('江湖.剧情线.空闲计数', 0);
    }}
  }} else if (!_pauseAutoPlot && !_inCombat && !_inCooldown) {{
    const _rawCands = [...(_storyByProv[_st] || [])];
    if (_st === '江南') {{
      if (!_rawCands.includes('沧海焚舶_下')) _rawCands.push('沧海焚舶_下');
      if (!_rawCands.includes('龙首开面局')) _rawCands.push('龙首开面局');
    }}
    const _eligible = _rawCands.filter(_isStoryEligible);
    const _idle = (Number(getvar('stat_data.江湖.剧情线.空闲计数', {{ defaults: 0 }})) || 0) + 1;
    _set('江湖.剧情线.空闲计数', _idle);

    let _picked = '';
    if (_eligible.length > 0 && _idle >= 3) {{
      const _prob = _idle === 3 ? 0.45 : (_idle === 4 ? 0.75 : 1.0);
      if (Math.random() < _prob) {{
        _picked = _eligible[Math.floor(Math.random() * _eligible.length)];
      }}
    }}

    if (_picked) {{
      _curPlot = _picked;
      _set('江湖.剧情线.当前', _picked);
      _set('江湖.剧情线.空闲计数', 0);
      if (!_trigPlots.includes(_picked)) {{
        const _nextTrig = _trigPlots.slice();
        _nextTrig.push(_picked);
        _set('江湖.剧情线.已触发', _nextTrig);
      }}
      await _on('剧情线_' + _picked);
      if (_folklorePlots.has(_picked)) await _on('世情秘闻_山精鬼魅考');
    }}
  }}

  const _liveScheds = getvar('stat_data.江湖.日程', {{ defaults: [] }}) || [];
  const _schedIdMap = {{
    'sched_jinque_q1': '日程_金雀画舫孤坞大拍',
    'sched_jinque_q2': '日程_金雀画舫孤坞大拍',
    'sched_jinque_q3': '日程_金雀画舫孤坞大拍',
    'sched_jinque_q4': '日程_金雀画舫孤坞大拍',
    'sched_shuyuan_spring': '日程_书院春秋入院考',
    'sched_shuyuan_autumn': '日程_书院春秋入院考',
    'sched_yihua': '日程_移花仙宫花朝选徒',
    'sched_wenke': '日程_大景文科春闱',
    'sched_fengyun_spring': '日程_流年鉴放榜',
    'sched_fengyun_autumn': '日程_流年鉴放榜',
    'sched_fengyun_summer_supp': '日程_流年鉴放榜',
    'sched_fengyun_winter_supp': '日程_流年鉴放榜',
    'sched_zhenwu': '日程_真武玉真开山招生',
    'sched_yundian_yaoshi': '日程_云滇端午百毒药市',
    'sched_gaibang': '日程_丐帮端午聚贤收徒',
    'sched_wuju_xiangshi': '日程_大景武举乡试',
    'sched_wuju_huishi': '日程_汴京武成监秋闱会试',
    'sched_baidi': '日程_白帝阁重阳试剑招生',
    'sched_tangmen': '日程_唐门霜降外堂招匠',
    'sched_qinchuan_xueshi': '日程_秦川暮霜雪市',
    'sched_sect_dabi': '日程_门派年终大比',
    'sched_wanshou': '日程_万寿大典',
    'sched_qianlonghui': '日程_少年潜龙会',
    'sched_shijianhui': '日程_春水诗剑会',
    'sched_jiqiaohui': '日程_百工机巧会',
    'sched_jihai': '日程_祭海大典',
    'sched_lunjianhui': '日程_群侠论剑会',
    'sched_qiulie': '日程_边军秋猎'
  }};
  const _hotScheds = (Array.isArray(_liveScheds) ? _liveScheds : [])
    .filter((s) => s && typeof s === 'object' && (s.状态 === '进行中' || (Number.isFinite(Number(s.距今天数)) && Number(s.距今天数) <= 3)) && (!s.州 || s.州 === '十二州' || s.州 === '所入宗门' || String(s.州).includes(_st)));
  const _schedSet = new Set(_schedules);
  for (const s of _hotScheds) {{
    const _sid = String(s.ID || s.id || '');
    const _nm = String(s.名称 || '');
    const _mapped = _schedIdMap[_sid];
    if (_mapped && _schedSet.has(_mapped)) {{
      await _on(_mapped);
      continue;
    }}
    for (const sc of _schedules) {{
      const _base = sc.replace(/^日程_/, '');
      if (_nm && (_nm.includes(_base.slice(0, 3)) || _base.includes(_nm.slice(0, 3)))) {{
        await _on(sc);
      }}
    }}
  }}
  const _festWindows = {{
    '节日_上元灯会': _mNow === 1 && _dNow >= 12 && _dNow <= 18,
    '节日_花朝与清明': (_mNow === 2 && _dNow >= 13 && _dNow <= 17) || (_mNow === 3 && _dNow >= 1 && _dNow <= 8),
    '节日_祭海神节': _mNow === 2 && _dNow >= 16 && _dNow <= 22,
    '节日_浴佛法会': _mNow === 4 && _dNow >= 6 && _dNow <= 10,
    '节日_万寿节': _mNow === 4 && _dNow >= 16 && _dNow <= 21,
    '节日_端午节': _mNow === 5 && _dNow >= 2 && _dNow <= 8,
    '节日_七夕节': _mNow === 7 && _dNow >= 5 && _dNow <= 9,
    '节日_中元鬼节': _mNow === 7 && _dNow >= 13 && _dNow <= 17,
    '节日_中秋节': _mNow === 8 && _dNow >= 12 && _dNow <= 18,
    '节日_重阳节': _mNow === 9 && _dNow >= 7 && _dNow <= 12,
    '节日_寒衣节': _mNow === 10 && _dNow >= 1 && _dNow <= 4,
    '节日_冬至祭典': _mNow === 11 && _dNow >= 18 && _dNow <= 25,
    '节日_腊八封剑': _mNow === 12 && _dNow >= 6 && _dNow <= 25,
    '节日_除夕与春节': (_mNow === 12 && _dNow >= 27) || (_mNow === 1 && _dNow <= 6)
  }};
  for (const fe of _festivals) {{
    if (_festWindows[fe]) await _on(fe);
  }}
}} _%>"""


def build_dispatcher_rules() -> str:
    return """@@generate_before
<%_
{ /* 叶调度_规则路由：按实时变量状态（交锋/伤势/破境条件/门派/通缉/待报突破/自建宗门/营生/进行中日程/结线余波/岁时节庆）精准点亮专项规则与前端规范，本条自身不出一个字 */
  const _inCombat = !!getvar('stat_data.交锋.是否交锋', { defaults: false });
  const _sect = String(getvar('stat_data.主角.势力', { defaults: '江湖散人' }) || '江湖散人');
  const _wanted = String(getvar('stat_data.主角.名号与通缉.通缉.等级', { defaults: '无' }) || '无');
  const _injuries = getvar('stat_data.主角.伤势', { defaults: [] }) || [];
  const _meridian = String(getvar('stat_data.主角.经脉.状态', { defaults: '通畅' }) || '通畅');
  const _realm = Number(getvar('stat_data.主角.境界.境', { defaults: 1 }));
  const _stage = String(getvar('stat_data.主角.境界.阶段', { defaults: '无' }) || '无');
  const _rawGoals = getvar('stat_data.主角.破境.目标条件', { defaults: [] });
  const _goals = (Array.isArray(_rawGoals) ? _rawGoals : []).filter((x) => x && x !== '$__META_EXTENSIBLE__$');
  const _npcs = getvar('stat_data.人物', { defaults: {} }) || {};
  const _pendingBt = Array.isArray(getvar('stat_data.主角.待报突破', { defaults: [] }))
    ? getvar('stat_data.主角.待报突破', { defaults: [] }) : [];
  const _selfSect = getvar('stat_data.主角.自建宗门', { defaults: null });
  const _myLives = getvar('stat_data.主角.营生', { defaults: {} }) || {};
  const _yNow = Number(getvar('stat_data.时序.年', { defaults: 2 })) || 2;
  const _mNow = Number(getvar('stat_data.时序.月', { defaults: 0 }));
  const _dNow = Number(getvar('stat_data.时序.日', { defaults: 0 }));
  const _title = String(getvar('stat_data.主角.名号与通缉.称号', { defaults: '' }) || '').trim();
  const _schedules = getvar('stat_data.江湖.日程', { defaults: [] }) || [];
  const _lastEndDayRaw = Number(getvar('stat_data.江湖.剧情线.上次结线日', { defaults: -999 }));
  const _lastEndDay = Number.isFinite(_lastEndDayRaw) ? _lastEndDayRaw : -999;
  const _provNow = String(getvar('stat_data.所在.州', { defaults: '' }) || '');
  const _locNow = String(getvar('stat_data.所在.具体地点', { defaults: '' }) || '');
  const _ownerSect = String(getvar('stat_data.所在.归属势力', { defaults: '' }) || '');
  const _hasLocalActiveSched = Array.isArray(_schedules) && _schedules.some(x => x && typeof x === 'object' && x.状态 === '进行中' && (!x.州 || x.州 === '十二州' || x.州 === '所入宗门' || String(x.州).includes(_provNow)));
  const _absDay = (_yNow - 1) * 360 + ((_mNow >= 1 ? _mNow : 3) - 1) * 30 + (_dNow >= 1 ? _dNow : 1);
  const _daysSincePlotEnd = _lastEndDay > -900 ? (_absDay - _lastEndDay) : 999;
  const _inPlotAftermath = _daysSincePlotEnd >= 0 && _daysSincePlotEnd <= 2;
  const _hasFameTitle = _title !== '' && _title !== '无名之辈';
  const _inSect = !['', '江湖散人', '散人', '独行'].includes(_sect);
  const _on = async (name) => { try { await activewi(name, true); } catch (e) {} };

  if (_inCombat) await _on('规则_战力与交锋');
  if (_injuries.length > 0 || _meridian !== '通畅') await _on('规则_伤病与救治');
  if (_inCombat || _realm === 0 || _stage === '圆满' || _meridian !== '通畅' || _goals.length > 0) await _on('规则_境界与破境');
  if (_inSect) {
    await _on('规则_门派内部与师承');
  }
  if (_wanted !== '无') {
    await _on('规则_通缉与追杀');
    await _on('前端规范_令谕悬赏告示');
  }
  if (_inCombat || _pendingBt.length > 0 || _hasLocalActiveSched) await _on('规则_招式领悟与悟机');
  const _hasCustomDeep = _pendingBt.some(s => /运劲|玄经|证经/.test(String(s || '')));
  if (_hasCustomDeep || ((_realm === 6 || _realm === 8) && (_stage === '圆满' || _goals.length > 0))) {
    await _on('规则_玄经运劲推演与自创');
  }
  if (_selfSect) {
    await _on('规则_开宗立派与堂口经营');
  }
  let _hasDeepBond = false;
  let _hasBondScrollNeed = false;
  for (const [k, npc] of Object.entries(_npcs)) {
    if (k === '$meta' || !npc || typeof npc !== 'object') continue;
    if (npc.在场 === false || npc.生死 === '已死') continue;
    const _fav = Number(npc.好感 || 0);
    const _bd = String(npc.情谊 || '无');
    if (_fav >= 75 || (_bd && _bd !== '无')) _hasDeepBond = true;
    if (_fav >= 120 || _bd === '倾心' || _bd === '定情') _hasBondScrollNeed = true;
  }
  if (_hasDeepBond) await _on('规则_谈婚论嫁与深层情谊');
  if (_hasBondScrollNeed) await _on('前端规范_结义情定红笺');
  if (Object.keys(_myLives).length > 0) {
    await _on('规则_经济与生计');
    await _on('前端规范_营生雅艺牌');
    if (Object.hasOwn(_myLives, '缉盗')) {
      await _on('规则_匪患与剿匪悬赏');
    }
  }
  if (!_inCombat && (_hasLocalActiveSched || _inPlotAftermath)) {
    await _on('规则_江湖声望与流年鉴');
    await _on('规则_NPC动态成长与传闻');
  }
  if (_hasLocalActiveSched) {
    await _on('规则_江湖盛会与节庆运作');
    await _on('前端规范_节庆盛会卷轴');
  }

  // 十全山海异兽双通道精准唤醒（人物在场 / 皇城禁苑与大典宫变 / 栖息地与剧情线 / 主角自持伴兽）
  const _plotNow = String(getvar('stat_data.江湖.剧情线.当前', { defaults: '' }) || '');
  const _trendNow = String(getvar('stat_data.江湖.天下大势', { defaults: '' }) || '');
  const _mountObj = getvar('stat_data.主角.坐骑与伴兽', { defaults: null });
  const _mountName = (_mountObj && typeof _mountObj === 'object') ? String(_mountObj.名称 || '') : '';
  const _isHere = (nm) => {
    const o = _npcs && _npcs[nm];
    return !!(o && typeof o === 'object' && o.在场 !== false && o.生死 !== '已死');
  };
  let _hitBeast = false;
  if (_isHere('岑清昼') || _mountName.includes('驳')) { await _on('异兽详考_驳'); _hitBeast = true; }
  if (_isHere('纪流徽') || _locNow.includes('万花溪') || _mountName.includes('夫诸')) { await _on('异兽详考_夫诸'); _hitBeast = true; }
  if (_isHere('白云裳') || _locNow.includes('五毒圣坛') || _mountName.includes('钦原')) { await _on('异兽详考_钦原'); _hitBeast = true; }
  if (_isHere('鲁川') || _locNow.includes('聚贤围') || _mountName.includes('天狗')) { await _on('异兽详考_天狗'); _hitBeast = true; }
  if (_isHere('叶守阳') || /紫霄古潭|紫霄宫|真武山/.test(_locNow) || _mountName.includes('旋龟')) { await _on('异兽详考_旋龟'); _hitBeast = true; }
  if (
    (_provNow === '汴京' && (/皇城|禁苑|琼华|福宁殿|慈宁宫|大内|宫城/.test(_locNow) || _isHere('戚晏') || _isHere('李持盈') || _isHere('曹寂') || _trendNow === '烽火南燃'))
    || _mountName.includes('驺吾')
  ) {
    await _on('异兽详考_驺吾');
    _hitBeast = true;
  }
  if (_plotNow === '冻蛟开匣' || /冻蛟|冰渊|洞庭深水|归墟/.test(_locNow) || _mountName.includes('螭吻')) { await _on('异兽详考_螭吻'); _hitBeast = true; }
  if (/炎谷|火谷|熔岩/.test(_locNow) || _mountName.includes('毕方')) { await _on('异兽详考_毕方'); _hitBeast = true; }
  if (((_provNow === '燕云' || _provNow === '秦川') && /荒原|大漠|绝岭|塞外|黑沙/.test(_locNow)) || _mountName.includes('狰')) { await _on('异兽详考_狰'); _hitBeast = true; }
  if ((_provNow === '徐海' && /赤草|荒原|荒坡|昭武关|大漠|绝岭|塞外|雪原/.test(_locNow)) || _mountName.includes('乘黄')) { await _on('异兽详考_乘黄'); _hitBeast = true; }
  if (_hitBeast || (_mountObj && _mountObj.类别 === '异兽')) {
    await _on('世情秘闻_天地异兽考');
  }
} _%>"""


def main() -> int:
    entries: dict[str, dict] = {}
    uid = 0

    def add(comment: str, content: str, **kwargs) -> None:
        nonlocal uid
        entries[str(uid)] = make_entry(uid, comment, content, **kwargs)
        uid += 1

    # 1. Overview (12: 3 constant @ before_char + 9 green/state @ after_char)
    for p in sorted((SOURCE / "Overview").glob("*.txt")):
        is_const = p.stem in CONSTANT_OVERVIEWS
        ks = [] if is_const else GREEN_OVERVIEW_KEYS.get(p.stem, [p.stem.split("_", 1)[-1]])
        add(
            p.stem,
            p.read_text(encoding="utf-8"),
            constant=is_const,
            order=20 if is_const else 40,
            position=0 if is_const else 1,
            keys=ks,
        )

    # 2. Rules & Frontend Specs (L3 @D4 System behavioral rules; L4 @D0 System frontend specs & fallback CoT)
    for p in sorted((SOURCE / "Rules").glob("*.txt")):
        is_const = p.stem in CONSTANT_RULES
        is_fallback_cot = "后台思维链" in p.stem
        is_const_fw = p.stem == "前端规范_正文输出格式"
        is_green_fw = p.stem.startswith("前端规范_") and not is_const_fw
        if is_fallback_cot:
            ord_val, depth_val, ign_budget = 999, 0, False
        elif is_const_fw:
            ord_val, depth_val, ign_budget = 190, 0, True
        elif is_green_fw:
            ord_val, depth_val, ign_budget = 192, 0, False
        elif p.stem == "规则_扮演与文风":
            ord_val, depth_val, ign_budget = 10, 4, False
        else:
            ord_val, depth_val, ign_budget = (15 if is_const else 60), 4, False
        ks = [] if is_const else GREEN_RULE_KEYS.get(p.stem, [p.stem.split("_", 1)[-1]])
        add(
            p.stem,
            p.read_text(encoding="utf-8"),
            constant=is_const,
            disable=is_fallback_cot,
            order=ord_val,
            position=4,
            depth=depth_val,
            role=0,
            ignore_budget=ign_budget,
            keys=ks,
        )

    # 3. Regions + Overview + Lean Rosters (25 @ after_char)
    for p in sorted((SOURCE / "World Lore" / "Region").glob("*.txt")):
        if p.stem.startswith("区域详情_"):
            prov = p.stem.replace("区域详情_", "", 1)
            ks = PROVINCE_LOC_KEYS.get(prov, [prov])
        elif p.stem.startswith("势力人名_"):
            # State-gated only via 叶调度_山河与人名 (prevents cross-province roster token bloat)
            ks = []
        elif p.stem == "景国区域概览":
            ks = ["十二州", "大景十二州", "路网", "跨州赶路", "官道天数", "天下几州"]
        else:
            ks = [p.stem]
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=100, position=1, keys=ks)

    # 4. Factions (46) + 武成监藏兵阁三层懒加载总目 (3) @ after_char
    factions: list[str] = []
    for prov in PROVINCES:
        fdir = SOURCE / "World Lore" / "Factions" / prov
        for p in sorted(fdir.glob("势力详情_*.txt")):
            fname = p.stem.replace("势力详情_", "", 1)
            factions.append(fname)
            ks = [fname] + FACTION_EXTRA_KEYS.get(fname, [])
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=105, position=1, keys=ks)

    # 藏兵阁三层分册：采用酒馆原生「主词 AND 次词」双锁（selective: True, selectiveLogic: 0），
    # 平时在外州聊破局关/玄经谱/破绽绝对 0 误触，进了藏兵阁说自然口语按楼层精准唤醒
    wucheng_catalogs = [
        (
            "藏兵阁_一层正本总目",
            ["藏兵阁"],
            ["一层", "一楼", "正本", "馆传", "朝传", "武庠", "官修", "吐纳", "借谱", "借阅", "借练", "阅谱"],
        ),
        (
            "藏兵阁_二层拆解注本",
            ["藏兵阁"],
            ["二层", "二楼", "注本", "拆解", "破绽", "破招", "反制", "换谱", "查谱", "查阅", "上五门", "魔道", "外番", "访学"],
        ),
        (
            "藏兵阁_三层玄经与运劲谱",
            ["藏兵阁"],
            ["三层", "三楼", "玄经", "运劲", "秘库", "残档", "赐阅", "评注"],
        ),
    ]
    for c_stem, c_keys, c_sec_keys in wucheng_catalogs:
        cp = SOURCE / "World Lore" / "Factions" / "汴京" / f"{c_stem}.txt"
        if cp.exists():
            add(c_stem, cp.read_text(encoding="utf-8"), constant=False, order=106, position=1, keys=c_keys, secondary_keys=c_sec_keys)

    # 5. Characters (骨相/人物详情 @ after_char with precision native keys + 心相/人物性情 @D4 System with EMPTY keys, dispatcher-only;
    #    Source/Polyphony/<prov>/骨相_*.txt & 心相_*.txt take priority over legacy Source/Character/<prov>/ files)
    all_bios: dict[str, str] = {}
    all_personas: dict[str, str] = {}
    poly_root = SOURCE / "Polyphony"
    for prov in PROVINCES:
        cdir = SOURCE / "Character" / prov
        pdir = poly_root / prov
        for p in sorted(cdir.glob("人物详情_*.txt")):
            cname = p.stem.replace("人物详情_", "", 1)
            poly_bio = pdir / f"骨相_{cname}.txt"
            src_bio = poly_bio if (INCLUDE_POLYPHONY and poly_bio.exists()) else p
            entry_name = src_bio.stem
            all_bios[cname] = entry_name
            ks = CHAR_KEY_OVERRIDES.get(cname, [cname] + CHAR_NATIVE_ALIASES.get(cname, []))
            add(entry_name, src_bio.read_text(encoding="utf-8"), constant=False, order=110, position=1, keys=ks)
        persona_map: dict[str, Path] = {}
        for p in sorted(cdir.glob("人物性情_*.txt")):
            cname = p.stem.replace("人物性情_", "", 1)
            persona_map[cname] = p
        if INCLUDE_POLYPHONY and pdir.is_dir():
            for p in sorted(pdir.glob("人物性情_*.txt")):
                cname = p.stem.replace("人物性情_", "", 1)
                persona_map[cname] = p
            for p in sorted(pdir.glob("心相_*.txt")):
                cname = p.stem.replace("心相_", "", 1)
                persona_map[cname] = p
        for cname in sorted(persona_map):
            p = persona_map[cname]
            all_personas[cname] = p.stem
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=115, position=4, depth=4, role=0, keys=[])

    # 6. Atomic Items / Xuanjing / Weapons / Relics / Yunjin @ after_char
    items_meta: list[tuple[str, str]] = []
    for p in sorted((SOURCE / "World Lore" / "Items").glob("*.txt")):
        raw_kw = p.stem.split("_", 1)[1] if "_" in p.stem else p.stem
        if p.stem in ITEM_NATIVE_KEY_OVERRIDES:
            ks = ITEM_NATIVE_KEY_OVERRIDES[p.stem]
        elif p.stem.startswith("玄经详考_") and len(raw_kw) <= 2:
            # 2-char poetic 玄经 names use 《名》 + 名玄经 to prevent casual-prose false triggers while supporting manual queries
            ks = [f"《{raw_kw}》", f"{raw_kw}玄经"]
        elif p.stem.startswith("运劲详考_") and len(raw_kw) <= 2:
            # 2-char poetic 运劲 names use 《名》 + 名运劲 to prevent casual-prose false triggers while supporting manual queries
            ks = [f"《{raw_kw}》", f"{raw_kw}运劲"]
        else:
            ks = [raw_kw]
        state_kw = raw_kw if p.stem.startswith(("玄经详考_", "运劲详考_", "武学详考_")) else (raw_kw if p.stem not in ITEM_NATIVE_KEY_OVERRIDES else ks[0])
        items_meta.append((p.stem, state_kw))
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=120, position=1, keys=ks)

    # 7. Storylines (45 @D4 System: exact storyline title native key + inner EJS single-active lock!)
    story_by_prov: dict[str, list[str]] = {prov: [] for prov in PROVINCES}
    for prov in PROVINCES:
        sdir = SOURCE / "World Lore" / "Storylines" / prov
        for p in sorted(sdir.glob("剧情线_*.txt")):
            sname = p.stem.replace("剧情线_", "", 1)
            story_by_prov[prov].append(sname)
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=130, position=4, depth=4, role=0, keys=[sname])

    # 8. Rankings & Villain Board (4), Standalone Secret Realms (9), Schedules (21), Festivals (14), Livelihoods (8) @ after_char
    rankings_dir = SOURCE / "World Lore" / "Rankings"
    if rankings_dir.exists():
        for p in sorted(rankings_dir.glob("*.txt")):
            ks = RANKING_KEYS.get(p.stem, [p.stem.split("_", 1)[-1]])
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=133, position=1, keys=ks)

    realms_dir = SOURCE / "World Lore" / "SecretRealms"
    if realms_dir.exists():
        for p in sorted(realms_dir.glob("秘境_*.txt")):
            ks = SECRET_REALM_KEYS.get(p.stem, [p.stem.replace("秘境_", "", 1)])
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=134, position=1, keys=ks)

    schedules: list[str] = []
    for p in sorted((SOURCE / "World Lore" / "Schedules").glob("日程_*.txt")):
        schedules.append(p.stem)
        ks = SCHEDULE_KEYS.get(p.stem, [p.stem.replace("日程_", "", 1)])
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=135, position=1, keys=ks)

    festivals: list[str] = []
    for p in sorted((SOURCE / "World Lore" / "Festivals").glob("节日_*.txt")):
        festivals.append(p.stem)
        ks = FESTIVAL_KEYS.get(p.stem, [p.stem.replace("节日_", "", 1)])
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=136, position=1, keys=ks)

    livelihood_kw_map = {
        "营生_镖师": ("镖师", ["走镖", "镖师", "镖局", "押镖", "趟子手", "铁马局"]),
        "营生_文士": ("文士", ["文士", "润笔", "抄书", "代笔", "校账"]),
        "营生_乐伶": ("乐伶", ["乐伶", "弹唱", "评弹", "说书", "卖艺", "抚琴", "吹笛"]),
        "营生_猎户": ("猎户", ["猎户", "打猎", "采药", "药农", "进山采药", "挖参"]),
        "营生_海客": ("海客", ["海客", "出海", "福船", "远洋", "采珠", "水手", "护船", "跑船"]),
        "营生_缉盗": ("缉盗", ["缉盗", "赏金", "揭榜", "通缉犯", "拿贼", "赏银", "捕盗"]),
        "营生_游医": ("游医", ["游医", "行医", "坐堂", "看诊", "诊金", "义诊", "悬壶", "开方"]),
        "营生_行商": ("行商", ["行商", "倒爷", "贩货", "差价", "倒卖", "货郎", "跑商"]),
    }
    lives_meta: list[tuple[str, str]] = []
    for p in sorted((SOURCE / "World Lore" / "Livelihoods").glob("营生_*.txt")):
        var_k, kws = livelihood_kw_map[p.stem]
        lives_meta.append((p.stem, var_k))
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=137, position=1, keys=kws)

    # 9. 5 Auto-Generated @@generate_before activewi Leaf-Dispatchers (constant=True, disable=True, keys=[])
    dispatchers = [
        ("叶调度_山河与人名", build_dispatcher_region(), 90),
        ("叶调度_骨相与心相" if INCLUDE_POLYPHONY else "叶调度_人物与性情", build_dispatcher_characters(all_bios, all_personas), 91),
        ("叶调度_势力与器物营生", build_dispatcher_factions_items_livelihoods(factions, items_meta, lives_meta), 92),
        ("叶调度_剧情日程与节日", build_dispatcher_storylines_schedules_festivals(story_by_prov, schedules, festivals), 93),
        ("叶调度_规则路由", build_dispatcher_rules(), 94),
    ]
    for d_name, d_code, d_order in dispatchers:
        js_src = extract_ejs_code(d_code)
        with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as tf:
            tf.write(js_src)
            tpath = tf.name
        res = subprocess.run(["node", "--check", tpath], capture_output=True, text=True)
        Path(tpath).unlink(missing_ok=True)
        if res.returncode != 0:
            raise RuntimeError(f"Syntax error in {d_name}: {res.stderr}")
        add(d_name, d_code, constant=True, disable=True, order=d_order, keys=[])

    # 10. MVU 4-Piece Variable Layer (order 199..202)
    mvu_dir = SOURCE / "MVU"
    add("[initvar]变量初始化", (mvu_dir / "[initvar]变量初始化.txt").read_text(encoding="utf-8"), constant=True, disable=True, order=199, keys=[])
    varlist_code = (mvu_dir / "变量列表_EJS压缩投影.txt").read_text(encoding="utf-8")
    traits_path = ROOT / "data" / "先天特质.json"
    trait_ai_map: dict[str, str] = {}
    if traits_path.exists():
        t_cfg = json.loads(traits_path.read_text(encoding="utf-8"))
        for t in t_cfg.get("traits", []):
            nm = str(t.get("name") or "").strip()
            br = str(t.get("aiBrief") or "").strip()
            if nm and br:
                trait_ai_map[nm] = br
            alt = str(t.get("altName") or "").strip()
            if alt and br:
                trait_ai_map[alt] = br
    varlist_code = varlist_code.replace(
        "__TRAIT_AI_MAP_JSON__",
        json.dumps(trait_ai_map, ensure_ascii=False, separators=(",", ":")),
    )
    js_var = extract_ejs_code(varlist_code)
    with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as tf:
        tf.write(js_var)
        tpath = tf.name
    res = subprocess.run(["node", "--check", tpath], capture_output=True, text=True)
    Path(tpath).unlink(missing_ok=True)
    if res.returncode != 0:
        raise RuntimeError(f"Syntax error in 变量列表_EJS压缩投影: {res.stderr}")
    add("变量列表_EJS压缩投影", varlist_code, constant=True, order=200, position=4, depth=0, role=0, ignore_budget=True, keys=[])
    add("[mvu_update]变量输出格式", (mvu_dir / "[mvu_update]变量输出格式.txt").read_text(encoding="utf-8"), constant=True, order=201, position=4, depth=0, role=0, ignore_budget=True, keys=[])
    add("[mvu_update]变量更新规则", (mvu_dir / "[mvu_update]变量更新规则.txt").read_text(encoding="utf-8"), constant=True, order=202, position=4, depth=0, role=0, ignore_budget=True, keys=[])
    cfg_override_path = mvu_dir / "[config_override]额外模型解析配置.txt"
    if cfg_override_path.exists():
        add("[config_override]", cfg_override_path.read_text(encoding="utf-8"), constant=False, disable=True, order=203, position=0, keys=[])

    # 11. Mega-prompt EJS collision guard: compile ALL non-dispatcher EJS entries concatenated into ONE shared JS scope!
    ejs_bodies = [
        f"// === {e['comment']} ===\n" + compile_ejs_to_js_body(e["content"])
        for e in entries.values()
        if "<%" in e["content"] and not e["content"].lstrip().startswith("@@generate_before")
    ]
    mega_js = (
        "async function __megaPromptCheck(getvar, getwi, activewi, getChatMessages){\n"
        "let __out = '';\n"
        + "\n".join(ejs_bodies)
        + "\n}\n"
    )
    with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as tf:
        tf.write(mega_js)
        mpath = tf.name
    res = subprocess.run(["node", "--check", mpath], capture_output=True, text=True)
    Path(mpath).unlink(missing_ok=True)
    if res.returncode != 0:
        raise RuntimeError(f"Concatenated EJS scope collision or syntax error:\n{res.stderr}")

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    worldbook = {"entries": entries}
    OUT_PATH.write_text(json.dumps(worldbook, ensure_ascii=False, indent=2), encoding="utf-8")

    const_active = [e for e in entries.values() if e["constant"] and not e["disable"]]
    gb_hooks = [e for e in entries.values() if e["constant"] and e["disable"] and "@@generate_before" in e["content"]]
    green_kw = [e for e in entries.values() if (not e["constant"]) and e["key"]]
    state_only = [e for e in entries.values() if (not e["constant"]) and (not e["key"])]
    print(
        f"[OK] Built {OUT_PATH.relative_to(ROOT)}: {len(entries)} total entries "
        f"({len(const_active)} constant active + {len(gb_hooks)} @@generate_before dispatchers + 1 disabled [initvar] + "
        f"{len(green_kw)} precision green-key + {len(state_only)} state-only empty-key), "
        f"size={OUT_PATH.stat().st_size:,} bytes."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
