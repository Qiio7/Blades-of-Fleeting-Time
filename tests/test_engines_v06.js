'use strict';
const assert = require('assert');
const rg = require('../src/engine/rumor_snapshot_engine');

rg.resetRuntimeState();

const mockPool = {
  chars: [
    { name: '李雾月', prov: '江南', faction: '素月医庐', spot: '素月医庐', text: '听说素月医庐的白发女大夫傍晚去河埠收药。' },
    { name: '已逝旧人', prov: '江南', faction: '某派', spot: '姑苏', text: '不应出现的亡者传闻。' },
  ],
  stories: [
    { name: '红轿冥婚夜', prov: '江南', hookTitle: '江南奇闻', text: '枫林古渡残月夜常有无人红轿经过。' },
    { name: '沧海焚舶_下', prov: '江南', hookTitle: '海舶续闻', text: '海舶后续风声。' },
  ],
};

const baseStat = {
  所在: { 州: '江南', 具体地点: '姑苏府·平江坊茶肆', 环境: '细雨微凉' },
  交锋: { 是否交锋: false },
  人物: {
    '已逝旧人': { 生死: '已死', 在场: false },
  },
  江湖: {
    剧情线: { 当前: '', 已完成: [], 结局记录: {} },
  },
};

// Gate 1: Blocked during active storyline!
const activeSt = JSON.parse(JSON.stringify(baseStat));
activeSt.江湖.剧情线.当前 = '素月看诊趣';
assert.strictEqual(rg.pickEligibleRumor(activeSt, { customPool: mockPool }), null);

// Gate 2: Blocked during combat!
const combatSt = JSON.parse(JSON.stringify(baseStat));
combatSt.交锋.是否交锋 = true;
assert.strictEqual(rg.pickEligibleRumor(combatSt, { customPool: mockPool }), null);

// Gate 3: Blocked in wilderness snow cave!
const wildSt = JSON.parse(JSON.stringify(baseStat));
wildSt.所在.具体地点 = '秦川·深山雪洞';
wildSt.所在.环境 = '风雪呼啸';
assert.strictEqual(rg.pickEligibleRumor(wildSt, { customPool: mockPool }), null);

// Gate 4: Blocked when context budget is in leanMode!
assert.strictEqual(rg.pickEligibleRumor(baseStat, { customPool: mockPool, leanMode: true }), null);

// Multi-volume dependency gate + dead NPC exclusion check:
// Even with 沧海焚舶_上 marked 失手断线, 沧海焚舶_下 MUST NOT be picked, and 已逝旧人 MUST NOT be picked!
const depSt = JSON.parse(JSON.stringify(baseStat));
depSt.江湖.剧情线.已完成 = ['沧海焚舶_上'];
depSt.江湖.剧情线.结局记录 = { '沧海焚舶_上': '失手断线' };
for (let i = 0; i < 20; i++) {
  const p = rg.pickEligibleRumor(depSt, { customPool: mockPool, rng: () => (i % 10) / 10 });
  assert.ok(p);
  assert.notStrictEqual(p.id, 'char_已逝旧人');
  assert.notStrictEqual(p.id, 'story_沧海焚舶_下');
}

// Cooldown enforcement via buildPreTurnRumorFact:
// First idle town turn fires -> next 3 turns MUST stay silent -> 4th fires again!
const fact1 = rg.buildPreTurnRumorFact(baseStat, { customPool: mockPool, rng: () => 0.0 });
assert.ok(fact1.includes('<engine_rumor_fact>'));
assert.ok(fact1.includes('<rumor_slip>'));
assert.strictEqual(rg.getRecentRumors().length, 1);

assert.strictEqual(rg.buildPreTurnRumorFact(baseStat, { customPool: mockPool }), '');
assert.strictEqual(rg.buildPreTurnRumorFact(baseStat, { customPool: mockPool }), '');
assert.strictEqual(rg.buildPreTurnRumorFact(baseStat, { customPool: mockPool }), '');
const fact2 = rg.buildPreTurnRumorFact(baseStat, { customPool: mockPool, rng: () => 0.0 });
assert.ok(fact2.includes('<rumor_slip>'));
assert.strictEqual(rg.getRecentRumors().length, 2);

// Floor Snapshot save & rollback restore
rg.saveFloorSnapshot(10, { 主角: { 银两: 3000 } });
rg.saveFloorSnapshot(11, { 主角: { 银两: 1200 } });
const snap10 = rg.restoreFloorSnapshot(10);
assert.strictEqual(snap10.主角.银两, 3000);
assert.strictEqual(rg.listSnapshots().length, 2);

// Context Budget Guard
const okBud = rg.evaluateContextBudget([{ message: 'a'.repeat(5000) }]);
assert.strictEqual(okBud.status, 'ok');
assert.strictEqual(okBud.leanMode, false);
const leanBud = rg.evaluateContextBudget([{ message: 'a'.repeat(80000) }]);
assert.strictEqual(leanBud.status, 'lean');
assert.strictEqual(leanBud.leanMode, true);

console.log('[PASS] engines v0.6.0: 不由己 4-Gate Rumor Engine + Multi-Vol Dep + Cooldown + Floor Snapshot + Context Budget Guard all passed!');
