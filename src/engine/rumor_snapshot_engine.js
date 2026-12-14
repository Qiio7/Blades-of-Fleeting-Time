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

  // Multi-volume dependency gate (never tease part 2 if part 1 failed or not completed!)
  const STORY_DEPS = Object.freeze({
    '沧海焚舶_下': { prev: '沧海焚舶_上', blockedEndings: ['失手断线', '袖手旁观'] },
  });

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
    const isWild = /(?:荒山|深山|雪洞|古墓|荒野|山林|峡谷|绝壁|密林|荒漠|毒谷|官道行途|海上)/.test(loc);
    const isTown = /(?:城|府|镇|集|坊|市|街|瓦市|赌坊|酒楼|客栈|茶肆|港口|码头|画舫|医庐|书院|寺|观)/.test(loc);
    return isTown || !isWild;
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

  function restoreFloorSnapshot(floorId, chatId) {
    const hist = getChatHistory(chatId);
    const found = hist.find(x => x.floorId === floorId);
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

    // Gate 4: Cooldown check
    const curCd = cooldownTurns != null ? cooldownTurns : snapshotStore.idleTurnsSinceRumor;
    if (curCd < COOLDOWN_TURNS) return null;

    const curProv = (statData.所在 && statData.所在.州) || '襄州';
    const npcs = statData.人物 || {};
    const doneStories = new Set(Array.isArray(pl.已完成) ? pl.已完成 : []);
    const endRecs = (pl.结局记录 && typeof pl.结局记录 === 'object') ? pl.结局记录 : {};
    const pool = customPool || getPool();

    const candidates = [];

    // Pool A: 【芳闻 · 人物行踪】 (alive, off-scene, current province, anti-spoiler!)
    for (const c of (pool.chars || [])) {
      if (c.prov !== curProv) continue;
      const npcState = npcs[c.name];
      if (npcState && (npcState.生死 === '已死' || npcState.在场 === true)) continue;
      const rid = `char_${c.name}`;
      if (snapshotStore.seenRumorIds.has(rid)) continue;
      candidates.push({
        id: rid,
        kind: '芳闻',
        title: `${c.name}近况`,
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

    // Pool C: 【奇闻 · 本州未完成且未断线的剧情线暗钩】（玩家开启「暂停自动接入」时彻底跳过）
    if (!pl.暂停自动接入) {
      for (const s of (pool.stories || [])) {
        if (s.prov !== curProv) continue;
        if (doneStories.has(s.name)) continue;
        const dep = STORY_DEPS[s.name];
        if (dep) {
          if (!doneStories.has(dep.prev)) continue;
          const prevEnd = String(endRecs[dep.prev] || '');
          if (dep.blockedEndings.some(b => prevEnd.includes(b))) continue;
        }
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

    subEvent(evBeforeGen, async () => {
      try {
        if (typeof uninject === 'function') await uninject(['djqln_rumor_fact']);
        const slot = await readLatest();
        const vars = slot && slot.vars;
        if (!vars || !vars.stat_data) return;
        let leanMode = false;
        if (typeof getMsgs === 'function') {
          const allMsgs = await getMsgs('0-{{lastMessageId}}');
          const budget = evaluateContextBudget(allMsgs);
          leanMode = budget.leanMode;
        }
        const fact = buildPreTurnRumorFact(vars.stat_data, { leanMode });
        if (fact && typeof inject === 'function') {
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

    async function restoreLatestFloorIfNonMvu() {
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
        const snap = restoreFloorSnapshot(floorId);
        if (!snap) return;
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
        subEvent(evEnd, () => {
          if (snapTimer) { clearTimeout(snapTimer); snapTimer = null; }
          captureLatestFloorSnapshot();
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

    subEvent(evMsgRecv, () => {
      if (snapTimer) { clearTimeout(snapTimer); snapTimer = null; }
      if (hasTimeCoordinator()) return;
      if (tryBindMvu()) {
        snapTimer = setTimeout(() => { snapTimer = null; captureLatestFloorSnapshot(); }, 3600);
        return;
      }
      return captureLatestFloorSnapshot();
    });
    subEvent(evMsgSwiped, restoreLatestFloorIfNonMvu);
    subEvent(evMsgDeleted, restoreLatestFloorIfNonMvu);
    subEvent(evChatChanged, () => {
      if (snapTimer) { clearTimeout(snapTimer); snapTimer = null; }
      snapshotStore.idleTurnsSinceRumor = COOLDOWN_TURNS;
      snapshotStore.rumorLog = [];
      snapshotStore.seenRumorIds = new Set();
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
