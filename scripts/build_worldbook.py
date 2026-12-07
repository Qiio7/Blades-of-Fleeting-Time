"""Compile Source/ worldbook + 5 auto-generated EJS Leaf-Dispatchers into SillyTavern World Info JSON.

Output:
  build/刀剑遣流年_世界书.json  (SillyTavern World Info v2/v3 compatible)

Architecture:
  - Constant Core Backbone:
      * 3 core Overview entries + 4 core Rules + 3 active MVU entries + 5 auto EJS Leaf-Dispatchers
      * [initvar]变量初始化 (disabled by default per MagVarUpdate spec, loaded once on chat init)
  - Leaf Entries (330+ atomic entries):
      * Stored with internal key `__leaf__<comment>` so native keyword matching never causes
        accidental token bloat, spoiler leaks, or dead-NPC resurrections.
      * Pulled dynamically at prompt-render time via ST-Prompt-Template `await getwi(null, name)`
        by the 5 clean auto-generated Leaf-Dispatchers:
          1. 叶调度_山河与人名        (Region + lean province roster + realm tier表现)
          2. 叶调度_人物与MBTI        (In-scene + recent chat + alias map, blocks dead/off-scene MBTI)
          3. 叶调度_势力与器物营生    (Factions + 63 atomic items/scriptures/weapons/Yunjin + 8 livelihoods + 天下大势)
          4. 叶调度_剧情日程与节日    (HARD single-active-storyline lock + 14 schedules + 8 festivals)
          5. 叶调度_规则路由          (13 situational rules pulled on demand by state & intent)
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

# Province location keywords for fallback state matching
PROVINCE_LOC_KEYS: dict[str, list[str]] = {
    "襄州": ["襄州", "襄阳", "均州", "樊口", "伏牛关", "真武山", "玉华集", "潜龙峡", "朝阳岭", "伏牛山"],
    "云滇": ["云滇", "大理", "漱玉集", "罗梭关", "罗霄山", "劫花海", "盘虬岭", "茶马古驿"],
    "九华": ["九华", "池州", "栖凤集", "青阳村", "石佛禅寺", "紫云水榭", "修罗楼"],
    "杭州": ["杭州", "余杭", "钱塘", "衍圣书院", "临渊演武台", "西湖", "金雀画舫"],
    "汴京": ["汴京", "开封", "皇城", "朱仙镇", "通济渠", "相国寺", "琼华苑", "武成监", "司玄阁", "慈宁宫", "福宁殿", "樊楼"],
    "秦川": ["秦川", "雍州", "陈仓", "暮霜集", "凌霄峰", "埋锋池", "论剑台", "苍雪林", "冻蛟岭", "白帝阁"],
    "巴蜀": ["巴蜀", "锦官城", "成都", "夔州", "自贡井", "剑门关", "天门山", "青城山", "断魂谷", "锦江", "冲霄峡", "苍葭村"],
    "东越": ["东越", "福州", "宁海", "桃源古集", "万花溪", "移花仙宫", "移花宫", "嵊溪", "鬼哭屿"],
    "燕云": ["燕云", "苍梧", "龙骧堡", "杨家峡", "绝尘镇", "风鸣碧洲", "荒沙古刹", "黑石村"],
    "徐海": ["徐海", "辽阳", "昭武关", "陶窑集", "赤草滩", "残剑轩", "黑狼帐", "古龙井"],
    "荆州": ["荆州", "江陵", "巴丘", "洞庭", "青螺泽", "潇湘集", "水陆州", "踏浪滩", "聚贤围"],
    "江南": ["江南", "姑苏", "叠翠茶岭", "四照书院", "云帆古渡", "太湖", "枫林镇", "惊雷堡", "素月医庐"],
}

# Canonical character aliases / titles -> primary character name (enables alias-aware dispatch!)
CHAR_ALIASES: dict[str, list[str]] = {
    "戚梦洲": ["沈知白", "沈掌院", "永宁长公主", "长公主"],
    "李持盈": ["崇宁太后", "太后娘娘", "太后"],
    "戚晏": ["元狩天子", "陛下", "圣上"],
    "李空厌": ["公子阙", "龙首", "老首领"],
    "七时": ["七姐", "七姨", "绯夜玥"],
    "姜无断": ["姜大侠", "姜前辈"],
    "阴重华": ["阴散人"],
    "戚承霆": ["燕云肃王", "肃王"],
    "唐无漪": ["唐老太君", "老祖宗"],
    "纪流徽": ["移花宫主", "纪宫主"],
    "容素弦": ["容长老", "素弦长老"],
    "冰清颐": ["冰师姐", "大师姐"],
    "岑清昼": ["岑师姐"],
    "辛小满": ["小满", "八袋女龙头"],
    "阿史那昭月": ["昭月", "昭月郡主"],
    "李雾月": ["李大夫", "素月大夫", "白发女大夫"],
    "苏绛雪": ["绛雪", "鬼新娘"],
    "蓝彩蝶": ["蓝楼主"],
    "蓝玉蜓": ["灵蛇使"],
    "崔衡之": ["崔侍郎", "崔师兄"],
    "鲁大川": ["鲁帮主", "老帮主"],
    "莫寒江": ["莫阁主"],
    "叶守阳": ["叶掌教"],
    "楚寒枝": ["楚师父", "楚首座"],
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
    "规则_后台思维链与自检准则",
}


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
) -> dict:
    return {
        "uid": uid,
        "key": keys if keys is not None else ([] if constant else [f"__leaf__{comment}"]),
        "keysecondary": [],
        "comment": comment,
        "content": content.replace("\r\n", "\n"),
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
        "scanDepth": None,
        "caseSensitive": None,
        "matchWholeWords": None,
        "useGroupScoring": None,
        "automationId": "",
        "role": None,
        "sticky": 0,
        "cooldown": 0,
        "delay": 0,
    }


def extract_ejs_code(template: str) -> str:
    """Extract JS inside <%_ ... _%> blocks for syntax verification via node --check."""
    blocks = re.findall(r"<%_([\s\S]*?)_%>", template)
    # Wrap inside async IIFE so top-level await getwi(...) validates cleanly
    return "async function __check(getvar, getwi, getChatMessages){\n" + "\n".join(blocks) + "\n}\n"


def build_dispatcher_region() -> str:
    loc_json = json.dumps(PROVINCE_LOC_KEYS, ensure_ascii=False, separators=(",", ":"))
    return f"""@@private
