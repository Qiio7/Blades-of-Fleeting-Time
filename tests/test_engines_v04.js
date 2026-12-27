'use strict';
const assert = require('assert');
const truth = require('../src/engine/static_truth');
const timeEng = require('../src/engine/time_calendar_engine');
const cultEng = require('../src/engine/cultivation_wuji_engine');

// === 1. Static Truth & Dijkstra Multi-Hop Routing ===
const rDirect = truth.findShortestRoute('襄州', '江南', 'foot');
assert.strictEqual(rDirect.reachable, true);
assert.deepStrictEqual(rDirect.path, ['襄州', '江南']);
assert.strictEqual(rDirect.daysFoot, 9);
assert.strictEqual(rDirect.daysHorse, 5);

const rMulti = truth.findShortestRoute('汴京', '东越', 'horse');
assert.strictEqual(rMulti.reachable, true);
assert.strictEqual(rMulti.path[0], '汴京');
assert.strictEqual(rMulti.path[rMulti.path.length - 1], '东越');
assert.strictEqual(rMulti.daysHorse, 10); // 汴京->襄州(4) + 襄州->东越(6) = 10d
assert.strictEqual(rMulti.estCostWen, 2600);

// === 2. Time Engine: Zi-hour rollover, Chinese numerals, birthday age-up, route fact + negation guard ===
const parsed = timeEng.parseSceneCard('<scene_card>元狩二年三月廿五 · 亥时｜谷雨｜夜｜细雨｜襄州·玉华集｜自由游历</scene_card>');
assert.deepStrictEqual({ y: parsed.年, m: parsed.月, d: parsed.日, s: parsed.时辰, p: parsed.州 }, { y: 2, m: 3, d: 25, s: '亥', p: '襄州' });

const advZi = timeEng.advanceTime({ 年: 2, 月: 3, 日: 25, 时辰: '亥', 出生月: 4 }, { addShichen: 1 });
assert.strictEqual(advZi.nextTime.日, 26);
assert.strictEqual(advZi.nextTime.时辰, '子');
assert.strictEqual(advZi.agedUp, 0);

const advBday = timeEng.advanceTime({ 年: 2, 月: 3, 日: 28, 时辰: '辰', 出生月: 4 }, { addDays: 5 });
assert.strictEqual(advBday.nextTime.月, 4);
assert.strictEqual(advBday.nextTime.日, 3);
assert.strictEqual(advBday.agedUp, 1);

