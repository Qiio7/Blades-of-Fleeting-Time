/**
 * 前置战斗裁决原型自动化测试（十三境经脉树·玄门终版：全员 100/100 标尺，无 RPG 四维）
 */

const assert = require('assert');
const { resolveAction, computeAttackModifier } = require('../src/combat/combat_resolver');

const makeFighter = (name, realm, overrides = {}) => ({
  姓名: name,
  生死: '存活',
  境界: {境: realm, 阶段: realm >= 7 ? '稳固' : '无', 武道真意: realm >= 9 ? '太初玄意' : '' },
  运劲与玄经: realm >= 9
    ? { 名称: '太初无极玄经', 类别: '玄经', 领悟度: '意' }
    : realm >= 7
      ? { 名称: '两仪运劲法', 类别: '运劲', 领悟度: '灵' }
      : { 名称: '', 类别: '无', 领悟度: '拙' },
  气血: { 当前: 100, 上限: 100 },
  真气: { 当前: 100, 上限: 100 },
  经脉: { 状态: '通畅', 受损处: [] },
  手持兵刃: null,
  护具衣物: null,
  伤势: [],
  ...overrides,
});

const mountainSword = { 名称: '绕指柔云剑', 流派: '剑', 传承: '山传', 领悟度: '灵', 耗气: 10 };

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
  const atk = makeFighter('八生楼主', 8, { 手持兵刃: { 名称: '残月', 品阶: '名器', 伤害修正: 2 } });
  const def = makeFighter('五生护法', 5);
  const sectSword = { 名称: '真武两仪剑', 流派: '剑', 传承: '脉传', 领悟度: '意', 耗气: 16, 配套同源: true };
  const res = resolveAction({ attacker: atk, defender: def, skill: sectSword, roll: 15 });
  assert.strictEqual(res.allowed, true);
  assert.strictEqual(res.targetNextHp, 0);
  assert.strictEqual(res.targetNextStatus, '重伤垂危');
}

// 6. 普通「馆传」招式若自己悟出了「意」，同境总修正依然稳压死背「脉传·拙」的对手；玄门使常规招式耗气归0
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

console.log('[PASS] combat_resolver.js: 6/6 13-realm 100/100 tests passed.');
