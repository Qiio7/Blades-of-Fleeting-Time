/**
 * 《刀剑遣流年》前置战斗裁决引擎原型（十三境断层数值·玄门重制版 v3.1）
 * 统一 100/100 气血与真气/玄气标尺；严格 招式 < 运劲法门 < 《玄经》 三层梯级；
 * 百分比伤势/经脉/气竭削减 + 跨质变阶层压制 + d20 临场波动 + 相对差值 Δ% 分档结算。
 */

const fs = require('fs');
const path = require('path');

const REALMS_PATH = path.join(__dirname, '..', '..', 'data', '境界.json');
const REALM_TABLE = JSON.parse(fs.readFileSync(REALMS_PATH, 'utf8'));

const STAGE_MULT = { 无: 1.0, 初入: 1.0, 稳固: 1.08, 圆满: 1.16 };
const PROF_MULT = { 拙: 0.25, 灵: 0.55, 意: 1.0, 心: 1.45, 道: 2.0 };
const PROF_RANK = { 拙: 0, 灵: 1, 意: 2, 心: 3, 道: 4 };
const INTENT_MULT = { 0: 1.0, 1: 1.0, 2: 1.08, 3: 1.16, 4: 1.25 };

const LINEAGE_ORDER = { 馆传: 1, 山传: 2, 脉传: 3, 朝传: 3, 蕴意: 4, 心传: 5 };
const TACTIC_QI_COST = { 防守掩护: 12, 游斗蓄势: 12, 常规交锋: 14, 全力强攻: 22, 强行突围: 22, 动用底牌: 30 };
const LINEAGE_QI_COST = { 馆传: 14, 山传: 14, 脉传: 14, 朝传: 14, 蕴意: 14, 心传: 14 };
const LINEAGE_BASE = { 馆传: 46, 山传: 49, 脉传: 52, 朝传: 52, 蕴意: 57, 心传: 62 };
const YUNJIN_BASE = 110;
const XUANJING_BASE = 240;

const WEAPON_BONUS = { 寻常: 0, 精良: 12, 名器: 32, 神兵: 68 };
const ARMOR_BONUS = { 寻常: 0, 精良: 8, 名器: 22, 神兵: 48 };

function getRealmSpec(realmNum) {
  const found = REALM_TABLE.realms.find((r) => r.realm === realmNum);
  if (found) return found;
  const last = REALM_TABLE.realms[REALM_TABLE.realms.length - 1];
  const extra = Math.max(1, realmNum - 12);
  return {
    realm: realmNum,
    name: REALM_TABLE.unlisted_above_12?.display_name || '天楼之上',
    combat_base: last.combat_base + extra * (REALM_TABLE.unlisted_above_12?.base_step_per_realm || 500),
    has_barrier_qi: true,
  };
}

function getTierLayer(realmNum) {
  const r = Number(realmNum) || 0;
  if (r >= 12) return 3; // 天楼
  if (r >= 9) return 2;  // 踏玄门
  if (r >= 7) return 1;  // 离体运劲段
  return 0;              // 凡俗与下中段
}

/**
 * 跨质变阶层压制：返回低阶方保留倍率（如 0.88 = -12%，0.80 = -20%，0.65 = -35%）
 */
function computeSuppressionFactor(lowRealm, highRealm, context = {}) {
  const lowLayer = getTierLayer(lowRealm);
  const highLayer = getTierLayer(highRealm);
  if (highLayer <= lowLayer) return { mult: 1.0, label: '无' };
  if (highLayer === 3) return { mult: 0.65, label: '大道威压(-35%)' };
  if (highLayer === 2) {
    if (context.imperialSuppression) return { mult: 0.9, label: '国运压玄减半(-10%)' };
    return { mult: 0.8, label: '天地玄气压制(-20%)' };
  }
  return { mult: 0.88, label: '离体真气压制(-12%)' };
}

function scoreSkill(lineage, prof) {
  const base = LINEAGE_BASE[lineage] || LINEAGE_BASE.馆传;
  const mult = PROF_MULT[prof] ?? PROF_MULT.拙;
  return Math.round(base * mult);
}

