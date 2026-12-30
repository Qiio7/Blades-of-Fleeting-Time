'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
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
      境界: { 境: opts.r != null ? opts.r : 4, 阶段: opts.stage || '初入', 运劲与玄经: '', 主修招式: '' },
      破境: {
        下一目标: opts.nextGoal || '四生·稳固',
        目标条件: opts.goals || [],
        气脉积淀: 0,
        实绩计数: 0,
        末次真战日: '',
        立意叩关: false,
        虐菜累计: 0,
        调息累计: 0,
        待演破境: '',
        ...(opts.bt || {}),
      },
      武学: opts.wuxue || {
        招式: {
          行路剑: { 流派: '剑', 传承: '馆传', 领悟度: '灵', 耗气: 14, 路数: '轻快', 配套同源: false },
          铁山拳: { 流派: '拳脚', 传承: '馆传', 领悟度: '拙', 耗气: 4, 路数: '朴实', 配套同源: false },
        },
        运劲与玄经: {},
        身法: {},
        秘艺: {},
      },
      悟机: { 当前: 60, 保底计数: 0 },
      待报突破: [],
      经脉: { 状态: opts.mer || '通畅', 受损处: [] },
      伤势: opts.injs || [],
    },
    交锋: opts.cf || { 是否交锋: false },
    人物: opts.npcs || {},
    江湖: opts.jianghu || { 剧情线: { 当前: '玉华血药劫', 已完成: [], 节点状态: { 玉华血药劫: { 当前幕: '第一幕' } } } },
  };
}

// 1. 阶梯所需桩数：未开脉=2、一～三生 2+2、四～六生 2+3、七～八生 3+3、玄门 2+2、天楼=0
{
  assert.strictEqual(cult.getNeededStakes(0, '无'), 2);
  assert.strictEqual(cult.getNeededStakes(1, '初入'), 2);
  assert.strictEqual(cult.getNeededStakes(3, '稳固'), 2);
  assert.strictEqual(cult.getNeededStakes(4, '初入'), 2);
  assert.strictEqual(cult.getNeededStakes(4, '稳固'), 3);
  assert.strictEqual(cult.getNeededStakes(6, '稳固'), 3);
  assert.strictEqual(cult.getNeededStakes(7, '初入'), 3);
  assert.strictEqual(cult.getNeededStakes(8, '稳固'), 3);
  assert.strictEqual(cult.getNeededStakes(9, '初入'), 2);
  assert.strictEqual(cult.getNeededStakes(11, '稳固'), 2);
  assert.strictEqual(cult.getNeededStakes(12, '初入'), 0);
  // 自创耗气回归按传承档位匹配
  assert.strictEqual(cult.CREATE_ART_TIERS['馆传'].qiCost, 4);
  assert.strictEqual(cult.CREATE_ART_TIERS['山传'].qiCost, 7);
  assert.strictEqual(cult.CREATE_ART_TIERS['脉传'].qiCost, 12);
  assert.strictEqual(cult.CREATE_ART_TIERS['蕴意'].qiCost, 22);
  assert.strictEqual(cult.CREATE_ART_TIERS['心传'].qiCost, 30);
}

// 2. 研武破招按境界挑含金量：堵死 4生+ 用 3 悟机狂刷「拙→灵」漏洞；破入「意」才计 1 桩
{
  const sd4 = makeHero({ r: 4, stage: '初入' });
  const rCheap = cult.attemptBreakthrough(sd4, '招式', '铁山拳'); // 拙→灵 (3悟机)
  assert.strictEqual(rCheap.ok, true);
  assert.strictEqual(rCheap.milestoneGained, 0, '4生及以上「拙→灵」不得计入整桩实绩（防 3 悟机刷桩）');
  assert.strictEqual(sd4.主角.破境.实绩计数, 0);

  const rYi = cult.attemptBreakthrough(sd4, '招式', '行路剑'); // 灵→意
  assert.strictEqual(rYi.ok, true);
  assert.strictEqual(rYi.milestoneGained, 1, '4生破入「意」应计 1 桩实绩');
  assert.strictEqual(sd4.主角.破境.实绩计数, 1);

  // 低境（1~3生）拙→灵允许计 1 桩
  const sd2 = makeHero({ r: 2, stage: '初入' });
  const rLow = cult.attemptBreakthrough(sd2, '招式', '铁山拳');
  assert.strictEqual(rLow.ok, true);
  assert.strictEqual(rLow.milestoneGained, 1, '1~3生筑基破入「灵」应计 1 桩');
  assert.strictEqual(sd2.主角.破境.实绩计数, 1);
}

