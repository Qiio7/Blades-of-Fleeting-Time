/**
 * 《刀剑遣流年》Engine 05 · 纯悟机研武与自创武学结算引擎（Pure Wuji & Custom Art Engine）
 * 核心铁律（修为管真气底盘，领悟度管招式悟性，两者各自精进）：
 *  - 纯悟机破招：拙→灵 3 份悟机｜灵→意 8 份悟机｜意→心 15 份悟机｜心→道 30 份悟机。
 *  - 自创武学：馆/山 5 悟机→灵｜脉/朝 12 悟机→灵｜蕴意 20 悟机→意｜心传 36 悟机→心（本界无道传，不开放道级自创）。
 *  - 悟机保底：仅认 AI 显式输出的 <悟机契机> 标签（绝不靠正文关键词盲扫），偶有所得(22%) / 水到渠成(32%) / 生死磨砺(45%) / 玄境观澜(65%)，连续 5 次未成则第 6 次必得 +1 悟机。
 *  - 待报突破：玩家在流年匣落印破招或自创武学后，发送前注入 <engine_pending_proficiency>，AI 演出 <proficiency_panel> 后自动清空。
 */
(function (rootScope) {
  'use strict';

  const WUJI_COST = Object.freeze({ '拙': 3, '灵': 8, '意': 15, '心': 30 });
  const NEXT_PROF = Object.freeze({ '拙': '灵', '灵': '意', '意': '心', '心': '道' });
  const CREATE_ART_TIERS = Object.freeze({
    '馆传': { cost: 5, initProf: '灵', qiCost: 4 },
    '山传': { cost: 5, initProf: '灵', qiCost: 5 },
    '脉传': { cost: 12, initProf: '灵', qiCost: 7 },
    '朝传': { cost: 12, initProf: '灵', qiCost: 7 },
    '蕴意': { cost: 20, initProf: '意', qiCost: 10 },
    '心传': { cost: 36, initProf: '心', qiCost: 14 },
  });
  const OPP_CHANCE = Object.freeze({
    '偶有所得': 0.22,
    '水到渠成': 0.32,
    '生死磨砺': 0.45,
    '玄境观澜': 0.65,
  });
  const PITY_LIMIT = 5;

  function resolveTavernEvent(key, fallbackLower) {
    try {
      const te = (typeof tavern_events !== 'undefined' && tavern_events)
        || rootScope.tavern_events
        || (rootScope.parent && rootScope.parent.tavern_events);
      if (te && te[key]) return te[key];
    } catch (e) {}
    return fallbackLower;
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

  function listAllArts(statData) {
    const out = [];
    const wx = statData && statData.主角 && statData.主角.武学;
    if (!wx || typeof wx !== 'object') return out;
    const buckets = ['招式', '运劲与玄经', '身法', '秘艺'];
    const hasBucket = buckets.some(k => wx[k] && typeof wx[k] === 'object');
    if (hasBucket) {
      for (const cat of buckets) {
        const grp = wx[cat];
        if (!grp || typeof grp !== 'object') continue;
        for (const [name, obj] of Object.entries(grp)) {
          if (name === '$meta' || !obj || typeof obj !== 'object') continue;
          out.push({ cat, name, obj });
        }
      }
    } else {
      for (const [name, obj] of Object.entries(wx)) {
        if (name === '$meta' || !obj || typeof obj !== 'object') continue;
        out.push({ cat: '招式', name, obj });
      }
    }
    return out;
  }

  function getProf(obj) {
    return obj.领悟度 || '拙';
  }

  function setProf(obj, val) {
    obj.领悟度 = val;
  }

  /**
   * 结算一次真实悟机契机（含 5 次连续未中保底机制）。
   */
  function evaluateWujiOpportunity(statData, { kind = '偶有所得', reason = '', rng = defaultRng } = {}) {
    if (!statData || !statData.主角) return { granted: false, wujiTotal: 0, pity: 0 };
    statData.主角.悟机 = statData.主角.悟机 || { 当前: 0, 保底计数: 0 };
    const w = statData.主角.悟机;
    const chance = OPP_CHANCE[kind] || 0.22;
    const pity = Math.max(0, Number(w.保底计数) || 0);
    const guaranteed = pity >= PITY_LIMIT;
    const roll = Number(rng());
    const hit = guaranteed || (roll < chance);

    if (hit) {
      w.当前 = (Number(w.当前) || 0) + 1;
      w.保底计数 = 0;
      return { granted: true, guaranteed, kind, reason, wujiTotal: w.当前, pity: 0 };
    }
    w.保底计数 = Math.min(PITY_LIMIT, pity + 1);
    return { granted: false, guaranteed: false, kind, reason, wujiTotal: Number(w.当前) || 0, pity: w.保底计数 };
  }

  /**
   * 纯悟机落印破关（凭 3/8/15/30 份悟机随时破招）。
   */
  function attemptBreakthrough(statData, cat, artName) {
    const found = listAllArts(statData).find(a => a.cat === cat && a.name === artName);
    if (!found) return { ok: false, reason: '未找到该门武学' };
    const curProf = getProf(found.obj);
    const nextProf = NEXT_PROF[curProf];
    if (!nextProf) return { ok: false, reason: '此招已臻「道」境，无须再破' };

    statData.主角.悟机 = statData.主角.悟机 || { 当前: 0, 保底计数: 0 };
    const cost = WUJI_COST[curProf];
    const have = Math.max(0, Number(statData.主角.悟机.当前) || 0);
    if (have < cost) return { ok: false, reason: `破入「${nextProf}」需 ${cost} 份悟机，当前仅余 ${have} 份` };

    statData.主角.悟机.当前 = have - cost;
    setProf(found.obj, nextProf);

    const cleanPending = Array.isArray(statData.主角.待报突破)
      ? statData.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$')
      : [];
    const rec = `〈${artName}〉${curProf} → ${nextProf}（消耗 ${cost} 份悟机）`;
    cleanPending.push(rec);
    statData.主角.待报突破 = cleanPending;

    return { ok: true, artName, oldProf: curProf, newProf: nextProf, spentWuji: cost, remainWuji: statData.主角.悟机.当前, record: rec };
  }

  /**
   * 玩家自创武功：按传承阶位扣悟机，创成后玩家本人即天然具备对应领悟度（馆/山/脉/朝→灵，蕴意→意，心传→心）。
   */
  function createCustomArt(statData, { name, cat = '招式', style = '剑', lineage = '脉传', essence = '自创独门路数' } = {}) {
    if (!statData || !statData.主角) return { ok: false, reason: '存档未就绪' };
    const cleanName = String(name || '').trim().replace(/[<>《》〈〉]/g, '');
    if (!cleanName || cleanName.length < 2 || cleanName.length > 14) {
      return { ok: false, reason: '招式名须为 2 至 14 字纯中文或雅名' };
    }
    const tier = CREATE_ART_TIERS[lineage];
    if (!tier) return { ok: false, reason: `不支持自创「${lineage}」（本界开放馆传/山传/脉传/朝传/蕴意/心传）` };

    const validCat = ['招式', '身法', '秘艺'].includes(cat) ? cat : '招式';
    statData.主角.武学 = statData.主角.武学 || { 运劲与玄经: {}, 招式: {}, 身法: {}, 秘艺: {} };
    statData.主角.武学[validCat] = statData.主角.武学[validCat] || {};
    if (statData.主角.武学[validCat][cleanName]) {
      return { ok: false, reason: `已习得同名武学〈${cleanName}〉` };
    }

    statData.主角.悟机 = statData.主角.悟机 || { 当前: 0, 保底计数: 0 };
    const have = Math.max(0, Number(statData.主角.悟机.当前) || 0);
    if (have < tier.cost) {
      return { ok: false, reason: `自创「${lineage}」武学需 ${tier.cost} 份悟机，当前仅余 ${have} 份` };
    }

    statData.主角.悟机.当前 = have - tier.cost;
    const cleanEssence = String(essence || '自创独门路数').trim().slice(0, 60);

    if (validCat === '身法') {
      const spec = ['贴身', '脱身', '长途'].includes(style) ? style : '脱身';
      statData.主角.武学.身法[cleanName] = {
        传承: lineage, 领悟度: tier.initProf, 耗气: tier.qiCost, 专长: spec,
      };
    } else if (validCat === '秘艺') {
      const mKind = ['点穴', '暗器', '毒蛊', '音律', '易容'].includes(style) ? style : '暗器';
      statData.主角.武学.秘艺[cleanName] = {
        类别: mKind, 传承: lineage, 领悟度: tier.initProf, 耗气: tier.qiCost, 消耗物: '',
      };
    } else {
      const wStyle = ['拳脚', '刀', '剑', '枪棍', '奇门'].includes(style) ? style : '剑';
      statData.主角.武学.招式[cleanName] = {
        流派: wStyle, 传承: lineage, 领悟度: tier.initProf, 耗气: tier.qiCost, 路数: cleanEssence, 配套同源: true,
      };
    }

    const pending = Array.isArray(statData.主角.待报突破)
      ? statData.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$')
      : [];
    const rec = `【自创武学】〈${cleanName}〉（${lineage}·${validCat}｜初成即入「${tier.initProf}」｜消耗 ${tier.cost} 份悟机｜路数：${cleanEssence}）`;
    pending.push(rec);
    statData.主角.待报突破 = pending;

    return {
      ok: true,
      artName: cleanName,
      cat: validCat,
      lineage,
      initProf: tier.initProf,
      spentWuji: tier.cost,
      remainWuji: statData.主角.悟机.当前,
      record: rec,
    };
  }

  /**
   * 检测 AI 本轮回复：仅处理显式 <悟机契机> 结算与已演出 <proficiency_panel> 的待报清理（绝不靠正文关键词盲增进度）。
   */
  function settleTurnCultivation(statData, aiText, opts = {}) {
    if (!statData || !statData.主角) return null;
    const text = String(aiText || '');

    let cleared = 0;
    const panelMatches = [...text.matchAll(/<proficiency_panel>([\s\S]*?)<\/proficiency_panel>/gi)];
    if (panelMatches.length && Array.isArray(statData.主角.待报突破) && statData.主角.待报突破.length) {
      // ONLY inspect text inside <proficiency_panel>...</proficiency_panel> so mentioning an un-performed art in prose NEVER accidentally clears its pending breakthrough!
      const panelText = panelMatches.map(m => m[1]).join('\n');
      const before = statData.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$');
      const remaining = before.filter(rec => {
        const m = rec.match(/〈([^〉]+)〉/);
        return !(m && panelText.includes(m[1]));
      });
      cleared = before.length - remaining.length;
      statData.主角.待报突破 = remaining;
    }

    let wujiRes = null;
    const om = text.match(/<悟机契机>\s*(偶有所得|水到渠成|生死磨砺|玄境观澜)(?:\s*[｜|:：]([^<]+))?\s*<\/悟机契机>/);
    if (om) {
      wujiRes = evaluateWujiOpportunity(statData, {
        kind: om[1],
        reason: (om[2] || '').trim(),
        rng: opts && typeof opts.rng === 'function' ? opts.rng : defaultRng,
      });
    }

    return { wujiRes, cleared };
  }

  function buildPendingPromptBlock(statData) {
    const pending = Array.isArray(statData && statData.主角 && statData.主角.待报突破)
      ? statData.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$')
      : [];
    if (!pending.length) return '';
    return `<engine_pending_proficiency>\n【待报招式破关】以下招式已由玩家落印破关或自创，请于本轮正文中自然演出其顿悟经过并输出对应 <proficiency_panel> 破招笺，演完后清空 /主角/待报突破：\n- ${pending.join('\n- ')}\n</engine_pending_proficiency>`;
  }

  function bindTavernHelper() {
    const on = typeof eventOn === 'function' ? eventOn : (rootScope.eventOn || (rootScope.parent && rootScope.parent.eventOn));
    const off = typeof eventRemoveListener === 'function' ? eventRemoveListener : (rootScope.eventRemoveListener || (rootScope.parent && rootScope.parent.eventRemoveListener));
    const inject = typeof injectPrompts === 'function' ? injectPrompts : (rootScope.injectPrompts || (rootScope.parent && rootScope.parent.injectPrompts));
    const uninject = typeof uninjectPrompts === 'function' ? uninjectPrompts : (rootScope.uninjectPrompts || (rootScope.parent && rootScope.parent.uninjectPrompts));
    const gv = typeof getVariables === 'function' ? getVariables : (rootScope.getVariables || (rootScope.parent && rootScope.parent.getVariables));
    if (typeof on !== 'function' || typeof gv !== 'function') return;

    const disposers = [];
    const subEvent = (evName, fn) => {
      if (!evName) return;
      on(evName, fn);
      if (typeof off === 'function') disposers.push(() => { try { off(evName, fn); } catch (_) {} });
    };

    const readLatestVars = async () => {
      const mvu = (typeof Mvu !== 'undefined' && Mvu) || rootScope.Mvu || (rootScope.parent && rootScope.parent.Mvu);
      if (mvu && typeof mvu.getMvuData === 'function') {
        try {
          const d = await mvu.getMvuData({ type: 'message', message_id: 'latest' });
          if (d && d.stat_data) return d;
        } catch (_) {}
      }
      for (const opt of [{ type: 'message', message_id: 'latest' }, { type: 'chat' }]) {
        try {
          const v = await gv(opt);
          if (v && v.stat_data) return v;
        } catch (_) {}
      }
      return null;
    };

    const evBeforeGen = resolveTavernEvent('GENERATION_AFTER_COMMANDS', 'generation_after_commands');
    subEvent(evBeforeGen, async () => {
      try {
        if (typeof uninject === 'function') await uninject(['djqln_pending_prof']);
        const vars = await readLatestVars();
        if (!vars || !vars.stat_data) return;
        const block = buildPendingPromptBlock(vars.stat_data);
        if (block && typeof inject === 'function') {
          await inject([{ id: 'djqln_pending_prof', position: 'in_chat', depth: 1, role: 'system', content: block }]);
        }
      } catch (e) {}
    });

    const cleanup = () => {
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
    WUJI_COST,
    NEXT_PROF,
    CREATE_ART_TIERS,
    PITY_LIMIT,
    evaluateWujiOpportunity,
    attemptBreakthrough,
    createCustomArt,
    settleTurnCultivation,
    buildPendingPromptBlock,
    bindTavernHelper,
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  try {
    rootScope.DJQLN_CULTIVATION = API;
    if (rootScope.parent && rootScope.parent !== rootScope) rootScope.parent.DJQLN_CULTIVATION = API;
  } catch (e) {}

  bindTavernHelper();
})(typeof globalThis !== 'undefined' ? globalThis : window);