function sumInjuryPenaltyPct(injuries = []) {
  if (!Array.isArray(injuries)) return 0;
  const raw = injuries.reduce((acc, inj) => {
    if (!inj || typeof inj !== 'object') return acc;
    const isPoison = inj.类别 === '毒蛊' || /毒/.test(String(inj.名称 || ''));
    const sev = inj.严重度 || inj.轻重 || inj.程度 || (isPoison ? '毒蛊' : '轻伤');
    const base = { 轻伤: 0.08, 中伤: 0.18, 重伤: 0.32, 暗疾: 0.12, 毒蛊: 0.15 }[sev]
      ?? (isPoison ? 0.15 : 0.08);
    return acc + (inj.已处理 ? base * 0.5 : base);
  }, 0);
  return Math.min(0.55, raw);
}

function getMeridianPenaltyPct(actor) {
  const st = String(actor?.经脉?.状态 || '通畅');
  if (st.includes('寸断')) return 0.85;
  if (st.includes('受损')) return 0.25;
  if (st.includes('虚浮') || st.includes('岔脉')) return 0.12;
  return 0;
}

function isHeavyWounded(combatant) {
  if ((combatant.生死 || '存活') === '重伤垂危') return true;
  if (combatant.气血 && combatant.气血.当前 <= 30) return true;
  return (combatant.伤势 || []).some((i) => (i.严重度 === '重伤' || i.轻重 === '重伤') && !i.已处理);
}

function isQiExhausted(combatant) {
  if (!combatant.真气 || typeof combatant.真气.当前 !== 'number') return false;
  return combatant.真气.当前 < 15;
}

function checkExemptions(defender, context = {}, realmGap = 2) {
  const reasons = [];
  if (isHeavyWounded(defender)) reasons.push('目标已负重伤');
  if (isQiExhausted(defender)) reasons.push('目标真气枯竭');
  if (context.highGradeArtifactOrPoison) reasons.push('动用名器神兵或绝杀奇毒击中死穴');
  if ((context.alliesCount || 1) >= 3 && realmGap <= 2) reasons.push('多人结阵合围耗敌');
  return reasons;
}

/**
 * 解析运劲/玄经最佳加值（严格 运劲 110 < 玄经 240；七八生未叩玄时玄经按运劲档折算）
 */
function resolveCoreMethod(actor) {
  const realm = Number(actor?.境界?.境 ?? 1);
  if (realm < 7) return { bonus: 0, kind: '无', name: '', prof: '拙', profRank: 0 };

  const evalEntry = (name, entry) => {
    if (!entry || typeof entry !== 'object' || entry.类别 === '无') return null;
    const prof = entry.领悟度 || '拙';
    const mult = PROF_MULT[prof] ?? PROF_MULT.拙;
    const isXuan = entry.类别 === '玄经';
    const effectiveBase = (realm >= 9 && isXuan) ? XUANJING_BASE : YUNJIN_BASE;
    const kind = (realm >= 9 && isXuan) ? '玄经' : '运劲';
    return {
      bonus: Math.round(effectiveBase * mult),
      kind,
      name: String(name || entry.名称 || ''),
      prof,
      profRank: PROF_RANK[prof] ?? 0,
    };
  };

  let best = null;
  const pickBetter = (cand) => {
    if (!cand) return;
    if (!best || cand.bonus > best.bonus) best = cand;
  };

  const raw = actor.运劲与玄经;
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    if (typeof raw.名称 === 'string' && !Object.keys(raw).some((k) => !['名称', '类别', '领悟度', '特质', '$meta'].includes(k))) {
      if (raw.名称.trim() && raw.名称.trim() !== '无') pickBetter(evalEntry(raw.名称, raw));
    } else {
      for (const [k, v] of Object.entries(raw)) {
        if (k === '$meta' || k === '$__META_EXTENSIBLE__$' || !k || k === '无') continue;
        pickBetter(evalEntry(k, v));
      }
    }
  }

  const heroMap = actor.武学?.运劲与玄经;
  if (heroMap && typeof heroMap === 'object') {
    if (actor.境界?.运劲与玄经 && heroMap[actor.境界.运劲与玄经]) {
      pickBetter(evalEntry(actor.境界.运劲与玄经, heroMap[actor.境界.运劲与玄经]));
    }
    for (const [k, v] of Object.entries(heroMap)) {
      if (k === '$meta' || k === '$__META_EXTENSIBLE__$') continue;
      pickBetter(evalEntry(k, v));
    }
  }

  return best || { bonus: 0, kind: '无', name: '', prof: '拙', profRank: 0 };
}

