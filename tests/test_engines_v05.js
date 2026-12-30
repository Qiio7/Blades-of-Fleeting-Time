'use strict';
const assert = require('assert');
const cultEng = require('../src/engine/cultivation_wuji_engine');
const combatAuto = require('../src/engine/combat_auto_engine');
const econEng = require('../src/engine/economy_livelihood_engine');
const timeEng = require('../src/engine/time_calendar_engine');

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

// 连续破招不设每日或单幕次数限制，悟机按传承前辈所录深度分层扣除
st.主角.悟机.当前 = 80;
st.主角.武学.招式['测例刀法'] = { 传承: '脉传', 领悟度: '拙' };
st.主角.武学.招式['测例身法'] = { 传承: '馆传', 领悟度: '拙' };
const firstArtBreak = cultEng.attemptBreakthrough(st, '招式', '测例刀法');
const secondArtBreak = cultEng.attemptBreakthrough(st, '招式', '测例身法');
assert.strictEqual(firstArtBreak.ok, true);
assert.strictEqual(secondArtBreak.ok, true);
assert.strictEqual(st.主角.悟机.当前, 74);
assert.strictEqual(st.主角.武学.招式['测例刀法'].领悟度, '灵');
assert.strictEqual(st.主角.武学.招式['测例身法'].领悟度, '灵');

// 传承破招阶梯验证：馆/山/脉/朝统一 12→意、24→心；蕴意 8→意、20→心；心传 8→意、15→心；所有武学统一 36→道
assert.strictEqual(cultEng.getBreakthroughWujiCost('拙', '馆传', '招式'), 3);
assert.strictEqual(cultEng.getBreakthroughWujiCost('灵', '蕴意', '招式'), 8);
assert.strictEqual(cultEng.getBreakthroughWujiCost('灵', '心传', '招式'), 8);
assert.strictEqual(cultEng.getBreakthroughWujiCost('灵', '脉传', '招式'), 12);
assert.strictEqual(cultEng.getBreakthroughWujiCost('灵', '朝传', '招式'), 12);
assert.strictEqual(cultEng.getBreakthroughWujiCost('灵', '馆传', '招式'), 12);
assert.strictEqual(cultEng.getBreakthroughWujiCost('灵', '山传', '招式'), 12);
assert.strictEqual(cultEng.getBreakthroughWujiCost('意', '心传', '招式'), 15);
assert.strictEqual(cultEng.getBreakthroughWujiCost('意', '蕴意', '招式'), 20);
assert.strictEqual(cultEng.getBreakthroughWujiCost('意', '脉传', '招式'), 24);
assert.strictEqual(cultEng.getBreakthroughWujiCost('意', '朝传', '招式'), 24);
assert.strictEqual(cultEng.getBreakthroughWujiCost('意', '馆传', '招式'), 24);
assert.strictEqual(cultEng.getBreakthroughWujiCost('意', '山传', '招式'), 24);
for (const lin of ['馆传', '山传', '脉传', '朝传', '蕴意', '心传']) {
  assert.strictEqual(cultEng.getBreakthroughWujiCost('心', lin, '招式'), 36, `${lin} 心→道 must be unified at 36`);
}
const maiToYi = cultEng.attemptBreakthrough(st, '招式', '测例刀法');
assert.strictEqual(maiToYi.ok, true);
assert.strictEqual(maiToYi.spentWuji, 12, '脉传 灵→意 must cost 12 Wuji');
const guanToYi = cultEng.attemptBreakthrough(st, '招式', '测例身法');
assert.strictEqual(guanToYi.ok, true);
assert.strictEqual(guanToYi.spentWuji, 12, '馆传 灵→意 must cost 12 Wuji');

// 三生无法越级自创 脉传 / 蕴意 / 心传，但可自创馆/山传（二生+1灵）
st.主角.悟机.当前 = 90;
assert.strictEqual(cultEng.createCustomArt(st, { name: '越级心传剑', lineage: '心传' }).ok, false, '三生 must NOT create 心传');
assert.strictEqual(cultEng.createCustomArt(st, { name: '越级蕴意步', lineage: '蕴意' }).ok, false, '三生 must NOT create 蕴意');
assert.strictEqual(cultEng.createCustomArt(st, { name: '越级脉传剑', lineage: '脉传' }).ok, false, '三生 must NOT create 脉传');
const cShan = cultEng.createCustomArt(st, { name: '松风点苍剑', cat: '招式', style: '剑', lineage: '山传', essence: '松风徐掠' });
assert.strictEqual(cShan.ok, true);
assert.strictEqual(cShan.spentWuji, 5);
assert.strictEqual(cShan.initProf, '灵');

