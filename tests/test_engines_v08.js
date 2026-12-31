'use strict';
const assert = require('assert');
const wsEng = require('../src/engine/world_situation_engine');
const econEng = require('../src/engine/economy_livelihood_engine');

wsEng.resetRuntimeState();

// 1. Calm spring in Xiangzhou -> 承平暗涌 & ZERO token injection!
const calmStat = {
  时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰' },
  所在: { 州: '襄州', 具体地点: '襄阳府·玉华集' },
  江湖: { 天下大势: '承平暗涌', 剧情线: { 当前: '', 已完成: [], 结局记录: {} } },
  人物: {},
};
const calmEval = wsEng.evaluateSituation(calmStat);
assert.strictEqual(calmEval.derivedTrend, '承平暗涌');
assert.strictEqual(wsEng.buildPreTurnSituationFact(calmStat), '', 'Calm province under 承平暗涌 must inject 0 tokens');

// 2. Autumn raid season + 暗放苍狼 + 赤草狼烟外堡陷落 -> automatic shift to 北疆告急 / 烽火南燃 + Gazette!
const warStat = {
  时序: { 年: 2, 月: 10, 日: 5, 时辰: '未' },
  所在: { 州: '燕云', 具体地点: '苍梧·绝尘镇' },
  江湖: {
    天下大势: '承平暗涌',
    剧情线: {
      当前: '',
      已完成: ['武成秋闱大比', '赤草狼烟'],
      结局记录: { '武成秋闱大比': '暗放苍狼', '赤草狼烟': '外堡陷落' },
    },
  },
  人物: {},
};
const settled = wsEng.settleTurnSituation(warStat);
assert.strictEqual(settled.shifted, true);
assert.strictEqual(warStat.江湖.天下大势, '烽火南燃');
const warFact = wsEng.buildPreTurnSituationFact(warStat);
assert.ok(warFact.includes('<engine_world_situation>'));
assert.ok(warFact.includes('<jianghu_gazette>'));
assert.ok(warFact.includes('战火'));
// Strict anti-omniscience: NEVER leak 蛰龙会 / 公子阙 / 李空厌 / 曹寂 before 龙首开面局!
for (const secret of ['蛰龙会', '公子阙', '李空厌', '沈知白', '曹寂']) {
  assert.strictEqual(warFact.includes(secret), false, `Must NEVER leak secret ${secret}`);
}
// Province war multiplier integrates with Engine 07
assert.ok(wsEng.getProvincePriceFactor(warStat, '燕云') >= 1.3);

// 3. Heroic stabilization: 血谏削藩 + 守住外堡 + 雪夜斩龙 + 慈宁丹案平息 -> 暂定乾坤!
wsEng.resetRuntimeState();
const peaceStat = {
  时序: { 年: 2, 月: 5, 日: 12, 时辰: '巳' },
  所在: { 州: '汴京', 具体地点: '开封府·相国寺' },
  江湖: {
    天下大势: '承平暗涌',
    剧情线: {
      当前: '',
      已完成: ['赤草狼烟', '御街弹藩录', '慈宁丹案', '龙首开面局'],
      结局记录: {
        '赤草狼烟': '守住外堡',
        '御街弹藩录': '血谏削藩',
        '慈宁丹案': '水落石出',
        '龙首开面局': '雪夜斩龙',
      },
    },
  },
  人物: { '李空厌': { 生死: '已死' } },
};
const peaceRes = wsEng.settleTurnSituation(peaceStat);
assert.strictEqual(peaceRes.shifted, true);
assert.strictEqual(peaceStat.江湖.天下大势, '暂定乾坤');
const digest = wsEng.getPublicDigest(peaceStat);
assert.strictEqual(digest.trend, '暂定乾坤');
assert.strictEqual(digest.shadowLabel, '阴霾渐散');

// 4. v4.0.5 regression: ratchet unlocked! Previously 北疆告急 MUST recover back to 暂定乾坤 after heroic stabilization!
wsEng.resetRuntimeState();
const ratchetStat = {
  时序: { 年: 2, 月: 5, 日: 12, 时辰: '巳' },
  所在: { 州: '汴京', 具体地点: '开封府·相国寺' },
  江湖: {
    天下大势: '北疆告急',
    剧情线: {
      当前: '',
      已完成: ['赤草狼烟', '御街弹藩录', '慈宁丹案', '龙首开面局'],
      结局记录: {
        '赤草狼烟': '守住外堡',
        '御街弹藩录': '血谏削藩',
        '慈宁丹案': '水落石出',
        '龙首开面局': '雪夜斩龙',
      },
    },
  },
  人物: { '李空厌': { 生死: '已死' } },
};
const recoverRes = wsEng.settleTurnSituation(ratchetStat);
assert.strictEqual(recoverRes.shifted, true, '北疆告急 must recover after war/court/shadow are resolved');
assert.strictEqual(ratchetStat.江湖.天下大势, '暂定乾坤');

console.log('[PASS] engines v0.8.0: Engine 10 World Situation (North War / Court Balance / Anti-Spoiler Shadow / Ratchet Unlock / Auto-Trend & Gazette) all passed!');