<%_
{{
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
  const _chunks = [];
  const _push = async (name) => {{
    const t = await getwi(null, name);
    if (t && String(t).trim()) _chunks.push(String(t).trim());
  }};
  if (_prov) {{
    await _push('区域详情_' + _prov);
    await _push('势力人名_' + _prov);
  }}
  await _push(_r >= 7 ? '世界观_境界表现_上段与玄门' : '世界观_境界表现_下中段');
  let _recent = '';
  try {{
    if (typeof getChatMessages === 'function') {{
      const rows = await getChatMessages(-2);
      if (Array.isArray(rows)) _recent = rows.map(m => typeof m === 'string' ? m : (m?.message || m?.mes || '')).join('\\n');
    }}
  }} catch (e) {{}}
  if (/(?:三省|六部|科举|举人|进士|春闱|知府|州牧)/.test(_recent)) await _push('世界观_大景行政与科举');
  if (/(?:朝廷|官场|御史|内侍|太监|外戚|弹劾|司玄阁|慈宁宫)/.test(_recent) || _prov === '汴京') await _push('世界观_大景朝廷与官场');
  if (/(?:皇室|戚氏|先帝|景武宗|元狩|肃王|长公主|太后|宗室)/.test(_recent) || _prov === '汴京') await _push('世界观_戚氏皇室谱系');
  if (/(?:武庠|武成监|武举|秋闱|边军|卫所|军制)/.test(_recent)) await _push('世界观_大景武制与武庠');
  if (/(?:十二州|路网|跨州|赶路|地图|天下几州)/.test(_recent)) await _push('景国区域概览');
_%>
<%- _chunks.join('\\n\\n') %>
<%_ }} _%>
"""


def build_dispatcher_characters(all_bios: list[str], all_mbtis: set[str]) -> str:
    bios_json = json.dumps(all_bios, ensure_ascii=False, separators=(",", ":"))
    mbtis_json = json.dumps(sorted(all_mbtis), ensure_ascii=False, separators=(",", ":"))
    aliases_json = json.dumps(CHAR_ALIASES, ensure_ascii=False, separators=(",", ":"))
    return f"""@@private
