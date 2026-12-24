/**
 * 前置战斗裁决引擎自动化测试（十三境断层数值·玄门重制版 v3.1）
 * 覆盖：三层功法梯度（招式 < 运劲 < 玄经）、跨阶压制、四套低境逆伐路径、天楼绝对壁垒与后台快照 1:1 同步。
 */

const assert = require('assert');
const {
  resolveAction,
  computeAttackModifier,
  computeEffectivePower,
  computeSuppressionFactor,
} = require('../src/combat/combat_resolver');
const combatAuto = require('../src/engine/combat_auto_engine');

const makeFighter = (name, realm, overrides = {}) => ({
  姓名: name,
  生死: '存活',
  境界: { 境: realm, 阶段: realm >= 1 ? (realm >= 7 ? '稳固' : '初入') : '无', 武道真意: realm >= 9 ? '太初玄意' : '' },
  运劲与玄经: realm >= 9
    ? { 名称: '和光同尘', 类别: '玄经', 领悟度: '意' }
    : realm >= 7
      ? { 名称: '太和', 类别: '运劲', 领悟度: '灵' }
      : { 名称: '', 类别: '无', 领悟度: '拙' },
  气血: { 当前: 100, 上限: 100 },
  真气: { 当前: 100, 上限: 100 },
  经脉: { 状态: '通畅', 受损处: [] },
  手持兵刃: null,
  护具衣物: null,
  伤势: [],
  ...overrides,
});

const mountainSword = { 名称: '绕指柔剑', 流派: '剑', 传承: '山传', 领悟度: '灵', 耗气: 10 };

// 1. 差 3 境以上（二生 vs 五生）：哪怕掷出 20 大成功，依然绝对无法正面打伤高境
{
  const low = makeFighter('二生武徒', 2);
  const high = makeFighter('五生强人', 5);
  const res = resolveAction({ attacker: low, defender: high, skill: mountainSword, roll: 20, intent: '正面攻击' });
  assert.strictEqual(res.allowed, false);
  assert.strictEqual(res.triggerBarrier, '差三境天堑');
  assert.strictEqual(res.damage, 0);
  assert.strictEqual(res.outcome, '绝杀被封');
}

// 2. 差 3 境求生：只能走脱身检定
{
  const low = makeFighter('二生武徒', 2);
  const high = makeFighter('五生强人', 5);
  const evade = { 名称: '大路步法', 传承: '馆传', 领悟度: '灵' };
  const res = resolveAction({ attacker: low, defender: high, skill: evade, roll: 5, intent: '脱身逃遁' });
  assert.strictEqual(res.allowed, true);
  assert.strictEqual(res.outcome, '受创退却');
  assert.strictEqual(res.damage, 0);
}

// 3. 差 2 境无破壁条件（四生 vs 六生）：即使掷出 20 也被境壁压制（伤害=0）
{
  const low = makeFighter('四生弟子', 4);
  const high = makeFighter('六生堂主', 6);
  const res = resolveAction({ attacker: low, defender: high, skill: mountainSword, roll: 20 });
  assert.strictEqual(res.allowed, false);
  assert.strictEqual(res.triggerBarrier, '差二境压制');
  assert.strictEqual(res.damage, 0);
}

// 4. 差 2 境但目标已真气枯竭 + 重伤：解锁「破壁奇袭」
{
  const low = makeFighter('四生弟子', 4);
  const high = makeFighter('六生堂主', 6, {
    气血: { 当前: 25, 上限: 100 },
    真气: { 当前: 10, 上限: 100 },
  });
  const res = resolveAction({ attacker: low, defender: high, skill: mountainSword, roll: 18, intent: '破壁奇袭' });
  assert.strictEqual(res.allowed, true);
  assert.strictEqual(res.triggerBarrier, '破壁奇袭');
  assert.ok(res.damage > 0);
}

// 5. 高境打低境（八生打五生）：一记脉传招式直接清空 100 气血判「重伤垂危」
{
  const atk = makeFighter('八生楼主', 8, { 手持兵刃: { 名称: '残月', 品阶: '名器' } });
  const def = makeFighter('五生护法', 5);
  const sectSword = { 名称: '真武两仪剑', 流派: '剑', 传承: '脉传', 领悟度: '意', 耗气: 16, 配套同源: true };
  const res = resolveAction({ attacker: atk, defender: def, skill: sectSword, roll: 15 });
  assert.strictEqual(res.allowed, true);
  assert.strictEqual(res.targetNextHp, 0);
  assert.strictEqual(res.targetNextStatus, '重伤垂危');
}

