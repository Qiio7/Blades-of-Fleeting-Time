'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const cult = require('../src/engine/cultivation_wuji_engine');

const ROOT = path.resolve(__dirname, '..');

function makeHero(opts = {}) {
  return {
    时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰', 刻: 1, 节气: '清明', 出生月: 3, ...(opts.ts || {}) },
    所在: { 州: '襄州', 具体地点: '玉华集', 环境: '', 归属势力: '' },
    主角: {
      姓名: '林舟',
      性别: '男',
      年龄: 18,
      气血: { 当前: opts.hp != null ? opts.hp : 100, 上限: 100 },
      真气: { 当前: opts.qi != null ? opts.qi : 100, 上限: 100 },
      境界: { 境: opts.r != null ? opts.r : 4, 阶段: opts.stage || '初入', 武道真意: '', 运劲与玄经: '', 主修招式: '' },
      破境: {
        下一目标: opts.nextGoal || '四生·稳固',
        目标条件: opts.goals || [],
        ...(opts.bt || {}),
      },
      武学: opts.wuxue || {
        招式: { 行路剑: { 流派: '剑', 传承: '馆传', 领悟度: '灵', 耗气: 14, 路数: '轻快', 配套同源: false } },
        运劲与玄经: {},
        身法: {},
        秘艺: {},
      },
      悟机: { 当前: 50, 保底计数: 0 },
      待报突破: [],
      经脉: { 状态: opts.mer || '通畅', 受损处: [] },
      伤势: opts.injs || [],
    },
    交锋: opts.cf || { 是否交锋: false },
    人物: opts.npcs || {},
    江湖: opts.jianghu || { 剧情线: { 当前: '玉华血药劫', 已完成: [], 节点状态: { 玉华血药劫: { 当前幕: '第一幕' } } } },
  };
}

// 1. 严格与悟机/破招零耦合
{
  const sd = makeHero({ r: 4, stage: '初入', bt: { 气脉积淀: 20, 虐菜累计: 0, 调息累计: 0, 待演破境: '' } });
  cult.evaluateWujiOpportunity(sd, { kind: '生死磨砺', rng: () => 0.01 });
  const br = cult.attemptBreakthrough(sd, '招式', '行路剑');
  assert.strictEqual(br.ok, true);
  assert.strictEqual(sd.主角.破境.气脉积淀, 20, '悟机/破招不得改变气脉积淀');
  assert.strictEqual(sd.主角.破境.虐菜累计, 0);
  assert.strictEqual(sd.主角.破境.调息累计, 0);
}

// 2. 战斗档位梯度（单场收官只发一次：越境 > 同境 > 低1境 > 虐菜）
{
  const runFight = (heroR, foeR) => {
    const sd = makeHero({
      r: heroR, stage: '初入', hp: 100, qi: 100,
      cf: { 是否交锋: true, 伤害口径: '实战', 参战方: ['恶客'] },
      npcs: { 恶客: { 在场: true, 生死: '存活', 境界: { 境: foeR, 阶段: '稳固' }, 客观关系: '仇敌' } },
      bt: { 气脉积淀: 0, 虐菜累计: 0, 调息累计: 0, 待演破境: '' },
    });
    const acc = cult.createCombatAcc();
    const snap = cult.captureRealmTurnSnapshot(sd);
    sd.主角.气血.当前 = 85;
    sd.主角.真气.当前 = 75;
    sd.交锋.是否交锋 = false;
    return cult.settleTurnHuohou(snap, sd, '', acc).gained;
  };
  const gHigh = runFight(4, 5);
  const gEq = runFight(4, 4);
  const gLow1 = runFight(4, 3);
  const gLow2 = runFight(4, 2);
  assert(gHigh > gEq && gEq > gLow1 && gLow1 > gLow2 && gLow2 > 0, `Expected strict fight gain ordering, got ${gHigh}/${gEq}/${gLow1}/${gLow2}`);
}