// 五生 + 1 灵 -> 可自创脉传（耗 12 → 灵）
st.主角.境界 = { 境: 5, 阶段: '稳固' };
const cMai = cultEng.createCustomArt(st, { name: '听雨断流剑', cat: '招式', style: '剑', lineage: '脉传', essence: '雨声藏锋' });
assert.strictEqual(cMai.ok, true);
assert.strictEqual(cMai.spentWuji, 12);
assert.strictEqual(cMai.initProf, '灵');
assert.strictEqual(st.主角.武学.招式['听雨断流剑'].领悟度, '灵');
assert.strictEqual(st.主角.武学.招式['听雨断流剑'].耗气, 12);

// 七生 + 2 意 -> 可自创蕴意（耗 20 → 初成入「灵」，不再一步送满）
st.主角.境界 = { 境: 7, 阶段: '初入' };
const cYun = cultEng.createCustomArt(st, { name: '孤鸿照雪步', cat: '身法', style: '脱身', lineage: '蕴意', essence: '借雪风三折脱身，足印浅而无声' });
assert.strictEqual(cYun.ok, true);
assert.strictEqual(cYun.spentWuji, 20);
assert.strictEqual(cYun.initProf, '灵');
assert.strictEqual(st.主角.武学.身法['孤鸿照雪步'].领悟度, '灵');
assert.strictEqual(st.主角.武学.身法['孤鸿照雪步'].路数, '借雪风三折脱身，足印浅而无声');

const cMiyi = cultEng.createCustomArt(st, { name: '听泉暗针', cat: '秘艺', style: '暗器', lineage: '脉传', essence: '借水声掩针芒，专封肘腕气门' });
assert.strictEqual(cMiyi.ok, true);
assert.strictEqual(st.主角.武学.秘艺['听泉暗针'].路数, '借水声掩针芒，专封肘腕气门');
st.主角.悟机.当前 += cMiyi.spentWuji; // keep downstream Wuji assertion intact

// 自创玄经 120 字描述不截断校验（使用独立副本）
{
  const xjSt = JSON.parse(JSON.stringify(st));
  xjSt.主角.境界 = { 境: 8, 阶段: '圆满' };
  xjSt.主角.悟机.当前 = 60;
  xjSt.主角.武学.运劲与玄经['太和'] = { 类别: '运劲', 领悟度: '意', 特质: '调和' };
  xjSt.主角.武学.招式['松风点苍剑'].领悟度 = '意';
  xjSt.主角.武学.招式['听雨断流剑'].领悟度 = '意';
  xjSt.主角.武学.招式['测例刀法'].领悟度 = '心';
  const longPh = '玄气初动时'.repeat(23); // 115 chars (>70, <=120)
  const longFl = '寒意反噬脉'.repeat(23); // 115 chars (>80, <=120)
  const cXj = cultEng.createCustomXuanjing(xjSt, { name: '霜渊长歌', aspect: '秋霜', phenomenon: longPh, flaw: longFl });
  assert.strictEqual(cXj.ok, true);
  assert.ok(xjSt.主角.武学.运劲与玄经['霜渊长歌'].特质.includes(longPh), 'Xuanjing phenomenon up to 120 chars must not be truncated');
  assert.ok(xjSt.主角.武学.运劲与玄经['霜渊长歌'].特质.includes(longFl), 'Xuanjing flaw up to 120 chars must not be truncated');
}