const routeStat = { 时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰' }, 所在: { 州: '襄州' } };
assert.strictEqual(timeEng.buildPreTurnFact(routeStat, '我准备骑马动身前往东越查案。').includes('最短路线'), false);
const fact = timeEng.buildPreTurnFact(routeStat, '我已骑马启程前往东越查案。');
assert.ok(fact.includes('自襄州往东越最短路线'));
assert.ok(fact.includes('骑马需 6 日'));
assert.ok(fact.includes('真武与玉真观开山招生'));

// Owned mount speed discount in Engine 04
const mountedStat = {
  时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰' },
  所在: { 州: '襄州' },
  主角: { 坐骑与伴兽: { 名称: '塞外名驹', 类别: '良驹', 品阶: '名驹', 脚力减免: 45, 体况: '充盈' } },
};
const mFact = timeEng.buildPreTurnFact(mountedStat, '我已骑马启程前往东越查案。');
assert.ok(mFact.includes('若乘自有「塞外名驹」') && mFact.includes('实需 3 日'), 'Owned mount must discount travel days');

// Negation guard: "我不想前往东越" must NOT trigger route intent
assert.strictEqual(timeEng.detectTravelIntent('我不想前往东越，也不打算启程去汴京。', '襄州'), null);

// v3.6.5 regression: 《流年鉴》 echo scene gate + per-season dedup + 2-day plot aftermath delay
for (const nonTown of ['襄州·真武山玉真观', '汴京·皇宫慈宁宫', '江南·四照书院']) {
  const blocked = timeEng.buildPreTurnFact(
    { 时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰' }, 所在: { 州: nonTown.slice(0, 2), 具体地点: nonTown }, 交锋: { 是否交锋: false } },
    '与师长闲谈。'
  );
  assert.strictEqual(blocked.includes('<engine_jianghu_echo>'), false, `Must suppress echo in ${nonTown}`);
}
const echoKeys = [];
const teaFact = timeEng.buildPreTurnFact(
  { 时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰' }, 所在: { 州: '襄州', 具体地点: '襄阳府·玉华集茶肆' }, 交锋: { 是否交锋: false } },
  '喝碗茶。',
  { seenEchoKeys: new Set(), outEchoKeys: echoKeys }
);
assert.ok(teaFact.includes('<engine_jianghu_echo>') && echoKeys.includes('fy:2:3'), 'First spring echo in tea house must fire once');
const teaFactDup = timeEng.buildPreTurnFact(
  { 时序: { 年: 2, 月: 3, 日: 2, 时辰: '午' }, 所在: { 州: '襄州', 具体地点: '襄阳府·玉华集茶肆' }, 交锋: { 是否交锋: false } },
  '再喝一碗。',
  { seenEchoKeys: new Set(echoKeys) }
);
assert.strictEqual(teaFactDup.includes('<engine_jianghu_echo>'), false, 'Same season echo must NOT repeat');
const absDayStart = (2 - 1) * 360 + (3 - 1) * 30 + 10;
for (const d of [10, 11]) {
  const earlyEcho = timeEng.buildPreTurnFact(
    { 时序: { 年: 2, 月: 3, 日: d, 时辰: '午' }, 所在: { 州: '襄州', 具体地点: '襄阳府·玉华集茶肆' }, 江湖: { 剧情线: { 已完成: ['玉华血药劫'], 上次结线日: absDayStart } }, 交锋: { 是否交锋: false } },
    '吃面。'
  );
  assert.strictEqual(earlyEcho.includes('玉华血药劫'), false, `Plot aftermath must wait >= 2 days (day=${d})`);
}
const delayedKeys = [];
const delayedEcho = timeEng.buildPreTurnFact(
  { 时序: { 年: 2, 月: 3, 日: 12, 时辰: '午' }, 所在: { 州: '襄州', 具体地点: '襄阳府·玉华集茶肆' }, 江湖: { 剧情线: { 已完成: ['玉华血药劫'], 上次结线日: absDayStart } }, 交锋: { 是否交锋: false } },
  '吃面。',
  { seenEchoKeys: new Set(), outEchoKeys: delayedKeys }
);
assert.ok(delayedEcho.includes('玉华血药劫') && delayedKeys.some(k => k.startsWith('plot:玉华血药劫:')), 'Plot aftermath should fire once after 2 days');

// === 3. Pure Wuji Cultivation Engine: 3/8/15/30 realm-free + 5-turn pity + ZERO regex progress ===
assert.strictEqual(typeof cultEng.advanceProgress, 'undefined', 'Pure Wuji mode must not expose advanceProgress');

const demoStat = {
  主角: {
    境界: { 境: 2, 阶段: '初入' }, // 二生低境奇才！
    武学: {
      招式: {
        '青城松柏剑': { 流派: '剑', 传承: '山传', 领悟度: '拙' },
        '涉泥行': { 流派: '剑', 传承: '馆传', 领悟度: '拙' },
      },
    },
    悟机: { 当前: 0, 保底计数: 0 },
    待报突破: [],
  },
  交锋: { 是否交锋: false },
};

// Regression test for GPT's audit: "他没指点我。" must mutate NOTHING
const beforeSnapshot = JSON.stringify(demoStat);
const noOp = cultEng.settleTurnCultivation(demoStat, '他没指点我。');
assert.strictEqual(noOp.wujiRes, null);
assert.strictEqual(noOp.cleared, 0);
assert.strictEqual(JSON.stringify(demoStat), beforeSnapshot);

// Test 5-turn pity guarantee: 5 misses (roll=0.99) -> 6th guaranteed!
for (let i = 1; i <= 5; i++) {
  const miss = cultEng.evaluateWujiOpportunity(demoStat, { kind: '偶有所得', rng: () => 0.99 });
  assert.strictEqual(miss.granted, false);
  assert.strictEqual(miss.pity, i);
}
const pityHit = cultEng.evaluateWujiOpportunity(demoStat, { kind: '偶有所得', rng: () => 0.99 });
assert.strictEqual(pityHit.granted, true);
assert.strictEqual(pityHit.guaranteed, true);
assert.strictEqual(demoStat.主角.悟机.当前, 1);
assert.strictEqual(demoStat.主角.悟机.保底计数, 0);

// Pure 3 / 8 / 15 / 30 realm-free genius breakthrough test (even at 境 2 = 二生, zero progress bar!)
assert.strictEqual(cultEng.attemptBreakthrough(demoStat, '招式', '青城松柏剑').ok, false); // only 1 wuji < 3
demoStat.主角.悟机.当前 = 3;
const bk1 = cultEng.attemptBreakthrough(demoStat, '招式', '青城松柏剑');
assert.strictEqual(bk1.ok, true);
assert.strictEqual(bk1.newProf, '灵');
assert.strictEqual(bk1.spentWuji, 3);
assert.strictEqual(demoStat.主角.悟机.当前, 0);

demoStat.主角.悟机.当前 = 11;
assert.strictEqual(cultEng.attemptBreakthrough(demoStat, '招式', '青城松柏剑').ok, false);
demoStat.主角.悟机.当前 = 72; // 馆/山/脉/朝: 12 (灵→意) + 24 (意→心) + 36 (心→道)
const bk2 = cultEng.attemptBreakthrough(demoStat, '招式', '青城松柏剑');
assert.strictEqual(bk2.ok, true);
assert.strictEqual(bk2.newProf, '意');
assert.strictEqual(bk2.spentWuji, 12);

const bk3 = cultEng.attemptBreakthrough(demoStat, '招式', '青城松柏剑');
assert.strictEqual(bk3.ok, true);
assert.strictEqual(bk3.newProf, '心');
assert.strictEqual(bk3.spentWuji, 24);

const bk4 = cultEng.attemptBreakthrough(demoStat, '招式', '青城松柏剑');
assert.strictEqual(bk4.ok, true);
assert.strictEqual(bk4.newProf, '道');
assert.strictEqual(bk4.spentWuji, 36);
assert.strictEqual(demoStat.主角.悟机.当前, 0);

// Pending prompt block & auto-clear after AI outputs <proficiency_panel>
const pendingBlock = cultEng.buildPendingPromptBlock(demoStat);
assert.ok(pendingBlock.includes('青城松柏剑'));
const settled = cultEng.settleTurnCultivation(
  demoStat,
  '<proficiency_panel>[招式|青城松柏剑][领悟跨度|心 → 道][破招契机|...][旁观评语|...][招式蜕变|...]</proficiency_panel>'
);
assert.strictEqual(settled.cleared, 4);
assert.strictEqual(demoStat.主角.待报突破.length, 0);

// Rest recovery & consistency audit checks (Pillar 4)
const restSd = {
  时序: { 年: 2, 月: 3, 日: 5, 时辰: '亥', 刻: 1, 节气: '惊蛰', 出生月: 3 },
  所在: { 州: '襄州', 具体地点: '均州客栈' },
  主角: {
    姓名: '戚南烛',
    银两: 2500.6,
    气血: { 当前: 40, 上限: 100 },
    真气: { 当前: 20, 上限: 100 },
    经脉: { 状态: '虚浮岔脉', 受损处: [] },
    伤势: [{ 名称: '肩头刀创', 类别: '外伤', 严重度: '重伤', 已处理: false }],
    生死: '存活',
  },
  交锋: { 是否交锋: false, 回合: 0 },
  人物: {},
};
// Untreated heavy injury must cap HP recovery at 70 even after 6 shichen of sleep
const restMsg = timeEng.settleRestRecovery(restSd, '回客栈打坐调息并安睡至天明。', 6);
assert.ok(restMsg.includes('气血 +30') && restMsg.includes('未愈重伤封顶') && restMsg.includes('经脉虚浮已调匀归畅'), `Unexpected rest recovery: ${restMsg}`);
assert.strictEqual(restSd.主角.气血.当前, 70, 'Untreated heavy injury must cap HP at 70');
assert.strictEqual(restSd.主角.真气.当前, 100, '6 shichen meditation should refill qi');
assert.strictEqual(restSd.主角.经脉.状态, '通畅', 'Meditation >= 4 shichen should clear 虚浮岔脉');
// Negated rest must not trigger
const negRest = timeEng.settleRestRecovery({ ...restSd, 主角: { ...restSd.主角, 气血: { 当前: 50, 上限: 100 } } }, '一整夜未眠，不敢合眼守到天亮。', 4);
assert.strictEqual(negRest, '', 'Negated sleep must not trigger rest recovery');
// Audit warnings detect fractional silver + combat-ended-not-cleared
const warns = timeEng.auditTurnConsistency({ ...restSd, 交锋: { 是否交锋: true, 回合: 2 } }, '双方各自收手，收剑入鞘罢手言和。');
assert.ok(warns.some(w => w.includes('银两')) && warns.some(w => w.includes('是否交锋')), `Expected audit warnings, got: ${JSON.stringify(warns)}`);

console.log('[PASS] engines v0.4/v0.6.1: Dijkstra routing + negation guard + pure 3/8/15/30 Wuji + rest recovery & audit all passed!');