// 3. 多回合激战只在收官计 1 桩 + 同一游戏日真战最多计 1 桩（防一夜连闯三寨）
{
  const sd = makeHero({
    r: 4, stage: '初入', hp: 100, qi: 100,
    cf: { 是否交锋: true, 伤害口径: '实战', 参战方: ['同境剑客'] },
    npcs: { 同境剑客: { 在场: true, 生死: '存活', 境界: { 境: 4, 阶段: '稳固' }, 客观关系: '仇敌' } },
  });
  const acc = cult.createCombatAcc();
  for (let round = 1; round <= 3; round++) {
    const snap = cult.captureRealmTurnSnapshot(sd);
    sd.主角.气血.当前 -= 6;
    const r = cult.settleTurnHuohou(snap, sd, '', acc);
    assert.strictEqual(r.gained, 0, `第 ${round} 回合交锋尚未结束，绝不得提前发桩`);
  }
  const endSnap = cult.captureRealmTurnSnapshot(sd);
  sd.交锋.是否交锋 = false;
  const endRes = cult.settleTurnHuohou(endSnap, sd, '', acc);
  assert.strictEqual(endRes.gained, 1, '同境真战收官应计 1 桩');
  assert.strictEqual(sd.主角.破境.实绩计数, 1);
  assert.strictEqual(sd.主角.破境.末次真战日, '2-3-1');

  // 同一游戏日（2-3-1）当晚再打第二场同境强敌 -> 必须被单日限桩拦截，计 0 桩！
  sd.交锋.是否交锋 = true;
  const snapSameDay = cult.captureRealmTurnSnapshot(sd);
  sd.交锋.是否交锋 = false;
  const resSameDay = cult.settleTurnHuohou(snapSameDay, sd, '', acc);
  assert.strictEqual(resSameDay.gained, 0, '同一游戏日连战不得重复发桩');
  assert.strictEqual(sd.主角.破境.实绩计数, 1);

  // 次日（2-3-2）再战 -> 正常再计 1 桩，且四生·初入满 2 桩直接静默晋升至稳固！
  sd.时序.日 = 2;
  sd.交锋.是否交锋 = true;
  const snapNextDay = cult.captureRealmTurnSnapshot(sd);
  sd.交锋.是否交锋 = false;
  const resNextDay = cult.settleTurnHuohou(snapNextDay, sd, '', acc);
  assert.strictEqual(resNextDay.gained, 1, '次日真战应正常计 1 桩');
  assert.strictEqual(resNextDay.promoted, true, '四生·初入满 2 桩应静默晋升稳固');
  assert.strictEqual(sd.主角.境界.阶段, '稳固');
  assert.strictEqual(sd.主角.破境.实绩计数, 0);
}

