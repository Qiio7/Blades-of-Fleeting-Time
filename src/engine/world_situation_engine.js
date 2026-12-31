/**
 * 《刀剑遣流年》Engine 10 · 天下大势与三方暗流推演引擎（World Situation & Geopolitics Engine）
 *
 * 零常驻 Token 负担，纯后台 JS 实时驱动大景宏观三方博弈：
 *  1. 北疆战云（北元黑狼帐 × 燕云肃王戚承霆 × 昭武镇西军）：受秋冬牧草南侵时令与边疆剧情线结局驱动。
 *  2. 朝堂权衡（天子戚晏/高德海/大内底蕴 × 崇宁太后河洛李氏 × 司玄阁三裂）：受京畿剧情线与要员生死驱动。
 *  3. 江湖暗涌（蛰龙暗网 · 最高级反全知加密）：未达《龙首开面局》前，绝不泄露任何绝密名号或暗桩身份，
 *     仅以「多州古经失窃、无名高境死士出没」等可观测市井异象施压。
 *  4. 自动核验并切变 stat_data.江湖.天下大势（承平暗涌 / 北疆告急 / 烽火南燃 / 暂定乾坤），
 *     输出十二州分州边警/戒严状态与战时物价系数，大势切变时自动触发《大景邸报》急报。
 */
