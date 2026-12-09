'use strict';
const assert = require('assert');
const cultEng = require('../src/engine/cultivation_wuji_engine');
const combatAuto = require('../src/engine/combat_auto_engine');
const econEng = require('../src/engine/economy_livelihood_engine');

// === 1. 自创武功 (Custom Martial Art Creation) ===
const st = {
  时序: { 年: 2, 月: 4, 日: 3, 时辰: '申', 节气: '谷雨' },
  所在: { 州: '江南', 具体地点: '姑苏府·平江坊瓦市', 环境: '春雨微凉' },
  主角: {
    姓名: '沈清舟',
    境界: { 境: 3, 阶段: '无' },
    气血: { 当前: 100, 上限: 100 },
    真气: { 当前: 100, 上限: 100 },
    银两: 5000,
    武学: { 运劲与玄经: {}, 招式: {}, 身法: {}, 秘艺: {} },
    悟机: { 当前: 70, 保底计数: 0 },
    待报突破: [],
    营生: {},
    伤势: [],
  },
  行囊: {},
  人物: {
    '赵铁手': { 在场: true, 生死: '存活', 境界: { 境: 4, 阶段: '无' }, 伤势: [] },
  },
  交锋: { 是否交锋: false },
  江湖: { 天下大势: '承平暗涌' },
};

// Reject unsupported 道传
const badTier = cultEng.createCustomArt(st, { name: '万道归元剑', lineage: '道传' });
assert.strictEqual(badTier.ok, false);

// 脉传 -> 12 悟机 -> creator starts at 灵
const cMai = cultEng.createCustomArt(st, { name: '听雨断流剑', cat: '招式', style: '剑', lineage: '脉传', essence: '雨声藏锋' });
assert.strictEqual(cMai.ok, true);
assert.strictEqual(cMai.spentWuji, 12);
assert.strictEqual(cMai.initProf, '灵');
assert.strictEqual(st.主角.武学.招式['听雨断流剑'].领悟度, '灵');

// 蕴意 -> 20 悟机 -> creator starts at 意
const cYun = cultEng.createCustomArt(st, { name: '孤鸿照雪步', cat: '身法', style: '脱身', lineage: '蕴意' });
assert.strictEqual(cYun.ok, true);
assert.strictEqual(cYun.spentWuji, 20);
assert.strictEqual(cYun.initProf, '意');
assert.strictEqual(st.主角.武学.身法['孤鸿照雪步'].领悟度, '意');

// 心传 -> 36 悟机 -> creator starts at 心 (even at 三生!)
const cXin = cultEng.createCustomArt(st, { name: '青萍斩月剑', cat: '招式', style: '剑', lineage: '心传', essence: '随心化月' });
assert.strictEqual(cXin.ok, true);
assert.strictEqual(cXin.spentWuji, 36);
assert.strictEqual(cXin.initProf, '心');
assert.strictEqual(st.主角.武学.招式['青萍斩月剑'].领悟度, '心');
assert.strictEqual(st.主角.悟机.当前, 2); // 70 - 12 - 20 - 36 = 2

// === 2. Engine 06: Combat Auto-Resolver & Genius Bonus ===
const combatFact = combatAuto.buildPreTurnCombatFact(st, '我拔出长剑使出青萍斩月剑劈向赵铁手！', () => 14);
assert.ok(combatFact.includes('<engine_combat_verdict>'));
assert.ok(combatFact.includes('青萍斩月剑（心传·心）'));
assert.ok(combatFact.includes('赵铁手'));

// No false trigger on peaceful dialogue or negated combat
const noCombat = combatAuto.buildPreTurnCombatFact(st, '我坐下来慢慢喝了口龙井茶，问掌柜近来风声。');
assert.strictEqual(noCombat, '');
assert.strictEqual(combatAuto.buildPreTurnCombatFact(st, '我绝不动手，也没有拔剑劈向赵铁手。'), '');

// === 3. Engine 07: Dual-Track Casino + Scene Gating + Market + Livelihoods ===
// 3a. Visiting casino to investigate (NO bet) or negated bet -> COMPLETELY SILENT!
const silentCasino = econEng.buildPreTurnEconomyFact(st, '我走进赌坊角落，压低声音向眼线打听黑风寨下落。');
assert.strictEqual(silentCasino, '');
assert.strictEqual(econEng.buildPreTurnEconomyFact(st, '我绝不押大二两，也不想押镖。'), '');

// 3b. Explicit bet in town -> seamless true-RNG roll & real silver update!
const betFact = econEng.buildPreTurnEconomyFact(st, '我掏出二两银子拍在桌上：庄家，押大！', () => 0.8); // dice 5,5,5? Wait 0.8*6+1=5 -> triple! Let's check 0.6 -> 4,4,4; use deterministic sequence
let seq = [0.7, 0.8, 0.9]; // 5, 5, 6 -> sum 16 (big, not triple) -> WIN +2000!
let idx = 0;
st.主角.银两 = 5000;
const winFact = econEng.buildPreTurnEconomyFact(st, '我掏出二两银子拍在桌上，押大！', () => seq[idx++ % 3]);
assert.ok(winFact.includes('瓦市赌坊·真随机无感裁决'));
assert.ok(winFact.includes('5-5-6'));
assert.strictEqual(st.主角.银两, 7000);

// 3c. Insufficient silver anti-cheat block
const brokeFact = econEng.buildPreTurnEconomyFact(st, '我拍出十两银子押小！', () => 0.5);
assert.ok(brokeFact.includes('账面核验'));
assert.ok(brokeFact.includes('拒注'));
assert.strictEqual(st.主角.银两, 7000);

// 3d. Scene gating in wilderness / combat blocks casino & market!
const wildStat = JSON.parse(JSON.stringify(st));
wildStat.所在.具体地点 = '秦川·深山雪洞';
wildStat.所在.环境 = '风雪呼啸';
assert.strictEqual(econEng.checkSceneGate(wildStat, 'casino').ok, false);
assert.strictEqual(econEng.buyMarketItem(wildStat, '金疮药', 350, 1).ok, false);

// 3e. Market buy & sell in town
const quotes = econEng.getMarketQuotes(st);
const localGood = quotes.quotes.find(q => q.isLocal);
assert.ok(localGood);
const buyRes = econEng.buyMarketItem(st, localGood.name, localGood.buyWen, 1);
assert.strictEqual(buyRes.ok, true);
assert.strictEqual(st.行囊[localGood.name].数量, 1);
const sellRes = econEng.sellMarketItem(st, localGood.name, localGood.sellWen, 1);
assert.strictEqual(sellRes.ok, true);
assert.strictEqual(st.行囊[localGood.name], undefined);

// 3f. Seamless livelihood grounding + road omen
const escortFact = econEng.buildPreTurnEconomyFact(st, '我准备接镖押镖前往杭州。', () => 0.2);
assert.ok(escortFact.includes('营生行情锚定'));
assert.ok(escortFact.includes('暗骰路途风波签'));

console.log('[PASS] engines v0.5.0: Custom Art (5/12/20/36 instant mastery) + Combat Auto-Resolver + Dual-Track Casino/Market/Livelihoods all passed!');
