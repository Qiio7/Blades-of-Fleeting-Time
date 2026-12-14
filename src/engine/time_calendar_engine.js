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
  const SHICHEN_BASE_HOUR = { 子: 23, 丑: 1, 寅: 3, 卯: 5, 辰: 7, 巳: 9, 午: 11, 未: 13, 申: 15, 酉: 17, 戌: 19, 亥: 21 };
  const KE_CN = ['', '一', '二', '三', '四', '五', '六', '七', '八'];
  const CN_NUM = { '零': 0, '〇': 0, '一': 1, '元': 1, '正': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10, '冬': 11, '腊': 12 };
  const NEG_PREFIX_RE = /(?:没|没有|未|并未|绝不|不|别|勿|莫|无意|不想|不去|不愿|懒得|拒绝|并非|岂会|怎会|绝无|不可)[\u4e00-\u9fa5]{0,2}$/;

  function parseKe(val) {
    if (val == null || val === '') return null;
    if (typeof val === 'number' && Number.isFinite(val)) {
      return Math.max(1, Math.min(8, Math.round(val)));
    }
    const s = String(val).trim();
    const numM = s.match(/([1-8])/);
    if (numM) return Number(numM[1]);
    const map = { '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '初': 1, '正': 4, '末': 8 };
    for (const [k, v] of Object.entries(map)) {
      if (s.includes(k)) return v;
    }
    return null;
  }

  function formatShichen24h(shichen, ke) {
    const sc = String(shichen || '').trim().charAt(0);
    if (!(sc in SHICHEN_BASE_HOUR)) return '';
    const baseH = SHICHEN_BASE_HOUR[sc];
    const pad = (n) => String(n).padStart(2, '0');
    const k = parseKe(ke);
    if (k == null) {
      return `${pad(baseH)}:00～${pad((baseH + 2) % 24)}:00`;
    }
    const mins = (baseH * 60 + k * 15) % 1440;
    return `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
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

  function toAbsKe(t) {
    const k = parseKe(t && t.刻) || 1;
    return toAbsShichen(t || {}) * 8 + (k - 1);
  }

  function fromAbsShichen(absVal, birthMonth, keOpt) {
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
      刻: parseKe(keOpt) || 1,
      节气: truth ? truth.getSolarTerm(m, d) : '谷雨',
      出生月: birthMonth || 3,
    };
  }

  function fromAbsKe(absKeVal, birthMonth) {
    const safe = Math.max(0, Math.floor(absKeVal));
    const ke = (safe % 8) + 1;
    const absShichen = Math.floor(safe / 8);
    return fromAbsShichen(absShichen, birthMonth, ke);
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

  function advanceTime(curTime, { addShichen = 0, addDays = 0, addKe = 0, birthMonth = null } = {}) {
    const bm = birthMonth || (curTime && curTime.出生月) || 3;
    const base = curTime || { 年: 2, 月: 3, 日: 1, 时辰: '辰', 刻: 1 };
    const oldAbsKe = toAbsKe(base);
    const deltaKe = Math.max(0, Math.round(addDays * 96 + addShichen * 8 + addKe));
    const next = fromAbsKe(oldAbsKe + deltaKe, bm);
    const deltaShichen = Math.floor(deltaKe / 8);
    const agedUp = countBirthdayCrossings(base, next, bm);
    return { nextTime: next, deltaShichen, deltaKe, deltaDays: Math.floor(deltaKe / 96), agedUp };
  }

  function parseSceneCard(text) {
    if (!text) return null;
    const m = String(text).match(/<scene_card>([\s\S]*?)<\/scene_card>/i);
    if (!m) return null;
    const raw = m[1].trim();
    const parts = raw.split(/[｜|]/).map(s => s.trim());
    const datePart = parts[0] || '';
    const locPart = parts[4] || '';

    const dm = datePart.match(/元狩([一二三四五六七八九十\d]+)年([正冬腊一二三四五六七八九十\d]+)月(初?[一二三四五六七八九十廿卅\d]+)日?(?:[·・\s]*([子丑寅卯辰巳午未申酉戌亥])(?:时?(?:([一二两三四五六七八1-8])刻|([初正末]))|时)?)?/);
    if (!dm) return null;
    const year = parseCnOrNum(dm[1]);
    const month = parseCnOrNum(dm[2]);
    const day = parseCnOrNum(dm[3]);
    const shichen = dm[4] || null;
    const ke = parseKe(dm[5] || dm[6]);
    if (!year || !month || !day) return null;

    const truth = getTruth();
    let prov = null;
    if (truth && truth.PROVINCES) {
      for (const p of Object.keys(truth.PROVINCES)) {
        if (locPart.includes(p)) { prov = p; break; }
      }
    }
    return { 年: year, 月: month, 日: day, 时辰: shichen, 刻: ke, 州: prov, 地点原文: locPart };
  }

  function computeCalendarState(curTime, curProv) {
    const truth = getTruth();
    const almanac = (truth && truth.ALMANAC) || [];
    const curY = Math.max(1, Number(curTime.年) || 2);
    const curM = Number(curTime.月) || 3;
    const curD = Number(curTime.日) || 1;
    const curDOY = (curM - 1) * 30 + curD; // 1..360

    const enriched = almanac.map(ev => {
      const startDOY = (ev.m - 1) * 30 + ev.d;
      const dur = Math.max(1, Number(ev.dur) || 2);
      const everyYears = Number(ev.everyYears) || 1;
      const baseYear = Number(ev.baseYear) || 2;
      const isExamYear = everyYears <= 1 || (((curY - baseYear) % everyYears + everyYears) % everyYears === 0);

      // Compute days since this year's start (handles year-wrapping events like 除夕 12/26..1/7)
      let sinceStart = curDOY - startDOY;
      if (sinceStart < 0 && startDOY + dur - 1 > 360 && (curDOY + 360 - startDOY) < dur) {
        sinceStart = curDOY + 360 - startDOY;
      }
      const inWindow = isExamYear && sinceStart >= 0 && sinceStart < dur;

      let daysUntil = 0;
      if (!inWindow) {
        if (everyYears > 1) {
          let nextY = curY;
          if (!isExamYear || curDOY >= startDOY + dur) {
            const rem = ((curY - baseYear) % everyYears + everyYears) % everyYears;
            nextY = curY + (rem === 0 ? everyYears : (everyYears - rem));
          }
          daysUntil = (nextY - curY) * 360 + (startDOY - curDOY);
          if (daysUntil <= 0) daysUntil += everyYears * 360;
        } else {
          daysUntil = startDOY - curDOY;
          if (daysUntil <= 0) daysUntil += 360;
        }
      }

      return {
        ID: ev.id,
        名称: ev.name,
        州: ev.prov.split('·')[0] === '十二州' || ev.prov === '所入宗门' ? (curProv || '汴京') : ev.prov.split('·')[0],
        地点: `${ev.prov}（${ev.span}）`,
        距今天数: Math.max(0, daysUntil),
        状态: inWindow ? '进行中' : '未至',
        _kind: ev.kind,
        _provRaw: ev.prov,
      };
    }).sort((a, b) => {
      if (a.状态 === '进行中' && b.状态 !== '进行中') return -1;
      if (b.状态 === '进行中' && a.状态 !== '进行中') return 1;
      return a.距今天数 - b.距今天数;
    });

    const activeToday = enriched.filter(x => x.状态 === '进行中');
    const upcoming5Days = enriched.filter(x => x.状态 === '未至' && x.距今天数 > 0 && x.距今天数 <= 5);
    const scheduleIndex = enriched.filter(x => x._kind === '日程').slice(0, 8).map(({ _kind, _provRaw, ...keep }) => keep);
    return { activeToday, upcoming5Days, scheduleIndex };
  }

  function detectTravelIntent(userText, curProv) {
    const truth = getTruth();
    if (!userText || !truth || !truth.PROVINCES) return null;
    const text = String(userText).replace(/「[^」]*(?:」|$)|『[^』]*(?:』|$)|“[^”]*(?:”|$)|"[^"\n]*(?:"|$)/g, ' ');
    const deferred = /[？?]|不想|不打算|不准备|没有|并未|未曾|绝不|假如|如果|倘若|要是|设想|梦见|回忆|计划|打算|准备|想要|想去|明日|明天|改日|待会|等到|^若|届时|曾经|听说|说道|说[：:]/;
    const action = /^(?:我(?:已(?:经)?|现在|即刻|当即)?\s*)?(?:(?:骑马|快马|策马|坐船|步行)?(?:动身|启程|出发)(?:前往|去)?|(?:正在|已|骑马|快马|策马|坐船|步行)(?:赶往|前往|赴|抵达)|我去)\s*/;
    const provinces = new RegExp(`^(${Object.keys(truth.PROVINCES).join('|')}|进京|入京|京城|开封)`);
    let target = null;
    let txt = '';
    for (const clause of text.split(/[。！!；;\n]/)) {
      if (/[？?]/.test(clause)) continue;
      txt = clause.trim().split(/[，,]/)[0];
      if (deferred.test(txt)) continue;
      const match = action.exec(txt);
      if (!match) continue;
      const place = provinces.exec(txt.slice(match[0].length))?.[1];
      target = place && (truth.PROVINCES[place] ? place : '汴京');
      if (target) break;
    }
    if (!target || target === curProv) return null;

    const useHorse = /(?:骑马|快马|策马|马车|乘车)/.test(txt);
    const footRoute = truth.findShortestRoute(curProv, target, 'foot');
    const horseRoute = truth.findShortestRoute(curProv, target, 'horse');
    const route = useHorse ? horseRoute : footRoute;
    if (!route.reachable) return null;
    return { target, useHorse, route, footRoute, horseRoute };
  }

  function buildPreTurnFact(statData, userText) {
    const curTime = (statData && statData.时序) || { 年: 2, 月: 3, 日: 1, 时辰: '辰' };
    const curProv = (statData && statData.所在 && statData.所在.州) || '襄州';
    const lines = [];

    const travel = detectTravelIntent(userText, curProv);
    if (travel) {
      const fr = travel.footRoute || travel.route;
      const hr = travel.horseRoute || travel.route;
      const samePath = fr.path.join('→') === hr.path.join('→');
      const pathDesc = samePath
        ? `最短路线：${fr.path.join(' → ')}`
        : `步行最短路线：${fr.path.join(' → ')}；骑马最短路线：${hr.path.join(' → ')}`;
      lines.push(
        `【路网硬校验】自${curProv}往${travel.target}${pathDesc}；步行需 ${fr.daysFoot} 日（约 ${fr.daysFoot * 120} 文路费）、骑马需 ${hr.daysHorse} 日（约 ${hr.daysHorse * 260} 文路费）。仅作行程估算；未抵达不改州，仅按正文已成立的耗时与实付盘缠落账。`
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
    let deltaKe = 8;
    let nextTime = null;
    if (parsed) {
      const targetTime = {
        年: parsed.年,
        月: parsed.月,
        日: parsed.日,
        时辰: parsed.时辰 || cur.时辰 || '辰',
        刻: parsed.刻 != null ? parsed.刻 : (parseKe(cur.刻) || 1),
      };
      const rawDeltaKe = toAbsKe(targetTime) - toAbsKe(cur);
      if (rawDeltaKe >= 0 && rawDeltaKe <= 360 * 96) {
        deltaKe = rawDeltaKe;
        deltaShichen = Math.floor(rawDeltaKe / 8);
        nextTime = {
          年: targetTime.年,
          月: targetTime.月,
          日: targetTime.日,
          时辰: targetTime.时辰,
          刻: targetTime.刻,
          节气: truth ? truth.getSolarTerm(targetTime.月, targetTime.日) : (cur.节气 || '谷雨'),
          出生月: cur.出生月 || 3,
        };
      }
    }

    let agedUp = 0;
    if (!nextTime) {
      const adv = advanceTime(cur, { addKe: 2, birthMonth: cur.出生月 || 3 });
      nextTime = adv.nextTime;
      deltaShichen = adv.deltaShichen;
      deltaKe = adv.deltaKe;
      agedUp = adv.agedUp;
    } else {
      agedUp = countBirthdayCrossings(cur, nextTime, cur.出生月 || 3);
    }

    statData.时序 = nextTime;
    if (agedUp > 0 && statData.主角) {
      statData.主角.年龄 = (Number(statData.主角.年龄) || 18) + agedUp;
    }

    // If <scene_card> declares arrival in a different province AND enough days elapsed (>= shortest horse days), sync statData.所在.州 automatically so location never lags behind the header!
    const oldProv = (statData.所在 && statData.所在.州) || '襄州';
    const deltaDays = Math.floor(deltaShichen / 12);
    if (parsed && parsed.州 && parsed.州 !== oldProv && truth && typeof truth.findShortestRoute === 'function') {
      const minRt = truth.findShortestRoute(oldProv, parsed.州, 'horse');
      if (minRt && minRt.reachable && deltaDays >= minRt.daysHorse) {
        statData.所在 = statData.所在 || {};
        statData.所在.州 = parsed.州;
        if (parsed.地点原文 && parsed.地点原文.length >= 2) {
          statData.所在.具体地点 = parsed.地点原文;
        }
      }
    }

    const curProv = (statData.所在 && statData.所在.州) || '襄州';
    const cal = computeCalendarState(nextTime, curProv);
    statData.江湖 = statData.江湖 || {};
    statData.江湖.日程 = cal.scheduleIndex;

    return {
      deltaShichen,
      deltaKe,
      deltaDays,
      agedUp,
      activeEvents: cal.activeToday,
      upcomingEvents: cal.upcoming5Days,
    };
  }

  // TavernHelper Runtime Binding (uses tavern_events lowercase values + MVU atomic post-update coordinator)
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
      if (typeof off === 'function') {
        disposers.push(() => { try { off(evName, fn); } catch (_) {} });
      }
    };

    const evBeforeGen = resolveTavernEvent('GENERATION_AFTER_COMMANDS', 'generation_after_commands');
    const evMsgRecv = resolveTavernEvent('MESSAGE_RECEIVED', 'message_received');
    const evChatChanged = resolveTavernEvent('CHAT_CHANGED', 'chat_changed');

    const readLatest = async () => {
      const mvu = resolveMvu();
      if (mvu && typeof mvu.getMvuData === 'function') {
        try {
          const opt = { type: 'message', message_id: 'latest' };
          const d = await mvu.getMvuData(opt);
          if (d && d.stat_data) return { vars: d, save: () => (typeof mvu.replaceMvuData === 'function' ? mvu.replaceMvuData(d, opt) : Promise.resolve()) };
        } catch (_) {}
      }
      for (const opt of [{ type: 'message', message_id: 'latest' }, { type: 'chat' }]) {
        try {
          const v = await gv(opt);
          if (v && v.stat_data) return { vars: v, save: () => (typeof rv === 'function' ? rv(v, opt) : Promise.resolve()) };
        } catch (_) {}
      }
      return null;
    };

    subEvent(evBeforeGen, async () => {
      try {
        if (typeof uninject === 'function') await uninject(['djqln_time_route_fact']);
        const slot = await readLatest();
        const vars = slot && slot.vars;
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
    let verifyTimer = null;
    let mvuUpdating = false;
    let settlingPromise = null;
    let cachedLastAiRow = null;

    function clearFallback() {
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    }
    function clearVerify() {
      if (verifyTimer) {
        clearTimeout(verifyTimer);
        verifyTimer = null;
      }
    }

    function readLatestAiRowSync() {
      try {
        const st = (typeof SillyTavern !== 'undefined' && SillyTavern)
          || rootScope.SillyTavern
          || (rootScope.parent && rootScope.parent.SillyTavern);
        const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
        const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : null;
        if (chat && chat.length) {
          const idx = chat.length - 1;
          const row = chat[idx];
          if (row && !row.is_user) {
            return {
              message_id: idx,
              swipe_id: row.swipe_id != null ? row.swipe_id : 0,
              message: String(row.mes || row.message || ''),
              is_user: false,
            };
          }
        }
      } catch (_) {}
      return cachedLastAiRow;
    }

    function makeTurnKey(row) {
      const aiText = String((row && row.message) || '');
      const floorId = row && row.message_id != null ? row.message_id : 'last';
      const swipeId = row && row.swipe_id != null ? row.swipe_id : 0;
      return `${floorId}:${swipeId}:${aiText.length}:${aiText.slice(-24)}`;
    }

    function applyAllPostTurnMutations(statData, aiText) {
      settleTurnTime(statData, aiText);
      const cult = rootScope.DJQLN_CULTIVATION || (rootScope.parent && rootScope.parent.DJQLN_CULTIVATION);
      if (cult && typeof cult.settleTurnCultivation === 'function') {
        cult.settleTurnCultivation(statData, aiText);
      }
      const worldSit = rootScope.DJQLN_WORLD_SITUATION || (rootScope.parent && rootScope.parent.DJQLN_WORLD_SITUATION);
      if (worldSit && typeof worldSit.settleTurnSituation === 'function') {
        worldSit.settleTurnSituation(statData);
      }
    }

    function snapshotSettledFields(sd) {
      const clone = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)));
      return {
        时序: clone(sd.时序),
        年龄: sd.主角 ? sd.主角.年龄 : undefined,
        悟机: sd.主角 ? clone(sd.主角.悟机) : undefined,
        待报突破: sd.主角 ? clone(sd.主角.待报突破) : undefined,
        所在州: sd.所在 ? sd.所在.州 : undefined,
        所在地点: sd.所在 ? sd.所在.具体地点 : undefined,
        日程: sd.江湖 ? clone(sd.江湖.日程) : undefined,
        天下大势: sd.江湖 ? sd.江湖.天下大势 : undefined,
      };
    }

    function fieldsAlreadyPersisted(sd, exp) {
      if (!sd || !exp) return true;
      const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      if (!sameJson(sd.时序, exp.时序)) return false;
      if (exp.年龄 !== undefined && sd.主角 && sd.主角.年龄 !== exp.年龄) return false;
      if (exp.悟机 !== undefined && (!sd.主角 || !sameJson(sd.主角.悟机, exp.悟机))) return false;
      if (exp.待报突破 !== undefined && (!sd.主角 || !sameJson(sd.主角.待报突破, exp.待报突破))) return false;
      if (exp.天下大势 !== undefined && (!sd.江湖 || sd.江湖.天下大势 !== exp.天下大势)) return false;
      return true;
    }

    function applySettledFieldsDeterministic(sd, exp) {
      if (!sd || !exp) return;
      if (exp.时序) sd.时序 = exp.时序;
      if (sd.主角) {
        if (exp.年龄 !== undefined) sd.主角.年龄 = exp.年龄;
        if (exp.悟机 !== undefined) sd.主角.悟机 = exp.悟机;
        if (exp.待报突破 !== undefined) sd.主角.待报突破 = exp.待报突破;
      }
      if (sd.所在) {
        if (exp.所在州 !== undefined) sd.所在.州 = exp.所在州;
        if (exp.所在地点 !== undefined) sd.所在.具体地点 = exp.所在地点;
      }
      if (sd.江湖) {
        if (exp.日程 !== undefined) sd.江湖.日程 = exp.日程;
        if (exp.天下大势 !== undefined) sd.江湖.天下大势 = exp.天下大势;
      }
    }

    function saveRumorSnapshot(floorId, statData) {
      const rumorGuard = rootScope.DJQLN_RUMOR_GUARD || (rootScope.parent && rootScope.parent.DJQLN_RUMOR_GUARD);
      if (rumorGuard && typeof rumorGuard.saveFloorSnapshot === 'function') {
        rumorGuard.saveFloorSnapshot(floorId, statData);
      }
    }

    async function doSettleLatestTurn() {
      try {
        let lastRow = null;
        if (typeof getMsgs === 'function') {
          const rows = await getMsgs(-1);
          lastRow = Array.isArray(rows) && rows.length ? rows[rows.length - 1] : null;
        }
        if (!lastRow) lastRow = readLatestAiRowSync();
        if (!lastRow || lastRow.is_user === true || lastRow.role === 'user') return;
        const aiText = String(lastRow.message || '');
        if (!aiText) return;
        cachedLastAiRow = lastRow;
        const key = makeTurnKey(lastRow);
        if (key === lastSettledKey) return;

        const slot = await readLatest();
        if (!slot || !slot.vars || !slot.vars.stat_data) return;
        lastSettledKey = key;
        const vars = slot.vars;
        const floorId = lastRow.message_id != null ? lastRow.message_id : 'last';

        applyAllPostTurnMutations(vars.stat_data, aiText);
        await slot.save();
        saveRumorSnapshot(floorId, vars.stat_data);
      } catch (e) {}
    }

    function settleLatestTurn() {
      if (settlingPromise) {
        settlingPromise = settlingPromise.then(() => doSettleLatestTurn(), () => doSettleLatestTurn());
        return settlingPromise;
      }
      const p = doSettleLatestTurn().finally(() => {
        if (settlingPromise === p) settlingPromise = null;
      });
      settlingPromise = p;
      return p;
    }

    function handleMvuUpdateEnded(mvuVars) {
      mvuUpdating = false;
      clearFallback();
      clearVerify();

      // Timeline 1 (MagVarUpdate emits VARIABLE_UPDATE_ENDED(variables) BEFORE replaceMvuData(variables)):
      // Mutate mvuVars.stat_data SYNCHRONOUSLY in-place so MVU's own immediate save persists our time/wuji/situation with zero race!
      const syncRow = readLatestAiRowSync();
      if (mvuVars && mvuVars.stat_data && syncRow && syncRow.message && !syncRow.is_user) {
        const key = makeTurnKey(syncRow);
        if (key === lastSettledKey) return;
        lastSettledKey = key;
        const floorId = syncRow.message_id != null ? syncRow.message_id : 'last';
        applyAllPostTurnMutations(mvuVars.stat_data, syncRow.message);
        const expected = snapshotSettledFields(mvuVars.stat_data);

        // Timeline 2 safety net (if this MVU version emitted VARIABLE_UPDATE_ENDED AFTER replaceMvuData):
        // Verify storage 180ms later; if our in-place mutations weren't saved by MVU, persist the EXACT already-rolled values once (no re-roll!).
        verifyTimer = setTimeout(async () => {
          verifyTimer = null;
          try {
            const slot = await readLatest();
            if (!slot || !slot.vars || !slot.vars.stat_data) return;
            if (!fieldsAlreadyPersisted(slot.vars.stat_data, expected)) {
              applySettledFieldsDeterministic(slot.vars.stat_data, expected);
              await slot.save();
            }
            saveRumorSnapshot(floorId, slot.vars.stat_data);
          } catch (_) {}
        }, 180);
        return;
      }

      // Fallback when MVU emitted VARIABLE_UPDATE_ENDED without passing mvuVars or before row cache populated:
      // Wait 180ms so MVU finishes its own replaceMvuData first, then settle cleanly.
      verifyTimer = setTimeout(() => {
        verifyTimer = null;
        settleLatestTurn();
      }, 180);
    }

    let mvuBound = false;
    function tryBindMvu() {
      const mvu = resolveMvu();
      const evEnd = mvu && mvu.events && mvu.events.VARIABLE_UPDATE_ENDED;
      const evStart = mvu && mvu.events && mvu.events.VARIABLE_UPDATE_STARTED;
      if (!mvuBound && evEnd) {
        mvuBound = true;
        if (evStart) {
          subEvent(evStart, () => {
            mvuUpdating = true;
            clearFallback();
          });
        }
        subEvent(evEnd, (mvuVars) => handleMvuUpdateEnded(mvuVars));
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

    subEvent(evMsgRecv, async () => {
      clearFallback();
      let lastRow = readLatestAiRowSync();
      try {
        if (typeof getMsgs === 'function') {
          const rows = await getMsgs(-1);
          const r = Array.isArray(rows) && rows.length ? rows[rows.length - 1] : null;
          if (r && r.is_user !== true && r.role !== 'user' && r.message) {
            lastRow = r;
            cachedLastAiRow = r;
          }
        }
      } catch (_) {}

      if (tryBindMvu()) {
        // Never race ahead of MVU's async <UpdateVariable> parsing + ZOD validation + replaceMvuData.
        // If the reply contains <UpdateVariable>, MVU will emit VARIABLE_UPDATE_ENDED and cancel this safety net.
        const txt = lastRow ? String(lastRow.message || '') : '';
        let delayMs = /<UpdateVariable[\s>]/i.test(txt) ? 4500 : 1200;
        if (mvuUpdating) delayMs = 5000;
        fallbackTimer = setTimeout(() => {
          fallbackTimer = null;
          if (!mvuUpdating) settleLatestTurn();
        }, delayMs);
        return;
      }
      return settleLatestTurn();
    });

    subEvent(evChatChanged, () => {
      clearFallback();
      clearVerify();
      mvuUpdating = false;
      lastSettledKey = '';
      cachedLastAiRow = null;
    });

    const cleanup = () => {
      clearFallback();
      clearVerify();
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
    VERSION: '2.0.0-hf1',
    KE_CN,
    parseCnOrNum,
    parseKe,
    formatShichen24h,
    parseSceneCard,
    toAbsShichen,
    toAbsKe,
    fromAbsShichen,
    fromAbsKe,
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