// 八生圆满 + 2 意 1 心 -> 可自创心传（耗 36 → 初成入「意」，耗气 30 对齐心传档位）
st.主角.境界 = { 境: 8, 阶段: '圆满' };
assert.strictEqual(cultEng.createCustomArt(st, { name: '青萍斩月剑', cat: '招式', style: '剑', lineage: '心传' }).ok, false, 'Without 1 心 art, 心传 must be blocked');
st.主角.武学.招式['测例刀法'].领悟度 = '心';
const cXin = cultEng.createCustomArt(st, { name: '青萍斩月剑', cat: '招式', style: '剑', lineage: '心传', essence: '随心化月' });
assert.strictEqual(cXin.ok, true);
assert.strictEqual(cXin.spentWuji, 36);
assert.strictEqual(cXin.initProf, '意');
assert.strictEqual(st.主角.武学.招式['青萍斩月剑'].领悟度, '意');
assert.strictEqual(st.主角.武学.招式['青萍斩月剑'].耗气, 30);
assert.strictEqual(st.主角.悟机.当前, 17); // 90 - 5 - 12 - 20 - 36 = 17
// 再花 15 悟机把自创心传磨入「心」
const xinToXin = cultEng.attemptBreakthrough(st, '招式', '青萍斩月剑');
assert.strictEqual(xinToXin.ok, true);
assert.strictEqual(xinToXin.spentWuji, 15);
assert.strictEqual(st.主角.武学.招式['青萍斩月剑'].领悟度, '心');
assert.strictEqual(st.主角.悟机.当前, 2);
st.主角.境界 = { 境: 3, 阶段: '无' };

// === 2. Engine 06: Pure True-RNG Dice Pool + Objective Realm Reference (LLM owns foe selection) ===
let diceSeq = [14, 9, 7, 18, 16, 11];
let dIdx = 0;
st.主角.伤势 = [{ 名称: '左肩擦伤', 类别: '外伤', 严重度: '中伤', 程度: '轻伤', 检定减益: 1, 已处理: true }];
const diceFact = combatAuto.buildPreTurnCombatFact(st, '我拔剑迎战赵铁手。', () => diceSeq[dIdx++ % diceSeq.length]);
const silentCombatFact = combatAuto.buildPreTurnCombatFact(st, '我拦下女主拥入怀里，又扶住同伴。', () => diceSeq[dIdx++ % diceSeq.length]);
assert.strictEqual(combatAuto.buildPreTurnCombatFact(st, '我没拔剑，只是在回忆上次交手。'), '');
assert.ok(diceFact.includes('<engine_combat_dice>'));
assert.ok(diceFact.includes('type: pre_turn_dice_pool'));
assert.ok(diceFact.includes('scope: actual_combat_or_sparring_only'));
for (const field of ['rolls_d20:', 'hero_snapshot:', 'present_actors:']) assert.ok(diceFact.includes(field));
assert.ok(diceFact.includes('① 14 | ② 9 | ③ 7（单骰临场浮动 ±6%'));
assert.ok(diceFact.includes('青萍斩月剑（心传·心）'));
assert.ok(diceFact.includes('左肩擦伤(中伤·已包扎)'));
assert.ok(diceFact.includes('赵铁手'));
assert.strictEqual(silentCombatFact, '', 'Intimacy and helping actions must not trigger combat dice');
assert.strictEqual(diceFact.includes('<engine_combat_verdict>'), false, 'Engine 06 must NOT emit hard verdict');
assert.strictEqual(diceFact.includes('敌方：'), false, 'Engine 06 must NEVER assign an enemy');
assert.strictEqual(diceFact.includes('建议实耗'), false, 'Engine 06 must NEVER order HP deduction');
assert.strictEqual(diceFact.includes('[object Object]'), false, 'Engine 06 must NEVER stringify HP objects');
st.主角.伤势 = [];

