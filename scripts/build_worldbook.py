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
import re
import subprocess
import tempfile
from pathlib import Path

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
    "杭州": ["杭州", "余杭", "钱塘", "衍圣书院", "临渊演武台", "西湖", "金雀画舫", "钱塘武庠", "醉月楼"],
    "汴京": ["汴京", "开封", "皇城", "朱仙镇", "通济渠", "相国寺", "琼华苑", "武成监", "司玄阁", "慈宁宫", "福宁殿", "樊楼", "教坊司", "云想雅院"],
    "秦川": ["秦川", "雍州", "陈仓", "暮霜集", "凌霄峰", "埋锋池", "论剑台", "苍雪林", "冻蛟岭", "白帝阁"],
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
}

# Faction extra short aliases (safe, specific)
FACTION_EXTRA_KEYS: dict[str, list[str]] = {
    "真武": ["真武山", "真武派", "紫霄宫"],
    "白帝阁": ["凌霄峰", "雪剑堂"],
    "移花仙宫": ["移花宫", "万花溪"],
    "蜀中唐门": ["唐门", "唐家堡"],
    "大景武成监": ["武成监", "藏兵阁"],
    "北元黑狼帐": ["黑狼帐", "金雕骑"],
    "西域娑罗教": ["娑罗教", "荒沙古刹"],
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
}

# Core constant overview & rules (lightweight backbone always active)
CONSTANT_OVERVIEWS = {
    "世界观_武道十三境总纲",
    "世界观_武学与兵装品评",
    "世界观_大景世情与物价",
}
CONSTANT_RULES = {
    "规则_扮演与文风",
    "规则_反全知与隐匿",
    "规则_时序与剧情",
    "规则_人情与相处",
    "规则_后台思维链与自检准则",
}

# Precision native keywords for green Overview entries (state-only 境界表现 has [])
GREEN_OVERVIEW_KEYS: dict[str, list[str]] = {
    "世界观_境界表现_下中段": [],
    "世界观_境界表现_上段与玄门": [],
    "世界观_大景行政与科举": ["三省六部", "科举", "春闱", "会试", "进士", "知府", "按察使", "布政使", "行政区划"],
    "世界观_大景朝廷与官场": ["朝堂", "官场", "御史台", "内侍省", "外戚", "弹劾", "司玄阁", "慈宁宫", "福宁殿"],
    "世界观_戚氏皇室谱系": ["皇室", "戚氏", "先帝", "景武宗", "宗室", "肃王", "长公主", "崇宁太后", "元狩天子"],
    "世界观_大景武制与武庠": ["武庠", "武成监", "武举", "边军", "卫所", "军制", "秋闱会试"],
    "世界观_大景百年编年史": ["编年史", "开国", "景太祖", "十年前", "二十年前", "惊雷堡血案", "赤阳魔宗", "先帝暴崩", "旧朝"],
    "世界观_大景周边与塞外势力总览": ["塞外", "域外", "北元", "黑狼帐", "娑罗教", "天风流", "鬼哭屿", "倭寇", "茶马互市", "边防", "海防"],
    "世界观_大景武道现状与名兵玄经归属": ["传世神兵", "神兵谱", "玄经归属", "镇宗玄经", "上五门", "武道现状", "天下神兵"],
}

