/**
 * 《刀剑遣流年》前置战斗裁决引擎原型（十三境经脉树·玄门终版）
 * 无任何 RPG 四维点数；全员统一 100/100 气血与真气/玄气标尺。
 * 战力基准 = 十三境基准 + 运劲/玄经底蕴 + 招式传承×拙灵意心道 + 兵刃/护具 + 真意压制 + 态势 - 伤势/岔脉/气竭惩罚。
 */

const fs = require('fs');
const path = require('path');

const REALMS_PATH = path.join(__dirname, '..', '..', 'data', '境界.json');
const REALM_TABLE = JSON.parse(fs.readFileSync(REALMS_PATH, 'utf8'));

const STAGE_BONUS = { 初入: 0, 稳固: 1, 圆满: 2 };
const LINEAGE_ORDER = { 馆传: 1, 山传: 2, 脉传: 3, 朝传: 3, 蕴意: 4, 心传: 5 };
const LINEAGE_QI_COST = { 馆传: 3, 山传: 7, 脉传: 13, 朝传: 13, 蕴意: 22, 心传: 32 };

const PROF_BONUS = {
  馆传: { 拙: 0, 灵: 1, 意: 3, 心: 5, 道: 7 },
  山传: { 拙: 1, 灵: 2, 意: 4, 心: 6, 道: 8 },
  脉传: { 拙: 2, 灵: 4, 意: 6, 心: 8, 道: 10 },
  朝传: { 拙: 2, 灵: 4, 意: 6, 心: 8, 道: 10 },
  蕴意: { 拙: 3, 灵: 5, 意: 8, 心: 10, 道: 12 },
  心传: { 拙: 4, 灵: 6, 意: 9, 心: 12, 道: 15 },
};

const YUNJIN_BONUS = { 拙: 1, 灵: 2, 意: 3, 心: 4, 道: 5 };
const XUANJING_BONUS = { 拙: 3, 灵: 4, 意: 6, 心: 8, 道: 10 };

function getRealmSpec(realmNum) {
  const found = REALM_TABLE.realms.find((r) => r.realm === realmNum);
  if (found) return found;
  const last = REALM_TABLE.realms[REALM_TABLE.realms.length - 1];
  const extra = Math.max(1, realmNum - 12);
  return {
    realm: realmNum,
    name: REALM_TABLE.unlisted_above_12?.display_name || '天楼之上',
    combat_base: last.combat_base + extra * (REALM_TABLE.unlisted_above_12?.base_step_per_realm || 12),
    has_barrier_qi: true,
  };
}

function sumInjuryPenalty(injuries = []) {
  return injuries.reduce((acc, inj) => {
    if (typeof inj.检定减益 === 'number') return acc + Math.abs(inj.检定减益);
    const fallback = { 轻伤: 1, 中伤: 2, 重伤: 4, 暗疾: 2 }[inj.严重度] || 0;
    return acc + (inj.已处理 ? Math.ceil(fallback / 2) : fallback);
  }, 0);
}

function getChaMaiPenalty(actor) {
  return actor.经脉?.状态 === '虚浮岔脉' ? 2 : 0;
}

function isHeavyWounded(combatant) {
  if ((combatant.生死 || '存活') === '重伤垂危') return true;
  if (combatant.气血 && combatant.气血.当前 <= 30) return true;
  return (combatant.伤势 || []).some((i) => i.严重度 === '重伤' && !i.已处理);
}

function isQiExhausted(combatant) {
  if (!combatant.真气) return false;
  return combatant.真气.当前 < 15;
}

function checkExemptions(defender, context = {}, realmGap = 2) {
  const reasons = [];
  if (isHeavyWounded(defender)) reasons.push('目标已负重伤');
  if (isQiExhausted(defender)) reasons.push('目标真气枯竭');
  if (context.highGradeArtifactOrPoison) reasons.push('动用高阶神兵或绝杀奇毒击中死穴');
  if ((context.alliesCount || 1) >= 3 && realmGap <= 2) reasons.push('多人结阵合围耗敌');
  return reasons;
}

function resolveYunjinMod(actor) {
  const realm = actor.境界?.境 ?? 1;
  if (realm < 7) return 0; // 一至六生无运劲/玄经数值加值
  const main = actor.运劲与玄经 && typeof actor.运劲与玄经 === 'object'
    ? actor.运劲与玄经
    : (actor.境界?.运劲与玄经 && actor.武学?.运劲与玄经?.[actor.境界.运劲与玄经]) || null;
  if (!main || main.类别 === '无' || !main.名称) return 0;
  const prof = main.领悟度 || '拙';
  if (realm >= 9 && main.类别 === '玄经') return XUANJING_BONUS[prof] ?? 3;
  if (realm >= 7 && (main.类别 === '运劲' || main.类别 === '玄经')) return YUNJIN_BONUS[prof] ?? 1;
  return 0;
}

function hasIntent(combatant, skill = {}) {
  if (['意', '心', '道'].includes(skill.领悟度)) return true;
  return Boolean(combatant.境界?.武道真意);
}