// 4. <combat_panel> 演武笺兜底：模型未开 是否交锋 也能抓真战并解析敌方境界（且拒绝杂鱼与切磋）
{
  const sd = makeHero({ r: 5, stage: '初入', cf: { 是否交锋: false } });
  const snap1 = cult.captureRealmTurnSnapshot(sd);
  const mobPanel = '<combat_panel>\n[战场|官道]\n[己方|林舟｜五生·初入｜长剑]\n[敌方|山贼头目｜三生·稳固｜朴刀]\n[境差态势|降维碾压]\n[关键一招|一剑退敌]\n[战果消耗|敌方溃逃]\n</combat_panel>';
  const rMob = cult.settleTurnHuohou(snap1, sd, mobPanel);
  assert.strictEqual(rMob.gained, 0, '五生砍三生杂鱼演武笺不得计桩');

  const snap2 = cult.captureRealmTurnSnapshot(sd);
  const sparPanel = '<combat_panel>\n[战场|演武坪 · 点到为止]\n[己方|林舟｜五生·初入｜长剑]\n[敌方|师兄｜六生·初入｜长剑]\n[境差态势|切磋试招]\n[关键一招|收锋止戈]\n[战果消耗|点到为止]\n</combat_panel>';
  const rSpar = cult.settleTurnHuohou(snap2, sd, sparPanel);
  assert.strictEqual(rSpar.gained, 0, '凡躯切磋演武笺不得计桩');

  const snap3 = cult.captureRealmTurnSnapshot(sd);
  const realPanel = '<combat_panel>\n[战场|城南废驿 · 雨夜死战]\n[己方|林舟｜五生·初入｜长剑]\n[敌方|黑衣刀客｜六生·初入｜雁翎刀]\n[境差态势|越境苦战]\n[关键一招|剑脊卸力点腕]\n[战果消耗|己方气血-14，敌方退走]\n</combat_panel>';
  const rReal = cult.settleTurnHuohou(snap3, sd, realPanel);
  assert.strictEqual(rReal.gained, 1, '模型未开是否交锋但输出够分量 <combat_panel> 必须兜底计 1 桩');
  assert.strictEqual(sd.主角.破境.实绩计数, 1);

  const sdBoth = makeHero({ r: 5, stage: '初入', cf: { 是否交锋: false } });
  const snapBoth = cult.captureRealmTurnSnapshot(sdBoth);
  const bothPanel = '<combat_panel>\n[交锋双方|林舟｜五生 × 黑衣刀客｜六生·初入]\n[交手回合|第 1 合]\n[阵型态势|狭巷突袭]\n[拆招经过|一剑封腕]\n[伤亡与耗气|敌方受创退走]\n</combat_panel>';
  const rBoth = cult.settleTurnHuohou(snapBoth, sdBoth, bothPanel);
  assert.strictEqual(rBoth.gained, 1, 'parseCombatPanelFromText 必须兼容 [交锋双方|己方 × 敌方] 兜底抓到敌方境界 6');
}

// 5. 彻底废除调息挂机、虐菜刷分与单幕刷分（全为 0 桩）；仅认官方剧情线完结（/江湖/剧情线/已完成 +1）
{
  const sd = makeHero({ r: 4, stage: '初入' });
  // 连续睡 15 天 -> 恒 0 桩
  for (let d = 1; d <= 15; d++) {
    const snap = cult.captureRealmTurnSnapshot(sd);
    sd.时序.日 = d + 1;
    const r = cult.settleTurnHuohou(snap, sd, '');
    assert.strictEqual(r.gained, 0, '纯时间流逝/调息必须恒为 0 桩');
  }
  assert.strictEqual(sd.主角.破境.实绩计数, 0);

  // 连砍 10 天低境杂鱼 -> 恒 0 桩
  for (let d = 1; d <= 10; d++) {
    sd.时序.日 = 16 + d;
    sd.交锋 = { 是否交锋: true, 伤害口径: '实战', 参战方: ['杂匪'] };
    sd.人物.杂匪 = { 在场: true, 生死: '存活', 境界: { 境: 1, 阶段: '初入' }, 客观关系: '敌对' };
    const snap = cult.captureRealmTurnSnapshot(sd);
    sd.交锋.是否交锋 = false;
    assert.strictEqual(cult.settleTurnHuohou(snap, sd, '').gained, 0, '低境虐菜必须恒为 0 桩');
  }

  // 切剧情线幕名 -> 0 桩；完结整条剧情线 -> +1 桩
  const snapAct = cult.captureRealmTurnSnapshot(sd);
  sd.江湖.剧情线.节点状态.玉华血药劫.当前幕 = '第二幕';
  assert.strictEqual(cult.settleTurnHuohou(snapAct, sd, '').gained, 0, '仅切幕名不得刷桩');

  const snapDone = cult.captureRealmTurnSnapshot(sd);
  sd.江湖.剧情线.已完成.push('玉华血药劫');
  sd.江湖.剧情线.当前 = '';
  const rDone = cult.settleTurnHuohou(snapDone, sd, '');
  assert.strictEqual(rDone.gained, 1, '完结官方江湖风波应计 1 桩');
  assert.strictEqual(sd.主角.破境.实绩计数, 1);
}

