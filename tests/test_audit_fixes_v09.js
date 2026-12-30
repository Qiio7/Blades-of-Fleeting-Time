'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const truth = require('../src/engine/static_truth');
const timeEng = require('../src/engine/time_calendar_engine');
const cultEng = require('../src/engine/cultivation_wuji_engine');
const combatEng = require('../src/engine/combat_auto_engine');
const econEng = require('../src/engine/economy_livelihood_engine');
const rumorEng = require('../src/engine/rumor_snapshot_engine');

// 1. Casino pre-settled receipt MUST NEVER double-bet or re-deduct!
{
  const sd = {
    所在: { 州: '襄州', 具体地点: '襄阳府·瓦市赌坊', 环境: '人声鼎沸' },
    主角: { 银两: 2700, 营生: {} },
    交锋: { 是否交锋: false },
  };
  const hudReceipt = '【瓦市赌坊实算回执】下注 200 文（押大）｜开盅 3-4-5（共12点）｜赢取 +200 文｜余银 2 两 700 文。 请依此实算结果续写赌坊众人反应（账面银两已由前端实扣，勿重复扣减）。';
  assert.strictEqual(econEng.parseNaturalBet(hudReceipt), null, 'Pre-settled HUD casino receipt must return null');
  const fact = econEng.buildPreTurnEconomyFact(sd, hudReceipt, () => 0.01);
  assert.strictEqual(sd.主角.银两, 2700, 'Sending HUD casino receipt must NOT re-deduct silver');
  assert.strictEqual(fact, '', 'Pre-settled casino receipt must NOT trigger second gamble fact');
}

// 2. Market buyMarketItem MUST conform to ZOD 行囊物品 schema (with 名称 & valid 类别)
{
  const VALID_CATS = new Set(['兵器', '护具', '丹药', '秘籍', '信物', '杂物']);
  const sd = {
    所在: { 州: '云滇', 具体地点: '大理府·茶马市集', 环境: '热闹' },
    主角: { 银两: 10000, 营生: {} },
    行囊: {},
    交锋: { 是否交锋: false },
  };
  const r1 = econEng.buyMarketItem(sd, '陈年普洱茶饼', 1820, 1, '云滇特产货品');
  assert.strictEqual(r1.ok, true);
  const tea = sd.行囊['陈年普洱茶饼'];
  assert.strictEqual(tea.名称, '陈年普洱茶饼');
  assert.ok(VALID_CATS.has(tea.类别), `Invalid ZOD item category: ${tea.类别}`);
  assert.notStrictEqual(tea.类别, '货品');

  const r2 = econEng.buyMarketItem(sd, '金疮药', 350, 1, '外敷止血良药');
  assert.strictEqual(r2.ok, true);
  assert.strictEqual(sd.行囊['金疮药'].类别, '丹药');
}

