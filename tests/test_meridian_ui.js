'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const HUD_PATH = path.join(ROOT, 'src', 'frontend', 'hud_liunianxia.js');
const BUILD_PATH = path.join(ROOT, 'scripts', 'build_card_v3.py');
const OPT_DIR = path.join(ROOT, 'assets', 'art', 'optimized');

const hudSrc = fs.readFileSync(HUD_PATH, 'utf8');
const buildSrc = fs.readFileSync(BUILD_PATH, 'utf8');

// 1. Validate art asset registrations & optimized outputs
for (const [token, fname] of [
  ['__ART_MERIDIAN_TREE_LIGHT__', 'meridian_tree_light.jpg'],
  ['__ART_MERIDIAN_TREE_DARK__', 'meridian_tree_dark.jpg'],
  ['__ART_XUANMEN_LIGHT__', 'xuanmen_ascent_light.jpg'],
  ['__ART_XUANMEN_DARK__', 'xuanmen_ascent_dark.jpg'],
]) {
  assert(buildSrc.includes(`"${token}": ("${fname}"`), `build_card_v3.py missing ART_SPECS entry for ${token}`);
  assert(hudSrc.includes(token), `hud_liunianxia.js missing art token ${token}`);
  const fp = path.join(OPT_DIR, fname);
  assert(fs.existsSync(fp), `Missing optimized backdrop: ${fp}`);
  const sz = fs.statSync(fp).size;
  assert(sz > 15000 && sz < 120000, `Unexpected optimized backdrop size for ${fname}: ${sz} bytes`);
}

// 2. Validate tab registration, jump link & read-only boundary
assert(hudSrc.includes('data-drtab="meridian">脉境<'), 'Missing 脉境 drawer tab button');
assert(hudSrc.includes('data-goto-drtab="meridian"'), 'Missing jump link from renderSelf to 脉境');
assert(hudSrc.includes("ui.drawerTab === 'meridian'"), 'Missing meridian render branch');
assert(hudSrc.includes("is-meridian-stage"), 'Missing is-meridian-stage stage class toggle');

// Extract MERIDIAN block directly from hud_liunianxia.js to test real production code
const startMarker = '  // ── 岁录 · 脉境双画卷（只读展示';
const endMarker = '\n  function renderBag(sd)';
const startIdx = hudSrc.indexOf(startMarker);
const endIdx = hudSrc.indexOf(endMarker);
assert(startIdx > 0 && endIdx > startIdx, 'Could not locate Meridian block in hud_liunianxia.js');
const meridianCode = hudSrc.slice(startIdx, endIdx);

