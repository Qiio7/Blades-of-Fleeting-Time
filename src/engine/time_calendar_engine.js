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
    const mins = (baseH * 60 + (k - 1) * 15) % 1440;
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

    const dm = datePart.match(/元狩([元一二三四五六七八九十\d]+)年([正冬腊一二三四五六七八九十\d]+)月(初?[一二三四五六七八九十廿卅\d]+)日?(?:[·・\s]*([子丑寅卯辰巳午未申酉戌亥])(?:时?(?:([一二两三四五六七八1-8])刻|([初正末]))|时)?)?/);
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

  const SUPPLEMENTAL_ALMANAC = Object.freeze([
    { id: 'sched_fengyun_summer_supp', m: 6, d: 1, dur: 7, span: '六月初一至初七', kind: '日程', prov: '十二州', name: '《江湖录》仲夏季末补录' },
    { id: 'sched_fengyun_winter_supp', m: 12, d: 1, dur: 7, span: '十二月初一至初七', kind: '日程', prov: '十二州', name: '《江湖录》仲冬季末补录' },
  ]);

  function isFengyunWindow(curTime) {
    const m = Number(curTime && curTime.月) || 0;
    const d = Number(curTime && curTime.日) || 0;
    if (d < 1 || d > 7) return null;
    if (m === 3 || m === 9) {
      return {
        kind: 'regular',
        month: m,
        day: d,
        label: `《流年鉴》${m === 3 ? '春季' : '秋季'}放榜期`,
      };
    }
    if (m === 6 || m === 12) {
      return {
        kind: 'supplement',
        month: m,
        day: d,
        label: `《江湖录》${m === 6 ? '仲夏' : '仲冬'}季末补录期`,
      };
    }
    return null;
  }

  function computeCalendarState(curTime, curProv) {
    const truth = getTruth();
    const baseAlmanac = (truth && truth.ALMANAC) || [];
    const almanac = baseAlmanac.concat(SUPPLEMENTAL_ALMANAC);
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

      // Track events that ended within the past 1..3 days (including year wrap)
      let rawSince = curDOY - startDOY;
      if (rawSince < 0) rawSince += 360;
      const daysSinceEnd = isExamYear && rawSince >= dur ? (rawSince - dur + 1) : 0;
      const endedRecently = daysSinceEnd >= 1 && daysSinceEnd <= 3;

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
        _endedRecently: endedRecently,
        _daysSinceEnd: daysSinceEnd,
      };
    }).sort((a, b) => {
      if (a.状态 === '进行中' && b.状态 !== '进行中') return -1;
      if (b.状态 === '进行中' && a.状态 !== '进行中') return 1;
      return a.距今天数 - b.距今天数;
    });

    const activeToday = enriched.filter(x => x.状态 === '进行中');
    const upcoming5Days = enriched.filter(x => x.状态 === '未至' && x.距今天数 > 0 && x.距今天数 <= 5);
    const recentlyEnded3Days = enriched.filter(x => x._endedRecently);
    const scheduleIndex = enriched.filter(x => x._kind === '日程').slice(0, 8).map(({ _kind, _provRaw, _endedRecently, _daysSinceEnd, ...keep }) => keep);
    return { activeToday, upcoming5Days, recentlyEnded3Days, scheduleIndex, fengyunWindow: isFengyunWindow(curTime) };
  }

  function detectTravelIntent(userText, curProv) {
    const truth = getTruth();
    if (!userText || !truth || !truth.PROVINCES) return null;
    const text = String(userText).replace(/「[^」]*(?:」|$)|『[^』]*(?:』|$)|“[^”]*(?:”|$)|"[^"\n]*(?:"|$)/g, ' ');
    const deferred = /[？?]|不想|不打算|不准备|没有|并未|未曾|绝不|假如|如果|倘若|要是|设想|梦见|回忆|计划|打算|准备|想要|想去|明日|明天|改日|待会|等到|^若|届时|曾经|听说|说道|说[：:]/;
    const action = /^(?:我(?:已(?:经)?|现在|即刻|当即)?\s*)?(?:(?:骑马|快马|策马|坐船|步行)?(?:动身|启程|出发)(?:前往|赶往|赴|去)?|(?:正在|已|骑马|快马|策马|坐船|步行)(?:赶往|前往|赴|抵达)|我去)\s*/;
    const provinces = new RegExp(`^(${Object.keys(truth.PROVINCES).join('|')}|进京|入京|京城|开封)`);
    let target = null;
    let txt = '';
    for (const clause of text.split(/[。！!；;\n]/)) {
      if (/[？?]/.test(clause)) continue;
      for (const seg of clause.split(/[，,]/)) {
        const cand = seg.trim();
        if (!cand || deferred.test(cand)) continue;
        const match = action.exec(cand);
        if (!match) continue;
        const place = provinces.exec(cand.slice(match[0].length))?.[1];
        if (place) {
          txt = cand;
          target = truth.PROVINCES[place] ? place : '汴京';
          break;
        }
      }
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

  function isPublicTownForEcho(statData, userText) {
    const q = String(userText || '');
    if (/流年鉴|放榜|春榜|秋榜|季末补录|江湖录|大景邸报|看榜|查榜/u.test(q)) return true;
    const loc = String((statData && statData.所在 && statData.所在.具体地点) || '');
    const env = String((statData && statData.所在 && statData.所在.环境) || '');
    const blob = `${loc} ${env}`;
    if (/皇宫|皇城内|禁苑|慈宁宫|福宁殿|寝殿|内寝|紫霄|玉真观|真武山|书院|后院|静室|禅房|密室|地牢|天牢|卧房|闺房|深山|荒野|雪洞|石窟|溶洞|瘴林|戈壁|荒漠|古墓|悬棺|船舱|水牢/u.test(blob)) {
      return false;
    }
    return /茶楼|茶肆|茶棚|酒楼|酒肆|客栈|坊市|集市|街市|长街|大街|瓦市|瓦肆|码头|渡口|船埠|驿站|官道|榜亭|书肆|城门|城中|城内|闹市|关厢/u.test(blob);
  }

  function buildJianghuEcho(statData, curTime, cal, opts = {}) {
    const seenKeys = opts && opts.seenEchoKeys instanceof Set ? opts.seenEchoKeys : new Set();
    const outKeys = opts && Array.isArray(opts.outEchoKeys) ? opts.outEchoKeys : null;
    if (!isPublicTownForEcho(statData, opts && opts.userText)) return '';

    const curY = Math.max(1, Number(curTime.年) || 2);
    const parts = [];
    const fy = cal.fengyunWindow || isFengyunWindow(curTime);
    if (fy) {
      const fyKey = `fy:${curY}:${fy.month}`;
      if (!seenKeys.has(fyKey)) {
        const actionVerb = fy.kind === 'regular' ? '入榜或晋席' : '补录或晋席';
        parts.push(`恰逢${fy.label}（本季仅提示此一次），仅当契合当下市井剧情时可顺带核对主角境界与公开实绩是否${actionVerb}或呈 <jianghu_gazette>；不强制出报，绝不杜撰隔日增刊`);
        if (outKeys) outKeys.push(fyKey);
      }
    }

    const activeNames = [];
    const activeIds = [];
    const seen = new Set();
    const pushName = (id, name) => {
      if (!name || /^sched_fengyun_/.test(String(id || '')) || seen.has(name)) return;
      seen.add(name);
      const evKey = `ev:${id || name}:${curY}`;
      if (seenKeys.has(evKey)) return;
      activeNames.push(name);
      activeIds.push(evKey);
    };
    for (const ev of (cal.activeToday || [])) {
      if (ev._kind === '日程') pushName(ev.ID, ev.名称);
    }
    const statScheds = statData && statData.江湖 && Array.isArray(statData.江湖.日程) ? statData.江湖.日程 : [];
    for (const ev of statScheds) {
      if (ev && typeof ev === 'object' && ev.状态 === '进行中') pushName(ev.ID, ev.名称);
    }
    const endedNames = [];
    const endedIds = [];
    const seenEnded = new Set();
    for (const ev of (cal.recentlyEnded3Days || [])) {
      if (ev._kind === '日程' && ev.名称 && !/^sched_fengyun_/.test(String(ev.ID || '')) && !seen.has(ev.名称) && !seenEnded.has(ev.名称)) {
        const evKey = `ev_end:${ev.ID || ev.名称}:${curY}`;
        if (seenKeys.has(evKey)) continue;
        seenEnded.add(ev.名称);
        endedNames.push(ev.名称);
        endedIds.push(evKey);
      }
    }
    if (activeNames.length) {
      parts.push(`盛会「${activeNames.join('、')}」正在进行（本期仅提示一次），若契合市井见闻可带过茶楼议论`);
      if (outKeys) outKeys.push(...activeIds);
    } else if (endedNames.length) {
      parts.push(`盛会「${endedNames.join('、')}」三日内刚落幕（本期仅提示一次），余波正经说书人与《江湖录》传扬`);
      if (outKeys) outKeys.push(...endedIds);
    }

    const plot = statData && statData.江湖 && statData.江湖.剧情线;
    if (plot && typeof plot === 'object') {
      const curM = Math.max(1, Math.min(12, Number(curTime.月) || 3));
      const curD = Math.max(1, Math.min(30, Number(curTime.日) || 1));
      const absDay = (curY - 1) * 360 + (curM - 1) * 30 + curD;
      const lastEndRaw = Number(plot.上次结线日);
      const lastEndDay = Number.isFinite(lastEndRaw) ? lastEndRaw : -999;
      const daysSince = lastEndDay > -900 ? (absDay - lastEndDay) : 999;
      const doneList = (Array.isArray(plot.已完成) ? plot.已完成 : []).filter(x => x && x !== '$__META_EXTENSIBLE__$');
      if (daysSince >= 2 && daysSince <= 7 && doneList.length > 0) {
        const lastPlot = String(doneList[doneList.length - 1]);
        const plotKey = `plot:${lastPlot}:${lastEndDay}`;
        if (!seenKeys.has(plotKey)) {
          const endings = (plot.结局记录 && typeof plot.结局记录 === 'object') ? plot.结局记录 : {};
          const rawEnd = endings[lastPlot];
          const endingName = (rawEnd && rawEnd !== '$__META_EXTENSIBLE__$') ? String(rawEnd).trim() : '';
          const plotDesc = endingName ? `《${lastPlot}》（${endingName}）` : `《${lastPlot}》`;
          parts.push(`${daysSince}日前完结${plotDesc}（仅提示一次），茶楼市井可按耳目所限顺带传闻，不强制出报`);
          if (outKeys) outKeys.push(plotKey);
        }
      }
    }

    if (!parts.length) return '';
    return `<engine_jianghu_echo>${parts.join('；')}。</engine_jianghu_echo>`;
  }

  function resolveHeroTravelDiscountPct(hero) {
    const truth = getTruth();
    const list = truth && typeof truth.resolveHeroTraits === 'function' ? truth.resolveHeroTraits(hero) : [];
    let pct = 0;
    const names = [];
    for (const t of list) {
      const d = Number(t && t.fx && t.fx.travelDiscountPct);
      if (Number.isFinite(d) && d !== 0) {
        pct += d;
        names.push(t.displayName || t.name);
      }
    }
    return { pct: Math.max(-50, Math.min(50, pct)), names };
  }

  function buildPreTurnFact(statData, userText, opts = {}) {
    const curTime = (statData && statData.时序) || { 年: 2, 月: 3, 日: 1, 时辰: '辰' };
    const curProv = (statData && statData.所在 && statData.所在.州) || '襄州';
    const inCombat = !!(statData && statData.交锋 && statData.交锋.是否交锋);
    const lines = [];

    const travel = detectTravelIntent(userText, curProv);
    if (travel) {
      const fr = travel.footRoute || travel.route;
      const hr = travel.horseRoute || travel.route;
      const samePath = fr.path.join('→') === hr.path.join('→');
      const pathDesc = samePath
        ? `最短路线：${fr.path.join(' → ')}`
        : `步行最短路线：${fr.path.join(' → ')}；骑马最短路线：${hr.path.join(' → ')}`;
      const traitTravel = resolveHeroTravelDiscountPct(statData && statData.主角);
      const traitMult = 1 - traitTravel.pct / 100;
      const effFootDays = traitTravel.pct !== 0 ? Math.max(1, Math.round(fr.daysFoot * traitMult)) : fr.daysFoot;
      const effHorseDays = traitTravel.pct !== 0 ? Math.max(1, Math.round(hr.daysHorse * traitMult)) : hr.daysHorse;
      const traitClause = traitTravel.pct !== 0
        ? `（先天特质「${traitTravel.names.join('、')}」脚程${traitTravel.pct > 0 ? '省 ' + traitTravel.pct + '%' : '多耗 ' + Math.abs(traitTravel.pct) + '%'}）`
        : '';
      const mount = statData && statData.主角 && statData.主角.坐骑与伴兽;
      let mountClause = '';
      if (mount && typeof mount === 'object' && mount.名称) {
        const rawDisc = Math.max(0, Math.min(70, Number(mount.脚力减免) || 0));
        const tired = mount.体况 === '疲惫' || mount.体况 === '受伤';
        const effDisc = tired ? Math.round(rawDisc * 0.5) : rawDisc;
        if (effDisc > 0) {
          const baseDays = Math.max(1, effHorseDays || effFootDays || 1);
          const mountDays = Math.max(1, Math.round(baseDays * (1 - effDisc / 100)));
          mountClause = `；若乘自有「${mount.名称}」（${mount.品阶}·体况${mount.体况 || '寻常'}，脚力减免 ${effDisc}%）实需 ${mountDays} 日`;
        }
      }
      lines.push(
        `【路网硬校验】自${curProv}往${travel.target}${pathDesc}；步行需 ${effFootDays} 日（约 ${effFootDays * 120} 文路费）、骑马需 ${effHorseDays} 日（约 ${effHorseDays * 260} 文路费）${traitClause}${mountClause}。仅作行程估算；未抵达不改州，仅按正文已成立的耗时与实付盘缠落账。`
      );
    }

    const cal = computeCalendarState(curTime, curProv);
    if (cal.activeToday.length) {
      lines.push('【当令岁时】' + cal.activeToday.map(x => `${x.名称}（${x.地点}）`).join('；'));
    }
    if (cal.upcoming5Days.length) {
      lines.push('【五日内将至】' + cal.upcoming5Days.map(x => `${x.名称}（${x.距今天数}日后·${x.地点}）`).join('；'));
    }
    const blocks = [];
    if (lines.length) {
      blocks.push(`<engine_time_route_fact>\n${lines.join('\n')}\n</engine_time_route_fact>`);
    }
    if (!inCombat && !travel) {
      const echo = buildJianghuEcho(statData, curTime, cal, { ...opts, userText });
      if (echo) blocks.push(echo);
    }
    return blocks.join('\n');
  }

  function settleTurnTime(statData, aiMessageText, opts = {}) {
    if (!statData || typeof statData !== 'object') return { deltaShichen: 0, deltaDays: 0, agedUp: 0 };
    const cur = (opts && opts.prevTime && typeof opts.prevTime === 'object')
      ? opts.prevTime
      : (statData.时序 || { 年: 2, 月: 3, 日: 1, 时辰: '辰', 节气: '惊蛰', 出生月: 3 });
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
      const mt0 = statData && statData.主角 && statData.主角.坐骑与伴兽;
      const mtDisc = (mt0 && typeof mt0 === 'object' && mt0.名称)
        ? Math.max(0, Math.min(70, Number(mt0.脚力减免) || 0)) * ((mt0.体况 === '疲惫' || mt0.体况 === '受伤') ? 0.5 : 1)
        : 0;
      const traitTravel = resolveHeroTravelDiscountPct(statData && statData.主角);
      const traitMult = 1 - traitTravel.pct / 100;
      const effMinDays = minRt && minRt.reachable ? Math.max(1, Math.round(minRt.daysHorse * traitMult * (1 - mtDisc / 100))) : 999;
      if (minRt && minRt.reachable && deltaDays >= effMinDays) {
        statData.所在 = statData.所在 || {};
        statData.所在.州 = parsed.州;
        if (parsed.地点原文 && parsed.地点原文.length >= 2) {
          statData.所在.具体地点 = parsed.地点原文;
        }
      }
    }

    if (deltaDays >= 3 && statData.主角 && statData.主角.坐骑与伴兽 && typeof statData.主角.坐骑与伴兽 === 'object') {
      const mt = statData.主角.坐骑与伴兽;
      if (mt.体况 === '充盈') mt.体况 = deltaDays >= 6 ? '疲惫' : '寻常';
      else if (mt.体况 === '寻常' && deltaDays >= 5) mt.体况 = '疲惫';
    }

    const curProv = (statData.所在 && statData.所在.州) || '襄州';
    const cal = computeCalendarState(nextTime, curProv);
    statData.江湖 = statData.江湖 || {};
    statData.江湖.日程 = cal.scheduleIndex;

    const restRecovery = (opts && opts.deferRestRecovery)
      ? ''
      : settleRestRecovery(statData, aiMessageText, deltaShichen);

    return {
      deltaShichen,
      deltaKe,
      deltaDays,
      agedUp,
      restRecovery,
      activeEvents: cal.activeToday,
      upcomingEvents: cal.upcoming5Days,
    };
  }

  /**
   * 休养自动回血/回气（仅在非交锋态、实过 >=2 时辰且正文存在明确安睡/调息/疗伤实据时触发）
   * 杜绝重伤睡一觉凭空回满（未处理重伤气血封顶 70），同时解决连歇数日忘回气血真气的漏账问题。
   */
  function settleRestRecovery(statData, aiMessageText, deltaShichen) {
    if (!statData || !statData.主角 || deltaShichen < 2) return '';
    if (statData.交锋 && statData.交锋.是否交锋 === true) return '';
    const story = String(aiMessageText || '')
      .replace(/<erii_draft\b[^>]*>[\s\S]*?<\/erii_draft\s*>/gi, '')
      .replace(/<UpdateVariable[\s\S]*?<\/UpdateVariable>/gi, '');
    const restRe = /(?:安睡|入睡|熟睡|就寝|合眼|一觉睡|客栈过夜|投宿歇息|打坐调息|运功疗伤|运功调息|闭目调息|敷药包扎|静养|休养|医庐诊治|小憩|歇了一夜|睡至天明|睡到天亮)/;
    const hardNegRe = /(?:一夜未眠|彻夜未眠|未能合眼|不敢合眼|没合眼|未合眼|一宿没睡|一夜没睡|通宵激战|整夜未歇)/;
    if (hardNegRe.test(story) || !hasPositiveMatch(story, restRe)) return '';

    const hero = statData.主角;
    const hpObj = hero.气血 && typeof hero.气血 === 'object' ? hero.气血 : (hero.气血 = { 当前: 100, 上限: 100 });
    const qiObj = hero.真气 && typeof hero.真气 === 'object' ? hero.真气 : (hero.真气 = { 当前: 100, 上限: 100 });
    const hpMax = Math.max(1, Math.min(100, Number(hpObj.上限) || 100));
    const qiMax = Math.max(1, Math.min(100, Number(qiObj.上限) || 100));
    const oldHp = Math.max(0, Math.min(hpMax, Number(hpObj.当前) || 0));
    const oldQi = Math.max(0, Math.min(qiMax, Number(qiObj.当前) || 0));

    const injs = Array.isArray(hero.伤势) ? hero.伤势.filter((x) => x && typeof x === 'object') : [];
    const hasUntreatedHeavy = injs.some((x) => x.严重度 === '重伤' && !x.已处理);
    const hasHeavy = injs.some((x) => x.严重度 === '重伤');
    const isMedical = /(?:敷药|包扎|诊治|汤药|丹药|医庐|大夫|金疮药|运功疗伤)/.test(story);
    const isMeditation = /(?:打坐|调息|运功|吐纳)/.test(story);

    const hpCap = hasUntreatedHeavy ? Math.min(hpMax, 70) : (hasHeavy && !isMedical ? Math.min(hpMax, 85) : hpMax);
    const hpRate = isMedical ? 9 : 6;
    const qiRate = isMeditation ? 16 : 12;
    const newHp = oldHp < hpCap ? Math.min(hpCap, oldHp + Math.round(deltaShichen * hpRate)) : oldHp;
    const newQi = oldQi < qiMax ? Math.min(qiMax, oldQi + Math.round(deltaShichen * qiRate)) : oldQi;

    const notes = [];
    if (newHp > oldHp) {
      hpObj.当前 = newHp;
      notes.push(`气血 +${newHp - oldHp}（${newHp}/${hpMax}${hpCap < hpMax && newHp === hpCap ? '·未愈重伤封顶' : ''}）`);
    }
    if (newQi > oldQi) {
      qiObj.当前 = newQi;
      notes.push(`真气 +${newQi - oldQi}（${newQi}/${qiMax}）`);
    }
    if (hero.经脉 && hero.经脉.状态 === '虚浮岔脉' && deltaShichen >= 4 && (isMeditation || isMedical)) {
      hero.经脉.状态 = '通畅';
      notes.push('经脉虚浮已调匀归畅');
    }
    if (!notes.length) return '';
    return `歇息 ${deltaShichen} 时辰：${notes.join('，')}`;
  }

  /**
   * 轻量收尾巡检：捕获 AI 常见漏账/越界错误并产出下轮极简提醒（最多 3 条，正常回合返回 []）
   */
  function auditTurnConsistency(statData, aiMessageText) {
    const warns = [];
    if (!statData || typeof statData !== 'object') return warns;
    const hero = statData.主角 || {};
    if (typeof hero.银两 === 'number' && (!Number.isInteger(hero.银两) || hero.银两 < 0)) {
      hero.银两 = Math.max(0, Math.round(hero.银两));
      warns.push('/主角/银两 必须为非负整数文，已自动取整矫正');
    }
    if (hero.气血 && Number(hero.气血.当前) === 0 && hero.生死 === '存活') {
      warns.push('/主角/气血/当前 已归 0，请同步将 /主角/生死 置为「重伤垂危」或「已死」');
    }
    const npcs = statData.人物 || {};
    for (const [nm, obj] of Object.entries(npcs)) {
      if (nm === '$meta' || !obj || typeof obj !== 'object') continue;
      if (obj.气血 && Number(obj.气血.当前) === 0 && obj.生死 === '存活') {
        warns.push(`/人物/${nm} 气血已归 0，请同步更新其 /生死 与 /在场`);
        break;
      }
    }
    const cf = statData.交锋 || {};
    if (cf.是否交锋 === true) {
      const story = String(aiMessageText || '').replace(/<UpdateVariable[\s\S]*?<\/UpdateVariable>/gi, '');
      if (/(?:停手罢战|收剑入鞘|收刀入鞘|握手言和|各自收手|脱离战圈|罢手言和|胜负已分)/.test(story)) {
        warns.push('正文已停手收战，请在下轮将 /交锋/是否交锋 复位为 false 并清空参战方');
      }
    }
    return warns.slice(0, 3);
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
    const evGenStopped = resolveTavernEvent('GENERATION_STOPPED', 'generation_stopped');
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

    const isExtraAnalysis = () => {
      try {
        const mvu = resolveMvu();
        return Boolean(mvu && typeof mvu.isDuringExtraAnalysis === 'function' && mvu.isDuringExtraAnalysis() === true);
      } catch (_) { return false; }
    };

    let pendingEchoKeys = [];
    let prevDonePlotNames = null;

    function listDonePlots(sd) {
      const arr = sd && sd.江湖 && sd.江湖.剧情线 && Array.isArray(sd.江湖.剧情线.已完成)
        ? sd.江湖.剧情线.已完成
        : [];
      return arr.filter(x => x && x !== '$__META_EXTENSIBLE__$').map(x => String(x).trim()).filter(Boolean);
    }

    async function readEchoShownKeys() {
      try {
        if (typeof gv !== 'function') return new Set();
        const cv = await gv({ type: 'chat' });
        const arr = cv && Array.isArray(cv.djqln_echo_shown_keys) ? cv.djqln_echo_shown_keys : [];
        return new Set(arr.map(x => String(x || '').trim()).filter(Boolean));
      } catch (_) {
        return new Set();
      }
    }

    async function persistEchoShownKeys(keysToAdd) {
      const clean = (Array.isArray(keysToAdd) ? keysToAdd : []).map(x => String(x || '').trim()).filter(Boolean);
      if (!clean.length) return;
      try {
        const uv = typeof updateVariablesWith === 'function'
          ? updateVariablesWith
          : (rootScope.updateVariablesWith || (rootScope.parent && rootScope.parent.updateVariablesWith));
        const merge = (prev) => {
          const list = Array.isArray(prev) ? prev.map(x => String(x || '').trim()).filter(Boolean) : [];
          for (const k of clean) {
            if (!list.includes(k)) list.push(k);
          }
          return list.slice(-40);
        };
        if (typeof uv === 'function') {
          await uv((v) => {
            const o = (v && typeof v === 'object') ? v : {};
            o.djqln_echo_shown_keys = merge(o.djqln_echo_shown_keys);
            return o;
          }, { type: 'chat' });
          return;
        }
        if (typeof gv === 'function' && typeof rv === 'function') {
          const cv = await gv({ type: 'chat' });
          const nextCv = (cv && typeof cv === 'object') ? { ...cv } : {};
          const merged = merge(nextCv.djqln_echo_shown_keys);
          if (JSON.stringify(merged) !== JSON.stringify(nextCv.djqln_echo_shown_keys || [])) {
            nextCv.djqln_echo_shown_keys = merged;
            await rv(nextCv, { type: 'chat' });
          }
        }
      } catch (_) {}
    }

    let prevTimeSnap = null;
    let prevRealmSnap = null;
    let prevRealmStep = 0;
    let initExemptTurn = false;
    let verifyEpoch = 0;
    let activeCombatAcc = null;

    const getCult = () => rootScope.DJQLN_CULTIVATION || (rootScope.parent && rootScope.parent.DJQLN_CULTIVATION) || null;
    const ensureCombatAcc = () => {
      const cult = getCult();
      if (!activeCombatAcc && cult && typeof cult.createCombatAcc === 'function') {
        activeCombatAcc = cult.createCombatAcc();
      }
      return activeCombatAcc;
    };
    const isInitOrOpeningChat = async (sd) => {
      const heroName = String((sd && sd.主角 && sd.主角.姓名) || '').trim();
      if (!heroName || heroName === '未定') return true;
      try {
        const st = (typeof SillyTavern !== 'undefined' && SillyTavern) || rootScope.SillyTavern || (rootScope.parent && rootScope.parent.SillyTavern);
        const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
        if (ctx && Array.isArray(ctx.chat) && ctx.chat.length <= 3) return true;
      } catch (_) {}
      try {
        if (typeof getMsgs === 'function') {
          const rows = await getMsgs(-1);
          const last = Array.isArray(rows) && rows.length ? rows[rows.length - 1] : null;
          if (last && typeof last.message_id === 'number' && last.message_id <= 2) return true;
        }
      } catch (_) {}
      return false;
    };

    const cloneObj = (v) => (v == null ? null : JSON.parse(JSON.stringify(v)));

    subEvent(evBeforeGen, async (type, options, dryRun) => {
      try {
        if (dryRun === true || (options && options.dryRun === true) || isExtraAnalysis()) {
          if (typeof uninject === 'function') await uninject(['djqln_time_route_fact']);
          return;
        }
        clearVerify();
        abortedTurnGuard = null;
        pendingEchoKeys = [];
        pendingTurnActive = true;
        if (typeof uninject === 'function') await uninject(['djqln_time_route_fact']);
        const slot = await readLatest();
        const vars = slot && slot.vars;
        if (!vars || !vars.stat_data) return;
        prevDonePlotNames = listDonePlots(vars.stat_data);
        prevTimeSnap = cloneObj(vars.stat_data.时序);
        initExemptTurn = await isInitOrOpeningChat(vars.stat_data);
        const cult = getCult();
        if (cult && typeof cult.captureRealmTurnSnapshot === 'function') {
          prevRealmSnap = initExemptTurn ? null : cult.captureRealmTurnSnapshot(vars.stat_data);
          prevRealmStep = initExemptTurn ? 0 : (typeof cult.realmStepOf === 'function' ? cult.realmStepOf(vars.stat_data.主角 && vars.stat_data.主角.境界) : 0);
        } else {
          prevRealmSnap = null;
          prevRealmStep = 0;
        }
        let userText = '';
        if (typeof getMsgs === 'function') {
          const rows = await getMsgs(-1);
          if (Array.isArray(rows) && rows.length) userText = String(rows[rows.length - 1]?.message || '');
        }
        const seenEchoKeys = await readEchoShownKeys();
        const outEchoKeys = [];
        const fact = buildPreTurnFact(vars.stat_data, userText, { seenEchoKeys, outEchoKeys });
        if (fact && typeof inject === 'function') {
          await inject([{ id: 'djqln_time_route_fact', position: 'in_chat', depth: 1, role: 'system', content: fact }]);
          pendingEchoKeys = outEchoKeys;
        }
      } catch (e) {}
    });

    let lastSettledKey = '';
    let fallbackTimer = null;
    let verifyTimer = null;
    let pendingTurnActive = false;
    let settling = false;
    let settlingPromise = null;
    let cachedLastAiRow = null;
    let abortedTurnGuard = null;

    function isAbortedTurn(row) {
      if (!abortedTurnGuard || !row) return false;
      const fid = row.message_id != null ? row.message_id : 'last';
      const sw = row.swipe_id != null ? row.swipe_id : 0;
      return abortedTurnGuard.floorId === fid && abortedTurnGuard.swipeId === sw && (Date.now() - abortedTurnGuard.ts) < 15000;
    }

    function clearFallback() {
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    }
    function clearVerify() {
      verifyEpoch += 1;
      if (verifyTimer) {
        clearTimeout(verifyTimer);
        verifyTimer = null;
      }
    }
    API_CANCEL_VERIFY = clearVerify;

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
      const floorId = row && row.message_id != null ? row.message_id : 'last';
      const swipeId = row && row.swipe_id != null ? row.swipe_id : 0;
      return `${floorId}:${swipeId}`;
    }

    async function persistChatAuditMeta(auditWarns, restNote) {
      const hasWarns = Array.isArray(auditWarns) && auditWarns.length > 0;
      const hasRest = Boolean(restNote);
      try {
        const uv = typeof updateVariablesWith === 'function'
          ? updateVariablesWith
          : (rootScope.updateVariablesWith || (rootScope.parent && rootScope.parent.updateVariablesWith));
        if (typeof uv === 'function') {
          await uv((v) => {
            const o = (v && typeof v === 'object') ? v : {};
            o.djqln_last_turn_warnings = hasWarns ? auditWarns : [];
            o.djqln_rest_recovery_note = hasRest ? restNote : '';
            return o;
          }, { type: 'chat' });
          return;
        }
        if (typeof gv === 'function' && typeof rv === 'function') {
          const cv = await gv({ type: 'chat' });
          const nextCv = (cv && typeof cv === 'object') ? { ...cv } : {};
          const prevW = JSON.stringify(nextCv.djqln_last_turn_warnings || []);
          const nextW = JSON.stringify(hasWarns ? auditWarns : []);
          const prevR = String(nextCv.djqln_rest_recovery_note || '');
          const nextR = hasRest ? restNote : '';
          if (prevW !== nextW || prevR !== nextR) {
            nextCv.djqln_last_turn_warnings = hasWarns ? auditWarns : [];
            nextCv.djqln_rest_recovery_note = nextR;
            await rv(nextCv, { type: 'chat' });
          }
        }
      } catch (_) {}
    }

    function applyAllPostTurnMutations(statData, aiText, opts = {}) {
      const prevTimeArg = (opts && opts.prevTime) || prevTimeSnap || null;
      // Step 1: 先推进日历/节气/跨州（延后休养回血，以免抹平战后 hpDrop/qiDrop 实绩判定）
      const tRes = settleTurnTime(statData, aiText, { prevTime: prevTimeArg, deferRestRecovery: true });
      const curDonePlots = listDonePlots(statData);
      let newlyDonePlots = [];
      if (Array.isArray(prevDonePlotNames)) {
        const prevSet = new Set(prevDonePlotNames);
        newlyDonePlots = curDonePlots.filter(nm => !prevSet.has(nm));
      }
      prevDonePlotNames = curDonePlots;

      const cult = getCult();
      const isExempt = Boolean(opts && opts.initExempt !== undefined ? opts.initExempt : initExemptTurn)
        || !statData.主角 || !String(statData.主角.姓名 || '').trim() || statData.主角.姓名 === '未定';
      // Step 2: 在单一同步 MVU 事务内统一执行连破虚浮防呆 + 实绩计桩/小阶静默晋升/破境归零自愈
      if (!isExempt && cult) {
        if (typeof cult.enforceChainBreakthroughBrittle === 'function' && prevRealmStep >= 0) {
          cult.enforceChainBreakthroughBrittle(prevRealmStep, statData);
        }
        if (typeof cult.settleTurnHuohou === 'function') {
          cult.settleTurnHuohou(prevRealmSnap, statData, aiText, ensureCombatAcc());
        }
      }
      // Step 3: 悟机契机与待报突破清理
      if (cult && typeof cult.settleTurnCultivation === 'function') {
        cult.settleTurnCultivation(statData, aiText, {
          forceGuaranteed: newlyDonePlots.length > 0,
          newlyDonePlots,
        });
      }
      // Step 4: 休养回血回气与化虚浮
      const restNote = settleRestRecovery(statData, aiText, tRes.deltaShichen) || '';
      // Step 5: 天下大势与收尾巡检
      const worldSit = rootScope.DJQLN_WORLD_SITUATION || (rootScope.parent && rootScope.parent.DJQLN_WORLD_SITUATION);
      if (worldSit && typeof worldSit.settleTurnSituation === 'function') {
        worldSit.settleTurnSituation(statData);
      }
      const auditWarns = auditTurnConsistency(statData, aiText);
      // 刷新本轮后的快照供下次无 evBeforeGen 的 swipe/续写兜底
      prevTimeSnap = cloneObj(statData.时序);
      initExemptTurn = false;
      if (cult && typeof cult.captureRealmTurnSnapshot === 'function') {
        prevRealmSnap = cult.captureRealmTurnSnapshot(statData);
        prevRealmStep = typeof cult.realmStepOf === 'function' ? cult.realmStepOf(statData.主角 && statData.主角.境界) : 0;
      }
      return { restNote, auditWarns };
    }

    function snapshotSettledFields(sd) {
      const clone = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)));
      return {
        时序: clone(sd.时序),
        年龄: sd.主角 ? sd.主角.年龄 : undefined,
        气血: sd.主角 ? clone(sd.主角.气血) : undefined,
        真气: sd.主角 ? clone(sd.主角.真气) : undefined,
        经脉: sd.主角 ? clone(sd.主角.经脉) : undefined,
        境界: sd.主角 ? clone(sd.主角.境界) : undefined,
        破境: sd.主角 ? clone(sd.主角.破境) : undefined,
        悟机: sd.主角 ? clone(sd.主角.悟机) : undefined,
        待报突破: sd.主角 ? clone(sd.主角.待报突破) : undefined,
        坐骑与伴兽: sd.主角 ? clone(sd.主角.坐骑与伴兽) : undefined,
        交锋口径: sd.交锋 ? sd.交锋.伤害口径 : undefined,
        所在州: sd.所在 ? sd.所在.州 : undefined,
        所在地点: sd.所在 ? sd.所在.具体地点 : undefined,
        日程: sd.江湖 ? clone(sd.江湖.日程) : undefined,
        天下大势: sd.江湖 ? sd.江湖.天下大势 : undefined,
      };
    }

    function isMeridianProtectedFromRollback(curMer, expMer) {
      const curSt = curMer && typeof curMer === 'object' ? String(curMer.状态 || '') : '';
      const expSt = expMer && typeof expMer === 'object' ? String(expMer.状态 || '') : '';
      return curSt === '虚浮岔脉' && expSt === '通畅';
    }

    function fieldsAlreadyPersisted(sd, exp) {
      if (!sd || !exp) return true;
      const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      if (!sameJson(sd.时序, exp.时序)) return false;
      if (exp.年龄 !== undefined && sd.主角 && sd.主角.年龄 !== exp.年龄) return false;
      if (exp.气血 !== undefined && (!sd.主角 || !sameJson(sd.主角.气血, exp.气血))) return false;
      if (exp.真气 !== undefined && (!sd.主角 || !sameJson(sd.主角.真气, exp.真气))) return false;
      if (exp.经脉 !== undefined && (!sd.主角 || (!isMeridianProtectedFromRollback(sd.主角.经脉, exp.经脉) && !sameJson(sd.主角.经脉, exp.经脉)))) return false;
      if (exp.境界 !== undefined && (!sd.主角 || !sameJson(sd.主角.境界, exp.境界))) return false;
      if (exp.破境 !== undefined && (!sd.主角 || !sameJson(sd.主角.破境, exp.破境))) return false;
      if (exp.悟机 !== undefined && (!sd.主角 || !sameJson(sd.主角.悟机, exp.悟机))) return false;
      if (exp.待报突破 !== undefined && (!sd.主角 || !sameJson(sd.主角.待报突破, exp.待报突破))) return false;
      if (exp.坐骑与伴兽 !== undefined && (!sd.主角 || !sameJson(sd.主角.坐骑与伴兽, exp.坐骑与伴兽))) return false;
      if (exp.交锋口径 !== undefined && (!sd.交锋 || sd.交锋.伤害口径 !== exp.交锋口径)) return false;
      if (exp.所在州 !== undefined && (!sd.所在 || sd.所在.州 !== exp.所在州)) return false;
      if (exp.所在地点 !== undefined && (!sd.所在 || sd.所在.具体地点 !== exp.所在地点)) return false;
      if (exp.日程 !== undefined && (!sd.江湖 || !sameJson(sd.江湖.日程, exp.日程))) return false;
      if (exp.天下大势 !== undefined && (!sd.江湖 || sd.江湖.天下大势 !== exp.天下大势)) return false;
      return true;
    }

    function applySettledFieldsDeterministic(sd, exp) {
      if (!sd || !exp) return;
      if (exp.时序) sd.时序 = exp.时序;
      if (sd.主角) {
        if (exp.年龄 !== undefined) sd.主角.年龄 = exp.年龄;
        if (exp.气血 !== undefined) sd.主角.气血 = exp.气血;
        if (exp.真气 !== undefined) sd.主角.真气 = exp.真气;
        if (exp.经脉 !== undefined && !isMeridianProtectedFromRollback(sd.主角.经脉, exp.经脉)) {
          sd.主角.经脉 = exp.经脉;
        }
        if (exp.境界 !== undefined) sd.主角.境界 = exp.境界;
        if (exp.破境 !== undefined) sd.主角.破境 = exp.破境;
        if (exp.悟机 !== undefined) sd.主角.悟机 = exp.悟机;
        if (exp.待报突破 !== undefined) sd.主角.待报突破 = exp.待报突破;
        if (exp.坐骑与伴兽 !== undefined) sd.主角.坐骑与伴兽 = exp.坐骑与伴兽;
      }
      if (sd.交锋 && exp.交锋口径 !== undefined) {
        sd.交锋.伤害口径 = exp.交锋口径;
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
        if (isAbortedTurn(lastRow)) return;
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
        const isInit = await isInitOrOpeningChat(vars.stat_data);

        const postMeta = applyAllPostTurnMutations(vars.stat_data, aiText, { initExempt: isInit });
        const echoKeysToPersist = pendingEchoKeys.slice();
        pendingEchoKeys = [];
        if (/<jianghu_gazette>/i.test(aiText)) {
          const fyNow = isFengyunWindow(vars.stat_data.时序 || {});
          if (fyNow) echoKeysToPersist.push(`fy:${Math.max(1, Number((vars.stat_data.时序 || {}).年) || 2)}:${fyNow.month}`);
        }
        await slot.save();
        await persistChatAuditMeta(postMeta.auditWarns, postMeta.restNote);
        if (echoKeysToPersist.length) await persistEchoShownKeys(echoKeysToPersist);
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

    function handleMvuUpdateEnded(mvuVars, oldMvuVars) {
      if (settling) return;
      settling = true;
      clearFallback();
      clearVerify();

      try {
        // Timeline 1 (MagVarUpdate emits VARIABLE_UPDATE_ENDED(variables, oldVariables) BEFORE replaceMvuData(variables)):
        // Mutate mvuVars.stat_data SYNCHRONOUSLY in-place so MVU's own immediate save persists time/huohou/wuji/situation with zero race!
        const syncRow = readLatestAiRowSync();
        if (isAbortedTurn(syncRow)) return;
        if (mvuVars && mvuVars.stat_data && syncRow && syncRow.message && !syncRow.is_user) {
          const key = makeTurnKey(syncRow);
          if (key === lastSettledKey) return;
          pendingTurnActive = false;
          lastSettledKey = key;
          const floorId = syncRow.message_id != null ? syncRow.message_id : 'last';
          const oldSd = oldMvuVars && oldMvuVars.stat_data;
          const heroName = String((mvuVars.stat_data.主角 && mvuVars.stat_data.主角.姓名) || '').trim();
          const isOpening = initExemptTurn
            || !heroName || heroName === '未定'
            || (typeof syncRow.message_id === 'number' && syncRow.message_id <= 2)
            || Boolean(oldSd && oldSd.主角 && String(oldSd.主角.姓名 || '').trim() === '未定');
          const oldTime = prevTimeSnap || (oldSd && oldSd.时序 ? cloneObj(oldSd.时序) : null);
          const postMeta = applyAllPostTurnMutations(mvuVars.stat_data, syncRow.message, { prevTime: oldTime, initExempt: isOpening });
          const echoKeysToPersist = pendingEchoKeys.slice();
          pendingEchoKeys = [];
          if (/<jianghu_gazette>/i.test(syncRow.message)) {
            const fyNow = isFengyunWindow(mvuVars.stat_data.时序 || {});
            if (fyNow) echoKeysToPersist.push(`fy:${Math.max(1, Number((mvuVars.stat_data.时序 || {}).年) || 2)}:${fyNow.month}`);
          }
          const expected = snapshotSettledFields(mvuVars.stat_data);
          const myEpoch = verifyEpoch;

          // Timeline 2 safety net (if this MVU version emitted VARIABLE_UPDATE_ENDED AFTER replaceMvuData):
          // Verify storage 180ms later; if canceled by HUD write (verifyEpoch mismatch), NEVER rollback player actions!
          verifyTimer = setTimeout(async () => {
            verifyTimer = null;
            if (myEpoch !== verifyEpoch) return;
            try {
              const slot = await readLatest();
              if (myEpoch !== verifyEpoch) return;
              if (!slot || !slot.vars || !slot.vars.stat_data) return;
              if (!fieldsAlreadyPersisted(slot.vars.stat_data, expected)) {
                applySettledFieldsDeterministic(slot.vars.stat_data, expected);
                await slot.save();
              }
              await persistChatAuditMeta(postMeta.auditWarns, postMeta.restNote);
              if (echoKeysToPersist.length) await persistEchoShownKeys(echoKeysToPersist);
              saveRumorSnapshot(floorId, slot.vars.stat_data);
            } catch (_) {}
          }, 180);
          return;
        }

        // Even when host chat cache (SillyTavern.getContext().chat) isn't exposed (e.g., cross-origin/mobile/TT),
        // still run non-text realm safety guards synchronously on mvuVars so MVU's immediate save persists them!
        if (mvuVars && mvuVars.stat_data && !syncRow) {
          const oldSd = oldMvuVars && oldMvuVars.stat_data;
          const heroName = String((mvuVars.stat_data.主角 && mvuVars.stat_data.主角.姓名) || '').trim();
          const isOpening = initExemptTurn
            || !heroName || heroName === '未定'
            || Boolean(oldSd && oldSd.主角 && String(oldSd.主角.姓名 || '').trim() === '未定');
          const cultSync = getCult();
          if (!isOpening && cultSync) {
            const oldStep = oldSd && oldSd.主角 && oldSd.主角.境界 && typeof cultSync.realmStepOf === 'function'
              ? cultSync.realmStepOf(oldSd.主角.境界)
              : prevRealmStep;
            if (typeof cultSync.enforceChainBreakthroughBrittle === 'function' && oldStep >= 0) {
              cultSync.enforceChainBreakthroughBrittle(oldStep, mvuVars.stat_data);
            }
            if (typeof cultSync.settleTurnHuohou === 'function') {
              const oldSnap = (oldSd && typeof cultSync.captureRealmTurnSnapshot === 'function')
                ? cultSync.captureRealmTurnSnapshot(oldSd)
                : prevRealmSnap;
              cultSync.settleTurnHuohou(oldSnap, mvuVars.stat_data, '', ensureCombatAcc());
            }
            if (typeof cultSync.captureRealmTurnSnapshot === 'function') {
              prevRealmSnap = cultSync.captureRealmTurnSnapshot(mvuVars.stat_data);
              prevRealmStep = typeof cultSync.realmStepOf === 'function' ? cultSync.realmStepOf(mvuVars.stat_data.主角 && mvuVars.stat_data.境界) : 0;
            }
            initExemptTurn = false;
          } else if (isOpening && cultSync && typeof cultSync.captureRealmTurnSnapshot === 'function') {
            prevRealmSnap = cultSync.captureRealmTurnSnapshot(mvuVars.stat_data);
            prevRealmStep = typeof cultSync.realmStepOf === 'function' ? cultSync.realmStepOf(mvuVars.stat_data.主角 && mvuVars.stat_data.境界) : 0;
            initExemptTurn = false;
          }
        }

        if (!pendingTurnActive) return;
        pendingTurnActive = false;
        // Fallback when MVU emitted VARIABLE_UPDATE_ENDED without passing mvuVars or before row cache populated:
        // Wait 180ms so MVU finishes its own replaceMvuData first, then settle cleanly.
        const myEpoch = verifyEpoch;
        verifyTimer = setTimeout(() => {
          verifyTimer = null;
          if (myEpoch !== verifyEpoch) return;
          settleLatestTurn();
        }, 180);
      } finally {
        settling = false;
      }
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
            clearFallback();
          });
        }
        subEvent(evEnd, (mvuVars, oldMvuVars) => handleMvuUpdateEnded(mvuVars, oldMvuVars));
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

    subEvent(evGenStopped, () => {
      clearFallback();
      clearVerify();
      pendingTurnActive = false;
      const row = readLatestAiRowSync();
      if (row) {
        abortedTurnGuard = {
          floorId: row.message_id != null ? row.message_id : 'last',
          swipeId: row.swipe_id != null ? row.swipe_id : 0,
          ts: Date.now(),
        };
      } else {
        abortedTurnGuard = { floorId: 'last', swipeId: 0, ts: Date.now() };
      }
    });

    const evGenStarted = resolveTavernEvent('GENERATION_STARTED', 'generation_started');
    subEvent(evGenStarted, () => {
      abortedTurnGuard = null;
    });

    subEvent(evMsgRecv, async () => {
      clearFallback();
      const syncFirst = readLatestAiRowSync();
      if (syncFirst && syncFirst.message && !syncFirst.is_user && !isAbortedTurn(syncFirst)) {
        pendingTurnActive = true;
      }
      let lastRow = syncFirst;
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
      if (isAbortedTurn(lastRow)) return;
      if (lastRow && lastRow.message) {
        pendingTurnActive = true;
      }

      if (tryBindMvu()) {
        // When MVU is present (including Extra Model Parsing which may take 5-20s with no <UpdateVariable> in main text),
        // NEVER race ahead on MESSAGE_RECEIVED with a short timer — settle strictly on Mvu.events.VARIABLE_UPDATE_ENDED.
        return;
      }
      pendingTurnActive = false;
      return settleLatestTurn();
    });

    subEvent(evChatChanged, async () => {
      clearFallback();
      clearVerify();
      pendingTurnActive = false;
      settling = false;
      lastSettledKey = '';
      cachedLastAiRow = null;
      abortedTurnGuard = null;
      pendingEchoKeys = [];
      prevDonePlotNames = null;
      prevTimeSnap = null;
      prevRealmSnap = null;
      prevRealmStep = 0;
      initExemptTurn = false;
      const cultReset = getCult();
      if (activeCombatAcc && cultReset && typeof cultReset.resetCombatAcc === 'function') {
        cultReset.resetCombatAcc(activeCombatAcc);
      }
      activeCombatAcc = null;
      try {
        if (typeof uninject === 'function') await uninject(['djqln_time_route_fact']);
      } catch (_) {}
    });

    const cleanup = () => {
      clearFallback();
      clearVerify();
      API_CANCEL_VERIFY = null;
      while (disposers.length) {
        const fn = disposers.pop();
        try { fn(); } catch (_) {}
      }
      try {
        if (rootScope.DJQLN_TIME === API) delete rootScope.DJQLN_TIME;
        if (rootScope.parent && rootScope.parent.DJQLN_TIME === API) delete rootScope.parent.DJQLN_TIME;
      } catch (_) {}
    };
    try {
      if (typeof rootScope.addEventListener === 'function') {
        rootScope.addEventListener('pagehide', cleanup, { once: true });
        rootScope.addEventListener('unload', cleanup, { once: true });
        rootScope.addEventListener('script-unload', cleanup, { once: true });
      }
    } catch (_) {}
  }

  let API_CANCEL_VERIFY = null;
  function cancelPendingVerify() {
    if (typeof API_CANCEL_VERIFY === 'function') API_CANCEL_VERIFY();
  }

  const API = Object.freeze({
    VERSION: '2.6.0',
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
    isFengyunWindow,
    isPublicTownForEcho,
    buildJianghuEcho,
    computeCalendarState,
    detectTravelIntent,
    buildPreTurnFact,
    settleTurnTime,
    settleRestRecovery,
    auditTurnConsistency,
    cancelPendingVerify,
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