// 6. 小阶静默晋升（初入→稳固）：满桩自动稳实，但 <engine_pending_realm> 明确禁止输出 <breakthrough_panel> 且下轮自动清空
{
  const sd = makeHero({
    r: 2, stage: '初入',
    bt: { 实绩计数: 1, 气脉积淀: 50, 下一目标: '二生·稳固' },
    cf: { 是否交锋: true, 伤害口径: '实战', 参战方: ['强敌'] },
    npcs: { 强敌: { 在场: true, 生死: '存活', 境界: { 境: 3, 阶段: '初入' }, 客观关系: '仇敌' } },
  });
  const snap = cult.captureRealmTurnSnapshot(sd);
  sd.交锋.是否交锋 = false;
  const res = cult.settleTurnHuohou(snap, sd, '');
  assert.strictEqual(res.promoted, true);
  assert.strictEqual(sd.主角.境界.阶段, '稳固');
  assert.strictEqual(sd.主角.破境.下一目标, '二生·圆满');
  const prBlock = cult.buildPendingRealmBlock(sd);
  assert(prBlock.includes('<engine_pending_realm>') && prBlock.includes('严禁为小阶输出 <breakthrough_panel>'), '小阶静默提示必须禁止输出破境笺');

  // 下一轮哪怕正文没输出任何破境笺，静默提示也必须自动清空
  const snapNext = cult.captureRealmTurnSnapshot(sd);
  const clr = cult.settleTurnHuohou(snapNext, sd, '风过竹林，只觉周身气息较前几日更稳了些。');
  assert.strictEqual(clr.clearedPending, true);
  assert.strictEqual(sd.主角.破境.待演破境, '');
}

// 7. 虚浮岔脉严格拦住小阶静默晋升与大境叩关
{
  const sd = makeHero({
    r: 2, stage: '初入', mer: '虚浮岔脉',
    bt: { 实绩计数: 1, 气脉积淀: 50 },
    cf: { 是否交锋: true, 伤害口径: '实战', 参战方: ['强敌'] },
    npcs: { 强敌: { 在场: true, 生死: '存活', 境界: { 境: 3, 阶段: '初入' }, 客观关系: '仇敌' } },
  });
  const snap = cult.captureRealmTurnSnapshot(sd);
  sd.交锋.是否交锋 = false;
  const res = cult.settleTurnHuohou(snap, sd, '');
  assert.strictEqual(res.promoted, false);
  assert.strictEqual(sd.主角.境界.阶段, '初入');
  assert.strictEqual(sd.主角.破境.实绩计数, 1, '虚浮岔脉时实绩必须封顶于 need - 1');
  assert(sd.主角.破境.气脉积淀 <= 99);
}