// Friendly ally or intimate heroine present in stat_data:
// - When NOT in active combat (是否交锋=false), romance/helping actions stay 100% silent.
// - When active combat IS ongoing (是否交锋=true), engine injects neutral pre-calc dice (with 未实际交手则不消耗骰点) and NEVER marks allies as 敌方!
const allyStat = JSON.parse(JSON.stringify(st));
allyStat.交锋 = { 是否交锋: false, 参战方: {} };
allyStat.人物 = {
  雷小宛: { 姓名: '雷小宛', 境界: { 境: 3, 阶段: '稳固' }, 气血: 100, 好感: 13, 情谊: '无', 客观关系: '雇主与镖师', 在场: true, 生死: '存活' },
  李持盈: { 姓名: '李持盈', 境界: { 境: 6, 阶段: '圆满' }, 气血: { 当前: 82, 上限: 100 }, 伤势: [{ 名称: '腕伤', 严重度: '重伤', 程度: '轻伤', 已处理: false }], 好感: 85, 情谊: '倾心', 客观关系: '太后与贴身侍读', 在场: true, 生死: '存活' },
};
const allyDicePeace = combatAuto.buildPreTurnCombatFact(allyStat, '我拦下李持盈拥入怀里，又扶住雷小宛。', () => 12);
assert.strictEqual(allyDicePeace, '', 'Romance and helping actions outside combat must never create combat facts');
allyStat.交锋.是否交锋 = true;
const allyDiceActive = combatAuto.buildPreTurnCombatFact(allyStat, '我顺势护住身侧同伴，凝神戒备。', () => 12);
assert.ok(allyDiceActive.includes('type: active_combat_precalc') && allyDiceActive.includes('未实际交手则不消耗骰点'), 'Active combat must inject neutral pre-calc dice');
assert.strictEqual(allyDiceActive.includes('敌方：'), false, 'Active combat pre-calc must NEVER assign an ally as 敌方');
assert.strictEqual(combatAuto.detectCombatAndTarget(allyStat, '我拔刀迎战'), null, 'detectCombatAndTarget must remain retired');

// === 3. Engine 07: Dual-Track Casino + Scene Gating + Market + Livelihoods ===
// 3a. Visiting casino to investigate (NO bet) or negated bet -> COMPLETELY SILENT!
const silentCasino = econEng.buildPreTurnEconomyFact(st, '我走进赌坊角落，压低声音向眼线打听黑风寨下落。');
assert.strictEqual(silentCasino, '');
assert.strictEqual(econEng.buildPreTurnEconomyFact(st, '我绝不押大二两，也不想押镖。'), '');
const silverBeforeMention = st.主角.银两;
for (const text of ['庄家说押大，我身上有二两银子。', '我记得那天押大二两银子。', '押大二两银子？']) {
  assert.strictEqual(econEng.buildPreTurnEconomyFact(st, text, () => { throw new Error('A mention must not roll'); }), '');
  assert.strictEqual(st.主角.银两, silverBeforeMention);
}

// 3b. Explicit bet in town -> seamless true-RNG roll & real silver update!
const betFact = econEng.buildPreTurnEconomyFact(st, '我掏出二两银子拍在桌上：庄家，押大！', () => 0.8); // dice 5,5,5? Wait 0.8*6+1=5 -> triple! Let's check 0.6 -> 4,4,4; use deterministic sequence
let seq = [0.7, 0.8, 0.9]; // 5, 5, 6 -> sum 16 (big, not triple) -> WIN +2000!
let idx = 0;
st.主角.银两 = 5000;
const winFact = econEng.buildPreTurnEconomyFact(st, '我掏出二两银子拍在桌上，押大！', () => seq[idx++ % 3]);
assert.ok(winFact.includes('瓦市赌坊·已执行下注实算'));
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

// 3f. Only completed or explicitly executed livelihood actions receive numeric grounding
assert.strictEqual(econEng.buildPreTurnEconomyFact(st, '我想去药铺看看，也提到镖局旧事。'), '');
assert.strictEqual(econEng.buildPreTurnEconomyFact(st, '我打算接镖押镖前往杭州。'), '');
assert.strictEqual(econEng.buildPreTurnEconomyFact(st, '假如押镖能赚多少？'), '');
assert.strictEqual(econEng.parseNaturalBet('我不想押大二两银子。'), null);
const escortFact = econEng.buildPreTurnEconomyFact(st, '我已接下镖局委托，押送药材前往杭州。', () => 0.2);
assert.ok(escortFact.includes('营生行情锚定'));
assert.ok(escortFact.includes('路途风波参考'));
assert.ok(escortFact.includes('不代表途中事件已发生'));