// 6. 同境下「馆传·意」稳压带岔脉的「脉传·拙」；踏玄门使常规招式耗气归 0
{
  const genius = makeFighter('痴剑四生', 4);
  const lazy = makeFighter('浮躁四生', 4, { 经脉: { 状态: '虚浮岔脉', 受损处: ['假脉'] } });
  const guanchuanYi = { 名称: '馆传十式剑', 流派: '剑', 传承: '馆传', 领悟度: '意', 耗气: 0 };
  const maichuanZhuo = { 名称: '大派脉传剑', 流派: '剑', 传承: '脉传', 领悟度: '拙', 耗气: 16 };
  const modA = computeAttackModifier(genius, lazy, guanchuanYi);
  const modB = computeAttackModifier(lazy, genius, maichuanZhuo);
  assert.ok(modA.totalMod > modB.totalMod);

  const xuan = makeFighter('玄二教主', 10);
  const resX = resolveAction({ attacker: xuan, defender: makeFighter('八生', 8), skill: { 名称: '脉传剑', 传承: '脉传', 领悟度: '心', 耗气: 16 }, roll: 14 });
  assert.strictEqual(resX.qiSpent, 0);
}

// 7. 三层功法严格梯度：同领悟度下 顶级心传招式 < 运劲法门 < 《玄经》
{
  for (const prof of ['灵', '意', '心', '道']) {
    const fYunjin = makeFighter('七生运劲', 7, { 运劲与玄经: { 太和: { 类别: '运劲', 领悟度: prof } } });
    const fXuan = makeFighter('玄一玄经', 9, { 运劲与玄经: { 和光同尘: { 类别: '玄经', 领悟度: prof } } });
    const xinSkill = { 名称: '顶级心传剑', 传承: '心传', 领悟度: prof };
    const pY = computeEffectivePower(fYunjin, xinSkill);
    const pX = computeEffectivePower(fXuan, xinSkill);
    assert.ok(pY.coreBonus > pY.mainSkillBonus, `运劲(${prof}:${pY.coreBonus}) must exceed 心传招式(${pY.mainSkillBonus})`);
    assert.ok(pX.coreBonus > pY.coreBonus * 2, `玄经(${prof}:${pX.coreBonus}) must be > 2x 运劲(${pY.coreBonus})`);
  }
}

// 8. 方案1·同层越一境正面赢：五生圆满天骄 vs 六生稳固普通名宿
{
  const hero5 = makeFighter('五生天骄', 5, {
    境界: { 境: 5, 阶段: '圆满', 武道真意: '' },
    手持兵刃: { 名称: '青霜剑', 品阶: '名器' },
    护具衣物: { 名称: '细棉道袍', 品阶: '精良' },
    武学: { 招式: { 脉传剑: { 传承: '脉传', 领悟度: '意' }, 山传步: { 传承: '山传', 领悟度: '意' } } },
  });
  const foe6 = makeFighter('六生普通名宿', 6, {
    境界: { 境: 6, 阶段: '稳固', 武道真意: '' },
    手持兵刃: { 名称: '百炼刀', 品阶: '精良' },
    护具衣物: { 名称: '皮甲', 品阶: '精良' },
    常用招式: { 脉传刀: { 传承: '脉传', 领悟度: '灵' }, 山传步: { 传承: '山传', 领悟度: '灵' } },
  });
  const p5 = computeEffectivePower(hero5, { 名称: '脉传剑', 传承: '脉传', 领悟度: '意' });
  const p6 = computeEffectivePower(foe6, { 名称: '脉传刀', 传承: '脉传', 领悟度: '灵' });
  assert.ok(p5.effectivePower > p6.effectivePower, `五生圆满天骄(${p5.effectivePower}) should edge out 六生普通名宿(${p6.effectivePower})`);
}

