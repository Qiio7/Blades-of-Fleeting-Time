/**
 * 《刀剑遣流年》Engine 06 · 十三境战力裁决自动注入引擎（Combat Auto-Resolver）
 * 浏览器 TavernHelper & Node.js 双兼容（零 fs 依赖，直接读取 Engine 03 大景静态真理库）。
 * 职责：
 *  1. 完整继承十三境底盘、差二境压制、差三境天堑、破壁奇袭豁免、伤势/岔脉/气竭减益，
 *     并体现「修为与招式领悟度解耦」后的天才招意精妙加值（拙/灵/意/心/道）。
 *  2. 在 GENERATION_AFTER_COMMANDS 静默侦测交手/拔剑/对峙意图，自动识别在场对手，
 *     用真随机 d20 预判一回合硬裁决并注入 <engine_combat_verdict>，彻底根治 AI 口胡秒杀与算数降智。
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

  const STAGE_BONUS = { '无': 0, '初入': 0, '稳固': 1, '圆满': 2 };
  const PROF_BONUS = {
    '馆传': { '拙': 0, '灵': 1, '意': 3, '心': 5, '道': 7 },
    '山传': { '拙': 1, '灵': 2, '意': 4, '心': 6, '道': 8 },
    '脉传': { '拙': 2, '灵': 4, '意': 6, '心': 8, '道': 10 },
    '朝传': { '拙': 2, '灵': 4, '意': 6, '心': 8, '道': 10 },
    '蕴意': { '拙': 3, '灵': 5, '意': 8, '心': 10, '道': 12 },
    '心传': { '拙': 4, '灵': 6, '意': 9, '心': 12, '道': 15 },
  };
  const WEAPON_BONUS = { '寻常': 0, '精良': 1, '名器': 3, '神兵': 5 };
  const QI_COST = { '馆传': 3, '山传': 7, '脉传': 13, '朝传': 13, '蕴意': 22, '心传': 32 };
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

  function defaultD20() {
    try {
      const c = (typeof crypto !== 'undefined' ? crypto : (rootScope.crypto || (rootScope.parent && rootScope.parent.crypto)));
      if (c && typeof c.getRandomValues === 'function') {
        const a = new Uint32Array(1);
        c.getRandomValues(a);
        return (a[0] % 20) + 1;
      }
    } catch (e) {}
    return Math.floor(Math.random() * 20) + 1;
  }

  function sumInjuryPenalty(injuries) {
    if (!Array.isArray(injuries)) return 0;
    return injuries.reduce((acc, inj) => {
      if (!inj || typeof inj !== 'object') return acc;
      if (typeof inj.检定减益 === 'number') return acc + Math.abs(inj.检定减益);
      const base = { '轻伤': 1, '中伤': 2, '重伤': 4, '暗疾': 2 }[inj.严重度] || 0;
      return acc + (inj.已处理 ? Math.ceil(base / 2) : base);
    }, 0);
  }

  function pickBestHeroSkill(hero, userText) {
    const wx = (hero && hero.武学) || {};
    const pools = [wx.招式, wx.秘艺, wx.身法].filter(p => p && typeof p === 'object');
    let chosen = null;
    const txt = String(userText || '');

    const mainArt = hero && hero.境界 && hero.境界.主修招式;
    for (const p of pools) {
      for (const [name, obj] of Object.entries(p)) {
        if (name === '$meta' || !obj || typeof obj !== 'object') continue;
        if (txt && txt.includes(name)) return { name, ...obj };
        if (!chosen || (mainArt && name === mainArt)) chosen = { name, ...obj };
      }
    }
    return chosen || { name: '基础拳脚', 传承: '馆传', 领悟度: '拙' };
  }

  function computeCombatPower(actor, skill) {
    const truth = getTruth();
    const realm = Math.max(0, Number((actor.境界 && actor.境界.境) ?? actor.surfaceRealm ?? 1));
    const stage = (actor.境界 && actor.境界.阶段) || '无';
    const rSpec = truth ? truth.getRealmInfo(realm) : { name: `${realm}境`, combat_base: realm * 3 };
    const base = Number(rSpec.combat_base) || 0;
    const stageMod = realm >= 7 ? (STAGE_BONUS[stage] || 0) : 0;

    const lin = (skill && (skill.传承 || skill.阶位)) || '馆传';
    const prof = (skill && skill.领悟度) || '拙';
    const skillMod = (PROF_BONUS[lin] && PROF_BONUS[lin][prof]) ?? 1;

    const wpnGrade = actor.手持兵刃 && typeof actor.手持兵刃 === 'object' ? actor.手持兵刃.品阶 : '寻常';
    const wpnMod = WEAPON_BONUS[wpnGrade] || 0;

    const injPen = sumInjuryPenalty(actor.伤势);
    const chaMai = (actor.经脉 && actor.经脉.状态 === '虚浮岔脉') ? 2 : 0;
    const qiLow = (actor.真气 && typeof actor.真气.当前 === 'number' && actor.真气.当前 < 15) ? 4 : 0;

    const total = base + stageMod + skillMod + wpnMod - injPen - chaMai - qiLow;
    return {
      realm,
      realmName: rSpec.name || `${realm}境`,
      stage,
      prof,
      lineage: lin,
      skillMod,
      total,
      penalties: injPen + chaMai + qiLow,
    };
  }

  function resolveExchange(hero, foe, { userText = '', action = '交锋', d20Fn = defaultD20, isAmbush = false } = {}) {
    const heroSkill = pickBestHeroSkill(hero, userText);
    const foeSkill = (foe && foe.常用招式 && foe.常用招式.名称)
      ? foe.常用招式
      : { name: '本门常用招', 传承: (foe && foe.境界 && foe.境界.境 >= 6) ? '脉传' : '山传', 领悟度: (foe && foe.境界 && foe.境界.境 >= 7) ? '意' : '灵' };

    const a = computeCombatPower(hero, heroSkill);
    const b = computeCombatPower(foe, foeSkill);
    const diff = a.realm - b.realm; // >0 己方高

    let wall = '无';
    let wallNote = '无';
    if (diff <= -3) {
      wall = isAmbush ? '破壁奇袭' : '差三境天堑';
      wallNote = wall;
    } else if (diff === -2) {
      wall = isAmbush ? '破壁奇袭' : '差二境压制';
      wallNote = wall;
    } else if (diff >= 3) {
      wall = '差三境天堑';
      wallNote = '差三境天堑（己方碾压）';
    } else if (diff === 2) {
      wall = '差二境压制';
      wallNote = '差二境压制（己方占优）';
    }

    const rollA = d20Fn();
    const rollB = d20Fn();
    const scoreA = a.total + rollA + (isAmbush ? 4 : 0);
    const scoreB = b.total + rollB + (diff === -2 ? 3 : 0);
    const margin = scoreA - scoreB;

    const qiSpent = QI_COST[a.lineage] || 5;
    let outcome = '平分秋色，互有攻守';
    let resultEnum = '命中';
    let heroDmg = 0;
    let foeDmg = 0;

    if (diff <= -3 && wall === '差三境天堑') {
      // 天才甚高领悟度（意/心/道）可寻得一线生机脱身，但绝不可硬拼击杀
      const geniusEscape = ['意', '心', '道'].includes(a.prof) && rollA >= 14;
      if (action === '脱身' || geniusEscape) {
        outcome = geniusEscape
          ? `【天堑险象·招意寻隙】境差三境以上本无胜算，但凭「${a.prof}」境招意洞悉一丝空档，拼着真气激荡狼狈脱身`
          : '【天堑脱身】借地形与全力步法勉强挣出战圈，气血翻涌受震';
        resultEnum = '脱身成功';
        heroDmg = 18;
      } else {
        outcome = '【差三境天堑·正面绝险】真气境界相差悬殊，正面一合即被雄浑劲气震退重创，切忌死斗';
        resultEnum = '绝杀被封';
        heroDmg = 34;
        foeDmg = ['意', '心', '道'].includes(a.prof) ? 4 : 0;
      }
    } else if (diff >= 3) {
      outcome = '【高境碾压】己方境界高出三境以上，敌手难挡三合即溃';
      resultEnum = '重创';
      foeDmg = 45;
      heroDmg = 0;
    } else if (margin >= 8) {
      outcome = '【大占上风·重创敌手】招意老辣压制对方破绽，一招建功';
      resultEnum = '重创';
      foeDmg = 28;
      heroDmg = 3;
    } else if (margin >= 2) {
      outcome = '【略占先手·命中逼退】拆招稳健抢得先机，划伤逼退对手';
      resultEnum = '命中';
      foeDmg = 16;
      heroDmg = 6;
    } else if (margin >= -2) {
      outcome = '【势均力敌·互有消耗】双方见招拆招各不相让，衣袂受损微耗气血';
      resultEnum = '命中';
      foeDmg = 10;
      heroDmg = 10;
    } else if (margin >= -7) {
      outcome = '【稍落胡尘·受创退却】对方气势与力道略胜一筹，格挡震麻虎口负轻伤';
      resultEnum = '受创退却';
      foeDmg = 5;
      heroDmg = 18;
    } else {
      outcome = '【正面落败·遭创受挫】破绽被对方抓住，挨了一记实招急须稳阵或脱身';
      resultEnum = '失败';
      foeDmg = 2;
      heroDmg = 28;
    }

    // 规则铁律（规则_战力与交锋）：差二境压制下，无破壁奇袭且无高阶招意（意/心/道）时，低境一方常规对招难破护体真气，对方伤害归零
    if (diff === -2 && !isAmbush && !['意', '心', '道'].includes(a.prof)) {
      foeDmg = 0;
      if (resultEnum === '命中' || resultEnum === '重创') resultEnum = '受创退却';
    } else if (diff === 2 && !['意', '心', '道'].includes(b.prof)) {
      heroDmg = 0;
    }

    return {
      heroName: (hero && hero.姓名) || '主角',
      foeName: (foe && foe.姓名) || '对手',
      heroSkill: `${heroSkill.name}（${a.lineage}·${a.prof}）`,
      foeSkill: `${foeSkill.name || '常用招式'}（${b.lineage}·${b.prof}）`,
      heroSummary: `${a.realmName}${a.stage !== '无' ? '·' + a.stage : ''}（战力底盘 ${a.total}）`,
      foeSummary: `${b.realmName}${b.stage !== '无' ? '·' + b.stage : ''}（战力底盘 ${b.total}）`,
      realmDiff: diff,
      wall,
      wallNote,
      resultEnum,
      rollA,
      rollB,
      margin,
      outcome,
      heroDmg,
      foeDmg,
      qiSpent,
    };
  }

  function detectCombatAndTarget(statData, userText) {
    const txt = String(userText || '');
    const inCombat = Boolean(statData && statData.交锋 && statData.交锋.是否交锋);
    const hasIntent = hasPositiveMatch(txt, /(?:出剑|拔剑|拔刀|出刀|出招|劈向|刺向|拍出一掌|动手|迎战|抢攻|偷袭|暗算|切磋|比试|过招|硬撼|拼命|强闯|拦下|截杀)/g);
    if (!inCombat && !hasIntent) return null;

    const npcs = (statData && statData.人物) || {};
    const truth = getTruth();
    const pubChars = (truth && truth.PUBLIC_CHARS) || {};

    // Record dead or off-scene NPCs so they are NEVER resurrected or teleported from PUBLIC_CHARS
    const unavailableNames = new Set();
    for (const [name, obj] of Object.entries(npcs)) {
      if (name === '$meta' || !obj || typeof obj !== 'object') continue;
      if (obj.生死 === '已死' || obj.在场 === false) unavailableNames.add(name);
    }

    // 1. Prefer explicitly named, living, AND in-scene NPC
    let foeName = null;
    let foeObj = null;
    for (const [name, obj] of Object.entries(npcs)) {
      if (name === '$meta' || !obj || typeof obj !== 'object') continue;
      if (obj.生死 === '已死' || obj.在场 === false) continue;
      if (txt.includes(name)) { foeName = name; foeObj = obj; break; }
    }
    // 2. Any in-scene living NPC
    if (!foeObj) {
      for (const [name, obj] of Object.entries(npcs)) {
        if (name === '$meta' || !obj || typeof obj !== 'object') continue;
        if (obj.在场 && obj.生死 !== '已死') { foeName = name; foeObj = obj; break; }
      }
    }
    // 3. Named public character from static truth library (ONLY if not recorded dead/off-scene)
    if (!foeObj) {
      for (const [name, info] of Object.entries(pubChars)) {
        if (unavailableNames.has(name)) continue;
        if (txt.includes(name)) {
          foeName = name;
          foeObj = { 姓名: name, 境界: { 境: info.surfaceRealm, 阶段: '无' }, 伤势: [] };
          break;
        }
      }
    }
    // 4. If user explicitly named a dead or absent recorded NPC and no other living NPC is present, do NOT forge a fight
    if (!foeObj && [...unavailableNames].some(n => txt.includes(n))) {
      return null;
    }
    // 4. Generic unnamed foe fallback (capped strictly at 3生 for unnamed street thugs)
    if (!foeObj && hasIntent) {
      const heroR = Number((statData && statData.主角 && statData.主角.境界 && statData.主角.境界.境) || 1);
      foeName = '眼前敌手';
      foeObj = { 姓名: '眼前敌手', 境界: { 境: Math.min(5, Math.max(1, heroR)), 阶段: '无' }, 伤势: [] };
    }
    if (!foeObj) return null;
    return {
      foe: { 姓名: foeName, ...foeObj },
      action: /(?:逃|撤|退|脱身|闪避)/.test(txt) ? '脱身' : '交锋',
      isAmbush: /(?:偷袭|暗算|背后|出其不意)/.test(txt),
    };
  }

  function buildPreTurnCombatFact(statData, userText, d20Fn) {
    const found = detectCombatAndTarget(statData, userText);
    if (!found) return '';
    const v = resolveExchange(statData.主角 || {}, found.foe, {
      userText,
      action: found.action,
      isAmbush: found.isAmbush,
      d20Fn: d20Fn || defaultD20,
    });
    return [
      '<engine_combat_verdict>',
      `【后台十三境硬裁决（正文须严格照此结果演绎，并按卡规输出 <combat_panel>）】`,
      `- 己方：${v.heroName}｜${v.heroSummary}｜招式：${v.heroSkill}`,
      `- 敌方：${v.foeName}｜${v.foeSummary}｜招式：${v.foeSkill}`,
      `- 境差与境壁：境差 ${v.realmDiff > 0 ? '+' + v.realmDiff : v.realmDiff}｜触发境壁（ZOD 枚举）：${v.wall}${v.wallNote !== v.wall ? '（' + v.wallNote + '）' : ''}｜检定结果（ZOD 枚举）：${v.resultEnum}｜对骰：己 ${v.rollA} vs 敌 ${v.rollB}（差值 ${v.margin > 0 ? '+' + v.margin : v.margin}）`,
      `- 裁决结论：${v.outcome}`,
      `- 建议实耗：己方气血 -${v.heroDmg}、真气 -${v.qiSpent}｜敌方气血 -${v.foeDmg}（请据此落账 <UpdateVariable>）`,
      '</engine_combat_verdict>',
    ].join('\n');
  }

  function bindTavernHelper() {
    const on = typeof eventOn === 'function' ? eventOn : (rootScope.eventOn || (rootScope.parent && rootScope.parent.eventOn));
    const off = typeof eventRemoveListener === 'function' ? eventRemoveListener : (rootScope.eventRemoveListener || (rootScope.parent && rootScope.parent.eventRemoveListener));
    const inject = typeof injectPrompts === 'function' ? injectPrompts : (rootScope.injectPrompts || (rootScope.parent && rootScope.parent.injectPrompts));
    const uninject = typeof uninjectPrompts === 'function' ? uninjectPrompts : (rootScope.uninjectPrompts || (rootScope.parent && rootScope.parent.uninjectPrompts));
    const gv = typeof getVariables === 'function' ? getVariables : (rootScope.getVariables || (rootScope.parent && rootScope.parent.getVariables));
    const getMsgs = typeof getChatMessages === 'function' ? getChatMessages : (rootScope.getChatMessages || (rootScope.parent && rootScope.parent.getChatMessages));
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
        if (typeof uninject === 'function') await uninject(['djqln_combat_verdict']);
        const vars = await readLatestVars();
        if (!vars || !vars.stat_data) return;
        let userText = '';
        if (typeof getMsgs === 'function') {
          const rows = await getMsgs(-1);
          if (Array.isArray(rows) && rows.length) userText = String(rows[rows.length - 1]?.message || '');
        }
        const fact = buildPreTurnCombatFact(vars.stat_data, userText);
        if (fact && typeof inject === 'function') {
          await inject([{ id: 'djqln_combat_verdict', position: 'in_chat', depth: 1, role: 'system', content: fact }]);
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
    PROF_BONUS,
    computeCombatPower,
    resolveExchange,
    detectCombatAndTarget,
    buildPreTurnCombatFact,
    bindTavernHelper,
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  try {
    rootScope.DJQLN_COMBAT_AUTO = API;
    if (rootScope.parent && rootScope.parent !== rootScope) rootScope.parent.DJQLN_COMBAT_AUTO = API;
  } catch (e) {}

  bindTavernHelper();
})(typeof globalThis !== 'undefined' ? globalThis : window);