// 3. All 36 provincial job-board tasks sent via HUD template MUST keep their own livelihood (never hijacked by 缉盗)
{
  const provs = Object.keys(truth.PROVINCES);
  assert.strictEqual(provs.length, 12);
  let checked = 0;
  for (const prov of provs) {
    const sd = { 所在: { 州: prov, 具体地点: `${prov}城坊市` }, 主角: { 银两: 2500, 营生: {} }, 交锋: { 是否交锋: false } };
    const jobs = econEng.generateJobBoard(sd);
    assert.strictEqual(jobs.length, 3);
    for (const j of jobs) {
      const msg = `【揭榜承接营生】我上前揭下「${j.title}」的榜文（${j.kind}），准备向掌柜/主事问明细情并启程办事。`;
      const fact = econEng.buildPreTurnEconomyFact(sd, msg);
      assert.ok(fact.includes(`当前「${j.kind}」口碑`), `Expected ${j.kind} for ${prov}/${j.title}, got: ${fact}`);
      checked++;
    }
  }
  assert.strictEqual(checked, 36);

  // 3b. 游医三档委托文案必须与报酬一致（名家绝不可标「义诊」却写 30~100 两）
  const sdDocInit = { 所在: { 州: '襄州', 具体地点: '襄阳坊市' }, 主角: { 银两: 2500, 营生: {} }, 交锋: { 是否交锋: false } };
  const docInitJob = econEng.generateJobBoard(sdDocInit).find(j => j.kind === '游医');
  assert.ok(docInitJob && docInitJob.title.includes('坐堂助诊') && !docInitJob.title.includes('义诊'), `Init healer job title mismatch: ${docInitJob && docInitJob.title}`);

  const sdDocMaster = { 所在: { 州: '襄州', 具体地点: '襄阳坊市' }, 主角: { 银两: 2500, 营生: { 游医: '名家' } }, 交锋: { 是否交锋: false } };
  const docMasterJob = econEng.generateJobBoard(sdDocMaster).find(j => j.kind === '游医');
  assert.ok(docMasterJob && docMasterJob.title.includes('延请会诊') && !docMasterJob.title.includes('义诊'), `Master healer job must not be labeled 义诊: ${docMasterJob && docMasterJob.title}`);
  assert.ok(docMasterJob.payText.includes('30 两') && docMasterJob.payText.includes('100 两'), `Master healer payText mismatch: ${docMasterJob.payText}`);

  const charityFact = econEng.buildPreTurnEconomyFact(sdDocMaster, '我为城南穷苦街坊义诊，义诊后收取诊金。');
  assert.ok(charityFact.includes('民间义诊') && charityFact.includes('数百文'), `Expected charity clinic note for master healer 义诊, got: ${charityFact}`);
}

// 4. Dead & off-scene NPCs MUST NEVER be pulled into combat (even if present in PUBLIC_CHARS)
{
  const sdDead = {
    主角: { 姓名: '测试侠', 境界: { 境: 1, 阶段: '无' }, 武学: { 招式: {} } },
    人物: { '冰清颐': { 在场: false, 生死: '已死', 境界: { 境: 5, 阶段: '无' } } },
    交锋: { 是否交锋: false },
  };
  assert.strictEqual(combatEng.detectCombatAndTarget(sdDead, '和冰清颐切磋'), null, 'Dead NPC must never be selected for combat');

  const sdAbsent = {
    主角: { 姓名: '测试侠', 境界: { 境: 1, 阶段: '无' }, 武学: { 招式: {} } },
    人物: { '冰清颐': { 在场: false, 生死: '存活', 境界: { 境: 5, 阶段: '无' } } },
    交锋: { 是否交锋: false },
  };
  assert.strictEqual(combatEng.detectCombatAndTarget(sdAbsent, '和冰清颐切磋'), null, 'Off-scene NPC must never be selected for combat');
}

// 5. Ordinary 2-realm gap deals 0 dmg to higher realm & emits strict ZOD enums
{
  const VALID_WALLS = new Set(['无', '差二境压制', '差三境天堑', '破壁奇袭']);
  const VALID_RESULTS = new Set(['失败', '脱身成功', '受创退却', '命中', '重创', '绝杀被封']);
  const hero1 = { 姓名: '小虾', 境界: { 境: 1, 阶段: '无' }, 武学: { 招式: { '基础剑': { 传承: '馆传', 领悟度: '拙' } } } };
  const foe3 = { 姓名: '三生客', 境界: { 境: 3, 阶段: '无' }, 常用招式: { 名称: '山传刀', 传承: '山传', 领悟度: '灵' } };
  const v = combatEng.resolveExchange(hero1, foe3, { d20Fn: () => 10, isAmbush: false });
  assert.strictEqual(v.wall, '差二境压制');
  assert.strictEqual(v.foeDmg, 0, 'Ordinary 2-realm gap without ambush or 意/心/道 must deal 0 dmg to higher realm');
  assert.ok(VALID_WALLS.has(v.wall), `Invalid wall enum: ${v.wall}`);
  assert.ok(VALID_RESULTS.has(v.resultEnum), `Invalid result enum: ${v.resultEnum}`);

  // Hero higher by 2 & 3 realms must ALSO stay inside ZOD wall enum!
  const hero6 = { 姓名: '大侠', 境界: { 境: 6, 阶段: '无' }, 武学: { 招式: { '脉传剑': { 传承: '脉传', 领悟度: '灵' } } } };
  const vHigh2 = combatEng.resolveExchange(hero6, { 姓名: '四生客', 境界: { 境: 4, 阶段: '无' } }, { d20Fn: () => 10 });
  const vHigh3 = combatEng.resolveExchange(hero6, { 姓名: '二生客', 境界: { 境: 2, 阶段: '无' } }, { d20Fn: () => 10 });
  assert.ok(VALID_WALLS.has(vHigh2.wall), `Invalid +2 wall enum: ${vHigh2.wall}`);
  assert.ok(VALID_WALLS.has(vHigh3.wall), `Invalid +3 wall enum: ${vHigh3.wall}`);
}

