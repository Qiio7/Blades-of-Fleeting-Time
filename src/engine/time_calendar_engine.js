/**
 * 《刀剑遣流年》Engine 04 · 时序、岁时与路网结算引擎（Time, Calendar & Route Engine）
 * 职责：
 *  1. 解析 <scene_card> 元狩历与十二时辰（兼容中文数字与阿拉伯数字），精准算 Δ时辰 / Δ天数（子时换日）。
 *  2. 自动维护 stat_data.时序（年月日时辰节气）、跨生辰月自动涨岁、自动刷新 stat_data.江湖.日程 倒计时。
 *  3. 发送前（GENERATION_AFTER_COMMANDS）侦测跨州赶路意图，用 Dijkstra 最短路注入 <engine_route_fact>（步/马天数+盘缠），
 *     同时提醒 5 日内将至或当令之节庆/江湖日程，替 AI 彻底卸下日历与路程算数负担。
 */
(function (rootScope) {
  'use strict';

  function getTruth() {
    if (rootScope.DJQLN_TRUTH) return rootScope.DJQLN_TRUTH;
    try {
      if (rootScope.parent && rootScope.parent.DJQLN_TRUTH) return rootScope.parent.DJQLN_TRUTH;
    } catch (e) {}
    if (typeof require === 'function') return require('./static_truth');
    return null;
  }

  const SHICHEN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const CN_NUM = { '零': 0, '〇': 0, '一': 1, '元': 1, '正': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10, '冬': 11, '腊': 12 };
  const NEG_PREFIX_RE = /(?:没|没有|未|并未|绝不|不|别|勿|莫|无意|不想|不去|不愿|懒得|拒绝|并非|岂会|怎会|绝无|不可)[\u4e00-\u9fa5]{0,2}$/;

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

  function hasPositiveMatch(text, regex) {
    const s = String(text || '');
    const flags = regex.flags.includes('g') ? regex.flags : regex.flags + 'g';
    const re = new RegExp(regex.source, flags);
    let m;
    while ((m = re.exec(s)) !== null) {
      const before = s.slice(Math.max(0, m.index - 8), m.index);
      const clauseTail = before.split(/[，。！？；,\.!?\n]/).pop() || '';
      if (!NEG_PREFIX_RE.test(clauseTail)) return true;
      if (m.index === re.lastIndex) re.lastIndex++;
    }
    return false;
  }

  function parseCnOrNum(str) {
    if (!str) return null;
    const s = String(str).trim().replace(/^初/, '');
    if (/^\d+$/.test(s)) return Number(s);
    if (s === '廿' || s === '二十') return 20;
    if (s === '卅' || s === '三十') return 30;
    if (s.startsWith('廿')) {
      const tail = CN_NUM[s[1]] || 0;
      return 20 + tail;
    }
    if (s.includes('十')) {
      const [l, r] = s.split('十');
      const tens = l ? (CN_NUM[l] || 1) : 1;
      const ones = r ? (CN_NUM[r] || 0) : 0;
      return tens * 10 + ones;
    }
    if (s in CN_NUM) return CN_NUM[s];
    return null;
  }

  function toAbsShichen(t) {
    const y = Math.max(1, Number(t.年) || 2);
    const m = Math.max(1, Math.min(12, Number(t.月) || 1));
    const d = Math.max(1, Math.min(30, Number(t.日) || 1));
    const sIdx = Math.max(0, SHICHEN.indexOf(t.时辰 || '辰'));
    return (((y - 1) * 360 + (m - 1) * 30 + (d - 1)) * 12) + sIdx;
  }

  function fromAbsShichen(absVal, birthMonth) {
    const truth = getTruth();
    const safe = Math.max(0, Math.floor(absVal));
    const sIdx = safe % 12;
    const totalDays = Math.floor(safe / 12);
    const y = Math.floor(totalDays / 360) + 1;
    const remDays = totalDays % 360;
    const m = Math.floor(remDays / 30) + 1;
    const d = (remDays % 30) + 1;
    return {
      年: y,
      月: m,
      日: d,
      时辰: SHICHEN[sIdx],
      节气: truth ? truth.getSolarTerm(m, d) : '谷雨',
      出生月: birthMonth || 3,
    };
  }

  function countBirthdayCrossings(oldTime, newTime, birthMonth) {
    const bm = Math.max(1, Math.min(12, Number(birthMonth) || 3));
    const oldY = Number(oldTime.年) || 2;
    const newY = Number(newTime.年) || oldY;
    const oldDOY = ((Number(oldTime.月) || 1) - 1) * 30 + (Number(oldTime.日) || 1);
    const newDOY = ((Number(newTime.月) || 1) - 1) * 30 + (Number(newTime.日) || 1);
    const bDOY = (bm - 1) * 30 + 1;

    let count = 0;
    for (let y = oldY; y <= newY; y++) {
      const afterStart = (y > oldY) || (oldDOY < bDOY);
      const beforeOrAtEnd = (y < newY) || (newDOY >= bDOY);
      if (afterStart && beforeOrAtEnd) count++;
    }
    return count;
  }

  function advanceTime(curTime, { addShichen = 0, addDays = 0, birthMonth = null } = {}) {
    const bm = birthMonth || (curTime && curTime.出生月) || 3;
    const oldAbs = toAbsShichen(curTime || { 年: 2, 月: 3, 日: 1, 时辰: '辰' });
    const delta = Math.max(0, Math.round(addDays * 12 + addShichen));
    const next = fromAbsShichen(oldAbs + delta, bm);
    const agedUp = countBirthdayCrossings(curTime || next, next, bm);
    return { nextTime: next, deltaShichen: delta, deltaDays: Math.floor(delta / 12), agedUp };
  }

  function parseSceneCard(text) {
    if (!text) return null;
    const m = String(text).match(/<scene_card>([\s\S]*?)<\/scene_card>/i);
    if (!m) return null;
    const raw = m[1].trim();
    const parts = raw.split(/[｜|]/).map(s => s.trim());
    const datePart = parts[0] || '';
    const locPart = parts[4] || '';

    const dm = datePart.match(/元狩([一二三四五六七八九十\d]+)年([正冬腊一二三四五六七八九十\d]+)月(初?[一二三四五六七八九十廿卅\d]+)日?(?:[·・\s]*([子丑寅卯辰巳午未申酉戌亥])时?)?/);
    if (!dm) return null;
    const year = parseCnOrNum(dm[1]);
    const month = parseCnOrNum(dm[2]);
    const day = parseCnOrNum(dm[3]);
    const shichen = dm[4] || null;
    if (!year || !month || !day) return null;

    const truth = getTruth();
    let prov = null;
    if (truth && truth.PROVINCES) {
      for (const p of Object.keys(truth.PROVINCES)) {
        if (locPart.includes(p)) { prov = p; break; }
      }
    }
    return { 年: year, 月: month, 日: day, 时辰: shichen, 州: prov, 地点原文: locPart };
  }

  function computeCalendarState(curTime, curProv) {
    const truth = getTruth();
    const almanac = (truth && truth.ALMANAC) || [];
    const curM = Number(curTime.月) || 3;
    const curD = Number(curTime.日) || 1;
    const curDOY = (curM - 1) * 30 + curD;

    const enriched = almanac.map(ev => {
      const evDOY = (ev.m - 1) * 30 + ev.d;
      let delta = evDOY - curDOY;
      if (delta < -2) delta += 360;
      const inWindow = delta >= -2 && delta <= 2;
      return {
        ID: ev.id,
        名称: ev.name,
        州: ev.prov.split('·')[0] === '十二州' ? (curProv || '汴京') : ev.prov.split('·')[0],
        地点: `${ev.prov}（${ev.span}）`,
        距今天数: Math.max(0, delta),
        状态: inWindow ? '进行中' : '未至',
        _kind: ev.kind,
        _provRaw: ev.prov,
      };
    }).sort((a, b) => a.距今天数 - b.距今天数);

    const activeToday = enriched.filter(x => x.状态 === '进行中');
    const upcoming5Days = enriched.filter(x => x.状态 === '未至' && x.距今天数 <= 5);
    const scheduleIndex = enriched.filter(x => x._kind === '日程').slice(0, 8).map(({ _kind, _provRaw, ...keep }) => keep);
    return { activeToday, upcoming5Days, scheduleIndex };
  }

  function detectTravelIntent(userText, curProv) {
    const truth = getTruth();
    if (!userText || !truth || !truth.PROVINCES) return null;
    const txt = String(userText);
    if (!hasPositiveMatch(txt, /(?:前往|动身去|启程去|赶往|出发去|行往|奔赴|进京|入京|去往|南下|北上|西行|东去)/g)) {
      return null;
    }
    let target = null;
    for (const p of Object.keys(truth.PROVINCES)) {
      if (p !== curProv && txt.includes(p)) { target = p; break; }
    }
    if (!target && /(?:进京|入京|京城|开封)/.test(txt) && curProv !== '汴京') target = '汴京';
    if (!target) return null;

    const useHorse = /(?:骑马|快马|策马|马车|乘车)/.test(txt);
    const route = truth.findShortestRoute(curProv, target, useHorse ? 'horse' : 'foot');
    if (!route.reachable) return null;
    return { target, useHorse, route };
  }

  function buildPreTurnFact(statData, userText) {
    const curTime = (statData && statData.时序) || { 年: 2, 月: 3, 日: 1, 时辰: '辰' };
    const curProv = (statData && statData.所在 && statData.所在.州) || '襄州';
    const lines = [];

    const travel = detectTravelIntent(userText, curProv);
    if (travel) {
      const r = travel.route;
      lines.push(
        `【路网硬校验】自${curProv}往${travel.target}最短路线：${r.path.join(' → ')}；步行需 ${r.daysFoot} 日（约 ${r.daysFoot * 120} 文路费）、骑马需 ${r.daysHorse} 日（约 ${r.daysHorse * 260} 文路费）。跨州严禁瞬移，请按真实天数与路费演绎。`
      );
    }

    const cal = computeCalendarState(curTime, curProv);
    if (cal.activeToday.length) {
      lines.push('【当令岁时】' + cal.activeToday.map(x => `${x.名称}（${x.地点}）`).join('；'));
    }
    if (cal.upcoming5Days.length) {
      lines.push('【五日内将至】' + cal.upcoming5Days.map(x => `${x.名称}（${x.距今天数}日后·${x.地点}）`).join('；'));
    }
    if (!lines.length) return '';
    return `<engine_time_route_fact>\n${lines.join('\n')}\n</engine_time_route_fact>`;
  }

  function settleTurnTime(statData, aiMessageText) {
    if (!statData || typeof statData !== 'object') return { deltaShichen: 0, deltaDays: 0, agedUp: 0 };
    const cur = statData.时序 || { 年: 2, 月: 3, 日: 1, 时辰: '辰', 节气: '惊蛰', 出生月: 3 };
    const parsed = parseSceneCard(aiMessageText);
    const truth = getTruth();

    let deltaShichen = 1;
    let nextTime = null;
    if (parsed) {
      const targetTime = {
        年: parsed.年,
        月: parsed.月,
        日: parsed.日,
        时辰: parsed.时辰 || cur.时辰 || '辰',
      };
      const rawDelta = toAbsShichen(targetTime) - toAbsShichen(cur);
      if (rawDelta >= 0 && rawDelta <= 360 * 12) {
        deltaShichen = rawDelta;
        nextTime = {
          年: targetTime.年,
          月: targetTime.月,
          日: targetTime.日,
          时辰: targetTime.时辰,
          节气: truth ? truth.getSolarTerm(targetTime.月, targetTime.日) : (cur.节气 || '谷雨'),
          出生月: cur.出生月 || 3,
        };
      }
    }

    let agedUp = 0;
    if (!nextTime) {
      const adv = advanceTime(cur, { addShichen: 1, birthMonth: cur.出生月 || 3 });
      nextTime = adv.nextTime;
      deltaShichen = adv.deltaShichen;
      agedUp = adv.agedUp;
    } else {
      agedUp = countBirthdayCrossings(cur, nextTime, cur.出生月 || 3);
    }

    statData.时序 = nextTime;
    if (agedUp > 0 && statData.主角) {
      statData.主角.年龄 = (Number(statData.主角.年龄) || 18) + agedUp;
    }

    const curProv = (statData.所在 && statData.所在.州) || '襄州';
    const cal = computeCalendarState(nextTime, curProv);
    statData.江湖 = statData.江湖 || {};
    statData.江湖.日程 = cal.scheduleIndex;

    return {
      deltaShichen,
      deltaDays: Math.floor(deltaShichen / 12),
      agedUp,
      activeEvents: cal.activeToday,
      upcomingEvents: cal.upcoming5Days,
    };
  }

  // TavernHelper Runtime Binding (uses tavern_events lowercase values + MVU ordering guard)
  function bindTavernHelper() {
    const on = typeof eventOn === 'function' ? eventOn : (rootScope.eventOn || (rootScope.parent && rootScope.parent.eventOn));
    const inject = typeof injectPrompts === 'function' ? injectPrompts : (rootScope.injectPrompts || (rootScope.parent && rootScope.parent.injectPrompts));
    const uninject = typeof uninjectPrompts === 'function' ? uninjectPrompts : (rootScope.uninjectPrompts || (rootScope.parent && rootScope.parent.uninjectPrompts));
    const gv = typeof getVariables === 'function' ? getVariables : (rootScope.getVariables || (rootScope.parent && rootScope.parent.getVariables));
    const rv = typeof replaceVariables === 'function' ? replaceVariables : (rootScope.replaceVariables || (rootScope.parent && rootScope.parent.replaceVariables));
    const getMsgs = typeof getChatMessages === 'function' ? getChatMessages : (rootScope.getChatMessages || (rootScope.parent && rootScope.parent.getChatMessages));

    if (typeof on !== 'function' || typeof gv !== 'function') return;

    const evBeforeGen = resolveTavernEvent('GENERATION_AFTER_COMMANDS', 'generation_after_commands');
    const evMsgRecv = resolveTavernEvent('MESSAGE_RECEIVED', 'message_received');

    on(evBeforeGen, async () => {
      try {
        if (typeof uninject === 'function') await uninject(['djqln_time_route_fact']);
        const vars = await gv({ type: 'chat' });
        if (!vars || !vars.stat_data) return;
        let userText = '';
        if (typeof getMsgs === 'function') {
          const rows = await getMsgs(-1);
          if (Array.isArray(rows) && rows.length) userText = String(rows[rows.length - 1]?.message || '');
        }
        const fact = buildPreTurnFact(vars.stat_data, userText);
        if (fact && typeof inject === 'function') {
          await inject([{ id: 'djqln_time_route_fact', position: 'in_chat', depth: 1, role: 'system', content: fact }]);
        }
      } catch (e) {}
    });

    let lastSettledKey = '';
    let fallbackTimer = null;

    async function settleLatestTurn() {
      try {
        if (typeof rv !== 'function' || typeof getMsgs !== 'function') return;
        const rows = await getMsgs(-1);
        const lastRow = Array.isArray(rows) && rows.length ? rows[rows.length - 1] : null;
        const aiText = lastRow ? String(lastRow.message || '') : '';
        if (!aiText) return;
        const floorId = lastRow && lastRow.message_id != null ? lastRow.message_id : 'last';
        const key = `${floorId}:${aiText.length}:${aiText.slice(-24)}`;
        if (key === lastSettledKey) return;
        lastSettledKey = key;

        const vars = await gv({ type: 'chat' });
        if (!vars || !vars.stat_data) return;
        settleTurnTime(vars.stat_data, aiText);
        const cult = rootScope.DJQLN_CULTIVATION || (rootScope.parent && rootScope.parent.DJQLN_CULTIVATION);
        if (cult && typeof cult.settleTurnCultivation === 'function') {
          cult.settleTurnCultivation(vars.stat_data, aiText);
        }
        await rv(vars, { type: 'chat' });
      } catch (e) {}
    }

    let mvuBound = false;
    function tryBindMvu() {
      const mvu = resolveMvu();
      const evEnd = mvu && mvu.events && mvu.events.VARIABLE_UPDATE_ENDED;
      if (!mvuBound && evEnd) {
        mvuBound = true;
        on(evEnd, () => {
          if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
          settleLatestTurn();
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

    on(evMsgRecv, () => {
      if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
      if (tryBindMvu()) {
        // Wait briefly so MVU's VARIABLE_UPDATE_ENDED can fire first without write races
        fallbackTimer = setTimeout(() => { fallbackTimer = null; settleLatestTurn(); }, 220);
        return;
      }
      return settleLatestTurn();
    });
  }

  const API = Object.freeze({
    VERSION: '0.6.1',
    parseCnOrNum,
    parseSceneCard,
    toAbsShichen,
    fromAbsShichen,
    advanceTime,
    computeCalendarState,
    detectTravelIntent,
    buildPreTurnFact,
    settleTurnTime,
    bindTavernHelper,
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  try {
    rootScope.DJQLN_TIME = API;
    if (rootScope.parent && rootScope.parent !== rootScope) rootScope.parent.DJQLN_TIME = API;
  } catch (e) {}

  bindTavernHelper();
})(typeof globalThis !== 'undefined' ? globalThis : window);