# Precision native keywords for green Rules & Frontend specs (zero noisy 1-char words!)
GREEN_RULE_KEYS: dict[str, list[str]] = {
    "规则_战力与交锋": ["交手", "拔剑", "拔刀", "拔刃", "出招", "出掌", "劈向", "刺向", "抢攻", "过招", "动手", "偷袭", "暗器", "围攻", "合围", "切磋", "擂台", "死斗", "格挡", "厮杀", "搏杀", "迎战", "截杀", "破壁", "对招"],
    "规则_境界与破境": ["突破", "破境", "破关", "冲关", "冲脉", "破芽", "幕间", "闭关", "岔脉", "洗脉", "走火入魔", "运劲", "玄经", "吐纳", "练功", "调息", "圆满", "真试锋"],
    "规则_伤病与救治": ["受伤", "内伤", "重伤", "轻伤", "中伤", "中毒", "解毒", "疗伤", "止血", "包扎", "金疮药", "医馆", "抓药", "大夫", "郎中", "针灸", "正骨", "洗脉", "辟瘴", "暗疾", "吐血", "经脉受损"],
    "规则_经济与生计": ["物价", "盘缠", "赊账", "赏银", "银子", "碎银", "铜钱", "房钱", "诊金", "酬银", "赌坊", "押大", "押小", "行市", "当铺", "钱庄", "打尖", "雇车", "雇船", "买药", "跑镖", "走镖", "行商", "海客", "游医", "文士", "乐伶", "猎户"],
    "规则_谈婚论嫁与深层情谊": ["提亲", "成亲", "拜堂", "婚约", "结发", "定情", "倾心", "纳妾", "私定终身", "道侣", "修罗场", "聘礼", "六礼", "心悦", "表白", "吃醋", "嫁娶"],
    "规则_门派内部与师承": ["拜师", "入门", "门规", "掌门", "长老", "俸禄", "月俸", "真传", "叛门", "退门", "门派大比", "宗门任务", "藏经阁", "执法堂"],
    "规则_通缉与追杀": ["通缉", "海捕", "州捕", "县缉", "衙门拿人", "捕快", "杀官", "劫狱", "追杀", "司玄阁拿人", "玄字勘合", "画影图形", "销案"],
    "规则_势力与外交": ["结盟", "敌对", "灭门", "火并", "宣战", "谈判", "外交", "地盘", "抢地盘", "截货", "拜山", "递帖", "调停", "血海深仇", "势同水火", "守望相助", "同气连枝"],
    "规则_江湖声望与风云榜": ["风云榜", "潜龙榜", "名宿榜", "玄门谱", "江湖绰号", "说书人", "说书", "评书", "扬名", "上榜", "邸报", "江湖录", "凶名录", "恶人榜", "名号"],
    "规则_奇遇险地与天材地宝": ["奇遇", "险地", "秘境", "古洞", "遗迹", "天材地宝", "老参", "异草", "雪莲", "挖宝", "暗窟", "沉船", "碑林"],
    "规则_随机人物与小势力生成": ["客栈", "酒楼", "茶馆", "掌柜", "店小二", "官差", "船夫", "镖头", "脚夫", "乡民", "无名小卒", "山贼", "土匪", "散人", "江湖客", "小帮派", "小武馆", "黑店", "路边打听"],
    "规则_NPC动态成长与传闻": ["传闻", "风声", "江湖风声", "打听消息", "听风", "近况", "长进", "重逢", "数月后", "半年后"],
    "规则_招式领悟与悟机": ["悟机", "领悟度", "招式领悟", "破招", "研武", "拆招", "磨招", "练功", "演练", "对练", "顿悟", "悟道", "自创武学", "自创招式", "武道真意"],
    "规则_玄经运劲推演与自创": ["自创运劲", "自创玄经", "推演运劲", "推演玄经", "运劲法门", "叩玄鼎炉", "重编经脉", "拆经下放", "破笼之路", "开山证经", "玄经来历", "玄经起源", "百廿八脉", "128脉", "束气导刃"],
    "规则_开宗立派与堂口经营": ["开宗立派", "开山立派", "自立门户", "建派", "立宗", "堂口", "招收弟子", "掌门议事", "立匾", "踢馆", "束脩"],
    "规则_江湖盛会与节庆运作": ["灯会", "庙会", "祭海", "万寿大典", "浴佛", "诗剑会", "潜龙会", "论剑会", "秋猎", "机巧会", "大拍", "武举", "盛会"],
    "规则_匪患与剿匪悬赏": ["匪患", "剿匪", "山匪", "水匪", "水寇", "沙盗", "海寇", "匪寨", "揭榜", "缉盗", "赏银", "海捕", "土匪寨"],
    "前端规范_节庆盛会卷轴": ["灯会", "庙会", "祭海大典", "诗剑会", "潜龙会", "论剑会", "秋猎", "机巧会", "佳节", "盛会"],
    "前端规范_令谕悬赏告示": ["告示", "悬赏", "榜文", "放榜", "皇榜", "令谕", "海捕", "通缉", "招生", "招匠", "开山立派"],
    "前端规范_门派事务令喻": ["晋升", "授职", "升任", "收徒", "门规处置", "逐出山门", "清理门户", "执法堂", "宗门大会", "门派议事", "掌门令", "长老任免"],
    "前端规范_营生雅艺牌": ["走镖", "押镖", "润笔", "评弹", "弹唱", "打猎", "采药", "出海", "海客", "缉盗", "游医", "坐堂", "行商", "贩货"],
    "前端规范_结义情定红笺": ["结义", "金兰", "定情", "拜堂", "成亲", "结发", "婚约", "私定终身", "红笺", "生死之交"],
}