// 2b. 多回合激战只结算一次 + 非战斗掉血/耗气零误判
{
  const sd = makeHero({
    r: 4, stage: '初入', hp: 100, qi: 100,
    cf: { 是否交锋: true, 伤害口径: '实战', 参战方: ['同境剑客'] },
    npcs: { 同境剑客: { 在场: true, 生死: '存活', 境界: { 境: 4, 阶段: '稳固' }, 客观关系: '仇敌' } },
    bt: { 气脉积淀: 0, 虐菜累计: 0, 调息累计: 0, 待演破境: '' },
  });
  const acc = cult.createCombatAcc();
  for (let round = 1; round <= 4; round++) {
    const snap = cult.captureRealmTurnSnapshot(sd);
    sd.主角.气血.当前 -= 7; // 4 回合累计掉血 28（触发苦战加成）
    sd.主角.真气.当前 -= 6;
    const r = cult.settleTurnHuohou(snap, sd, '', acc);
    assert.strictEqual(r.gained, 0, `第 ${round} 回合交锋尚未结束，绝不得提前发分`);
  }
  const endSnap = cult.captureRealmTurnSnapshot(sd);
  sd.交锋.是否交锋 = false;
  sd.时序.时辰 = '未'; // 即使同轮流逝 6 小时，收官同轮也不叠加调息
  const endRes = cult.settleTurnHuohou(endSnap, sd, '', acc);
  const expectHard = Math.round((cult.HUOHOU_CFG.combat.equal + cult.HUOHOU_CFG.combat.equalHardBonus) * cult.HUOHOU_CFG.realmScale[4]);
  assert.strictEqual(endRes.gained, expectHard, `单场收官应一次性发放整场苦战分(${expectHard})，实际 ${endRes.gained}`);
  assert.strictEqual(acc.active, false, '收官后战斗累计器必须清零');

  // 非战斗掉血 / 耗真气绝对零加分
  const idleSd = makeHero({ r: 4, stage: '初入', hp: 100, qi: 100, cf: { 是否交锋: false }, bt: { 气脉积淀: 0, 虐菜累计: 0, 调息累计: 0, 待演破境: '' } });
  const idleSnap = cult.captureRealmTurnSnapshot(idleSd);
  idleSd.主角.气血.当前 = 85;
  idleSd.主角.真气.当前 = 75;
  assert.strictEqual(cult.settleTurnHuohou(idleSnap, idleSd, '').gained, 0, '非战斗掉血/耗真气绝不得误判为战斗磨砺');
}

// 3. 虐菜累计严格封顶 30（低 2 境照给微量，打完 20 场也不超 30）
{
  const sd = makeHero({
    r: 4, stage: '初入',
    cf: { 是否交锋: true, 伤害口径: '实战', 参战方: ['杂匪'] },
    npcs: { 杂匪: { 在场: true, 生死: '存活', 境界: { 境: 1, 阶段: '初入' }, 客观关系: '仇敌' } },
    bt: { 气脉积淀: 0, 虐菜累计: 0, 调息累计: 0, 待演破境: '' },
  });
  for (let i = 0; i < 20; i++) {
    sd.交锋.是否交锋 = true;
    const snap = cult.captureRealmTurnSnapshot(sd);
    sd.主角.气血.当前 = 92;
    sd.交锋.是否交锋 = false;
    cult.settleTurnHuohou(snap, sd, '');
    sd.主角.气血.当前 = 100;
  }
  assert.strictEqual(sd.主角.破境.虐菜累计, 30, '虐菜累计必须严格封顶 30');
  assert.strictEqual(sd.主角.破境.气脉积淀, 30, '纯靠虐菜最多积淀 30');
  assert.strictEqual(sd.主角.境界.阶段, '初入');
}

// 4. 调息须满 4 小时（2 个时辰），且本阶累计严格封顶 20（连睡 15 天也不超 20）
{
  const sdShort = makeHero({ r: 4, stage: '初入', bt: { 气脉积淀: 0, 虐菜累计: 0, 调息累计: 0, 待演破境: '' } });
  const snap2h = cult.captureRealmTurnSnapshot(sdShort);
  sdShort.时序.时辰 = '巳'; // +2h
  assert.strictEqual(cult.settleTurnHuohou(snap2h, sdShort, '').gained, 0, '仅过 2 小时不得触发调息沉淀');
  const snap4h = cult.captureRealmTurnSnapshot(sdShort);
  sdShort.时序.时辰 = '未'; // +4h
  assert(cult.settleTurnHuohou(snap4h, sdShort, '').gained > 0, '满 4 小时（2 个时辰）应触发短调息沉淀');

  const sd = makeHero({ r: 4, stage: '初入', bt: { 气脉积淀: 0, 虐菜累计: 0, 调息累计: 0, 待演破境: '' } });
  for (let d = 1; d <= 15; d++) {
    const snap = cult.captureRealmTurnSnapshot(sd);
    sd.时序.日 = d + 1;
    cult.settleTurnHuohou(snap, sd, '');
  }
  assert.strictEqual(sd.主角.破境.调息累计, 20, '调息累计必须严格封顶 20');
  assert.strictEqual(sd.主角.破境.气脉积淀, 20, '纯靠干睡最多积淀 20');
  assert.strictEqual(sd.主角.境界.阶段, '初入');
}