// 9. 方案2·跨大坎逆伐：六生圆满绝顶天才 vs 七生初入（满血受压处下风，七生中伤后六生逆斩）
{
  const hero6 = makeFighter('六生剑痴', 6, {
    境界: { 境: 6, 阶段: '圆满', 武道真意: '寒梅剑意' },
    手持兵刃: { 名称: '神兵雪霁', 品阶: '神兵' },
    武学: { 招式: { 蕴意剑: { 传承: '蕴意', 领悟度: '心' }, 脉传剑: { 传承: '脉传', 领悟度: '意' } } },
  });
  const foe7Full = makeFighter('七生初入', 7, {
    境界: { 境: 7, 阶段: '初入', 武道真意: '' },
    运劲与玄经: { 太和: { 类别: '运劲', 领悟度: '灵' } },
    手持兵刃: { 名称: '百炼剑', 品阶: '精良' },
    常用招式: { 脉传剑: { 传承: '脉传', 领悟度: '意' }, 山传步: { 传承: '山传', 领悟度: '意' } },
  });
  const p6Raw = computeEffectivePower(hero6, { 名称: '蕴意剑', 传承: '蕴意', 领悟度: '心' });
  const p7Full = computeEffectivePower(foe7Full, { 名称: '脉传剑', 传承: '脉传', 领悟度: '意' });
  const supp = computeSuppressionFactor(6, 7);
  const p6Suppressed = Math.round(p6Raw.effectivePower * supp.mult);
  assert.ok(p6Suppressed < p7Full.effectivePower, `满状态下七生初入(${p7Full.effectivePower})应稳压六生绝顶(${p6Suppressed})`);

  const foe7Wounded = { ...foe7Full, 伤势: [{ 名称: '肋下剑创', 严重度: '中伤', 已处理: false }] };
  const p7Wounded = computeEffectivePower(foe7Wounded, { 名称: '脉传剑', 传承: '脉传', 领悟度: '意' });
  assert.ok(p6Suppressed > p7Wounded.effectivePower, `七生挂中伤(${p7Wounded.effectivePower})后，六生剑痴(${p6Suppressed})应可逆伐取胜`);
}

// 10. 方案4·凡躯斩玄门 & 天楼大道绝对壁垒
{
  const hero8 = makeFighter('八生圆满', 8, {
    境界: { 境: 8, 阶段: '圆满', 武道真意: '破阵意' },
    运劲与玄经: { 飞霜: { 类别: '运劲', 领悟度: '心' } },
    手持兵刃: { 名称: '神兵', 品阶: '神兵' },
    坐骑与伴兽: { 名称: '乘黄', 类型: '山海异兽', 折合境: 7, 体况: '充盈', 亲近: 80 },
  });
  const xuan1 = makeFighter('玄一巨擘', 9, {
    境界: { 境: 9, 阶段: '初入', 武道真意: '太初玄意' },
    运劲与玄经: { 和光同尘: { 类别: '玄经', 领悟度: '意' } },
  });
  const p8 = computeEffectivePower(hero8, { 名称: '蕴意刀', 传承: '蕴意', 领悟度: '心', 配套同源: true });
  const p9 = computeEffectivePower(xuan1, { 名称: '蕴意剑', 传承: '蕴意', 领悟度: '意' });
  assert.ok(p8.beastBonus === 75, `折合7境乘黄应提供 +75 助战加值，实际 ${p8.beastBonus}`);
  assert.ok(Math.round(p8.effectivePower * computeSuppressionFactor(8, 9).mult) < p9.effectivePower, '满血玄一在天地压制下应压制八生圆满');

  // 玄三圆满单挑天楼初入 -> 天楼大道壁垒拦截
  const xuan3 = makeFighter('玄三绝巅', 11, {
    境界: { 境: 11, 阶段: '圆满', 武道真意: '玄巅剑意' },
    运劲与玄经: { 长天: { 类别: '玄经', 领悟度: '心' } },
    手持兵刃: { 名称: '太白', 品阶: '神兵' },
  });
  const tianlou = makeFighter('天楼老祖', 12, {
    境界: { 境: 12, 阶段: '初入', 武道真意: '大道通玄' },
    运劲与玄经: { 和光同尘: { 类别: '玄经', 领悟度: '道' } },
    手持兵刃: { 名称: '元狩', 品阶: '神兵' },
  });
  const resTL = resolveAction({ attacker: xuan3, defender: tianlou, skill: { 名称: '心传剑', 传承: '心传', 领悟度: '心' }, roll: 20 });
  assert.strictEqual(resTL.allowed, false);
  assert.strictEqual(resTL.triggerBarrier, '天楼大道壁垒');
  assert.strictEqual(resTL.damage, 0);
}