function computeAttackModifier(actor, defender, skill = {}, posture = '正常对招') {
  const atkRealm = actor.境界?.境 ?? 1;
  const spec = getRealmSpec(atkRealm);
  const stageMod = STAGE_BONUS[actor.境界?.阶段 || '初入'] || 0;
  const yunjinMod = resolveYunjinMod(actor);

  const lineage = skill.传承 || '馆传';
  const prof = skill.领悟度 || '拙';
  let skillMod = (PROF_BONUS[lineage] && PROF_BONUS[lineage][prof]) ?? 0;
  const pairedBonus = skill.配套同源 ? 1 : 0;
  skillMod += pairedBonus;

  const rawCost = skill.耗气 ?? (LINEAGE_QI_COST[lineage] || 0);
  const lineageRank = LINEAGE_ORDER[lineage] || 1;
  let qiCost = rawCost;
  if (atkRealm >= 9 && lineageRank <= 3) {
    qiCost = 0; // 踏玄门催动常规招式几乎不消耗气海真元
  } else if (skill.配套同源 || (atkRealm >= 5 && lineageRank <= 2) || (atkRealm >= 7 && lineageRank <= 3)) {
    qiCost = Math.max(0, Math.round(rawCost * 0.5));
  }

  const currentQi = actor.真气?.当前 ?? 100;
  const hasEnoughQi = currentQi >= qiCost && currentQi >= 15;
  const qiPenalty = (!hasEnoughQi && qiCost > 0) || currentQi < 15 ? 5 : 0;
  if (!hasEnoughQi && qiCost > 0) skillMod = 0;

  const weaponMod = actor.手持兵刃?.伤害修正 || 0;
  const defRealm = defender.境界?.境 ?? 1;
  const intentBonus = hasIntent(actor, skill) && !hasIntent(defender) && defRealm < 9 ? 2 : 0;

  let postureMod = 0;
  if (posture === '贴身纠缠' && ['拳脚', '短刃'].includes(skill.流派)) postureMod = 2;
  if (posture === '远程牵制' && ['暗器', '音律'].includes(skill.类别)) postureMod = 2;

  const injuryPen = sumInjuryPenalty(actor.伤势) + getChaMaiPenalty(actor);

  const totalMod = spec.combat_base + stageMod + yunjinMod + skillMod + weaponMod + intentBonus + postureMod - injuryPen - qiPenalty;
  return {
    totalMod,
    qiSpent: Math.min(currentQi, qiCost),
    realmBase: spec.combat_base,
  };
}

function computeDefenseDC(defender) {
  const spec = getRealmSpec(defender.境界?.境 ?? 1);
  const stageMod = STAGE_BONUS[defender.境界?.阶段 || '初入'] || 0;
  const yunjinMod = resolveYunjinMod(defender);
  const armorMod = defender.护具衣物?.护体修正 || 0;
  const qiBarrier = spec.has_barrier_qi && !isQiExhausted(defender) ? 3 : 0;
  const woundPenalty = sumInjuryPenalty(defender.伤势) + getChaMaiPenalty(defender);
  return 10 + spec.combat_base + stageMod + yunjinMod + armorMod + qiBarrier - woundPenalty;
}