<%_
{{
  const _npcs = getvar('stat_data.人物', {{ defaults: {{}} }}) || {{}};
  const _allBios = new Set({bios_json});
  const _allMbtis = new Set({mbtis_json});
  const _aliases = {aliases_json};
  let _recent = '';
  try {{
    if (typeof getChatMessages === 'function') {{
      const rows = await getChatMessages(-2);
      if (Array.isArray(rows)) _recent = rows.map(m => typeof m === 'string' ? m : (m?.message || m?.mes || '')).join('\\n');
    }}
  }} catch (e) {{}}
  // 剔除思考块与变量块以免历史噪声误触
  _recent = _recent.replace(/<(?:UpdateVariable|Analysis|JSONPatch|thinking|think)[^>]*>[\\s\\S]*?<\\/(?:UpdateVariable|Analysis|JSONPatch|thinking|think)>/gi, '');

  const _hitBio = new Set();
  const _hitMbti = new Set();

  // 1. 凡在场且存活之已登记人物，必拉取其硬卡与 MBTI
  for (const [name, npc] of Object.entries(_npcs)) {{
    if (!npc || typeof npc !== 'object') continue;
    if (npc.在场 !== false && npc.生死 !== '已死') {{
      if (_allBios.has(name)) _hitBio.add(name);
      if (_allMbtis.has(name)) _hitMbti.add(name);
    }}
  }}

  // 2. 扫最近两楼文本（含本名与别名/尊号），命中则按需拉取（已死者仅拉硬卡查旧事，绝不拉 MBTI 防止复活扮演）
  for (const name of _allBios) {{
    const keys = [name, ...(_aliases[name] || [])];
    if (keys.some(k => k && _recent.includes(k))) {{
      _hitBio.add(name);
      const npc = _npcs[name];
      if (_allMbtis.has(name) && (!npc || (npc.在场 !== false && npc.生死 !== '已死'))) {{
        _hitMbti.add(name);
      }}
    }}
  }}

  const _chunks = [];
  const _push = async (key) => {{
    const t = await getwi(null, key);
    if (t && String(t).trim()) _chunks.push(String(t).trim());
  }};
  for (const name of _hitBio) await _push('人物详情_' + name);
  for (const name of _hitMbti) await _push('MBTI_' + name);
_%>
<%- _chunks.join('\\n\\n') %>
<%_ }} _%>
"""


def build_dispatcher_factions_items_livelihoods(
    factions: list[str],
    items: list[tuple[str, str]],
    livelihoods: list[tuple[str, str, list[str]]],
) -> str:
    fac_json = json.dumps(factions, ensure_ascii=False, separators=(",", ":"))
    item_json = json.dumps(items, ensure_ascii=False, separators=(",", ":"))
    live_json = json.dumps(livelihoods, ensure_ascii=False, separators=(",", ":"))
    return f"""@@private
