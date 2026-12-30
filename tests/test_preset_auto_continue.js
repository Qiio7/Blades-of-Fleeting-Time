'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const SCRIPT_PATH = path.join(ROOT, 'Source', 'Preset', 'script_auto_continue_delivery.js');
const SCRIPT_CODE = fs.readFileSync(SCRIPT_PATH, 'utf8');

function createHarness(opts = {}) {
  let now = 1_000_000;
  let nextTimerId = 1;
  const timers = new Map();
  const listeners = new Map();
  const toasts = [];
  const generateCalls = [];
  const slashCalls = [];
  const ctxSlashCalls = [];
  let optionContinueClicks = 0;
  let registeredTool = null;

  const eventTypes = {
    GENERATION_STARTED: 'generation_started',
    GENERATION_STOPPED: 'generation_stopped',
    GENERATION_ENDED: 'generation_ended',
    MESSAGE_RECEIVED: 'message_received',
    MESSAGE_UPDATED: 'message_updated',
    CHAT_CHANGED: 'chat_changed',
  };

  const eventSource = {
    on(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    off(ev, fn) {
      const arr = listeners.get(ev);
      if (!arr) return;
      listeners.set(ev, arr.filter((x) => x !== fn));
    },
    removeListener(ev, fn) {
      this.off(ev, fn);
    },
    async emit(ev, ...args) {
      const arr = [...(listeners.get(ev) || [])];
      for (const fn of arr) {
        await fn(...args);
      }
    },
  };

  const chat = opts.chat || [{ is_user: true, mes: '你好' }];
  const presetObj = opts.presetObj || {
    prompt_order: [{
      character_id: '100001',
      order: [
        { identifier: 'djqln_auto_continue', enabled: true },
        { identifier: 'djqln_delivery_box', enabled: true },
      ],
    }],
    prompts: [],
  };

  let chatId = 'chat-1';
  const elements = new Map();
  if (opts.elements) {
    for (const [k, v] of Object.entries(opts.elements)) elements.set(k, v);
  }
  if (!elements.has('option_continue')) {
    elements.set('option_continue', { click() { optionContinueClicks++; } });
  }

  const ctx = {
    chat,
    groupId: null,
    chatCompletionSettings: opts.noSettingsPreset ? undefined : presetObj,
    eventSource,
    eventTypes,
    streamingProcessor: opts.streamingProcessor || { isFinished: true, isStopped: false },
    substituteParams: () => opts.inputDraft || '',
    updateMessageBlock: () => {},
    saveChat: async () => {},
    registerFunctionTool(tool) { registeredTool = tool; },
    unregisterFunctionTool() { registeredTool = null; },
  };

  if (opts.hasCtxGenerate !== false) {
    ctx.generate = async (type, options) => {
      generateCalls.push({ type, options, at: now });
      if (typeof opts.onGenerate === 'function') await opts.onGenerate(type, options);
    };
  }
  if (opts.hasCtxSlash) {
    ctx.executeSlashCommandsWithOptions = async (cmd) => {
      ctxSlashCalls.push({ cmd, at: now });
    };
  }

  const host = {
    SillyTavern: {
      getContext: () => ctx,
      getCurrentChatId: () => chatId,
    },
    toastr: {
      info: (msg, title) => toasts.push({ type: 'info', msg, title }),
      warning: (msg, title) => toasts.push({ type: 'warning', msg, title }),
      success: (msg, title) => toasts.push({ type: 'success', msg, title }),
    },
    document: {
      getElementById: (id) => elements.get(id) || null,
    },
    getComputedStyle: (el) => el?.style || { display: 'none', visibility: 'hidden' },
  };
  if (opts.hasHostTriggerSlash) {
    host.triggerSlash = async (cmd) => {
      slashCalls.push({ cmd, at: now });
    };
  }

  const fakeDate = Object.assign(function () { return new Date(now); }, {
    now: () => now,
  });

  const setTimeoutFake = (fn, ms = 0) => {
    const id = nextTimerId++;
    timers.set(id, { id, fn, runAt: now + Math.max(0, Number(ms) || 0) });
    return id;
  };
  const clearTimeoutFake = (id) => {
    timers.delete(id);
  };

  const sandbox = {
    window: host,
    parent: host,
    Date: fakeDate,
    setTimeout: setTimeoutFake,
    clearTimeout: clearTimeoutFake,
    console,
    SillyTavern: host.SillyTavern,
  };
  if (opts.useGetPreset) {
    sandbox.getPreset = (name) => (name === 'in_use' ? presetObj : null);
  }
  if (opts.hasGlobalTriggerSlash) {
    sandbox.triggerSlash = async (cmd) => {
      slashCalls.push({ cmd, at: now });
    };
  }

  vm.runInNewContext(SCRIPT_CODE, sandbox, { filename: 'script_auto_continue_delivery.js' });

  async function advance(ms) {
    const target = now + ms;
    while (true) {
      let earliest = null;
      for (const t of timers.values()) {
        if (t.runAt <= target && (!earliest || t.runAt < earliest.runAt)) earliest = t;
      }
      if (!earliest) break;
      now = earliest.runAt;
      timers.delete(earliest.id);
      await earliest.fn();
      // flush microtasks
      await Promise.resolve();
      await Promise.resolve();
    }
    now = target;
    await Promise.resolve();
  }

  return {
    api: host.__ERII_DJQLN_DELIVERY_V1__,
    ctx,
    chat,
    eventSource,
    eventTypes,
    toasts,
    generateCalls,
    slashCalls,
    ctxSlashCalls,
    getOptionContinueClicks: () => optionContinueClicks,
    getRegisteredTool: () => registeredTool,
    setChatId: (id) => { chatId = id; },
    advance,
    dispose: () => host.__ERII_DJQLN_DELIVERY_V1__?.dispose?.(),
  };
}

(async () => {
  // 1. 普通截断（<content> 未闭合）-> 触发 ctx.generate('continue', { automatic_trigger: true })
  {
    const h = createHarness();
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'normal', {}, false);
    h.chat.push({ is_user: false, mes: '<erii_draft>思考完</erii_draft>\n<content>风雪压弯了竹枝，他拔剑——', swipe_id: 0 });
    await h.eventSource.emit(h.eventTypes.GENERATION_ENDED);
    await h.advance(950);
    assert.strictEqual(h.generateCalls.length, 1, 'Scenario 1: expected 1 ctx.generate continue call');
    assert.strictEqual(h.generateCalls[0].type, 'continue');
    assert.deepStrictEqual({ ...h.generateCalls[0].options }, { automatic_trigger: true });
    h.dispose();
  }

  // 2. 核心回归：MVU 额外分析（quiet）抢跑场景
  {
    const h = createHarness();
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'normal', {}, false);
    h.chat.push({ is_user: false, mes: '<erii_draft>已定</erii_draft>\n<scene_card>元狩二年三月</scene_card>\n<content>刀锋刚起半寸', swipe_id: 0 });
    await h.eventSource.emit(h.eventTypes.GENERATION_ENDED);

    // 100ms 后 MVU 额外模型抢跑启动 quiet 生成
    await h.advance(100);
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'quiet', {}, false);
    await h.advance(1200);
    // MVU 还在跑，绝不能提前发续写
    assert.strictEqual(h.generateCalls.length, 0, 'Scenario 2: must not fire continue while MVU quiet is active');

    // MVU 结束
    await h.eventSource.emit(h.eventTypes.GENERATION_ENDED);
    await h.advance(700);
    assert.strictEqual(h.generateCalls.length, 1, 'Scenario 2: must resume auto-continue after MVU quiet finishes');
    assert.strictEqual(h.generateCalls[0].type, 'continue');
    assert.deepStrictEqual({ ...h.generateCalls[0].options }, { automatic_trigger: true });
    h.dispose();
  }

  // 3. dryRun=true 预览生成不取消待续写任务
  {
    const h = createHarness();
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'normal', {}, false);
    h.chat.push({ is_user: false, mes: '<content>半截正文没有闭合', swipe_id: 0 });
    await h.eventSource.emit(h.eventTypes.GENERATION_ENDED);
    await h.advance(200);
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'normal', {}, true);
    await h.advance(800);
    assert.strictEqual(h.generateCalls.length, 1, 'Scenario 3: dryRun must not cancel pending auto-continue');
    h.dispose();
  }

  // 4. 截断判定全矩阵 + <UpdateVariable> 走 3100ms 节流避让
  {
    const h = createHarness();
    const dt = h.api.detectTruncation;
    assert.deepStrictEqual({ ...dt('<erii_draft>思考中途截断……这里还没闭') }, { reason: '草稿未闭合', mvuCut: false });
    assert.strictEqual(
      dt('<erii_draft>注意不要忘写 <content> 标签和收尾</erii_draft>\n<content>完整正文。</content>'),
      null,
      'Closed draft mentioning <content> must NOT trigger truncation when body is closed'
    );
    assert.deepStrictEqual({ ...dt('<erii_draft>草稿写完了</erii_draft>') }, { reason: '仅输出草稿或页眉未出正文', mvuCut: false });
    assert.deepStrictEqual(
      { ...dt('<erii_draft>草稿写完了</erii_draft>\n<scene_card>元狩二年·未完') },
      { reason: '时空页眉未闭合', mvuCut: false }
    );
    assert.deepStrictEqual(
      { ...dt('<scene_card>元狩二年三月</scene_card>') },
      { reason: '仅输出草稿或页眉未出正文', mvuCut: false }
    );
    assert.deepStrictEqual(
      { ...dt('<content>正文已经完整写完了。</content>\n<UpdateVariable><JSONPatch>[{"op":"replace"') },
      { reason: '变量更新块未闭合', mvuCut: true }
    );

    // 验证 <UpdateVariable> 未闭合确实等足 3100ms 避开 MagVarUpdate 节流
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'normal', {}, false);
    h.chat.push({ is_user: false, mes: '<content>正文完整。</content>\n<UpdateVariable>半截补丁', swipe_id: 0 });
    await h.eventSource.emit(h.eventTypes.GENERATION_ENDED);
    await h.advance(2500);
    assert.strictEqual(h.generateCalls.length, 0, 'Scenario 4: mvuCut must wait >3000ms before continuing');
    await h.advance(700);
    assert.strictEqual(h.generateCalls.length, 1, 'Scenario 4: mvuCut must fire after 3100ms');
    h.dispose();
  }

  // 5. 同楼最多续写 2 次，达到上限停止并告警
  {
    const h = createHarness();
    const msg = { is_user: false, mes: '<content>第一次截断', swipe_id: 0 };
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'normal', {}, false);
    h.chat.push(msg);
    await h.eventSource.emit(h.eventTypes.GENERATION_ENDED);
    await h.advance(1000);
    assert.strictEqual(h.generateCalls.length, 1);

    // 第 1 次续写仍未闭合
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'continue', {}, false);
    msg.mes += '，第二次仍截断';
    await h.eventSource.emit(h.eventTypes.GENERATION_ENDED);
    await h.advance(1000);
    assert.strictEqual(h.generateCalls.length, 2);

    // 第 2 次续写仍未闭合 -> 到达上限停止
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'continue', {}, false);
    msg.mes += '，第三次还是没闭合';
    await h.eventSource.emit(h.eventTypes.GENERATION_ENDED);
    await h.advance(1000);
    assert.strictEqual(h.generateCalls.length, 2, 'Scenario 5: must stop after 2 auto-continues');
    assert.ok(h.toasts.some((t) => t.type === 'warning' && t.msg.includes('上限')), 'Scenario 5: expected max-limit warning toast');
    h.dispose();
  }

  // 6. 手动中止主生成不续写；仅中止 quiet 不阻断主楼补续
  {
    const h = createHarness();
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'normal', {}, false);
    h.chat.push({ is_user: false, mes: '<content>用户主动按停了', swipe_id: 0 });
    await h.eventSource.emit(h.eventTypes.GENERATION_STOPPED);
    await h.eventSource.emit(h.eventTypes.GENERATION_ENDED);
    await h.advance(1500);
    assert.strictEqual(h.generateCalls.length, 0, 'Scenario 6a: manual main stop must not auto-continue');

    // 6b: 主楼正常结束 -> quiet 抢跑 -> quiet 被中止 -> 依然恢复主楼补续
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'normal', {}, false);
    h.chat.push({ is_user: false, mes: '<content>主楼截断等待补续', swipe_id: 0 });
    await h.eventSource.emit(h.eventTypes.GENERATION_ENDED);
    await h.advance(100);
    await h.eventSource.emit(h.eventTypes.GENERATION_STARTED, 'quiet', {}, false);
    await h.eventSource.emit(h.eventTypes.GENERATION_STOPPED);
    await h.advance(900);
    assert.strictEqual(h.generateCalls.length, 1, 'Scenario 6b: stopping quiet must not block pending main auto-continue');
    h.dispose();
  }

  // 7. 兜底调用链（getPreset('in_use') + window.triggerSlash + ctx.executeSlashCommandsWithOptions）与交稿匣回填
  {
    // 7a: 无 ctx.generate，无 chatCompletionSettings，仅 getPreset('in_use') + host.triggerSlash
    const h1 = createHarness({ hasCtxGenerate: false, hasHostTriggerSlash: true, useGetPreset: true, noSettingsPreset: true });
    await h1.eventSource.emit(h1.eventTypes.GENERATION_STARTED, 'normal', {}, false);
    h1.chat.push({ is_user: false, mes: '<content>测试 triggerSlash 兜底', swipe_id: 0 });
    await h1.eventSource.emit(h1.eventTypes.GENERATION_ENDED);
    await h1.advance(1000);
    assert.strictEqual(h1.slashCalls.length, 1, 'Scenario 7a: expected host.triggerSlash("/continue") fallback');
    assert.strictEqual(h1.slashCalls[0].cmd, '/continue');
    h1.dispose();

    // 7b: 无 ctx.generate、无 triggerSlash，仅 ctx.executeSlashCommandsWithOptions
    const h2 = createHarness({ hasCtxGenerate: false, hasCtxSlash: true });
    await h2.eventSource.emit(h2.eventTypes.GENERATION_STARTED, 'normal', {}, false);
    h2.chat.push({ is_user: false, mes: '<content>测试 executeSlashCommandsWithOptions 兜底', swipe_id: 0 });
    await h2.eventSource.emit(h2.eventTypes.GENERATION_ENDED);
    await h2.advance(1000);
    assert.strictEqual(h2.ctxSlashCalls.length, 1, 'Scenario 7b: expected ctx.executeSlashCommandsWithOptions("/continue") fallback');
    assert.strictEqual(h2.ctxSlashCalls[0].cmd, '/continue');
    h2.dispose();

    // 7c: 交稿匣 erii_submit_manuscript 回填完整正文
    const h3 = createHarness();
    const tool = h3.getRegisteredTool();
    assert.ok(tool && tool.name === 'erii_submit_manuscript' && tool.stealth === true, 'Scenario 7c: delivery box tool missing');
    const stub = { is_user: false, mes: '...', swipe_id: 0, swipes: ['...'] };
    await h3.eventSource.emit(h3.eventTypes.GENERATION_STARTED, 'normal', {}, false);
    const receipt = await tool.action({ manuscript: '<content>这是一段完整且已闭合的交稿匣正文内容。</content>' });
    assert.strictEqual(receipt, '已收稿。');
    h3.chat.push(stub);
    await h3.eventSource.emit(h3.eventTypes.GENERATION_ENDED);
    assert.strictEqual(stub.mes, '<content>这是一段完整且已闭合的交稿匣正文内容。</content>');
    assert.strictEqual(stub.swipes[0], stub.mes);
    await h3.advance(1200);
    assert.strictEqual(h3.generateCalls.length, 0, 'Scenario 7c: complete manuscript from delivery box must not trigger auto-continue');
    h3.dispose();
  }

  console.log('[PASS] test_preset_auto_continue.js: all 7 auto-continue, MVU quiet race, truncation matrix, fallback & delivery-box checks passed!');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
