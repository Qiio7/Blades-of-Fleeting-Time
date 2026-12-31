/**
 * 《刀剑遣流年》Engine 08 · 不由己（江湖听风）+ 岁录快照与预算守护引擎
 *
 * 两大核心职责：
 *  一、不由己 · 江湖听风（彻底解决大型开放世界「活人藏抽屉」与「自由游历冷场」）：
 *      四道铁闸确保零打扰、零冲突：
 *        1. 单线互斥铁闸：仅当 stat_data.江湖.剧情线.当前 === "" 时允许触发；跑线中彻底静默。
 *        2. 非战与场景门控：战斗中或荒山雪洞彻底静默；仅于城镇、茶肆、客栈、码头、集市触发。
 *        3. 克制冷淡频率：每至少 3 轮空闲城镇游历才轻落 1 张宣纸听风笺（<rumor_slip>）。
 *        4. 生死与反全知过滤：已死人物永不入池；已完成或前卷断线的剧情线永不入池；绝密暗桩只露明面风声。
 *      只闻其声不强塞到眼前——玩家想寻再衔接，不想理直接略过。
 *
 *  二、岁录楼层快照与上下文预算守护（防撤回串档 + 防长对话降智）：
 *      1. 每轮落盘轻量楼层快照（最多保留近 30 楼），重摇/回溯时自动还原对应楼层状态。
 *      2. 实时监测上下文字符负荷，紧张时自动切换精简模式（leanMode），礼让非核心偶闻注入，保正文质量。
 */