// Strictly ensure zero stat mutations inside the read-only meridian block
assert(!/\bmutateStat\s*\(/.test(meridianCode), 'Read-only meridian block must not call mutateStat');
assert(!/\brecordHudAction\s*\(/.test(meridianCode), 'Read-only meridian block must not call recordHudAction');

const flattenMatch = hudSrc.match(/  function flattenArts\(wuxue\) \{[\s\S]*?\n  \}/);
assert(flattenMatch, 'Could not locate flattenArts helper');

const ctx = {
  MERIDIAN_TREE_LIGHT_IMG: 'data:image/jpeg;base64,LIGHT_TREE',
  MERIDIAN_TREE_DARK_IMG: 'data:image/jpeg;base64,DARK_TREE',
  XUANMEN_LIGHT_IMG: 'data:image/jpeg;base64,LIGHT_XUAN',
  XUANMEN_DARK_IMG: 'data:image/jpeg;base64,DARK_XUAN',
  REALM_INFO: [
    ['未开脉', 100], ['一生', 180], ['二生', 240], ['三生', 310], ['四生', 410],
    ['五生', 530], ['六生', 680], ['七生', 960], ['八生', 1240],
    ['玄一', 1920], ['玄二', 2750], ['玄三', 3950], ['天楼', 6800],
  ],
  PROF_ORDER: ['拙', '灵', '意', '心', '道'],
  ui: { meridianView: null, meridianPick: null },
  esc: (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  getMeridianText: (m) => (!m ? '通畅' : (typeof m === 'string' ? m : (m.状态 || '通畅'))),
};
vm.createContext(ctx);
vm.runInContext(`${flattenMatch[0]}\n${meridianCode}\nthis.__exports = { MERIDIAN_NODES, evaluateMeridianChecklist, renderMeridian };`, ctx);
const { MERIDIAN_NODES, evaluateMeridianChecklist, renderMeridian } = ctx.__exports;

assert.strictEqual(MERIDIAN_NODES.length, 12, 'Should define exactly 12 realm nodes');
assert.strictEqual(MERIDIAN_NODES.filter(n => n.canvas === 'mortal').length, 8);
assert.strictEqual(MERIDIAN_NODES.filter(n => n.canvas === 'xuanmen').length, 4);

function testCase(label, sd, checkFn) {
  const snap = JSON.stringify(sd);
  ctx.ui.meridianView = null;
  ctx.ui.meridianPick = null;
  const info = evaluateMeridianChecklist(sd);
  const html = renderMeridian(sd);
  assert.strictEqual(JSON.stringify(sd), snap, `[${label}] stat_data was mutated!`);
  checkFn(info, html);
}

// Case 1: 未开脉 (0)
testCase('未开脉', {
  主角: { 境界: { 境: 0, 阶段: '无' }, 经脉: { 状态: '通畅', 受损处: [] }, 武学: { 招式: {}, 运劲与玄经: {} } },
}, (info, html) => {
  assert.strictEqual(info.rIdx, 0);
  assert(html.includes('凡躯脉树图'));
  assert(html.includes('未开脉 → 一生·初入'));
  assert(html.includes('尚未开脉 · 气脉初凝'));
  assert(html.includes('筑'));
  assert(!html.includes('djh-mj-dawn'), 'Dawn glow must not appear at realm 0');
});

// Case 2: 四生·初入 (4) — 无树干线、无圆点，纯错落行草朱砂点亮当前境
testCase('四生·初入', {
  主角: { 境界: { 境: 4, 阶段: '初入' }, 经脉: { 状态: '通畅', 受损处: [] }, 武学: { 招式: { 清风剑: { 传承: '馆传', 领悟度: '灵' } }, 运劲与玄经: {} } },
}, (info, html) => {
  assert(html.includes('凡躯脉树图'));
  assert(!html.includes('stroke-dasharray="49.15 100"'), 'Mortal tree must NOT render overlay branch line');
  assert(!html.includes('djh-mj-pulse-ring'), 'Mortal tree must NOT render branch dots or pulse rings');
  assert(html.includes('djh-mj-lbl is-cur is-st-init'), 'Current mortal realm must highlight calligraphy word in cinnabar');
  assert(html.includes('djh-mj-ch1') && html.includes('djh-mj-ch2'), 'Mortal calligraphy words must use staggered two-char layout');
  assert(html.includes('>壹<') && html.includes('>肆<') && html.includes('>捌<'), 'Mortal calligraphy words must use uppercase Chinese numerals (壹～捌)');
  assert(html.includes('凝') && html.includes('实'));
  assert(!html.includes('djh-mj-dawn'));
});

// Case 3: 六生·圆满 缺运劲与意 (6)
testCase('六生·圆满缺锁', {
  主角: { 境界: { 境: 6, 阶段: '圆满' }, 经脉: { 状态: '通畅', 受损处: [] }, 武学: { 招式: { 行路剑: { 传承: '馆传', 领悟度: '灵' } }, 运劲与玄经: {} } },
}, (info, html) => {
  assert(html.includes('凡躯脉树图'));
  assert(html.includes('运劲法门 · 尚未习得（硬锁）'));
  assert(html.includes('武学入「意」 · 0/1 未备（硬锁）'));
  assert(html.includes('束') && html.includes('气'));
  assert(!html.includes('djh-mj-dawn'));
});

// Case 4: 八生·圆满 虚浮岔脉 (8)
testCase('八生·圆满虚浮', {
  主角: {
    境界: { 境: 8, 阶段: '圆满' },
    经脉: { 状态: '虚浮岔脉', 受损处: ['乘势连破新枝未老（须先压实）'] },
    武学: { 招式: { 太岳刀: { 传承: '脉传', 领悟度: '意' } }, 运劲与玄经: { 归元劲: { 类别: '运劲', 领悟度: '意' } } },
  },
}, (info, html) => {
  assert(html.includes('凡躯脉树图'));
  assert(html.includes('djh-mj-lbl is-brittle'), 'Brittle calligraphy style expected when 虚浮岔脉');
  assert(html.includes('《玄经》 · 尚未修习（硬锁）'));
  assert(html.includes('武学入「意」 · 1/3 未备（硬锁）'));
  assert(html.includes('脉') && html.includes('阻'));
  assert(html.includes('乘势连破新枝未老'));
});

// Case 5: 玄二·稳固 (10) -> auto-switch to Xuanmen scroll
testCase('玄二·稳固', {
  主角: {
    境界: { 境: 10, 阶段: '稳固' },
    经脉: { 状态: '通畅', 受损处: [] },
    武学: { 招式: { 惊鸿剑: { 传承: '蕴意', 领悟度: '心' } }, 运劲与玄经: { 太微玄经: { 类别: '玄经', 领悟度: '意' } } },
  },
}, (info, html) => {
  assert(html.includes('玄门登楼图'), 'Realm 10 should auto-switch to 玄门登楼图');
  assert(html.includes('← 观凡躯脉树'));
  assert(html.includes('LIGHT_XUAN') && html.includes('DARK_XUAN'));
  assert(!html.includes('stroke-dasharray="4 5"'), 'Xuanmen canvas must NOT render dashed guide track');
  assert(!html.includes('stroke-dasharray="2 3"'), 'Xuanmen canvas must NOT render dashed hit circle');
  assert(!html.includes('rgba(235,190,94,.62)'), 'Xuanmen canvas must NOT render solid circle ring');
  assert(!html.includes('M 188 396 C 275 418'), 'Xuanmen canvas must NOT render connecting line path');
  assert(!html.includes('M 96 398'), 'Realm 10 should NOT light sleeve glow (缁衣)');
  assert(!html.includes('djh-mj-sleeve-layer'), 'Realm 10 should NOT mount sleeve blend layer');
  assert(!html.includes('M 584 304'), 'Realm 10 should NOT light smoke glow (谒阙)');
  assert(!html.includes('djh-mj-pulse-ring'), 'Xuanmen glow must NOT use scaling pulse animation');
  assert(html.includes('djh-mj-breathe-halo'), 'Xuanmen glow should use static fade-breathe halo animation');
  assert(!html.includes('玄一 ·'), 'Xuanmen canvas should show concise two-char names only');
  assert(html.includes('>缁衣<') && html.includes('>抟身<') && html.includes('>谒阙<') && html.includes('>天楼<'));
  assert(!html.includes('djh-mj-sub-lbl'), 'Meridian nodes must NOT render cluttered secondary sub-labels');
  assert(hudSrc.includes('Zhi Mang Xing') && hudSrc.includes('.djh-mj-lbl'), 'Meridian labels should use Zhi Mang Xing calligraphy font');
  assert(html.includes('djhMjXuanAura'), 'Xuanmen should use pure gold aura');
  assert(html.includes('djh-mj-lbl is-xuan is-future') && html.includes('djh-mj-lbl is-xuan is-lit'), 'Xuanmen realm 10 should light ONLY 抟身');
  assert(!html.includes('djh-mj-dawn'), 'Dawn glow must NOT appear before 天楼(12)');
});

// Case 6: 天楼 (12) -> dawn glow unlocked!
testCase('天楼', {
  主角: {
    境界: { 境: 12, 阶段: '圆满' },
    经脉: { 状态: '通畅', 受损处: [] },
    武学: { 招式: { 无生剑: { 传承: '心传', 领悟度: '道' } }, 运劲与玄经: { 混元玄经: { 类别: '玄经', 领悟度: '心' } } },
  },
}, (info, html) => {
  assert(html.includes('玄门登楼图'));
  assert(!html.includes('M 188 396 C 275 418'), 'Tianlou Xuanmen canvas must NOT render connecting line path');
  assert(html.includes('M 96 398'), 'Tianlou should light tapered sleeve glow (缁衣)');
  assert(html.includes('djh-mj-sleeve-layer') && html.includes('djhMjSleeveGold'), 'Tianlou should mount desaturated sleeve blend layer');
  assert(html.includes('M 110 392') && html.includes('M 122 424'), 'Tianlou should render both delicate flying-white sleeve filaments');
  assert(!hudSrc.includes('MERIDIAN_SLEEVE_CORE'), 'Opaque MERIDIAN_SLEEVE_CORE fill must be removed');
  assert(hudSrc.includes('mix-blend-mode: soft-light') && hudSrc.includes('mix-blend-mode: screen'), 'Sleeve layer must use soft-light (light) and screen (dark) blending');
  assert(html.includes('M 584 304'), 'Tianlou should light smoke glow (谒阙)');
  assert(html.includes('djh-mj-dawn'), 'Dawn glow MUST appear at 天楼(12)');
  assert(!html.includes('djh-mj-lbl is-xuan is-future'), 'All 4 Xuanmen stages MUST light up together at 天楼(12)');
  assert(html.includes('天楼 · 大道通玄'));
  assert(html.includes('天') && html.includes('既') && html.includes('登'));
});

// Case 7: Manual view toggle & node detail popover
ctx.ui.meridianView = 'mortal';
ctx.ui.meridianPick = 8;
const toggleHtml = renderMeridian({
  主角: { 境界: { 境: 10, 阶段: '稳固' }, 经脉: { 状态: '通畅', 受损处: [] }, 武学: {} },
});
assert(toggleHtml.includes('凡躯脉树图'), 'Manual toggle back to mortal tree failed');
assert(toggleHtml.includes('瞻玄门登楼 →'));
assert(!toggleHtml.includes('stroke-dasharray="100 100"'), 'Mortal tree must remain line-free when viewed from realm 10');
assert(toggleHtml.includes('djh-mj-pop') && toggleHtml.includes('百廿八脉凡躯尽头'), 'Node popover detail missing');

// Case 8: 圆满满溢且硬关隘全备 -> 亮起可点击「立意叩关」方印，且已立叩关切换为「已立叩关」；严禁出现 RPG 数字
testCase('六生圆满可立叩关', {
  主角: {
    境界: { 境: 6, 阶段: '圆满' },
    经脉: { 状态: '通畅', 受损处: [] },
    破境: { 下一目标: '七生·初入', 实绩计数: 3, 气脉积淀: 100, 立意叩关: false },
    武学: {
      招式: { 行路剑: { 传承: '馆传', 领悟度: '意' } },
      运劲与玄经: { 太和: { 类别: '运劲', 领悟度: '灵' } },
    },
  },
}, (info, html) => {
  assert.strictEqual(info.canArmBreakthrough, true);
  assert.strictEqual(info.armedBreakthrough, false);
  assert(html.includes('data-mj-breakthrough="1"'), 'Must render clickable 立意叩关 seal button');
  assert(html.includes('>立<') && html.includes('>叩<') && html.includes('>关<'));
  const visibleText = html.replace(/<[^>]+>/g, ' ');
  assert(!/\b\d+\s*\/\s*[234]\s*桩|\b\d+%/.test(visibleText), `Meridian UI must NOT show RPG numeric progress in visible text: ${visibleText}`);
});

testCase('已立叩关状态', {
  主角: {
    境界: { 境: 6, 阶段: '圆满' },
    经脉: { 状态: '通畅', 受损处: [] },
    破境: { 下一目标: '七生·初入', 实绩计数: 3, 气脉积淀: 100, 立意叩关: true },
    武学: {
      招式: { 行路剑: { 传承: '馆传', 领悟度: '意' } },
      运劲与玄经: { 太和: { 类别: '运劲', 领悟度: '灵' } },
    },
  },
}, (info, html) => {
  assert.strictEqual(info.armedBreakthrough, true);
  assert(html.includes('is-action is-armed'), 'Armed seal must render is-armed class');
  assert(html.includes('已立叩关 · 候下轮破境大戏'));
});

// Case 9: 缺硬关隘显示「前往研武 →」按钮 + 稳固未满溢时给出雅致提示
testCase('六生缺锁提示与前往研武', {
  主角: {
    境界: { 境: 6, 阶段: '圆满' },
    经脉: { 状态: '通畅', 受损处: [] },
    破境: { 下一目标: '七生·初入', 实绩计数: 3, 气脉积淀: 100, 立意叩关: false },
    武学: { 招式: { 行路剑: { 传承: '馆传', 领悟度: '灵' } }, 运劲与玄经: {} },
  },
}, (info, html) => {
  assert.strictEqual(info.canArmBreakthrough, false);
  assert(html.includes('data-mj-goto-train="1"') && html.includes('前往研武 →'), 'Missing jump-to-train button');
});

testCase('六生稳固未满提示', {
  主角: {
    境界: { 境: 6, 阶段: '稳固' },
    经脉: { 状态: '通畅', 受损处: [] },
    破境: { 下一目标: '六生·圆满', 实绩计数: 1, 气脉积淀: 33, 立意叩关: false },
    武学: { 招式: { 行路剑: { 传承: '馆传', 领悟度: '灵' } }, 运劲与玄经: {} },
  },
}, (info, html) => {
  assert.strictEqual(info.stakesFull, false);
  assert(html.includes('djh-mj-wayhint') && html.includes('寻常闲谈与静坐难催新枝'), 'Missing graceful wuxia hint');
});

console.log('PASS test_meridian_ui.js (10/10 scenarios + 立意叩关 + read-only guard + asset integrity)');