<%_
{{
  const _factions = {fac_json};
  const _items = {item_json};
  const _lives = {live_json};
  const _hero = getvar('stat_data.主角', {{ defaults: {{}} }}) || {{}};
  const _bag = getvar('stat_data.行囊', {{ defaults: {{}} }}) || {{}};
  const _trend = String(getvar('stat_data.江湖.天下大势', {{ defaults: '承平暗涌' }}) || '承平暗涌');

  let _recent = '';
  try {{
    if (typeof getChatMessages === 'function') {{
      const rows = await getChatMessages(-2);
      if (Array.isArray(rows)) _recent = rows.map(m => typeof m === 'string' ? m : (m?.message || m?.mes || '')).join('\\n');
    }}
  }} catch (e) {{}}
  _recent = _recent.replace(/<(?:UpdateVariable|Analysis|JSONPatch|thinking|think)[^>]*>[\\s\\S]*?<\\/(?:UpdateVariable|Analysis|JSONPatch|thinking|think)>/gi, '');

  const _equipText = JSON.stringify([_hero.势力, _hero.武学, _hero.手持兵刃, _hero.护具衣物, _hero.营生, _bag]);
  const _haystack = _recent + '\\n' + _equipText;

  const _chunks = [];
  const _seen = new Set();
  const _push = async (entryName) => {{
    if (_seen.has(entryName)) return;
    _seen.add(entryName);
    const t = await getwi(null, entryName);
    if (t && String(t).trim()) _chunks.push(String(t).trim());
  }};

  // 1. 势力详情按需拉取
  for (const f of _factions) {{
    if (_haystack.includes(f)) await _push('势力详情_' + f);
  }}

  // 2. 63 条原子化玄经/神兵/运劲/奇珍/世情按需拉取
  for (const [entryName, kw] of _items) {{
    if (entryName === '世情秘闻_北患与天下大势') {{
      if (_trend !== '承平暗涌' || /(?:天下大势|北元南下|肃王谋反|北疆告急|烽火南燃)/.test(_recent)) await _push(entryName);
      continue;
    }}
    if (entryName === '世情秘闻_阴灵鬼煞考') {{
      if (/(?:鬼|阴灵|冥婚|戏楼|无头|中元|鬼节|红轿|鬼新娘|煞气)/.test(_recent)) await _push(entryName);
      continue;
    }}
    if (entryName === '世情秘闻_天地异兽考') {{
      if (/(?:异兽|冻蛟|金蚕蛊王|白虎|赤鳞兽|真龙|凤凰|麒麟)/.test(_recent)) await _push(entryName);
      continue;
    }}
    if (entryName === '世情秘闻_国运与军煞大势') {{
      if (/(?:国运|军煞|气运|望气|龙气|皇城压玄)/.test(_recent)) await _push(entryName);
      continue;
    }}
    if (_haystack.includes(kw)) await _push(entryName);
  }}

  // 3. 8 条独立江湖营生按需拉取（命中主角.营生或近期对话关键词）
  const _myLives = _hero.营生 || {{}};
  for (const [entryName, varKey, kws] of _lives) {{
    if (Object.hasOwn(_myLives, varKey) || kws.some(k => _recent.includes(k))) {{
      await _push(entryName);
    }}
  }}
_%>
<%- _chunks.join('\\n\\n') %>
<%_ }} _%>
"""


def build_dispatcher_storylines_schedules_festivals(
    story_by_prov: dict[str, list[str]],
    schedules: list[str],
    festivals: list[str],
) -> str:
    story_json = json.dumps(story_by_prov, ensure_ascii=False, separators=(",", ":"))
    sched_json = json.dumps(schedules, ensure_ascii=False, separators=(",", ":"))
    fest_json = json.dumps(festivals, ensure_ascii=False, separators=(",", ":"))
    return f"""@@private
<%_
{{
  const _curPlot = String(getvar('stat_data.江湖.剧情线.当前', {{ defaults: '' }}) || '').trim();
  const _donePlots = getvar('stat_data.江湖.剧情线.已完成', {{ defaults: [] }}) || [];
  const _st = String(getvar('stat_data.所在.州', {{ defaults: '' }}) || '');
  const _storyByProv = {story_json};
  const _schedules = {sched_json};
  const _festivals = {fest_json};

  const _chunks = [];
  const _push = async (entryName) => {{
    const t = await getwi(null, entryName);
    if (t && String(t).trim()) _chunks.push(String(t).trim());
  }};

  // 1. 剧情线硬性单线互斥锁：
  //    - 若当前已有激活剧情线，仅拉取该激活线正文，绝对屏蔽其余 37 条剧情线传闻！
  //    - 若当前线为空，才按所在州检查未完成剧情线（由各条目内置 EJS 进一步校验前置、境界与失败阻断）
  if (_curPlot) {{
    await _push('剧情线_' + _curPlot);
  }} else {{
    const _candidates = [...(_storyByProv[_st] || [])];
    // 跨州线在江南亦可触发传闻钩子
    if (_st === '江南') {{
      if (!_candidates.includes('沧海焚舶_下')) _candidates.push('沧海焚舶_下');
      if (!_candidates.includes('龙首开面局')) _candidates.push('龙首开面局');
    }}
    for (const sName of _candidates) {{
      if (!_donePlots.includes(sName)) await _push('剧情线_' + sName);
    }}
  }}

  // 2. 14 条独立日程与 8 条独立节日（每条自带严格月份/日期/州/势力 EJS 守卫，不命中时返回空串占 0 token）
  for (const sc of _schedules) await _push(sc);
  for (const fe of _festivals) await _push(fe);
_%>
<%- _chunks.join('\\n\\n') %>
<%_ }} _%>
"""


def build_dispatcher_rules() -> str:
    return """@@private