// 6. Calendar real span + 3-year exam cadence + travel intent + arrival sync
{
  // 三月初一: 真武招生(初三) must be 未至 (2 days), NOT 进行中!
  const cal301 = timeEng.computeCalendarState({ 年: 2, 月: 3, 日: 1 }, '襄州');
  const zw = cal301.scheduleIndex.find(x => x.ID === 'sched_zhenwu');
  assert.ok(zw, 'sched_zhenwu must exist');
  assert.strictEqual(zw.状态, '未至');
  assert.strictEqual(zw.距今天数, 2);

  // 五月初六: 云滇端午百毒药市 (初一至初十) MUST be 进行中!
  const cal506 = timeEng.computeCalendarState({ 年: 2, 月: 5, 日: 6 }, '云滇');
  assert.ok(cal506.activeToday.some(x => x.ID === 'sched_yundian_yaoshi'), '云滇药市 must remain active on 五月初六');

  // 八月廿八: 元狩二年会试开考, 元狩三年不开考!
  const calY2 = timeEng.computeCalendarState({ 年: 2, 月: 8, 日: 28 }, '汴京');
  const calY3 = timeEng.computeCalendarState({ 年: 3, 月: 8, 日: 28 }, '汴京');
  assert.ok(calY2.activeToday.some(x => x.ID === 'sched_wuju_huishi'), 'Year 2 must hold 武成监秋闱会试');
  assert.strictEqual(calY3.activeToday.some(x => x.ID === 'sched_wuju_huishi'), false, 'Year 3 must NOT hold 3-year 武成监秋闱会试');

  // Natural phrasing "我去汴京" triggers travel fact; 秦川->杭州 reports independent foot 25日
  assert.ok(timeEng.detectTravelIntent('我去汴京', '襄州'), '"我去汴京" must detect travel intent');
  assert.strictEqual(timeEng.detectTravelIntent('我不想去汴京', '襄州'), null, 'Negated travel must stay null');
  const qhFact = timeEng.buildPreTurnFact({ 时序: { 年: 2, 月: 3, 日: 1 }, 所在: { 州: '秦川' } }, '骑马前往杭州');
  assert.ok(qhFact.includes('步行需 25 日'), `Expected independent foot shortest 25 日 for 秦川->杭州, got: ${qhFact}`);

  // Arrival sync when <scene_card> advances >= min horse days
  const sdTrip = {
    时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰', 节气: '清明', 出生月: 3 },
    所在: { 州: '襄州', 具体地点: '玉华集' },
    主角: { 年龄: 18 },
    江湖: {},
  };
  timeEng.settleTurnTime(sdTrip, '<scene_card>元狩二年三月初八辰时｜清明｜晴｜微风｜汴京·朱仙镇｜入城</scene_card>');
  assert.strictEqual(sdTrip.所在.州, '汴京', 'Province must auto-sync on legitimate multi-day arrival');
}

