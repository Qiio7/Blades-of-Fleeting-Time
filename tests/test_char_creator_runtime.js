'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const cardPath = path.join(ROOT, 'build', '刀剑遣流年_v1.0.0.json');
const card = JSON.parse(fs.readFileSync(cardPath, 'utf8'));

const creatorRule = card.data.extensions.regex_scripts.find(
  r => r.scriptName && r.scriptName.includes('入世卷') && r.replaceString && r.replaceString.includes('<script')
);
assert.ok(creatorRule, 'Missing 入世卷 regex script in card!');
assert.strictEqual(creatorRule.replaceString.includes('{{'), false, 'char_creator must contain ZERO raw {{ macros!');

const allScripts = Array.from(creatorRule.replaceString.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)).map(m => m[1]);
assert.ok(allScripts.length >= 2, 'Expected diag + main <script> blocks inside 入世卷 HTML!');
const creatorJs = allScripts.join('\n;\n');

// Minimal DOM harness that supports ids, classes, dataset, querySelectorAll, input/textarea values, and click dispatch
class MockEl {
  constructor(tag, id = '', attrs = {}) {
    this.tagName = String(tag || 'DIV').toUpperCase();
    this.id = id;
    this.value = attrs.value != null ? String(attrs.value) : '';
    this.disabled = Boolean(attrs.disabled);
    this.dataset = Object.assign({}, attrs.dataset || {});
    this.style = {};
    this.textContent = '';
    this._innerHTML = '';
    this._attrs = Object.assign({}, attrs);
    this._classes = new Set((attrs.className || '').split(/\s+/).filter(Boolean));
    this.children = [];
    this.listeners = {};
    this.offsetWidth = 100;
    this.classList = {
      add: (...cs) => cs.forEach(c => this._classes.add(c)),
      remove: (...cs) => cs.forEach(c => this._classes.delete(c)),
      toggle: (c, force) => {
        const has = this._classes.has(c);
        const next = force === undefined ? !has : Boolean(force);
        if (next) this._classes.add(c); else this._classes.delete(c);
        return next;
      },
      contains: (c) => this._classes.has(c)
    };
  }
  get className() { return Array.from(this._classes).join(' '); }
  set className(v) { this._classes = new Set(String(v || '').split(/\s+/).filter(Boolean)); }
  get innerHTML() { return this._innerHTML; }
  set innerHTML(v) {
    this._innerHTML = String(v || '');
    if (this._innerHTML === '') this.children = [];
  }
  setAttribute(k, v) { this._attrs[k] = String(v); }
  getAttribute(k) { return this._attrs[k] || null; }
  appendChild(ch) { this.children.push(ch); return ch; }
  addEventListener(ev, fn) {
    this.listeners[ev] = this.listeners[ev] || [];
    this.listeners[ev].push(fn);
  }
  async click() {
    const fns = this.listeners.click || [];
    for (const fn of fns) {
      await fn({ stopPropagation() {}, preventDefault() {}, target: this });
    }
  }
  querySelector(sel) {
    return this.querySelectorAll(sel)[0] || null;
  }
  querySelectorAll(sel) {
    const out = [];
    const walk = (node) => {
      for (const ch of node.children) {
        if (matches(ch, sel)) out.push(ch);
        walk(ch);
      }
    };
    if (sel === '.cr-art-main' || sel === '.cr-prof-btn') {
      // Synthesize child nodes when innerHTML populated dynamic rows
      const fake = new MockEl('div', '', { className: sel.slice(1) });
      this.children.push(fake);
      return [fake];
    }
    walk(this);
    return out;
  }
}

function matches(el, sel) {
  if (sel.startsWith('.')) return el.classList.contains(sel.slice(1));
  if (sel.startsWith('#')) return el.id === sel.slice(1);
  const attrM = sel.match(/^\[([a-zA-Z0-9_-]+)\]$/);
  if (attrM) {
    const k = attrM[1];
    if (k.startsWith('data-')) {
      const camel = k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      return el.dataset[camel] !== undefined;
    }
    return el._attrs[k] !== undefined;
  }
  return false;
}