// 5. 剧情推幕 & 完结正常加积淀
{
  const sd = makeHero({ r: 4, stage: '初入', bt: { 气脉积淀: 0, 虐菜累计: 0, 调息累计: 0, 待演破境: '' } });
  const snap1 = cult.captureRealmTurnSnapshot(sd);
  sd.江湖.剧情线.节点状态.玉华血药劫.当前幕 = '第二幕';
  const r1 = cult.settleTurnHuohou(snap1, sd, '');
  assert(r1.gained > 0, '推幕应增加气脉积淀');
  const snap2 = cult.captureRealmTurnSnapshot(sd);
  sd.江湖.剧情线.已完成.push('玉华血药劫');
  sd.江湖.剧情线.当前 = '';
  const r2 = cult.settleTurnHuohou(snap2, sd, '');
  assert(r2.gained > r1.gained, '完结剧情线应大于单幕推进');
}

// 6. 小阶满 100 自动晋升（初入→稳固→圆满），输出 <engine_pending_realm> 并在演完 <breakthrough_panel> 后清空
{
  const sd = makeHero({
    r: 4, stage: '初入',
    cf: { 是否交锋: true, 伤害口径: '实战', 参战方: ['强敌'] },
    npcs: { 强敌: { 在场: true, 生死: '存活', 境界: { 境: 5, 阶段: '稳固' }, 客观关系: '仇敌' } },
    bt: { 气脉积淀: 82, 虐菜累计: 10, 调息累计: 8, 待演破境: '' },
  });
  const snap = cult.captureRealmTurnSnapshot(sd);
  sd.主角.气血.当前 = 72;
  sd.交锋.是否交锋 = false;
  const res = cult.settleTurnHuohou(snap, sd, '');
  assert.strictEqual(res.promoted, true);
  assert.strictEqual(sd.主角.境界.阶段, '稳固');
  assert.strictEqual(sd.主角.破境.虐菜累计, 0);
  assert.strictEqual(sd.主角.破境.调息累计, 0);
  assert(sd.主角.破境.气脉积淀 <= 15 && sd.主角.破境.气脉积淀 >= 0);
  assert(sd.主角.破境.待演破境.includes('四生·初入 → 四生·稳固'));
  const prBlock = cult.buildPendingRealmBlock(sd);
  assert(prBlock.includes('<engine_pending_realm>') && prBlock.includes('<breakthrough_panel>'));
  // 模拟 AI 演出破境笺后自动清空
  const snapAfter = cult.captureRealmTurnSnapshot(sd);
  const clr = cult.settleTurnHuohou(snapAfter, sd, '<breakthrough_panel>\n[破境跨度|四生·初入 → 四生·稳固]\n</breakthrough_panel>');
  assert.strictEqual(clr.clearedPending, true);
  assert.strictEqual(sd.主角.破境.待演破境, '');
}

// 7. 虚浮岔脉严格封顶 99 并拦截自动晋升
{
  const sd = makeHero({
    r: 4, stage: '初入', mer: '虚浮岔脉',
    cf: { 是否交锋: true, 伤害口径: '实战', 参战方: ['强敌'] },
    npcs: { 强敌: { 在场: true, 生死: '存活', 境界: { 境: 5, 阶段: '稳固' }, 客观关系: '仇敌' } },
    bt: { 气脉积淀: 90, 虐菜累计: 0, 调息累计: 0, 待演破境: '' },
  });
  const snap = cult.captureRealmTurnSnapshot(sd);
  sd.交锋.是否交锋 = false;
  const res = cult.settleTurnHuohou(snap, sd, '');
  assert.strictEqual(res.promoted, false);
  assert.strictEqual(sd.主角.境界.阶段, '初入');
  assert.strictEqual(sd.主角.破境.气脉积淀, 99);
}

// 8. 选项 A 跨大境绿灯 <engine_breakthrough_ready>
{
  // 六生圆满缺运劲 -> 不亮绿灯
  const sdMiss = makeHero({ r: 6, stage: '圆满', bt: { 气脉积淀: 100, 虐菜累计: 0, 调息累计: 0, 待演破境: '' } });
  assert.strictEqual(cult.buildBreakthroughReadyBlock(sdMiss), '');

  // 六生圆满齐运劲 + 1意 + 通畅 + 满100 -> 亮绿灯！
  const sdReady = makeHero({
    r: 6, stage: '圆满',
    wuxue: {
      招式: { 惊鸿剑: { 流派: '剑', 传承: '脉传', 领悟度: '意', 耗气: 14, 路数: '疾锋', 配套同源: true } },
      运劲与玄经: { 归元劲: { 类别: '运劲', 领悟度: '灵', 特质: '' } },
      身法: {}, 秘艺: {},
    },
    bt: { 气脉积淀: 100, 虐菜累计: 0, 调息累计: 0, 待演破境: '' },
  });
  const green = cult.buildBreakthroughReadyBlock(sdReady);
  assert(green.includes('<engine_breakthrough_ready>') && green.includes('七生·初入'));
  // 不得后台静默跳境
  const snapR = cult.captureRealmTurnSnapshot(sdReady);
  const sRes = cult.settleTurnHuohou(snapR, sdReady, '');
  assert.strictEqual(sRes.promoted, false);
  assert.strictEqual(sdReady.主角.境界.境, 6);

  // AI 真正破入七生后自动清零积淀
  sdReady.主角.境界.境 = 7;
  sdReady.主角.境界.阶段 = '初入';
  cult.settleTurnHuohou(snapR, sdReady, '<breakthrough_panel>ok</breakthrough_panel>');
  assert.strictEqual(sdReady.主角.破境.气脉积淀, 0);
}