function resolveSecondarySkillBonus(actor, primaryName = '') {
  const candidates = [];
  const collect = (dict) => {
    if (!dict || typeof dict !== 'object' || Array.isArray(dict)) return;
    for (const [k, v] of Object.entries(dict)) {
      if (k === '$meta' || k === '$__META_EXTENSIBLE__$' || !v || typeof v !== 'object') continue;
      if (primaryName && k === primaryName) continue;
      const lin = v.传承 || v.阶位 || '馆传';
      const prof = v.领悟度 || '拙';
      candidates.push(scoreSkill(lin, prof));
    }
  };
  if (actor?.武学) {
    collect(actor.武学.招式);
    collect(actor.武学.身法);
    collect(actor.武学.秘艺);
  }
  if (actor?.常用招式 && typeof actor.常用招式 === 'object' && typeof actor.常用招式.名称 !== 'string') {
    collect(actor.常用招式);
  }
  if (!candidates.length) return 0;
  candidates.sort((a, b) => b - a);
  return Math.round(candidates[0] * 0.35);
}

function resolveWeaponBonus(actor) {
  const w = actor?.手持兵刃;
  if (!w || typeof w !== 'object') return 0;
  return WEAPON_BONUS[w.品阶] || 0;
}

function resolveArmorBonus(actor) {
  const a = actor?.护具衣物;
  if (!a || typeof a !== 'object') return 0;
  return ARMOR_BONUS[a.品阶] || 0;
}

function resolveBeastAssist(actor) {
  const m = actor?.坐骑与伴兽;
  if (!m || typeof m !== 'object' || !m.名称) return 0;
  const kind = String(m.类型 || m.类别 || '');
  const realmEq = Number(m.折合境 ?? m.战力折合境 ?? 0);
  if (!kind.includes('异兽') && realmEq < 4) return 0;
  const cond = String(m.体况 || '充盈');
  if (cond.includes('重伤') || cond.includes('昏迷') || cond.includes('死亡')) return 0;
  const bond = Number(m.亲近 ?? m.亲近度 ?? 60);
  if (bond < 40) return 0;

  let base = 35;
  if (realmEq >= 11) base = 200;
  else if (realmEq === 10) base = 160;
  else if (realmEq === 9) base = 135;
  else if (realmEq === 8) base = 105;
  else if (realmEq === 7) base = 75;
  else if (realmEq === 6) base = 55;
  return cond.includes('疲惫') ? Math.round(base * 0.5) : base;
}

function hasIntent(combatant, skill = {}) {
  if (['意', '心', '道'].includes(skill.领悟度)) return true;
  return Boolean(combatant?.境界?.武道真意);
}

function computeQiCost(atkRealm, skill = {}, tactic = '常规交锋') {
  const tac = TACTIC_QI_COST[tactic] != null ? tactic : '常规交锋';
  const rawCost = TACTIC_QI_COST[tac];
  if (atkRealm >= 9 && tac !== '动用底牌') return 0;
  const prof = String(skill.领悟度 || '拙');
  if (skill.配套同源 || prof === '心' || prof === '道') {
    return Math.max(0, Math.round(rawCost * 0.5));
  }
  return rawCost;
}

/**
 * 计算参战者完整基准战力与当前有效战力（1:1 对应《规则_战力与交锋》第三节）
 */