function createHarness() {
  const byId = new Map();
  const rootBody = new MockEl('body');
  const reg = (tag, id, attrs = {}) => {
    const el = new MockEl(tag, id, attrs);
    if (id) byId.set(id, el);
    rootBody.appendChild(el);
    return el;
  };

  reg('div', 'ccRoot', { 'data-theme': 'light' });
  reg('div', 'ccBootWarn');
  reg('button', 'ccThemeBtn');
  reg('div', 'crSealedLedger');
  reg('span', 'crSealedNote');
  reg('button', 'btnUnseal');
  reg('div', 'importBanner');
  reg('div', 'presetFilter');
  reg('div', 'officialGrid');
  reg('button', 'btnStartBlank');
  reg('div', 'provGrid');
  reg('div', 'provPoemBox');
  reg('h2', 'facTitle');
  reg('div', 'facGrid');
  reg('div', 'realmBar');
  reg('h2', 'artsHeading');
  reg('div', 'artList');
  reg('div', 'livRow');
  reg('div', 'silverHint');
  reg('div', 'aiCountBar');
  reg('pre', 'promptPreview');
  reg('div', 'crStatus');
  reg('span', 'deduceEngineNote');

  // Inputs (all enabled by default!)
  reg('input', 'fName', { value: '' });
  reg('input', 'fAlias', { value: '' });
  reg('select', 'fGender', { value: '男' });
  reg('input', 'fAge', { value: '18' });
  reg('select', 'fBirthMonth', { value: '3' });
  reg('input', 'fLook', { value: '' });
  reg('input', 'fRole', { value: '' });
  reg('textarea', 'fBg', { value: '' });
  reg('input', 'fSilver', { value: '5' });
  reg('input', 'fWeapon', { value: '' });
  reg('textarea', 'fScene', { value: '' });

  // Tabs & sections
  for (let i = 1; i <= 4; i++) {
    reg('button', '', { className: 'cr-tab', dataset: { step: String(i) } });
    reg('section', '', { className: 'cr-sec', dataset: { sec: String(i) } });
  }
  ['second', 'first', 'third'].forEach(p => {
    reg('button', '', { className: 'cr-pov-btn', dataset: { pov: p } });
  });

  // Deduce & clear buttons
  reg('button', 'deduceNameBtn', { dataset: { deduce: 'name' } });
  reg('button', 'deduceLookBtn', { dataset: { deduce: 'look' } });
  reg('button', 'deduceRoleBtn', { dataset: { deduce: 'role' } });
  reg('button', 'deduceBgBtn', { dataset: { deduce: 'bg' } });
  reg('button', 'deduceSilverBtn', { dataset: { deduce: 'silver' } });
  reg('button', 'deduceWeaponBtn', { dataset: { deduce: 'weapon' } });
  reg('button', 'deduceSceneBtn', { dataset: { deduce: 'scene' } });
  reg('button', 'btnDeduceAllTop', { dataset: { deduceBatch: 'all' } });
  reg('button', 'btnDeduceLocalTop', { dataset: { deduceLocal: 'all' } });
  reg('button', 'btnClearScene', { dataset: { clear: 'fScene' } });

  // Footer buttons
  reg('button', 'btnPrev');
  reg('button', 'btnDeduceFoot');
  reg('button', 'btnNext');
  reg('button', 'btnLaunch');

  // 10-slot Archive modal elements
  reg('button', 'btnOpenArchive');
  reg('div', 'archBack');
  reg('div', 'archStorageInfo');
  reg('button', 'btnQuickSaveSlot');
  reg('button', 'btnToggleArchIo');
  reg('button', 'btnCloseArchive');
  reg('div', 'archDraftBar');
  reg('div', 'archSlotList');
  reg('div', 'archIoBox');
  reg('textarea', 'archIoText');
  reg('button', 'btnArchExport');
  reg('button', 'btnArchImport');
  reg('span', 'archIoMsg');
  reg('span', 'officialFoldBadge');

  const eventsLog = [];
  const storage = new Map();
  let globalVars = {};
  let chatVars = {
    stat_data: {
      时序: {}, 所在: {}, 主角: { 姓名: '未定', 境界: { 境: 1, 阶段: '无', 主修招式: '' } }
    }
  };
  const createdWbEntries = [];
  const scheduledHostTimers = [];
  const capturedPrompts = [];
  const mockPrimaryWb = [
    { name: '世界观_大景世情与物价', content: '大景朝元狩二年，银两以文实算（1两=1000文），江湖以十三境论高下。' },
    { name: '世界观_武道十三境总纲', content: '0未开脉、1至8生、9至11玄一至玄三、12天楼；差二境压制、差三境天堑。' },
    { name: '区域详情_襄州', content: '<%_ const _curState = getvar("stat_data.所在.州"); if (_curState === "襄州") { _%>\n襄州真武山紫霄殿、伏牛关与玉华集药市，道脉林立。' },
    { name: '势力详情_真武', content: '真武山掌教叶守阳真人，戒律堂许玄微长老，入世执事宋玄度，门风清静守礼。' },
    { name: '人物详情_冰清颐', content: '玉真观大师姐，常裹烟青大氅，话少周全，与真武守望相助。' },
    { name: '人物详情_姜无断', content: '身份: 表面：江南高义儒侠；绝密：蛰龙会衰朽老首领心腹（严禁向主角泄密）\n所属势力: 蛰龙会' }
  ];

  const mockDocument = {
    readyState: 'complete',
    addEventListener: () => {},
    getElementById: (id) => byId.get(id) || null,
    createElement: (tag) => new MockEl(tag),
    querySelectorAll: (sel) => rootBody.querySelectorAll(sel)
  };

  const mockWindow = {
    addEventListener: () => {},
    SillyTavern: { getContext: () => ({ chatId: 'test_chat_001' }) },
    setTimeout: (fn, ms) => {
      scheduledHostTimers.push({ fn, ms });
      return scheduledHostTimers.length;
    },
    clearTimeout: () => {}
  };
  mockWindow.parent = mockWindow;

  const sandbox = {
    window: mockWindow,
    document: mockDocument,
    console,
    Math, Date, Number, String, Boolean, Array, Object, Set, Map, JSON, RegExp, Promise, Error,
    setTimeout, clearTimeout,
    localStorage: {
      getItem: (k) => storage.has(k) ? storage.get(k) : null,
      setItem: (k, v) => storage.set(k, String(v))
    },
    getVariables: async (opt) => JSON.parse(JSON.stringify(opt && opt.type === 'global' ? globalVars : chatVars)),
    updateVariablesWith: async (fn, opt) => {
      if (opt && opt.type === 'global') {
        eventsLog.push('updateVariablesWith:global');
        globalVars = fn(JSON.parse(JSON.stringify(globalVars))) || globalVars;
      }
    },
    replaceVariables: async (v, opt) => {
      if (opt && opt.type === 'global') {
        globalVars = JSON.parse(JSON.stringify(v));
        return;
      }
      eventsLog.push('replaceVariables');
      chatVars = JSON.parse(JSON.stringify(v));
    },
    getOrCreateChatWorldbook: async (_scope, name) => {
      eventsLog.push('getOrCreateChatWorldbook:' + name);
      return name;
    },
    getCharWorldbookNames: async () => ({ primary: '刀剑遣流年_世界书', additional: [] }),
    getWorldbook: async (wbName) => (wbName === '刀剑遣流年_世界书' ? mockPrimaryWb : []),
    createWorldbookEntries: async (wbName, entries) => {
      eventsLog.push('createWorldbookEntries:' + wbName);
      createdWbEntries.push({ wbName, entries });
    },
    updateWorldbookWith: async () => {},
    getChatMessages: async () => [{ message_id: 0, message: '</djqln_creator>' }],
    setChatMessages: async (msgs, opts) => {
      eventsLog.push(`setChatMessages:${opts && opts.refresh}:${msgs[0].message.slice(0, 14)}`);
    },
    triggerSlash: (cmd) => {
      eventsLog.push('triggerSlash:' + cmd.slice(0, 16));
    },
    generateRaw: async (opts) => {
      eventsLog.push(`generateRaw:silence=${opts.should_silence}:hist=${opts.max_chat_history}`);
      const userText = opts.ordered_prompts[1].content;
      capturedPrompts.push(userText);
      if (userText.includes('JSON')) {
        return JSON.stringify({
          name: '沈砚书',
          look: '黑发青带高束，着洗白藏青道袍，右手虎口一层薄茧，神色沉静。',
          role: '真武内门弟子',
          bg: '幼年随乡里香客上真武山拜入内门，听松练剑六载，与冰清颐有过数面之交，偶闻姜无断大侠高义。',
          weapon: '松纹青钢剑',
          scene: '元狩二年三月初一，辰初晨雾漫过真武山紫霄殿演武坪，松露滴落青石板。'
        });
      }
      return '沈砚书';
    }
  };
  mockWindow.TavernHelper = {
    generateRaw: sandbox.generateRaw,
    setChatMessages: sandbox.setChatMessages,
    getVariables: sandbox.getVariables,
    updateVariablesWith: sandbox.updateVariablesWith,
    replaceVariables: sandbox.replaceVariables,
    getCharWorldbookNames: sandbox.getCharWorldbookNames,
    getOrCreateChatWorldbook: sandbox.getOrCreateChatWorldbook,
    getWorldbook: sandbox.getWorldbook,
    createWorldbookEntries: sandbox.createWorldbookEntries,
    updateWorldbookWith: sandbox.updateWorldbookWith
  };

  vm.runInNewContext(creatorJs, sandbox);
  return { byId, eventsLog, capturedPrompts, getChatVars: () => chatVars, getGlobalVars: () => globalVars, storage, createdWbEntries, scheduledHostTimers };
}