// 11. combat_auto_engine 与 combat_resolver 1:1 数值同步 + <engine_combat_dice> 快照验证
{
  const actor = makeFighter('同步验证', 9, {
    境界: { 境: 9, 阶段: '稳固', 武道真意: '剑意' },
    运劲与玄经: { 和光同尘: { 类别: '玄经', 领悟度: '心' } },
    手持兵刃: { 名称: '名剑', 品阶: '名器' },
    护具衣物: { 名称: '软甲', 品阶: '精良' },
    坐骑与伴兽: { 名称: '螭吻', 类型: '山海异兽', 折合境: 10, 体况: '充盈', 亲近: 85 },
    伤势: [{ 名称: '掌创', 严重度: '轻伤', 已处理: false }],
  });
  const sk = { 名称: '蕴意剑', 传承: '蕴意', 领悟度: '心', 配套同源: true };
  const pRes = computeEffectivePower(actor, sk);
  const pAuto = combatAuto.computeCombatPower(actor, sk);
  assert.strictEqual(pAuto.total, pRes.effectivePower, `combat_auto_engine (${pAuto.total}) must match combat_resolver (${pRes.effectivePower}) 1:1`);
  assert.strictEqual(pAuto.beastBonus, 160, '折合10境螭吻应提供 +160 助战加值');

  const sd = {
    主角: { ...actor, 武学: { 招式: { 蕴意剑: sk }, 运劲与玄经: actor.运劲与玄经 } },
    人物: {
      八生客: {
        在场: true, 生死: '存活', 境界: { 境: 8, 阶段: '圆满' },
        运劲与玄经: { 太和: { 类别: '运劲', 领悟度: '心' } },
        常用招式: { 脉传刀: { 传承: '脉传', 领悟度: '意' } },
        气血: { 当前: 100, 上限: 100 },
      },
    },
  };
  const snap = combatAuto.buildPreTurnCombatFact(sd, '我拔剑迎战八生客。', () => 12);
  assert.ok(snap.includes('有效战力 ') && snap.includes('玄经·和光同尘+348') && snap.includes('伴兽 螭吻+160') && snap.includes('主角相对Δ+'), `Unexpected combat snapshot:\n${snap}`);
  assert.ok(snap.includes('含①骰Δ') && snap.includes('直接沿用对应挡位') && snap.includes('dimension_and_tactic:'), `Missing pre-computed verdict or affirmative directive:\n${snap}`);

  // 12. 持续交锋无条件自动注入 + 广义武侠招式动词触发 + 误触拦截
  const sdInFight = { ...sd, 交锋: { 是否交锋: true } };
  const activeSnap = combatAuto.buildPreTurnCombatFact(sdInFight, '我顺势压上，逼他露招。', () => 14);
  assert.ok(activeSnap.includes('<engine_combat_dice>') && activeSnap.includes('type: active_combat_precalc') && activeSnap.includes('含①骰Δ'), `Active combat must unconditionally inject dice:\n${activeSnap}`);

  // 13. 战术姿态 + 伤害口径（切磋/擂台/擒拿）+ 交锋维度（轻功追逃/暗器毒蛊）+ 皇城国运压玄
  const sparSnap = combatAuto.buildPreTurnCombatFact(sd, '我邀八生客切磋几招点到为止', () => 11);
  assert.ok(sparSnap.includes('口径=切磋') && sparSnap.includes('底线锁 >=35'), `Sparring mode guardrail missing:\n${sparSnap}`);
  const escapeSnap = combatAuto.buildPreTurnCombatFact({ ...sd, 交锋: { 是否交锋: true, 战术: '强行突围' } }, '我展开轻功抽身突围', () => 11);
  assert.ok(escapeSnap.includes('维度=轻功追逃') && escapeSnap.includes('战术=强行突围'), `Escape dimension/tactic missing:\n${escapeSnap}`);
  const hiddenWpnSnap = combatAuto.buildPreTurnCombatFact(sd, '我甩出毒针暗器偷袭八生客', () => 11);
  assert.ok(hiddenWpnSnap.includes('维度=暗器毒蛊'), `Poison/hidden-weapon dimension missing:\n${hiddenWpnSnap}`);
  const palaceSnap = combatAuto.buildPreTurnCombatFact({ ...sd, 所在: { 州: '汴京', 具体地点: '开封皇城·慈宁宫前', 环境: '寒夜微风' } }, '我拔剑迎战八生客。', () => 12);
  assert.ok(palaceSnap.includes('国运压玄'), `Imperial capital suppression relief missing:\n${palaceSnap}`);

  assert.ok(combatAuto.buildPreTurnCombatFact(sd, '我施展绕指柔剑刺向他左肋', () => 11).includes('<engine_combat_dice>'), 'Natural sword strike must trigger dice');
  assert.ok(combatAuto.buildPreTurnCombatFact(sd, '我反手格挡反击', () => 11).includes('<engine_combat_dice>'), 'Counter/parry must trigger dice');
  assert.ok(combatAuto.buildPreTurnCombatFact(sd, '我甩出铁蒺藜封他退路', () => 11).includes('<engine_combat_dice>'), 'Hidden weapon must trigger dice');
  assert.strictEqual(combatAuto.buildPreTurnCombatFact(sd, '我邀他切磋一下琴艺', () => 11), '', 'Arts sparring must NOT trigger combat dice');
  assert.strictEqual(combatAuto.buildPreTurnCombatFact(sd, '我伸手拦下她拥入怀中', () => 11), '', 'Romance embrace must NOT trigger combat dice');
  assert.strictEqual(combatAuto.buildPreTurnCombatFact(sd, '他并没有拔剑', () => 11), '', 'Negated combat must NOT trigger combat dice');

  // 14. 领悟度绝对优先原则：不同品级招式仅在同领悟度下有优势，任何低品高一重领悟必须严格压过任何高品低一重领悟
  const profSeq = ['拙', '灵', '意', '心', '道'];
  for (let i = 0; i < profSeq.length - 1; i++) {
    const lowLinHigherProf = combatAuto.PROF_BONUS['馆传'][profSeq[i + 1]];
    const highLinLowerProf = combatAuto.PROF_BONUS['心传'][profSeq[i]];
    assert.ok(
      lowLinHigherProf > highLinLowerProf,
      `馆传·${profSeq[i + 1]}(${lowLinHigherProf}) must strictly exceed 心传·${profSeq[i]}(${highLinLowerProf})`
    );
  }
  for (const p of ['灵', '意', '心', '道']) {
    assert.ok(
      combatAuto.PROF_BONUS['馆传'][p] < combatAuto.PROF_BONUS['山传'][p]
        && combatAuto.PROF_BONUS['山传'][p] < combatAuto.PROF_BONUS['脉传'][p]
        && combatAuto.PROF_BONUS['脉传'][p] < combatAuto.PROF_BONUS['蕴意'][p]
        && combatAuto.PROF_BONUS['蕴意'][p] < combatAuto.PROF_BONUS['心传'][p],
      `Same-proficiency (${p}) lineage advantage must strictly hold`
    );
  }

  // 15. 耗气脱钩品级、挂钩打法烈度 + 心/道/同源折半 + 玄门常规零耗
  assert.strictEqual(combatAuto.computeTacticQiCost(5, '常规交锋', { 领悟度: '意' }).cost, 14);
  assert.strictEqual(combatAuto.computeTacticQiCost(5, '全力强攻', { 领悟度: '意' }).cost, 22);
  assert.strictEqual(combatAuto.computeTacticQiCost(5, '动用底牌', { 领悟度: '意' }).cost, 30);
  assert.strictEqual(combatAuto.computeTacticQiCost(5, '常规交锋', { 领悟度: '心' }).cost, 7, '心境举重若轻耗气减半');
  assert.strictEqual(combatAuto.computeTacticQiCost(5, '动用底牌', { 领悟度: '意', 配套同源: true }).cost, 15, '招经同源耗气减半');
  assert.strictEqual(combatAuto.computeTacticQiCost(9, '常规交锋', { 领悟度: '意' }).cost, 0, '踏玄门常规招式几乎零耗');
  assert.strictEqual(combatAuto.computeTacticQiCost(9, '动用底牌', { 领悟度: '意' }).cost, 30, '踏玄门动用底牌玄经绝杀照常大耗');
  assert.ok(snap.includes('建议本合耗气≈'), `Combat dice snapshot must include tactic-based suggested qi cost:\n${snap}`);
}

console.log('[PASS] combat_resolver.js + combat_auto_engine.js: 15/15 v3.2 tactic/dimension/damage-mode/qi-intensity combat tests passed.');