// 8. 跨大境硬锁 + 「立意叩关」按钮机制 + 跨境成功自动清零
{
  const sd = makeHero({
    r: 6, stage: '圆满',
    bt: { 实绩计数: 3, 气脉积淀: 100, 下一目标: '七生·初入' },
  });
  assert.strictEqual(cult.buildBreakthroughReadyBlock(sd), '', '六生圆满缺运劲与意不得放绿灯');
  assert.strictEqual(cult.armMajorBreakthrough(sd, true).ok, false, '硬锁未备时禁止立意叩关');

  // 补齐 1 意 + 运劲法门
  sd.主角.武学.招式.行路剑.领悟度 = '意';
  sd.主角.武学.运劲与玄经.太和 = { 类别: '运劲', 领悟度: '灵', 特质: '圆转' };

  const softGreen = cult.buildBreakthroughReadyBlock(sd);
  assert(softGreen.includes('<engine_breakthrough_ready>') && !softGreen.includes('玩家已立意叩关'), '未点叩关时应为自然绿灯');

  const armRes = cult.armMajorBreakthrough(sd, true);
  assert.strictEqual(armRes.ok, true);
  assert.strictEqual(sd.主角.破境.立意叩关, true);
  const urgentGreen = cult.buildBreakthroughReadyBlock(sd);
  assert(urgentGreen.includes('玩家已立意叩关') && urgentGreen.includes('七生·初入'), '点立意叩关后必须升级为本轮必演大戏指令');

  // 跨大境成功后自动清零实绩计数与立意叩关
  const snapBreak = cult.captureRealmTurnSnapshot(sd);
  sd.主角.境界.境 = 7;
  sd.主角.境界.阶段 = '初入';
  const afterBreak = cult.settleTurnHuohou(snapBreak, sd, '<breakthrough_panel>六破七</breakthrough_panel>');
  assert.strictEqual(afterBreak.aiAdvanced, true);
  assert.strictEqual(sd.主角.破境.实绩计数, 0);
  assert.strictEqual(sd.主角.破境.气脉积淀, 0);
  assert.strictEqual(sd.主角.破境.立意叩关, false);
}

// 9. 玄门彻底分轨：杀八生凡躯恒 0 桩；玄门同阶论道/交锋 +1 桩；招式入「心」+1 桩
{
  const sdX = makeHero({
    r: 9, stage: '初入',
    bt: { 实绩计数: 0, 气脉积淀: 0, 下一目标: '玄一·稳固' },
    wuxue: {
      招式: { 无生剑: { 流派: '剑', 传承: '心传', 领悟度: '意', 耗气: 30, 路数: '孤锋', 配套同源: true } },
      运劲与玄经: { 长天: { 类别: '玄经', 领悟度: '意', 特质: '霜雪' } },
      身法: {}, 秘艺: {},
    },
  });
  // 打八生巅峰 -> 玄门恒 0 桩！
  sdX.交锋 = { 是否交锋: true, 伤害口径: '实战', 参战方: ['八生名宿'] };
  sdX.人物.八生名宿 = { 在场: true, 生死: '存活', 境界: { 境: 8, 阶段: '圆满' }, 客观关系: '仇敌' };
  const sMortal = cult.captureRealmTurnSnapshot(sdX);
  sdX.交锋.是否交锋 = false;
  assert.strictEqual(cult.settleTurnHuohou(sMortal, sdX, '').gained, 0, '凡躯八生敌手对玄门必须恒为 0 桩');

  // 与玄一宗师切磋论道 -> 允许计 1 桩！
  const sXuan = cult.captureRealmTurnSnapshot(sdX);
  const xuanPanel = '<combat_panel>\n[战场|凌霄峰雪坪 · 切磋论道]\n[己方|林舟｜玄一·初入｜长剑]\n[敌方|楚寒枝｜玄一·圆满｜霜剑]\n[境差态势|宗师切磋论道]\n[关键一招|霜风映剑]\n[战果消耗|点到为止]\n</combat_panel>';
  assert.strictEqual(cult.settleTurnHuohou(sXuan, sdX, xuanPanel).gained, 1, '玄门同阶论道应计 1 桩');
  assert.strictEqual(sdX.主角.破境.实绩计数, 1);

  // 研武破入「心」境 -> 再计 1 桩，满 2 桩直接静默进 玄一·稳固！
  const bXin = cult.attemptBreakthrough(sdX, '招式', '无生剑');
  assert.strictEqual(bXin.ok, true);
  assert.strictEqual(bXin.milestoneGained, 1);
  assert.strictEqual(bXin.realmPromoted, true);
  assert.strictEqual(sdX.主角.境界.阶段, '稳固');
}