// 7. <proficiency_panel> scoped clearing: mentioning Art B in prose MUST NOT clear Art B pending!
{
  const sd = {
    主角: {
      待报突破: ['〈甲功〉拙 → 灵（消耗 1 份悟机）', '〈乙功〉拙 → 灵（消耗 1 份悟机）'],
    },
  };
  const aiReply = '今日先搁下乙功不练，专心演练甲功。\n<proficiency_panel>\n[招式|甲功]\n[领悟跨度|拙 → 灵]\n</proficiency_panel>';
  const res = cultEng.settleTurnCultivation(sd, aiReply);
  assert.strictEqual(res.cleared, 1);
  assert.strictEqual(sd.主角.待报突破.length, 1);
  assert.ok(sd.主角.待报突破[0].includes('乙功'), 'Un-performed 乙功 must remain in 待报突破');
}

// 8. Floor snapshot chatId isolation
{
  rumorEng.resetRuntimeState();
  rumorEng.saveFloorSnapshot(5, { 主角: { 银两: 1111 } }, 'chat_A');
  rumorEng.saveFloorSnapshot(5, { 主角: { 银两: 9999 } }, 'chat_B');
  assert.strictEqual(rumorEng.restoreFloorSnapshot(5, 'chat_A').主角.银两, 1111);
  assert.strictEqual(rumorEng.restoreFloorSnapshot(5, 'chat_B').主角.银两, 9999);
}

// 9. Packaged latest card check: ALL faction arts have strict ZOD lineage & zero 朝传式合击 anywhere
{
  const { resolveLatestCardPath } = require('./_card_path');
  const { cardPath } = resolveLatestCardPath();
  const raw = fs.readFileSync(cardPath, 'utf8');
  assert.strictEqual(raw.includes('朝传式合击'), false, 'Invalid ZOD lineage 朝传式合击 must not appear in card');
  const card = JSON.parse(raw);
  const rxCc = card.data.extensions.regex_scripts.find(r => r.scriptName.includes('入世卷（显示）')).replaceString;
  const m = rxCc.match(/const WORLD_FACTIONS\s*=\s*(\{[\s\S]*?\});/);
  assert.ok(m, 'WORLD_FACTIONS must exist in char_creator regex');
  const wf = JSON.parse(m[1]);
  const VALID_LIN = new Set(['馆传', '山传', '脉传', '朝传', '蕴意', '心传']);
  let artCount = 0;
  for (const facs of Object.values(wf)) {
    for (const f of facs) {
      for (const a of (f.arts || [])) {
        artCount++;
        assert.ok(VALID_LIN.has(a.lineage), `Invalid ZOD lineage ${a.lineage} on ${f.name}/${a.name}`);
      }
    }
  }
  assert.ok(artCount >= 240, `Expected >=240 enriched faction arts, got ${artCount}`);
}

assert.strictEqual(combatEng.buildPreTurnCombatFact({}, '她问我是否要拔剑迎战'), '');
assert.ok(combatEng.buildPreTurnCombatFact({}, '我没有答话，随即拔剑迎战').includes('<engine_combat_dice>'));
assert.strictEqual(combatEng.buildPreTurnCombatFact({}, '我没有答话，随即决定明天再拔剑迎战'), '');
assert.strictEqual(timeEng.detectTravelIntent('我已启程前往汴京，打算到后先投宿', '襄州')?.target, '汴京');
assert.strictEqual(timeEng.detectTravelIntent('我打算启程前往汴京，到后先投宿', '襄州'), null);
assert.strictEqual(econEng.buildPreTurnEconomyFact({}, '我对他说，我已接下镖局委托'), '');
assert.ok(econEng.buildPreTurnEconomyFact({}, '我已接下镖局委托').includes('营生行情锚定'));
assert.ok(econEng.buildPreTurnEconomyFact({}, '我对他说，我要出门。随后我已接下镖局委托').includes('营生行情锚定'));

console.log('[PASS] audit fixes and action trigger regressions');