function resolveAction(params) {
  const {
    attacker,
    defender,
    skill = { 名称: '基础拳脚', 流派: '拳脚', 传承: '馆传', 领悟度: '灵' },
    posture = '正常对招',
    intent = '正面攻击',
    roll = Math.floor(Math.random() * 20) + 1,
    context = {},
  } = params;

  const atkRealm = attacker.境界?.境 ?? 1;
  const defRealm = defender.境界?.境 ?? 1;
  const realmGap = defRealm - atkRealm;

  const atkCalc = computeAttackModifier(attacker, defender, skill, posture);
  const defDC = computeDefenseDC(defender);

  // 1) 差三境及以上：绝对天堑
  if (realmGap >= 3 && intent !== '脱身逃遁') {
    return {
      allowed: false,
      triggerBarrier: '差三境天堑',
      actor: attacker.姓名,
      target: defender.姓名,
      realmGap,
      roll,
      totalMod: atkCalc.totalMod,
      totalValue: roll + atkCalc.totalMod,
      dc: defDC,
      outcome: '绝杀被封',
      damage: 0,
      qiSpent: atkCalc.qiSpent,
      targetNextHp: defender.气血?.当前 ?? 100,
      targetNextStatus: defender.生死 || '存活',
      summary: `【绝对天堑】${attacker.姓名}(${getRealmSpec(atkRealm).name})与${defender.姓名}(${getRealmSpec(defRealm).name})相差${realmGap}境，禁止正面拼招击伤；强行递招被护体气机震散（伤害=0），仅可转为保命逃遁或受制败局。`,
    };
  }

  // 2) 脱身逃遁
  if (intent === '脱身逃遁') {
    const lineage = skill.传承 || '馆传';
    const prof = skill.领悟度 || '拙';
    const evadeMod = getRealmSpec(atkRealm).combat_base
      + ((PROF_BONUS[lineage] && PROF_BONUS[lineage][prof]) ?? 0)
      - sumInjuryPenalty(attacker.伤势)
      - getChaMaiPenalty(attacker)
      - (realmGap >= 3 ? 4 : 0);
    const escapeDC = 10 + getRealmSpec(defRealm).combat_base;
    const totalValue = roll + evadeMod;
    const success = totalValue >= escapeDC;
    return {
      allowed: true,
      triggerBarrier: realmGap >= 3 ? '差三境天堑' : realmGap === 2 ? '差二境压制' : '无',
      actor: attacker.姓名,
      target: defender.姓名,
      realmGap,
      roll,
      totalMod: evadeMod,
      totalValue,
      dc: escapeDC,
      outcome: success ? '脱身成功' : '受创退却',
      damage: 0,
      qiSpent: atkCalc.qiSpent,
      targetNextHp: defender.气血?.当前 ?? 100,
      targetNextStatus: defender.生死 || '存活',
      summary: success
        ? `【脱身成功】${attacker.姓名}借步法抢出破绽（检定 ${totalValue} ≥ ${escapeDC}），耗真气 ${atkCalc.qiSpent} 强行脱身。`
        : `【逃遁受阻】${attacker.姓名}未能甩脱${defender.姓名}气机锁定（检定 ${totalValue} < ${escapeDC}），退势受挫，迫近败局。`,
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
        totalMod: atkCalc.totalMod,
        totalValue: roll + atkCalc.totalMod,
        dc: defDC,
        outcome: '绝杀被封',
        damage: 0,
        qiSpent: atkCalc.qiSpent,
        targetNextHp: defender.气血?.当前 ?? 100,
        targetNextStatus: defender.生死 || '存活',
        summary: `【境壁压制】${attacker.姓名}(${getRealmSpec(atkRealm).name})与${defender.姓名}(${getRealmSpec(defRealm).name})相差二境且无破壁条件，常规攻势无法穿透对方护体气机（伤害=0，耗真气 ${atkCalc.qiSpent}）。`,
      };
    }

    const totalValue = roll + atkCalc.totalMod;
    const hit = roll !== 1 && totalValue >= defDC;
    const baseDmg = hit ? Math.max(12, Math.round((totalValue - defDC) * 2.5 + 15)) : 0;
    const nextHp = Math.max(0, (defender.气血?.当前 ?? 100) - baseDmg);
    return {
      allowed: true,
      triggerBarrier: '破壁奇袭',
      exemptions,
      actor: attacker.姓名,
      target: defender.姓名,
      realmGap,
      roll,
      totalMod: atkCalc.totalMod,
      totalValue,
      dc: defDC,
      outcome: hit ? '命中' : '失败',
      damage: baseDmg,
      qiSpent: atkCalc.qiSpent,
      targetNextHp: nextHp,
      targetNextStatus: nextHp === 0 ? '重伤垂危' : defender.生死 || '存活',
      summary: hit
        ? `【破壁奇袭成功（${exemptions.join('、')}）】${attacker.姓名}抓住一线契机（${totalValue} ≥ ${defDC}），撕开境壁打掉 ${baseDmg} 点气血，耗真气 ${atkCalc.qiSpent}。`
        : `【破壁奇袭失手（${exemptions.join('、')}）】${attacker.姓名}虽具破壁契机仍被压回（${totalValue} < ${defDC}），伤害=0，耗真气 ${atkCalc.qiSpent}。`,
    };
  }

  // 4) 同境或高攻低：统一 100 标尺伤害
  const totalValue = roll + atkCalc.totalMod;
  const crit = roll === 20;
  const fumble = roll === 1;
  const hit = !fumble && (crit || totalValue >= defDC);
  let damage = 0;
  let outcome = '失败';
  if (hit) {
    const margin = Math.max(0, totalValue - defDC);
    const realmAdvantage = realmGap < 0 ? Math.abs(realmGap) * 25 : 0;
    const rawDamage = 18 + margin * 3 + (attacker.手持兵刃?.伤害修正 || 0) * 3 + realmAdvantage;
    damage = Math.min(100, Math.round(crit ? rawDamage * 1.5 : rawDamage));
    outcome = crit || margin >= 8 || damage >= 45 ? '重创' : '命中';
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
    totalMod: atkCalc.totalMod,
    totalValue,
    dc: defDC,
    outcome,
    damage,
    qiSpent: atkCalc.qiSpent,
    targetNextHp: nextHp,
    targetNextStatus: nextStatus,
    summary: hit
      ? `【${outcome}】${attacker.姓名}(${getRealmSpec(atkRealm).name})施展${skill.名称 || '招式'}（检定 ${totalValue} vs 防御 ${defDC}），对${defender.姓名}(${getRealmSpec(defRealm).name})造成 ${damage}% 气血重创，耗真气 ${atkCalc.qiSpent}${nextStatus === '重伤垂危' ? '；对方气血归零，已重伤垂危落入败局' : ''}。`
      : `【招式落空】${attacker.姓名}出招未破防（检定 ${totalValue} vs 防御 ${defDC}），造成伤害=0，耗真气 ${atkCalc.qiSpent}。`,
  };
}

module.exports = {
  getRealmSpec,
  computeAttackModifier,
  computeDefenseDC,
  resolveAction,
};