// 10. 老存档无损迁移：无 实绩计数 字段但旧 气脉积淀 = 70 时自动折算保留进度
{
  const legacySd = makeHero({ r: 4, stage: '初入' });
  delete legacySd.主角.破境.实绩计数;
  legacySd.主角.破境.气脉积淀 = 70;
  const snap = cult.captureRealmTurnSnapshot(legacySd);
  assert.strictEqual(snap.hasMilestoneField, false);
  cult.settleTurnHuohou(snap, legacySd, '');
  assert(legacySd.主角.破境.实绩计数 >= 1, `老存档 70% 积淀应折算保留 >=1 桩，实际 ${legacySd.主角.破境.实绩计数}`);
}

// 11. EJS 压缩投影确认全部内部破境字段对 AI 彻底隐身
{
  const ejsTxt = fs.readFileSync(path.join(ROOT, 'Source/MVU/变量列表_EJS压缩投影.txt'), 'utf8');
  for (const field of ['气脉积淀', '实绩计数', '末次真战日', '立意叩关', '虐菜累计', '调息累计', '待演破境']) {
    assert(ejsTxt.includes(`delete view.主角.破境.${field}`), `EJS 压缩投影必须排除 ${field}`);
  }
}

// 12. 稳固→圆满直满待破（不再清零逼人重刷第三轮）
{
  const sd = makeHero({
    r: 4, stage: '稳固',
    bt: { 实绩计数: 2, 气脉积淀: 67, 下一目标: '四生·圆满' },
    cf: { 是否交锋: true, 伤害口径: '实战', 参战方: ['强敌'] },
    npcs: { 强敌: { 在场: true, 生死: '存活', 境界: { 境: 4, 阶段: '圆满' }, 客观关系: '仇敌' } },
  });
  const snap = cult.captureRealmTurnSnapshot(sd);
  sd.交锋.是否交锋 = false;
  const res = cult.settleTurnHuohou(snap, sd, '');
  assert.strictEqual(res.promoted, true);
  assert.strictEqual(sd.主角.境界.阶段, '圆满');
  assert.strictEqual(sd.主角.破境.实绩计数, 3, '稳固→圆满必须保持满桩而非清零');
  assert.strictEqual(sd.主角.破境.气脉积淀, 100, '稳固→圆满气脉积淀应直接 100%');
  assert(cult.buildBreakthroughReadyBlock(sd).includes('<engine_breakthrough_ready>'), '刚升圆满且经脉通畅应立即可叩关');
  // 旧存档圆满且实绩计数=0 亦应允许直接亮绿灯叩关
  sd.主角.破境.实绩计数 = 0;
  assert.strictEqual(cult.armMajorBreakthrough(sd, true).ok, true);
}

// 13. 四～八生无名强敌血战兜底 & 七八生开放同境/高境名宿论剑切磋
{
  assert.strictEqual(cult.isQualifiedCombatMilestone(5, null, false, 22, 0), true, '五生打无名死士掉血>=22应兜底计桩');
  assert.strictEqual(cult.isQualifiedCombatMilestone(5, null, false, 10, 10), false, '五生无名轻摩擦不得计桩');
  assert.strictEqual(cult.isQualifiedCombatMilestone(5, null, true, 30, 40), false, '五生切磋不得计桩');
  assert.strictEqual(cult.isQualifiedCombatMilestone(7, null, false, 0, 38), true, '七生打无名强敌耗气>=38应兜底计桩');
  assert.strictEqual(cult.isQualifiedCombatMilestone(7, 7, true, 5, 5), true, '七生与同境名宿正式论剑应计桩');
  assert.strictEqual(cult.isQualifiedCombatMilestone(8, 7, true, 5, 5), false, '八生与七生论剑低于本境不计桩');
}