(function (rootScope) {
  'use strict';

  const BORDER_PROVS = new Set(['徐海', '燕云', '秦川']);
  const COAST_PROVS = new Set(['东越', '杭州']);
  const COURT_PROVS = new Set(['汴京']);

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

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
  }

  function isDead(statData, name) {
    const n = statData && statData.人物 && statData.人物[name];
    return Boolean(n && n.生死 === '已死');
  }

  function evaluateSituation(statData) {
    const t = (statData && statData.时序) || { 年: 2, 月: 3, 日: 1 };
    const jh = (statData && statData.江湖) || {};
    const pl = jh.剧情线 || {};
    const done = new Set(Array.isArray(pl.已完成) ? pl.已完成 : []);
    const ends = (pl.结局记录 && typeof pl.结局记录 === 'object') ? pl.结局记录 : {};
    const curTrend = jh.天下大势 || '承平暗涌';

    const year = Math.max(1, Number(t.年) || 2);
    const month = Math.max(1, Math.min(12, Number(t.月) || 3));
    const isRaidSeason = month >= 9 || month === 1; // 秋高马肥 / 隆冬南侵季

    // === 1. 北疆战云 (0..100) ===
    let northWar = 28 + (isRaidSeason ? 12 : 0) + Math.min(18, Math.max(0, year - 2) * 6);
    const eChicao = String(ends['赤草狼烟'] || '');
    if (eChicao) {
      if (/(?:陷落|失手|袖手|破关)/.test(eChicao)) northWar += 26;
      else northWar -= 14;
    }
    const eGuixiao = String(ends['鬼啸断粮案'] || '');
    if (eGuixiao) {
      if (/(?:粮焚|关危|失手|袖手)/.test(eGuixiao)) northWar += 20;
      else northWar -= 10;
    }
    const eWucheng = String(ends['武成秋闱大比'] || '');
    if (eWucheng) {
      if (eWucheng.includes('暗放苍狼')) northWar += 22;
      else northWar -= 6;
    }
    const eHanhai = String(ends['瀚海焚香劫'] || '');
    if (eHanhai) {
      if (/(?:玄煞破关|失手|袖手)/.test(eHanhai)) northWar += 24;
      else northWar -= 10;
    }
    const eTanfan = String(ends['御街弹藩录'] || '');
    if (eTanfan) {
      if (/(?:削藩|平藩|稳局)/.test(eTanfan)) northWar -= 24;
      else if (/(?:遭焚|反叛|决裂|失手)/.test(eTanfan)) northWar += 28;
    }
    if (isDead(statData, '铁木尔巴颜')) northWar -= 16;
    if (isDead(statData, '戚承霆')) northWar -= 18;
    if (isDead(statData, '徐镇西')) northWar += 16;

    // === 2. 朝堂权衡 (0..100) ===
    let courtTension = 34 + Math.min(12, Math.max(0, year - 2) * 4);
    const eCining = String(ends['慈宁丹案'] || '');
    if (eCining) {
      if (/(?:决裂|失手|震怒)/.test(eCining)) courtTension += 18;
      else courtTension -= 10;
    }
    if (eTanfan) {
      if (/(?:削藩|稳局)/.test(eTanfan)) courtTension -= 18;
      else if (/(?:遭焚|失手|决裂)/.test(eTanfan)) courtTension += 22;
    }
    if (eWucheng && eWucheng.includes('暗放苍狼')) courtTension += 16;
    const eLongshou = String(ends['龙首开面局'] || '');
    if (eLongshou && eLongshou.includes('雪夜斩龙')) courtTension -= 16;
    if (isDead(statData, '李持盈') || isDead(statData, '魏长风') || isDead(statData, '高德海')) courtTension += 20;

    // === 3. 江湖暗涌（最高级反全知加密，未破《龙首开面局》绝不吐露秘密名号） ===
    const shadowRevealed = done.has('龙首开面局') || pl.当前 === '龙首开面局';
    let shadowSurge = 32 + Math.min(16, Math.max(0, year - 2) * 5);
    for (const sName of ['惊雷残图', '断魄夜账', '青螺净污局', '沧海焚舶_上', '沧海焚舶_下']) {
      const ev = String(ends[sName] || '');
      if (!ev) continue;
      if (/(?:失手|袖手|断线|得逞)/.test(ev)) shadowSurge += 10;
      else shadowSurge -= 8;
    }
    if (eLongshou) {
      if (eLongshou.includes('雪夜斩龙')) shadowSurge = 10;
      else shadowSurge = 78;
    }
    if (isDead(statData, '李空厌') || isDead(statData, '公子阙')) shadowSurge = Math.min(shadowSurge, 12);

    // 仅在未达成平定条件时尊重剧情补丁手动拉升的大势地板；一旦玩家真正平定北疆/朝堂/暗涌则自动解锁允许回落
    const isStabilized = northWar <= 22 && courtTension <= 26 && shadowSurge <= 25;
    if (!isStabilized) {
      if (curTrend === '烽火南燃') northWar = Math.max(northWar, 76);
      else if (curTrend === '北疆告急') northWar = Math.max(northWar, 56);
    }

    northWar = clamp(northWar, 0, 100);
    courtTension = clamp(courtTension, 0, 100);
    shadowSurge = clamp(shadowSurge, 0, 100);

    let derivedTrend = '承平暗涌';
    if (northWar >= 75 || (northWar >= 60 && courtTension >= 65)) derivedTrend = '烽火南燃';
    else if (northWar >= 54) derivedTrend = '北疆告急';
    else if (northWar <= 22 && courtTension <= 26 && shadowSurge <= 25) derivedTrend = '暂定乾坤';

    // Public-facing labels (100% spoiler-free!)
    const northLabel = northWar >= 75 ? '烽火连城' : (northWar >= 54 ? '狼烟告急' : (northWar >= 36 ? '游骑试探' : '边防尚稳'));
    const courtLabel = courtTension >= 68 ? '巡阁戒严' : (courtTension >= 48 ? '党争暗紧' : (courtTension <= 25 ? '朝纲重振' : '表面承平'));
    const shadowLabel = shadowSurge >= 68 ? '诡影四起' : (shadowSurge >= 44 ? '奇案频传' : (shadowSurge <= 22 ? '阴霾渐散' : '市井如常'));

    // Per-province public alerts & war price multipliers
    const provinceAlerts = {};
    const canghaiBad = /(?:失手|袖手|断线)/.test(String(ends['沧海焚舶_上'] || ''))
      || /(?:失手|袖手|断线)/.test(String(ends['沧海焚舶_下'] || ''));
    for (const p of ['襄州', '汴京', '江南', '杭州', '东越', '九华', '荆州', '巴蜀', '云滇', '秦川', '燕云', '徐海']) {
      let badge = '';
      let priceMult = 1.0;
      let note = '';
      if (BORDER_PROVS.has(p)) {
        if (northWar >= 75) {
          badge = '战火'; priceMult = 1.35;
          note = '塞外狼骑大举压境，关城戒严征粮，官道盘查路引森严，金疮药与铁器紧俏。';
        } else if (northWar >= 54) {
          badge = '边警'; priceMult = 1.22;
          note = '北疆烽火吃紧，边军频调粮草，客商须验关文，夜行隘口须防游骑哨探。';
        } else if (isRaidSeason) {
          badge = '秋防'; priceMult = 1.08;
          note = '秋高草枯之际，关外游骑试探渐频，边堡入夜提早闭门。';
        }
      } else if (COURT_PROVS.has(p)) {
        if (courtTension >= 65) {
          badge = '戒严'; priceMult = 1.15;
          note = '汴京朝野党争骤紧，司玄阁巡查遍布九门瓦市，谈论宫闱与藩镇者立遭拿问。';
        } else if (courtTension >= 45) {
          badge = '风紧'; priceMult = 1.06;
          note = '京畿暗潮起伏，外戚与清流折子频递，茶楼酒肆莫轻议朝政。';
        }
      } else if (COAST_PROVS.has(p) && (canghaiBad || derivedTrend === '烽火南燃')) {
        badge = '海警'; priceMult = 1.18;
        note = '东南海疆风浪不宁，市舶查验趋严，外海黑帆袭船之风声频传。';
      } else if (derivedTrend === '烽火南燃') {
        badge = '动荡'; priceMult = 1.16;
        note = '北疆战报南传，各地粮药微涨，州衙加强流民与江湖客盘问。';
      }
      provinceAlerts[p] = { badge, priceMult, note };
    }

    // Public gazette headline (100% spoiler-free!)
    let bulletin = '元狩朝野表面承平，各州茶楼多议春闱武举与北疆互市旧闻。';
    if (derivedTrend === '烽火南燃') {
      bulletin = '【八百里加急】北疆战云失控蔓延，边堡告急与朝堂震动并至，十二州粮药铁价齐涨！';
    } else if (derivedTrend === '北疆告急') {
      bulletin = '【边报急递】塞外黑狼帐骑兵频犯昭武关与燕云外哨，州府已贴榜增调军粮与路引盘查。';
    } else if (derivedTrend === '暂定乾坤') {
      bulletin = '【朝野清晏】北疆防线稳固、朝堂积弊暂平，十二州商道畅通，市井渐复太平气象。';
    } else if (shadowSurge >= 48) {
      bulletin = '【江湖异风】近月多州传出古经残卷失窃与无名蒙面高境死士出没，各派山门暗增戒备。';
    } else if (isRaidSeason) {
      bulletin = '【秋防边声】秋深草枯，徐海与燕云官道风声转紧，押镖北上客商多结伴雇请好手护行。';
    }

    return {
      northWar,
      courtTension,
      shadowSurge,
      shadowRevealed,
      derivedTrend,
      northLabel,
      courtLabel,
      shadowLabel,
      provinceAlerts,
      bulletin,
      isRaidSeason,
    };
  }

  function getProvincePriceFactor(statData, prov) {
    const ev = evaluateSituation(statData);
    const p = prov || (statData && statData.所在 && statData.所在.州) || '襄州';
    return (ev.provinceAlerts[p] && ev.provinceAlerts[p].priceMult) || 1.0;
  }

  function getPublicDigest(statData) {
    const ev = evaluateSituation(statData);
    return {
      trend: ev.derivedTrend,
      northLabel: ev.northLabel,
      courtLabel: ev.courtLabel,
      shadowLabel: ev.shadowLabel,
      bulletin: ev.bulletin,
      provinceAlerts: ev.provinceAlerts,
    };
  }

  const runtimeState = {
    pendingGazette: null, // { oldTrend, newTrend, bulletin }
  };

  /**
   * 结算本轮宏观大势切变（若大势发生真实跃迁，自动更新 stat_data.江湖.天下大势 并排入一次《大景邸报》急报）。
   */
  function settleTurnSituation(statData) {
    if (!statData || typeof statData !== 'object') return null;
    statData.江湖 = statData.江湖 || {};
    const oldTrend = statData.江湖.天下大势 || '承平暗涌';
    const ev = evaluateSituation(statData);
    let shifted = false;
    if (ev.derivedTrend !== oldTrend) {
      statData.江湖.天下大势 = ev.derivedTrend;
      shifted = true;
      runtimeState.pendingGazette = {
        oldTrend,
        newTrend: ev.derivedTrend,
        bulletin: ev.bulletin,
      };
    }
    return { shifted, oldTrend, newTrend: ev.derivedTrend, eval: ev };
  }

  /**
   * 发送前零浪费动态注入：仅在大势切变待发邸报、大势非承平暗涌、或主角所在州存在边警/戒严/风紧时注入；
   * 否则返回空串（0 Token 消耗！）。严格遵守反全知铁律。
   */
  function buildPreTurnSituationFact(statData) {
    if (!statData || typeof statData !== 'object') return '';
    const ev = evaluateSituation(statData);
    const curProv = (statData.所在 && statData.所在.州) || '襄州';
    const pAlert = ev.provinceAlerts[curProv] || { badge: '', note: '' };
    const lines = [];

    if (runtimeState.pendingGazette) {
      const g = runtimeState.pendingGazette;
      lines.push(`【天下大势状态摘要】存档大势由「${g.oldTrend}」转为「${g.newTrend}」；以下仅为可选的背景摘要，不代表本轮现场新发生事件，不强制正文呈现或增加未记录事实。若正文自然出现邸报，再按需呈现 <jianghu_gazette>：《大景邸报》${g.bulletin}`);
    }

    if (pAlert.badge) {
      lines.push(`【背景局势参考｜${curProv}：${pAlert.badge}】${pAlert.note}；仅供世界状态参考，不强制本轮正文出现或引发新事件。`);
    } else if (ev.derivedTrend !== '承平暗涌') {
      lines.push(`【背景大势参考｜${ev.derivedTrend}】${ev.bulletin}；仅供世界状态参考，不强制本轮正文出现或引发新事件。`);
    }

    if (ev.shadowSurge >= 48 && !ev.shadowRevealed && lines.length) {
      lines.push('【背景风声参考】近来多州流传古卷失窃与蒙面死士传闻；不代表本轮现场发生，不强制正文提及，且严禁提前泄密任何幕后组织名号或卧底真身。');
    }

    if (!lines.length) return '';
    return `<engine_world_situation>\n${lines.join('\n')}\n</engine_world_situation>`;
  }

  function resetRuntimeState() {
    runtimeState.pendingGazette = null;
  }

  function bindTavernHelper() {
    const on = typeof eventOn === 'function' ? eventOn : (rootScope.eventOn || (rootScope.parent && rootScope.parent.eventOn));
    const off = typeof eventRemoveListener === 'function' ? eventRemoveListener : (rootScope.eventRemoveListener || (rootScope.parent && rootScope.parent.eventRemoveListener));
    const inject = typeof injectPrompts === 'function' ? injectPrompts : (rootScope.injectPrompts || (rootScope.parent && rootScope.parent.injectPrompts));
    const uninject = typeof uninjectPrompts === 'function' ? uninjectPrompts : (rootScope.uninjectPrompts || (rootScope.parent && rootScope.parent.uninjectPrompts));
    const gv = typeof getVariables === 'function' ? getVariables : (rootScope.getVariables || (rootScope.parent && rootScope.parent.getVariables));
    const rv = typeof replaceVariables === 'function' ? replaceVariables : (rootScope.replaceVariables || (rootScope.parent && rootScope.parent.replaceVariables));
    if (typeof on !== 'function' || typeof gv !== 'function') return;

    const disposers = [];
    const subEvent = (evName, fn) => {
      if (!evName) return;
      on(evName, fn);
      if (typeof off === 'function') disposers.push(() => { try { off(evName, fn); } catch (_) {} });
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

    const isExtraAnalysis = () => {
      try {
        const mvu = resolveMvu();
        return Boolean(mvu && typeof mvu.isDuringExtraAnalysis === 'function' && mvu.isDuringExtraAnalysis() === true);
      } catch (_) { return false; }
    };

    let pendingTurnActive = false;
    let settling = false;

    subEvent(evBeforeGen, async (type, options, dryRun) => {
      try {
        if (dryRun === true || (options && options.dryRun === true) || isExtraAnalysis()) {
          if (typeof uninject === 'function') await uninject(['djqln_world_situation']);
          return;
        }
        pendingTurnActive = true;
        if (typeof uninject === 'function') await uninject(['djqln_world_situation']);
        const slot = await readLatest();
        const vars = slot && slot.vars;
        if (!vars || !vars.stat_data) return;
        const fact = buildPreTurnSituationFact(vars.stat_data);
        if (fact && typeof inject === 'function') {
          await inject([{ id: 'djqln_world_situation', position: 'in_chat', depth: 1, role: 'system', content: fact }]);
        }
      } catch (e) {}
    });

    function hasTimeCoordinator() {
      try {
        return Boolean(rootScope.DJQLN_TIME || (rootScope.parent && rootScope.parent.DJQLN_TIME));
      } catch (_) { return false; }
    }

    async function runSettle() {
      // When Engine 04 (DJQLN_TIME) is active, 04 runs settleTurnSituation inside its single atomic MVU commit
      // so 04 and 09 never race on replaceMvuData.
      if (hasTimeCoordinator()) return;
      try {
        const slot = await readLatest();
        if (!slot || !slot.vars || !slot.vars.stat_data) return;
        const res = settleTurnSituation(slot.vars.stat_data);
        if (res && res.shifted) {
          await slot.save();
        }
      } catch (e) {}
    }

    let sitTimer = null;
    let mvuBound = false;
    function tryBindMvu() {
      const mvu = resolveMvu();
      const evEnd = mvu && mvu.events && mvu.events.VARIABLE_UPDATE_ENDED;
      if (!mvuBound && evEnd) {
        mvuBound = true;
        subEvent(evEnd, async () => {
          if (sitTimer) { clearTimeout(sitTimer); sitTimer = null; }
          if (settling || isExtraAnalysis() || !pendingTurnActive) return;
          pendingTurnActive = false;
          settling = true;
          try {
            await runSettle();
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
      try {
        if (typeof uninject === 'function') await uninject(['djqln_world_situation']);
      } catch (_) {}
    });

    subEvent(evMsgRecv, () => {
      if (sitTimer) { clearTimeout(sitTimer); sitTimer = null; }
      runtimeState.pendingGazette = null;
      try {
        if (typeof uninject === 'function') uninject(['djqln_world_situation']);
      } catch (_) {}
      if (!isExtraAnalysis()) pendingTurnActive = true;
      if (hasTimeCoordinator()) return;
      if (tryBindMvu()) return;
      pendingTurnActive = false;
      return runSettle();
    });

    subEvent(evChatChanged, async () => {
      if (sitTimer) { clearTimeout(sitTimer); sitTimer = null; }
      pendingTurnActive = false;
      settling = false;
      runtimeState.pendingGazette = null;
      try {
        if (typeof uninject === 'function') await uninject(['djqln_world_situation']);
      } catch (_) {}
    });

    const cleanup = () => {
      if (sitTimer) { clearTimeout(sitTimer); sitTimer = null; }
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
    VERSION: '0.8.0',
    evaluateSituation,
    getProvincePriceFactor,
    getPublicDigest,
    settleTurnSituation,
    buildPreTurnSituationFact,
    resetRuntimeState,
    bindTavernHelper,
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  try {
    rootScope.DJQLN_WORLD_SITUATION = API;
    if (rootScope.parent && rootScope.parent !== rootScope) rootScope.parent.DJQLN_WORLD_SITUATION = API;
  } catch (e) {}

  bindTavernHelper();
})(typeof globalThis !== 'undefined' ? globalThis : window);
