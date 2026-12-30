'use strict';

/**
 * 《刀剑遣流年》50 轮全引擎实战沙盒压测（50-Turn Full-Engine Simulation Stress Test）
 *
 * 实测串联以下全部真实生产模块：
 *  1. src/schema/stat_data.zod.js      — 每轮严格执行全量 Zod v4 Schema.parse 校验
 *  2. src/engine/static_truth.js       — 十二州路网 / 21 日程 / 14 节庆 / 先天特质
 *  3. src/engine/time_calendar_engine.js — 时辰刻推进 / 跨州赶路(含特质折算) / 调息回血 / 节气与日程
 *  4. src/engine/cultivation_wuji_engine.js — 气脉积淀(单场收官/虐菜30/调息20/4h阈值) / 自动小阶 / 跨大境绿灯 / 悟机 / 自创武学运劲玄经 / 连破虚浮岔脉
 *  5. src/combat/combat_resolver.js & src/engine/combat_auto_engine.js — 乘算双区 / 装备35%承托锁 / 伴兽折合境界 / 1:1 战力对齐 / 压制与天楼壁垒
 *  6. src/engine/economy_livelihood_engine.js — 坊市买卖 / 赌坊 / 良驹异兽喂养 / 物价随州与大势波动
 *  7. src/engine/rumor_snapshot_engine.js — 不由己四重门控 / 听风冷却 / 楼层快照隔离
 *  8. src/engine/world_situation_engine.js — 北疆战事 / 朝局失衡 / 邸报触发与物价联动
 *  9. src/frontend/hud_liunianxia.js   — 岁录「脉境」双画卷关键节点无报错渲染与只读保证
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

const truth = require('../src/engine/static_truth.js');
globalThis.DJQLN_TRUTH = truth;

const zodMod = require('../src/schema/stat_data.zod.js');
const timeEng = require('../src/engine/time_calendar_engine.js');
const cultEng = require('../src/engine/cultivation_wuji_engine.js');
const combatRes = require('../src/combat/combat_resolver.js');
const combatAuto = require('../src/engine/combat_auto_engine.js');
const econEng = require('../src/engine/economy_livelihood_engine.js');
const rumorEng = require('../src/engine/rumor_snapshot_engine.js');
const worldEng = require('../src/engine/world_situation_engine.js');

// Real Zod v4 compatible mini-runtime (exact same semantics as test_zod_real_payload.js)
function makeMiniZod() {
  class Schema {
    constructor(fn) { this._fn = fn; }
    parse(v) { return this._fn(v); }
    default(d) {
      return new Schema((v) => (v === undefined ? (typeof d === 'function' ? d() : JSON.parse(JSON.stringify(d))) : this._fn(v)));
    }
    nullable() { return new Schema((v) => (v === null ? null : this._fn(v))); }
    optional() { return new Schema((v) => (v === undefined ? undefined : this._fn(v))); }
    transform(t) { return new Schema((v) => t(this._fn(v))); }
    min(n) {
      return new Schema((v) => {
        const r = this._fn(v);
        if (typeof r === 'string' && r.length < n) throw new Error(`string min ${n}`);
        if (typeof r === 'number' && r < n) throw new Error(`num min ${n}`);
        return r;
      });
    }
    max(n) {
      return new Schema((v) => {
        const r = this._fn(v);
        if (typeof r === 'number' && r > n) throw new Error(`num max ${n}`);
        if (Array.isArray(r) && r.length > n) throw new Error(`arr max ${n}`);
        return r;
      });
    }
    int() {
      return new Schema((v) => {
        const r = this._fn(v);
        if (!Number.isInteger(r)) throw new Error(`not int: ${r}`);
        return r;
      });
    }
    catch(fallback) {
      return new Schema((v) => {
        try { return this._fn(v); } catch (_) { return typeof fallback === 'function' ? fallback() : JSON.parse(JSON.stringify(fallback)); }
      });
    }
  }
  return {
    any: () => new Schema((v) => v),
    string: () => new Schema((v) => { if (typeof v !== 'string') throw new Error(`expected string, got ${typeof v}`); return v; }),
    number: () => new Schema((v) => { if (typeof v !== 'number' || Number.isNaN(v)) throw new Error(`expected number, got ${typeof v}`); return v; }),
    boolean: () => new Schema((v) => { if (typeof v !== 'boolean') throw new Error(`expected boolean, got ${typeof v}`); return v; }),
    enum: (vals) => new Schema((v) => { if (!vals.includes(v)) throw new Error(`invalid enum "${v}"`); return v; }),
    array: (itemS) => new Schema((v) => { if (!Array.isArray(v)) throw new Error(`expected array`); return v.map((x) => itemS.parse(x)); }),
    record: (keyS, valS) => {
      if (!valS) throw new Error('Zod v4 requires 2 args for z.record');
      return new Schema((v) => {
        if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('expected record');
        const o = {};
        for (const [k, val] of Object.entries(v)) {
          if (k === '$meta') continue;
          o[keyS.parse(k)] = valS.parse(val);
        }
        return o;
      });
    },
    object: (shape) => new Schema((v) => {
      if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('expected object');
      const o = {};
      for (const [k, s] of Object.entries(shape)) {
        try { o[k] = s.parse(v[k]); } catch (err) { throw new Error(`[${k}] -> ${err.message}`); }
      }
      return o;
    }),
    preprocess: (fn, schema) => new Schema((v) => schema.parse(fn(v))),
  };
}

const StatDataSchema = zodMod.createStatDataSchema(makeMiniZod());

// Load real HUD Meridian renderer for read-only visual smoke checks
const hudSrc = fs.readFileSync(path.join(ROOT, 'src', 'frontend', 'hud_liunianxia.js'), 'utf8');
const mStart = hudSrc.indexOf('  // ── 岁录 · 脉境双画卷（只读展示');
const mEnd = hudSrc.indexOf('\n  function renderBag(sd)');
const flattenMatch = hudSrc.match(/  function flattenArts\(wuxue\) \{[\s\S]*?\n  \}/);
const hudCtx = {
  MERIDIAN_TREE_LIGHT_IMG: 'data:image/jpeg;base64,L',
  MERIDIAN_TREE_DARK_IMG: 'data:image/jpeg;base64,D',
  XUANMEN_LIGHT_IMG: 'data:image/jpeg;base64,XL',
  XUANMEN_DARK_IMG: 'data:image/jpeg;base64,XD',
  REALM_INFO: [
    ['未开脉', 100], ['一生', 180], ['二生', 240], ['三生', 310], ['四生', 410],
    ['五生', 530], ['六生', 680], ['七生', 960], ['八生', 1240],
    ['玄一', 1920], ['玄二', 2750], ['玄三', 3950], ['天楼', 6800],
  ],
  PROF_ORDER: ['拙', '灵', '意', '心', '道'],
  ui: { meridianView: null, meridianPick: null },
  esc: (s) => String(s ?? ''),
  getMeridianText: (m) => (!m ? '通畅' : (typeof m === 'string' ? m : (m.状态 || '通畅'))),
};
vm.createContext(hudCtx);
vm.runInContext(`${flattenMatch[0]}\n${hudSrc.slice(mStart, mEnd)}\nthis.__m = { renderMeridian, evaluateMeridianChecklist };`, hudCtx);

// Deterministic PRNG for reproducible 50-turn telemetry
let seed = 20261229;
function detRng() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}

// Initial fresh protagonist (元狩二年三月初一 · 襄州 · 一生初入 · 携「疾风掠影」「耳目通天」先天命格)
let sd = StatDataSchema.parse({
  时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰', 刻: 1, 节气: '惊蛰', 出生月: 3 },
  所在: { 州: '襄州', 具体地点: '襄阳府·玉华集市集', 环境: '晨雾初散，街市渐沸', 归属势力: '官府辖区' },
  主角: {
    姓名: '林清舟', 性别: '男', 年龄: 18, 出身: '江湖散人', 势力: '江湖散人', 职阶: '无',
    先天特质: ['疾风掠影', '耳目通天'],
    境界: { 境: 1, 阶段: '初入', 运劲与玄经: '', 主修招式: '行路剑' },
    气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
    经脉: { 状态: '通畅', 受损处: [] }, 伤势: [], 银两: 8000,
    悟机: { 当前: 0, 保底计数: 0 }, 待报突破: [],
    破境: { 下一目标: '一生·稳固', 目标条件: [], 气脉积淀: 0, 实绩计数: 0, 末次真战日: '', 立意叩关: false, 虐菜累计: 0, 调息累计: 0, 待演破境: '' },
    武学: {
      招式: { 行路剑: { 流派: '剑', 传承: '馆传', 领悟度: '拙', 耗气: 14, 路数: '轻快直刺', 配套同源: false } },
      运劲与玄经: {}, 身法: {}, 秘艺: {},
    },
    手持兵刃: { 名称: '百炼青钢剑', 品阶: '精良', 类别: '剑', 描述: '寻常良铁长剑' },
    护具衣物: { 名称: '青布短褐', 品阶: '寻常', 类别: '护具', 描述: '轻便布衣' },
    坐骑与伴兽: null,
    营生: {}, 名号与通缉: { 称号: '无名少年', 通缉: { 等级: '无', 悬赏文钱: 0, 发文官府: '' } },
  },
  行囊: {
    金创药: { 名称: '金创药', 类别: '丹药', 数量: 3, 效用: '敷创止血，复气血' },
    回气散: { 名称: '回气散', 类别: '丹药', 数量: 2, 效用: '温补丹田，复真气' },
  },
  人物: {
    小雀: { 在场: true, 生死: '存活', 客观关系: '初识', 好感: 10, 情谊: '无', 境界: { 境: 0, 阶段: '无' }, 心声: '这酒香不错' },
    温瓷: { 在场: true, 生死: '存活', 客观关系: '初识', 好感: 5, 情谊: '无', 境界: { 境: 3, 阶段: '稳固' }, 心声: '来客倒有几分眼力' },
  },
  交锋: { 是否交锋: false, 回合: 0, 态势: '正常对招', 维度: '正面硬撼', 战术: '稳守反击', 伤害口径: '实战', 参战方: [] },
  江湖: {
    天下大势: '承平暗涌',
    剧情线: { 当前: '玉华血药劫', 暂停自动接入: false, 空闲计数: 0, 上次结线日: -999, 已计冷却线: [], 已触发: ['玉华血药劫'], 已完成: [], 结局记录: {}, 节点状态: { 玉华血药劫: { 当前幕: '第一幕' } } },
    日程: [], 传闻: [],
  },
});

const combatAcc = cultEng.createCombatAcc();
const metrics = {
  zodTotalMs: 0,
  zodMaxMs: 0,
  fightsCompleted: 0,
  midCombatZeroChecks: 0,
  autoMinorPromotions: 0,
  majorGreenLights: 0,
  wujiEarned: 0,
  wujiSpent: 0,
  silverEarned: 0,
  silverSpent: 0,
  rumorsTriggered: 0,
  hudMeridianChecks: 0,
  combatSyncChecks: 0,
  realmHistory: [],
};

rumorEng.resetRuntimeState();
worldEng.resetRuntimeState();

function stepShichen(n) {
  const r = timeEng.advanceTime(sd.时序, { addShichen: n });
  sd.时序 = r.nextTime;
  return r;
}

function validateTurn(turn, label) {
  const t0 = performance.now();
  sd = StatDataSchema.parse(sd);
  const dt = performance.now() - t0;
  metrics.zodTotalMs += dt;
  if (dt > metrics.zodMaxMs) metrics.zodMaxMs = dt;

  // Hard global invariants every single turn
  assert.ok(Number.isFinite(sd.主角.银两) && sd.主角.银两 >= 0, `Turn ${turn} (${label}): invalid silver ${sd.主角.银两}`);
  assert.ok(sd.主角.气血.当前 >= 0 && sd.主角.气血.当前 <= 100, `Turn ${turn}: HP out of range ${sd.主角.气血.当前}`);
  assert.ok(sd.主角.真气.当前 >= 0 && sd.主角.真气.当前 <= 100, `Turn ${turn}: Qi out of range ${sd.主角.真气.当前}`);
  assert.ok(sd.主角.破境.气脉积淀 >= 0 && sd.主角.破境.气脉积淀 <= 100, `Turn ${turn}: 气脉积淀 out of range`);
  assert.ok(sd.主角.破境.虐菜累计 >= 0 && sd.主角.破境.虐菜累计 <= 30, `Turn ${turn}: 虐菜累计 exceeded cap 30`);
  assert.ok(sd.主角.破境.调息累计 >= 0 && sd.主角.破境.调息累计 <= 20, `Turn ${turn}: 调息累计 exceeded cap 20`);

  // Save isolated floor snapshot every turn
  rumorEng.saveFloorSnapshot(turn, sd, 'sim_50turn');
  metrics.realmHistory.push(`T${turn}:境${sd.主角.境界.境}${sd.主角.境界.阶段}(积${sd.主角.破境.气脉积淀})`);
}

function checkCombatParity(heroObj, skillObj, expectedBeastBonus = null) {
  const r1 = combatRes.computeEffectivePower(heroObj, skillObj);
  const r2 = combatAuto.computeCombatPower(heroObj, skillObj);
  assert.strictEqual(r2.total, r1.effectivePower, `Combat power drift: auto=${r2.total} vs resolver=${r1.effectivePower}`);
  if (expectedBeastBonus !== null) {
    assert.strictEqual(r1.beastBonus, expectedBeastBonus, `Expected beast bonus ${expectedBeastBonus}, got ${r1.beastBonus}`);
    assert.strictEqual(r2.beastBonus, expectedBeastBonus, `Auto engine beast bonus drift: ${r2.beastBonus}`);
  }
  metrics.combatSyncChecks++;
  return r1;
}

function checkHudMeridian(label) {
  const snap = JSON.stringify(sd);
  const html = hudCtx.__m.renderMeridian(sd);
  assert.strictEqual(JSON.stringify(sd), snap, `HUD renderMeridian mutated stat_data at ${label}!`);
  assert.ok(html.includes('djh-mj-stage') && !html.includes('undefined'), `Malformed HUD Meridian HTML at ${label}`);
  metrics.hudMeridianChecks++;
}

// ════════════════════════════════════════════════════════════════════════
// Execute 50 realistic turns spanning Early Mortal -> Mid -> Upper -> Xuanmen
// ════════════════════════════════════════════════════════════════════════
for (let turn = 1; turn <= 50; turn++) {
  const prevSnap = cultEng.captureRealmTurnSnapshot(sd);
  let aiText = '';
  let label = `Turn ${turn}`;

  if (turn >= 1 && turn <= 3) {
    // T1-T3: 3-round fight vs equal-realm foe (境1) — MUST NOT pay mid-combat!
    label = `三回合同境实战 R${turn}`;
    sd.交锋 = { 是否交锋: true, 回合: turn, 态势: '正常对招', 维度: '正面硬撼', 战术: '稳守反击', 伤害口径: '实战', 参战方: ['黑旗哨探'] };
    sd.人物.黑旗哨探 = { 在场: true, 生死: '存活', 客观关系: '敌对', 好感: -80, 情谊: '无', 境界: { 境: 1, 阶段: '稳固' }, 心声: '拿下这小子' };
    sd.主角.气血.当前 = Math.max(40, sd.主角.气血.当前 - 8);
    sd.主角.真气.当前 = Math.max(30, sd.主角.真气.当前 - 10);
    checkCombatParity(sd.主角, { 名称: '行路剑', ...sd.主角.武学.招式.行路剑 }, 0);
    const h = cultEng.settleTurnHuohou(prevSnap, sd, '', combatAcc);
    assert.strictEqual(h.gained, 0, `T${turn}: mid-combat MUST yield 0 Huohou, got ${h.gained}`);
    metrics.midCombatZeroChecks++;
    stepShichen(1);
  } else if (turn === 4) {
    // T4: Fight concludes -> 1 milestone stake (same-day cap armed)
    label = '同境实战收官计1桩';
    sd.交锋.是否交锋 = false;
    sd.人物.黑旗哨探.生死 = '已死';
    sd.人物.黑旗哨探.在场 = false;
    const h = cultEng.settleTurnHuohou(prevSnap, sd, '', combatAcc);
    assert.strictEqual(h.gained, 1, `T4: equal hard fight at 境1 should pay 1 milestone stake, got ${h.gained}`);
    assert.strictEqual(sd.主角.破境.实绩计数, 1);
    metrics.fightsCompleted++;
    aiText = '<悟机契机>生死磨砺｜初战破敌</悟机契机>';
    const w = cultEng.settleTurnCultivation(sd, aiText, { rng: () => 0.01 });
    if (w && w.wujiRes && w.wujiRes.granted) metrics.wujiEarned += w.wujiRes.amount;
    stepShichen(1);
  } else if (turn === 5) {
    // T5: Non-combat HP/Qi drop -> MUST yield ZERO stakes!
    label = '非战斗掉血耗气零加桩';
    sd.主角.气血.当前 = Math.max(30, sd.主角.气血.当前 - 10);
    sd.主角.真气.当前 = Math.max(20, sd.主角.真气.当前 - 15);
    stepShichen(1);
    const h = cultEng.settleTurnHuohou(prevSnap, sd, '', combatAcc);
    assert.strictEqual(h.gained, 0, `T5: non-combat drop must gain 0, got ${h.gained}`);
  } else if (turn >= 6 && turn <= 10) {
    // T6-T10: Sleep/rest spam across 5 full days -> verify ZERO milestone stakes & recovery works
    label = `连休调息零加桩测试 D${turn - 5}`;
    stepShichen(12); // +24h
    timeEng.settleRestRecovery(sd, { hadCombat: false, elapsedShichen: 12 });
    const hRest = cultEng.settleTurnHuohou(prevSnap, sd, '', combatAcc);
    assert.strictEqual(hRest.gained, 0, `T${turn}: pure rest must gain 0 stakes`);
    if (turn === 10) {
      assert.strictEqual(sd.主角.破境.实绩计数, 1, 'T10: 5 full days rest must keep 实绩计数 at 1');
    }
  } else if (turn >= 11 && turn <= 15) {
    // T11-T15: Plot act (0 stakes) + Plot completion (+1 stake -> silent minor promotion to 一生·稳固!) + <combat_panel> fallback fight
    label = `剧情完结静默升稳固与演武笺兜底 T${turn}`;
    if (turn === 11) {
      sd.江湖.剧情线.节点状态.玉华血药劫.当前幕 = '第二幕';
      const hAct = cultEng.settleTurnHuohou(prevSnap, sd, '', combatAcc);
      assert.strictEqual(hAct.gained, 0, 'T11: plot act switch alone must gain 0');
    } else if (turn === 12) {
      sd.江湖.剧情线.已完成.push('玉华血药劫');
      sd.江湖.剧情线.当前 = '';
      sd.主角.银两 += 5000;
      metrics.silverEarned += 5000;
      const hDone = cultEng.settleTurnHuohou(prevSnap, sd, '', combatAcc);
      if (hDone.promoted) metrics.autoMinorPromotions++;
      assert.strictEqual(hDone.promoted, true, 'T12: 2nd stake at 境1 must silently promote 一生·初入 -> 一生·稳固');
      assert.strictEqual(sd.主角.境界.阶段, '稳固');
      assert.ok(cultEng.buildPendingRealmBlock(sd).includes('严禁为小阶输出 <breakthrough_panel>'));
      checkHudMeridian('T12-silent-promoted');
    } else if (turn === 13) {
      // Next turn automatically clears silent pending hint without needing <breakthrough_panel>
      const hClr = cultEng.settleTurnHuohou(prevSnap, sd, '今日于街巷行步，只觉气息比前日更稳。', combatAcc);
      assert.strictEqual(hClr.clearedPending, true, 'T13: silent pending hint must auto-clear next turn');
      assert.strictEqual(sd.主角.破境.待演破境, '');
    } else if (turn === 14) {
      // Single-turn <combat_panel> fallback (without setting 是否交锋=true!) -> MUST award 1 stake!
      const panelText = '<combat_panel>\n[战场|襄阳西郊]\n[己方|林秋白｜一生·稳固｜行路剑]\n[敌方|二生刀客｜二生·初入｜雁翎刀]\n[境差态势|越境苦战]\n[关键一招|反手刺腕]\n[战果消耗|敌方退走]\n</combat_panel>';
      const h = cultEng.settleTurnHuohou(prevSnap, sd, panelText, combatAcc);
      metrics.fightsCompleted++;
      assert.strictEqual(h.gained, 1, 'T14: <combat_panel> fallback must award 1 stake');
      assert.strictEqual(sd.主角.破境.实绩计数, 1);
    } else if (turn === 15) {
      // Same-day second <combat_panel> -> blocked by same-day 1-stake cap!
      const panelText2 = '<combat_panel>\n[战场|襄阳西郊二寨]\n[己方|林秋白｜一生·稳固｜行路剑]\n[敌方|二生斧手｜二生·初入｜板斧]\n[境差态势|再战]\n[关键一招|挑腕夺斧]\n[战果消耗|敌溃]\n</combat_panel>';
      const h2 = cultEng.settleTurnHuohou(prevSnap, sd, panelText2, combatAcc);
      assert.strictEqual(h2.gained, 0, 'T15: same-day second combat must yield 0 stakes');
    }
    stepShichen(2);
  } else if (turn >= 16 && turn <= 20) {
    // T16-T20: Market, Bag use, Casino, Wuji breakthrough (拙->灵 3), & Cross-province Dijkstra travel with 疾风掠影 trait
    label = `经济坊市/悟机破招/跨州赶路 T${turn}`;
    if (turn === 16) {
      const beforeSilver = sd.主角.银两;
      const bRes = econEng.buyMarketItem(sd, '金创药', 2);
      assert.strictEqual(bRes.ok, true, `Market buy failed: ${bRes.reason}`);
      metrics.silverSpent += (beforeSilver - sd.主角.银两);
      sd.主角.气血.当前 = 70;
      const uRes = econEng.useBagItem(sd, '金创药');
      assert.strictEqual(uRes.ok, true, `Bag use failed: ${uRes.reason}`);
      assert.ok(sd.主角.气血.当前 > 70, '金创药 must heal HP');
    } else if (turn === 17) {
      const pre = sd.主角.银两;
      const cRes = econEng.rollCasinoBet(sd, { betType: '大', amount: 500 }, { rng: detRng });
      assert.strictEqual(cRes.ok, true);
      if (sd.主角.银两 > pre) metrics.silverEarned += (sd.主角.银两 - pre);
      else metrics.silverSpent += (pre - sd.主角.银两);
    } else if (turn === 18) {
      // Earn Wuji and break 行路剑 拙->灵 (cost 3)
      sd.主角.悟机.当前 += 5;
      metrics.wujiEarned += 5;
      const br = cultEng.attemptBreakthrough(sd, '招式', '行路剑');
      assert.strictEqual(br.ok, true);
      assert.strictEqual(br.spentWuji, 3);
      assert.strictEqual(sd.主角.武学.招式.行路剑.领悟度, '灵');
      metrics.wujiSpent += br.spentWuji;
      cultEng.settleTurnCultivation(sd, '<proficiency_panel>\n[武学名|行路剑]\n</proficiency_panel>');
      assert.strictEqual(sd.主角.待报突破.length, 0);
    } else if (turn === 19) {
      // Cross-province travel 襄州 -> 汴京 (verify 疾风掠影 travelDiscountPct is active in pre-turn fact)
      const fact = timeEng.buildPreTurnFact(sd, '我即刻启程赶往汴京。');
      assert.ok(fact && fact.includes('汴京') && fact.includes('疾风掠影'), `Cross-province travel fact must compute route to 汴京 with 疾风掠影, got: ${fact}`);
      sd.所在.州 = '汴京';
      sd.所在.具体地点 = '汴京·樊楼外街';
      stepShichen(48); // 4 days travel
    } else if (turn === 20) {
      // Check calendar almanac includes newly added schedules (e.g. 万寿大典 / 少年潜龙会 / 春水诗剑会)
      const cal = timeEng.computeCalendarState(sd.时序);
      assert.ok(cal && Array.isArray(cal.allEntries) ? cal.allEntries.length >= 30 : truth.ALMANAC.length >= 35, 'ALMANAC must contain all 21 schedules + 14 festivals');
      assert.ok(truth.ALMANAC.some(x => x.id === 'sched_wanshou') && truth.ALMANAC.some(x => x.id === 'sched_lunjianhui'));
    }
  } else if (turn >= 21 && turn <= 25) {
    // T21-T25: Test 六生·圆满 hard gate (blocked without 运劲 + 1意 -> unlocked after custom 运劲 + 破招)
    label = `六破七离体束气关硬锁测试 T${turn}`;
    if (turn === 21) {
      sd.主角.境界 = { 境: 6, 阶段: '圆满', 运劲与玄经: '', 主修招式: '行路剑' };
      sd.主角.破境.实绩计数 = 3;
      sd.主角.破境.气脉积淀 = 100;
      sd.主角.破境.立意叩关 = false;
      // Missing 运劲 and 意 -> MUST NOT emit green light!
      assert.strictEqual(cultEng.buildBreakthroughReadyBlock(sd), '', 'T21: 六生圆满 missing 运劲/意 MUST block green light');
      assert.strictEqual(cultEng.armMajorBreakthrough(sd, true).ok, false, 'T21: missing hard gate must reject 立意叩关');
      assert.ok(cultEng.buildMeridianGuardBlock(sd).includes('离体束气关'));
      checkHudMeridian('T21-realm6-locked');
    } else if (turn === 22) {
      // Low-foe stress: beat 12 low-realm foes (境2 vs 境6) -> MUST yield ZERO stakes!
      sd.主角.破境.实绩计数 = 0;
      sd.主角.破境.气脉积淀 = 0;
      for (let k = 0; k < 12; k++) {
        sd.交锋.是否交锋 = true;
        sd.交锋.参战方 = ['草寇'];
        sd.人物.草寇 = { 在场: true, 生死: '存活', 客观关系: '敌对', 好感: -50, 情谊: '无', 境界: { 境: 2, 阶段: '初入' }, 心声: '' };
        const s0 = cultEng.captureRealmTurnSnapshot(sd);
        sd.交锋.是否交锋 = false;
        assert.strictEqual(cultEng.settleTurnHuohou(s0, sd, '', combatAcc).gained, 0, 'Low-foe must yield 0 stakes');
      }
      assert.strictEqual(sd.主角.破境.实绩计数, 3, '圆满 stays full even when low-foe grants 0 stakes');
      sd.人物.草寇.在场 = false;
    } else if (turn === 23) {
      // Break 行路剑 灵->意 (馆传 costs 12 Wuji -> +1 stake!) + create custom 运劲 (costs 18 Wuji -> +1 stake!)
      sd.主角.悟机.当前 += 35;
      metrics.wujiEarned += 35;
      const bYi = cultEng.attemptBreakthrough(sd, '招式', '行路剑');
      assert.strictEqual(bYi.ok, true);
      assert.strictEqual(bYi.spentWuji, 12, '馆传 灵->意 must cost 12 Wuji');
      assert.strictEqual(bYi.milestoneGained, 1, 'Breaking to 意 at 境6 must award 1 stake');
      metrics.wujiSpent += bYi.spentWuji;
      const yj = cultEng.createCustomYunjin(sd, { name: '青霜劲', aspect: '凝寒', method: '以寒意束剑气归脉' });
      assert.strictEqual(yj.ok, true, `Custom yunjin failed: ${yj.reason}`);
      assert.strictEqual(yj.spentWuji, 18);
      assert.strictEqual(yj.milestoneGained, 1, 'Creating custom yunjin must award 1 stake');
      metrics.wujiSpent += yj.spentWuji;
    } else if (turn === 24) {
      // Now 六生圆满 has 运劲 + 1意 + 3 stakes -> player arms 「立意叩关」 -> URGENT GREEN LIGHT MUST FIRE!
      sd.主角.破境.实绩计数 = 3;
      sd.主角.破境.气脉积淀 = 100;
      const arm6 = cultEng.armMajorBreakthrough(sd, true);
      assert.strictEqual(arm6.ok, true, 'T24: 六生圆满 ready must allow 立意叩关');
      const green = cultEng.buildBreakthroughReadyBlock(sd);
      assert.ok(green.includes('<engine_breakthrough_ready>') && green.includes('玩家已立意叩关') && green.includes('七生·初入'), 'T24: 六生圆满 armed must emit urgent green light');
      metrics.majorGreenLights++;
      // AI narrates breakthrough to 七生·初入
      sd.主角.境界.境 = 7;
      sd.主角.境界.阶段 = '初入';
      const h = cultEng.settleTurnHuohou(prevSnap, sd, '<breakthrough_panel>六破七</breakthrough_panel>', combatAcc);
      assert.strictEqual(sd.主角.破境.实绩计数, 0, 'T24: crossing major realm must reset 实绩计数 to 0');
      assert.strictEqual(sd.主角.破境.立意叩关, false, 'T24: crossing major realm must disarm 立意叩关');
    } else if (turn === 25) {
      // Create custom 脉传 sword art (cost 12 Wuji)
      sd.主角.悟机.当前 += 15;
      metrics.wujiEarned += 15;
      const ca = cultEng.createCustomArt(sd, { name: '秋水长天剑', cat: '招式', style: '剑', lineage: '脉传', essence: '以水势叠劲破阵' });
      assert.strictEqual(ca.ok, true, `Custom art failed: ${ca.reason}`);
      metrics.wujiSpent += ca.spentWuji;
    }
    stepShichen(2);
  } else if (turn >= 26 && turn <= 35) {
    // T26-T35: Chain-breakthrough brittle meridian (虚浮岔脉), beast 折合境界=7 乘黄 + feeding, rumor 4-gate + rumorBoost
    label = `连破虚浮/异兽折合境界/不由己传闻 T${turn}`;
    if (turn === 26) {
      // Simulate AI chain breakthrough jumping 2 steps (七生·初入 -> 七生·圆满) -> enforceChainBreakthroughBrittle!
      const prevStep = cultEng.realmStepOf(sd.主角.境界);
      sd.主角.境界.阶段 = '圆满';
      const brittle = cultEng.enforceChainBreakthroughBrittle(prevStep, sd);
      assert.strictEqual(brittle, true, 'T26: 2-step chain jump must mark 虚浮岔脉');
      assert.strictEqual(sd.主角.经脉.状态, '虚浮岔脉');
      // Brittle meridian must cap stakes below full and block green light
      sd.主角.破境.实绩计数 = 2;
      sd.主角.破境.气脉积淀 = 67;
      sd.交锋.是否交锋 = true;
      sd.交锋.参战方 = ['七生强敌'];
      sd.人物.七生强敌 = { 在场: true, 生死: '存活', 客观关系: '敌对', 好感: -80, 情谊: '无', 境界: { 境: 7, 阶段: '稳固' }, 心声: '' };
      const s0 = cultEng.captureRealmTurnSnapshot(sd);
      sd.交锋.是否交锋 = false;
      cultEng.settleTurnHuohou(s0, sd, '', combatAcc);
      assert.strictEqual(sd.主角.破境.实绩计数, 2, 'T26: 虚浮岔脉 must cap 实绩计数 at need - 1 (2)');
      assert.ok(sd.主角.破境.气脉积淀 <= 99, 'T26: 虚浮岔脉 must cap 气脉积淀 <= 99');
      assert.strictEqual(cultEng.buildBreakthroughReadyBlock(sd), '', 'T26: 虚浮岔脉 must block major green light');
      sd.人物.七生强敌.在场 = false;
      checkHudMeridian('T26-brittle');
    } else if (turn === 27) {
      // Heal brittle meridian back to 通畅
      sd.主角.经脉 = { 状态: '通畅', 受损处: [] };
    } else if (turn === 28) {
      // Acquire Shan-Hai Beast 乘黄 with REAL Schema field 折合境界: 7!
      sd.主角.坐骑与伴兽 = { 名称: '乘黄', 类型: '山海异兽', 折合境界: 7, 亲近: 82, 体况: '充盈', 饥饿: 15, 特质: '踏风逐日' };
      // Verify BOTH combat_resolver and combat_auto_engine read 折合境界=7 (+460), NOT fallback 4 (+180)!
      checkCombatParity(sd.主角, { 名称: '行路剑', ...sd.主角.武学.招式.行路剑 }, 460);
    } else if (turn === 29) {
      // Feed beast via careMountOrBeast('feed')
      const preBeastSilver = sd.主角.银两;
      const care = econEng.careMountOrBeast(sd, 'feed');
      assert.strictEqual(care.ok, true, `Beast care failed: ${care.reason}`);
      metrics.silverSpent += Math.max(0, preBeastSilver - sd.主角.银两);
    } else if (turn >= 30 && turn <= 34) {
      // Rumor 4-gate stress (in Hangzhou teahouse, idle plot, with 耳目通天 rumorBoost trait)
      sd.所在.州 = '杭州';
      sd.所在.具体地点 = '杭州·清河坊茶楼';
      const rFact = rumorEng.buildPreTurnRumorFact(sd, {
        userInput: '我在茶楼喝茶听听杭州近来有什么风声。',
        pool: [
          { id: 'r_hz_1', prov: '杭州', kind: '风声', text: '西湖金雀画舫近夜来了一批北地客商。', minRealm: 1 },
          { id: 'r_hz_2', prov: '杭州', kind: '风声', text: '钱塘码头今晨起雾，漕船延误半日。', minRealm: 1 },
        ],
        rng: detRng,
      });
      if (rFact) metrics.rumorsTriggered++;
    } else if (turn === 35) {
      // Verify equipment 35%承托锁 (low realm holding 神兵 cannot get full flat +300)
      const lowHero = {
        境界: { 境: 1, 阶段: '初入' },
        手持兵刃: { 名称: '太白', 品阶: '神兵' },
        护具衣物: { 名称: '玄甲', 品阶: '神兵' },
        气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 }, 经脉: { 状态: '通畅' }, 伤势: [],
      };
      const lowP = checkCombatParity(lowHero, { 名称: '基础剑', 传承: '馆传', 领悟度: '拙' }, 0);
      assert.strictEqual(lowP.gearCapped, true, 'Low realm holding 神兵 must trigger gearCapped=true');
      assert.ok(lowP.actualGearBonus <= Math.round(lowP.martialBody * 0.35) + 1, `35% gear cap violated: gear=${lowP.actualGearBonus}, body=${lowP.martialBody}`);
    }
    stepShichen(3);
  } else if (turn >= 36 && turn <= 44) {
    // T36-T44: 八叩玄 hard gate (3意 + 自创《玄经》42 Wuji) -> 踏入玄一 -> 登临玄二 + 螭吻 折合境界: 10
    label = `八叩玄自创玄经与玄门压测 T${turn}`;
    if (turn === 36) {
      sd.主角.境界 = { 境: 8, 阶段: '圆满', 运劲与玄经: '青霜劲', 主修招式: '行路剑' };
      sd.主角.破境.实绩计数 = 4;
      sd.主角.破境.气脉积淀 = 100;
      sd.主角.武学.招式.秋水长天剑.领悟度 = '意';
      sd.主角.武学.身法.凌波步 = { 传承: '脉传', 领悟度: '意', 耗气: 10, 专长: '脱身', 路数: '步法轻灵' };
      sd.主角.武学.招式.行路剑.领悟度 = '心';
      // Still missing 《玄经》 -> MUST block 八叩玄 green light!
      assert.strictEqual(cultEng.buildBreakthroughReadyBlock(sd), '', 'T36: 八生圆满 without 玄经 must block green light');
    } else if (turn === 37) {
      // Self-create 《玄经》 (costs 42 Wuji, requires real flaw >= 4 chars)
      sd.主角.悟机.当前 += 45;
      metrics.wujiEarned += 45;
      const xj = cultEng.createCustomXuanjing(sd, {
        name: '霜天玄经',
        aspect: '秋霜肃杀',
        phenomenon: '周身十丈落霜无声',
        flaw: '连战过久寒气逆冲心脉，须温药化瘀',
      });
      assert.strictEqual(xj.ok, true, `Custom xuanjing failed: ${xj.reason}`);
      assert.strictEqual(xj.spentWuji, 42);
      metrics.wujiSpent += xj.spentWuji;
    } else if (turn === 38) {
      // Now 八叩玄 ready -> GREEN LIGHT!
      const green = cultEng.buildBreakthroughReadyBlock(sd);
      assert.ok(green.includes('<engine_breakthrough_ready>') && green.includes('玄一·初入'), 'T38: 八叩玄 ready must emit green light');
      metrics.majorGreenLights++;
      sd.主角.境界.境 = 9;
      sd.主角.境界.阶段 = '初入';
      cultEng.settleTurnHuohou(prevSnap, sd, '<breakthrough_panel>八叩玄</breakthrough_panel>', combatAcc);
      checkHudMeridian('T38-xuan1');
    } else if (turn >= 39 && turn <= 43) {
      // High-tier beast 螭吻 (折合境界: 10 -> +1300) + 玄一 -> 玄二 combat parity
      sd.主角.坐骑与伴兽 = { 名称: '螭吻', 类型: '山海异兽', 折合境界: 10, 亲近: 90, 体况: '充盈', 饥饿: 10, 特质: '吞云御浪' };
      checkCombatParity(sd.主角, { 名称: '行路剑', ...sd.主角.武学.招式.行路剑 }, 1300);
      if (turn === 42) {
        sd.主角.境界.境 = 10;
        sd.主角.境界.阶段 = '稳固';
        checkHudMeridian('T42-xuan2');
      }
    } else if (turn === 44) {
      // Dual-identity merge check inside Zod: adding 涂山小雀 & 长夜欢 alongside 小雀 & 温瓷 must merge cleanly
      sd.人物.涂山小雀 = { 在场: true, 生死: '存活', 客观关系: '熟识', 好感: 45, 情谊: '无', 境界: { 境: 8, 阶段: '初入' }, 身份已揭晓: false, 心声: '' };
      sd.人物.长夜欢 = { 在场: true, 生死: '存活', 客观关系: '熟识', 好感: 30, 情谊: '无', 境界: { 境: 3, 阶段: '稳固' }, 身份已揭晓: false, 心声: '' };
    }
    stepShichen(4);
  } else {
    // T45-T50: World situation northern war escalation, price factor shift, 玄三 -> 天楼 barrier & HUD Tianlou render
    label = `天下大势演进与天楼终检 T${turn}`;
    sd.所在.州 = '燕云';
    sd.所在.具体地点 = '燕云·苍梧镇军驿';
    if (turn === 45) {
      // Verify dual-identity deduplication merged 小雀/涂山小雀 and 温瓷/长夜欢
      const npcKeys = Object.keys(sd.人物);
      assert.ok(!(npcKeys.includes('小雀') && npcKeys.includes('涂山小雀')), '小雀 & 涂山小雀 must be merged by Zod');
      assert.ok(!(npcKeys.includes('长夜欢') && npcKeys.includes('温瓷')), '长夜欢 & 温瓷 must be merged by Zod');
    }
    if (turn === 46) {
      sd.江湖.天下大势 = '北疆告急';
      const pFactor = worldEng.getProvincePriceFactor(sd, '燕云');
      assert.ok(pFactor >= 1.1, `北疆告急 in 燕云 should raise price factor, got ${pFactor}`);
      worldEng.settleTurnSituation(sd, '北元狼骑叩关，燕云边镇烽火连天。');
    }
    if (turn === 48) {
      // 玄三圆满 vs 天楼初入 -> 天楼大道壁垒 MUST trigger
      sd.主角.境界 = { 境: 11, 阶段: '圆满', 运劲与玄经: '霜天玄经', 主修招式: '行路剑' };
      const tianlou = {
        姓名: '天楼隐圣', 境界: { 境: 12, 阶段: '初入' },
        运劲与玄经: { 和光同尘: { 类别: '玄经', 领悟度: '道' } },
        气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 }, 经脉: { 状态: '通畅' }, 伤势: [],
      };
      const duel = combatRes.resolveAction({ attacker: sd.主角, defender: tianlou, skill: { 名称: '行路剑', 传承: '心传', 领悟度: '心' }, roll: 20 });
      assert.strictEqual(duel.allowed, false);
      assert.strictEqual(duel.triggerBarrier, '天楼大道壁垒');
      checkHudMeridian('T48-xuan3');
    }
    if (turn === 50) {
      sd.主角.境界 = { 境: 12, 阶段: '圆满', 运劲与玄经: '霜天玄经', 主修招式: '行路剑' };
      checkHudMeridian('T50-tianlou');
      // Verify 30-floor ring buffer eviction & recent floor restore intact without cross-chat pollution
      assert.strictEqual(rumorEng.restoreFloorSnapshot(10, 'sim_50turn'), null, 'T10 should be evicted by MAX_SNAPSHOTS=30 ring buffer');
      const snapT45 = rumorEng.restoreFloorSnapshot(45, 'sim_50turn');
      assert.ok(snapT45 && snapT45.所在.州 === '燕云' && snapT45.主角.坐骑与伴兽.折合境界 === 10, 'Recent floor snapshot T45 must restore intact');
    }
    stepShichen(2);
  }

  validateTurn(turn, label);
}

// Final assertions across the entire 50-turn campaign
assert.strictEqual(metrics.midCombatZeroChecks, 3);
assert.strictEqual(metrics.autoMinorPromotions, 1);
assert.strictEqual(metrics.majorGreenLights, 2);
assert.ok(metrics.combatSyncChecks >= 7);
assert.ok(metrics.hudMeridianChecks >= 6);
assert.ok(metrics.rumorsTriggered >= 1, 'Expected at least 1 rumor triggered in Hangzhou teahouse');

const avgZodMs = (metrics.zodTotalMs / 50).toFixed(2);
console.log('================================================================');
console.log('[PASS] test_50turn_sim.js — 50/50 turns passed ALL invariants & Zod v4 validation!');
console.log(`  Zod parse perf : avg ${avgZodMs} ms/turn (max ${metrics.zodMaxMs.toFixed(2)} ms, total ${metrics.zodTotalMs.toFixed(1)} ms)`);
console.log(`  Combat parity  : ${metrics.combatSyncChecks} checks (1:1 resolver==auto, beast 折合境界 7=+460 & 10=+1300, 35% gear cap OK)`);
console.log(`  Huohou pacing  : ${metrics.midCombatZeroChecks} mid-combat 0-gain checks, ${metrics.autoMinorPromotions} auto-minor, ${metrics.majorGreenLights} major green-lights, caps 30/20 enforced`);
console.log(`  Economy & Wuji : Silver +${metrics.silverEarned}/-${metrics.silverSpent}文 (end ${sd.主角.银两}文) | Wuji +${metrics.wujiEarned}/-${metrics.wujiSpent} (end ${sd.主角.悟机.当前})`);
console.log(`  Rumors & HUD   : ${metrics.rumorsTriggered} rumors fired | ${metrics.hudMeridianChecks} read-only Meridian renders | Dual-ID merge OK`);
console.log('================================================================');
