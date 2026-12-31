/**
 * 《刀剑遣流年》Engine 06 · 十三境真随机骰池与战力实算快照引擎（Combat Dice & Power Snapshot v3.1）
 * 浏览器 TavernHelper & Node.js 双兼容（零 fs 依赖，直接读取 Engine 03 大景静态真理库）。
 * 职责：
 *  1. 1:1 同步《规则_战力与交锋》v3.1 非线性十三境境基、三层功法（招式 < 运劲 < 玄经）、
 *     悟境乘区、兵刃护具、山海伴兽与百分比伤势/岔脉/气竭/跨阶压制。
 *  2. 仅在用户输入明确真实交锋动作时注入纯本地计算的 <engine_combat_dice>（零额外 API）：
 *     提供真随机 d20 骰池 + 主角有效战力拆解 + 在场存活人物有效战力与相对 Δ% 快照；
 *     绝不代替 AI 指定参战对手、胜负或强制扣血。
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

  const FALLBACK_REALM_BASES = [100, 180, 240, 310, 410, 530, 680, 960, 1240, 1920, 2750, 3950, 6800];
  const STAGE_MULT = { '无': 1.0, '初入': 0.94, '稳固': 1.0, '圆满': 1.07 };
  const PROF_BASE = { '拙': 0.0, '灵': 0.10, '意': 0.19, '心': 0.30, '道': 0.43 };
  const PROF_RANK = { '拙': 0, '灵': 1, '意': 2, '心': 3, '道': 4 };

  const LINEAGE_ORDER = { '馆传': 1, '山传': 2, '脉传': 3, '朝传': 3, '蕴意': 4, '心传': 5 };
  const LINEAGE_AMP = { '馆传': 1.0, '山传': 1.04, '脉传': 1.08, '朝传': 1.08, '蕴意': 1.13, '心传': 1.18 };
  const SUB_PROF_BONUS = { '拙': 0.0, '灵': 0.01, '意': 0.025, '心': 0.05, '道': 0.07 };
  const SUB_BONUS_CAP = 0.10;
  const YUNJIN_PCT = { '无': 0, '拙': 0.06, '灵': 0.15, '意': 0.25, '心': 0.38, '道': 0.54 };
  const XUANJING_PCT = { '无': 0, '拙': 0.14, '灵': 0.28, '意': 0.42, '心': 0.58, '道': 0.78 };
  const PAIRED_PCT = 0.04;

  const PROF_BONUS = Object.fromEntries(
    Object.entries(LINEAGE_AMP).map(([lin, amp]) => [
      lin,
      Object.fromEntries(Object.entries(PROF_BASE).map(([p, b]) => [p, Number((b * amp * 100).toFixed(2))])),
    ])
  );
  const WEAPON_BONUS = { '寻常': 0, '精良': 50, '名器': 140, '神兵': 300 };
  const ARMOR_BONUS = { '寻常': 0, '精良': 30, '名器': 90, '神兵': 200 };
  const GEAR_CAP_RATIO = 0.35;
  const BEAST_FLAT = { 4: 180, 5: 240, 6: 320, 7: 460, 8: 600, 9: 920, 10: 1300, 11: 1850 };
  const DICE_STEP_PCT = 0.006; // 单骰 d20 ±5.7%（收束在 ±6% 内）
  const TACTIC_QI_COST = Object.freeze({
    '防守掩护': 12,
    '游斗蓄势': 12,
    '常规交锋': 14,
    '全力强攻': 22,
    '强行突围': 22,
    '动用底牌': 30,
  });
  const QI_COST = { '馆传': 14, '山传': 14, '脉传': 14, '朝传': 14, '蕴意': 14, '心传': 14 };

  function computeTacticQiCost(realm, tactic = '常规交锋', skill = {}) {
    const r = Math.max(0, Number(realm) || 0);
    const tac = TACTIC_QI_COST[tactic] != null ? tactic : '常规交锋';
    const base = TACTIC_QI_COST[tac];
    if (r >= 9 && tac !== '动用底牌') {
      return { cost: 0, base, note: '踏玄门借天地玄气·常规几乎零耗' };
    }
    const prof = String((skill && skill.领悟度) || '拙');
    const isMaster = prof === '心' || prof === '道';
    const isPaired = Boolean(skill && skill.配套同源);
    if (isMaster || isPaired) {
      const reasons = [];
      if (isMaster) reasons.push(`招式入「${prof}」举重若轻`);
      if (isPaired) reasons.push('招经同源');
      return { cost: Math.round(base * 0.5), base, note: `${reasons.join('/')}·耗气减半` };
    }
    return { cost: base, base, note: '' };
  }

  function realmLabel(realm) {
    const r = Math.max(0, Number(realm) || 0);
    const truth = getTruth();
    const spec = truth && typeof truth.getRealmInfo === 'function' ? truth.getRealmInfo(r) : null;
    return (spec && spec.name) || (r === 0 ? '未开脉' : `${r}境`);
  }

  function getRealmBase(realm) {
    const r = Math.max(0, Number(realm) || 0);
    const truth = getTruth();
    const spec = truth && typeof truth.getRealmInfo === 'function' ? truth.getRealmInfo(r) : null;
    if (spec && typeof spec.combat_base === 'number') return spec.combat_base;
    if (r < FALLBACK_REALM_BASES.length) return FALLBACK_REALM_BASES[r];
    return 6800 + (r - 12) * 2500;
  }

  function getTierLayer(realm) {
    const r = Number(realm) || 0;
    if (r >= 12) return 3;
    if (r >= 9) return 2;
    if (r >= 7) return 1;
    return 0;
  }

  function computeSuppression(lowRealm, highRealm) {
    const lowL = getTierLayer(lowRealm);
    const highL = getTierLayer(highRealm);
    if (highL <= lowL) return { mult: 1.0, label: '' };
    if (highL === 3) return { mult: 0.65, label: '大道威压-35%' };
    if (highL === 2) return { mult: 0.80, label: '玄气压制-20%' };
    return { mult: 0.88, label: '离体压制-12%' };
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

  function scoreSkillPct(lin, prof) {
    const base = PROF_BASE[prof] ?? 0;
    const amp = LINEAGE_AMP[lin] || LINEAGE_AMP['馆传'];
    return Number((base * amp).toFixed(4));
  }

  function classifySkillDim(name, obj, bucketHint) {
    if (bucketHint === '身法') return '轻功追逃';
    const txt = `${String(name || '')} ${String((obj && obj.流派) || '')} ${String((obj && obj.类别) || '')}`;
    if (/身法|步法|轻功/.test(txt)) return '轻功追逃';
    if (bucketHint === '秘艺' || /奇门|暗器|毒|蛊|针|镖|香|吹箭/.test(txt)) return '暗器毒蛊';
    return '正面硬撼';
  }

  function sumInjuryPenaltyPct(injuries, traitFx) {
    if (!Array.isArray(injuries)) return 0;
    const raw = injuries.reduce((acc, inj) => {
      if (!inj || typeof inj !== 'object') return acc;
      const isPoison = inj.类别 === '毒蛊' || /毒/.test(String(inj.名称 || ''));
      if (isPoison && traitFx && traitFx.poisonImmune) return acc;
      const sev = inj.严重度 || inj.轻重 || inj.程度 || (isPoison ? '毒蛊' : '轻伤');
      let base = { '轻伤': 0.08, '中伤': 0.18, '重伤': 0.32, '暗疾': 0.12, '毒蛊': 0.15 }[sev]
        ?? (isPoison ? 0.15 : 0.08);
      if (!isPoison && traitFx && traitFx.injuryPenaltyMult < 1) base *= traitFx.injuryPenaltyMult;
      if (inj.已处理) base *= (traitFx && traitFx.treatedInjuryMult < 1 ? 0.5 * traitFx.treatedInjuryMult : 0.5);
      return acc + base;
    }, 0);
    return Math.min(0.55, raw);
  }

  function resolveTraitFx(actor) {
    const out = {
      names: [],
      styleBoosts: [],
      allPowerPct: 0,
      higherFoeBonusPct: 0,
      escapeRollBonus: 0,
      poisonImmune: false,
      qiLowThreshold: 15,
      meridianPenaltyMult: 1,
      injuryPenaltyMult: 1,
      treatedInjuryMult: 1,
      lowHpThreshold: 0,
      lowHpBonusPct: 0,
      beastAssistMult: 1,
      suppressionRelief: 0,
      coldWeatherPenaltyPct: 0,
    };
    const truth = getTruth();
    const list = truth && typeof truth.resolveHeroTraits === 'function' ? truth.resolveHeroTraits(actor) : [];
    for (const t of list) {
      out.names.push(t.displayName || t.name);
      const fx = t.fx || {};
      if (fx.wpnStyle) out.styleBoosts.push({ style: fx.wpnStyle, skillPct: Number(fx.styleSkillPct) || 0, powerPct: Number(fx.stylePowerPct) || 0, name: t.name });
      if (fx.allPowerPct) out.allPowerPct += Number(fx.allPowerPct);
      if (fx.higherFoeBonusPct) out.higherFoeBonusPct += Number(fx.higherFoeBonusPct);
      if (fx.escapeRollBonus) out.escapeRollBonus += Number(fx.escapeRollBonus);
      if (fx.poisonImmune) out.poisonImmune = true;
      if (typeof fx.qiLowThreshold === 'number') out.qiLowThreshold = Math.min(out.qiLowThreshold, fx.qiLowThreshold);
      if (typeof fx.meridianPenaltyMult === 'number') out.meridianPenaltyMult = Math.min(out.meridianPenaltyMult, fx.meridianPenaltyMult);
      if (typeof fx.injuryPenaltyMult === 'number') out.injuryPenaltyMult = Math.min(out.injuryPenaltyMult, fx.injuryPenaltyMult);
      if (typeof fx.treatedInjuryMult === 'number') out.treatedInjuryMult = Math.min(out.treatedInjuryMult, fx.treatedInjuryMult);
      if (fx.lowHpBonusPct) {
        out.lowHpThreshold = Math.max(out.lowHpThreshold, Number(fx.lowHpThreshold) || 45);
        out.lowHpBonusPct += Number(fx.lowHpBonusPct);
      }
      if (fx.beastAssistMult) out.beastAssistMult = Math.max(out.beastAssistMult, Number(fx.beastAssistMult));
      if (fx.suppressionRelief) out.suppressionRelief += Number(fx.suppressionRelief);
      if (fx.coldWeatherPenaltyPct) out.coldWeatherPenaltyPct += Number(fx.coldWeatherPenaltyPct);
    }
    return out;
  }

  function matchWeaponStyle(styleKey, actor, skill) {
    const skStyle = String((skill && (skill.流派 || skill.类别 || '')) || '');
    const wCat = String((actor && actor.手持兵刃 && (actor.手持兵刃.类别 || actor.手持兵刃.名称 || '')) || '');
    const sName = String((skill && (skill.name || skill.名称 || '')) || '');
    if (styleKey === '剑') return /剑/.test(skStyle) || /剑/.test(wCat) || /剑/.test(sName);
    if (styleKey === '刀') return /刀/.test(skStyle) || /刀/.test(wCat) || /刀/.test(sName);
    if (styleKey === '枪棍') return /枪|棍|戟|杖/.test(skStyle) || /枪|棍|戟|杖/.test(wCat) || /枪|棍|戟|杖/.test(sName);
    if (styleKey === '拳脚') return /拳|掌|指|腿|爪|擒/.test(skStyle) || /拳|掌|指|腿|爪/.test(sName) || /空手|拳套/.test(wCat);
    if (styleKey === '奇门') return /奇门|暗器|针|镖|鞭|笛|琴|扇|匕/.test(skStyle + wCat + sName);
    if (styleKey === '毒蛊') return /毒|蛊|药|瘴|瘟|煞/.test(skStyle + wCat + sName);
    return false;
  }

  function getMeridianPenaltyPct(actor, traitFx) {
    const st = String((actor && actor.经脉 && actor.经脉.状态) || '通畅');
    let p = 0;
    if (st.includes('寸断')) p = 0.85;
    else if (st.includes('受损')) p = 0.25;
    else if (st.includes('虚浮') || st.includes('岔脉')) p = 0.12;
    if (p > 0 && p < 0.8 && traitFx && traitFx.meridianPenaltyMult < 1) p *= traitFx.meridianPenaltyMult;
    return p;
  }

  function resolveCoreMethod(actor, realm) {
    if (realm < 7) return { pct: 0, kind: '无', name: '', prof: '拙', profRank: 0 };
    const evalEntry = (name, entry) => {
      if (!entry || typeof entry !== 'object' || entry.类别 === '无') return null;
      const prof = entry.领悟度 || '拙';
      const isXuan = entry.类别 === '玄经';
      const pct = (realm >= 9 && isXuan) ? (XUANJING_PCT[prof] ?? XUANJING_PCT['拙']) : (YUNJIN_PCT[prof] ?? YUNJIN_PCT['拙']);
      return {
        pct,
        kind: (realm >= 9 && isXuan) ? '玄经' : '运劲',
        name: String(name || entry.名称 || ''),
        prof,
        profRank: PROF_RANK[prof] ?? 0,
      };
    };

    let best = null;
    const pick = (c) => { if (c && (!best || c.pct > best.pct)) best = c; };

    const raw = actor && actor.运劲与玄经;
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      if (typeof raw.名称 === 'string' && !Object.keys(raw).some(k => !['名称', '类别', '领悟度', '特质', '$meta'].includes(k))) {
        if (raw.名称.trim() && raw.名称.trim() !== '无') pick(evalEntry(raw.名称, raw));
      } else {
        for (const [k, v] of Object.entries(raw)) {
          if (k === '$meta' || k === '$__META_EXTENSIBLE__$' || !k || k === '无') continue;
          pick(evalEntry(k, v));
        }
      }
    }

    const heroMap = actor && actor.武学 && actor.武学.运劲与玄经;
    if (heroMap && typeof heroMap === 'object') {
      if (actor.境界 && actor.境界.运劲与玄经 && heroMap[actor.境界.运劲与玄经]) {
        pick(evalEntry(actor.境界.运劲与玄经, heroMap[actor.境界.运劲与玄经]));
      }
      for (const [k, v] of Object.entries(heroMap)) {
        if (k === '$meta' || k === '$__META_EXTENSIBLE__$') continue;
        pick(evalEntry(k, v));
      }
    }
    return best || { pct: 0, kind: '无', name: '', prof: '拙', profRank: 0 };
  }

  function resolveSubSkillPct(actor, primaryName, targetDim) {
    const dim = targetDim || '正面硬撼';
    let sum = 0;
    const seen = new Set();
    const scan = (dict, bucketHint) => {
      if (!dict || typeof dict !== 'object' || Array.isArray(dict)) return;
      for (const [k, v] of Object.entries(dict)) {
        if (k === '$meta' || k === '$__META_EXTENSIBLE__$' || !v || typeof v !== 'object') continue;
        if (primaryName && k === primaryName) continue;
        if (seen.has(k)) continue;
        seen.add(k);
        const baseSub = SUB_PROF_BONUS[v.领悟度 || '拙'] || 0;
        if (baseSub <= 0) continue;
        const d = classifySkillDim(k, v, bucketHint);
        sum += d === dim ? baseSub : baseSub * 0.5;
      }
    };
    if (actor && actor.武学) {
      scan(actor.武学.招式, '招式');
      scan(actor.武学.身法, '身法');
      scan(actor.武学.秘艺, '秘艺');
    }
    if (actor && actor.常用招式 && typeof actor.常用招式 === 'object' && typeof actor.常用招式.名称 !== 'string') {
      scan(actor.常用招式, '');
    }
    return Number(Math.min(SUB_BONUS_CAP, sum).toFixed(4));
  }

  function resolveMaxLearnedProfBase(actor) {
    let best = 0;
    const scan = (dict) => {
      if (!dict || typeof dict !== 'object' || Array.isArray(dict)) return;
      for (const [k, v] of Object.entries(dict)) {
        if (k === '$meta' || k === '$__META_EXTENSIBLE__$' || !v || typeof v !== 'object') continue;
        const b = PROF_BASE[v.领悟度 || '拙'] || 0;
        if (b > best) best = b;
      }
    };
    if (actor && actor.武学) {
      scan(actor.武学.招式);
      scan(actor.武学.身法);
      scan(actor.武学.秘艺);
    }
    if (actor && actor.常用招式 && typeof actor.常用招式 === 'object') {
      if (typeof actor.常用招式.名称 === 'string') {
        const b = PROF_BASE[actor.常用招式.领悟度 || '拙'] || 0;
        if (b > best) best = b;
      } else {
        scan(actor.常用招式);
      }
    }
    return best;
  }

  function resolveWeaponBonus(actor) {
    const w = actor && actor.手持兵刃;
    if (!w || typeof w !== 'object') return 0;
    return WEAPON_BONUS[w.品阶] || 0;
  }

  function resolveArmorBonus(actor) {
    const a = actor && actor.护具衣物;
    if (!a || typeof a !== 'object') return 0;
    return ARMOR_BONUS[a.品阶] || 0;
  }

  function resolveBeastAssist(actor) {
    const m = actor && actor.坐骑与伴兽;
    if (!m || typeof m !== 'object' || !m.名称) return { bonus: 0, realmEq: 0, label: '' };
    const kind = String(m.类型 || m.类别 || '');
    const realmEq = Number(m.折合境界 ?? m.折合境 ?? m.战力折合境 ?? 0);
    if (!kind.includes('异兽') && realmEq < 4) return { bonus: 0, realmEq: 0, label: '' };
    const cond = String(m.体况 || '充盈');
    if (cond.includes('重伤') || cond.includes('昏迷') || cond.includes('死亡')) return { bonus: 0, realmEq: 0, label: '' };
    const bond = Number(m.亲近 ?? m.亲近度 ?? 60);
    if (bond < 40) return { bonus: 0, realmEq: 0, label: '' };
    const clampedR = Math.max(4, Math.min(11, Math.floor(realmEq || 4)));
    const base = BEAST_FLAT[clampedR] || 180;
    const bonus = (cond.includes('疲惫') || cond.includes('受伤')) ? Math.round(base * 0.5) : base;
    return { bonus, realmEq: clampedR, label: `${m.名称}+${bonus}` };
  }

  function pickBestHeroSkill(hero, userText) {
    const wx = (hero && hero.武学) || {};
    const pools = [wx.招式, wx.秘艺, wx.身法].filter(p => p && typeof p === 'object');
    let chosen = null;
    let mainFallback = null;
    let bestScore = -1;
    const txt = String(userText || '');

    const mainArt = hero && hero.境界 && hero.境界.主修招式;
    for (const p of pools) {
      for (const [name, obj] of Object.entries(p)) {
        if (name === '$meta' || name === '$__META_EXTENSIBLE__$' || !obj || typeof obj !== 'object') continue;
        if (txt && txt.includes(name)) return { name, ...obj };
        if (mainArt && name === mainArt) mainFallback = { name, ...obj };
        const sc = scoreSkillPct(obj.传承 || obj.阶位 || '馆传', obj.领悟度 || '拙');
        if (!chosen || sc > bestScore) {
          bestScore = sc;
          chosen = { name, ...obj };
        }
      }
    }
    return mainFallback || chosen || { name: '基础拳脚', 传承: '馆传', 领悟度: '拙' };
  }

  function pickBestNpcSkill(foe, userText) {
    const r = Number((foe && foe.境界 && foe.境界.境) || 1);
    const fallback = {
      name: '本门常用招',
      传承: r >= 9 ? '蕴意' : (r >= 6 ? '脉传' : '山传'),
      领悟度: r >= 10 ? '心' : (r >= 7 ? '意' : '灵'),
    };
    const raw = foe && foe.常用招式;
    if (!raw) return fallback;
    if (typeof raw === 'string') {
      const s = raw.trim();
      return (s && s !== '无') ? { ...fallback, name: s } : fallback;
    }
    if (typeof raw === 'object' && !Array.isArray(raw)) {
      if (typeof raw.名称 === 'string' && !Object.keys(raw).some(k => !['名称', '流派', '传承', '阶位', '领悟度', '耗气', '路数', '$meta'].includes(k))) {
        const nm = raw.名称.trim();
        return (nm && nm !== '无') ? { ...raw, name: nm } : fallback;
      }
      const txt = String(userText || '');
      let chosen = null;
      let bestScore = -1;
      for (const [name, obj] of Object.entries(raw)) {
        if (name === '$meta' || name === '$__META_EXTENSIBLE__$' || !obj || typeof obj !== 'object') continue;
        if (txt && txt.includes(name)) return { name, ...obj };
        const sc = scoreSkillPct(obj.传承 || obj.阶位 || '馆传', obj.领悟度 || '拙');
        if (!chosen || sc > bestScore) {
          bestScore = sc;
          chosen = { name, ...obj };
        }
      }
      if (chosen) return chosen;
    }
    return fallback;
  }

  function computeCombatPower(actor, skill, opts) {
    const dim = (opts && opts.dim) || '正面硬撼';
    const realm = Math.max(0, Number((actor && actor.境界 && actor.境界.境) ?? (actor && actor.surfaceRealm) ?? 1));
    const stage = realm >= 1 ? ((actor && actor.境界 && actor.境界.阶段) || '初入') : '无';
    const base = getRealmBase(realm);
    const stageMult = realm >= 1 ? (STAGE_MULT[stage] || 1.0) : 1.0;
    const realmPower = Math.round(base * stageMult);

    const traitFx = resolveTraitFx(actor);
    const traitNotes = [];
    const core = resolveCoreMethod(actor, realm);
    const lin = (skill && (skill.传承 || skill.阶位)) || '馆传';
    const prof = (skill && skill.领悟度) || '拙';
    const qiLow = Boolean(actor && actor.真气 && typeof actor.真气.当前 === 'number' && actor.真气.当前 < traitFx.qiLowThreshold);
    let mainSkillPct = scoreSkillPct(lin, prof);
    if (qiLow && (LINEAGE_ORDER[lin] || 1) >= 3) mainSkillPct = 0;

    let traitPowerMult = 1.0 + (traitFx.allPowerPct || 0);
    if (traitFx.allPowerPct > 0) traitNotes.push(`先天风骨+${Math.round(traitFx.allPowerPct * 100)}%`);
    for (const sb of traitFx.styleBoosts) {
      if (matchWeaponStyle(sb.style, actor, skill)) {
        if (sb.skillPct > 0 && mainSkillPct > 0) mainSkillPct = Number((mainSkillPct * (1 + sb.skillPct)).toFixed(4));
        if (sb.powerPct > 0) traitPowerMult += sb.powerPct;
        traitNotes.push(`${sb.name}`);
      }
    }
    const subSkillPct = resolveSubSkillPct(actor, (skill && (skill.name || skill.名称)) || '', dim);
    const skillMult = Number((1 + mainSkillPct + subSkillPct).toFixed(4));

    const pairedPct = (realm >= 7 && skill && skill.配套同源) ? PAIRED_PCT : 0;
    const coreMult = Number((1 + core.pct + pairedPct).toFixed(4));

    const martialBody = Math.round(realmPower * skillMult * coreMult);

    const wpnMod = resolveWeaponBonus(actor);
    const armMod = resolveArmorBonus(actor);
    const rawGearMod = wpnMod + armMod;
    const gearCap = Math.round(martialBody * GEAR_CAP_RATIO);
    const actualGearMod = Math.min(rawGearMod, gearCap);
    const gearCapped = rawGearMod > gearCap;

    const rawPower = martialBody + actualGearMod;

    const injPct = sumInjuryPenaltyPct(actor && actor.伤势, traitFx);
    const merPct = getMeridianPenaltyPct(actor, traitFx);
    const qiPct = qiLow ? 0.28 : 0;
    let extraPenPct = 0;
    if (traitFx.coldWeatherPenaltyPct > 0 && qiLow) {
      extraPenPct += traitFx.coldWeatherPenaltyPct;
      traitNotes.push('寒脉旧疾-5%');
    }
    if (traitFx.lowHpBonusPct > 0 && actor && actor.气血 && typeof actor.气血.当前 === 'number' && actor.气血.当前 < traitFx.lowHpThreshold) {
      traitPowerMult += traitFx.lowHpBonusPct;
      traitNotes.push(`绝境反扑+${Math.round(traitFx.lowHpBonusPct * 100)}%`);
    }
    const totalPenPct = Math.min(0.75, injPct + merPct + qiPct + extraPenPct);
    const selfTotal = Math.max(1, Math.round(rawPower * traitPowerMult * (1 - totalPenPct)));

    // 伴兽独立后置加算：不受主人伤势/岔脉/气竭折减，仅受自身体况与山海灵犀特质影响
    const beast = resolveBeastAssist(actor);
    const beastBonus = beast.bonus > 0 && traitFx.beastAssistMult > 1
      ? Math.round(beast.bonus * traitFx.beastAssistMult)
      : beast.bonus;
    const beastLabel = beast.bonus > 0 ? `${actor.坐骑与伴兽.名称}+${beastBonus}` : '';
    if (beast.bonus > 0 && traitFx.beastAssistMult > 1) traitNotes.push('山海灵犀');

    const total = selfTotal + beastBonus;

    return {
      realm,
      realmName: realmLabel(realm),
      stage,
      prof,
      lineage: lin,
      paired: Boolean(skill && skill.配套同源),
      realmPower,
      coreKind: core.kind,
      coreName: core.name,
      corePct: core.pct,
      coreBonus: Math.round(core.pct * 100),
      mainSkillPct,
      subSkillPct,
      skillMult,
      coreMult,
      martialBody,
      wpnMod,
      armMod,
      rawGearMod,
      actualGearMod,
      gearCapped,
      beastBonus,
      beastRealmEq: beast.realmEq,
      beastLabel,
      rawPower,
      penaltyPct: Number(totalPenPct.toFixed(2)),
      penalties: Math.round(totalPenPct * 100),
      traitFx,
      traitPowerMult,
      traitNotes,
      selfTotal,
      total,
    };
  }

  function applyPairSuppression(pow, foeRealm, suppRelief, extraMult, xuanHalved) {
    const supp = computeSuppression(pow.realm, foeRealm);
    let sMult = supp.mult;
    if (xuanHalved && supp.label.includes('玄气压制')) sMult = 0.90;
    if (sMult < 1 && suppRelief > 0) sMult = Math.min(0.95, sMult + suppRelief);
    const selfEff = Math.max(1, Math.round(pow.selfTotal * sMult * (extraMult || 1)));
    let beastEff = 0;
    if (pow.beastBonus > 0) {
      const bSupp = pow.beastRealmEq > 0 ? computeSuppression(pow.beastRealmEq, foeRealm) : { mult: 1.0, label: '' };
      let bMult = bSupp.mult;
      if (xuanHalved && bSupp.label.includes('玄气压制')) bMult = 0.90;
      beastEff = Math.round(pow.beastBonus * bMult);
    }
    return { total: selfEff + beastEff, selfEff, beastEff, supp };
  }

  function resolveExchange(hero, foe, { userText = '', action = '交锋', d20Fn = defaultD20, isAmbush = false } = {}) {
    const heroSkill = pickBestHeroSkill(hero, userText);
    const foeSkill = pickBestNpcSkill(foe, userText);

    const a = computeCombatPower(hero, heroSkill);
    const b = computeCombatPower(foe, foeSkill);
    const diff = a.realm - b.realm; // >0 己方高

    let wall = '无';
    let wallNote = '无';
    if (diff <= -3 || (b.realm >= 12 && a.realm < 12)) {
      wall = isAmbush && diff > -3 ? '破壁奇袭' : '差三境天堑';
      wallNote = (b.realm >= 12 && a.realm < 12 && diff > -3) ? '天楼大道壁垒' : wall;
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

    const higherFoeMultA = (diff === -1 || diff === -2) && a.traitFx && a.traitFx.higherFoeBonusPct > 0
      ? (1 + a.traitFx.higherFoeBonusPct)
      : 1.0;
    const suppResA = applyPairSuppression(a, b.realm, (a.traitFx && a.traitFx.suppressionRelief) || 0, higherFoeMultA, false);
    const suppResB = applyPairSuppression(b, a.realm, 0, 1.0, false);
    const effA = suppResA.total;
    const effB = suppResB.total;

    const rollA = d20Fn();
    const rollB = 10;
    const liveA = effA * (1 + (rollA - 10.5) * DICE_STEP_PCT + (isAmbush ? 0.10 : 0));
    const liveB = effB;
    const deltaPct = Number((((liveA - liveB) / Math.max(1, liveB)) * 100).toFixed(1));
    const margin = Math.round(liveA - liveB);

    const qiSpent = computeTacticQiCost(a.realm, '常规交锋', { 领悟度: a.prof, 配套同源: a.paired }).cost;
    let outcome = '势均力敌，互有攻守';
    let resultEnum = '命中';
    let heroDmg = 0;
    let foeDmg = 0;

    if ((diff <= -3 || (b.realm >= 12 && a.realm < 12)) && wall === '差三境天堑') {
      const escBonus = (a.traitFx && a.traitFx.escapeRollBonus) || 0;
      const geniusEscape = ['意', '心', '道'].includes(a.prof) && (rollA + escBonus) >= 14;
      if (action === '脱身' || geniusEscape) {
        outcome = geniusEscape
          ? `【天堑险象·招意寻隙】境差悬殊本无胜算，但凭「${a.prof}」境招意洞悉一丝空档，拼着真气激荡狼狈脱身`
          : '【天堑脱身】借地形与全力步法勉强挣出战圈，气血翻涌受震';
        resultEnum = '脱身成功';
        heroDmg = 18;
      } else {
        outcome = '【绝对天堑·正面绝险】战力与境界相隔天堑，正面一合即被雄浑劲气震退重创，切忌死斗';
        resultEnum = '绝杀被封';
        heroDmg = 38;
        foeDmg = ['意', '心', '道'].includes(a.prof) ? 4 : 0;
      }
    } else if (diff >= 3 || deltaPct >= 55) {
      outcome = '【降维碾压】己方战力大幅压制，敌手难挡数合即溃';
      resultEnum = '重创';
      foeDmg = 44;
      heroDmg = 0;
    } else if (deltaPct >= 36) {
      outcome = '【大占上风·重创敌手】功法与劲势全面压制对方破绽，一招建功';
      resultEnum = '重创';
      foeDmg = 32;
      heroDmg = 3;
    } else if (deltaPct >= 19) {
      outcome = '【稳占上风·步步紧逼】内劲招意稳压一头，逼退对手见血';
      resultEnum = '命中';
      foeDmg = 22;
      heroDmg = 5;
    } else if (deltaPct >= 6) {
      outcome = '【略占先手·命中逼退】拆招稳健抢得先机，划伤逼退对手';
      resultEnum = '命中';
      foeDmg = 16;
      heroDmg = 7;
    } else if (deltaPct >= -5) {
      outcome = '【势均力敌·互有消耗】双方见招拆招各不相让，衣袂受损微耗气血';
      resultEnum = '命中';
      foeDmg = 10;
      heroDmg = 10;
    } else if (deltaPct >= -18) {
      outcome = '【略处下风·受创退却】对方气势与力道略胜一筹，格挡震麻虎口负轻伤';
      resultEnum = '受创退却';
      foeDmg = 6;
      heroDmg = 17;
    } else if (deltaPct >= -35) {
      outcome = '【明显劣势·遭创受挫】破绽被对方抓住，挨了一记实招急须稳阵或脱身';
      resultEnum = '失败';
      foeDmg = 4;
      heroDmg = 24;
    } else {
      outcome = '【正面落败·重创危局】劲势悬殊硬接不住，遭重手轰退必须另谋生路';
      resultEnum = '失败';
      foeDmg = 0;
      heroDmg = 34;
    }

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
      foeSkill: `${foeSkill.name || foeSkill.名称 || '常用招式'}（${b.lineage}·${b.prof}）`,
      heroSummary: `${a.realmName}${a.stage !== '无' ? '·' + a.stage : ''}（有效战力 ${effA}）`,
      foeSummary: `${b.realmName}${b.stage !== '无' ? '·' + b.stage : ''}（有效战力 ${effB}）`,
      heroEffective: effA,
      foeEffective: effB,
      realmDiff: diff,
      deltaPct,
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

  // Deprecated: opponent selection is intentionally owned by the LLM based on real story context.
  function detectCombatAndTarget() {
    return null;
  }

  function hasExplicitCombatAction(userText) {
    const text = String(userText || '').replace(/<[^>]*>/g, '').replace(/「[^」]*(?:」|$)|『[^』]*(?:』|$)|“[^”]*(?:”|$)|"[^"\n]*(?:"|$)/g, ' ');
    const clauses = text.split(/[。！；!;\n]/).map(x => x.trim()).filter(Boolean);
    const combatVerb = '(?:拔刀|拔剑|出剑|出刀|出枪|出掌|出拳|挥剑|挥刀|抽刀|递招|出招|刺向|刺去|劈向|劈落|斩向|斩去|拍向|砸向|扫向|挑向|攻向|袭向|杀向|扑向|迎战|交手|交锋|过招|动手|厮杀|搏杀|死斗|对决|比武|登擂|上擂台比武|围攻|围杀|合围|混战|截杀|突围|偷袭|暗算|格挡|招架|反击|出手(?:攻向|招架|截击|偷袭|相搏)|悍然出手|率先出手|持械|冲入.{0,8}(?:战阵|敌阵)|甩出.{0,6}(?:暗器|飞镖|毒针|铁蒺藜)|施展.{0,14}(?:剑|刀|枪|掌|拳|指|爪|步|阵|针|镖|招|式)|切磋(?!(?:一下|一番|下)?(?:琴|棋|书|画|医|药|毒|算|茶|诗|词)))';
    const actionRe = new RegExp(combatVerb, 'g');
    const negPrefixRe = /(?:没|没有|未|并未|绝不|不想|不愿|不去|不敢|不要|别|勿|莫|假如|如果|倘若|设想|回忆|梦见|想象|提起|谈起|只说|只是说|不)[\u4e00-\u9fa5]{0,2}$/;
    const positiveAdvRe = /(?:毫不|不顾|不再|不退|不留|不容|不敢迟疑|不敢怠慢|不管不顾)$/;
    const unreal = /[？?]|打算|准备|计划|想要|想去|想与|明日|明天|改日|待会|等到|^若|届时|约定|回想|曾经|听说|说道|说[：:]|要不要/;
    return clauses.some(clause => {
      if (/[？?]/.test(clause)) return false;
      return clause.split(/[，,]\s*/).some(actionClause => {
        if (unreal.test(actionClause) || /(?:是否|问我|问道|能否|可否|要不要)/.test(actionClause)) return false;
        actionRe.lastIndex = 0;
        let m;
        while ((m = actionRe.exec(actionClause)) !== null) {
          const before = actionClause.slice(Math.max(0, m.index - 8), m.index);
          const isNegated = negPrefixRe.test(before) && !positiveAdvRe.test(before);
          if (!isNegated) return true;
          if (m.index === actionRe.lastIndex) actionRe.lastIndex++;
        }
        return false;
      });
    });
  }

  function classifyDeltaOutcome(deltaPct, heroR, foeR) {
    const diff = heroR - foeR;
    if (diff <= -3 || (foeR >= 12 && diff < 0)) {
      return '绝对天堑（己方弱势；单挑敌损0，强攻反震己损38~55，唯脱身或示弱保命）';
    }
    if (diff >= 3 || (heroR >= 12 && diff > 0)) {
      return '绝对碾压（敌损35~50｜己损0~2）';
    }
    if (diff === -2) {
      return '差2境壁压制（无破壁条件时敌损0、己损28~38宜周旋脱身；若达破壁按含骰Δ%落扣）';
    }
    if (diff === 2) {
      return '高2境壁压制（敌损26~38｜己损0~4；若敌破壁按含骰Δ%计）';
    }
    if (deltaPct >= 55) return '降维碾压（敌损35~50｜己损0~2）';
    if (deltaPct >= 36) return '大占上风（敌损26~36｜己损0~5）';
    if (deltaPct >= 19) return '稳占上风（敌损18~25｜己损3~6）';
    if (deltaPct >= 6) return '略占先手（敌损13~18｜己损5~9）';
    if (deltaPct >= -5) return '势均力敌（各损8~12）';
    if (deltaPct >= -18) return '略处下风（己损14~19｜敌损5~8）';
    if (deltaPct >= -35) return '明显劣势（己损20~26｜敌损3~6）';
    if (deltaPct >= -54) return '正面落败（己损28~38｜敌损0~4）';
    return '绝境碾压（己损38~55｜敌损0~2）';
  }

  function fmtDicePct(val) {
    const pct = (val - 10.5) * DICE_STEP_PCT * 100;
    return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
  }

  const TACTIC_CFG = Object.freeze({
    '常规交锋': { powerPct: 0, qiBase: 14, note: '常规攻防节奏（基准耗气 12~15）' },
    '全力强攻': { powerPct: 0.10, qiBase: 22, note: '抢攻增势+10%（耗气 20~24、露隙受创加重）' },
    '游斗蓄势': { powerPct: -0.04, qiBase: 12, note: '拉扯游斗蓄势（基准耗气 12~14、己方受创降一档）' },
    '防守掩护': { powerPct: -0.06, qiBase: 12, note: '稳守护阵（基准耗气 12~14、己方受创大幅收敛）' },
    '动用底牌': { powerPct: 0.14, qiBase: 30, note: '全力催动绝学/运劲/玄经+14%（大耗气 28~35，慎防气竭）' },
    '强行突围': { powerPct: 0.04, qiBase: 22, note: '切入轻功追逃维度（耗气 20~24，保全撤离为先）' },
  });

  const DAMAGE_MODE_CFG = Object.freeze({
    '实战': { label: '实战（生死自负）', note: '按正常九档扣血实账落扣，可出重伤与生死落定' },
    '切磋': { label: '切磋（点到为止）', note: '点到为止：双方气血底线锁 >=35，严禁出重伤与致死，仅计内劲震荡与真气耗损' },
    '擂台': { label: '擂台（分胜不决死）', note: '比武较艺：气血底线锁 >=15，可出轻中伤、不致死，倒地出界即判胜负' },
    '擒拿': { label: '擒拿（留活口制穴）', note: '制穴封脉、夺刃生擒为主：气血扣减折半、不致死，重在锁拿压制' },
  });

  function detectCombatMode(statData, userText) {
    const cf = (statData && statData.交锋) || {};
    const txt = String(userText || '').replace(/「[^」]*(?:」|$)|『[^』]*(?:』|$)|“[^”]*(?:”|$)/g, ' ');
    let tactic = TACTIC_CFG[cf.战术] ? cf.战术 : '常规交锋';
    if (tactic === '常规交锋' && txt) {
      if (/(?:突围|撤退|逃走|脱身|甩开|抽身撤离|遁走)/.test(txt)) tactic = '强行突围';
      else if (/(?:拼命|倾尽全力|全力一击|动用底牌|催动玄经|拼死一搏)/.test(txt)) tactic = '动用底牌';
      else if (/(?:强攻|猛攻|抢攻|压上去硬拼|倾力抢攻)/.test(txt)) tactic = '全力强攻';
      else if (/(?:游斗|缠斗|试探虚实|暂避锋芒|边打边退|蓄势)/.test(txt)) tactic = '游斗蓄势';
      else if (/(?:防守|死守|护住|挡在身前|掩护|格挡招架)/.test(txt)) tactic = '防守掩护';
    }

    let dmgMode = DAMAGE_MODE_CFG[cf.伤害口径] ? cf.伤害口径 : '实战';
    if (dmgMode === '实战' && txt) {
      if (/(?:切磋|喂招|点到为止|试剑|指点几招|拆几招|过两招)/.test(txt)) dmgMode = '切磋';
      else if (/(?:擂台|比武|大比|论剑台|试剑会)/.test(txt)) dmgMode = '擂台';
      else if (/(?:活捉|生擒|擒拿|留活口|点穴制住|夺下兵刃)/.test(txt)) dmgMode = '擒拿';
    }

    let dim = ['正面硬撼', '轻功追逃', '暗器毒蛊'].includes(cf.维度) ? cf.维度 : '正面硬撼';
    if (tactic === '强行突围') dim = '轻功追逃';
    else if (dim === '正面硬撼' && txt) {
      if (/(?:轻功|身法|追击|追逐|甩脱|逃遁|翻墙越脊|踏雪追)/.test(txt) && !/(?:拔刀|拔剑|挥剑|挥刀|劈向|斩向|硬撼)/.test(txt)) {
        dim = '轻功追逃';
      } else if (/(?:暗器|飞针|毒针|飞镖|袖箭|铁蒺藜|下毒|毒雾|毒蛊|放蛊|迷香|吹箭|暗算|偷袭)/.test(txt)) {
        dim = '暗器毒蛊';
      }
    }
    return { tactic, dmgMode, dim };
  }

  function bestDictPct(dict, pred) {
    if (!dict || typeof dict !== 'object' || Array.isArray(dict)) return { pct: 0, name: '' };
    let best = 0;
    let bestName = '';
    for (const [k, v] of Object.entries(dict)) {
      if (k === '$meta' || k === '$__META_EXTENSIBLE__$' || !v || typeof v !== 'object') continue;
      if (pred && !pred(k, v)) continue;
      const sc = scoreSkillPct(v.传承 || v.阶位 || '馆传', v.领悟度 || '拙');
      if (sc > best || (!bestName && sc === 0 && pred)) { best = sc; bestName = k; }
    }
    return { pct: best, name: bestName };
  }

  function computeDimensionPower(actor, basePow, dim) {
    if (dim === '正面硬撼') {
      return { selfTotal: basePow.selfTotal, beastBonus: basePow.beastBonus, beastRealmEq: basePow.beastRealmEq, total: basePow.total, note: '' };
    }
    const wx = (actor && actor.武学) || {};
    const npcSkills = (actor && actor.常用招式 && typeof actor.常用招式 === 'object') ? actor.常用招式 : {};
    const fallbackHalfPct = Number((resolveMaxLearnedProfBase(actor) * 0.5).toFixed(4));
    const coreFactor = Number((1 + (basePow.corePct || 0) * 0.65).toFixed(4));

    if (dim === '轻功追逃') {
      const hStep = bestDictPct(wx.身法);
      const nStep = bestDictPct(npcSkills, (k, v) => /身法|步法|轻功/.test(String(v.流派 || '') + k));
      const bestStep = hStep.pct >= nStep.pct && hStep.name ? hStep : (nStep.name ? nStep : { pct: 0, name: '' });
      const mainPct = bestStep.name ? bestStep.pct : fallbackHalfPct;
      const subPct = resolveSubSkillPct(actor, bestStep.name, '轻功追逃');
      const dimBody = Math.round(basePow.realmPower * (1 + mainPct + subPct) * coreFactor);
      const mount = actor && actor.坐骑与伴兽;
      const mountSpeed = (mount && typeof mount === 'object' && mount.名称 && !/重伤|死亡/.test(String(mount.体况 || '')))
        ? Math.round((Number(mount.脚力减免) || 0) * 5 * (String(mount.体况 || '').includes('受伤') ? 0.5 : 1)) : 0;
      const escBonus = (basePow.traitFx && basePow.traitFx.escapeRollBonus) ? basePow.traitFx.escapeRollBonus * 60 : 0;
      const selfTotal = Math.max(1, Math.round((dimBody + mountSpeed + escBonus) * (basePow.traitPowerMult || 1) * (1 - basePow.penaltyPct)));
      return {
        selfTotal,
        beastBonus: 0,
        beastRealmEq: 0,
        total: selfTotal,
        note: bestStep.name ? `身法·${bestStep.name}` : (fallbackHalfPct > 0 ? '通用底蕴半折' : '基础步法'),
      };
    }
    if (dim === '暗器毒蛊') {
      const hMi = bestDictPct(wx.秘艺, (k, v) => /暗器|毒|蛊|点穴|针|镖|香/.test(String(v.类别 || '') + k));
      const hArt = bestDictPct(wx.招式, (k, v) => /奇门|暗器|毒|蛊|针|镖/.test(String(v.流派 || '') + k));
      const nArt = bestDictPct(npcSkills, (k, v) => /奇门|暗器|毒|蛊|针|镖|香/.test(String(v.流派 || '') + k));
      const best = [hMi, hArt, nArt].sort((a, b) => b.pct - a.pct)[0] || { pct: 0, name: '' };
      const mainPct = best.name ? best.pct : fallbackHalfPct;
      const subPct = resolveSubSkillPct(actor, best.name, '暗器毒蛊');
      const dimBody = Math.round(basePow.realmPower * (1 + mainPct + subPct) * coreFactor);
      const gearPart = Math.min(basePow.wpnMod || 0, Math.round(dimBody * GEAR_CAP_RATIO));
      const poisonMod = (basePow.traitFx && basePow.traitFx.poisonImmune) ? 150 : 0;
      const selfTotal = Math.max(1, Math.round((dimBody + gearPart + poisonMod) * (basePow.traitPowerMult || 1) * (1 - basePow.penaltyPct)));
      return {
        selfTotal,
        beastBonus: basePow.beastBonus,
        beastRealmEq: basePow.beastRealmEq,
        total: selfTotal + basePow.beastBonus,
        note: best.name ? `偏门·${best.name}` : (fallbackHalfPct > 0 ? '通用底蕴半折' : '寻常暗袭'),
      };
    }
    return { selfTotal: basePow.selfTotal, beastBonus: basePow.beastBonus, beastRealmEq: basePow.beastRealmEq, total: basePow.total, note: '' };
  }

  function computeEnvContext(statData, hero, mainSkill, userText) {
    const loc = (statData && statData.所在) || {};
    const prov = String(loc.州 || '');
    const spot = String(loc.具体地点 || '');
    const env = String(loc.环境 || '');
    const hay = `${prov} ${spot} ${env} ${String(userText || '')}`;
    const notes = [];
    let heroPct = 0;
    let xuanSuppHalved = false;

    if (prov === '汴京' && /(?:皇城|大内|宫城|慈宁宫|福宁殿|紫微|琼华)/.test(hay)) {
      xuanSuppHalved = true;
      notes.push('汴京皇城国运压玄（玄气压制减半）');
    }
    const skTxt = `${(mainSkill && mainSkill.name) || ''} ${(mainSkill && mainSkill.流派) || ''} ${(hero && hero.手持兵刃 && hero.手持兵刃.类别) || ''}`;
    if (/(?:窄巷|舱室|船舱|耳房|地窖|密室|室内|回廊|栈道)/.test(hay)) {
      if (/(?:短刃|拳脚|掌|指|匕|擒拿)/.test(skTxt)) { heroPct += 0.06; notes.push('窄地利短兵拳脚+6%'); }
      else if (/(?:枪棍|长枪|大刀|陌刀)/.test(skTxt)) { heroPct -= 0.05; notes.push('窄地碍长兵-5%'); }
    }
    if (/(?:风雪|大雪|冰渊|雪原|凌霄峰|寒崖)/.test(hay) && /(?:霜|雪|冰|寒|白帝|冻)/.test(skTxt + String(hero && hero.势力 || ''))) {
      heroPct += 0.06; notes.push('寒雪契合+6%');
    }
    if (/(?:水泽|湖面|船头|画舫|江面|洞庭|太湖)/.test(hay) && /(?:浪|水|潮|江|踏波|掠水|叠浪)/.test(skTxt)) {
      heroPct += 0.06; notes.push('水势契合+6%');
    }
    if (/(?:毒瘴|瘴雾|密林|夜雾|暗夜)/.test(hay) && /(?:毒|蛊|暗器|影|针|五毒|唐门)/.test(skTxt + String(hero && hero.势力 || ''))) {
      heroPct += 0.06; notes.push('暗雾毒瘴利偏门+6%');
    }
    heroPct = Math.max(-0.15, Math.min(0.15, heroPct));
    return { heroPct, xuanSuppHalved, note: notes.join('；') };
  }

  function buildPreTurnCombatFact(statData, userText, d20Fn) {
    if (!statData || typeof statData !== 'object') return '';
    const inCombat = Boolean(statData.交锋 && statData.交锋.是否交锋 === true);
    if (!inCombat && !hasExplicitCombatAction(userText)) return '';
    const roll = typeof d20Fn === 'function' ? d20Fn : defaultD20;
    const d = () => Math.max(1, Math.min(20, Number(roll()) || defaultD20()));
    const r1a = d();
    const r2a = d();
    const r3a = d();

    const { tactic, dmgMode, dim } = detectCombatMode(statData, userText);
    const tacCfg = TACTIC_CFG[tactic] || TACTIC_CFG['常规交锋'];
    const dmgCfg = DAMAGE_MODE_CFG[dmgMode] || DAMAGE_MODE_CFG['实战'];

    const hero = statData.主角 || {};
    const heroName = String(hero.姓名 || '主角');
    const heroR = Number((hero.境界 && hero.境界.境) || 0);
    const heroStage = (hero.境界 && hero.境界.阶段) || (heroR >= 1 ? '初入' : '无');
    const heroSummary = heroStage && heroStage !== '无' ? `${realmLabel(heroR)}（${heroStage}）` : realmLabel(heroR);
    const mainSkill = pickBestHeroSkill(hero, userText);
    const mainLineage = mainSkill.传承 || mainSkill.阶位 || '馆传';
    const mainProf = mainSkill.领悟度 || '拙';
    const heroPow = computeCombatPower(hero, mainSkill, { dim });
    const heroDim = computeDimensionPower(hero, heroPow, dim);
    const envCtx = computeEnvContext(statData, hero, mainSkill, userText);
    const heroSelfTactic = Math.max(1, Math.round(heroDim.selfTotal * (1 + tacCfg.powerPct + envCtx.heroPct)));
    const heroBaseTotal = heroSelfTactic + heroDim.beastBonus;

    const hpCur = Number(hero.气血 && hero.气血.当前 != null ? hero.气血.当前 : 100);
    const hpMax = Number(hero.气血 && hero.气血.上限 != null ? hero.气血.上限 : 100);
    const qiCur = Number(hero.真气 && hero.真气.当前 != null ? hero.真气.当前 : 100);
    const qiMax = Number(hero.真气 && hero.真气.上限 != null ? hero.真气.上限 : 100);
    const meridian = String((hero.经脉 && hero.经脉.状态) || '通畅');
    const injList = Array.isArray(hero.伤势) ? hero.伤势.filter(Boolean) : [];
    const injText = injList.length
      ? injList.map(x => `${x.名称 || '伤势'}(${x.严重度 || '轻伤'}${x.已处理 ? '·已包扎' : ''})`).join('、')
      : '无';

    const coreText = heroPow.coreBonus > 0 ? ` | ${heroPow.coreKind}${heroPow.coreName ? '·' + heroPow.coreName : ''}+${heroPow.coreBonus}%` : '';
    const subText = heroPow.subSkillPct > 0 ? `·旁通+${Math.round(heroPow.subSkillPct * 1000) / 10}%` : '';
    const gearText = heroPow.actualGearMod > 0 ? `·装备+${heroPow.actualGearMod}${heroPow.gearCapped ? '(35%限)' : ''}` : '';
    const beastText = heroPow.beastLabel ? ` | 独立伴兽 ${heroPow.beastLabel}` : '';
    const penText = heroPow.penalties > 0 ? `（折减-${heroPow.penalties}%）` : '';

    const donePlots = (statData.江湖 && statData.江湖.剧情线 && Array.isArray(statData.江湖.剧情线.已完成)) ? statData.江湖.剧情线.已完成 : [];
    const dualPairs = [
      { surface: '小雀', truth: '涂山小雀', revealPlots: ['青灯醉狐录'], surfRealm: { 境: 0, 阶段: '无' } },
      { surface: '沈知白', truth: '戚梦洲', revealPlots: [], surfRealm: { 境: 8, 阶段: '稳固' } },
      { surface: '七时', truth: '绯夜玥', revealPlots: ['金雀错牌'], surfRealm: { 境: 3, 阶段: '稳固' } },
      { surface: '公子阙', truth: '李空厌', revealPlots: ['龙首开面局'], surfRealm: { 境: 6, 阶段: '稳固' } },
      { surface: '长夜欢', truth: '温瓷', revealPlots: [], surfRealm: { 境: 4, 阶段: '稳固' } },
    ];
    const SOLO_HIDDEN_SURFACE = {
      '曹寂': { surfRealm: { 境: 2, 阶段: '稳固' }, label: '曹寂' },
      '陆离': { surfRealm: { 境: 0, 阶段: '无' }, label: '陆离' },
      '涂山小雀': { surfRealm: { 境: 0, 阶段: '无' }, label: '小雀' },
      '戚梦洲': { surfRealm: { 境: 8, 阶段: '稳固' }, label: '沈知白' },
      '绯夜玥': { surfRealm: { 境: 3, 阶段: '稳固' }, label: '七时' },
      '李空厌': { surfRealm: { 境: 6, 阶段: '稳固' }, label: '公子阙' },
      '温瓷': { surfRealm: { 境: 4, 阶段: '稳固' }, label: '长夜欢' },
      '雾岛萤': { surfRealm: { 境: 3, 阶段: '稳固' }, label: '雾岛萤' },
      '阿依古丽': { surfRealm: { 境: 2, 阶段: '稳固' }, label: '阿依古丽' },
      '厉声': { surfRealm: { 境: 3, 阶段: '稳固' }, label: '厉声' },
    };
    const npcs = {};
    for (const [k, v] of Object.entries(statData.人物 || {})) {
      if (k === '$meta' || !v || typeof v !== 'object') continue;
      npcs[k] = v;
    }
    const maskedNoteByName = {};
    for (const pair of dualPairs) {
      if (!Object.prototype.hasOwnProperty.call(npcs, pair.surface) || !Object.prototype.hasOwnProperty.call(npcs, pair.truth)) continue;
      const sObj = npcs[pair.surface];
      const tObj = npcs[pair.truth];
      const sAlive = sObj.生死 !== '已死' && sObj.在场 === true;
      const tAlive = tObj.生死 !== '已死' && tObj.在场 === true;
      if (!sAlive && !tAlive) continue;
      const revealed = Boolean(sObj.身份已揭晓 === true || tObj.身份已揭晓 === true || pair.revealPlots.some(p => donePlots.includes(p)));
      const sR = Number((sObj.境界 && sObj.境界.境) || 0);
      const tR = Number((tObj.境界 && tObj.境界.境) || 0);
      const stronger = tR >= sR ? tObj : sObj;
      const disp = revealed ? pair.truth : pair.surface;
      const keepLife = (sObj.生死 === '重伤垂危' || tObj.生死 === '重伤垂危') ? '重伤垂危' : '存活';
      delete npcs[pair.surface];
      delete npcs[pair.truth];
      npcs[disp] = { ...stronger, 在场: true, 生死: keepLife, 身份已揭晓: revealed };
      if (!revealed) maskedNoteByName[disp] = pair.surfRealm;
    }
    // 同步遮罩单键未揭晓角色与单名藏境高人，避免 <engine_combat_dice> 泄露绝密真名与真实高境
    for (const [name, obj] of Object.entries(npcs)) {
      if (name === '$meta' || !obj || typeof obj !== 'object') continue;
      if (obj.生死 === '已死' || obj.在场 !== true) continue;
      if (obj.身份已揭晓 === true) continue;
      if (maskedNoteByName[name]) continue;
      const rule = SOLO_HIDDEN_SURFACE[name];
      if (rule) {
        const pairMatch = dualPairs.find(p => p.truth === name || p.surface === name);
        if (pairMatch && pairMatch.revealPlots.some(p => donePlots.includes(p))) continue;
        maskedNoteByName[name] = { ...rule.surfRealm, dispName: rule.label };
      } else if (obj.表层姓名 && String(obj.表层姓名).trim() && String(obj.表层姓名).trim() !== name) {
        maskedNoteByName[name] = { dispName: String(obj.表层姓名).trim() };
      }
    }
    const presentNpcSpecs = [];
    for (const [name, obj] of Object.entries(npcs)) {
      if (name === '$meta' || !obj || typeof obj !== 'object') continue;
      if (obj.生死 === '已死' || obj.在场 !== true) continue;
      const mask = maskedNoteByName[name] || null;
      const dispName = (mask && mask.dispName) || name;
      const showSurfRealm = Boolean(mask && mask.境 != null && !inCombat);
      const nr = showSurfRealm ? Number(mask.境) : Number((obj.境界 && obj.境界.境) || 0);
      const ns = showSurfRealm ? (mask.阶段 || '无') : ((obj.境界 && obj.境界.阶段) || (nr >= 1 ? '稳固' : '无'));
      const nLbl = ns && ns !== '无' ? `${realmLabel(nr)}·${ns}` : realmLabel(nr);
      const nSkill = pickBestNpcSkill(obj, userText);
      const effActorForPow = showSurfRealm ? { ...obj, 境界: { 境: nr, 阶段: ns }, 运劲与玄经: {}, 常用招式: {} } : obj;
      const nPow = computeCombatPower(effActorForPow, nSkill, { dim });
      const nDim = computeDimensionPower(effActorForPow, nPow, dim);
      const heroPair = applyPairSuppression(
        { realm: heroR, selfTotal: heroSelfTactic, beastBonus: heroDim.beastBonus, beastRealmEq: heroDim.beastRealmEq },
        nr,
        (heroPow.traitFx && heroPow.traitFx.suppressionRelief) || 0,
        (heroR - nr === -1 || heroR - nr === -2) && heroPow.traitFx && heroPow.traitFx.higherFoeBonusPct > 0 ? (1 + heroPow.traitFx.higherFoeBonusPct) : 1.0,
        envCtx.xuanSuppHalved
      );
      const npcPair = applyPairSuppression(
        { realm: nr, selfTotal: nDim.selfTotal, beastBonus: nDim.beastBonus, beastRealmEq: nDim.beastRealmEq },
        heroR,
        0,
        1.0,
        envCtx.xuanSuppHalved
      );
      const hEff = heroPair.total;
      const nEff = npcPair.total;
      const dPct = Math.round(((hEff - nEff) / Math.max(1, nEff)) * 100);
      // 统一单骰 ①（±6%）计算含骰 Δ%
      const hRolled = Math.max(1, hEff * (1 + (r1a - 10.5) * DICE_STEP_PCT));
      const rolledDelta = Math.round(((hRolled - nEff) / Math.max(1, nEff)) * 100);
      const verdictText = classifyDeltaOutcome(rolledDelta, heroR, nr);
      const suppH = heroPair.supp;
      const suppN = npcPair.supp;
      const suppNote = suppH.label ? `·主角受${suppH.label}${envCtx.xuanSuppHalved && suppH.label.includes('玄气压制') ? '(皇城减半)' : ''}` : (suppN.label ? `·对方受${suppN.label}` : '');
      const dimTag = dim !== '正面硬撼' ? `｜${dim}:${nDim.total}` : '';
      const hiddenHint = showSurfRealm ? '·表层深藏' : '';
      let nHp = '';
      if (obj.气血 != null) {
        if (typeof obj.气血 === 'object') {
          const cur = obj.气血.当前 != null ? obj.气血.当前 : 100;
          const max = obj.气血.上限 != null ? obj.气血.上限 : 100;
          nHp = ` 气血${cur}/${max}`;
        } else {
          nHp = ` 气血${obj.气血}`;
        }
      }
      presentNpcSpecs.push(
        `${dispName}（${nLbl}${hiddenHint}${nHp}｜有效战力${nPow.total}${dimTag}｜主角相对Δ${dPct >= 0 ? '+' : ''}${dPct}%｜含①骰Δ${rolledDelta >= 0 ? '+' : ''}${rolledDelta}%${suppNote} → ${verdictText}）`
      );
    }

    const heroQiEst = computeTacticQiCost(heroR, tactic, mainSkill);
    const lines = [
      '<engine_combat_dice>',
      `type: ${inCombat ? 'active_combat_precalc' : 'pre_turn_dice_pool'}`,
      'scope: actual_combat_or_sparring_only',
      `dimension_and_tactic: 维度=${dim}${heroDim.note ? '(' + heroDim.note + ')' : ''} | 战术=${tactic}（${tacCfg.note}） | 口径=${dmgCfg.label}（${dmgCfg.note}） | 建议本合耗气≈${heroQiEst.cost}${heroQiEst.note ? '（' + heroQiEst.note + '）' : ''}`,
      ...(envCtx.note ? [`env_mod: ${envCtx.note}`] : []),
      'directive: 以下战力、维度、战术口径与含骰Δ%挡位已由后台实算完备；确认真实交手后，直接沿用对应挡位、口径底线与扣血区间演绎招式并落扣（未实际交手则不消耗骰点）。',
      `rolls_d20: ① ${r1a} | ② ${r2a} | ③ ${r3a}（单骰临场浮动 ±6%，① ${fmtDicePct(r1a)}）`,
      `hero_snapshot: ${heroName} | ${heroSummary} | 有效战力 ${heroBaseTotal}${dim !== '正面硬撼' ? `(${dim})` : ''}${penText}（本体${heroPow.martialBody}·招区×${heroPow.skillMult}${subText}·底蕴×${heroPow.coreMult}${gearText}） | 主修 ${mainSkill.name}（${mainLineage}·${mainProf}）${coreText}${beastText} | 气血 ${hpCur}/${hpMax} | 真气 ${qiCur}/${qiMax} | 经脉 ${meridian} | 伤势 ${injText}`,
    ];
    if (presentNpcSpecs.length) {
      lines.push(`present_actors: ${presentNpcSpecs.join('、')}`);
    }
    lines.push('</engine_combat_dice>');
    return lines.join('\n');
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
    const evMsgRecv = resolveTavernEvent('MESSAGE_RECEIVED', 'message_received');
    const evGenStopped = resolveTavernEvent('GENERATION_STOPPED', 'generation_stopped');
    const evChatChanged = resolveTavernEvent('CHAT_CHANGED', 'chat_changed');
    const clearDice = async () => {
      try {
        if (typeof uninject === 'function') await uninject(['djqln_combat_dice', 'djqln_combat_verdict']);
      } catch (_) {}
    };
    subEvent(evChatChanged, clearDice);
    subEvent(evMsgRecv, clearDice);
    subEvent(evGenStopped, clearDice);
    const isExtraAnalysis = () => {
      try {
        const mvu = (typeof Mvu !== 'undefined' && Mvu) || rootScope.Mvu || (rootScope.parent && rootScope.parent.Mvu);
        return Boolean(mvu && typeof mvu.isDuringExtraAnalysis === 'function' && mvu.isDuringExtraAnalysis() === true);
      } catch (_) { return false; }
    };

    subEvent(evBeforeGen, async (type, options, dryRun) => {
      try {
        if (dryRun === true || (options && options.dryRun === true) || isExtraAnalysis()) {
          await clearDice();
          return;
        }
        await clearDice();
        const vars = await readLatestVars();
        if (!vars || !vars.stat_data) return;
        let userText = '';
        if (typeof getMsgs === 'function') {
          const rows = await getMsgs(-1);
          if (Array.isArray(rows) && rows.length) {
            const last = rows[rows.length - 1];
            const lastIsNotUser = Boolean(last && (last.is_system === true || last.is_user === false || (last.role && last.role !== 'user')));
            if (!lastIsNotUser) {
              userText = String(last?.message || last?.mes || '');
            } else {
              // 若最后一条明确不是用户消息（如重摇/续写），重置为空并向前找最近一条用户消息
              userText = '';
              try {
                const recent = await getMsgs('0-{{lastMessageId}}');
                if (Array.isArray(recent)) {
                  for (let i = recent.length - 1; i >= 0; i--) {
                    const r = recent[i];
                    if (r && r.is_system !== true && (r.role === 'user' || r.is_user === true)) {
                      userText = String(r.message || r.mes || '');
                      break;
                    }
                  }
                }
              } catch (_) {}
            }
          }
        }
        const fact = buildPreTurnCombatFact(vars.stat_data, userText);
        if (fact && typeof inject === 'function') {
          await inject([{ id: 'djqln_combat_dice', position: 'in_chat', depth: 1, role: 'system', content: fact }]);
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
    VERSION: '4.0.0',
    STAGE_MULT,
    PROF_BASE,
    LINEAGE_AMP,
    SUB_PROF_BONUS,
    SUB_BONUS_CAP,
    YUNJIN_PCT,
    XUANJING_PCT,
    PAIRED_PCT,
    WEAPON_BONUS,
    ARMOR_BONUS,
    GEAR_CAP_RATIO,
    BEAST_FLAT,
    DICE_STEP_PCT,
    PROF_BONUS,
    TACTIC_CFG,
    TACTIC_QI_COST,
    DAMAGE_MODE_CFG,
    computeTacticQiCost,
    detectCombatMode,
    computeDimensionPower,
    computeEnvContext,
    computeSuppression,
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