// 14. 45 剧情线分档：堵死玄门刷趣味线 + S 级六生大主线直给 +2 桩
{
  assert.strictEqual(Object.keys(cult.PLOT_TIER_MAP).length, 45, 'PLOT_TIER_MAP 应完整覆盖全部 45 条剧情线');
  const sdX = makeHero({ r: 11, stage: '初入', bt: { 实绩计数: 0, 气脉积淀: 0 } });
  const snapFun = cult.captureRealmTurnSnapshot(sdX);
  sdX.江湖.剧情线.已完成.push('秋坪会剑趣');
  assert.strictEqual(cult.settleTurnHuohou(snapFun, sdX, '').gained, 0, '玄三宗师刷趣味线必须 0 桩');

  const snapHigh = cult.captureRealmTurnSnapshot(sdX);
  sdX.江湖.剧情线.已完成.push('龙首开面局');
  const rHigh = cult.settleTurnHuohou(snapHigh, sdX, '');
  assert.strictEqual(rHigh.gained, 2, '完结 S 级大主线应直给 2 桩');
  assert.strictEqual(rHigh.promoted, true, '玄三满 2 桩应直接进稳固');
}

// 15. 悟机获取放宽：跨大境直发（+1/+2/+3）、真战无标签兜底检定、高境多倍顿悟
{
  const sdM = makeHero({ r: 8, stage: '圆满', bt: { 实绩计数: 3, 气脉积淀: 100 } });
  sdM.主角.悟机 = { 当前: 10, 保底计数: 2 };
  const sM = cult.captureRealmTurnSnapshot(sdM);
  sdM.主角.境界.境 = 9;
  sdM.主角.境界.阶段 = '初入';
  const adv = cult.settleTurnHuohou(sM, sdM, '<breakthrough_panel>八叩玄</breakthrough_panel>');
  assert.strictEqual(adv.majorWujiBonus, 3, '踏入玄一应直发 3 份顿悟悟机');
  assert.strictEqual(sdM.主角.悟机.当前, 13);
  assert.strictEqual(sdM.主角.悟机.保底计数, 2, '跨大境直发悟机不清空保底');

  // 真战无 <悟机契机> 兜底检定（rng 恒 0.01 → 命中且玄门普通档双倍 +2）
  sdM.交锋 = { 是否交锋: true, 伤害口径: '实战', 参战方: ['玄一对手'] };
  sdM.人物.玄一对手 = { 在场: true, 生死: '存活', 境界: { 境: 9, 阶段: '稳固' }, 客观关系: '敌对' };
  const sF = cult.captureRealmTurnSnapshot(sdM);
  sdM.交锋.是否交锋 = false;
  const fRes = cult.settleTurnHuohou(sF, sdM, '', null, { rng: () => 0.01 });
  assert.ok(fRes.combatWujiFallback && fRes.combatWujiFallback.granted, '合格真战无标签应触发后台兜底悟机检定');
  assert.strictEqual(fRes.combatWujiFallback.amount, 2, '玄门普通档低掷骰应触发双倍 +2');

  // 玄门高档保底 2 份、25% 暴击 3 份
  const pX = cult.getRealmWujiProfile(9);
  assert.strictEqual(pX.pityLimit, 2);
  assert.strictEqual(pX.highBase, 2);
  const gX = cult.evaluateWujiOpportunity(sdM, { kind: '生死磨砺', rng: () => 0.1 });
  assert.strictEqual(gX.amount, 3, '玄门高档 rng=0.1 < 0.25 应暴击 +3 份悟机');
}

console.log('PASS test_meridian_huohou.js (15/15 milestone v3.1 engine + 无名兜底 + 论剑 + 剧情分档 + 悟机放宽 checks)');
