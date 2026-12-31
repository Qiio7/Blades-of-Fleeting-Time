'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const { resolveLatestCardPath } = require('./_card_path');
const { cardPath } = resolveLatestCardPath();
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
  async trigger(ev) {
    const fns = this.listeners[ev] || [];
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
    walk(this);
    if (!out.length && (sel === '.cr-art-main' || sel === '.cr-prof-btn' || sel === '[data-arch-load]' || sel === '[data-arch-del]')) {
      if (sel === '.cr-prof-btn' && this._innerHTML && this._innerHTML.includes('data-p=')) {
        for (const m of this._innerHTML.matchAll(/data-p="([^"]+)"/g)) {
          const fake = new MockEl('button', '', { className: 'cr-prof-btn', dataset: { p: m[1] } });
          this.children.push(fake);
          out.push(fake);
        }
        return out;
      }
      if (sel === '[data-arch-load]' || sel === '[data-arch-del]') {
        const attrName = sel === '[data-arch-load]' ? 'data-arch-load' : 'data-arch-del';
        const dataKey = sel === '[data-arch-load]' ? 'archLoad' : 'archDel';
        const re = new RegExp(attrName + '="([^"]+)"', 'g');
        const scan = (node) => {
          if (node._innerHTML && node._innerHTML.includes(attrName + '=')) {
            for (const m of node._innerHTML.matchAll(re)) {
              const fake = new MockEl('button', '', { dataset: { [dataKey]: m[1] } });
              node.children.push(fake);
              out.push(fake);
            }
          }
          for (const ch of node.children) scan(ch);
        };
        scan(this);
        return out;
      }
      // Synthesize child node when innerHTML populated dynamic rows
      const fake = new MockEl('div', '', { className: sel.slice(1) });
      this.children.push(fake);
      return [fake];
    }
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
  reg('div', 'facSummaryBar');
  reg('div', 'facProvBar');
  reg('div', 'facGrid');
  reg('div', 'realmBar');
  reg('div', 'realmStageBar');
  reg('div', 'yunjinSec');
  reg('span', 'yunjinHint');
  reg('select', 'fYunjinSel', { value: '' });
  reg('input', 'fYunjinCustom', { value: '' });
  reg('div', 'yunjinTraitHint');
  reg('div', 'fYunjinProf');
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
  for (let i = 1; i <= 5; i++) {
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
  reg('button', 'btnArchDownload');
  reg('button', 'btnArchImport');
  reg('button', 'btnArchUpload');
  reg('input', 'archFileInput');
  reg('span', 'archIoMsg');
  reg('span', 'officialFoldBadge');

  // Step 3: Innate Traits elements
  reg('div', 'traitPoolGrid');
  reg('span', 'traitRemainPts');
  reg('span', 'traitBudgetPts');
  reg('span', 'traitSlotStat');
  reg('span', 'traitPityStat');
  reg('div', 'traitPickedBar');
  reg('div', 'traitWarn');
  reg('span', 'traitPtsBadge');
  reg('button', 'btnRerollTraits');
  reg('button', 'btnClearTraits');
  reg('button', 'btnToggleAllTraits');
  reg('button', 'btnCloseTraitCheat');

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
    { name: '区域详情_杭州', content: '杭州西湖断桥、涌金门钱塘武庠与金雀画舫，江南繁华商埠。' },
    { name: '势力详情_真武', content: '真武山掌教叶守阳真人，戒律堂许玄微长老，入世执事宋玄度，门风清静守礼。' },
    { name: '势力详情_白帝阁', content: '秦川凌霄峰白帝阁太素殿，剑律首座楚寒枝，首席岑清昼，北境剑道正宗。' },
    { name: '人物详情_冰清颐', content: '玉真观大师姐，常裹烟青大氅，话少周全，与真武守望相助。' },
    { name: '人物详情_姜无断', content: '身份: 表面：江南高义儒侠；绝密：蛰龙会衰朽老首领心腹（严禁向主角泄密）\n所属势力: 蛰龙会' },
    { name: '主角入世档案·旧游侠', enabled: true, content: '<主角入世档案>\n名姓: 旧游侠\n</主角入世档案>' }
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
      if (wbName === '刀剑遣流年_世界书') {
        for (const e of entries) mockPrimaryWb.push(JSON.parse(JSON.stringify(e)));
      }
    },
    updateWorldbookWith: async (wbName, fn) => {
      eventsLog.push('updateWorldbookWith:' + wbName);
      if (wbName === '刀剑遣流年_世界书' && typeof fn === 'function') {
        fn(mockPrimaryWb);
      }
    },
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
  return { byId, eventsLog, capturedPrompts, getChatVars: () => chatVars, getGlobalVars: () => globalVars, storage, createdWbEntries, mockPrimaryWb, scheduledHostTimers };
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

  // 4.5 Verify 10-slot Opening Archive Save + Innate Traits persistence + Dual Storage + Import/Export
  // Ensure #archIoBox is positioned BEFORE #archSlotList so clicking 导入/导出 reveals it immediately above the fold
  assert.ok(
    creatorRule.replaceString.indexOf('id="archIoBox"') < creatorRule.replaceString.indexOf('id="archSlotList"'),
    '#archIoBox must be placed above #archSlotList so clicking 导入/导出 is immediately visible'
  );
  // Pick an innate trait before saving
  const firstTraitCard = h.byId.get('traitPoolGrid').children[0];
  assert.ok(firstTraitCard, 'Step 3 #traitPoolGrid must render initial trait cards');
  await firstTraitCard.click();
  assert.ok(h.byId.get('traitPickedBar').innerHTML.includes('已定命格'), 'Clicking a trait card should select it');

  await h.byId.get('btnOpenArchive').click();
  assert.strictEqual(h.byId.get('archBack').classList.contains('open'), true, 'Archive modal should open');
  assert.strictEqual(h.byId.get('archSlotList').children.length, 10, 'Archive modal must render 10 slots');
  await h.byId.get('btnQuickSaveSlot').click();
  assert.ok(h.storage.has('djqln_creator_saves_v1'), 'Archive must persist to localStorage');
  assert.ok(h.getGlobalVars().djqln_creator_saves_v1, 'Archive must persist to SillyTavern global variable');
  assert.strictEqual(h.getGlobalVars().djqln_creator_saves_v1.slots.filter(Boolean).length, 1, 'Slot 1 should be saved');
  const savedSlot0 = h.getGlobalVars().djqln_creator_saves_v1.slots[0];
  assert.strictEqual(savedSlot0.data.name, '戚南烛', 'Saved slot must preserve player name');
  assert.ok(Array.isArray(savedSlot0.data.traitPickedIds) && savedSlot0.data.traitPickedIds.length === 1, 'Saved slot must persist innate traitPickedIds');
  assert.ok(Array.isArray(savedSlot0.data.traitPickedNames) && savedSlot0.data.traitPickedNames.length === 1, 'Saved slot must persist innate traitPickedNames');
  assert.ok(h.byId.get('archSlotList').children[0].innerHTML.includes('命格：'), 'Saved slot summary must display innate traits');

  // Toggle IO box open, export JSON, verify feedback & content
  await h.byId.get('btnToggleArchIo').click();
  assert.strictEqual(h.byId.get('archIoBox').classList.contains('open'), true, 'Clicking btnToggleArchIo must open #archIoBox');
  assert.strictEqual(h.byId.get('btnToggleArchIo').textContent, '收起导入导出', 'Toggle button text must update when opened');
  await h.byId.get('btnArchExport').click();
  const exportedJson = h.byId.get('archIoText').value;
  assert.ok(exportedJson.includes('戚南烛') && exportedJson.includes(savedSlot0.data.traitPickedIds[0]), 'JSON export must include saved slot and innate traits');
  assert.ok(h.byId.get('archIoMsg').textContent.includes('有效档位'), 'Export must show clear status message');

  // Clear innate traits, then load Slot 1 back and verify innate traits are restored!
  await h.byId.get('btnClearTraits').click();
  assert.strictEqual(h.byId.get('traitPickedBar').innerHTML.includes('已定命格'), false, 'Clear button must clear selected traits');
  const loadSlot0Btn = h.byId.get('archSlotList').querySelectorAll('[data-arch-load]')[0];
  assert.ok(loadSlot0Btn, 'Slot 1 must render load button');
  await loadSlot0Btn.click();
  assert.ok(h.byId.get('traitPickedBar').innerHTML.includes(savedSlot0.data.traitPickedNames[0]), 'Loading slot must restore innate traits to UI');

  // Import exported JSON into a brand new creator harness and verify slots + traits import cleanly
  const hImp = createHarness();
  await hImp.byId.get('btnOpenArchive').click();
  await hImp.byId.get('btnToggleArchIo').click();
  hImp.byId.get('archIoText').value = '{bad json';
  await hImp.byId.get('btnArchImport').click();
  assert.strictEqual(hImp.byId.get('archIoMsg').classList.contains('err'), true, 'Invalid JSON import must flag error state');
  hImp.byId.get('archIoText').value = exportedJson;
  await hImp.byId.get('btnArchImport').click();
  assert.strictEqual(hImp.byId.get('archIoMsg').classList.contains('err'), false, 'Valid JSON import must succeed without error state');
  assert.deepStrictEqual(
    hImp.getGlobalVars().djqln_creator_saves_v1.slots[0].data.traitPickedIds,
    savedSlot0.data.traitPickedIds,
    'Imported archive must preserve innate traitPickedIds'
  );
  // Also test importing a single-slot snapshot directly
  hImp.byId.get('archIoText').value = JSON.stringify({ name: '燕孤鸿', prov: '江南', faction: '长生剑派', traitPickedIds: savedSlot0.data.traitPickedIds });
  await hImp.byId.get('btnArchImport').click();
  assert.strictEqual(hImp.getGlobalVars().djqln_creator_saves_v1.slots[1].data.name, '燕孤鸿', 'Single-slot snapshot import must land in next empty slot');

  await h.byId.get('btnCloseArchive').click();

  // 5. Verify btnLaunch executes cleanly with ZERO ReferenceError, writes Chat WB, rewrites floor 0 safely BEFORE slash, then schedules affected refresh
  await h.byId.get('btnLaunch').click();

  assert.strictEqual(h.byId.get('ccRoot').classList.contains('is-sealed'), true, '#ccRoot must switch to is-sealed immediately');
  assert.ok(h.byId.get('crSealedLedger').innerHTML.includes('戚南烛'), 'Sealed ledger must render escaped player name');
  assert.strictEqual(h.getChatVars().stat_data.主角.姓名, '戚南烛', 'MVU stat_data must sync player name');
  const hero = h.getChatVars().stat_data.主角;
  const realmNames = ['', '一生', '二生', '三生', '四生', '五生', '六生', '七生', '八生', '玄一·缁衣', '玄二·抟身', '玄三·谒阙', '天楼'];
  const { 境: realm, 阶段: stage } = hero.境界;
  const expected = realm === 0
    ? ''
    : (stage === '圆满'
      ? (realm === 8 ? '玄一·缁衣（初入）' : (realmNames[realm + 1] ? realmNames[realm + 1] + '·初入' : ''))
      : realmNames[realm] + (stage === '初入' ? '·稳固' : '·圆满'));
  assert.strictEqual(realm, 1, 'Default realm should stay 1 (一生)');
  assert.strictEqual(stage, '初入', 'Default stage should stay 初入');
  assert.strictEqual(hero.境界.武道真意, undefined, 'Realm 1 must not emit 武道真意');
  assert.strictEqual(hero.境界.运劲与玄经, '', 'Realm 1 must keep 运劲与玄经 empty');
  const yjKeys = Object.keys(hero.武学.运劲与玄经 || {}).filter(k => k !== '$meta');
  assert.deepStrictEqual(yjKeys, [], 'Realm 1 must keep 武学.运劲与玄经 empty (excluding $meta)');
  assert.strictEqual(h.byId.get('yunjinSec').style.display, 'none', 'Realm 1 must hide #yunjinSec');
  assert.strictEqual(hero.破境.下一目标, expected);
  assert.strictEqual(Array.from(hero.破境.目标条件, g => g.类型).join('/'), (stage === '圆满' && realm > 0 && expected) ? '火候/试锋/契机' : '');
  assert.ok(hero.破境.目标条件.every(g => g.状态 === '未完成'));
  assert.strictEqual(h.eventsLog.some(e => e.startsWith('getOrCreateChatWorldbook')), false, 'Must NEVER create or occupy chat worldbook!');
  assert.strictEqual(h.createdWbEntries.length, 1, 'Character worldbook protagonist archive entry must be created');
  assert.strictEqual(h.createdWbEntries[0].wbName, '刀剑遣流年_世界书', 'Archive must be written into character primary worldbook');
  assert.strictEqual(h.createdWbEntries[0].entries[0].name, '主角入世档案·戚南烛');
  assert.strictEqual(h.createdWbEntries[0].entries[0].enabled, true);
  assert.strictEqual(h.createdWbEntries[0].entries[0].strategy.type, 'constant');
  const legacyArch = h.mockPrimaryWb.find(e => e.name === '主角入世档案·旧游侠');
  assert.ok(legacyArch, 'Older protagonist archive entry must be preserved, not deleted');
  assert.strictEqual(legacyArch.enabled, false, 'Older protagonist archive entry must be auto-disabled on new seal');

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

  // 6. Verify Lv.8 (八生·圆满): 蕴意 art visibility, canonical yunjin auto-populate, 武道真意 stays empty (de-systematized), 主修招式 picking 招式 over 身法, and 8·圆满 nextTarget
  function findChildBtns(node, out = []) {
    for (const ch of node.children) {
      if (ch.tagName === 'BUTTON') out.push(ch);
      findChildBtns(ch, out);
    }
    return out;
  }

  const h8 = createHarness();
  const artsAtLv1 = h8.byId.get('artList').children.map(r => r.innerHTML).join('\n');
  assert.strictEqual(artsAtLv1.includes('太虚剑'), false, 'Lv.1 must hide 蕴意 art 太虚剑');

  const btnLv8 = findChildBtns(h8.byId.get('realmBar')).find(b => b.innerHTML.includes('八生'));
  assert.ok(btnLv8, 'Missing 八生 button in #realmBar');
  await btnLv8.click();

  assert.strictEqual(h8.byId.get('yunjinSec').style.display, 'block', 'Lv.8 must show #yunjinSec');
  assert.strictEqual(h8.byId.get('fYunjinSel').value, '太和', 'Lv.8 真武 must auto-populate canonical 太和');

  const artsAtLv8 = h8.byId.get('artList').children;
  assert.ok(artsAtLv8.some(r => r.innerHTML.includes('太虚剑')), 'Lv.8 must reveal 蕴意 art 太虚剑');

  const btnYuanman = findChildBtns(h8.byId.get('realmStageBar')).find(b => b.textContent.includes('圆满'));
  assert.ok(btnYuanman, 'Missing 圆满 substage button');
  await btnYuanman.click();

  // Pick 身法 first, then two 招式 (evicting default 十路剑 so p.arts[0] is 身法!)
  const clickArt = async (name) => {
    const row = h8.byId.get('artList').children.find(r => r.innerHTML.includes(name));
    assert.ok(row, `Missing art row for ${name}`);
    await row.querySelector('.cr-art-main').click();
  };
  await clickArt('移星踏斗');
  await clickArt('真武两仪剑');
  await clickArt('太虚剑');

  // Set 领悟度 = '意' on 真武两仪剑 and on yunjin
  const zwRow = h8.byId.get('artList').children.find(r => r.innerHTML.includes('真武两仪剑'));
  const yiArtBtn = zwRow.querySelectorAll('.cr-prof-btn').find(b => b.dataset.p === '意');
  assert.ok(yiArtBtn, 'Lv.8 must unlock 意 proficiency button on martial arts');
  await yiArtBtn.click();

  const yiYjBtn = findChildBtns(h8.byId.get('fYunjinProf')).find(b => b.dataset.yjProf === '意');
  assert.ok(yiYjBtn, 'Lv.8 must provide 意 proficiency toggle on #fYunjinProf');
  await yiYjBtn.click();

  // Verify Lv.8 launches cleanly without legacy 武道真意 field
  h8.byId.get('fName').value = '陆沉舟';
  await h8.byId.get('btnLaunch').click();

  const hero8 = h8.getChatVars().stat_data.主角;
  assert.strictEqual(hero8.境界.境, 8);
  assert.strictEqual(hero8.境界.阶段, '圆满');
  assert.strictEqual(hero8.境界.武道真意, undefined, 'Lv.8 must not emit 武道真意');
  assert.strictEqual(hero8.境界.运劲与玄经, '太和');
  assert.strictEqual(hero8.境界.主修招式, '真武两仪剑', '主修招式 must pick first 招式 rather than 身法 移星踏斗');
  assert.ok(hero8.武学.身法['移星踏斗'], '身法 移星踏斗 must be stored in 武学.身法');
  assert.deepStrictEqual(
    hero8.武学.运劲与玄经['太和'].类别,
    '运劲',
    '武学.运劲与玄经 entry must match stat_data.zod.js 类别: 运劲'
  );
  assert.strictEqual(hero8.武学.运劲与玄经['太和'].领悟度, '意');
  assert.strictEqual(hero8.武学.招式['真武两仪剑'].领悟度, '意');
  assert.strictEqual(hero8.武学.招式['真武两仪剑'].配套同源, true, 'Faction-matching 招式 must set 配套同源: true');
  assert.strictEqual(hero8.武学.招式['太虚剑'].传承, '蕴意');
  assert.strictEqual(hero8.武学.招式['太虚剑'].配套同源, true);
  assert.strictEqual(hero8.破境.下一目标, '玄一·缁衣（初入）');
  const goals8Text = hero8.破境.目标条件.map(g => g.内容).join(' ');
  assert.ok(goals8Text.includes('三门') && goals8Text.includes('意') && goals8Text.includes('《玄经》'), `8·圆满 goals must reference 三门意境招式 & 《玄经》, got: ${goals8Text}`);

  // Switching back down to Lv.1 hides high-realm section and keeps yunjin/zhenyi empty
  const btnLv1Back = findChildBtns(h8.byId.get('realmBar')).find(b => b.innerHTML.includes('一生'));
  await btnLv1Back.click();
  assert.strictEqual(h8.byId.get('yunjinSec').style.display, 'none', 'Switching back to Lv.1 must hide #yunjinSec');
  await h8.byId.get('btnLaunch').click();
  const heroBack1 = h8.getChatVars().stat_data.主角;
  assert.strictEqual(heroBack1.境界.境, 1);
  assert.strictEqual(heroBack1.境界.武道真意, undefined, 'Switching back to Lv.1 must not emit 武道真意');
  assert.strictEqual(heroBack1.境界.运劲与玄经, '', 'Switching back to Lv.1 must sync 运劲与玄经 = ""');
  const yjBackKeys = Object.keys(heroBack1.武学.运劲与玄经 || {}).filter(k => k !== '$meta');
  assert.deepStrictEqual(yjBackKeys, [], 'Switching back to Lv.1 must keep 武学.运劲与玄经 empty (excluding $meta)');

  // 7. Verify Lv.6 (六生·圆满): yunjin optional, 下一目标 = 七生·初入 + custom yunjin for 江湖散人
  const h6 = createHarness();
  const btnLv6 = findChildBtns(h6.byId.get('realmBar')).find(b => b.innerHTML.includes('六生'));
  await btnLv6.click();
  assert.strictEqual(h6.byId.get('yunjinSec').style.display, 'block', 'Lv.6 must show #yunjinSec');
  assert.strictEqual(h6.byId.get('fYunjinSel').value, '', 'Lv.6 must allow empty optional yunjin');
  const btn6Ym = findChildBtns(h6.byId.get('realmStageBar')).find(b => b.textContent.includes('圆满'));
  await btn6Ym.click();
  h6.byId.get('fName').value = '顾青崖';
  await h6.byId.get('btnLaunch').click();
  const hero6 = h6.getChatVars().stat_data.主角;
  assert.strictEqual(hero6.境界.境, 6);
  assert.strictEqual(hero6.境界.运劲与玄经, '');
  assert.strictEqual(hero6.境界.武道真意, undefined);
  assert.strictEqual(hero6.破境.下一目标, '七生·初入');
  assert.deepStrictEqual(hero6.先天特质, [], '凡胎素骨 launch must keep stat_data.主角.先天特质 = []');
  assert.strictEqual(h6.getChatVars().djqln_traits_locked, true, '凡胎素骨 launch must lock backfill');
  assert.strictEqual(h6.getChatVars().djqln_traits_skipped, true, '凡胎素骨 launch must set djqln_traits_skipped = true so HUD hides backfill banner');
  assert.deepStrictEqual(h6.getChatVars().djqln_backfilled_traits, [], '凡胎素骨 launch must keep djqln_backfilled_traits = []');
  const goals6Text = hero6.破境.目标条件.map(g => g.内容).join(' ');
  assert.ok(goals6Text.includes('运劲') && goals6Text.includes('意') && !goals6Text.includes('武道真意'), `6·圆满 goals must reference 运劲 & 意 without 武道真意, got: ${goals6Text}`);

  // 8. Verify launching WITH picked trait writes non-skipped chat backup too
  const hTr = createHarness();
  const traitCards = hTr.byId.get('traitPoolGrid').children;
  assert.ok(traitCards.length > 0, 'Expected trait cards in #traitPoolGrid');
  await traitCards[0].click();
  hTr.byId.get('fName').value = '沈知行';
  await hTr.byId.get('btnLaunch').click();
  const trCv = hTr.getChatVars();
  assert.strictEqual(trCv.djqln_traits_locked, true, 'Picked-trait launch must lock backfill');
  assert.strictEqual(trCv.djqln_traits_skipped, false, 'Picked-trait launch must set djqln_traits_skipped = false');
  assert.ok(Array.isArray(trCv.djqln_backfilled_traits) && trCv.djqln_backfilled_traits.length === 1, 'Picked-trait launch must mirror traits into chat backup');
  assert.deepStrictEqual(trCv.stat_data.主角.先天特质, trCv.djqln_backfilled_traits, 'Floor traits must match chat backup');

  // Test 江湖散人 custom yunjin at Lv.8
  const btnSanxiu = findChildBtns(h6.byId.get('facGrid')).find(b => b.innerHTML.includes('江湖散人'));
  assert.ok(btnSanxiu, 'Missing 江湖散人 faction button');
  await btnSanxiu.click();
  const btnLv8S = findChildBtns(h6.byId.get('realmBar')).find(b => b.innerHTML.includes('八生'));
  await btnLv8S.click();
  h6.byId.get('fYunjinSel').value = '__custom__';
  await h6.byId.get('fYunjinSel').trigger('change');
  h6.byId.get('fYunjinCustom').value = '流云散手劲';
  await h6.byId.get('fYunjinCustom').trigger('input');
  await h6.byId.get('btnLaunch').click();
  const heroSan = h6.getChatVars().stat_data.主角;
  assert.strictEqual(heroSan.境界.运劲与玄经, '流云散手劲');
  assert.strictEqual(heroSan.武学.运劲与玄经['流云散手劲'].类别, '运劲');

  // 9. Verify 22 official presets grouped into 3 filter tabs (no '全部' tab), all 五上派 + 五毒教 + 6 event starts
  const hPre = createHarness();
  const filterBtns = hPre.byId.get('presetFilter').children;
  assert.strictEqual(filterBtns.length, 3, 'Official preset filter must have exactly 3 tabs (no 全部 tab)');
  assert.strictEqual(filterBtns.some(b => b.textContent.includes('全部')), false, 'Preset filter must not include 全部 tab');
  assert.ok(filterBtns[0].textContent.includes('上五门') && filterBtns[0].textContent.includes('10'), `Expected 10 growth presets, got ${filterBtns[0].textContent}`);
  assert.ok(filterBtns[1].textContent.includes('波折事件') && filterBtns[1].textContent.includes('6'), `Expected 6 event presets, got ${filterBtns[1].textContent}`);
  assert.ok(filterBtns[2].textContent.includes('边荒') && filterBtns[2].textContent.includes('6'), `Expected 6 jianghu presets, got ${filterBtns[2].textContent}`);
  const growthCards = hPre.byId.get('officialGrid').children;
  assert.strictEqual(growthCards.length, 10, 'Default growth tab must render 10 preset cards');
  for (const sectName of ['真武内门', '白帝剑修', '移花执事', '丐帮五袋', '唐门内楼', '幽影蛊徒']) {
    assert.ok(growthCards.some(c => c.innerHTML.includes(sectName)), `Missing preset card: ${sectName}`);
  }
  // Click 白帝剑修 and verify arts & empty traits
  const baidiCard = growthCards.find(c => c.innerHTML.includes('白帝剑修'));
  await baidiCard.click();
  assert.ok(hPre.byId.get('fRole').value.includes('白帝阁'), 'Clicking 白帝剑修 must populate role');
  assert.strictEqual(hPre.byId.get('traitPickedBar').innerHTML.includes('已定命格'), false, 'Preset must not auto-pick innate traits');
  // Switch to event tab and verify 6 twisty event presets
  await filterBtns[1].click();
  const eventCards = hPre.byId.get('officialGrid').children;
  assert.strictEqual(eventCards.length, 6, 'Event tab must render 6 preset cards');
  for (const evName of ['断魄夜账', '无头驼铃', '金雀错牌', '红轿荒渡', '断桥残烛', '画中绛衣']) {
    assert.ok(eventCards.some(c => c.innerHTML.includes(evName)), `Missing event preset: ${evName}`);
  }
  const paintedCard = eventCards.find(c => c.innerHTML.includes('画中绛衣'));
  await paintedCard.click();
  assert.ok(hPre.byId.get('fScene').value.includes('红泥驿') && hPre.byId.get('fScene').value.includes('冯卿卿'), 'Clicking 画中绛衣 must import opening scene');

  // 10. Verify decoupled birth/start province (起手州府) and faction (归属势力) end-to-end
  const hDec = createHarness();
  // Default: 襄州 + 真武. Switch start province to 杭州 -> faction must STAY 真武!
  const btnProvHz = findChildBtns(hDec.byId.get('provGrid')).find(b => b.textContent === '杭州');
  assert.ok(btnProvHz, 'Missing 杭州 button in #provGrid');
  await btnProvHz.click();
  assert.ok(hDec.byId.get('provPoemBox').innerHTML.includes('杭州'), 'Start province poem must update to 杭州');
  assert.ok(hDec.byId.get('artList').children.some(r => r.innerHTML.includes('绕指柔剑')), 'Switching start province must NOT overwrite 真武 faction arts');
  const sumBarText1 = hDec.byId.get('facSummaryBar').children.map(c => c.innerHTML || c.textContent).join(' ');
  assert.ok(sumBarText1.includes('跨州游历开局') && sumBarText1.includes('真武') && sumBarText1.includes('杭州'), `Expected cross-province summary, got: ${sumBarText1}`);
  const syncBtn1 = findChildBtns(hDec.byId.get('facSummaryBar')).find(b => b.id === 'btnSyncProvToFac');
  assert.ok(syncBtn1, 'Cross-province summary must offer #btnSyncProvToFac shortcut');

  // Browse factions in 秦川 via #facProvBar and pick 白帝阁 -> start province must STAY 杭州!
  const btnFpQc = findChildBtns(hDec.byId.get('facProvBar')).find(b => b.textContent === '秦川');
  assert.ok(btnFpQc, 'Missing 秦川 button in #facProvBar');
  await btnFpQc.click();
  const btnBaidi = findChildBtns(hDec.byId.get('facGrid')).find(b => b.innerHTML.includes('白帝阁'));
  assert.ok(btnBaidi, 'Missing 白帝阁 button under 秦川 in #facGrid');
  await btnBaidi.click();
  assert.ok(hDec.byId.get('provPoemBox').innerHTML.includes('杭州'), 'Picking cross-province faction must NOT overwrite start province 杭州');
  assert.ok(hDec.byId.get('artList').children.some(r => r.innerHTML.includes('凌霄朔风剑')), 'Art list must switch to 白帝阁 arts (凌霄朔风剑)');

  // Lv.8 must auto-populate 白帝阁 yunjin while keeping start province 杭州
  const btnLv8Dec = findChildBtns(hDec.byId.get('realmBar')).find(b => b.innerHTML.includes('八生'));
  await btnLv8Dec.click();
  assert.ok(hDec.byId.get('fYunjinSel').value, 'Lv.8 白帝阁 must auto-populate its canonical yunjin');
  const yunjinOptTxt = hDec.byId.get('fYunjinSel').value;
  assert.ok(yunjinOptTxt !== '太和', `Expected 白帝阁 yunjin instead of 真武 太和, got: ${yunjinOptTxt}`);

  // TianDao scene deduction must inject BOTH 区域详情_杭州 AND 势力详情_白帝阁
  hDec.byId.get('fName').value = '林栖迟';
  await hDec.byId.get('deduceSceneBtn').click();
  const crossPrompt = hDec.capturedPrompts[hDec.capturedPrompts.length - 1] || '';
  assert.ok(crossPrompt.includes('区域详情_杭州') && crossPrompt.includes('西湖断桥'), 'Cross-province deduce must inject opening province lore (杭州)');
  assert.ok(crossPrompt.includes('势力详情_白帝阁') && crossPrompt.includes('岑清昼'), 'Cross-province deduce must inject chosen faction lore (白帝阁)');
  assert.ok(crossPrompt.includes('跨州身处杭州'), 'Cross-province deduce context must explicitly note cross-province status');

  // Archive round-trip preserves decoupled prov/faction/factionProv, and legacy snapshot auto-infers factionProv
  await hDec.byId.get('btnOpenArchive').click();
  await hDec.byId.get('btnQuickSaveSlot').click();
  const crossSlot = hDec.getGlobalVars().djqln_creator_saves_v1.slots[0];
  assert.strictEqual(crossSlot.data.prov, '杭州');
  assert.strictEqual(crossSlot.data.faction, '白帝阁');
  assert.strictEqual(crossSlot.data.factionProv, '秦川');
  assert.ok(hDec.byId.get('archSlotList').children[0].innerHTML.includes('起手杭州 · 白帝阁(秦川)'), 'Slot summary must display cross-province label');
  await hDec.byId.get('btnToggleArchIo').click();
  await hDec.byId.get('btnArchExport').click();
  const crossExported = hDec.byId.get('archIoText').value;

  const hDecImp = createHarness();
  await hDecImp.byId.get('btnOpenArchive').click();
  await hDecImp.byId.get('btnToggleArchIo').click();
  hDecImp.byId.get('archIoText').value = crossExported;
  await hDecImp.byId.get('btnArchImport').click();
  const loadCrossBtn = hDecImp.byId.get('archSlotList').querySelectorAll('[data-arch-load]')[0];
  await loadCrossBtn.click();
  assert.ok(hDecImp.byId.get('provPoemBox').innerHTML.includes('杭州'), 'Loaded cross-province archive must restore start province 杭州');
  assert.ok(hDecImp.byId.get('artList').children.some(r => r.innerHTML.includes('凌霄朔风剑')), 'Loaded cross-province archive must restore 白帝阁 arts');

  // Legacy snapshot without factionProv must auto-infer factionProv === '秦川'
  await hDecImp.byId.get('btnOpenArchive').click();
  await hDecImp.byId.get('btnToggleArchIo').click();
  hDecImp.byId.get('archIoText').value = JSON.stringify({ name: '跨州剑客', prov: '杭州', faction: '白帝阁' });
  await hDecImp.byId.get('btnArchImport').click();
  const loadLegacyBtn = hDecImp.byId.get('archSlotList').querySelectorAll('[data-arch-load]')[1];
  await loadLegacyBtn.click();
  assert.ok(hDecImp.byId.get('provPoemBox').innerHTML.includes('杭州'), 'Legacy cross-province snapshot must keep start province 杭州');
  assert.ok(hDecImp.byId.get('artList').children.some(r => r.innerHTML.includes('凌霄朔风剑')), 'Legacy cross-province snapshot must auto-infer 白帝阁 from 秦川');
  assert.ok(hDecImp.byId.get('facTitle').innerHTML.includes('秦川'), 'Legacy cross-province snapshot must infer factionProv=秦川');

  // Launch must write start province to 所在, '江湖散人' to 所在.归属势力, and 白帝阁 to 主角.势力 + archive XML
  await hDec.byId.get('btnCloseArchive').click();
  await hDec.byId.get('btnLaunch').click();
  const crossSd = hDec.getChatVars().stat_data;
  assert.strictEqual(crossSd.所在.州, '杭州', 'Cross-province launch 所在.州 must be 杭州');
  assert.strictEqual(crossSd.所在.具体地点, '钱塘·西湖断桥', 'Cross-province launch 所在.具体地点 must be 杭州 starter loc');
  assert.strictEqual(crossSd.所在.归属势力, '江湖散人', 'Cross-province launch 所在.归属势力 must NOT erroneously claim 白帝阁 owns 杭州');
  assert.strictEqual(crossSd.主角.势力, '白帝阁', 'Cross-province launch 主角.势力 must be 白帝阁');
  const crossArch = hDec.createdWbEntries[0].entries[0].content;
  assert.ok(crossArch.includes('杭州') && crossArch.includes('白帝阁') && crossArch.includes('秦川'), `Archive XML must distinguish 杭州/白帝阁/秦川, got: ${crossArch}`);

  // One-click #btnSyncProvToFac aligns start province to 秦川 while preserving 白帝阁
  const syncBtnAfter = findChildBtns(hDec.byId.get('facSummaryBar')).find(b => b.id === 'btnSyncProvToFac');
  assert.ok(syncBtnAfter, 'Expected #btnSyncProvToFac while cross-province');
  await syncBtnAfter.click();
  assert.ok(hDec.byId.get('provPoemBox').innerHTML.includes('秦川'), '#btnSyncProvToFac must sync start province to 秦川');
  assert.ok(hDec.byId.get('artList').children.some(r => r.innerHTML.includes('凌霄朔风剑')), '#btnSyncProvToFac must preserve 白帝阁 arts');

  console.log('ALL CHAR_CREATOR RUNTIME CHECKS PASSED! events=', h.eventsLog.length);
})().catch((err) => {
  console.error('CHAR_CREATOR RUNTIME TEST FAILED:', err);
  process.exit(1);
});