// 3g. Route hard facts require an executed travel action, not an intention or mention
assert.strictEqual(timeEng.detectTravelIntent('我想去汴京，改日再说。', '襄州'), null);
assert.strictEqual(timeEng.detectTravelIntent('若前往汴京，应走哪条路？', '襄州'), null);
assert.strictEqual(timeEng.detectTravelIntent('我不打算启程前往汴京。', '襄州'), null);
assert.ok(timeEng.detectTravelIntent('我已启程前往汴京。', '襄州'));
for (const text of ['等明天我去汴京', '我在信里写「我去汴京」', '我去汴京？']) {
  assert.strictEqual(timeEng.detectTravelIntent(text, '襄州'), null);
}
assert.strictEqual(timeEng.detectTravelIntent('我已启程前往东越，顺口提到汴京。', '襄州').target, '东越');
for (const text of ['她说：「现在拔剑迎战！」', '我打算明日拔剑迎战。', '我拔剑迎战？']) {
  assert.strictEqual(combatAuto.buildPreTurnCombatFact(st, text), '');
}

// 4. Economy 1.0: 3-tier market, blackmarket, mounts, beast care, bag equip/elixir/manual
{
  const sd = {
    时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰', 刻: 1, 节气: '清明', 出生月: 3 },
    所在: { 州: '襄州', 具体地点: '均州城内坊市', 环境: '晴', 归属势力: '均州官府' },
    主角: {
      姓名: '测试侠', 性别: '男', 银两: 800000,
      气血: { 当前: 50, 上限: 100 }, 真气: { 当前: 40, 上限: 100 },
      境界: { 境: 6, 阶段: '圆满' },
      武学: { 运劲与玄经: {}, 招式: {}, 身法: {}, 秘艺: {} },
      经脉: { 状态: '虚浮岔脉', 受损处: ['督脉'] },
      手持兵刃: null, 护具衣物: null, 坐骑与伴兽: null,
    },
    行囊: {}, 交锋: { 是否交锋: false },
  };
  const mkt = econEng.getMarketQuotes(sd);
  assert.strictEqual(mkt.mounts.length, 3);
  assert.strictEqual(mkt.blackMarket.length, 4);
  assert.strictEqual(econEng.SHANHAI_BEAST_CODEX.length, 10);

  const bmRes = econEng.buyMount(sd, 'mt_guanzhong');
  assert.ok(bmRes.ok && sd.主角.坐骑与伴兽.名称 === '关中骏马' && sd.主角.坐骑与伴兽.脚力减免 === 30);

  sd.主角.坐骑与伴兽.体况 = '疲惫';
  const cr1 = econEng.careMountOrBeast(sd, 'feed');
  assert.ok(cr1.ok && sd.主角.坐骑与伴兽.体况 === '充盈' && sd.主角.坐骑与伴兽.亲近 === 61);
  const cr2 = econEng.careMountOrBeast(sd, 'armor');
  assert.ok(cr2.ok && sd.主角.坐骑与伴兽.鞍甲 === '精钢护马铠');

  const buyPill = econEng.buyMarketItem(sd, '清脉稳气丸', 35000, 1, '化虚浮岔脉');
  assert.ok(buyPill.ok);
  const usePill = econEng.useBagItem(sd, '清脉稳气丸');
  assert.ok(usePill.ok && sd.主角.经脉.状态 === '通畅' && sd.主角.真气.当前 === 90);

  const buyMan = econEng.buyMarketItem(sd, '《金汤运劲抄本》', 135000, 1, '运劲抄本');
  assert.ok(buyMan.ok);
  const useMan = econEng.useBagItem(sd, '《金汤运劲抄本》');
  assert.ok(useMan.ok && sd.主角.武学.运劲与玄经['金汤'] && sd.主角.武学.运劲与玄经.$meta.extensible === true);

  const buyWpn = econEng.buyMarketItem(sd, '名器·青霜长剑', 260000, 1, '名器长剑');
  assert.ok(buyWpn.ok);
  const useWpn = econEng.useBagItem(sd, '名器·青霜长剑');
  assert.ok(useWpn.ok && sd.主角.手持兵刃.品阶 === '名器' && sd.主角.手持兵刃.伤害修正 === undefined);

  // v3.6.3 regression: 奇珍 / 珍品 equip must map to 名器 (never 寻常) + silent discardBagItem
  sd.行囊['东瀛公卿狩衣'] = { 名称: '东瀛公卿狩衣', 类别: '护具', 品阶: '奇珍', 数量: 1, 效用: '避寒织锦' };
  sd.行囊['冷泉细剑'] = { 名称: '冷泉细剑', 类别: '兵器', 品阶: '珍品', 数量: 1, 效用: '锋利细剑' };
  const eqArm = econEng.useBagItem(sd, '东瀛公卿狩衣');
  assert.ok(eqArm.ok && sd.主角.护具衣物.品阶 === '名器', `Expected 奇珍 armor -> 名器, got ${sd.主角.护具衣物 && sd.主角.护具衣物.品阶}`);
  const eqWpn = econEng.useBagItem(sd, '冷泉细剑');
  assert.ok(eqWpn.ok && sd.主角.手持兵刃.品阶 === '名器', `Expected 珍品 weapon -> 名器, got ${sd.主角.手持兵刃 && sd.主角.手持兵刃.品阶}`);

  sd.行囊['破旧草鞋'] = { 名称: '破旧草鞋', 类别: '杂物', 品阶: '寻常', 数量: 2, 效用: '多余杂物' };
  const d1 = econEng.discardBagItem(sd, '破旧草鞋', 1);
  assert.ok(d1.ok && d1.remain === 1 && sd.行囊['破旧草鞋'].数量 === 1);
  const d2 = econEng.discardBagItem(sd, '破旧草鞋', 1);
  assert.ok(d2.ok && d2.remain === 0 && sd.行囊['破旧草鞋'] === undefined);
}