// 9. 老存档圆满水化 + EJS 投影隐身
{
  const legacy = makeHero({ r: 5, stage: '圆满', goals: [{ 类型: '火候', 内容: '磨砺', 状态: '已完成' }] });
  delete legacy.主角.破境.气脉积淀;
  delete legacy.主角.破境.虐菜累计;
  delete legacy.主角.破境.调息累计;
  delete legacy.主角.破境.待演破境;
  const snap = cult.captureRealmTurnSnapshot(legacy);
  assert.strictEqual(snap.hasHuohouField, false);
  cult.settleTurnHuohou(snap, legacy, '');
  assert.strictEqual(legacy.主角.破境.气脉积淀, 100, '老档圆满且已有完成项应水化为满 100');

  // 检查 EJS 投影彻底剔除 4 个字段
  const ejsSrc = fs.readFileSync(path.join(ROOT, 'Source', 'MVU', '变量列表_EJS压缩投影.txt'), 'utf8');
  for (const field of ['气脉积淀', '虐菜累计', '调息累计', '待演破境']) {
    assert(ejsSrc.includes(`delete view.主角.破境.${field}`), `EJS 投影必须删除 ${field}`);
  }
}

// 10. 规则与更新规则同步核查
{
  const updRule = fs.readFileSync(path.join(ROOT, 'Source', 'MVU', '[mvu_update]变量更新规则.txt'), 'utf8');
  const btRule = fs.readFileSync(path.join(ROOT, 'Source', 'Rules', '规则_境界与破境.txt'), 'utf8');
  assert(updRule.includes('engine_pending_realm') && updRule.includes('engine_breakthrough_ready'));
  assert(btRule.includes('engine_pending_realm') && btRule.includes('engine_breakthrough_ready'));
  assert(!btRule.includes('每幕至多推进 1 小阶'));
}

// 11. HUD 脉境活脉与气脉积淀平滑联动（保持零按钮、零写档）
{
  const hudSrc = fs.readFileSync(path.join(ROOT, 'src', 'frontend', 'hud_liunianxia.js'), 'utf8');
  const startIdx = hudSrc.indexOf('  // ── 岁录 · 脉境双画卷（只读展示');
  const endIdx = hudSrc.indexOf('\n  function renderBag(sd)');
  const block = hudSrc.slice(startIdx, endIdx);
  const flattenMatch = hudSrc.match(/  function flattenArts\(wuxue\) \{[\s\S]*?\n  \}/);
  const ctx = {
    MERIDIAN_TREE_LIGHT_IMG: 'data:image/jpeg;base64,L',
    MERIDIAN_TREE_DARK_IMG: 'data:image/jpeg;base64,D',
    XUANMEN_LIGHT_IMG: 'data:image/jpeg;base64,XL',
    XUANMEN_DARK_IMG: 'data:image/jpeg;base64,XD',
    REALM_INFO: [['未开脉', 100], ['一生', 180], ['二生', 240], ['三生', 310], ['四生', 410], ['五生', 530], ['六生', 680], ['七生', 960], ['八生', 1240], ['玄一', 1920], ['玄二', 2750], ['玄三', 3950], ['天楼', 6800]],
    PROF_ORDER: ['拙', '灵', '意', '心', '道'],
    ui: { meridianView: null, meridianPick: null },
    esc: (s) => String(s ?? ''),
    getMeridianText: (m) => (!m ? '通畅' : (typeof m === 'string' ? m : (m.状态 || '通畅'))),
  };
  vm.createContext(ctx);
  vm.runInContext(`${flattenMatch[0]}\n${block}\nthis.__m = { renderMeridian };`, ctx);
  const html0 = ctx.__m.renderMeridian(makeHero({ r: 4, stage: '初入', bt: { 气脉积淀: 0 } }));
  const html75 = ctx.__m.renderMeridian(makeHero({ r: 4, stage: '初入', bt: { 气脉积淀: 75 } }));
  assert(html0.includes('stroke-dasharray="49.25 100"'));
  assert(html75.includes('蓄势七成') && !html75.includes('stroke-dasharray="49.25 100"'));
  assert(!html75.includes('75/100') && !html75.includes('75%'), 'HUD 不应暴露网游式数字经验条');
}

console.log('PASS test_meridian_huohou.js (11/11 checks passed: pure decoupling, caps 30/20, auto-minor, option-A major, legacy & HUD)');