# Precision native keywords for Items that could otherwise collide with everyday words (e.g. 元狩/雪霁/玉露/素弦/龙骧/归尘)
ITEM_NATIVE_KEY_OVERRIDES: dict[str, list[str]] = {
    "传世神兵_元狩": ["元狩剑", "元狩御剑", "天子御剑"],
    "传世神兵_太白": ["太白剑", "神兵太白", "莫寒江佩剑"],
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
    "世情秘闻_天地异兽考": ["天地异兽", "冻蛟", "金蚕蛊王", "赤鳞兽", "异兽"],
    "世情秘闻_教坊司与烟花雅坊": ["教坊司", "樊楼", "云想雅院", "醉月楼", "听雪坊", "花魁", "清倌", "勾栏"],
    "世情秘闻_阴灵鬼煞考": ["阴灵", "鬼煞", "冥婚", "红轿", "鬼新娘", "中元鬼市"],
}

# Precision native keywords for Rankings & Villain Board
RANKING_KEYS: dict[str, list[str]] = {
    "大景风云榜_潜龙榜": ["潜龙榜", "风云榜", "放榜", "发榜", "上榜", "排榜", "榜首"],
    "大景风云榜_名宿榜": ["名宿榜", "风云榜", "放榜", "发榜"],
    "大景风云榜_玄门谱": ["玄门谱", "玄门榜", "风云榜", "放榜"],
    "大景江湖凶名录_十大恶人": ["十大恶人", "凶名录", "恶人榜", "十凶", "海捕大恶", "司玄阁海捕"],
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
    "日程_大景风云榜放榜": ["风云榜放榜", "风云榜", "放榜", "春榜", "秋榜"],
    "日程_少年潜龙会": ["少年潜龙会", "潜龙会"],
    "日程_春水诗剑会": ["春水诗剑会", "诗剑会"],
    "日程_汴京武成监秋闱会试": ["武成监秋闱", "武会试", "秋闱会试"],
    "日程_白帝阁重阳试剑招生": ["白帝阁招生", "重阳试剑", "论剑台招生"],
    "日程_百工机巧会": ["百工机巧会", "机巧会"],
    "日程_真武玉真开山招生": ["开山招生", "真武招生", "玉真招生"],
    "日程_祭海大典": ["祭海大典", "祭海神"],
    "日程_秦川暮霜雪市": ["暮霜雪市", "雪市"],
    "日程_移花仙宫花朝选徒": ["花朝选徒", "移花选徒"],
    "日程_群侠论剑会": ["群侠论剑会", "论剑会"],
    "日程_边军秋猎": ["边军秋猎", "秋猎大演"],
    "日程_金雀画舫孤坞大拍": ["孤坞大拍", "金雀大拍", "暗拍"],
    "日程_门派年终大比": ["年终大比", "门派大比", "岁末大比"],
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
    keys: list[str] | None = None,
    scan_depth: int | None = None,
) -> dict:
    final_keys = keys if keys is not None else []
    is_green_kw = (not constant) and bool(final_keys)
    return {
        "uid": uid,
        "key": final_keys,
        "keysecondary": [],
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
        "excludeRecursion": not constant,
        "preventRecursion": True,
        "delayUntilRecursion": False,
        "probability": 100,
        "useProbability": True,
        "depth": 4,
        "group": "",
        "groupOverride": False,
        "groupWeight": 100,
        "scanDepth": scan_depth if scan_depth is not None else (2 if is_green_kw else None),
        "caseSensitive": False if is_green_kw else None,
        "matchWholeWords": False if is_green_kw else None,
        "useGroupScoring": None,
        "automationId": "",
        "role": None,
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


def build_dispatcher_characters(all_bios: list[str], all_personas: set[str]) -> str:
    bios_json = json.dumps(all_bios, ensure_ascii=False, separators=(",", ":"))
    personas_json = json.dumps(sorted(all_personas), ensure_ascii=False, separators=(",", ":"))
    return f"""@@generate_before
<%_
{{ /* 叶调度_人物与性情：仅点亮【在场且存活】人物之详情与人物性情（人物性情无原生关键词，彻底杜绝离场/已死误触），本条自身不出一个字 */
  const _npcs = getvar('stat_data.人物', {{ defaults: {{}} }}) || {{}};
  const _allBios = new Set({bios_json});
  const _allPersonas = new Set({personas_json});
  const _on = async (name) => {{ try {{ await activewi(name, true); }} catch (e) {{}} }};
  for (const [name, npc] of Object.entries(_npcs)) {{
    if (!npc || typeof npc !== 'object') continue;
    if (npc.在场 !== false && npc.生死 !== '已死') {{
      if (_allBios.has(name)) await _on('人物详情_' + name);
      if (_allPersonas.has(name)) await _on('人物性情_' + name);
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

  const _equipText = JSON.stringify([_hero.武学, _hero.手持兵刃, _hero.护具衣物, _bag]);
  for (const [entryName, kw] of _items) {{
    if (entryName === '世情秘闻_北患与天下大势') {{
      if (_trend !== '承平暗涌') await _on(entryName);
      continue;
    }}
    if (kw && kw.length >= 2 && _equipText.includes(kw)) await _on(entryName);
  }}

  const _myLives = _hero.营生 || {{}};
  for (const [entryName, varKey] of _lives) {{
    if (Object.hasOwn(_myLives, varKey)) await _on(entryName);
  }}
}} _%>"""


def build_dispatcher_storylines_schedules_festivals(
    story_by_prov: dict[str, list[str]],
    schedules: list[str],
    festivals: list[str],
) -> str:
    story_json = json.dumps(story_by_prov, ensure_ascii=False, separators=(",", ":"))
    sched_json = json.dumps(schedules, ensure_ascii=False, separators=(",", ":"))
    fest_json = json.dumps(festivals, ensure_ascii=False, separators=(",", ":"))
    return f"""@@generate_before
<%_
{{ /* 叶调度_剧情日程与节日：方案A 自动抽签起线（单线互斥锁 + 暂停自动接入总闸 + 冷却间隔 + 前置/境界硬门槛）并点亮当令日程、节日与放榜三榜，本条自身不出一个字 */
  let _curPlot = String(getvar('stat_data.江湖.剧情线.当前', {{ defaults: '' }}) || '').trim();
  const _pauseAutoPlot = !!getvar('stat_data.江湖.剧情线.暂停自动接入', {{ defaults: false }});
  const _inCombat = !!getvar('stat_data.交锋.是否交锋', {{ defaults: false }});
  const _donePlots = Array.isArray(getvar('stat_data.江湖.剧情线.已完成', {{ defaults: [] }}))
    ? getvar('stat_data.江湖.剧情线.已完成', {{ defaults: [] }}) : [];
  const _trigPlots = Array.isArray(getvar('stat_data.江湖.剧情线.已触发', {{ defaults: [] }}))
    ? getvar('stat_data.江湖.剧情线.已触发', {{ defaults: [] }}) : [];
  const _endings = getvar('stat_data.江湖.剧情线.结局记录', {{ defaults: {{}} }}) || {{}};
  const _realm = Number(getvar('stat_data.主角.境界.境', {{ defaults: 1 }})) || 1;
  const _st = String(getvar('stat_data.所在.州', {{ defaults: '' }}) || '');
  const _mNow = Number(getvar('stat_data.时序.月', {{ defaults: 0 }}));
  const _dNow = Number(getvar('stat_data.时序.日', {{ defaults: 0 }}));
  const _storyByProv = {story_json};
  const _schedules = {sched_json};
  const _festivals = {fest_json};
  const _on = async (name) => {{ try {{ await activewi(name, true); }} catch (e) {{}} }};
  const _set = (k, v) => {{ try {{ setvar('stat_data.' + k, v); }} catch (e) {{}} }};

  // 自动兜底：若当前线已记入已完成却忘了清空「当前」，自动归空
  if (_curPlot && _donePlots.includes(_curPlot)) {{
    _curPlot = '';
    _set('江湖.剧情线.当前', '');
    _set('江湖.剧情线.空闲计数', 0);
  }}

  const _cluePlots = ['断魄夜账', '金雀错牌', '冻蛟开匣', '惊雷残图', '沧海焚舶_下', '毒蛊天心', '御街弹藩录'];
  const _clueCount = _cluePlots.filter((p) => _donePlots.includes(p)).length;
  const _prevChEnd = String(_endings['沧海焚舶_上'] || '');
  const _prevChFailed = _prevChEnd.includes('失手') || _prevChEnd.includes('断线') || _prevChEnd.includes('旁观');

  const _isStoryEligible = (sName) => {{
    if (_donePlots.includes(sName)) return false;
    if (sName === '万花洁癖劫') return _donePlots.includes('嵊溪残碑') || _donePlots.includes('百花琴劫');
    if (sName === '锦官火锅局') return _donePlots.includes('天门千机试') || _donePlots.includes('断丝画眉');
    if (sName === '樊楼微服趣') return _donePlots.includes('慈宁丹案') || _donePlots.includes('武成秋闱大比');
    if (sName === '凌霄偷雪酿') return _donePlots.includes('冻蛟开匣') || _donePlots.includes('凌霄问梅');
    if (sName === '秋坪会剑趣') return _donePlots.includes('玉华血药劫');
    if (sName === '毒蛊天心') return _realm >= 6;
    if (sName === '冻蛟开匣') return _realm >= 6 && _donePlots.includes('断魄夜账') && _donePlots.includes('金雀错牌');
    if (sName === '沧海焚舶_下') return _donePlots.includes('沧海焚舶_上') && !_prevChFailed;
    if (sName === '龙首开面局') return _realm >= 7 && _clueCount >= 2;
    return true;
  }};

  if (_curPlot) {{
    await _on('剧情线_' + _curPlot);
    if (Number(getvar('stat_data.江湖.剧情线.空闲计数', {{ defaults: 0 }})) !== 0) {{
      _set('江湖.剧情线.空闲计数', 0);
    }}
  }} else if (!_pauseAutoPlot && !_inCombat) {{
    const _rawCands = [...(_storyByProv[_st] || [])];
    if (_st === '江南') {{
      if (!_rawCands.includes('沧海焚舶_下')) _rawCands.push('沧海焚舶_下');
      if (!_rawCands.includes('龙首开面局')) _rawCands.push('龙首开面局');
    }}
    const _eligible = _rawCands.filter(_isStoryEligible);
    const _idle = (Number(getvar('stat_data.江湖.剧情线.空闲计数', {{ defaults: 0 }})) || 0) + 1;
    _set('江湖.剧情线.空闲计数', _idle);

    let _picked = '';
    if (_eligible.length > 0 && _idle >= 2) {{
      const _prob = _idle === 2 ? 0.55 : (_idle === 3 ? 0.80 : 1.0);
      if (Math.random() < _prob) {{
        _picked = _eligible[Math.floor(Math.random() * _eligible.length)];
      }}
    }}

    if (_picked) {{
      _curPlot = _picked;
      _set('江湖.剧情线.当前', _picked);
      _set('江湖.剧情线.空闲计数', 0);
      if (!_trigPlots.includes(_picked)) {{
        const _nextTrig = _trigPlots.filter((x) => x && x !== '$__META_EXTENSIBLE__$');
        _nextTrig.push(_picked);
        _set('江湖.剧情线.已触发', _nextTrig);
      }}
      await _on('剧情线_' + _picked);
    }} else {{
      for (const sName of _eligible) {{
        await _on('剧情线_' + sName);
      }}
    }}
  }}

  for (const sc of _schedules) await _on(sc);
  for (const fe of _festivals) await _on(fe);

  if ((_mNow === 3 || _mNow === 9) && _dNow <= 5) {{
    await _on('规则_江湖声望与风云榜');
    await _on('大景风云榜_潜龙榜');
    await _on('大景风云榜_名宿榜');
    await _on('大景风云榜_玄门谱');
  }}
}} _%>"""


def build_dispatcher_rules() -> str:
    return """@@generate_before
<%_
{ /* 叶调度_规则路由：按实时变量状态（交锋/伤势/门派/通缉/待报突破/自建宗门/营生/岁时节庆）精准点亮专项规则与前端规范，本条自身不出一个字 */
  const _inCombat = !!getvar('stat_data.交锋.是否交锋', { defaults: false });
  const _sect = String(getvar('stat_data.主角.势力', { defaults: '江湖散人' }) || '江湖散人');
  const _wanted = String(getvar('stat_data.主角.名号与通缉.通缉.等级', { defaults: '无' }) || '无');
  const _injuries = getvar('stat_data.主角.伤势', { defaults: [] }) || [];
  const _meridian = String(getvar('stat_data.主角.经脉.状态', { defaults: '通畅' }) || '通畅');
  const _realm = Number(getvar('stat_data.主角.境界.境', { defaults: 1 }));
  const _stage = String(getvar('stat_data.主角.境界.阶段', { defaults: '无' }) || '无');
  const _npcs = getvar('stat_data.人物', { defaults: {} }) || {};
  const _pendingBt = Array.isArray(getvar('stat_data.主角.待报突破', { defaults: [] }))
    ? getvar('stat_data.主角.待报突破', { defaults: [] }) : [];
  const _selfSect = getvar('stat_data.主角.自建宗门', { defaults: null });
  const _myLives = getvar('stat_data.主角.营生', { defaults: {} }) || {};
  const _mNow = Number(getvar('stat_data.时序.月', { defaults: 0 }));
  const _dNow = Number(getvar('stat_data.时序.日', { defaults: 0 }));
  const _on = async (name) => { try { await activewi(name, true); } catch (e) {} };

  if (_inCombat) await _on('规则_战力与交锋');
  if (_injuries.length > 0 || _meridian !== '通畅') await _on('规则_伤病与救治');
  if (_realm < 12 || _stage !== '圆满') await _on('规则_境界与破境');
  if (!['', '江湖散人', '散人', '独行'].includes(_sect)) {
    await _on('规则_门派内部与师承');
    await _on('前端规范_门派事务令喻');
  }
  if (_wanted !== '无') {
    await _on('规则_通缉与追杀');
    await _on('前端规范_令谕悬赏告示');
  }
  if (_pendingBt.length > 0) await _on('规则_招式领悟与悟机');
  const _hasCustomDeep = _pendingBt.some(s => /运劲|玄经|证经/.test(String(s || '')));
  if (_hasCustomDeep || (_realm === 6 && _stage === '圆满') || (_realm === 8 && _stage === '圆满')) {
    await _on('规则_玄经运劲推演与自创');
  }
  if (_selfSect) {
    await _on('规则_开宗立派与堂口经营');
    await _on('前端规范_令谕悬赏告示');
    await _on('前端规范_门派事务令喻');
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
      await _on('大景江湖凶名录_十大恶人');
    }
  }
  const _isFestDay = (_mNow === 1 && (_dNow <= 6 || (_dNow >= 12 && _dNow <= 18)))
    || (_mNow === 2 && _dNow >= 13 && _dNow <= 22)
    || (_mNow === 3 && (_dNow <= 7 || (_dNow >= 17 && _dNow <= 23)))
    || (_mNow === 4 && ((_dNow >= 6 && _dNow <= 10) || (_dNow >= 16 && _dNow <= 21)))
    || (_mNow === 5 && _dNow >= 2 && _dNow <= 8)
    || (_mNow === 6 && _dNow >= 5 && _dNow <= 10)
    || (_mNow === 7 && (_dNow >= 5 && _dNow <= 17))
    || (_mNow === 8 && _dNow >= 12 && _dNow <= 18)
    || (_mNow === 9 && ((_dNow >= 7 && _dNow <= 12) || (_dNow >= 15 && _dNow <= 20)))
    || (_mNow === 10 && _dNow <= 4)
    || (_mNow === 11 && _dNow >= 18 && _dNow <= 25)
    || (_mNow === 12 && _dNow >= 6);
  if (_isFestDay) {
    await _on('规则_江湖盛会与节庆运作');
    await _on('前端规范_节庆盛会卷轴');
  }
} _%>"""


def main() -> int:
    entries: dict[str, dict] = {}
    uid = 0

    def add(comment: str, content: str, **kwargs) -> None:
        nonlocal uid
        entries[str(uid)] = make_entry(uid, comment, content, **kwargs)
        uid += 1

    # 1. Overview (12: 3 constant + 9 green/state)
    for p in sorted((SOURCE / "Overview").glob("*.txt")):
        is_const = p.stem in CONSTANT_OVERVIEWS
        ks = [] if is_const else GREEN_OVERVIEW_KEYS.get(p.stem, [p.stem.split("_", 1)[-1]])
        add(p.stem, p.read_text(encoding="utf-8"), constant=is_const, order=20 if is_const else 40, keys=ks)

    # 2. Rules & Frontend Specs (25: 4 constant + 21 green)
    for p in sorted((SOURCE / "Rules").glob("*.txt")):
        is_const = p.stem in CONSTANT_RULES
        ord_val = 10 if p.stem == "规则_扮演与文风" else (999 if "后台思维链" in p.stem else (15 if is_const else 60))
        ks = [] if is_const else GREEN_RULE_KEYS.get(p.stem, [p.stem.split("_", 1)[-1]])
        add(p.stem, p.read_text(encoding="utf-8"), constant=is_const, order=ord_val, keys=ks)

    # 3. Regions + Overview + Lean Rosters (25)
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
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=100, keys=ks)

    # 4. Factions (46)
    factions: list[str] = []
    for prov in PROVINCES:
        fdir = SOURCE / "World Lore" / "Factions" / prov
        for p in sorted(fdir.glob("势力详情_*.txt")):
            fname = p.stem.replace("势力详情_", "", 1)
            factions.append(fname)
            ks = [fname] + FACTION_EXTRA_KEYS.get(fname, [])
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=105, keys=ks)

    # 5. Characters (280 bios with precision native keys + 94 人物性情 with EMPTY keys, dispatcher-only!)
    all_bios: list[str] = []
    all_personas: set[str] = set()
    for prov in PROVINCES:
        cdir = SOURCE / "Character" / prov
        for p in sorted(cdir.glob("人物详情_*.txt")):
            cname = p.stem.replace("人物详情_", "", 1)
            all_bios.append(cname)
            ks = [cname] + CHAR_NATIVE_ALIASES.get(cname, [])
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=110, keys=ks)
        for p in sorted(cdir.glob("人物性情_*.txt")):
            all_personas.add(p.stem.replace("人物性情_", "", 1))
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=115, keys=[])

    # 6. Atomic Items / Xuanjing / Weapons / Relics / Yunjin (64)
    items_meta: list[tuple[str, str]] = []
    for p in sorted((SOURCE / "World Lore" / "Items").glob("*.txt")):
        raw_kw = p.stem.split("_", 1)[1] if "_" in p.stem else p.stem
        ks = ITEM_NATIVE_KEY_OVERRIDES.get(p.stem, [raw_kw])
        # Use safe override's first key (or raw_kw for unique 4+ char names) for equip-state lookup
        state_kw = raw_kw if p.stem not in ITEM_NATIVE_KEY_OVERRIDES else ks[0]
        items_meta.append((p.stem, state_kw))
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=120, keys=ks)

    # 7. Storylines (41: exact storyline title native key + inner EJS single-active lock!)
    story_by_prov: dict[str, list[str]] = {prov: [] for prov in PROVINCES}
    for prov in PROVINCES:
        sdir = SOURCE / "World Lore" / "Storylines" / prov
        for p in sorted(sdir.glob("剧情线_*.txt")):
            sname = p.stem.replace("剧情线_", "", 1)
            story_by_prov[prov].append(sname)
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=130, keys=[sname])

    # 8. Rankings & Villain Board (4), Standalone Secret Realms (8), Schedules (21), Festivals (14), Livelihoods (8)
    rankings_dir = SOURCE / "World Lore" / "Rankings"
    if rankings_dir.exists():
        for p in sorted(rankings_dir.glob("*.txt")):
            ks = RANKING_KEYS.get(p.stem, [p.stem.split("_", 1)[-1]])
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=133, keys=ks)

    realms_dir = SOURCE / "World Lore" / "SecretRealms"
    if realms_dir.exists():
        for p in sorted(realms_dir.glob("秘境_*.txt")):
            ks = SECRET_REALM_KEYS.get(p.stem, [p.stem.replace("秘境_", "", 1)])
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=134, keys=ks)

    schedules: list[str] = []
    for p in sorted((SOURCE / "World Lore" / "Schedules").glob("日程_*.txt")):
        schedules.append(p.stem)
        ks = SCHEDULE_KEYS.get(p.stem, [p.stem.replace("日程_", "", 1)])
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=135, keys=ks)

    festivals: list[str] = []
    for p in sorted((SOURCE / "World Lore" / "Festivals").glob("节日_*.txt")):
        festivals.append(p.stem)
        ks = FESTIVAL_KEYS.get(p.stem, [p.stem.replace("节日_", "", 1)])
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=136, keys=ks)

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
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=137, keys=kws)

    # 9. 5 Auto-Generated @@generate_before activewi Leaf-Dispatchers (constant=True, disable=True, keys=[])
    dispatchers = [
        ("叶调度_山河与人名", build_dispatcher_region(), 90),
        ("叶调度_人物与性情", build_dispatcher_characters(all_bios, all_personas), 91),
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
    js_var = extract_ejs_code(varlist_code)
    with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as tf:
        tf.write(js_var)
        tpath = tf.name
    res = subprocess.run(["node", "--check", tpath], capture_output=True, text=True)
    Path(tpath).unlink(missing_ok=True)
    if res.returncode != 0:
        raise RuntimeError(f"Syntax error in 变量列表_EJS压缩投影: {res.stderr}")
    add("变量列表_EJS压缩投影", varlist_code, constant=True, order=200, keys=[])
    add("[mvu_update]变量输出格式", (mvu_dir / "[mvu_update]变量输出格式.txt").read_text(encoding="utf-8"), constant=True, order=201, keys=[])
    add("[mvu_update]变量更新规则", (mvu_dir / "[mvu_update]变量更新规则.txt").read_text(encoding="utf-8"), constant=True, order=202, keys=[])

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