// 5. Storyline completion Wuji opportunity bypasses RNG roll and preserves accumulated pity
{
  const sdW = {
    主角: {
      境界: { 境: 4, 阶段: '初入' },
      悟机: { 当前: 2, 保底计数: 3 },
      先天特质: [],
    },
  };
  const tagText = '<悟机契机>生死磨砺：嵊溪古碑前硬接潮声化劲</悟机契机>';
  // Normal turn with bad roll (0.99) MUST miss and bump pity 3 -> 4
  const normalRes = cultEng.settleTurnCultivation(sdW, tagText, { rng: () => 0.99 });
  assert.strictEqual(normalRes.wujiRes.granted, false);
  assert.strictEqual(sdW.主角.悟机.当前, 2);
  assert.strictEqual(sdW.主角.悟机.保底计数, 4);

  // Storyline completion turn (forceGuaranteed: true) MUST grant +1 even on roll=0.99 AND preserve pity=4!
  const storyRes = cultEng.settleTurnCultivation(sdW, tagText, { rng: () => 0.99, forceGuaranteed: true });
  assert.strictEqual(storyRes.wujiRes.granted, true);
  assert.strictEqual(storyRes.wujiRes.storylineReward, true);
  assert.strictEqual(storyRes.wujiRes.amount, 1);
  assert.strictEqual(sdW.主角.悟机.当前, 3);
  assert.strictEqual(sdW.主角.悟机.保底计数, 4, 'Storyline guaranteed Wuji must preserve accumulated normal pity');

  // S-tier storyline completion WITHOUT <悟机契机> tag MUST still grant +3 directly and keep pity=4!
  const noTagRes = cultEng.settleTurnCultivation(sdW, '本轮未吐悟机标签', { rng: () => 0.99, newlyDonePlots: ['龙首开面局'] });
  assert.strictEqual(noTagRes.wujiRes.granted, true);
  assert.strictEqual(noTagRes.wujiRes.amount, 3);
  assert.strictEqual(sdW.主角.悟机.当前, 6);
  assert.strictEqual(sdW.主角.悟机.保底计数, 4, 'Direct storyline Wuji must preserve accumulated pity');

  // S-tier storyline WITH <悟机契机> tag takes max (no double stacking): total +3, not +4!
  const bothRes = cultEng.settleTurnCultivation(sdW, tagText, { rng: () => 0.99, newlyDonePlots: ['龙首开面局'] });
  assert.strictEqual(bothRes.wujiRes.granted, true);
  assert.strictEqual(bothRes.wujiRes.amount, 3);
  assert.strictEqual(sdW.主角.悟机.当前, 9);
  assert.strictEqual(sdW.主角.悟机.保底计数, 4);
}

console.log('[PASS] engines v0.5.0: Custom Art (5/12/20/36 instant mastery) + Combat Auto-Resolver + Dual-Track Casino/Market/BlackMarket/Mounts/BeastCare/BagUse all passed!');