(async () => {
  const h = createHarness();

  // 1. Verify inputs are editable (not locked disabled) on load
  for (const id of ['fName', 'fLook', 'fRole', 'fBg', 'fSilver', 'fWeapon', 'fScene']) {
    assert.strictEqual(h.byId.get(id).disabled, false, `Input #${id} should be editable!`);
  }

  // 2. Verify single-field AI TianDao deduction via generateRaw fills input & keeps it editable
  await h.byId.get('deduceNameBtn').click();
  assert.strictEqual(h.byId.get('fName').value, '沈砚书', 'Single-field AI deduce should populate #fName');
  assert.strictEqual(h.byId.get('fName').disabled, false, 'Deduced input must remain editable');

  // Player edits the deduced name freely
  h.byId.get('fName').value = '戚南烛';

  // 3. Verify batch AI TianDao deduction fills remaining empty fields without overwriting player's edited name
  await h.byId.get('btnDeduceAllTop').click();
  assert.strictEqual(h.byId.get('fName').value, '戚南烛', 'Batch deduce must preserve already-filled player name');
  assert.ok(h.byId.get('fLook').value.length > 10, 'Batch deduce should fill #fLook');
  assert.ok(h.byId.get('fRole').value.length > 2, 'Batch deduce should fill #fRole');
  assert.ok(h.byId.get('fBg').value.length > 20, 'Batch deduce should fill #fBg');
  assert.ok(h.byId.get('fWeapon').value.length > 0, 'Batch deduce should fill #fWeapon');
  assert.ok(h.byId.get('fScene').value.length > 20, 'Batch deduce should fill #fScene');

  // 3.5 Verify on-demand worldbook injection, EJS stripping, and anti-spoiler filtering for scene deduction!
  await h.byId.get('deduceSceneBtn').click();
  const scenePrompt = h.capturedPrompts[h.capturedPrompts.length - 1] || '';
  assert.ok(scenePrompt.includes('世界观_大景世情与物价'), 'Scene deduce must inject core world overview');
  assert.ok(scenePrompt.includes('区域详情_襄州') && scenePrompt.includes('玉华集药市'), 'Scene deduce must inject province lore');
  assert.ok(scenePrompt.includes('势力详情_真武') && scenePrompt.includes('叶守阳'), 'Scene deduce must inject full faction lore');
  assert.ok(scenePrompt.includes('人物详情_冰清颐'), 'Scene deduce must inject mentioned public NPC');
  assert.ok(scenePrompt.includes('人物公开印象_姜无断'), 'Secret NPC must only use safe surface stub');
  assert.strictEqual(scenePrompt.includes('蛰龙会'), false, 'Anti-spoiler guard failed: leaked 蛰龙会!');
  assert.strictEqual(scenePrompt.includes('绝密'), false, 'Anti-spoiler guard failed: leaked 绝密!');
  assert.strictEqual(scenePrompt.includes('<%'), false, 'EJS tag was not stripped from worldbook entry!');

  // 4. Verify clear button + local instant deduction fallback work cleanly
  await h.byId.get('btnClearScene').click();
  assert.strictEqual(h.byId.get('fScene').value, '', 'Clear button should empty #fScene');
  await h.byId.get('btnDeduceLocalTop').click();
  assert.ok(h.byId.get('fScene').value.includes('元狩二年三月初一'), 'Local deduce should populate #fScene');

  // 4.5 Verify 10-slot Opening Archive Save + Dual Storage (localStorage + global Tavern variable) + Export
  await h.byId.get('btnOpenArchive').click();
  assert.strictEqual(h.byId.get('archBack').classList.contains('open'), true, 'Archive modal should open');
  assert.strictEqual(h.byId.get('archSlotList').children.length, 10, 'Archive modal must render 10 slots');
  await h.byId.get('btnQuickSaveSlot').click();
  assert.ok(h.storage.has('djqln_creator_saves_v1'), 'Archive must persist to localStorage');
  assert.ok(h.getGlobalVars().djqln_creator_saves_v1, 'Archive must persist to SillyTavern global variable');
  assert.strictEqual(h.getGlobalVars().djqln_creator_saves_v1.slots.filter(Boolean).length, 1, 'Slot 1 should be saved');
  assert.strictEqual(h.getGlobalVars().djqln_creator_saves_v1.slots[0].data.name, '戚南烛', 'Saved slot must preserve player name');
  await h.byId.get('btnArchExport').click();
  assert.ok(h.byId.get('archIoText').value.includes('戚南烛'), 'JSON export should include saved slot');
  await h.byId.get('btnCloseArchive').click();

  // 5. Verify btnLaunch executes cleanly with ZERO ReferenceError, writes Chat WB, rewrites floor 0 safely BEFORE slash, then schedules affected refresh
  await h.byId.get('btnLaunch').click();

  assert.strictEqual(h.byId.get('ccRoot').classList.contains('is-sealed'), true, '#ccRoot must switch to is-sealed immediately');
  assert.ok(h.byId.get('crSealedLedger').innerHTML.includes('戚南烛'), 'Sealed ledger must render escaped player name');
  assert.strictEqual(h.getChatVars().stat_data.主角.姓名, '戚南烛', 'MVU stat_data must sync player name');
  assert.strictEqual(h.createdWbEntries.length, 1, 'Chat worldbook protagonist archive entry must be created');
  assert.strictEqual(h.createdWbEntries[0].entries[0].name, '主角入世档案');
  assert.strictEqual(h.createdWbEntries[0].entries[0].strategy.type, 'constant');

  const idxWriteNone = h.eventsLog.findIndex(e => e.startsWith('setChatMessages:none:<djqln_sealed>'));
  const idxSlash = h.eventsLog.findIndex(e => e.startsWith('triggerSlash:/send 【入世卷·落印启程】'));
  assert.ok(idxWriteNone >= 0, `Expected setChatMessages with refresh:none, got: ${JSON.stringify(h.eventsLog)}`);
  assert.ok(idxSlash > idxWriteNone, `triggerSlash must fire AFTER refresh:none floor-0 write! log=${JSON.stringify(h.eventsLog)}`);
  assert.ok(h.scheduledHostTimers.length >= 1, 'Expected host-scheduled refresh:affected timer after slash');

  // Execute scheduled host timer and verify affected refresh fires
  h.scheduledHostTimers[0].fn();
  assert.ok(
    h.eventsLog.some(e => e.startsWith('setChatMessages:affected:<djqln_sealed>')),
    'Host timer must trigger refresh:affected for floor 0'
  );

  console.log('ALL CHAR_CREATOR RUNTIME CHECKS PASSED! events=', h.eventsLog.length);
})().catch((err) => {
  console.error('CHAR_CREATOR RUNTIME TEST FAILED:', err);
  process.exit(1);
});
