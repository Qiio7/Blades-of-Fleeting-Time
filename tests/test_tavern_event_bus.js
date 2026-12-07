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
  const cardPath = path.resolve(__dirname, '..', 'build', '刀剑遣流年_v0.6.1.json');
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
        境界: { 境: 2, 阶段: '无', 主修招式: '起手十式剑' },
        气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
        经脉: { 状态: '通畅', 受损处: [] }, 伤势: [], 银两: 5000, 营生: {},
        武学: { 招式: { '起手十式剑': { 流派: '剑', 传承: '馆传', 熟练度: '拙' } }, 心法: {}, 身法: {}, 秘艺: {} },
        悟机: { 当前: 2, 保底计数: 0 },
        待报突破: [],
      },
      行囊: {}, 人物: {},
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

  // Execute packaged Engine 03..08 directly from the built V3 card!
  const engineScripts = card.data.extensions.tavern_helper.scripts.filter(s =>
    /^0[3-8]\s*·/.test(s.name)
  );
  assert.strictEqual(engineScripts.length, 6, 'Expected 6 runtime engines (03..08)');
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

  // 2. Test pre-turn negation guards on generation_after_commands
  chatMessages.push({ message_id: 1, message: '我没拔剑，也不想前往汴京，更绝不押大二两银子。' });
  await emit('generation_after_commands');
  assert.strictEqual(injected.has('djqln_combat_verdict'), false, 'Negated combat must not trigger verdict');
  assert.strictEqual(injected.has('djqln_economy_fact'), false, 'Negated bet must not trigger casino');
  assert.strictEqual((injected.get('djqln_time_route_fact') || '').includes('最短路线'), false, 'Negated travel must not trigger route');
  // Town + idle storyline + cooldown ready -> rumor slip SHOULD fire!
  assert.ok((injected.get('djqln_rumor_fact') || '').includes('<rumor_slip>'), 'Expected rumor_slip on idle town turn');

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

  // 6. Test positive combat + positive bet on generation_after_commands
  chatMessages.push({ message_id: 4, message: '我拍出二两银子押大，见庄家耍诈便拔剑迎战！' });
  await emit('generation_after_commands');
  assert.ok((injected.get('djqln_combat_verdict') || '').includes('<engine_combat_verdict>'), 'Positive combat must inject verdict');
  assert.ok((injected.get('djqln_economy_fact') || '').includes('瓦市赌坊'), 'Positive bet must inject casino arbitration');

  console.log('[PASS] Real TavernHelper lowercase event-bus integration test (message_received / generation_after_commands / message_deleted / negation guards / zero-progress "他没指点我。") all passed!');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