function computeEffectivePower(actor, skill = {}, posture = '正常对招', options = {}) {
  const realm = Math.max(0, Number(actor?.境界?.境 ?? 1));
  const spec = getRealmSpec(realm);
  const stage = realm >= 1 ? (actor?.境界?.阶段 || '初入') : '无';
  const stageMult = realm >= 1 ? (STAGE_MULT[stage] || 1.0) : 1.0;
  const realmPower = Math.round(spec.combat_base * stageMult);

  const core = resolveCoreMethod(actor);
  const lineage = skill.传承 || skill.阶位 || '馆传';
  const prof = skill.领悟度 || '拙';
  const qiCost = computeQiCost(realm, skill);
  const currentQi = actor?.真气?.当前 ?? 100;
  const qiLow = currentQi < 15;
  const canCast = !qiLow && currentQi >= qiCost;

  let mainSkillBonus = scoreSkill(lineage, prof);
  if (!canCast && (LINEAGE_ORDER[lineage] || 1) >= 3) mainSkillBonus = 0;
  const subSkillBonus = resolveSecondarySkillBonus(actor, skill.名称 || skill.name || '');

  const intentRank = Math.max(
    PROF_RANK[prof] ?? 0,
    core.profRank,
    actor?.境界?.武道真意 ? 2 : 0,
  );
  const intentMult = (INTENT_MULT[intentRank] || 1.0) + (skill.配套同源 ? 0.04 : 0);

  const weaponBonus = resolveWeaponBonus(actor);
  const armorBonus = resolveArmorBonus(actor);
  const beastBonus = options.excludeBeast ? 0 : resolveBeastAssist(actor);

  const innerCore = realmPower + core.bonus + mainSkillBonus + subSkillBonus;
  const rawPower = Math.round(innerCore * intentMult) + weaponBonus + armorBonus + beastBonus;

  const injuryPct = sumInjuryPenaltyPct(actor?.伤势);
  const meridianPct = getMeridianPenaltyPct(actor);
  const qiLowPct = qiLow ? 0.28 : 0;
  const totalPenaltyPct = Math.min(0.75, injuryPct + meridianPct + qiLowPct);

  let posturePct = 0;
  if (posture === '贴身纠缠' && ['拳脚', '短刃', '擒拿'].includes(skill.流派)) posturePct = 0.08;
  if (posture === '远程牵制' && ['暗器', '音律', '弓弩'].includes(skill.类别 || skill.流派)) posturePct = 0.08;
  if (options.isAmbush) posturePct += 0.10;

  const effectivePower = Math.max(1, Math.round(rawPower * (1 - totalPenaltyPct) * (1 + posturePct)));
  return {
    realm,
    realmName: spec.name,
    stage,
    realmBase: spec.combat_base,
    realmPower,
    coreKind: core.kind,
    coreName: core.name,
    coreBonus: core.bonus,
    mainSkillBonus,
    subSkillBonus,
    intentMult: Number(intentMult.toFixed(2)),
    weaponBonus,
    armorBonus,
    beastBonus,
    rawPower,
    totalPenaltyPct: Number(totalPenaltyPct.toFixed(2)),
    effectivePower,
    qiSpent: Math.min(currentQi, qiCost),
  };
}

// Backward-compatible wrapper used by existing callers & tests
function computeAttackModifier(actor, defender, skill = {}, posture = '正常对招') {
  const res = computeEffectivePower(actor, skill, posture);
  return {
    ...res,
    totalMod: res.effectivePower,
  };
}

function computeDefenseDC(defender) {
  const res = computeEffectivePower(defender, { 传承: '馆传', 领悟度: '灵' }, '正常对招');
  return res.effectivePower;
}