(function (rootScope) {
  'use strict';

  const COOLDOWN_TURNS = 3;
  const MAX_SNAPSHOTS = 30;
  const BUDGET_WARN_CHARS = 48000;
  const BUDGET_LEAN_CHARS = 72000;

  function getTruth() {
    if (rootScope.DJQLN_TRUTH) return rootScope.DJQLN_TRUTH;
    try {
      if (rootScope.parent && rootScope.parent.DJQLN_TRUTH) return rootScope.parent.DJQLN_TRUTH;
    } catch (e) {}
    if (typeof require === 'function') {
      try { return require('./static_truth'); } catch (e) {}
    }
    return null;
  }

  function resolveEffectiveCooldown(statData) {
    let cd = COOLDOWN_TURNS;
    try {
      const truth = getTruth();
      const list = truth && typeof truth.resolveHeroTraits === 'function' ? truth.resolveHeroTraits(statData && statData.主角) : [];
      if (list.some(t => t && t.fx && t.fx.rumorBoost)) {
        cd = Math.max(1, COOLDOWN_TURNS - 1);
      }
    } catch (_) {}
    return cd;
  }

  function resolveTavernEvent(key, fallbackLower) {
    try {
      const te = (typeof tavern_events !== 'undefined' && tavern_events)
        || rootScope.tavern_events
        || (rootScope.parent && rootScope.parent.tavern_events);
      if (te && te[key]) return te[key];
    } catch (e) {}
    return fallbackLower;
  }

  function resolveMvu() {
    try {
      return (typeof Mvu !== 'undefined' && Mvu)
        || rootScope.Mvu
        || (rootScope.parent && rootScope.parent.Mvu)
        || null;
    } catch (e) { return null; }
  }

  // Injected at build time by scripts/build_card_v3.py
  let BUNDLED_POOL = null;
  try {
    BUNDLED_POOL = __DATA_RUMOR_POOL_JSON__;
  } catch (e) {
    BUNDLED_POOL = null;
  }

  // Fallback villain / bounty pool by province (used alongside bundled character & storyline pools)
  const VILLAIN_POOL = Object.freeze({
    '襄州': [
      { id: 'vil_xz_1', target: '伏牛黑旗', place: '襄州·汉水樊口渡', text: '昨夜有行商在樊口渡口遭伏牛黑旗残众劫了三箱药材，州衙已挂出三十两花红缉拿领头独眼汉。' },
      { id: 'vil_xz_2', target: '潜龙峡山匪', place: '襄州·潜龙峡古道', text: '潜龙峡近来盘踞了一伙关外流窜刀客，专挑落单镖车下手，寻常三四生好手也不敢轻易孤身闯峡。' },
    ],
    '江南': [
      { id: 'vil_jn_1', target: '太湖水匪', place: '江南·太湖云帆古渡', text: '太湖芦苇荡近旬冒出一帮专劫夜航丝船的蒙面水贼，云帆水帮悬赏二十两寻人查清其暗桩落脚处。' },
    ],
    '杭州': [
      { id: 'vil_hz_1', target: '钱塘采花盗', place: '杭州·西湖外堤', text: '钱塘城东连丢两户大宅银匣，贼人轻功湿滑溜、墙头仅留半截墨竹签，府衙正暗贴海捕文书。' },
    ],
    '汴京': [
      { id: 'vil_bj_1', target: '朱仙镇暗桩', place: '汴京·朱仙镇外官道', text: '朱仙镇茶棚昨夜起了一场暗斗，两具蒙面尸首倒在官道芦丛里，腰间却无半点门派印记，京畿捕快已封了半条街。' },
    ],
    '巴蜀': [
      { id: 'vil_bs_1', target: '私盐悍枭', place: '巴蜀·自贡盐道', text: '自贡井盐道上几名私枭为了争水运码头动了真火，听说连青城山巡山弟子都被暗弩逼退过一次。' },
    ],
    '东越': [
      { id: 'vil_dy_1', target: '鬼哭屿海寇', place: '东越·宁海港外滩', text: '宁海港渔民说前夜迷雾里望见挂黑帆的快船贴着鬼哭屿掠过，天明便有商栈丢了整箱南洋沉香。' },
    ],
    '秦川': [
      { id: 'vil_qc_1', target: '冻蛟岭劫客', place: '秦川·冻蛟岭驿道', text: '冻蛟岭风雪渐紧，有一伙使弯刀的塞外马贼伪装商队混入暮霜集，专打听独行侠客的兵器来路。' },
    ],
    '燕云': [
      { id: 'vil_yy_1', target: '北境细作', place: '燕云·绝尘镇酒肆', text: '绝尘镇口昨夜盘查出两匹蹄铁异样的快马，肃王府玄甲斥候正悬赏寻那名连夜遁入荒沙的灰袍探子。' },
    ],
    '徐海': [
      { id: 'vil_xh_1', target: '黑狼帐游骑', place: '徐海·赤草滩', text: '赤草滩北岸近几日频见小股黑狼帐游骑试探边堡，昭武镇西军已告诫过往商旅日落后切莫出关。' },
    ],
    '荆州': [
      { id: 'vil_jz_1', target: '洞庭翻江匪', place: '荆州·洞庭芦花泽', text: '洞庭湖心昨夜火光一闪，一艘楚商米船被凿沉半舱，据传是水寨里不服管束的恶蛟私下动了手。' },
    ],
    '九华': [
      { id: 'vil_jh_1', target: '修罗楼暗客', place: '九华·栖凤集外林', text: '栖凤集外古刹墙角今晨被人钉了一封血字帖，江湖客都避之不及，低声议论怕是修罗楼又在九华接了买命单。' },
    ],
    '云滇': [
      { id: 'vil_yd_1', target: '茶马劫毒匪', place: '云滇·盘虬岭古驿', text: '盘虬岭马帮昨夜失了三驮解瘴奇草，押队脚夫皆中了迷魂烟昏睡至晌午，药市掌柜正高价寻懂医理武艺之人追查。' },
    ],
  });

  // 45-storyline hard realm & prerequisite gates (synchronized with scripts/build_worldbook.py)
  const STORY_GATES = Object.freeze({
    '无头驼铃驿': { min: 0, max: 5 },
    '玉华血药劫': { min: 1 }, '陈仓雪镖劫': { min: 1 }, '聚贤楚风会': { min: 1 },
    '雨夜空戏楼': { min: 1 }, '红轿冥婚夜': { min: 1 }, '青灯醉狐录': { min: 1 },
    '画中绛衣魅': { min: 1 }, '金雀错牌': { min: 1 }, '素月看诊趣': { min: 1 },
    '秋坪会剑趣': { min: 1, req: ['玉华血药劫'] },
    '万花洁癖劫': { min: 6, any: ['嵊溪残碑', '百花琴劫'] },
    '锦官火锅局': { min: 1, any: ['天门千机试', '断丝画眉'] },
    '樊楼微服趣': { min: 1, any: ['慈宁丹案', '武成秋闱大比'] },
    '凌霄偷雪酿': { min: 1, any: ['残剑问天', '冻蛟开匣', '凌霄问梅'] },
    '潜龙清修辩': { min: 4 }, '孤剑折沙': { min: 4 }, '鬼啸断粮案': { min: 4 },
    '巴丘夜航录': { min: 4 }, '盘虬茶马劫': { min: 4 }, '沧海焚舶_上': { min: 4 },
    '潮生沉珠录': { min: 4 }, '烟柳叠翠劫': { min: 4 }, '惊雷残图': { min: 4 },
    '断魄夜账': { min: 4 }, '武成秋闱大比': { min: 4 }, '青螺净污局': { min: 4 },
    '楚泽山鬼谣': { min: 4 }, '断丝画眉': { min: 4 }, '悬棺古僵录': { min: 4 },
    '凌霄问梅': { min: 4 },
    '百花琴劫': { min: 6 }, '绝壁僧楼案': { min: 6 }, '瘴海花影录': { min: 6 },
    '天门千机试': { min: 6 },
    '沧海焚舶_下': { min: 6, req: ['沧海焚舶_上'], notFailed: '沧海焚舶_上' },
    '毒蛊天心': { min: 6 }, '冻蛟开匣': { min: 6 }, '御街弹藩录': { min: 6 },
    '慈宁丹案': { min: 6 }, '残剑问天': { min: 6 }, '嵊溪残碑': { min: 6 },
    '赤草狼烟': { min: 7 }, '瀚海焚香劫': { min: 7 },
    '龙首开面局': { min: 7, clues: 2 },
  });
  const CLUE_PLOTS = ['断魄夜账', '金雀错牌', '冻蛟开匣', '惊雷残图', '沧海焚舶_下', '毒蛊天心', '御街弹藩录', '慈宁丹案'];

  function isStoryGatePassed(storyName, realm, doneStories, endRecs) {
    const g = STORY_GATES[storyName];
    if (!g) return false;
    if (typeof g.min === 'number' && realm < g.min) return false;
    if (typeof g.max === 'number' && realm > g.max) return false;
    if (Array.isArray(g.req) && !g.req.every(x => doneStories.has(x))) return false;
    if (Array.isArray(g.any) && !g.any.some(x => doneStories.has(x))) return false;
    if (typeof g.clues === 'number') {
      const cnt = CLUE_PLOTS.filter(x => doneStories.has(x)).length;
      if (cnt < g.clues) return false;
    }
    if (g.notFailed) {
      const prevEnd = String(endRecs[g.notFailed] || '');
      if (prevEnd.includes('失手') || prevEnd.includes('断线') || prevEnd.includes('旁观')) return false;
    }
    return true;
  }

  function defaultRng() {
    try {
      const c = (typeof crypto !== 'undefined' ? crypto : (rootScope.crypto || (rootScope.parent && rootScope.parent.crypto)));
      if (c && typeof c.getRandomValues === 'function') {
        const a = new Uint32Array(1);
        c.getRandomValues(a);
        return a[0] / 4294967296;
      }
    } catch (e) {}
    return Math.random();
  }

  function getPool() {
    if (BUNDLED_POOL && typeof BUNDLED_POOL === 'object') return BUNDLED_POOL;
    return { chars: [], stories: [] };
  }

  function isTownScene(statData) {
    const loc = `${(statData && statData.所在 && statData.所在.具体地点) || ''} ${(statData && statData.所在 && statData.所在.环境) || ''}`;
    const isPrivateOrWild = /(?:荒山|深山|雪洞|古墓|荒野|山林|峡谷|绝壁|密林|荒漠|毒谷|官道行途|海上|皇宫|寝殿|内寝|地牢|天牢|密室|船舱|水牢|山洞|石窟|溶洞|冰渊)/.test(loc);
    if (isPrivateOrWild) return false;
    return /(?:城|府|镇|集|坊|市|街|瓦市|赌坊|酒楼|酒肆|客栈|茶肆|茶楼|茶棚|港口|码头|画舫|医庐|书院|寺|观|驿站)/.test(loc);
  }

  /**
   * 评估上下文字符预算，返回 { totalChars, status: 'ok'|'warn'|'lean', leanMode }
   */
  function evaluateContextBudget(messages) {
    const list = Array.isArray(messages) ? messages : [];
    let totalChars = 0;
    for (const m of list) {
      const txt = typeof m === 'string' ? m : String((m && (m.message || m.mes || m.content)) || '');
      totalChars += txt.length;
    }
    const leanMode = totalChars >= BUDGET_LEAN_CHARS;
    const status = leanMode ? 'lean' : (totalChars >= BUDGET_WARN_CHARS ? 'warn' : 'ok');
    return { totalChars, status, leanMode };
  }

  /**
   * 轻量楼层快照管理（按 chatId 隔离，支持撤回/重摇精准还原且切换聊天绝不串档）
   */
  function resolveChatKey(explicitChatId) {
    if (explicitChatId) return String(explicitChatId);
    try {
      const fn = (typeof getCurrentChatId === 'function' && getCurrentChatId)
        || rootScope.getCurrentChatId
        || (rootScope.parent && rootScope.parent.getCurrentChatId);
      if (typeof fn === 'function') {
        const cid = fn();
        if (cid) return String(cid);
      }
      const st = rootScope.SillyTavern || (rootScope.parent && rootScope.parent.SillyTavern);
      if (st && typeof st.getContext === 'function') {
        const ctx = st.getContext();
        if (ctx && ctx.chatId) return String(ctx.chatId);
      }
    } catch (e) {}
    return 'default_chat';
  }

  const snapshotStore = {
    byChat: {}, // { [chatId]: [{ floorId, ts, statData }] }
    rumorLog: [], // [{ kind, title, place, text, ts }]
    idleTurnsSinceRumor: COOLDOWN_TURNS, // ready on first valid free-roam turn after cooldown
    seenRumorIds: new Set(),
  };

  function getChatHistory(chatId) {
    const key = resolveChatKey(chatId);
    if (!snapshotStore.byChat[key]) snapshotStore.byChat[key] = [];
    return snapshotStore.byChat[key];
  }

  function saveFloorSnapshot(floorId, statData, chatId) {
    if (floorId == null || !statData || typeof statData !== 'object') return false;
    const hist = getChatHistory(chatId);
    const clone = JSON.parse(JSON.stringify(statData));
    const idx = hist.findIndex(x => x.floorId === floorId);
    const entry = { floorId, ts: Date.now(), statData: clone };
    if (idx >= 0) hist[idx] = entry;
    else hist.push(entry);
    if (hist.length > MAX_SNAPSHOTS) {
      hist.splice(0, hist.length - MAX_SNAPSHOTS);
    }
    return true;
  }

  const RUMOR_SURFACE_ALIAS = {
    '涂山小雀': '小雀',
    '戚梦洲': '沈知白',
    '绯夜玥': '七时',
    '李空厌': '公子阙',
    '温瓷': '长夜欢',
    '阴重华': '阴散人',
  };

  function resolveRumorNpcState(npcs, name) {
    if (!npcs || typeof npcs !== 'object') return null;
    if (npcs[name] && typeof npcs[name] === 'object') return npcs[name];
    const alias = RUMOR_SURFACE_ALIAS[name];
    if (alias && npcs[alias] && typeof npcs[alias] === 'object') return npcs[alias];
    return null;
  }

  function restoreFloorSnapshot(floorId, chatId, opts = {}) {
    const hist = getChatHistory(chatId);
    let found = hist.find(x => x.floorId === floorId);
    if (!found && opts && opts.mode === 'before') {
      const prior = hist.filter(x => typeof x.floorId === 'number' && x.floorId < floorId).sort((a, b) => b.floorId - a.floorId);
      found = prior[0] || null;
    } else if (!found && opts && opts.mode === 'lte') {
      const lte = hist.filter(x => typeof x.floorId === 'number' && x.floorId <= floorId).sort((a, b) => b.floorId - a.floorId);
      found = lte[0] || null;
    }
    if (!found) return null;
    return JSON.parse(JSON.stringify(found.statData));
  }

  function listSnapshots(chatId) {
    return getChatHistory(chatId).map(x => ({ floorId: x.floorId, ts: x.ts }));
  }

  /**
   * 抽取一条完全合法、无剧透、无冲突的「不由己 · 江湖听风」偶闻
   */
  function pickEligibleRumor(statData, {
    rng = defaultRng,
    cooldownTurns = null,
    leanMode = false,
    customPool = null,
    chatPauseAutoPlot = null,
  } = {}) {
    if (!statData || typeof statData !== 'object') return null;
    if (leanMode) return null;

    // Gate 1: Hard single-active-storyline mutual exclusion!
    const pl = (statData.江湖 && statData.江湖.剧情线) || {};
    if (pl.当前 && String(pl.当前).trim() !== '') return null;

    // Gate 2: Never during combat!
    if (statData.交锋 && statData.交锋.是否交锋) return null;

    // Gate 3: Only in town/tavern/dock/market!
    if (!isTownScene(statData)) return null;

    // Gate 4: Cooldown check (shortened by 1 turn if hero has fx.rumorBoost, min 1)
    const curCd = cooldownTurns != null ? cooldownTurns : snapshotStore.idleTurnsSinceRumor;
    const reqCd = resolveEffectiveCooldown(statData);
    if (curCd < reqCd) return null;

    const curProv = (statData.所在 && statData.所在.州) || '襄州';
    const npcs = statData.人物 || {};
    const doneStories = new Set(Array.isArray(pl.已完成) ? pl.已完成 : []);
    const endRecs = (pl.结局记录 && typeof pl.结局记录 === 'object') ? pl.结局记录 : {};
    const pool = customPool || getPool();

    const candidates = [];

    // Pool A: 【芳闻 · 人物行踪】 (alive, off-scene, current province, anti-spoiler!)
    for (const c of (pool.chars || [])) {
      if (c.prov !== curProv) continue;
      const npcState = resolveRumorNpcState(npcs, c.name);
      if (npcState && (npcState.生死 === '已死' || npcState.在场 === true)) continue;
      const rid = `char_${c.name}`;
      if (snapshotStore.seenRumorIds.has(rid)) continue;
      const dispName = RUMOR_SURFACE_ALIAS[c.name] || c.name;
      candidates.push({
        id: rid,
        kind: '芳闻',
        title: `${dispName}近况`,
        place: `${c.prov}·${c.spot || c.faction}`,
        text: c.text,
      });
    }

    // Pool B: 【恶闻 · 凶徒悬赏】
    for (const v of (VILLAIN_POOL[curProv] || [])) {
      if (snapshotStore.seenRumorIds.has(v.id)) continue;
      candidates.push({
        id: v.id,
        kind: '恶闻',
        title: `${v.target}风声`,
        place: v.place,
        text: v.text,
      });
    }

    // Pool C: 【奇闻 · 本州未完成且满足硬境界与前置门禁的剧情线暗钩】（玩家开启「暂停自动接入」或 chat 级防重摇锁时彻底跳过）
    const effectivePause = (chatPauseAutoPlot === true || chatPauseAutoPlot === false)
      ? chatPauseAutoPlot
      : Boolean(pl.暂停自动接入);
    if (!effectivePause) {
      const rawR = statData && statData.主角 && statData.主角.境界 && statData.主角.境界.境;
      const curRealm = Number.isFinite(Number(rawR)) ? Number(rawR) : 1;
      for (const s of (pool.stories || [])) {
        if (s.prov !== curProv) continue;
        if (doneStories.has(s.name)) continue;
        if (!isStoryGatePassed(s.name, curRealm, doneStories, endRecs)) continue;
        const rid = `story_${s.name}`;
        if (snapshotStore.seenRumorIds.has(rid)) continue;
        candidates.push({
          id: rid,
          kind: '奇闻',
          title: s.hookTitle || `${curProv}市井异闻`,
          place: `${s.prov}·茶楼风声`,
          text: s.text,
        });
      }
    }

    if (!candidates.length) return null;
    const picked = candidates[Math.floor(rng() * candidates.length) % candidates.length];
    return picked;
  }

  function buildPreTurnRumorFact(statData, options = {}) {
    const picked = pickEligibleRumor(statData, options);
    if (!picked) {
      // Increment idle counter only when truly free-roaming in town
      const pl = (statData && statData.江湖 && statData.江湖.剧情线) || {};
      const inCombat = Boolean(statData && statData.交锋 && statData.交锋.是否交锋);
      if ((!pl.当前 || !String(pl.当前).trim()) && !inCombat && isTownScene(statData)) {
        snapshotStore.idleTurnsSinceRumor += 1;
      }
      return '';
    }

    snapshotStore.idleTurnsSinceRumor = 0;
    snapshotStore.seenRumorIds.add(picked.id);
    snapshotStore.rumorLog.unshift({ ...picked, ts: Date.now() });
    if (snapshotStore.rumorLog.length > 12) snapshotStore.rumorLog.length = 12;

    return [
      '<engine_rumor_fact>',
      `【不由己·江湖听风（仅为可忽略的背景候选，不代表本轮场景已发生；不得要求正文呈现、不得据此改写人物在场/生死/关系或推进剧情；仅玩家主动追寻时方可在后续楼层展开）】`,
      `placement: 仅当玩家主动打听该线索且正文已成立实际听闻时，在 <content> 对应段落之后独立呈现风声笺，不复述笺文；否则省略。`,
      '<rumor_slip>',
      `[类目|${picked.kind}]`,
      `[地点|${picked.place}]`,
      `[风声|${picked.text}]`,
      '</rumor_slip>',
      '</engine_rumor_fact>',
    ].join('\n');
  }

  function getRecentRumors() {
    return snapshotStore.rumorLog.slice();
  }

  /**
   * 岁录瘦身：清理历史楼层（早于最近 keepTail 楼，且永不动第 0 楼与当前状态）的冗余旧快照与非活动分页变量
   */
  function compactHistoricalSnapshots(chat, keepTail = 30) {
    const list = Array.isArray(chat) ? chat : [];
    const safeKeep = Math.max(10, Number(keepTail) || 30);
    const cutoff = Math.max(1, list.length - safeKeep);
    const report = {
      scannedFloors: 0,
      cleanedFloors: 0,
      freedSwipes: 0,
      removedKeys: 0,
      estimatedBytesSaved: 0,
      keptTail: safeKeep,
    };
    if (list.length <= safeKeep + 1) return report;

    const REDUNDANT_KEYS = ['stat_data', 'display_data', 'delta_data', 'initialized_variables', '__djqln_cache'];
    for (let i = 1; i < cutoff; i++) {
      const m = list[i];
      if (!m || m.is_system || !Array.isArray(m.variables) || !m.variables.length) continue;
      report.scannedFloors += 1;
      const activeSwipe = Number.isInteger(m.swipe_id) ? m.swipe_id : 0;
      let floorTouched = false;

      for (let sw = 0; sw < m.variables.length; sw++) {
        const slot = m.variables[sw];
        if (!slot || typeof slot !== 'object') continue;
        if (sw !== activeSwipe) {
          try { report.estimatedBytesSaved += JSON.stringify(slot).length; } catch (_) {}
          m.variables[sw] = {};
          report.freedSwipes += 1;
          floorTouched = true;
          continue;
        }
        for (const k of REDUNDANT_KEYS) {
          if (Object.hasOwn(slot, k)) {
            try { report.estimatedBytesSaved += JSON.stringify(slot[k]).length; } catch (_) {}
            delete slot[k];
            report.removedKeys += 1;
            floorTouched = true;
          }
        }
      }
      if (floorTouched) report.cleanedFloors += 1;
    }
    return report;
  }

  function resetRuntimeState() {
    snapshotStore.byChat = {};
    snapshotStore.rumorLog = [];
    snapshotStore.idleTurnsSinceRumor = COOLDOWN_TURNS;
    snapshotStore.seenRumorIds = new Set();
  }

  function bindTavernHelper() {
    const on = typeof eventOn === 'function' ? eventOn : (rootScope.eventOn || (rootScope.parent && rootScope.parent.eventOn));
    const off = typeof eventRemoveListener === 'function' ? eventRemoveListener : (rootScope.eventRemoveListener || (rootScope.parent && rootScope.parent.eventRemoveListener));
    const inject = typeof injectPrompts === 'function' ? injectPrompts : (rootScope.injectPrompts || (rootScope.parent && rootScope.parent.injectPrompts));
    const uninject = typeof uninjectPrompts === 'function' ? uninjectPrompts : (rootScope.uninjectPrompts || (rootScope.parent && rootScope.parent.uninjectPrompts));
    const gv = typeof getVariables === 'function' ? getVariables : (rootScope.getVariables || (rootScope.parent && rootScope.parent.getVariables));
    const rv = typeof replaceVariables === 'function' ? replaceVariables : (rootScope.replaceVariables || (rootScope.parent && rootScope.parent.replaceVariables));
    const getMsgs = typeof getChatMessages === 'function' ? getChatMessages : (rootScope.getChatMessages || (rootScope.parent && rootScope.parent.getChatMessages));
    if (typeof on !== 'function' || typeof gv !== 'function') return;

    const disposers = [];
    const subEvent = (evName, fn) => {
      if (!evName) return;
      on(evName, fn);
      if (typeof off === 'function') disposers.push(() => { try { off(evName, fn); } catch (_) {} });
    };

    const evBeforeGen = resolveTavernEvent('GENERATION_AFTER_COMMANDS', 'generation_after_commands');
    const evMsgRecv = resolveTavernEvent('MESSAGE_RECEIVED', 'message_received');
    const evMsgSwiped = resolveTavernEvent('MESSAGE_SWIPED', 'message_swiped');
    const evMsgDeleted = resolveTavernEvent('MESSAGE_DELETED', 'message_deleted');
    const evChatChanged = resolveTavernEvent('CHAT_CHANGED', 'chat_changed');

    const readLatest = async () => {
      const mvu = resolveMvu();
      if (mvu && typeof mvu.getMvuData === 'function') {
        try {
          const opt = { type: 'message', message_id: 'latest' };
          const d = await mvu.getMvuData(opt);
          if (d && d.stat_data) return { vars: d, fromMvu: true, save: () => (typeof mvu.replaceMvuData === 'function' ? mvu.replaceMvuData(d, opt) : Promise.resolve()) };
        } catch (_) {}
      }
      for (const opt of [{ type: 'message', message_id: 'latest' }, { type: 'chat' }]) {
        try {
          const v = await gv(opt);
          if (v && v.stat_data) return { vars: v, fromMvu: false, save: () => (typeof rv === 'function' ? rv(v, opt) : Promise.resolve()) };
        } catch (_) {}
      }
      return null;
    };

    const isExtraAnalysis = () => {
      try {
        const mvu = resolveMvu();
        return Boolean(mvu && typeof mvu.isDuringExtraAnalysis === 'function' && mvu.isDuringExtraAnalysis() === true);
      } catch (_) { return false; }
    };

    let pendingTurnActive = false;
    let settling = false;
    let pendingRumorCommit = null;

    const patchChatVars = async (updater) => {
      const uv = typeof updateVariablesWith === 'function'
        ? updateVariablesWith
        : (rootScope.updateVariablesWith || (rootScope.parent && rootScope.parent.updateVariablesWith));
      if (typeof uv === 'function') {
        try {
          await uv((v) => {
            const o = (v && typeof v === 'object') ? v : {};
            updater(o);
            return o;
          }, { type: 'chat' });
          return;
        } catch (_) {}
      }
      if (typeof gv === 'function' && typeof rv === 'function') {
        const cv = await gv({ type: 'chat' });
        const nextCv = (cv && typeof cv === 'object') ? { ...cv } : {};
        updater(nextCv);
        await rv(nextCv, { type: 'chat' });
      }
    };

    subEvent(evBeforeGen, async (type, options, dryRun) => {
      try {
        if (dryRun === true || (options && options.dryRun === true) || isExtraAnalysis()) {
          if (typeof uninject === 'function') await uninject(['djqln_rumor_fact']);
          return;
        }
        pendingTurnActive = true;
        pendingRumorCommit = null;
        if (typeof uninject === 'function') await uninject(['djqln_rumor_fact']);
        const slot = await readLatest();
        const vars = slot && slot.vars;
        if (!vars || !vars.stat_data) return;
        let leanMode = false;
        try {
          const st = (typeof SillyTavern !== 'undefined' && SillyTavern)
            || rootScope.SillyTavern
            || (rootScope.parent && rootScope.parent.SillyTavern);
          const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
          if (ctx && Array.isArray(ctx.chat)) {
            let totalChars = 0;
            for (const m of ctx.chat) {
              if (!m) continue;
              totalChars += String(m.mes || m.message || '').length;
              if (totalChars >= BUDGET_LEAN_CHARS) { leanMode = true; break; }
            }
          } else if (typeof getMsgs === 'function') {
            const allMsgs = await getMsgs('0-{{lastMessageId}}');
            const budget = evaluateContextBudget(allMsgs);
            leanMode = budget.leanMode;
          }
        } catch (_) {}
        let chatPauseAutoPlot = null;
        try {
          const cv = await gv({ type: 'chat' });
          if (cv && (cv.djqln_pause_auto_plot === true || cv.djqln_pause_auto_plot === false)) {
            chatPauseAutoPlot = cv.djqln_pause_auto_plot;
          }
          // 防先天命格因重摇或额外模型误删而丢失：尊重跳过标记 djqln_traits_skipped
          const backedTraits = cv && Array.isArray(cv.djqln_backfilled_traits)
            ? cv.djqln_backfilled_traits.map((x) => String(x || '').trim()).filter((x) => x && x !== '$__META_EXTENSIBLE__$').slice(0, 12)
            : [];
          if (vars.stat_data && vars.stat_data.主角) {
            const curTraits = Array.isArray(vars.stat_data.主角.先天特质)
              ? vars.stat_data.主角.先天特质.filter((x) => x && x !== '$__META_EXTENSIBLE__$')
              : [];
            if (backedTraits.length && !curTraits.length && cv.djqln_traits_skipped !== true) {
              vars.stat_data.主角.先天特质 = backedTraits.slice();
              await slot.save();
            } else if (curTraits.length && !backedTraits.length) {
              await patchChatVars((nextCv) => {
                nextCv.djqln_traits_locked = true;
                nextCv.djqln_traits_skipped = false;
                nextCv.djqln_backfilled_traits = curTraits.slice();
              });
            }
          }
        } catch (_) {}
        const fact = buildPreTurnRumorFact(vars.stat_data, { leanMode, chatPauseAutoPlot });
        if (fact && typeof inject === 'function') {
          pendingRumorCommit = snapshotStore.rumorLog[0] || null;
          await inject([{ id: 'djqln_rumor_fact', position: 'in_chat', depth: 1, role: 'system', content: fact }]);
        }
      } catch (e) {}
    });

    function hasTimeCoordinator() {
      try {
        return Boolean(rootScope.DJQLN_TIME || (rootScope.parent && rootScope.parent.DJQLN_TIME));
      } catch (_) { return false; }
    }

    async function captureLatestFloorSnapshot() {
      // When Engine 04 (DJQLN_TIME) is active, 04 calls saveFloorSnapshot immediately AFTER its atomic slot.save()
      // so the snapshot always captures post-turn time/wuji/situation instead of stale pre-04 state.
      if (hasTimeCoordinator()) return;
      try {
        const slot = await readLatest();
        const vars = slot && slot.vars;
        if (!vars || !vars.stat_data) return;
        let floorId = Date.now();
        if (typeof getMsgs === 'function') {
          const rows = await getMsgs(-1);
          if (Array.isArray(rows) && rows.length && rows[rows.length - 1]?.message_id != null) {
            floorId = rows[rows.length - 1].message_id;
          }
        }
        saveFloorSnapshot(floorId, vars.stat_data);
      } catch (e) {}
    }

    async function restoreLatestFloorIfNonMvu(mode = 'exact') {
      try {
        // MVU stores independent stat_data natively on every floor AND every swipe;
        // never clobber an active MVU message's own stat_data with an in-memory snapshot!
        const mvu = resolveMvu();
        if (mvu && typeof mvu.getMvuData === 'function') {
          try {
            const cur = await mvu.getMvuData({ type: 'message', message_id: 'latest' });
            if (cur && cur.stat_data) return;
          } catch (_) {}
        }
        if (typeof getMsgs !== 'function') return;
        const rows = await getMsgs(-1);
        const floorId = Array.isArray(rows) && rows.length ? rows[rows.length - 1]?.message_id : null;
        if (floorId == null) return;
        const snap = restoreFloorSnapshot(floorId, undefined, { mode });
        if (!snap) return;
        if (mode === 'lte' && typeof floorId === 'number') {
          const hist = getChatHistory();
          for (let i = hist.length - 1; i >= 0; i--) {
            if (typeof hist[i].floorId === 'number' && hist[i].floorId > floorId) hist.splice(i, 1);
          }
        }
        const slot = await readLatest();
        if (!slot || !slot.vars) return;
        slot.vars.stat_data = snap;
        await slot.save();
      } catch (e) {}
    }

    let snapTimer = null;
    let mvuBound = false;
    function tryBindMvu() {
      const mvu = resolveMvu();
      const evEnd = mvu && mvu.events && mvu.events.VARIABLE_UPDATE_ENDED;
      if (!mvuBound && evEnd) {
        mvuBound = true;
        subEvent(evEnd, async () => {
          if (snapTimer) { clearTimeout(snapTimer); snapTimer = null; }
          if (settling || isExtraAnalysis() || !pendingTurnActive) return;
          pendingTurnActive = false;
          settling = true;
          try {
            await captureLatestFloorSnapshot();
          } finally {
            settling = false;
          }
        });
      }
      return mvuBound;
    }
    if (!tryBindMvu()) {
      const waitInit = typeof waitGlobalInitialized === 'function'
        ? waitGlobalInitialized
        : (rootScope.waitGlobalInitialized || (rootScope.parent && rootScope.parent.waitGlobalInitialized));
      if (typeof waitInit === 'function') {
        Promise.resolve(waitInit('Mvu')).then(tryBindMvu).catch(() => {});
      }
    }

    const evGenStopped = resolveTavernEvent('GENERATION_STOPPED', 'generation_stopped');
    subEvent(evGenStopped, async () => {
      if (pendingRumorCommit) {
        snapshotStore.seenRumorIds.delete(pendingRumorCommit.id);
        snapshotStore.rumorLog = snapshotStore.rumorLog.filter(x => x.id !== pendingRumorCommit.id);
        snapshotStore.idleTurnsSinceRumor = COOLDOWN_TURNS;
        pendingRumorCommit = null;
      }
      try {
        if (typeof uninject === 'function') await uninject(['djqln_rumor_fact']);
      } catch (_) {}
    });

    subEvent(evMsgRecv, () => {
      if (snapTimer) { clearTimeout(snapTimer); snapTimer = null; }
      pendingRumorCommit = null;
      try {
        if (typeof uninject === 'function') uninject(['djqln_rumor_fact']);
      } catch (_) {}
      if (!isExtraAnalysis()) pendingTurnActive = true;
      if (hasTimeCoordinator()) return;
      if (tryBindMvu()) return;
      pendingTurnActive = false;
      return captureLatestFloorSnapshot();
    });
    subEvent(evMsgSwiped, () => restoreLatestFloorIfNonMvu('before'));
    subEvent(evMsgDeleted, () => restoreLatestFloorIfNonMvu('lte'));
    subEvent(evChatChanged, async () => {
      if (snapTimer) { clearTimeout(snapTimer); snapTimer = null; }
      pendingTurnActive = false;
      settling = false;
      snapshotStore.idleTurnsSinceRumor = COOLDOWN_TURNS;
      snapshotStore.rumorLog = [];
      snapshotStore.seenRumorIds = new Set();
      try {
        if (typeof uninject === 'function') await uninject(['djqln_rumor_fact']);
      } catch (_) {}
    });

    const cleanup = () => {
      if (snapTimer) { clearTimeout(snapTimer); snapTimer = null; }
      while (disposers.length) {
        const fn = disposers.pop();
        try { fn(); } catch (_) {}
      }
    };
    try {
      if (typeof rootScope.addEventListener === 'function') {
        rootScope.addEventListener('pagehide', cleanup, { once: true });
        rootScope.addEventListener('unload', cleanup, { once: true });
        rootScope.addEventListener('script-unload', cleanup, { once: true });
      }
    } catch (_) {}
  }

  const API = Object.freeze({
    VERSION: '0.9.0',
    COOLDOWN_TURNS,
    BUDGET_WARN_CHARS,
    BUDGET_LEAN_CHARS,
    evaluateContextBudget,
    saveFloorSnapshot,
    restoreFloorSnapshot,
    listSnapshots,
    compactHistoricalSnapshots,
    pickEligibleRumor,
    buildPreTurnRumorFact,
    getRecentRumors,
    resetRuntimeState,
    bindTavernHelper,
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  try {
    rootScope.DJQLN_RUMOR_GUARD = API;
    if (rootScope.parent && rootScope.parent !== rootScope) rootScope.parent.DJQLN_RUMOR_GUARD = API;
  } catch (e) {}

  bindTavernHelper();
})(typeof globalThis !== 'undefined' ? globalThis : window);