<%_
{
  const _inCombat = !!getvar('stat_data.交锋.是否交锋', { defaults: false });
  const _sect = String(getvar('stat_data.主角.势力', { defaults: '散修' }) || '散修');
  const _wanted = String(getvar('stat_data.主角.名号与通缉.通缉.等级', { defaults: '无' }) || '无');
  const _injuries = getvar('stat_data.主角.伤势', { defaults: [] }) || [];
  let _recent = '';
  try {
    if (typeof getChatMessages === 'function') {
      const rows = await getChatMessages(-2);
      if (Array.isArray(rows)) _recent = rows.map(m => typeof m === 'string' ? m : (m?.message || m?.mes || '')).join('\\n');
    }
  } catch (e) {}
  _recent = _recent.replace(/<(?:UpdateVariable|Analysis|JSONPatch|thinking|think)[^>]*>[\\s\\S]*?<\\/(?:UpdateVariable|Analysis|JSONPatch|thinking|think)>/gi, '');

  const _chunks = [];
  const _push = async (name) => {
    const t = await getwi(null, name);
    if (t && String(t).trim()) _chunks.push(String(t).trim());
  };

  if (_inCombat || /(?:交手|出剑|拔刀|出招|偷袭|暗器|围攻|切磋|擂台|死斗|逃跑|脱身|格挡)/.test(_recent)) {
    await _push('规则_战力与交锋');
  }
  if (/(?:突破|破境|破关|冲关|幕间|闭关|休整|运劲|玄经|领悟|真意|练功|吐纳|打坐|岔脉)/.test(_recent)) {
    await _push('规则_境界与破境');
  }
  if (_injuries.length > 0 || /(?:受伤|流血|内伤|毒|中毒|解毒|疗伤|医馆|大夫|抓药|针灸|暗疾|经脉)/.test(_recent)) {
    await _push('规则_伤病与救治');
  }
  if (/(?:银子|银两|文钱|买|卖|客栈|酒楼|盘缠|赏银|赊账|物价|营生|走镖|跑商|赌)/.test(_recent)) {
    await _push('规则_经济与生计');
  }
  if (/(?:好感|情谊|倾心|定情|表白|送礼|相处|同行|恩怨|人情|救命)/.test(_recent)) {
    await _push('规则_人情与相处');
  }
  if (/(?:提亲|成亲|拜堂|嫁|娶|婚约|结发|修罗场|纳妾|私定终身|道侣|鬼妻)/.test(_recent)) {
    await _push('规则_谈婚论嫁与深层情谊');
  }
  if (_sect !== '散修' || /(?:拜师|入门|门规|师父|掌门|长老|俸禄|真传|叛门|门派大比|宗门)/.test(_recent)) {
    await _push('规则_门派内部与师承');
  }
  if (_wanted !== '无' || /(?:通缉|海捕|衙门|捕快|悬赏|杀官|劫狱|追杀|司玄阁拿人)/.test(_recent)) {
    await _push('规则_通缉与追杀');
  }
  if (/(?:结盟|敌对|灭门|火并|宣战|谈判|外交|帮派|势力)/.test(_recent)) {
    await _push('规则_势力与外交');
  }
  if (/(?:风云榜|潜龙榜|名宿榜|玄门谱|绰号|名号|声望|说书人|扬名|上榜)/.test(_recent)) {
    await _push('规则_江湖声望与风云榜');
  }
  if (/(?:奇遇|险地|古洞|遗迹|秘宝|天材地宝|老参|异草|冰窟|毒谷|挖宝)/.test(_recent)) {
    await _push('规则_奇遇险地与天材地宝');
  }
  if (/(?:客栈老板|路人|山贼|土匪|散修|无名小卒|小帮派|随便打听|路边)/.test(_recent)) {
    await _push('规则_随机人物与小势力生成');
  }
  if (/(?:传闻|风声|听说|近况|变强|长进|重逢|几个月后|半年后)/.test(_recent)) {
    await _push('规则_NPC动态成长与传闻');
  }
  const _pendingBt = Array.isArray(getvar('stat_data.主角.待报突破', { defaults: [] }))
    ? getvar('stat_data.主角.待报突破', { defaults: [] }) : [];
  if (_pendingBt.length > 0 || /(?:领悟|悟机|感悟|火候|研武|拆招|指点|练剑|练刀|练功|破招|真意)/.test(_recent)) {
    await _push('规则_招式领悟与悟机');
  }
_%>
<%- _chunks.join('\\n\\n') %>
<%_ } _%>
"""


def main() -> int:
    entries: dict[str, dict] = {}
    uid = 0

    def add(comment: str, content: str, **kwargs) -> None:
        nonlocal uid
        entries[str(uid)] = make_entry(uid, comment, content, **kwargs)
        uid += 1

    # 1. Overview (9)
    for p in sorted((SOURCE / "Overview").glob("*.txt")):
        is_const = p.stem in CONSTANT_OVERVIEWS
        add(p.stem, p.read_text(encoding="utf-8"), constant=is_const, order=20 if is_const else 40)

    # 2. Rules (18)
    for p in sorted((SOURCE / "Rules").glob("*.txt")):
        is_const = p.stem in CONSTANT_RULES
        ord_val = 10 if p.stem == "规则_扮演与文风" else (999 if "后台思维链" in p.stem else (15 if is_const else 60))
        add(p.stem, p.read_text(encoding="utf-8"), constant=is_const, order=ord_val)

    # 3. Regions + Overview + Lean Rosters (25)
    for p in sorted((SOURCE / "World Lore" / "Region").glob("*.txt")):
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=100)

    # 4. Factions (46)
    factions: list[str] = []
    for prov in PROVINCES:
        fdir = SOURCE / "World Lore" / "Factions" / prov
        for p in sorted(fdir.glob("势力详情_*.txt")):
            factions.append(p.stem.replace("势力详情_", "", 1))
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=105)

    # 5. Characters (110 bios + 32 MBTIs)
    all_bios: list[str] = []
    all_mbtis: set[str] = set()
    for prov in PROVINCES:
        cdir = SOURCE / "Character" / prov
        for p in sorted(cdir.glob("人物详情_*.txt")):
            all_bios.append(p.stem.replace("人物详情_", "", 1))
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=110)
        for p in sorted(cdir.glob("MBTI_*.txt")):
            all_mbtis.add(p.stem.replace("MBTI_", "", 1))
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=115)

    # 6. Atomic Items / Xuanjing / Weapons / Relics / Yunjin (63)
    items_meta: list[tuple[str, str]] = []
    for p in sorted((SOURCE / "World Lore" / "Items").glob("*.txt")):
        kw = p.stem.split("_", 1)[1] if "_" in p.stem else p.stem
        items_meta.append((p.stem, kw))
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=120)

    # 7. Storylines (38)
    story_by_prov: dict[str, list[str]] = {prov: [] for prov in PROVINCES}
    for prov in PROVINCES:
        sdir = SOURCE / "World Lore" / "Storylines" / prov
        for p in sorted(sdir.glob("剧情线_*.txt")):
            story_by_prov[prov].append(p.stem.replace("剧情线_", "", 1))
            add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=130)

    # 8. Schedules (14), Festivals (8), Livelihoods (8)
    schedules: list[str] = []
    for p in sorted((SOURCE / "World Lore" / "Schedules").glob("日程_*.txt")):
        schedules.append(p.stem)
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=135)

    festivals: list[str] = []
    for p in sorted((SOURCE / "World Lore" / "Festivals").glob("节日_*.txt")):
        festivals.append(p.stem)
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=136)

    livelihood_kw_map = {
        "营生_镖师走镖": ("镖师", ["走镖", "镖师", "镖局", "押镖", "趟子手", "铁马局"]),
        "营生_文士润笔": ("文士", ["文士", "润笔", "抄书", "代笔", "写信", "校账"]),
        "营生_乐伶弹唱": ("乐伶", ["乐伶", "弹唱", "评弹", "说书", "卖艺", "抚琴", "吹笛"]),
        "营生_猎户药农": ("猎户", ["猎户", "打猎", "采药", "药农", "进山", "挖参"]),
        "营生_远洋出海": ("出海", ["出海", "福船", "远洋", "采珠", "水手", "护船", "跑船"]),
        "营生_赏金缉盗": ("缉盗", ["赏金", "缉盗", "揭榜", "通缉犯", "拿贼", "赏银", "捕盗"]),
        "营生_坐堂行医": ("行医", ["行医", "坐堂", "看诊", "诊金", "义诊", "悬壶", "开方"]),
        "营生_跨州行商": ("行商", ["行商", "倒爷", "贩货", "差价", "倒卖", "货郎", "做买卖"]),
    }
    lives_meta: list[tuple[str, str, list[str]]] = []
    for p in sorted((SOURCE / "World Lore" / "Livelihoods").glob("营生_*.txt")):
        var_k, kws = livelihood_kw_map[p.stem]
        lives_meta.append((p.stem, var_k, kws))
        add(p.stem, p.read_text(encoding="utf-8"), constant=False, order=137)

    # 9. 5 Auto-Generated Constant EJS Leaf-Dispatchers (order 90..94)
    dispatchers = [
        ("叶调度_山河与人名", build_dispatcher_region(), 90),
        ("叶调度_人物与MBTI", build_dispatcher_characters(all_bios, all_mbtis), 91),
        ("叶调度_势力与器物营生", build_dispatcher_factions_items_livelihoods(factions, items_meta, lives_meta), 92),
        ("叶调度_剧情日程与节日", build_dispatcher_storylines_schedules_festivals(story_by_prov, schedules, festivals), 93),
        ("叶调度_规则路由", build_dispatcher_rules(), 94),
    ]
    for d_name, d_code, d_order in dispatchers:
        # Validate EJS JS syntax via node --check
        js_src = extract_ejs_code(d_code)
        with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as tf:
            tf.write(js_src)
            tpath = tf.name
        res = subprocess.run(["node", "--check", tpath], capture_output=True, text=True)
        Path(tpath).unlink(missing_ok=True)
        if res.returncode != 0:
            raise RuntimeError(f"Syntax error in {d_name}: {res.stderr}")
        add(d_name, d_code, constant=True, order=d_order)

    # 10. MVU 4-Piece Variable Layer (order 200..203)
    mvu_dir = SOURCE / "MVU"
    add("[initvar]变量初始化", (mvu_dir / "[initvar]变量初始化.txt").read_text(encoding="utf-8"), constant=True, disable=True, order=199)
    varlist_code = (mvu_dir / "变量列表_EJS压缩投影.txt").read_text(encoding="utf-8")
    js_var = extract_ejs_code(varlist_code)
    with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as tf:
        tf.write(js_var)
        tpath = tf.name
    res = subprocess.run(["node", "--check", tpath], capture_output=True, text=True)
    Path(tpath).unlink(missing_ok=True)
    if res.returncode != 0:
        raise RuntimeError(f"Syntax error in 变量列表_EJS压缩投影: {res.stderr}")
    add("变量列表_EJS压缩投影", varlist_code, constant=True, order=200)
    add("[mvu_update]变量输出格式", (mvu_dir / "[mvu_update]变量输出格式.txt").read_text(encoding="utf-8"), constant=True, order=201)
    add("[mvu_update]变量更新规则", (mvu_dir / "[mvu_update]变量更新规则.txt").read_text(encoding="utf-8"), constant=True, order=202)

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    worldbook = {"entries": entries}
    OUT_PATH.write_text(json.dumps(worldbook, ensure_ascii=False, indent=2), encoding="utf-8")

    const_active = [e for e in entries.values() if e["constant"] and not e["disable"]]
    print(
        f"[OK] Built {OUT_PATH.relative_to(ROOT)}: {len(entries)} total entries "
        f"({len(const_active)} constant active incl. 5 EJS dispatchers + 3 MVU, "
        f"1 disabled [initvar], {len(entries) - len(const_active) - 1} on-demand leaves), "
        f"size={OUT_PATH.stat().st_size:,} bytes."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