function resolveAction(params) {
  const {
    attacker,
    defender,
    skill = { 名称: '基础拳脚', 流派: '拳脚', 传承: '馆传', 领悟度: '灵' },
    defenderSkill = { 名称: '护身招式', 流派: '剑', 传承: (defender?.境界?.境 >= 6 ? '脉传' : '山传'), 领悟度: (defender?.境界?.境 >= 7 ? '意' : '灵') },
    posture = '正常对招',
    intent = '正面攻击',
    roll = Math.floor(Math.random() * 20) + 1,
    defRoll = 10,
    context = {},
  } = params;

  const atkRealm = attacker.境界?.境 ?? 1;
  const defRealm = defender.境界?.境 ?? 1;
  const realmGap = defRealm - atkRealm; // >0 守方高

  const atkCalc = computeEffectivePower(attacker, skill, posture, { isAmbush: intent === '破壁奇袭' || context.isAmbush });
  const defCalc = computeEffectivePower(defender, defenderSkill, '正常对招');

  // 跨质变阶层压制
  const atkSupp = computeSuppressionFactor(atkRealm, defRealm, context);
  const defSupp = computeSuppressionFactor(defRealm, atkRealm, context);
  const effA = Math.max(1, Math.round(atkCalc.effectivePower * atkSupp.mult));
  const effD = Math.max(1, Math.round(defCalc.effectivePower * defSupp.mult));

  // 1) 差三境及以上 或 天楼单挑绝对壁垒
  const isTianlouWall = defRealm >= 12 && atkRealm < 12 && !((context.alliesCount || 1) >= 3 && atkRealm >= 10 && isHeavyWounded(defender));
  if ((realmGap >= 3 || isTianlouWall) && intent !== '脱身逃遁') {
    return {
      allowed: false,
      triggerBarrier: isTianlouWall && realmGap < 3 ? '天楼大道壁垒' : '差三境天堑',
      actor: attacker.姓名,
      target: defender.姓名,
      realmGap,
      roll,
      totalMod: effA,
      totalValue: effA,
      dc: effD,
      outcome: '绝杀被封',
      damage: 0,
      qiSpent: atkCalc.qiSpent,
      targetNextHp: defender.气血?.当前 ?? 100,
      targetNextStatus: defender.生死 || '存活',
      summary: `【绝对天堑】${attacker.姓名}(${getRealmSpec(atkRealm).name}·战力${effA})与${defender.姓名}(${getRealmSpec(defRealm).name}·战力${effD})隔绝天堑，禁止正面单刷击伤（伤害=0），仅可寻隙脱身或受制败局。`,
    };
  }

  // 2) 脱身逃遁
  if (intent === '脱身逃遁') {
    const dicePctA = (roll - 10.5) * 0.015;
    const pressure = realmGap >= 3 ? 0.75 : realmGap === 2 ? 0.88 : 1.0;
    const mountBoost = (attacker.坐骑与伴兽 && attacker.坐骑与伴兽.名称) ? 1.15 : 1.0;
    const evadeVal = Math.round(effA * pressure * mountBoost * (1 + dicePctA));
    const escapeDC = Math.round(effD * 0.92);
    const success = roll === 20 || (roll !== 1 && evadeVal >= escapeDC);
    return {
      allowed: true,
      triggerBarrier: realmGap >= 3 ? '差三境天堑' : realmGap === 2 ? '差二境压制' : '无',
      actor: attacker.姓名,
      target: defender.姓名,
      realmGap,
      roll,
      totalMod: effA,
      totalValue: evadeVal,
      dc: escapeDC,
      outcome: success ? '脱身成功' : '受创退却',
      damage: 0,
      qiSpent: atkCalc.qiSpent,
      targetNextHp: defender.气血?.当前 ?? 100,
      targetNextStatus: defender.生死 || '存活',
      summary: success
        ? `【脱身成功】${attacker.姓名}借步法抢出空档（逃遁 ${evadeVal} ≥ ${escapeDC}），耗真气 ${atkCalc.qiSpent} 强行脱身。`
        : `【逃遁受阻】${attacker.姓名}未能甩脱${defender.姓名}气机锁定（逃遁 ${evadeVal} < ${escapeDC}），退势受挫。`,
    };
  }

  // 3) 差二境：境壁压制
  if (realmGap === 2) {
    const exemptions = checkExemptions(defender, context, realmGap);
    if (exemptions.length === 0) {
      return {
        allowed: false,
        triggerBarrier: '差二境压制',
        actor: attacker.姓名,
        target: defender.姓名,
        realmGap,
        roll,
        totalMod: effA,
        totalValue: effA,
        dc: effD,
        outcome: '绝杀被封',
        damage: 0,
        qiSpent: atkCalc.qiSpent,
        targetNextHp: defender.气血?.当前 ?? 100,
        targetNextStatus: defender.生死 || '存活',
        summary: `【境壁压制】${attacker.姓名}(${getRealmSpec(atkRealm).name})与${defender.姓名}(${getRealmSpec(defRealm).name})相差二境且无破壁条件，常规攻势无法穿透护体气机（伤害=0，耗真气 ${atkCalc.qiSpent}）。`,
      };
    }

    const dicePctA = (roll - 10.5) * 0.01;
    const liveA = effA * (1 + dicePctA);
    const deltaPct = ((liveA - effD) / Math.max(1, effD)) * 100;
    const hit = roll !== 1 && (roll === 20 || deltaPct >= -35);
    const baseDmg = hit ? Math.max(12, Math.min(45, Math.round(22 + deltaPct * 0.35))) : 0;
    const nextHp = Math.max(0, (defender.气血?.当前 ?? 100) - baseDmg);
    return {
      allowed: true,
      triggerBarrier: '破壁奇袭',
      exemptions,
      actor: attacker.姓名,
      target: defender.姓名,
      realmGap,
      roll,
      totalMod: effA,
      totalValue: Math.round(liveA),
      dc: effD,
      deltaPct: Number(deltaPct.toFixed(1)),
      outcome: hit ? '命中' : '失败',
      damage: baseDmg,
      qiSpent: atkCalc.qiSpent,
      targetNextHp: nextHp,
      targetNextStatus: nextHp === 0 ? '重伤垂危' : defender.生死 || '存活',
      summary: hit
        ? `【破壁奇袭成功（${exemptions.join('、')}）】${attacker.姓名}抓住一线契机（Δ${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(1)}%），撕开境壁打掉 ${baseDmg} 点气血，耗真气 ${atkCalc.qiSpent}。`
        : `【破壁奇袭失手（${exemptions.join('、')}）】${attacker.姓名}虽具破壁契机仍被压回（Δ${deltaPct.toFixed(1)}%），伤害=0，耗真气 ${atkCalc.qiSpent}。`,
    };
  }

  // 4) 同境、越一境或高攻低：按相对差值 Δ% 换算 100 标尺血气
  const dicePctA = (roll - 10.5) * 0.01;
  const dicePctD = (defRoll - 10.5) * 0.01;
  const liveA = effA * (1 + dicePctA);
  const liveD = effD * (1 + dicePctD);
  const deltaPct = ((liveA - liveD) / Math.max(1, liveD)) * 100;
  const crit = roll === 20;
  const fumble = roll === 1;

  let damage = 0;
  let outcome = '失败';
  if (!fumble) {
    if (realmGap <= -3) {
      damage = 100;
      outcome = '重创';
    } else if (deltaPct >= 55) {
      damage = 44;
      outcome = '重创';
    } else if (deltaPct >= 36) {
      damage = 32;
      outcome = '重创';
    } else if (deltaPct >= 19) {
      damage = 22;
      outcome = '命中';
    } else if (deltaPct >= 6) {
      damage = 16;
      outcome = '命中';
    } else if (deltaPct >= -5) {
      damage = 10;
      outcome = '命中';
    } else if (crit) {
      damage = 14;
      outcome = '命中';
    } else if (deltaPct >= -18) {
      damage = 6;
      outcome = '受创退却';
    } else {
      damage = 0;
      outcome = '失败';
    }
    if (crit && damage > 0 && damage < 100) {
      damage = Math.min(100, Math.round(damage * 1.35));
      if (damage >= 28) outcome = '重创';
    }
  }

  const nextHp = Math.max(0, (defender.气血?.当前 ?? 100) - damage);
  const nextStatus = nextHp === 0 ? '重伤垂危' : defender.生死 || '存活';

  return {
    allowed: true,
    triggerBarrier: '无',
    actor: attacker.姓名,
    target: defender.姓名,
    realmGap,
    roll,
    totalMod: effA,
    totalValue: Math.round(liveA),
    dc: Math.round(liveD),
    deltaPct: Number(deltaPct.toFixed(1)),
    outcome,
    damage,
    qiSpent: atkCalc.qiSpent,
    targetNextHp: nextHp,
    targetNextStatus: nextStatus,
    summary: damage > 0
      ? `【${outcome}】${attacker.姓名}(${getRealmSpec(atkRealm).name}·战力${effA})施展${skill.名称 || '招式'}（相对优势 Δ${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(1)}%），对${defender.姓名}(${getRealmSpec(defRealm).name}·战力${effD})造成 ${damage}% 气血重创，耗真气 ${atkCalc.qiSpent}${nextStatus === '重伤垂危' ? '；对方气血归零，已重伤垂危落入败局' : ''}。`
      : `【招式受挫】${attacker.姓名}出招未能破防（Δ${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(1)}%），伤害=0，耗真气 ${atkCalc.qiSpent}。`,
  };
}

module.exports = {
  STAGE_MULT,
  PROF_MULT,
  LINEAGE_BASE,
  YUNJIN_BASE,
  XUANJING_BASE,
  getRealmSpec,
  getTierLayer,
  computeSuppressionFactor,
  computeEffectivePower,
  computeAttackModifier,
  computeDefenseDC,
  resolveAction,
};
