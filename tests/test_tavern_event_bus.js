'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

/**
 * Simulated Real SillyTavern TavernHelper Event-Bus Integration Test:
 * Verifies that packaged scripts inside `build/刀剑遣流年_v0.6.1.json` actually bind to
 * lowercase SillyTavern events (`message_received`, `generation_after_commands`,
 * `message_deleted`, `message_swiped`) via `tavern_events.*`, fire cleanly end-to-end,
 * enforce negation guards, and never mutate martial arts on "他没指点我。".
 */
async function main() {
  const { resolveLatestCardPath } = require('./_card_path');
  const { cardPath } = resolveLatestCardPath();
  const card = JSON.parse(fs.readFileSync(cardPath, 'utf8'));

  const listeners = new Map();
  const injected = new Map();
  const chatMessages = [];
  const chatVars = {
    stat_data: {
      时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰', 节气: '惊蛰', 出生月: 3 },
      所在: { 州: '襄州', 具体地点: '襄阳府·玉华集茶肆', 环境: '晨雾微凉' },
      主角: {
        姓名: '沈清舟', 性别: '男', 年龄: 18, 生死: '存活', 势力: '真武',
        境界: { 境: 2, 阶段: '无', 主修招式: '十路剑' },
        气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
        经脉: { 状态: '通畅', 受损处: [] }, 伤势: [], 银两: 5000, 营生: {},
        武学: { 招式: { '十路剑': { 流派: '剑', 传承: '馆传', 领悟度: '拙' } }, 运劲与玄经: {}, 身法: {}, 秘艺: {} },
        悟机: { 当前: 2, 保底计数: 0 },
        待报突破: [],
      },
      行囊: {}, 人物: {
        '赵铁手': { 姓名: '赵铁手', 在场: true, 生死: '存活', 境界: { 境: 4, 阶段: '稳固' }, 气血: { 当前: 72, 上限: 90 } },
      },
      交锋: { 是否交锋: false, 回合: 0 },
      江湖: { 天下大势: '承平暗涌', 日程: [], 剧情线: { 当前: '', 已触发: [], 已完成: [], 结局记录: {} } },
    },
  };

  // Real SillyTavern event_types enum: UPPERCASE keys -> lowercase string values!
  const tavern_events = Object.freeze({
    GENERATION_AFTER_COMMANDS: 'generation_after_commands',
    MESSAGE_RECEIVED: 'message_received',
    CHAT_CHANGED: 'chat_changed',
    MESSAGE_SWIPED: 'message_swiped',
    MESSAGE_DELETED: 'message_deleted',
  });

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    tavern_events,
    eventOn(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    async getVariables() {
      return JSON.parse(JSON.stringify(chatVars));
    },
    async replaceVariables(next) {
      Object.assign(chatVars, JSON.parse(JSON.stringify(next)));
    },
    async getChatMessages(range) {
      if (range === -1) return chatMessages.length ? [chatMessages[chatMessages.length - 1]] : [];
      return chatMessages.slice();
    },
    async injectPrompts(list) {
      for (const item of list) injected.set(item.id, item.content);
    },
    async uninjectPrompts(ids) {
      for (const id of ids) injected.delete(id);
    },
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  sandbox.parent = sandbox;
  vm.createContext(sandbox);

  // Execute packaged Engine 03..09 directly from the built V3 card!
  const engineScripts = card.data.extensions.tavern_helper.scripts.filter(s =>
    /^0[3-9]\s*·/.test(s.name)
  );
  assert.strictEqual(engineScripts.length, 7, 'Expected 7 runtime engines (03..09)');
  for (const sc of engineScripts) {
    vm.runInContext(sc.content, sandbox, { filename: sc.name });
  }

  // 1. Assert ZERO listeners registered on broken uppercase names
  assert.strictEqual((listeners.get('MESSAGE_RECEIVED') || []).length, 0, 'Must NOT listen to uppercase MESSAGE_RECEIVED');
  assert.strictEqual((listeners.get('GENERATION_AFTER_COMMANDS') || []).length, 0, 'Must NOT listen to uppercase GENERATION_AFTER_COMMANDS');
  assert.ok((listeners.get('message_received') || []).length >= 2, 'Expected lowercase message_received listeners');
  assert.ok((listeners.get('generation_after_commands') || []).length >= 5, 'Expected lowercase generation_after_commands listeners');

  async function emit(ev) {
    const fns = listeners.get(ev) || [];
    for (const fn of fns) {
      await fn();
    }
    return fns.length;
  }

  // 2. Idle chat and negated combat intent must not inject combat facts
  chatMessages.push({ message_id: 1, message: '我没拔剑，也不想前往汴京，更绝不押大二两银子。' });
  await emit('generation_after_commands');
  assert.strictEqual(injected.has('djqln_combat_verdict'), false, 'Legacy hard combat verdict must never be injected');
  assert.strictEqual(injected.has('djqln_combat_dice'), false, 'Negated combat intent must not inject dice');
  assert.strictEqual(injected.has('djqln_economy_fact'), false, 'Negated bet must not trigger casino');
  assert.strictEqual((injected.get('djqln_time_route_fact') || '').includes('最短路线'), false, 'Negated travel must not trigger route');
  // Town + idle storyline + cooldown ready -> rumor slip is a background candidate only
  assert.ok((injected.get('djqln_rumor_fact') || '').includes('<rumor_slip>'), 'Expected rumor_slip candidate on idle town turn');
  assert.ok((injected.get('djqln_rumor_fact') || '').includes('不得要求正文呈现'), 'Rumors must not force a scene into the reply');

  // 3. Test real message_received with "他没指点我。" (0 elapsed time, scene_card unchanged)
  const artBefore = JSON.stringify(chatVars.stat_data.主角.武学);
  chatMessages.push({
    message_id: 2,
    message: '<scene_card>元狩二年三月初一 · 辰时｜惊蛰｜晨｜微凉｜襄州·玉华集｜自由游历</scene_card>\n<content>他没指点我。</content>',
  });
  const recvCount = await emit('message_received');
  assert.ok(recvCount >= 2, 'message_received must actually fire');
  assert.strictEqual(JSON.stringify(chatVars.stat_data.主角.武学), artBefore, '"他没指点我。" must not change martial art state');
  assert.strictEqual(chatVars.stat_data.时序.时辰, '辰');

  // 4. Test real message_received advancing time + saving snapshot on floor 3
  chatMessages.push({
    message_id: 3,
    message: '<scene_card>元狩二年三月初二 · 午时｜惊蛰｜昼｜晴｜襄州·玉华集｜自由游历</scene_card>\n<content>次日午时，我在茶肆听风。</content>',
  });
  await emit('message_received');
  assert.strictEqual(chatVars.stat_data.时序.日, 2, 'Time engine must advance day on lowercase message_received');
  assert.strictEqual(chatVars.stat_data.时序.时辰, '午', 'Time engine must advance shichen on lowercase message_received');
  assert.ok(sandbox.DJQLN_RUMOR_GUARD.listSnapshots().some(x => x.floorId === 2), 'Floor 2 snapshot must exist');
  assert.ok(sandbox.DJQLN_RUMOR_GUARD.listSnapshots().some(x => x.floorId === 3), 'Floor 3 snapshot must exist');

  // 5. Test message_deleted restoring floor 2 snapshot cleanly!
  chatMessages.pop(); // remove floor 3, latest is floor 2 again
  await emit('message_deleted');
  assert.strictEqual(chatVars.stat_data.时序.日, 1, 'message_deleted must restore floor 2 snapshot (day 1)');
  assert.strictEqual(chatVars.stat_data.时序.时辰, '辰', 'message_deleted must restore floor 2 snapshot (辰时)');

  // 6. Romance, helping, and care actions stay outside combat
  chatMessages.push({ message_id: 4, message: '我拦下女主，拥她入怀，又替她上药。' });
  await emit('generation_after_commands');
  assert.strictEqual(injected.has('djqln_combat_dice'), false, 'Romance and care must not inject combat dice');

  // Explicit combat action receives neutral dice; explicit bet remains numerically settled
  chatMessages.push({ message_id: 5, message: '我已拔剑迎战赵铁手！' });
  await emit('generation_after_commands');
  const combatDice = injected.get('djqln_combat_dice') || '';
  assert.ok(combatDice.includes('<engine_combat_dice>'), 'True-RNG dice pool must be injected for an explicit combat action');
  assert.ok(combatDice.includes('赵铁手（四生·稳固 气血72/90｜有效战力'), 'Dice pool must serialize object HP and v3.1 combat power');
  assert.strictEqual(combatDice.includes('敌方：'), false, 'Dice pool must never assign a foe');

  chatMessages.push({ message_id: 5, message: '我拍出二两银子押大！' });
  await emit('generation_after_commands');
  assert.strictEqual(injected.has('djqln_combat_verdict'), false, 'Must not inject legacy forced combat verdict');
  const receipt = injected.get('djqln_economy_fact');
  assert.ok(receipt.includes('瓦市赌坊·已执行下注实算'));
  const afterBet = chatVars.stat_data.主角.银两;
  assert.strictEqual(Math.abs(afterBet - 5000), 2000);
  await Promise.all([emit('generation_after_commands'), emit('generation_after_commands')]);
  assert.strictEqual(chatVars.stat_data.主角.银两, afterBet);
  assert.strictEqual(injected.get('djqln_economy_fact'), receipt);
  chatMessages.push({ message_id: 6, role: 'user', message: '我拍出二两银子押大！' });
  await emit('generation_after_commands');
  assert.strictEqual(Math.abs(chatVars.stat_data.主角.银两 - afterBet), 2000);

  chatMessages.pop();
  const beforeRevisit = chatVars.stat_data.主角.银两;
  await emit('generation_after_commands');
  assert.strictEqual(chatVars.stat_data.主角.银两, beforeRevisit, 'A → B → A must not settle A twice');
  assert.strictEqual(injected.get('djqln_economy_fact'), receipt);

  const hudA = { id: 'a', summary: '买了一袋干粮' };
  const hudB = { id: 'b', summary: '买了一袋干粮' };
  chatVars.djqln_hud_pending_actions = ['旧格式回执', hudA];
  await emit('generation_after_commands');
  assert.ok(injected.get('djqln_hud_action_receipt').includes('旧格式回执'));
  assert.ok(injected.get('djqln_hud_action_receipt').includes(hudA.summary));
  chatVars.djqln_hud_pending_actions.push(hudB);
  chatMessages.push({ message_id: 6, role: 'assistant', message: '庄家收了骰钟。' });
  await emit('message_received');
  assert.deepStrictEqual(chatVars.djqln_hud_pending_actions, [hudB]);
  await emit('message_received');
  assert.deepStrictEqual(chatVars.djqln_hud_pending_actions, [hudB]);

  // v3.6.3 regression 1: reply jumping +2 floors still clears sent HUD receipt
  injected.delete('djqln_hud_action_receipt');
  await emit('generation_after_commands');
  assert.ok(injected.get('djqln_hud_action_receipt').includes(hudB.summary));
  chatMessages.push({ message_id: 8, role: 'assistant', message: '掌柜收好银两。' });
  await emit('message_received');
  assert.deepStrictEqual(chatVars.djqln_hud_pending_actions, [], 'HUD receipt must clear even when reply floor jumps +2');

  // v3.6.3 regression 2: stale receipt with floor <= current - 2 self-expires and is NEVER re-injected
  chatVars.djqln_hud_pending_actions = [{ id: 'stale', summary: '已穿妥「东瀛公卿狩衣」（寻常）', floor: 5 }];
  chatMessages.push({ message_id: 9, role: 'user', message: '继续赶路。' });
  injected.delete('djqln_hud_action_receipt');
  await emit('generation_after_commands');
  assert.strictEqual(injected.has('djqln_hud_action_receipt'), false, 'Stale HUD receipt must expire without injecting');
  assert.deepStrictEqual(chatVars.djqln_hud_pending_actions, [], 'Stale HUD receipt must be removed from chatVars');

  // v3.6.5 regression: 《流年鉴》 spring echo fires ONCE in tea house, persists to djqln_echo_shown_keys, and stays silent next turn
  chatVars.stat_data.时序 = { 年: 2, 月: 3, 日: 1, 时辰: '辰', 刻: 1, 节气: '惊蛰', 出生月: 3 };
  chatVars.stat_data.所在 = { 州: '襄州', 具体地点: '襄阳府·玉华集茶肆', 环境: '晴' };
  chatVars.stat_data.交锋 = { 是否交锋: false };
  chatVars.djqln_echo_shown_keys = [];
  chatMessages.push({ message_id: 10, role: 'user', message: '喝口早茶。' });
  injected.delete('djqln_time_route_fact');
  await emit('generation_after_commands');
  assert.ok((injected.get('djqln_time_route_fact') || '').includes('<engine_jianghu_echo>'), 'First spring echo should inject once');
  chatMessages.push({ message_id: 11, role: 'assistant', message: '<scene_card>元狩二年三月初一 · 辰时二刻｜惊蛰｜晨｜晴｜襄州·玉华集茶肆｜自由游历</scene_card>\n<content>茶客闲聊春榜。</content>' });
  await emit('message_received');
  assert.ok(Array.isArray(chatVars.djqln_echo_shown_keys) && chatVars.djqln_echo_shown_keys.includes('fy:2:3'), 'Shown echo key must persist after reply');
  chatMessages.push({ message_id: 12, role: 'user', message: '接着喝茶。' });
  injected.delete('djqln_time_route_fact');
  await emit('generation_after_commands');
  assert.strictEqual((injected.get('djqln_time_route_fact') || '').includes('<engine_jianghu_echo>'), false, 'Subsequent spring turn must NOT repeat echo');

  await testCasinoStorage(card);
  await testSlowMvuRaceAndSwipeSafety(card);

  console.log('[PASS] Simulated TavernHelper event bus, casino persistence, HUD receipts, slow MVU and swipe safety');
}

async function testCasinoStorage(card) {
  const source = card.data.extensions.tavern_helper.scripts.find(s => s.name.startsWith('07 ·')).content;
  for (const mode of ['read-only', 'no-op', 'throw', 'wrong-balance', 'success', 'floor-before-write', 'floor-during-write', 'chat-before-write', 'dry-run']) {
    const events = new Map();
    const prompts = new Map();
    const rowA = { message_id: 7, role: 'user', message: '我拍出二两银子押大！' };
    const rowB = { ...rowA, message_id: 8 };
    let row = rowA;
    const fresh = () => ({ stat_data: { 所在: { 州: '襄州', 具体地点: '玉华集' }, 主角: { 银两: 5000 } } });
    const floors = new Map([[7, fresh()], [8, fresh()]]);
    const targets = [];
    const mvu = {
      async getMvuData(opt) {
        assert.strictEqual(opt.type, 'message');
        targets.push(['read', opt.message_id]);
        if (mode === 'floor-before-write') row = rowB;
        if (mode === 'chat-before-write') events.get('chat_changed')();
        return structuredClone(floors.get(opt.message_id));
      },
    };
    if (mode !== 'read-only') {
      mvu.replaceMvuData = async (next, opt) => {
        targets.push(['write', opt.message_id]);
        if (mode === 'throw') throw new Error('write rejected');
        if (mode === 'no-op') return;
        if (mode === 'wrong-balance') next = { ...next, stat_data: floors.get(opt.message_id).stat_data };
        if (mode === 'floor-during-write') row = rowB;
        floors.set(opt.message_id, structuredClone(next));
      };
    }
    vm.runInNewContext(source, {
      Mvu: mvu,
      eventOn: (name, fn) => events.set(name, fn),
      getChatMessages: async () => [structuredClone(row)],
      getVariables: async () => ({}),
      injectPrompts: async list => list.forEach(x => prompts.set(x.id, x.content)),
      uninjectPrompts: async ids => ids.forEach(id => prompts.delete(id)),
    });
    await events.get('generation_after_commands')('normal', {}, mode === 'dry-run');
    assert.strictEqual(prompts.has('djqln_economy_fact'), mode === 'success', mode);
    assert.ok(targets.every(([, id]) => id === 7), `${mode}: reads and writes must use numeric floor 7`);
    assert.strictEqual(floors.get(8).stat_data.主角.银两, 5000, mode);
    if (['success', 'floor-during-write'].includes(mode)) {
      assert.strictEqual(Math.abs(floors.get(7).stat_data.主角.银两 - 5000), 2000, mode);
      assert.strictEqual(floors.get(7).djqln_casino_receipts.length, 1, mode);
    } else {
      assert.strictEqual(floors.get(7).stat_data.主角.银两, 5000, mode);
    }
    if (['read-only', 'floor-before-write', 'chat-before-write', 'dry-run'].includes(mode)) {
      assert.ok(!targets.some(([op]) => op === 'write'), mode);
    }
  }
}

async function testSlowMvuRaceAndSwipeSafety(card) {
  const listeners = new Map();
  const chatMessages = [];
  let mvuSaveCount = 0;
  let mvuLatest = {
    stat_data: {
      时序: { 年: 2, 月: 3, 日: 1, 时辰: '午', 节气: '清明', 出生月: 3 },
      所在: { 州: '汴京', 具体地点: '慈宁宫西廊耳房', 环境: '春晴微风' },
      主角: {
        姓名: '戚南烛', 性别: '男', 年龄: 16, 生死: '存活', 势力: '慈宁宫',
        境界: { 境: 2, 阶段: '无', 主修招式: '游云纵' },
        气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
        经脉: { 状态: '通畅', 受损处: [] }, 伤势: [], 银两: 6955, 营生: {},
        武学: { 招式: {}, 运劲与玄经: {}, 身法: { '游云纵': { 传承: '山传', 领悟度: '拙' } }, 秘艺: {} },
        悟机: { 当前: 0, 保底计数: 0 },
        待报突破: [],
      },
      行囊: {}, 人物: {},
      交锋: { 是否交锋: false, 回合: 0 },
      江湖: { 天下大势: '承平暗涌', 日程: [], 剧情线: { 当前: '慈宁丹案', 已触发: ['慈宁丹案'], 已完成: [], 结局记录: {} } },
    },
  };

  const Mvu = {
    events: {
      VARIABLE_UPDATE_STARTED: 'mag_variable_update_started',
      VARIABLE_UPDATE_ENDED: 'mag_variable_update_ended',
    },
    async getMvuData() {
      return JSON.parse(JSON.stringify(mvuLatest));
    },
    async replaceMvuData(next) {
      mvuSaveCount += 1;
      mvuLatest = JSON.parse(JSON.stringify(next));
    },
  };

  const tavern_events = Object.freeze({
    GENERATION_AFTER_COMMANDS: 'generation_after_commands',
    MESSAGE_RECEIVED: 'message_received',
    CHAT_CHANGED: 'chat_changed',
    MESSAGE_SWIPED: 'message_swiped',
    MESSAGE_DELETED: 'message_deleted',
  });

  let chatVars = {};
  const sandbox = {
    console, setTimeout, clearTimeout, tavern_events, Mvu,
    eventOn(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    eventRemoveListener(ev, fn) {
      const arr = listeners.get(ev);
      if (arr) listeners.set(ev, arr.filter(x => x !== fn));
    },
    async getVariables(opt) {
      if (opt && opt.type === 'chat') return JSON.parse(JSON.stringify(chatVars));
      return JSON.parse(JSON.stringify(mvuLatest));
    },
    async replaceVariables(next, opt) {
      if (opt && opt.type === 'chat') { chatVars = JSON.parse(JSON.stringify(next)); return; }
      mvuLatest = JSON.parse(JSON.stringify(next));
    },
    async getChatMessages(range) {
      if (range === -1) return chatMessages.length ? [chatMessages[chatMessages.length - 1]] : [];
      return chatMessages.slice();
    },
    async injectPrompts() {},
    async uninjectPrompts() {},
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  sandbox.parent = sandbox;
  vm.createContext(sandbox);

  const engineScripts = card.data.extensions.tavern_helper.scripts.filter(s => /^0[3-9]\s*·/.test(s.name));
  for (const sc of engineScripts) vm.runInContext(sc.content, sandbox, { filename: sc.name });

  const emit = async (ev, ...args) => {
    for (const fn of (listeners.get(ev) || [])) await fn(...args);
  };

  // Timeline 1 (MagVarUpdate real order): MVU emits VARIABLE_UPDATE_ENDED(workingVars) BEFORE MVU writes workingVars to storage!
  chatMessages.push({
    message_id: 10,
    swipe_id: 0,
    message: [
      '<scene_card>元狩二年三月初一 · 申时｜清明｜昼｜斜阳微冷｜汴京·慈宁宫主殿暖阁｜慈宁丹案·第一幕</scene_card>',
      '<content>实战切磋。<悟机契机>生死磨砺：于西廊小夹院直面三生好手常嬷嬷考校。</悟机契机></content>',
      '<UpdateVariable><Analysis>ok</Analysis><JSONPatch>[{"op":"replace","path":"/主角/真气/当前","value":85}]</JSONPatch></UpdateVariable>',
    ].join('\n'),
  });

  await emit('message_received');
  await emit(Mvu.events.VARIABLE_UPDATE_STARTED);

  // Simulate slow MVU taking 360ms (longer than the old broken 220ms timer!)
  await new Promise(r => setTimeout(r, 360));
  assert.strictEqual(mvuSaveCount, 0, 'Engine must NOT race ahead of slow MVU (>220ms) before VARIABLE_UPDATE_ENDED!');

  // MVU builds in-memory workingVars, emits VARIABLE_UPDATE_ENDED(workingVars), and THEN persists workingVars itself!
  const workingVars = JSON.parse(JSON.stringify(mvuLatest));
  workingVars.stat_data.主角.真气.当前 = 85;
  await emit(Mvu.events.VARIABLE_UPDATE_ENDED, workingVars, mvuLatest);
  // Immediately after emit, MVU persists workingVars (overwriting anything that didn't mutate workingVars!)
  mvuLatest = JSON.parse(JSON.stringify(workingVars));

  // Wait past the 180ms post-commit verify timer
  await new Promise(r => setTimeout(r, 260));
  assert.strictEqual(mvuSaveCount, 0, 'Timeline 1: MVU itself persisted our in-place mutations -> ZERO redundant replaceMvuData needed!');
  assert.strictEqual(mvuLatest.stat_data.主角.真气.当前, 85, 'Timeline 1: MVU JSONPatch field must survive');
  assert.strictEqual(mvuLatest.stat_data.时序.时辰, '申', 'Timeline 1: Time must advance to 申时');
  const t1Prog = mvuLatest.stat_data.主角.悟机.当前 + mvuLatest.stat_data.主角.悟机.保底计数;
  assert.strictEqual(t1Prog, 1, 'Timeline 1: Wuji roll must settle ONCE (either 当前=1 or 保底计数=1), never wiped by MVU save');

  // Timeline 2 (alternate MVU order): MVU already saved BEFORE emitting VARIABLE_UPDATE_ENDED(detachedClone)
  const prevWuji = mvuLatest.stat_data.主角.悟机.当前;
  const prevPity = mvuLatest.stat_data.主角.悟机.保底计数;
  chatMessages.push({
    message_id: 11,
    swipe_id: 0,
    message: [
      '<scene_card>元狩二年三月初一 · 酉时｜清明｜暮｜微风｜汴京·慈宁宫主殿暖阁｜慈宁丹案·第一幕</scene_card>',
      '<content>又逢悟机。</content>',
      '<悟机契机>水到渠成：暖阁议事偶有灵光。</悟机契机>',
      '<UpdateVariable><Analysis>ok</Analysis><JSONPatch>[{"op":"replace","path":"/主角/真气/当前","value":88}]</JSONPatch></UpdateVariable>',
    ].join('\n'),
  });
  await emit('message_received');
  await emit(Mvu.events.VARIABLE_UPDATE_STARTED);
  // MVU writes to storage FIRST, then passes a detached clone to VARIABLE_UPDATE_ENDED
  mvuLatest.stat_data.主角.真气.当前 = 88;
  const detachedClone = JSON.parse(JSON.stringify(mvuLatest));
  await emit(Mvu.events.VARIABLE_UPDATE_ENDED, detachedClone, mvuLatest);
  await new Promise(r => setTimeout(r, 260));
  assert.strictEqual(mvuSaveCount, 1, 'Timeline 2: Post-commit verify must detect unpersisted in-place mutation and save ONCE');
  assert.strictEqual(mvuLatest.stat_data.主角.真气.当前, 88, 'Timeline 2: MVU JSONPatch must survive');
  assert.strictEqual(mvuLatest.stat_data.时序.时辰, '酉', 'Timeline 2: Time must advance to 酉时');
  const curWuji = mvuLatest.stat_data.主角.悟机.当前;
  const curPity = mvuLatest.stat_data.主角.悟机.保底计数;
  assert.ok(
    (curWuji === prevWuji + 1 && curPity === 0) || (curWuji === prevWuji && curPity === prevPity + 1),
    `Timeline 2: Wuji must advance cleanly by exactly 1 step (prev=${prevWuji}/${prevPity}, cur=${curWuji}/${curPity})`
  );

  // Swipe to Swipe 1 (with its own native MVU stat_data: 真气=80) -> MESSAGE_SWIPED must NOT overwrite with Swipe 0 snapshot!
  chatMessages[1].swipe_id = 1;
  mvuLatest.stat_data.主角.真气.当前 = 80;
  await emit('message_swiped');
  assert.strictEqual(mvuLatest.stat_data.主角.真气.当前, 80, 'MESSAGE_SWIPED must never clobber native MVU per-swipe stat_data');

  // Innate trait auto-backup + auto-heal across extra-model/swipe wipe
  mvuLatest.stat_data.主角.先天特质 = ['天生剑骨', '白玉京'];
  await emit('generation_after_commands');
  assert.deepStrictEqual(chatVars.djqln_backfilled_traits, ['天生剑骨', '白玉京'], 'evBeforeGen must back up floor traits into chat vars');
  assert.strictEqual(chatVars.djqln_traits_skipped, false, 'picked traits must not mark skipped');
  // Simulate extra-model accidentally wiping floor traits to []
  mvuLatest.stat_data.主角.先天特质 = [];
  await emit('generation_after_commands');
  assert.deepStrictEqual(mvuLatest.stat_data.主角.先天特质, ['天生剑骨', '白玉京'], 'evBeforeGen must auto-heal wiped floor traits from chat backup');

  // Extra Model Parsing anti-double-update regression:
  // 1) Main reply has NO <UpdateVariable>; waiting 1350ms MUST NOT prematurely settle on MESSAGE_RECEIVED!
  let duringExtra = false;
  Mvu.isDuringExtraAnalysis = () => duringExtra;
  const silverBeforeExtra = mvuLatest.stat_data.主角.银两;
  const saveCountBeforeExtra = mvuSaveCount;
  const prevWujiExtra = mvuLatest.stat_data.主角.悟机.当前;
  const prevPityExtra = mvuLatest.stat_data.主角.悟机.保底计数;
  chatMessages.push({
    message_id: 12,
    swipe_id: 0,
    message: '<scene_card>元狩二年三月初二 · 辰时｜清明｜晨｜晴｜汴京·慈宁宫主殿暖阁｜慈宁丹案·第一幕</scene_card>\n<content>次日清晨，于庭院练剑。<悟机契机>水到渠成：晨练收剑略有体悟。</悟机契机></content>',
  });
  await emit('message_received');
  await new Promise(r => setTimeout(r, 1350));
  assert.strictEqual(mvuSaveCount, saveCountBeforeExtra, 'Extra-model mode: MESSAGE_RECEIVED must NOT prematurely run 1.2s fallback save!');
  assert.strictEqual(mvuLatest.stat_data.时序.日, 1, 'Extra-model mode: time must wait for VARIABLE_UPDATE_ENDED');

  // 2) While MVU runs Extra Model Parsing (isDuringExtraAnalysis() === true), GENERATION_AFTER_COMMANDS must NOT deduct casino silver or inject facts!
  duringExtra = true;
  chatMessages.push({ message_id: 13, role: 'user', message: '我拍出二两银子押大！' });
  await emit('generation_after_commands');
  assert.strictEqual(mvuLatest.stat_data.主角.银两, silverBeforeExtra, 'Extra-model LLM call must NEVER trigger casino silver deduction!');
  chatMessages.pop();
  duringExtra = false;

  // 3) Extra model finishes and appends <UpdateVariable> (changing message length!), then emits VARIABLE_UPDATE_ENDED (even twice!) -> MUST settle strictly ONCE!
  chatMessages[chatMessages.length - 1].message += '\n<UpdateVariable><Analysis>extra</Analysis><JSONPatch>[{"op":"replace","path":"/主角/真气/当前","value":92}]</JSONPatch></UpdateVariable>';
  const extraWork = JSON.parse(JSON.stringify(mvuLatest));
  extraWork.stat_data.主角.真气.当前 = 92;
  await emit(Mvu.events.VARIABLE_UPDATE_ENDED, extraWork, mvuLatest);
  mvuLatest = JSON.parse(JSON.stringify(extraWork));
  // Duplicate VARIABLE_UPDATE_ENDED on same floorId:swipeId with modified text length must be blocked by floorId:swipeId key!
  await emit(Mvu.events.VARIABLE_UPDATE_ENDED, extraWork, mvuLatest);
  await new Promise(r => setTimeout(r, 240));
  assert.strictEqual(mvuLatest.stat_data.时序.日, 2, 'Extra-model mode: time must settle cleanly on VARIABLE_UPDATE_ENDED');
  assert.strictEqual(mvuLatest.stat_data.主角.真气.当前, 92, 'Extra-model patch must persist');
  const wujiStepAfter = (mvuLatest.stat_data.主角.悟机.当前 - prevWujiExtra) + (mvuLatest.stat_data.主角.悟机.保底计数 > prevPityExtra ? (mvuLatest.stat_data.主角.悟机.保底计数 - prevPityExtra) : 0);
  assert.strictEqual(wujiStepAfter, 1, `Extra-model mode: Wuji must advance ONCE, never twice (got delta=${wujiStepAfter})`);

  // New-save opening turn regression: [initvar] (姓名='未定', 境=1) -> char_creator opening (姓名='沈清舟', 境=4·稳固) MUST NOT trigger 虚浮岔脉!
  await emit('chat_changed');
  chatMessages.length = 0;
  mvuLatest.stat_data.主角.姓名 = '未定';
  mvuLatest.stat_data.主角.境界 = { 境: 1, 阶段: '无', 主修招式: '' };
  mvuLatest.stat_data.主角.经脉 = { 状态: '通畅', 受损处: [] };
  chatMessages.push({ message_id: 1, role: 'user', message: '【入世建档】沈清舟，四生稳固' });
  await emit('generation_after_commands');
  chatMessages.push({ message_id: 2, role: 'assistant', message: '<scene_card>元狩二年三月初一 · 辰时｜清明｜晨｜微风｜襄州·真武山｜自由游历</scene_card>\n<content>真武山晨雾。</content>' });
  const initWork = JSON.parse(JSON.stringify(mvuLatest));
  initWork.stat_data.主角.姓名 = '沈清舟';
  initWork.stat_data.主角.境界 = { 境: 4, 阶段: '稳固', 主修招式: '真武两仪剑' };
  await emit(Mvu.events.VARIABLE_UPDATE_ENDED, initWork, mvuLatest);
  mvuLatest = JSON.parse(JSON.stringify(initWork));
  assert.strictEqual(mvuLatest.stat_data.主角.经脉.状态, '通畅', 'Opening char creation must NEVER falsely mark 虚浮岔脉!');

  // Subsequent genuine chain breakthrough on later turn (message_id >= 4, 境 4 -> 境 6 in one turn) MUST still trigger 虚浮岔脉!
  chatMessages.push({ message_id: 3, role: 'user', message: '我强吞异果冲关' });
  await emit('generation_after_commands');
  chatMessages.push({ message_id: 4, role: 'assistant', message: '<scene_card>元狩二年三月初一 · 巳时｜清明｜昼｜晴｜襄州·真武山｜自由游历</scene_card>\n<content>连破两境。</content>' });
  const chainWork = JSON.parse(JSON.stringify(mvuLatest));
  chainWork.stat_data.主角.境界 = { 境: 6, 阶段: '初入', 主修招式: '真武两仪剑' };
  await emit(Mvu.events.VARIABLE_UPDATE_ENDED, chainWork, mvuLatest);
  assert.strictEqual(chainWork.stat_data.主角.经脉.状态, '虚浮岔脉', 'Genuine mid-game chain breakthrough must still mark 虚浮岔脉');

  // === v4.0.5 专项回归：Qinmo 现场 A（Timeline 1 同步写入 + MESSAGE_RECEIVED + 真战 <combat_panel> 必计 1 桩） ===
  chatMessages.push({ message_id: 5, role: 'user', message: '我拔剑迎战黑衣刀客！' });
  await emit('generation_after_commands');
  chatMessages.push({
    message_id: 6, swipe_id: 0, role: 'assistant',
    message: '<scene_card>元狩二年三月初三 · 午时｜清明｜昼｜晴｜襄州·真武山｜自由游历</scene_card>\n<content><combat_panel>\n[战场|山门窄道]\n[己方|沈清舟｜三生·稳固｜两仪剑]\n[敌方|黑衣刀客｜四生·初入｜雁翎刀]\n[境差态势|越境硬战]\n[关键一招|侧身封腕]\n[战果消耗|气血-12，敌退]\n</combat_panel></content>',
  });
  await emit('message_received');
  const qAWork = JSON.parse(JSON.stringify(mvuLatest));
  qAWork.stat_data.主角.境界 = { 境: 3, 阶段: '稳固', 主修招式: '真武两仪剑' };
  qAWork.stat_data.主角.破境 = { 下一目标: '三生·圆满', 目标条件: [], 气脉积淀: 0, 实绩计数: 0, 末次真战日: '', 立意叩关: false, 虐菜累计: 0, 调息累计: 0, 待演破境: '' };
  qAWork.stat_data.主角.经脉 = { 状态: '通畅', 受损处: [] };
  qAWork.stat_data.主角.气血 = { 当前: 88, 上限: 100 };
  await emit(Mvu.events.VARIABLE_UPDATE_ENDED, qAWork, mvuLatest);
  mvuLatest = JSON.parse(JSON.stringify(qAWork));
  await new Promise(r => setTimeout(r, 240));
  assert.strictEqual(mvuLatest.stat_data.主角.破境.实绩计数, 1, 'Qinmo A: Timeline 1 sync combat_panel must settle 实绩计数=1');
  assert.strictEqual(mvuLatest.stat_data.主角.破境.气脉积淀, 50, 'Qinmo A: 气脉积淀 must sync to 50');
  assert.strictEqual(mvuLatest.stat_data.主角.破境.末次真战日, '2-3-3', 'Qinmo A: 末次真战日 must persist');

  // === v4.0.5 专项回归：Qinmo 现场 B（三生·圆满 立意叩关:true -> AI 破入四生·初入 必须自动归零） ===
  const qBOld = JSON.parse(JSON.stringify(mvuLatest));
  qBOld.stat_data.主角.境界 = { 境: 3, 阶段: '圆满', 主修招式: '真武两仪剑' };
  qBOld.stat_data.主角.破境 = { 下一目标: '四生·初入', 目标条件: [], 气脉积淀: 100, 实绩计数: 2, 末次真战日: '', 立意叩关: true, 虐菜累计: 0, 调息累计: 0, 待演破境: '' };
  chatMessages.push({ message_id: 7, swipe_id: 0, role: 'assistant', message: '<scene_card>元狩二年三月初四 · 辰时｜清明｜晨｜晴｜襄州·真武山｜自由游历</scene_card>\n<content>破入四生初入。</content>' });
  await emit('message_received');
  const qBWork = JSON.parse(JSON.stringify(qBOld));
  qBWork.stat_data.主角.境界 = { 境: 4, 阶段: '初入', 主修招式: '真武两仪剑' };
  await emit(Mvu.events.VARIABLE_UPDATE_ENDED, qBWork, qBOld);
  assert.strictEqual(qBWork.stat_data.主角.破境.实绩计数, 0, 'Qinmo B: 破入四生·初入后 实绩计数 必须归 0');
  assert.strictEqual(qBWork.stat_data.主角.破境.气脉积淀, 0, 'Qinmo B: 破入四生·初入后 气脉积淀 必须归 0');
  assert.strictEqual(qBWork.stat_data.主角.破境.立意叩关, false, 'Qinmo B: 破入四生·初入后 立意叩关 必须归 false');
  mvuLatest = JSON.parse(JSON.stringify(qBWork));

  // === v4.0.5 专项回归：无 prevSnap 的极端脏档自愈（初入却残留 立意叩关:true） ===
  const dirtySd = {
    主角: { 姓名: '沈清舟', 境界: { 境: 4, 阶段: '初入' }, 破境: { 下一目标: '四生·稳固', 目标条件: [], 气脉积淀: 100, 实绩计数: 2, 末次真战日: '', 立意叩关: true, 虐菜累计: 0, 调息累计: 0, 待演破境: '' }, 经脉: { 状态: '通畅', 受损处: [] } },
    交锋: { 是否交锋: false }, 时序: { 年: 2, 月: 3, 日: 5, 时辰: '辰', 刻: 1 }, 江湖: { 剧情线: { 已完成: [] } },
  };
  sandbox.DJQLN_CULTIVATION.settleTurnHuohou(null, dirtySd, '');
  assert.strictEqual(dirtySd.主角.破境.实绩计数, 0, 'Dirty legacy save self-heal must reset 实绩计数');
  assert.strictEqual(dirtySd.主角.破境.气脉积淀, 0, 'Dirty legacy save self-heal must reset 气脉积淀');
  assert.strictEqual(dirtySd.主角.破境.立意叩关, false, 'Dirty legacy save self-heal must reset 立意叩关');

  // === v4.0.5 专项回归：cancelPendingVerify 阻断 180ms verifyTimer 回滚 HUD 刚改的悟机 ===
  const oldWujiCancel = mvuLatest.stat_data.主角.悟机.当前;
  chatMessages.push({ message_id: 8, swipe_id: 0, role: 'assistant', message: '<scene_card>元狩二年三月初四 · 午时｜清明｜昼｜晴｜襄州·真武山｜自由游历</scene_card>\n<content>午后练剑。</content>' });
  await emit('message_received');
  const detachedCancel = JSON.parse(JSON.stringify(mvuLatest));
  await emit(Mvu.events.VARIABLE_UPDATE_ENDED, detachedCancel, mvuLatest);
  // 模拟玩家在 180ms 内于流年匣耗悟机落印并调用 cancelPendingVerify()
  assert.strictEqual(typeof sandbox.DJQLN_TIME.cancelPendingVerify, 'function', 'Engine 04 must expose cancelPendingVerify');
  sandbox.DJQLN_TIME.cancelPendingVerify();
  mvuLatest.stat_data.主角.悟机.当前 = oldWujiCancel + 5;
  await new Promise(r => setTimeout(r, 240));
  assert.strictEqual(mvuLatest.stat_data.主角.悟机.当前, oldWujiCancel + 5, 'cancelPendingVerify must prevent 180ms verifyTimer from rolling back HUD Wuji edits');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
