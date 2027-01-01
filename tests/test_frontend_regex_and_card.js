'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const { resolveLatestCardPath } = require('./_card_path');
const { cardPath, version: VERSION } = resolveLatestCardPath();
const PRESET_VERSION = '3.1.1';
const PRESET_FILE_VERSION = '3.1.1';
const presetPath = path.join(ROOT, 'build', `绘绘遣流年_v${PRESET_FILE_VERSION}.json`);

const card = JSON.parse(fs.readFileSync(cardPath, 'utf8'));
const preset = JSON.parse(fs.readFileSync(presetPath, 'utf8'));

// 1. Validate V3 Card structure
assert.strictEqual(card.spec, 'chara_card_v3');
assert.strictEqual(card.spec_version, '3.0');
assert.strictEqual(card.data.character_version, VERSION);
assert.strictEqual(card.data.first_mes, '</djqln_welcome>');
assert.ok(Array.isArray(card.data.character_book.entries));
assert.ok(card.data.character_book.entries.length >= 780, `Unexpected worldbook entry count: ${card.data.character_book.entries.length}`);
const hasEntry = (alts) => alts.some(c => card.data.character_book.entries.some(e => e.comment === c));
for (const expectedGroup of [
  ['人物详情_崔佩玖', '骨相_崔佩玖'], ['人物性情_崔佩玖', '心相_崔佩玖'],
  ['人物详情_崔廷砚', '骨相_崔廷砚'], ['势力详情_雍州崔氏'], ['运劲详考_寒圭'],
  ['世情秘闻_山精鬼魅考'],
  ['人物详情_涂山小雀', '骨相_涂山小雀'], ['人物性情_涂山小雀', '心相_涂山小雀'],
  ['人物详情_冯卿卿', '骨相_冯卿卿'], ['人物性情_冯卿卿', '心相_冯卿卿'],
  ['人物详情_蘅芜', '骨相_蘅芜'], ['人物性情_蘅芜', '心相_蘅芜'],
  ['剧情线_青灯醉狐录'], ['剧情线_画中绛衣魅'], ['剧情线_楚泽山鬼谣'], ['剧情线_悬棺古僵录'],
]) {
  assert.ok(hasEntry(expectedGroup), `Missing expected entry: ${expectedGroup.join(' / ')}`);
}
assert.strictEqual(card.data.character_book.entries.some(e => e.comment === '世情秘闻_阴灵鬼煞考'), false, 'Old 世情秘闻_阴灵鬼煞考 must be replaced by 世情秘闻_山精鬼魅考');
const fallbackCot = card.data.character_book.entries.find(e => e.comment === '规则_后台思维链与自检准则');
assert.ok(fallbackCot && fallbackCot.constant === true && fallbackCot.enabled === false, 'Card fallback CoT must default to disabled (Daliang pattern)');
for (const bName of ['螭吻', '驺吾', '驳', '旋龟', '夫诸', '天狗', '钦原', '毕方', '狰', '乘黄']) {
  const be = card.data.character_book.entries.find(e => e.comment === `异兽详考_${bName}`);
  assert.ok(be && be.constant === false && Array.isArray(be.keys) && be.keys.length >= 3, `Missing or malformed beast entry 异兽详考_${bName}`);
  assert.ok(be.keys.every(k => String(k).length >= 2), `Beast entry 异兽详考_${bName} must not contain noisy 1-char keys`);
}
const rulesDisp = card.data.character_book.entries.find(e => e.comment === '叶调度_规则路由');
assert.ok(rulesDisp && rulesDisp.content.includes('异兽详考_驺吾') && rulesDisp.content.includes('异兽详考_驳') && rulesDisp.content.includes('坐骑与伴兽'), 'Rules dispatcher must wire dual-channel Shan-Hai beast wakeup');
const fmtRule = card.data.character_book.entries.find(e => e.comment === '前端规范_正文输出格式');
assert.ok(fmtRule, 'Missing 前端规范_正文输出格式');
assert.strictEqual(fmtRule.constant, true, '前端规范_正文输出格式 must be constant (blue light)');
assert.ok(fmtRule.content.includes('{角色名}「对白内容」'), '前端规范_正文输出格式 must define explicit dialogue syntax');
const xjRule = card.data.character_book.entries.find(e => e.comment === '规则_玄经运劲推演与自创');
assert.ok(xjRule, 'Missing 规则_玄经运劲推演与自创');
assert.strictEqual(xjRule.constant, false, '规则_玄经运劲推演与自创 must be on-demand, not constant');
assert.ok(Array.isArray(xjRule.keys) && xjRule.keys.includes('自创玄经') && !xjRule.keys.includes('玄经'), '规则_玄经运劲推演与自创 must use precision keywords without bare 玄经');
assert.ok(card.data.character_book.entries.some(e => e.comment === '流年鉴_虬榜'), 'Missing 流年鉴_虬榜');
assert.ok(card.data.character_book.entries.some(e => e.comment === '流年鉴_鸷榜'), 'Missing 流年鉴_鸷榜');
assert.ok(card.data.character_book.entries.some(e => e.comment === '流年鉴_龑榜'), 'Missing 流年鉴_龑榜');
assert.ok(card.data.character_book.entries.some(e => e.comment === '世界观_大景百年编年史'), 'Missing 世界观_大景百年编年史');
assert.ok(card.data.character_book.entries.some(e => e.comment === '秘境_襄州潜龙古洞'), 'Missing 秘境_襄州潜龙古洞');
const INCLUDE_POLYPHONY = process.env.DJQLN_INCLUDE_POLYPHONY !== '0';
assert.ok(card.data.character_book.entries.some(e => e.comment === (INCLUDE_POLYPHONY ? '叶调度_骨相与心相' : '叶调度_人物与性情')), `Missing ${INCLUDE_POLYPHONY ? '叶调度_骨相与心相' : '叶调度_人物与性情'}`);
assert.strictEqual(card.data.character_book.entries.some(e => /MBTI/i.test(e.comment || '')), false, 'Obsolete MBTI worldbook entry remains');
assert.strictEqual(card.data.character_book.entries.some(e => (e.keys || []).some(k => String(k).startsWith('__leaf__'))), false, 'Obsolete __leaf__ key remains in worldbook!');
const dispatchers = card.data.character_book.entries.filter(e => String(e.comment || '').startsWith('叶调度_'));
assert.strictEqual(dispatchers.length, 5, 'Expected 5 叶调度 entries');
for (const d of dispatchers) {
  assert.ok(d.content.startsWith('@@generate_before'), `${d.comment} must use @@generate_before`);
  assert.ok(d.content.includes('activewi('), `${d.comment} must call activewi()`);
  assert.strictEqual(d.enabled, false, `${d.comment} must be disabled so only @@generate_before runs`);
}
const personas = card.data.character_book.entries.filter(e => String(e.comment || '').startsWith('心相_') || String(e.comment || '').startsWith('人物性情_'));
const countSourcePersonas = () => {
  const names = new Set();
  const walk = (dir, prefix) => {
    if (!fs.existsSync(dir)) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p, prefix);
      else if (ent.name.startsWith(prefix) && ent.name.endsWith('.txt')) {
        names.add(ent.name.slice(prefix.length, -4));
      }
    }
  };
  walk(path.join(ROOT, 'Source', 'Character'), '人物性情_');
  if (INCLUDE_POLYPHONY) walk(path.join(ROOT, 'Source', 'Polyphony'), '心相_');
  return names.size;
};
const expectedPersonas = countSourcePersonas();
assert.strictEqual(personas.length, expectedPersonas, `Expected ${expectedPersonas} 心相/人物性情 entries`);
for (const p of personas) {
  assert.strictEqual((p.keys || []).length, 0, `${p.comment} must have empty native keys (dispatcher-only)`);
}
if (INCLUDE_POLYPHONY) {
  for (const upgraded of ['冰清颐', '岑清昼', '萧清雪', '戚明玉']) {
    assert.ok(card.data.character_book.entries.some(e => e.comment === `骨相_${upgraded}`), `Missing upgraded 骨相_${upgraded}`);
    assert.ok(card.data.character_book.entries.some(e => e.comment === `心相_${upgraded}`), `Missing upgraded 心相_${upgraded}`);
  }
} else {
  assert.strictEqual(card.data.character_book.entries.some(e => /^骨相_|^心相_/.test(e.comment || '')), false, 'Polyphony entries must not be bundled unless DJQLN_INCLUDE_POLYPHONY=1');
}
assert.strictEqual(card.data.extensions.tavern_helper.scripts.length, 10);
assert.strictEqual(card.data.extensions.regex_scripts.length, 26);

// 2. Validate ZERO unreplaced __ART_ or __DATA_ placeholders anywhere in the card
const rawCardStr = fs.readFileSync(cardPath, 'utf8');
assert.strictEqual(rawCardStr.includes('__ART_'), false, 'Found unreplaced __ART_ placeholder in card!');
assert.strictEqual(rawCardStr.includes('__DATA_FACTIONS_JSON__'), false, 'Found unreplaced __DATA_FACTIONS_JSON__ in card!');
assert.strictEqual(rawCardStr.includes('__DATA_TRUTH_JSON__'), false, 'Found unreplaced __DATA_TRUTH_JSON__ in card!');
assert.strictEqual(rawCardStr.includes('__DATA_RUMOR_POOL_JSON__'), false, 'Found unreplaced __DATA_RUMOR_POOL_JSON__ in card!');

// 3. Parse and test all 11 regex scripts against real sample outputs
function parseJsRegex(str) {
  const m = str.match(/^\/([\s\S]+)\/([gimsuy]*)$/);
  assert.ok(m, `Invalid regex literal: ${str}`);
  return new RegExp(m[1], m[2]);
}

const regexMap = {};
for (const r of card.data.extensions.regex_scripts) {
  regexMap[r.scriptName] = { ...r, re: parseJsRegex(r.findRegex) };
  if (r.replaceString) {
    assert.strictEqual(
      r.replaceString.includes('<%') || r.replaceString.includes('%>'), false,
      `Regex "${r.scriptName}" must NOT contain raw EJS delimiters (<% / %>) or ST-Prompt-Template display renderer throws SyntaxError!`
    );
  }
  if (r.replaceString && r.replaceString.includes('```html')) {
    const fenceCount = (r.replaceString.match(/```/g) || []).length;
    assert.strictEqual(
      fenceCount, 2,
      `Regex "${r.scriptName}" wraps an html fence but has ${fenceCount} triple-backtick occurrences (must be strictly 2 so SillyTavern Markdown never truncates <script>!)`
    );
    assert.strictEqual(
      r.replaceString.includes('{{'), false,
      `Regex "${r.scriptName}" contains raw {{ which triggers ST 1.19 MacroEngine inside HTML!`
    );
    // Guard against SillyTavern/TavernHelper HTML-entity decoding inside <script> (e.g., '&#39;' -> ''')
    const entityPat = /&(?:#\d+|#x[0-9a-fA-F]+|quot|apos|lt|gt|amp);/;
    for (const sm of r.replaceString.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)) {
      const code = sm[1];
      const hit = code.match(entityPat);
      assert.strictEqual(
        hit, null,
        `Regex "${r.scriptName}" contains raw HTML entity ${hit && hit[0]} inside <script>, which TavernHelper decodes and breaks JS syntax!`
      );
      new Function(code);
    }
  }
}

const samples = [

  ['[欢迎]刀剑遣流年 · 卷首', '</djqln_welcome>', 'djWelcomeRoot'],
  ['刀剑遣流年·入世卷（显示）', '<start>\n开始\n</start>', 'ccRoot'],
  ['[封卷]刀剑遣流年 · 已封卷（显示）', '<djqln_sealed>戚南烛｜襄州·真武山｜真武｜四生｜已写入角色卡世界书「刀剑遣流年_世界书」· 主角入世档案·戚南烛</djqln_sealed>', 'dj-sl-card'],
  ['[美化]大景时空页眉', '<scene_card>\n元狩二年四月初三 · 申时六刻｜谷雨｜昼｜细雨｜江南·姑苏｜素月看诊趣·第二幕\n</scene_card>', 'dj-sc-card'],
  ['[美化]刀剑遣流年正文宣纸卷', '<content>\n<p>细雨落姑苏。</p>\n</content>', 'dj-story-frame'],
  ['[美化]武道悟机契机', '<悟机契机>偶有所得：演武坪晨练得掌教点拨剑理关窍。</悟机契机>', 'dj-wuji-card'],
  ['[美化]先天命格显验笺', '<命格>天生剑骨｜指节扣柄寒铁轻鸣，抢先半息破开敌手滞隙。</命格>', 'dj-mg-card'],
  ['[美化]绝学出手锋芒笺', '<招式>戚梦洲｜玄经·招式｜《紫微垣》·静渊秋水剑｜素鞘未出而秋水气机先压檐角</招式>', 'dj-ac-card'],
  ['[美化]岁时节庆盛景卷轴', '<festival_scene>\n[节庆名|东海祭海神节]\n[时地|元狩二年二月十九 · 东越宁海大埠]\n[盛景白描|千帆降帆齐鸣海螺，红绸平安符系满桅杆。]\n[风物注记|祭海忌言翻沉漏破。]\n</festival_scene>', 'dj-xc-festival'],
  ['[美化]榜文与门派令谕帖', '<notice_board>\n[匾题|开山立派 · 听雪剑庐]\n[落款|元狩二年六月 · 江南姑苏]\n[正文|立匾开山，重信守诺、护弱不欺。]\n[注记|规模：草创]\n</notice_board>', 'dj-xc-notice'],
  ['[美化]门派事务令喻帖', '<sect_affair_panel>\n[事务类别|晋升]\n[门派名号|真武]\n[事务标题|晋升内门入室弟子令]\n[事务正文|护药除匪有功，剑架沉稳无滞。]\n[决议结果|即日升入内门，月俸八两。]\n[门中议论|宋玄度：「师弟这一步走得扎实。」]\n[落款日期|元狩二年四月初九 · 真武山]\n</sect_affair_panel>', 'dj-xc-sect_affair'],
  ['[美化]江湖营生雅艺牌', '<livelihood_card>\n[行当|海客 · 熟手]\n[施展|踏浪抢红旗]\n[成色|三步踏过湿滑锚链摘下红旗。]\n[收获|赏银 30 两]\n</livelihood_card>', 'dj-xc-livelihood'],
  ['[美化]结义与情定红笺', '<bond_scroll>\n[契名|金兰结义]\n[人物|戚南烛 × 宋玄度]\n[契语|紫霄松风为证，患难相扶。]\n[信物与印记|松纹玉佩 ｜ 生死之交]\n</bond_scroll>', 'dj-xc-bond'],
  ['[美化]破境水墨卷', '<breakthrough_panel>\n[破境跨度|二生 → 三生]\n[破关经过|静坐一夜破四脉]\n[天地余韵|檐露无声]\n[破境获益|真气大增]\n</breakthrough_panel>', 'dj-xc-breakthrough'],
  ['[美化]招式领悟破招笺', '<proficiency_panel>\n[招式|绕指柔剑（山传·剑）]\n[领悟跨度|拙 → 灵]\n[破招契机|雨夜拆招复盘]\n[旁观评语|步入正途]\n[招式蜕变|衔接无滞]\n</proficiency_panel>', 'dj-xc-proficiency'],
  ['[美化]交锋演武笺', '<combat_panel>\n[战场|伏牛山]\n[己方|沈清舟｜三生]\n[敌方|赵铁手｜四生]\n[境差态势|敌高一境]\n[关键一招|反撩腕脉]\n[战果消耗|气血-14]\n</combat_panel>', 'dj-xc-combat'],
  ['[美化]大景邸报与江湖录', '<jianghu_gazette>\n[刊名|江湖录]\n[刊期|元狩二年四月初四]\n[头版|春闱武举]\n[纪事|钱塘演武]\n[名家短评|春水涨得急]\n[江湖风声|宁海异火]\n</jianghu_gazette>', 'dj-xc-gazette'],
  ['[美化]江湖听风笺', '<rumor_slip>\n[类目|芳闻]\n[地点|江南·姑苏]\n[风声|听闻素月医庐白发女大夫傍晚常去河埠收药。]\n</rumor_slip>', 'dj-xc-rumor'],
  ['[美化]岁录校验·流式中', '<UpdateVariable>\n<Analysis>正在写入', 'dj-vu-bar'],
  ['[美化]岁录校验·已落账', '<UpdateVariable>\n<Analysis>\n银两 -120文\n</Analysis>\n<JSONPatch>\n[{"op":"replace","path":"/主角/银两","value":4880}]\n</JSONPatch>\n</UpdateVariable>', 'dj-vu-done'],
];

for (const [name, input, expectedNeedle] of samples) {
  const entry = regexMap[name];
  assert.ok(entry, `Missing regex: ${name}`);
  const out = input.replace(entry.re, entry.replaceString);
  assert.notStrictEqual(out, input, `Regex did not match sample: ${name}`);
  assert.ok(out.includes(expectedNeedle), `Regex output missing ${expectedNeedle} for ${name}`);
}

// 4. Syntax-check compiled inline JS inside regex_scripts (welcome + creator) and HUD + Combat TH scripts
function checkRegexHtmlScript(scriptName) {
  const r = regexMap[scriptName];
  assert.ok(r, `Missing regex ${scriptName}`);
  const m = r.replaceString.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(m, `No <script> block in ${scriptName}`);
  new vm.Script(m[1], { filename: scriptName });
}
checkRegexHtmlScript('[欢迎]刀剑遣流年 · 卷首');
checkRegexHtmlScript('刀剑遣流年·入世卷（显示）');

// 4b. Sequential real-SillyTavern markdownOnly regex pipeline check (prevents any later regex from cannibalizing welcome/creator HTML iframe fences!)
function runSequentialDisplayPipeline(rawInput) {
  let out = rawInput;
  for (const r of card.data.extensions.regex_scripts) {
    if (!r.markdownOnly || r.disabled) continue;
    out = out.replace(parseJsRegex(r.findRegex), r.replaceString);
  }
  return out;
}
for (const [label, sample] of [['welcome', '</djqln_welcome>'], ['creator', '<start>\n开始\n</start>']]) {
  const piped = runSequentialDisplayPipeline(sample);
  assert.ok(piped.startsWith('```html\n'), `${label} lost opening \`\`\`html fence after full display regex pipeline!`);
  assert.ok(piped.trimEnd().endsWith('\n```'), `${label} lost closing \`\`\` fence after full display regex pipeline!`);
  assert.ok(piped.includes('</html>'), `${label} lost </html> after full display regex pipeline!`);
  const sm = piped.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(sm, `${label} lost <script> block after full display regex pipeline!`);
  new vm.Script(sm[1], { filename: `${label}-piped` });
}
// 4c. Live-playtest regression: unclosed `<悟机契机>` mention in <erii_draft> + nested <悟机契机> inside <content> MUST NOT swallow or prematurely close .dj-story-frame!
{
  const realConflictSample = [
    '<erii_draft>',
    '- 招式领悟度与悟机：文末输出 `<悟机契机>` 交后台引擎结算。',
    '</erii_draft>',
    '<scene_card>',
    '元狩二年三月初一 · 未时｜清明｜昼｜春晴微风｜汴京·开封皇城·慈宁宫西廊独立耳房｜慈宁丹案·第一幕',
    '</scene_card>',
    '<content>',
    '上半段正文内容。',
    '',
    '<悟机契机>水到渠成：百余遍苦练后步法与两脉行气严丝合缝。</悟机契机>',
    '',
    '下半段正文内容，常嬷嬷端来绿豆百合汤。',
    '</content>',
  ].join('\n');
  const out = runSequentialDisplayPipeline(realConflictSample);
  assert.ok(out.includes('文末输出 `<悟机契机>` 交后台引擎结算。'), 'Unclosed <悟机契机> mention inside <erii_draft> must NOT be swallowed!');
  const storyStart = out.indexOf('<div class="dj-story-frame">');
  const storyFoot = out.indexOf('大景纪事 · 卷页既录');
  const p1 = out.indexOf('上半段正文内容。');
  const p2 = out.indexOf('下半段正文内容，常嬷嬷端来绿豆百合汤。');
  const wujiIdx = out.indexOf('dj-wuji-card');
  assert.ok(storyStart >= 0 && storyFoot > storyStart, 'Story frame start/foot missing');
  assert.ok(p1 > storyStart && p1 < storyFoot, 'First half of prose escaped story frame!');
  assert.ok(p2 > storyStart && p2 < storyFoot, 'Second half of prose escaped story frame!');
  assert.ok(wujiIdx > storyStart && wujiIdx < storyFoot, 'Nested wuji card must render cleanly inside story frame');
  assert.ok(out.includes('水到渠成') && !out.includes('<悟机契机>水到渠成'), 'Nested wuji card must parse cleanly without raw <悟机契机> leaking');
  const cardsWuji = regexMap['[美化]武道悟机契机'].replaceString;
  const wujiOpen = cardsWuji.match(/<div\b/g).length;
  const wujiClose = cardsWuji.match(/<\/div>/g).length;
  assert.strictEqual(wujiOpen, wujiClose, 'wuji card HTML divs must be strictly balanced');
  assert.strictEqual(cardsWuji.trim().includes('\n'), false, 'wuji card inner HTML must be single-line to avoid CommonMark block interruption');
}
// 4d. All 11 inline story cards MUST run before [美化]刀剑遣流年正文宣纸卷 and render cleanly when nested inside <content>
{
  const names = card.data.extensions.regex_scripts.map(r => r.scriptName);
  const storyIdx = names.indexOf('[美化]刀剑遣流年正文宣纸卷');
  assert.ok(storyIdx >= 0, 'Missing story scroll regex');
  const inlineCardNames = [
    '[美化]破境水墨卷', '[美化]招式领悟破招笺', '[美化]交锋演武笺',
    '[美化]大景邸报与江湖录', '[美化]江湖听风笺', '[美化]武道悟机契机',
    '[美化]岁时节庆盛景卷轴', '[美化]榜文与门派令谕帖', '[美化]门派事务令喻帖',
    '[美化]江湖营生雅艺牌', '[美化]结义与情定红笺',
  ];
  for (const cname of inlineCardNames) {
    const idx = names.indexOf(cname);
    assert.ok(idx >= 0 && idx < storyIdx, `${cname} must run BEFORE [美化]刀剑遣流年正文宣纸卷 so it renders inline inside <content>!`);
    const rep = regexMap[cname].replaceString;
    assert.ok(rep.startsWith('\n\n') && rep.endsWith('\n\n'), `${cname} must wrap blank lines for CommonMark HTML block isolation`);
    assert.strictEqual(rep.trim().includes('\n'), false, `${cname} inner HTML must stay single-line`);
  }
  const nestedStorySample = [
    '<content>',
    '剑影交错间，二人瞬息已拆了十余招。',
    '<combat_panel>',
    '[战场|伏牛山古道]',
    '[己方|沈清舟｜三生·稳固｜青钢剑]',
    '[敌方|赵铁手｜四生·初入｜虎爪]',
    '[境差态势|敌高一境，雨滑受限]',
    '[关键一招|贴臂反撩逼退三尺]',
    '[战果消耗|己方气血-14，敌方右腕见红]',
    '</combat_panel>',
    '收剑入鞘时，檐雨初歇，江湖新传的邸报正搁在案头。',
    '<sect_affair_panel>',
    '[事务类别|晋升]',
    '[门派名号|真武]',
    '[事务标题|晋升内门令]',
    '[事务正文|护药有功。]',
    '[决议结果|升入内门，月俸八两。]',
    '[门中议论|宋玄度赞其稳重。]',
    '[落款日期|元狩二年四月]',
    '</sect_affair_panel>',
    '尾段余韵收束。',
    '</content>',
  ].join('\n');
  const nestedOut = runSequentialDisplayPipeline(nestedStorySample);
  const fStart = nestedOut.indexOf('<div class="dj-story-frame">');
  const fEnd = nestedOut.indexOf('大景纪事 · 卷页既录');
  const cbPos = nestedOut.indexOf('dj-xc-combat');
  const saPos = nestedOut.indexOf('dj-xc-sect_affair');
  const tailPos = nestedOut.indexOf('尾段余韵收束。');
  assert.ok(fStart >= 0 && fEnd > fStart, 'Nested story frame broken');
  assert.ok(cbPos > fStart && cbPos < fEnd, 'Inline <combat_panel> must render inside .dj-story-frame');
  assert.ok(saPos > fStart && saPos < fEnd, 'Inline <sect_affair_panel> must render inside .dj-story-frame');
  assert.ok(tailPos > saPos && tailPos < fEnd, 'Trailing prose after inline cards must stay inside .dj-story-frame');
  assert.strictEqual(nestedOut.includes('<combat_panel>') || nestedOut.includes('<sect_affair_panel>'), false, 'No raw card tags may remain');
  // Blank lines inside <combat_panel> must still produce clean Type-1 <pre> placeholder
  const blankLineSample = '<content>\n前文。\n<combat_panel>\n[交锋双方|甲 × 乙]\n\n[伤亡与耗气|甲胜]\n</combat_panel>\n后文。\n</content>';
  const blankOut = runSequentialDisplayPipeline(blankLineSample);
  assert.ok(blankOut.includes('<pre class="dj-xc-raw dj-xc-combat">') && !blankOut.includes('<combat_panel>'), 'Blank lines inside <combat_panel> must still match outer-tag regex');
}
assert.strictEqual(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('交给 AI'), false, 'Creator must use 天道推演 instead of 交给 AI');
assert.ok(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('天道推演'), 'Creator missing 天道推演');
assert.ok(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('天街柳色常入梦'), 'Creator missing province poems');
for (const title of [
  '慈宁青阶 · 河洛微枝', '绝尘孤锋 · 朔风剑童', '云海松锋 · 真武内门',
  '断魄夜账 · 冷巷孤影', '钱塘跃鲤 · 商门求庠', '平江听雪 · 烟水青衫',
  '楚风寒锋 · 荆楚武生', '沧海潮声 · 宁海新帆', '剑门烟雨 · 青城客剑',
  '苍山茶铃 · 古驿马帮', '关陇风雪 · 铁马新镖', '大漠孤烟 · 昭武斥候'
]) {
  assert.ok(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes(title), `Creator missing official preset: ${title}`);
}
assert.ok(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('sceneOnly: true'), 'Creator missing sceneOnly event-start support');
assert.ok(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('realmStageBar') && regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('REALM_STAGES'), 'Creator must provide 初入/稳固/圆满 substage selector for realms 1..5');
assert.ok(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('二生·初入') && regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('五生·稳固'), 'Official presets must include explicit low-realm substages');
assert.strictEqual(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('沈清舟'), false, 'Creator must not prefill default name 沈清舟');
assert.ok(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('开场白人称'), 'Creator missing POV selector');
assert.strictEqual(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('sceneChips'), false, 'Creator must not keep canned sceneChips');
assert.ok(regexMap['[美化]刀剑遣流年正文宣纸卷'].replaceString.includes('white-space:pre-line'), 'Story scroll must preserve line breaks via white-space:pre-line fallback');
assert.strictEqual(regexMap['[美化]刀剑遣流年正文宣纸卷'].replaceString.includes('.dj-story-body:has(p)'), false, 'Nested card paragraphs must not collapse whitespace across the whole story body');
assert.ok(regexMap['[美化]刀剑遣流年正文宣纸卷'].replaceString.includes('<div class="dj-story-body">\n\n$1\n\n</div>'), 'Story scroll must wrap $1 with CommonMark blank lines for paragraph rendering');
assert.strictEqual(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('极西北'), false, 'Creator must not contain 极西北 cliché');
assert.strictEqual(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('昭武镇东军'), false, 'Creator must use 昭武镇西军 instead of 昭武镇东军');
for (const m of regexMap['刀剑遣流年·入世卷（显示）'].replaceString.matchAll(/sceneTpl:\s*'([^']+)'/g)) {
  assert.strictEqual(m[1].trim().endsWith('？') || m[1].trim().endsWith('？”'), false, `Opening must not end with rhetorical question: ${m[1].slice(-40)}`);
}
assert.ok(regexMap['[美化]刀剑遣流年正文宣纸卷'].replaceString.includes('dj-gear-trigger'), 'Story scroll must include DOMPurify-safe reading settings trigger');
assert.strictEqual(regexMap['[美化]刀剑遣流年正文宣纸卷'].replaceString.includes('data-dj-font='), false, 'Story scroll must not depend on data-dj-* attributes stripped by DOMPurify');
assert.ok(regexMap['[美化]武道悟机契机'] && regexMap['[美化]武道悟机契机'].replaceString.includes('悟机契机'), 'Missing <悟机契机> beautification regex');
assert.ok(regexMap['[封卷]刀剑遣流年 · 已封卷（显示）'] && regexMap['[封卷]刀剑遣流年 · 已封卷（显示）'].replaceString.includes('名姓既入岁录，自此山河万里，刀剑相逢。'), 'Missing permanent sealed scroll display regex');
assert.ok(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('getCharWorldbookNames'), 'Creator must persist protagonist dossier to Character Worldbook');
assert.strictEqual(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('getOrCreateChatWorldbook'), false, 'Creator must NEVER touch Chat Worldbook (preserve slot for memory DB plugins)');
assert.ok(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('replaceFloorZeroWithSealed'), 'Creator must permanently rewrite floor 0 to sealed scroll tag');
assert.ok(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('<主角入世档案>'), 'Creator must emit <主角入世档案> XML dossier');
assert.ok(regexMap['刀剑遣流年·入世卷（显示）'].replaceString.includes('名姓既入岁录，自此山河万里，刀剑相逢。'), 'Creator missing Plan-A sealed scroll motto');
for (const cname of ['[封卷]刀剑遣流年 · 已封卷（显示）', '[美化]大景时空页眉', '[美化]刀剑遣流年正文宣纸卷', '[美化]武道悟机契机', '[美化]先天命格显验笺', '[美化]绝学出手锋芒笺', '[美化]岁录校验·流式中', '[美化]岁录校验·已落账']) {
  assert.ok(regexMap[cname].replaceString.includes('--dj-'), `${cname} must consume unified --dj-* theme CSS variables`);
}
// Verify tolerant inline card CSS & runtime parser/renderer extracted directly from built HUD script
{
  const hudScript = card.data.extensions.tavern_helper.scripts.find(s => s.name.includes('流年匣'));
  assert.ok(hudScript, 'Missing 流年匣 HUD script');
  const hs = hudScript.content;
  assert.strictEqual(hs.includes('__DJ_INLINE_CARD_STYLES__'), false, 'HUD must have __DJ_INLINE_CARD_STYLES__ injected');
  const cssM = hs.match(/const INLINE_CARD_CSS = ("(?:\\.|[^"\\])*");/);
  assert.ok(cssM, 'Missing injected INLINE_CARD_CSS string in HUD');
  const injectedCss = JSON.parse(cssM[1]);
  assert.ok(injectedCss.includes('--dj-'), 'INLINE_CARD_CSS must consume unified --dj-* theme CSS variables');
  assert.strictEqual(/__ART_[A-Z0-9_]+__/.test(injectedCss), false, 'INLINE_CARD_CSS must not leak unresolved __ART_*__ tokens');
  for (const sel of ['.dj-bt-card', '.dj-pf-card', '.dj-cb-card', '.dj-gz-wrap', '.dj-rm-wrap', '.dj-fs-wrap', '.dj-nb-wrap', '.dj-sa-wrap', '.dj-lv-wrap', '.dj-bd-wrap']) {
    assert.ok(injectedCss.includes(sel), `INLINE_CARD_CSS missing selector ${sel}`);
  }
  assert.strictEqual(hs.split('.dj-bt-card{').length - 1, 1, 'INLINE_CARD_CSS must not be duplicated by token replacement (self-comparison regression)');

  // Runtime regression: extract real compiled INLINE_CARD_CSS + ensureInlineCardStyles() and verify full injection & in-place refresh
  {
    const stStart = hs.indexOf('  const INLINE_CARD_CSS = ');
    const stEnd = hs.indexOf('\n  function parseInlineCardFields(raw) {', stStart);
    assert.ok(stStart >= 0 && stEnd > stStart, 'Could not extract ensureInlineCardStyles from built HUD');
    const styleFnSrc = hs.slice(stStart, stEnd);
    const makeMockDoc = (presetEl) => {
      const els = new Map();
      if (presetEl) els.set(presetEl.id, presetEl);
      return {
        head: {
          appendChild(node) { if (node.id) els.set(node.id, node); return node; },
        },
        getElementById(id) { return els.get(id) || null; },
        createElement() { return { id: '', textContent: '' }; },
        _els: els,
      };
    };
    const docFresh = makeMockDoc(null);
    const runEnsureFresh = new Function('hostDoc', 'BLADE_COMBAT_IMG', `${styleFnSrc}\nensureInlineCardStyles();`);
    runEnsureFresh(docFresh, 'art://combat');
    const stNode = docFresh.getElementById('djqln-inline-cards-style');
    assert.ok(stNode, 'ensureInlineCardStyles must inject #djqln-inline-cards-style');
    assert.ok(stNode.textContent.includes('.dj-xc-raw'), 'Injected style must include .dj-xc-raw');
    for (const sel of ['.dj-bt-card', '.dj-pf-card', '.dj-cb-card', '.dj-gz-wrap', '.dj-rm-wrap', '.dj-fs-wrap', '.dj-nb-wrap', '.dj-sa-wrap', '.dj-lv-wrap', '.dj-bd-wrap']) {
      assert.ok(stNode.textContent.includes(sel), `Injected style missing ${sel} (dropped beautification regression)`);
    }
    const staleEl = { id: 'djqln-inline-cards-style', textContent: '.dj-xc-raw{display:none}' };
    const docStale = makeMockDoc(staleEl);
    runEnsureFresh(docStale, 'art://combat');
    assert.ok(staleEl.textContent.includes('.dj-cb-card') && staleEl.textContent.includes('.dj-gz-wrap'), 'ensureInlineCardStyles must refresh stale style tag in place');
  }

  const pStart = hs.indexOf('  function parseInlineCardFields(raw) {');
  const rEnd = hs.indexOf('\n  function renderInlineCards() {', pStart);
  assert.ok(pStart >= 0 && rEnd > pStart, 'Could not extract inline card parser/renderer from built HUD');
  const cardFnSrc = hs.slice(pStart, rEnd);
  const escFn = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const artStub = {
    combat: 'art://combat', breakthrough: 'art://bt', proficiency: 'art://prof',
    gazette: 'art://gz', rumor: 'art://rm', festival: 'art://fs',
    notice: 'art://nb', sect_affair: 'art://sa', livelihood: 'art://lv', bond: 'art://bd',
  };
  const runCard = new Function('esc', 'XC_ART', 'XC_CB_SLASH_SVG', 'XC_CB_MED_SVG', `${cardFnSrc}\nreturn { parseInlineCardFields, renderInlineCardHtml };`)(
    escFn, artStub, '<svg class="slash"></svg>', '<svg class="med"></svg>'
  );

  // 1) All 10 standard cards render expected root class & fields
  const stdCases = [
    ['combat', '[战场|伏牛山]\n[己方|沈清舟｜三生｜青钢剑]\n[敌方|赵铁手｜四生｜虎爪]\n[境差态势|敌高一境]\n[关键一招|反撩腕脉]\n[战果消耗|气血-14]', ['dj-cb-card', 'dj-cb-name', '沈清舟', '赵铁手', '气血-14']],
    ['breakthrough', '[破境跨度|二生 → 三生]\n[破关经过|静坐破脉]\n[天地余韵|檐露无声]\n[破境获益|真气大增]', ['dj-bt-card', '二生 → 三生', '真气大增']],
    ['proficiency', '[招式|绕指柔剑]\n[领悟跨度|拙 → 灵]\n[破招契机|雨夜复盘]\n[旁观评语|步入正途]\n[招式蜕变|衔接无滞]', ['dj-pf-card', '绕指柔剑', '拙 → 灵', '衔接无滞']],
    ['gazette', '[刊名|江湖录]\n[刊期|元狩二年]\n[头版|春闱武举]\n[纪事|钱塘演武]\n[名家短评|春水急]\n[江湖风声|宁海异火]', ['dj-gz-wrap', '江湖录', '宁海异火']],
    ['rumor', '[类目|芳闻]\n[地点|姑苏]\n[风声|医庐灯暖]', ['dj-rm-wrap', '芳闻', '医庐灯暖']],
    ['festival', '[节庆名|祭海节]\n[时地|宁海大埠]\n[盛景白描|千帆齐鸣]\n[风物注记|忌翻沉]', ['dj-fs-wrap', '祭海节', '忌翻沉']],
    ['notice', '[匾题|听雪剑庐]\n[落款|元狩二年]\n[正文|重信守诺]\n[注记|草创]', ['dj-nb-wrap', '听雪剑庐', '重信守诺']],
    ['sect_affair', '[事务类别|晋升]\n[门派名号|真武]\n[事务标题|内门令]\n[事务正文|有功]\n[决议结果|升内门]\n[门中议论|扎实]\n[落款日期|四月]', ['dj-sa-wrap', '门派晋升', '升内门']],
    ['livelihood', '[行当|海客]\n[施展|踏浪]\n[成色|稳妥]\n[收获|30两]', ['dj-lv-wrap', '海客', '30两']],
    ['bond', '[契名|金兰]\n[人物|甲 × 乙]\n[契语|患难相扶]\n[信物与印记|玉佩]', ['dj-bd-wrap', '金兰', '玉佩']],
  ];
  for (const [kind, raw, needles] of stdCases) {
    const html = runCard.renderInlineCardHtml(kind, raw);
    for (const nd of needles) assert.ok(html.includes(nd), `Card ${kind} missing ${nd}`);
  }

  // 2) Live-playtest regression: exact user 5-field <combat_panel>
  const userCombatRaw = [
    '[交锋双方|空木燕、空木汐、冰清颐 × 裴枯]',
    '[交手回合|第 1 合 · 突袭速决]',
    '[阵型态势|狭室近身突袭（烟囱豁口切入 · 三人合围断毒封路）]',
    '[拆招经过|空木燕于墙外先以风后奇门定盘锁位，趁严福出窑瞬息破席切入，借八门搬运凌空夺下迷香皮囊，贴身以太极云手捋化掀锅之势并按断右腕发力；空木汐同时递出疏影剑诀封死老贼左手暗器，冰清颐以惊鸿掠水绕后落针封住哑门肩井，一合之内令敌束手就擒]',
    '[伤亡与耗气|裴枯腕脉受挫兼遭太乙金针封穴制伏（重创无力再战）；空木燕耗真气 18 点（余 78），空木汐耗真气 8 点（余 90），冰清颐耗真气 10 点（余 87）]',
  ].join('\n');
  const userCombatHtml = runCard.renderInlineCardHtml('combat', userCombatRaw);
  for (const nd of ['dj-cb-card', '空木燕、空木汐、冰清颐', '裴枯', '第 1 合 · 突袭速决', '阵型态势', '拆招经过', '伤亡与耗气', '太乙金针封穴制伏']) {
    assert.ok(userCombatHtml.includes(nd), `User 5-field combat regression missing: ${nd}`);
  }

  // 3) Reordered, missing fields, fullwidth brackets, extra invented fields, blank lines
  const wildRaw = '［战后余韵｜雨止风清］\n\n［敌方｜黑衣人｜四生］\n\n［战场｜渡口］';
  const wildHtml = runCard.renderInlineCardHtml('combat', wildRaw);
  for (const nd of ['dj-cb-card', '黑衣人', '渡口', '战后余韵', '雨止风清']) {
    assert.ok(wildHtml.includes(nd), `Wild fullwidth/reordered combat missing: ${nd}`);
  }

  // 4) Bracketless key:value & pure free-text fallback
  const noBracketHtml = runCard.renderInlineCardHtml('rumor', '类目：恶闻\n风声：北城昨夜失窃。');
  assert.ok(noBracketHtml.includes('dj-rm-wrap') && noBracketHtml.includes('恶闻') && noBracketHtml.includes('北城昨夜失窃。'));
  const freeTextHtml = runCard.renderInlineCardHtml('combat', '两人一触即分，只留一道剑痕。');
  assert.ok(freeTextHtml.includes('dj-cb-card') && freeTextHtml.includes('两人一触即分'));

  // 5) XSS escaping
  const xssHtml = runCard.renderInlineCardHtml('combat', '[战场|<img src=x onerror=alert(1)>]\n[己方|甲<script>alert(1)</script>]');
  assert.strictEqual(xssHtml.includes('<img src=x'), false, 'XSS <img> must be escaped');
  assert.strictEqual(xssHtml.includes('<script>'), false, 'XSS <script> must be escaped');
  assert.ok(xssHtml.includes('&lt;img src=x') && xssHtml.includes('&lt;script&gt;'));

  // 6) Audited parser/renderer bug regressions
  // 6a. Nested half-width [...] and full-width ［...］ inside values must not truncate trailing text
  const nestedHalf = runCard.renderInlineCardHtml('combat', '[战场|襄阳城外]\n[己方|沈清舟｜五生｜清风剑]\n[敌方|裴枯｜四生｜毒针]\n[关键一招|沈清舟以[清风剑·灵]斜撩破开毒雾]\n[战果消耗|裴枯气血 -35 [重创]，己方真气 -12]');
  assert.ok(nestedHalf.includes('斜撩破开毒雾') && nestedHalf.includes('己方真气 -12'), `Nested [] truncated: ${nestedHalf}`);
  const nestedFull = runCard.renderInlineCardHtml('livelihood', '[行当|游医 · 名家]\n[施展|过府会诊]\n[成色|三针稳住陈年暗疾［奇效］并开出温补方]\n[收获|诊礼 40 两]');
  assert.ok(nestedFull.includes('并开出温补方'), `Nested ［］ truncated: ${nestedFull}`);

  // 6b. Unclosed bracket must recover at next line-start field
  const unclosed = runCard.renderInlineCardHtml('combat', '[战场|均州暗巷]\n[己方|沈清舟｜五生\n[敌方|裴枯｜四生]\n[关键一招|一剑封喉]\n[战果消耗|胜]');
  assert.ok(unclosed.includes('dj-cb-side foe') && unclosed.includes('裴枯') && !/dj-cb-side me[\s\S]*?\[敌方/.test(unclosed), `Unclosed [ swallowed next field: ${unclosed}`);

  // 6c. [交锋双方] strong separators take precedence over bare 「对」
  const pair1 = runCard.renderInlineCardHtml('combat', '[交锋双方|一对双胞胎姐妹｜四生 × 裴枯｜五生]\n[关键一招|双剑合璧]');
  const m1 = pair1.match(/dj-cb-side me[\s\S]*?<div class="dj-cb-val"[^>]*>([\s\S]*?)<\/div>[\s\S]*?dj-cb-side foe[\s\S]*?<div class="dj-cb-val"[^>]*>([\s\S]*?)<\/div>/);
  assert.ok(m1 && m1[1].includes('双胞胎姐妹') && !m1[2].includes('双胞胎姐妹'), `Pair1 split wrong on 对: ${pair1}`);
  const pair2 = runCard.renderInlineCardHtml('combat', '[交锋双方|应对从容的陆明薇｜六生 × 蓝彩蝶｜玄一]\n[关键一招|剑光一闪]');
  const m2 = pair2.match(/dj-cb-side me[\s\S]*?<div class="dj-cb-val"[^>]*>([\s\S]*?)<\/div>[\s\S]*?dj-cb-side foe[\s\S]*?<div class="dj-cb-val"[^>]*>([\s\S]*?)<\/div>/);
  assert.ok(m2 && m2[1].includes('陆明薇') && !m2[2].includes('陆明薇'), `Pair2 split wrong on 对: ${pair2}`);

  // 6d. Mode B strips bullet prefixes & Markdown **bold**
  const bulletHtml = runCard.renderInlineCardHtml('combat', '- 战场：襄阳破庙\n- 己方：沈清舟｜五生\n- 敌方：黑衣客｜六生\n- 关键一招：格挡反刺');
  assert.ok(bulletHtml.includes('襄阳破庙') && bulletHtml.includes('dj-cb-arena') && bulletHtml.includes('沈清舟'), `Mode B bullet failed: ${bulletHtml}`);
  const boldHtml = runCard.renderInlineCardHtml('combat', '**战场**：襄阳破庙\n**己方**：沈清舟｜五生\n**敌方**：黑衣客｜六生');
  assert.ok(boldHtml.includes('襄阳破庙') && boldHtml.includes('dj-cb-arena'), `Mode B bold failed: ${boldHtml}`);

  // 6e. Bond vow strips redundant outer 「...」
  const bondDup = runCard.renderInlineCardHtml('bond', '[契名|生死之交]\n[人物|沈清舟 × 冰清颐]\n[契语|「山海相逢，生死同舟」]\n[信物与印记|青梅玉佩]');
  assert.ok(bondDup.includes('「山海相逢，生死同舟」') && !bondDup.includes('「「'), `Bond double bracket: ${bondDup}`);

  // 6f. Duplicate [己方] lines both merge into me side
  const dupMe = runCard.renderInlineCardHtml('combat', '[战场|姑苏水巷]\n[己方|空木燕｜五生]\n[己方|冰清颐｜五生]\n[敌方|裴枯｜四生]\n[关键一招|双剑夹击]');
  const meChunk = dupMe.split('dj-cb-side foe')[0] || '';
  assert.ok(meChunk.includes('空木燕') && meChunk.includes('冰清颐'), `Duplicate 己方 not merged: ${dupMe}`);

  // 6g. Trailing unbracketed sentence preserved
  const trailing = runCard.renderInlineCardHtml('rumor', '[类目|秘闻]\n[地点|姑苏茶楼]\n[风声|昨夜听闻太湖起雾]\n茶客压低声音补了一句：怕是雾隐残阁又开了。');
  assert.ok(trailing.includes('怕是雾隐残阁又开了'), `Trailing text lost: ${trailing}`);

  // 6h. Empty / whitespace-only raw returns ''
  assert.strictEqual(runCard.renderInlineCardHtml('combat', '   \n  '), '', 'Empty raw must not render shell card');

  // 6i. Unused XC_ART.breakthrough removed & unprefixed .dj-* guarded in story enhancer + dialogue enhancer
  assert.strictEqual(hs.includes('XC_ART.breakthrough'), false, 'HUD must not reference unused XC_ART.breakthrough');
  const xcArtMatch = hs.match(/const XC_ART = \{[\s\S]*?\};/);
  assert.ok(xcArtMatch && !xcArtMatch[0].includes('breakthrough:'), 'XC_ART must not bundle dead breakthrough base64');
  assert.ok(hs.includes('.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap) p'), 'Story scroll CSS must protect unprefixed .dj-* card <p>');
  assert.ok(hs.includes('.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap) q'), 'Story scroll CSS must protect unprefixed .dj-* card <q>');
  assert.ok(hs.includes("p.closest('blockquote, .dj-dlg-stage, .dj-cb-card, .custom-dj-cb-card"), 'enhanceStoryDialogues must skip inline card containers');
}
// Verify 3-part <招式> without optional description renders cleanly with zero literal "$4"
const ac3Out = '<招式>岑清昼｜玄经｜《长天》</招式>'.replace(regexMap['[美化]绝学出手锋芒笺'].re, regexMap['[美化]绝学出手锋芒笺'].replaceString);
assert.ok(ac3Out.includes('dj-ac-card') && ac3Out.includes('《长天》') && !ac3Out.includes('$4'), `3-part <招式> leaked literal $4: ${ac3Out}`);

for (const s of card.data.extensions.tavern_helper.scripts) {
  if (!s.name.includes('mvu') && !s.name.includes('ZOD')) {
    new vm.Script(s.content, { filename: s.name });
    // Guard against uppercase SillyTavern event string literals (must use tavern_events.* or lowercase!)
    for (const badLit of ["on('MESSAGE_RECEIVED'", 'on("MESSAGE_RECEIVED"', "on('GENERATION_AFTER_COMMANDS'", 'on("GENERATION_AFTER_COMMANDS"', "on('CHAT_CHANGED'", 'on("CHAT_CHANGED"']) {
      assert.strictEqual(s.content.includes(badLit), false, `Found broken uppercase event literal ${badLit} in ${s.name}`);
    }
  }
  if (s.name.includes('流年匣')) {
    assert.ok(s.content.includes("attachShadow({ mode: 'open' })"), 'HUD must isolate styles inside Shadow DOM');
    assert.ok(s.content.includes('djqln-hud-host'), 'HUD must mount via #djqln-hud-host');
    assert.ok(s.content.includes('djh-orb-diamond') && s.content.includes('djh-orb-cord'), 'HUD floating orb must render 3A jade-gold rhombus talisman');
    assert.ok(s.content.includes('data-forget-name') && !s.content.includes('旧艺封存（已散去，不入当前武学）'), 'HUD must support martial-art forgetting without permanent 旧艺封存 clutter in 岁录');
    assert.strictEqual(s.content.includes("${esc(nm)}${item.在场 ? ' ·' : ''}"), false, 'NPC chip name must not append stray · dot');
    assert.ok(s.content.includes('djhToggleAutoPlot') && s.content.includes('暂停自动接入'), 'HUD story tab must expose auto-storyline pause toggle');
    assert.ok(s.content.includes('djhDrawerRise') && !s.content.includes('id="djhDrRefresh"') && !s.content.includes('id="djhRefresh"'), 'HUD drawer must rise from bottom and omit legacy refresh buttons');
    assert.ok(s.content.includes('皖南灵秀山岳'), 'HUD map metadata must place Jiuhua in Southern Anhui');
    assert.ok(s.content.includes('bindOrbDrag') && s.content.includes('visualViewport'), 'HUD must support mobile viewport clamping and dragging');
    assert.ok(s.content.includes('openReaderModal') && s.content.includes('lxgw-wenkai-screen-webfont'), 'HUD must provide mobile reading modal with cloud fonts');
    assert.ok(s.content.includes('data-npc-toggle') && s.content.includes('data-npc-thought'), 'HUD NPC ledger must support expandable dossiers and hidden inner thoughts');
    assert.ok(s.content.includes('832 / 1216') && s.content.includes('djhFanDock') && s.content.includes('djhCgBack'), 'HUD must include 832x1216 portrait fan dock and full-screen lightbox');
    assert.ok(s.content.includes('resolvePortraitSpec') && s.content.includes('loadRemotePortraitManifest') && s.content.includes('djh-seal-stamp') && s.content.includes('djh-seal-stamp.is-grid') && s.content.includes('chars.slice(0, 3)'), 'HUD must support GitHub manifest portrait resolver and 2/3-char vermilion seal fallback');
    assert.ok(s.content.includes('enhanceBondScrollPortraits') && s.content.includes('dj-bd-cg-medallion'), 'HUD must inject portrait medallions on bond_scroll cards');
    assert.ok(s.content.includes('cyclePortraitVariant') && s.content.includes('randomizeAllPortraits') && s.content.includes('data-cg-cycle'), 'HUD must support multi-portrait random & click-to-cycle interaction');
    assert.ok(s.content.includes('positionFanDock') && s.content.includes('bindFanDrag') && s.content.includes('djqln_fan_pos_v1') && !s.content.includes('top: 50%; transform: translateY(-50%)'), 'HUD fan dock must use visualViewport pixel lock and Orb-identical free drag');
    assert.ok(s.content.includes('Qiio7') && s.content.includes('Blades-of-Fleeting-Time'), 'HUD must embed Qiio7/Blades-of-Fleeting-Time default portrait repo');
    assert.ok(s.content.includes('data-tab="beasts"') && s.content.includes('data-tab="spar"') && s.content.includes('data-spar-mode="group"') && s.content.includes('data-buy-mount') && s.content.includes('data-beast-care') && s.content.includes('data-bag-use') && s.content.includes('data-fw-tab="beasts"') && s.content.includes('data-psub="blackmarket"') && s.content.includes('djhSparLoadHero') && s.content.includes('djhSparPickNpc'), 'HUD must include 驭兽 tab, standalone 演武 tab (duel+group), 3-tier market/blackmarket, mount care, bag actions, and 风物志 beast tab');
    assert.strictEqual(s.content.includes('__DATA_PORTRAITS_JSON__'), false, 'HUD must have __DATA_PORTRAITS_JSON__ token resolved');
    assert.strictEqual(s.content.includes('LIN_BASE'), false, 'HUD must not reference removed LIN_BASE constant');
    assert.strictEqual(s.content.includes('djh-cg-art-tools'), false, 'HUD Fengwuzhi must not use removed djh-cg-art-tools class');
    assert.strictEqual(s.content.includes('djh-cg-art-hint'), false, 'HUD Fengwuzhi must not use removed djh-cg-art-hint class');
    assert.ok(s.content.includes('djhFwPrevCg') && s.content.includes('djhFwNextCg'), 'HUD Fengwuzhi detail art must use unified bottom dock controls');
    assert.ok(s.content.includes('data-bag-discard') && s.content.includes('data-clear-bag-msg'), 'HUD bag must include silent discard and receipt dismiss buttons');
    const realmInfoMatch = s.content.match(/const REALM_INFO = \[[\s\S]*?\];/);
    const renderSparStart = s.content.indexOf('  function renderSpar(sd) {');
    const renderSparEnd = s.content.indexOf('\n  function syncDockBar(sd)', renderSparStart);
    assert.ok(realmInfoMatch && renderSparStart >= 0 && renderSparEnd > renderSparStart, 'Could not extract REALM_INFO / renderSpar for runtime test');
    const renderSparSrc = s.content.slice(renderSparStart, renderSparEnd);
    const runRenderSpar = new Function(
      'esc',
      'ui',
      'getDedupedNpcEntries',
      'maskNpcForHud',
      `${realmInfoMatch[0]}\n${renderSparSrc}\nreturn renderSpar;`
    );
    const mockEsc = (v) => String(v == null ? '' : v);
    const mockDedup = (sd) => Object.entries((sd && sd.人物) || {}).filter(([k, v]) => k !== '$meta' && v && typeof v === 'object');
    const mockMask = (nm, obj) => ({ dispName: nm, realmObj: obj && obj.境界, masked: false });
    const mockUi = {
      spar: {
        mode: 'duel',
        posture: 'even',
        terrain: 'open',
        imperial: false,
        showMath: true,
        selIdx: { a: 0, b: 0 },
        openAdv: { a: true, b: true },
        teamA: [],
        teamB: [],
      },
    };
    const sparHtml = runRenderSpar(mockEsc, mockUi, mockDedup, mockMask)({ 人物: {} });
    assert.ok(
      sparHtml.includes('己方设定') && sparHtml.includes('馆传') && sparHtml.includes('心传') && sparHtml.includes('djhSparLoadHero'),
      'renderSpar runtime smoke test failed to render expected controls'
    );
  }
}

// 4b. Validate structured MVU & Combat rule contracts inside compiled character_book
const wbByComment = Object.fromEntries(card.data.character_book.entries.map(e => [e.comment, e.content || '']));
assert.ok(wbByComment['[mvu_update]变量更新规则'] && wbByComment['[mvu_update]变量更新规则'].includes('"-200 ~ 200"') && wbByComment['[mvu_update]变量更新规则'].includes('后台引擎只读与联动速查') && wbByComment['[mvu_update]变量更新规则'].includes('暂停自动接入') && wbByComment['[mvu_update]变量更新规则'].includes('<offstage_npc_cards>') && wbByComment['[mvu_update]变量更新规则'].includes('坐骑与伴兽') && !wbByComment['[mvu_update]变量更新规则'].includes('关键选择') && !wbByComment['[mvu_update]变量更新规则'].includes('牵挂与恩怨') && !wbByComment['[mvu_update]变量更新规则'].includes('检定减益') && !wbByComment['[mvu_update]变量更新规则'].includes('已完成里程碑'), 'MVU update rules must enforce lean v3.1 schema without 牵挂与恩怨/检定减益/已完成里程碑/关键选择');
assert.ok(wbByComment['前端规范_正文输出格式'] && !wbByComment['前端规范_正文输出格式'].includes('UpdateVariable') && !wbByComment['前端规范_正文输出格式'].includes('JSONPatch'), 'Constant story output format must never mention UpdateVariable/JSONPatch so MVU extra-model mode stays clean');
assert.ok(wbByComment['变量列表_EJS压缩投影'] && wbByComment['变量列表_EJS压缩投影'].includes('<offstage_npc_cards>') && wbByComment['变量列表_EJS压缩投影'].includes('delete plot.空闲计数'), 'EJS variable projection must emit <offstage_npc_cards> and hide internal plot counters');
assert.ok(wbByComment['叶调度_剧情日程与节日'].includes('暂停自动接入') && wbByComment['叶调度_剧情日程与节日'].includes('_festWindows') && !wbByComment['叶调度_剧情日程与节日'].includes('for (const fe of _festivals) await _on(fe);') && wbByComment['规则_时序与剧情'].includes('暂停自动接入'), 'Storyline dispatcher must use exact festival date windows and honor 暂停自动接入');
// Verify [净化]剥除草稿前孤立content开标签 strips stray leading <content> before <erii_draft>
const strayContentOut = runSequentialDisplayPipeline('<content>\n<erii_draft>\n测试草稿\n</erii_draft>\n<scene_card>\n元狩二年四月初三 · 申时六刻｜谷雨｜昼｜细雨｜江南·姑苏｜自由游历\n</scene_card>\n<content>\n细雨落姑苏。\n</content>');
assert.ok(strayContentOut.includes('dj-story-frame') && !strayContentOut.includes('<content>') && strayContentOut.startsWith('<erii_draft>'), 'Stray leading <content> before <erii_draft> must be stripped cleanly without breaking story frame');
assert.ok(wbByComment['[mvu_update]变量输出格式'] && wbByComment['[mvu_update]变量输出格式'].includes('RFC 6902') && wbByComment['[mvu_update]变量输出格式'].includes('/江湖/剧情线/节点状态/某江湖旧案') && !wbByComment['[mvu_update]变量输出格式'].includes('关键选择'), 'MVU output format must include RFC 6902 examples with storyline node cleanup');
// Regression guard: constant active worldbook entries must never output real storyline titles like 玉华血药劫 into prompt text
for (const ent of card.data.character_book.entries) {
  if (ent.constant && ent.enabled !== false) {
    const visibleText = String(ent.content || '').replace(/<%_[\s\S]*?_%>/g, '');
    assert.strictEqual(visibleText.includes('玉华血药劫'), false, `Constant entry ${ent.comment} must not output hardcoded storyline title 玉华血药劫`);
  }
}
assert.ok(wbByComment['剧情线_玉华血药劫'] && wbByComment['剧情线_玉华血药劫'].includes("_curState === '襄州' && _realmIdx >= 1"), '玉华血药劫 idle teaser must enforce _realmIdx >= 1');
const hudScriptEntry = card.data.extensions.tavern_helper.scripts.find(s => s.name && s.name.includes('流年匣'));
assert.ok(hudScriptEntry && hudScriptEntry.content.includes('.custom-dj-sc-card .custom-dj-sc-date') && hudScriptEntry.content.includes('is-tablet'), 'HUD must support ST .custom- scene_card 24h decoration and is-tablet header breakpoint');
assert.ok(hudScriptEntry.content.includes('HUD_HIDDEN_ID_MAP') && hudScriptEntry.content.includes('maskNpcForHud') && hudScriptEntry.content.includes('李衡岳') && hudScriptEntry.content.includes('HUD_NICKNAME_ALIAS_MAP') && hudScriptEntry.content.includes('BUILTIN_PORTRAIT_ALIASES'), 'HUD must mask unrevealed dual-identity NPCs and include nickname/portrait alias healing');
assert.ok(hudScriptEntry.content.includes('function resolveUiNpcView(') && hudScriptEntry.content.includes('const uiView = resolveUiNpcView(name, sd)') && hudScriptEntry.content.includes('const dispName = (mv && mv.dispName) || name;'), 'CG modal and fan dock must route through masked resolveUiNpcView/maskNpcForHud');
assert.strictEqual(hudScriptEntry.content.includes('<span class="dj-dlg-debut-chop">初逢</span>'), false, 'Misfiring 初逢 debut badge must be removed from dialogue portraits');
assert.strictEqual(hudScriptEntry.content.includes('<span class="dj-dlg-sigil"'), false, 'Bottom-right corner sigil badge must be removed from dialogue portraits');
assert.ok(wbByComment['规则_反全知与隐匿'] && wbByComment['规则_反全知与隐匿'].includes('涂山小雀'), 'Anti-omniscience rule must include 涂山小雀/小雀');
// Extra-model parsing guards: 01 · mvu must skip if global Mvu exists; [config_override] must exist disabled; non-[mvu_update] entries must NOT contain <JSONPatch>
const mvuLoaderScript = card.data.extensions.tavern_helper.scripts.find(s => s.name === '01 · mvu');
assert.ok(mvuLoaderScript && mvuLoaderScript.content.includes('globalThis.Mvu') && mvuLoaderScript.content.includes('/gh/MagicalAstrogy/MagVarUpdate/artifact/bundle.js'), '01 · mvu must guard against duplicate global Mvu and use standard bundle path');
const cfgOverrideEnt = card.data.character_book.entries.find(e => e.comment === '[config_override]');
assert.ok(cfgOverrideEnt && cfgOverrideEnt.enabled === false && cfgOverrideEnt.content.includes('额外模型解析配置'), 'Missing disabled [config_override] worldbook entry for extra-model parsing');
for (const ent of card.data.character_book.entries) {
  const cm = String(ent.comment || '');
  if (cm.startsWith('[mvu_update]') || cm.includes('变量列表_EJS')) continue;
  assert.strictEqual(String(ent.content || '').includes('<JSONPatch>'), false, `Non-[mvu_update] entry ${cm} must not contain <JSONPatch> tag (causes main+extra double update)`);
}
const rumorScriptEntry = card.data.extensions.tavern_helper.scripts.find(s => s.name && s.name.includes('不由己'));
assert.ok(rumorScriptEntry && rumorScriptEntry.content.includes("'青灯醉狐录': { min: 1 }") && rumorScriptEntry.content.includes("'悬棺古僵录': { min: 4 }") && rumorScriptEntry.content.includes('if (!g) return false;'), 'Rumor engine must sync all 45 storyline gates and default unknown storylines to false');
// Verify [美化]岁录校验·已落账 collapses UpdateVariable both WITH and WITHOUT <Analysis>
const vuDoneRxObj = card.data.extensions.regex_scripts.find(r => r.scriptName === '[美化]岁录校验·已落账');
assert.ok(vuDoneRxObj, 'Missing [美化]岁录校验·已落账 regex');
const vuDoneRe = parseJsRegex(vuDoneRxObj.findRegex);
const noAnalysisSample = '<UpdateVariable>\n<JSONPatch>\n[{"op":"replace","path":"/时序/刻","value":1}]\n</JSONPatch>\n</UpdateVariable>';
const noAnalysisOut = noAnalysisSample.replace(vuDoneRe, vuDoneRxObj.replaceString);
assert.ok(noAnalysisOut.includes('dj-vu-done') && !noAnalysisOut.includes('<JSONPatch>'), 'var_done regex must collapse UpdateVariable even when <Analysis> is omitted');
const withAnalysisSample = '<UpdateVariable>\n<Analysis>\n- 变动测试\n</Analysis>\n<JSONPatch>\n[{"op":"replace","path":"/时序/刻","value":2}]\n</JSONPatch>\n</UpdateVariable>';
const withAnalysisOut = withAnalysisSample.replace(vuDoneRe, vuDoneRxObj.replaceString);
assert.ok(withAnalysisOut.includes('dj-vu-done') && withAnalysisOut.includes('变动测试') && !withAnalysisOut.includes('<JSONPatch>'), 'var_done regex must preserve <Analysis> when present');
assert.ok(wbByComment['规则_战力与交锋'] && (wbByComment['规则_战力与交锋'].includes('十三境战力境基表') || wbByComment['规则_战力与交锋'].includes('十三境战力底盘表')) && wbByComment['规则_战力与交锋'].includes('五_群战_结阵合围与军阵推演流程'), 'Combat rules must include 13-realm table and group battle procedure');
assert.ok(wbByComment['规则_通缉与追杀'].includes('民不举') && wbByComment['规则_通缉与追杀'].includes('狗咬狗') && wbByComment['规则_通缉与追杀'].includes('江湖仇杀'), 'Wanted rules must guard against over-policing martial disputes');
assert.ok(wbByComment['势力详情_司玄阁'].includes('四管') && wbByComment['势力详情_司玄阁'].includes('四不管'), 'Sixuan faction lore must define four-in / four-out jurisdiction boundary');
assert.ok(wbByComment['传世神兵_太白'].includes('岑清昼随身执掌') && wbByComment['传世神兵_太白'].includes('阁主莫寒江') && !wbByComment['传世神兵_太白'].includes('莫寒江背负'), 'Tai Bai must belong to Cen Qingzhou; Mo Hanjiang uses Frost Sky sword');
const cenBio = wbByComment['骨相_岑清昼'] || wbByComment['人物详情_岑清昼'];
const moBio = wbByComment['骨相_莫寒江'] || wbByComment['人物详情_莫寒江'];
assert.ok(cenBio && cenBio.includes('背负霜白长剑《太白》') && moBio && moBio.includes('兵刃: 古剑《霜天》'), 'Character dossiers must agree with Tai Bai ownership');

// 4.5 Compile & execute ALL EJS worldbook entries against realistic stat_data (catches any ReferenceError like `src is not defined`!)
(function verifyAllWorldbookEjs() {
  function compileEjsToAsyncFn(tpl) {
    // Minimal faithful EJS compiler matching ST-Prompt-Template (<%_ / <% / <%- / <%=)
    let code = 'let __out = "";\n';
    const re = /<%([_\-=]?)([\s\S]*?)([_\-]?)%>/g;
    let last = 0;
    let m;
    while ((m = re.exec(tpl)) !== null) {
      if (m.index > last) code += `__out += ${JSON.stringify(tpl.slice(last, m.index))};\n`;
      const tag = m[1];
      const body = m[2];
      if (tag === '-' || tag === '=') {
        code += `__out += String((${body.trim()}) ?? "");\n`;
      } else {
        code += body + '\n';
      }
      last = re.lastIndex;
    }
    if (last < tpl.length) code += `__out += ${JSON.stringify(tpl.slice(last))};\n`;
    code += 'return __out;\n';
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
    return new AsyncFunction('getvar', 'getChatMessages', 'activewi', 'getwi', 'lastUserMessage', code);
  }

  const mockStatData = {
    时序: { 年: 2, 月: 3, 日: 5, 时辰: '辰', 刻: 2, 节气: '惊蛰', 出生月: 3 },
    所在: { 州: '襄州', 具体地点: '真武山·紫霄殿', 环境: '晨雾微凉', 归属势力: '真武' },
    主角: {
      姓名: '戚南烛', 性别: '男', 年龄: 18, 出身: '真武内门弟子',
      先天特质: ['天生剑骨', '龙精虎猛'],
      势力: '真武', 职阶: '真武内门入室弟子', 银两: 12000,
      气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 90, 上限: 100 },
      境界: { 境: 5, 阶段: '稳固', 运劲与玄经: '', 主修招式: '真武两仪剑' },
      破境: { 下一目标: '五生·圆满', 目标条件: [], 已完成里程碑: [] },
      武学: { 运劲与玄经: {}, 招式: { 真武两仪剑: { 流派: '剑', 传承: '脉传', 领悟度: '灵', 耗气: 10 } }, 身法: {}, 秘艺: {} },
      悟机: { 当前: 2, 保底计数: 1 },
      经脉: { 状态: '通畅', 受损处: [] },
    },
    行囊: { 玉真观记名信物: { 名称: '玉真观记名信物', 类别: '信物', 品阶: '精良', 数量: 1, 效用: '雕有梅枝云纹的温润木牌，持此牌可入玉真观外山客舍、借阅道藏药典' } },
    人物: {
      冰清颐: { 在场: true, 身份: '玉真观大师姐', 势力: '玉真观', 生死: '存活', 好感: 65, 情谊: '知己', 境界: { 境: 5, 阶段: '稳固' } },
      姜无断: { 在场: true, 身份: '蛰龙会副手', 势力: '蛰龙会', 生死: '存活', 好感: 10, 情谊: '无', 境界: { 境: 9, 阶段: '稳固' }, 心声: '蛰龙会南路暗桩尚须盯紧。' },
      涂山小雀: {
        在场: true, 年龄: 300, 身份: '涂山狐妖', 势力: '山精', 生死: '存活', 好感: 20, 情谊: '无',
        境界: { 境: 8, 阶段: '圆满' },
        运劲与玄经: { 妖狐心火: { 类别: '玄经', 领悟度: '意' } },
        常用招式: { 醉月狐火: { 流派: '奇门', 传承: '脉传', 领悟度: '意', 耗气: 10 }, 青灯幻障: { 流派: '奇门', 传承: '山传', 领悟度: '心', 耗气: 8 } },
        随身物: { 大漆酒葫芦: { 名称: '大漆酒葫芦', 类别: '杂物', 品阶: '寻常', 数量: 1, 效用: '装酒葫芦' } },
      },
      小雀: { 在场: true, 年龄: 16, 身份: '九华山野酒鬼丫头', 势力: '独行', 生死: '存活', 好感: 25, 情谊: '无', 境界: { 境: 0, 阶段: '无' } },
      宋玄度: { 在场: false, 身份: '真武巡山执事', 势力: '真武', 生死: '存活', 好感: 45, 情谊: '无', 境界: { 境: 5, 阶段: '稳固' } },
      阴重华: { 在场: true, 性别: '女', 年龄: 44, 身份: '司玄阁《虺榜》榜首独行魔道散人', 势力: '蛰龙会', 表层姓名: '阴散人', 表层身份: '独行魔道散人', 表层势力: '独行', 身份已揭晓: false, 生死: '存活', 好感: 0, 情谊: '无', 境界: { 境: 11, 阶段: '稳固' }, 心声: '蛰龙会南路之事不急。' },
    },
    江湖: { 天下大势: '承平暗涌', 剧情线: { 当前: '', 已完成: [], 结局记录: {}, 节点状态: {} }, 日程: [] },
  };
  const getvar = (pathStr, opts) => {
    const def = opts && Object.prototype.hasOwnProperty.call(opts, 'defaults') ? opts.defaults : undefined;
    if (pathStr === 'stat_data') return mockStatData;
    if (pathStr === 'djqln_protagonist_archive') return null;
    if (pathStr === 'djqln_last_turn_warnings') return ['示例巡检提醒'];
    if (pathStr === 'djqln_rest_recovery_note') return '歇息 4 时辰：气血 +24';
    if (pathStr.startsWith('stat_data.')) {
      let cur = mockStatData;
      for (const seg of pathStr.slice('stat_data.'.length).split('.')) {
        if (cur && typeof cur === 'object' && seg in cur) cur = cur[seg];
        else return def;
      }
      return cur;
    }
    return def;
  };
  const getChatMessages = async () => [{ message: '我去问问冰清颐今日天气如何' }];
  const activewi = () => {};
  const getwi = () => '';

  const compileEjsToAsyncFnWithYaml = (tpl) => {
    let code = 'let __out = "";\n';
    const re = /<%([_\-=]?)([\s\S]*?)([_\-]?)%>/g;
    let last = 0;
    let m;
    while ((m = re.exec(tpl)) !== null) {
      if (m.index > last) code += `__out += ${JSON.stringify(tpl.slice(last, m.index))};\n`;
      const tag = m[1];
      const body = m[2];
      if (tag === '-' || tag === '=') {
        code += `__out += String((${body.trim()}) ?? "");\n`;
      } else {
        code += body + '\n';
      }
      last = re.lastIndex;
    }
    if (last < tpl.length) code += `__out += ${JSON.stringify(tpl.slice(last))};\n`;
    code += 'return __out;\n';
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
    return new AsyncFunction('getvar', 'getChatMessages', 'activewi', 'getwi', 'lastUserMessage', 'YAML', code);
  };
  const ejsEntries = card.data.character_book.entries.filter(e => String(e.content || '').includes('<%'));
  assert.ok(ejsEntries.length > 150, `Expected >150 EJS entries, got ${ejsEntries.length}`);
  const pending = [];
  for (const e of ejsEntries) {
    const body = String(e.content || '').replace(/^@@[^\n]*\n/, '');
    const fn = compileEjsToAsyncFn(body);
    pending.push(
      fn(getvar, getChatMessages, activewi, getwi, '我去问问冰清颐今日天气如何').then((out) => {
        if (e.comment === '变量列表_EJS压缩投影') {
          assert.ok(out.includes('<status_current_variable>'), 'EJS projection must render <status_current_variable>');
          assert.ok(out.includes('<hero_traits>') && out.includes('天生剑骨') && out.includes('龙精虎猛'), 'EJS projection must render <hero_traits> for selected traits');
          assert.ok(out.includes('<offstage_npc_cards>') && out.includes('宋玄度'), 'EJS projection must render offstage NPC summary');
          assert.ok(out.includes('<last_turn_audit_notice>') && out.includes('示例巡检提醒'), 'EJS projection must render <last_turn_audit_notice>');
          assert.ok(out.includes('<engine_rest_recovery>') && out.includes('歇息 4 时辰'), 'EJS projection must render <engine_rest_recovery>');
          assert.strictEqual(out.includes('<active_turn_anchor>'), false, 'Idle turn with no active plot or pending breakthrough must emit zero <active_turn_anchor>');
          assert.strictEqual(out.includes('蛰龙会'), false, 'Dual-identity anti-spoiler mask must hide 蛰龙会 for unrevealed 姜无断');
          assert.strictEqual(out.includes('涂山狐妖'), false, 'Dual-identity anti-spoiler mask must hide 涂山狐妖 for unrevealed 涂山小雀');
          assert.strictEqual(out.includes('涂山小雀'), false, 'Dual-identity dedup must merge 涂山小雀 into 小雀 when unrevealed');
          assert.strictEqual(out.includes('醉月狐火'), false, 'Dual-identity mask must hide 醉月狐火 for unrevealed 小雀');
          assert.strictEqual(out.includes('妖狐心火'), false, 'Dual-identity mask must hide 妖狐心火 for unrevealed 小雀');
          assert.strictEqual(out.includes('青灯幻障'), false, 'Dual-identity mask must hide 青灯幻障 for unrevealed 小雀');
          assert.strictEqual(out.includes('大漆酒葫芦') && out.includes('江南高义儒侠'), true, 'Masked NPCs must project benign items & role cleanly');
          const projMatch = out.match(/<status_current_variable>\s*([\s\S]*?)\s*<\/status_current_variable>/);
          assert.ok(projMatch, 'Missing <status_current_variable> JSON block');
          const projObj = JSON.parse(projMatch[1]);
          assert.strictEqual(Object.keys(projObj.人物).filter(k => k === '小雀' || k === '涂山小雀').length, 1, 'Projection must contain exactly one 小雀 entry');
          assert.strictEqual(projObj.人物['小雀'].年龄, 16, 'Dual-identity mask must hide real age 300 and project 16 for unrevealed 小雀');
          assert.strictEqual(projObj.人物['小雀'].境界.境, 0, 'Unrevealed 小雀 realm must be masked to 未开脉');
          assert.strictEqual(projObj.人物['小雀'].好感, 25, 'Merged 小雀 must keep highest affection 25');
          assert.ok(projObj.人物['阴重华'], 'Projection must preserve real save key 阴重华 (never hijack with 表层姓名)');
          assert.strictEqual(Object.prototype.hasOwnProperty.call(projObj.人物, '阴散人'), false, 'Projection must not emit hijacked key 阴散人');
          assert.strictEqual(projObj.人物['阴重华'].势力, '独行', 'Unrevealed 阴重华 must still mask 蛰龙会 -> 独行');
          assert.strictEqual(projObj.人物['阴重华'].表层姓名, '阴散人', 'Projection must keep 表层姓名 as an ordinary reference field');
        }
        if (e.comment === '[mvu_update]变量更新规则') {
          assert.ok(out.includes('未入营生') && out.includes('当前 null；流年匣购马已自动落账') && out.includes('当前 false；仅正式拔刃出掌'), 'Idle non-combat turn must prune situational MVU rule sections to compact stubs');
        }
      }).catch((err) => {
        throw new Error(`EJS execution failed in [${e.comment}]: ${err.message}`);
      })
    );
  }
  // Additional YAML + <active_turn_anchor> check on 变量列表_EJS压缩投影
  const varListEnt = card.data.character_book.entries.find(e => e.comment === '变量列表_EJS压缩投影');
  const activeStat = JSON.parse(JSON.stringify(mockStatData));
  activeStat.江湖.剧情线 = { 当前: '某演示线', 已完成: [], 结局记录: {}, 节点状态: { 某演示线: { 当前幕: '第二幕' } } };
  activeStat.主角.待报突破 = ['真武两仪剑·意'];
  const activeGetvar = (p, o) => (p === 'stat_data' ? activeStat : getvar(p, o));
  pending.push(
    compileEjsToAsyncFnWithYaml(String(varListEnt.content || ''))(
      activeGetvar, getChatMessages, activewi, getwi, '继续',
      { stringify: (o) => 'YAML_RENDERED: true\n' + JSON.stringify(o, null, 2) }
    ).then((out) => {
      assert.ok(out.includes('YAML_RENDERED: true'), 'EJS projection must prefer YAML.stringify when available');
      assert.ok(out.includes('<active_turn_anchor>') && out.includes('某演示线') && out.includes('第二幕') && out.includes('真武两仪剑·意'), 'Active plot and pending breakthrough must render <active_turn_anchor>');
    })
  );
  // Additional active combat/mount expansion check on [mvu_update]变量更新规则
  const mvuRuleEnt = card.data.character_book.entries.find(e => e.comment === '[mvu_update]变量更新规则');
  const combatStat = JSON.parse(JSON.stringify(mockStatData));
  combatStat.交锋 = { 是否交锋: true, 回合: 1 };
  combatStat.主角.坐骑与伴兽 = { 名称: '乘黄', 类别: '异兽' };
  const combatGetvar = (p, o) => (p === 'stat_data' ? combatStat : getvar(p, o));
  pending.push(
    compileEjsToAsyncFn(String(mvuRuleEnt.content || ''))(combatGetvar, getChatMessages, activewi, getwi, '我拔剑迎战').then((out) => {
      assert.ok(out.includes('贴身纠缠') && out.includes('伤害口径') && out.includes('山海异兽'), 'Active combat/mount turn must expand full MVU rule sections');
    })
  );
  // 4-tier worldbook structural contract assertions
  for (const name of ['前端规范_正文输出格式', '变量列表_EJS压缩投影', '[mvu_update]变量输出格式', '[mvu_update]变量更新规则']) {
    const ent = card.data.character_book.entries.find(x => x.comment === name);
    assert.ok(ent, `Missing @D0 entry ${name}`);
    assert.strictEqual(ent.position, 'after_char', `${name} must export position=after_char`);
    assert.strictEqual(ent.extensions.position, 4, `${name} must have extensions.position=4 (@D)`);
    assert.strictEqual(ent.extensions.depth, 0, `${name} must have extensions.depth=0 (@D0)`);
    assert.strictEqual(ent.extensions.role, 0, `${name} must have extensions.role=0 (System)`);
    assert.strictEqual(ent.extensions.ignore_budget, true, `${name} must have extensions.ignore_budget=true`);
  }
  for (const ent of card.data.character_book.entries) {
    assert.notStrictEqual(ent.extensions.role, null, `${ent.comment} role must not be null`);
    assert.strictEqual(typeof ent.extensions.ignore_budget, 'boolean', `${ent.comment} ignore_budget must be boolean`);
    assert.strictEqual(ent.extensions.exclude_recursion, true, `${ent.comment} exclude_recursion must be true`);
  }
  const keep3Rx = card.data.extensions.regex_scripts.find(r => r.scriptName === '只发送最新3楼的变量更新');
  assert.ok(keep3Rx && keep3Rx.minDepth === 6, '只发送最新3楼的变量更新 must use minDepth=6 (3 user + 3 AI)');
  // Verify EJS projection promotes single-key 小雀 -> 涂山小雀 after 青灯醉狐录 completes
  const revStat = JSON.parse(JSON.stringify(mockStatData));
  revStat.人物 = { 小雀: { 在场: true, 年龄: 300, 身份: '涂山狐妖', 势力: '独行', 境界: { 境: 7, 阶段: '圆满' }, 好感: 45, 身份已揭晓: false } };
  revStat.江湖.剧情线 = { 当前: '', 已完成: ['青灯醉狐录'], 结局记录: {}, 节点状态: {} };
  const revGetvar = (p, o) => (p === 'stat_data' ? revStat : getvar(p, o));
  pending.push(
    compileEjsToAsyncFn(String(varListEnt.content || ''))(revGetvar, getChatMessages, activewi, getwi, '你好').then((out) => {
      assert.ok(out.includes('涂山小雀'), 'EJS projection must promote solo 小雀 to 涂山小雀 after 青灯醉狐录');
    })
  );
  // Synchronously block via Promise verification at module exit (Node exits non-zero on unhandledRejection)
  Promise.all(pending).then(() => {
    console.log(`[PASS] Executed ${ejsEntries.length} EJS worldbook entries cleanly with ZERO ReferenceError/SyntaxError!`);
  });
})();

// 5. Validate Exclusive Preset
const idMap = Object.fromEntries(preset.prompts.map(p => [p.identifier, p]));
const orderMap = Object.fromEntries(preset.prompt_order[preset.prompt_order.length - 1].order.map(o => [o.identifier, o.enabled]));
assert.ok(idMap.thinking_chain_djqln && idMap.thinking_chain_djqln.enabled === true && orderMap.thinking_chain_djqln === true);
assert.ok(idMap.thinking_chain_universal && idMap.thinking_chain_universal.enabled === false && orderMap.thinking_chain_universal === false);
assert.ok(idMap.scene_card_fmt_djqln && idMap.scene_card_fmt_djqln.enabled === true && orderMap.scene_card_fmt_djqln === true);
assert.ok(idMap.scene_card_fmt && idMap.scene_card_fmt.enabled === false && orderMap.scene_card_fmt === false);
assert.ok(idMap.opt_game_mode_normal && idMap.opt_game_mode_normal.enabled === true && orderMap.opt_game_mode_normal === true);
assert.ok(idMap.opt_game_mode_hard && idMap.opt_game_mode_hard.enabled === false && orderMap.opt_game_mode_hard === false);
assert.ok(idMap.opt_game_mode_hatred && idMap.opt_game_mode_hatred.enabled === false && orderMap.opt_game_mode_hatred === false);
assert.ok(idMap.opt_style_djqln_07 && idMap.opt_style_djqln_07.enabled === true && orderMap.opt_style_djqln_07 === true);
assert.ok(idMap.opt_style_jiangnan && idMap.opt_style_jiangnan.enabled === false && orderMap.opt_style_jiangnan === false);
for (let i = 1; i <= 7; i++) {
  const sid = `opt_style_djqln_0${i}`;
  assert.ok(idMap[sid] && idMap[sid].content.includes('{{setvar::style::'), `Missing style ${sid}`);
}
const cotSource = fs.readFileSync(path.join(ROOT, 'Source', 'Preset', '思维链_刀剑遣流年专项.txt'), 'utf8').trim();
const cotMacros = [...cotSource.matchAll(/\{\{setvar::([^:]+)::([\s\S]*?)\}\}/g)];
assert.strictEqual(idMap.thinking_chain_djqln.content, cotSource);
assert.deepStrictEqual(cotMacros.map(m => m[1]), ['cot_p1', 'cot_p2', 'cot_p3', 'cot_p4', 'update_variable']);
assert.ok(cotMacros.slice(0, 4).every(m => !/[<>]/.test(m[2])), 'Draft checks must not contain literal tags');
const sbScript = preset.extensions.tavern_helper.scripts[0].content;
assert.ok(sbScript.includes(`刀剑遣流年 v${PRESET_VERSION}：`));
assert.ok(sbScript.includes('"thinking_chain_djqln":'), 'Preset panel script missing COT_DESC for thinking_chain_djqln');
assert.ok(sbScript.includes('/刀剑遣流年|大景/i'), 'Preset panel script missing CARD_COT auto-lock for 刀剑遣流年');
assert.ok(sbScript.includes('--erii-paper:#f6f2e8'), 'Preset panel script THEME_CSS must use Song-dynasty palette');
for (const rx of preset.extensions.regex_scripts) {
  if (rx.scriptName === '✿ 时空页眉' || rx.scriptName === '✿ 时空页眉（自由文本兜底）') {
    assert.strictEqual(rx.disabled, true, `Conflicting preset header regex ${rx.scriptName} must be disabled`);
  }
}
const deliveryScript = preset.extensions.tavern_helper.scripts.find(s => s.id === 'djqln-delivery-autocont-v21');
assert.ok(deliveryScript, 'Preset missing djqln-delivery-autocont-v21 script');
assert.ok(deliveryScript.content.includes("liveCtx.generate('continue'"), 'Auto-continue must call liveCtx.generate("continue", ...)');
assert.ok(!deliveryScript.content.includes('liveCtx.Generate('), 'Auto-continue must not call invalid liveCtx.Generate(');
assert.ok(!deliveryScript.content.includes('liveCtx.triggerSlash('), 'Auto-continue must not call invalid liveCtx.triggerSlash(');

// 6. v4.0.5 regression checks (anti-spoiler spar/fw, PRE block tag, non-greedy quotes, beast '充盈', unique SVG IDs)
{
  const m11 = fs.readFileSync(path.join(ROOT, 'src', 'frontend', 'hud', '11_tab_npcs_map_beasts_play_spar.js'), 'utf8');
  const m12 = fs.readFileSync(path.join(ROOT, 'src', 'frontend', 'hud', '12_render_and_events.js'), 'utf8');
  const m14 = fs.readFileSync(path.join(ROOT, 'src', 'frontend', 'hud', '14_fengwuzhi_and_boot.js'), 'utf8');
  const m08 = fs.readFileSync(path.join(ROOT, 'src', 'frontend', 'hud', '08_onboard_traits_dialogue.js'), 'utf8');
  const m04 = fs.readFileSync(path.join(ROOT, 'src', 'frontend', 'hud', '04_portraits_and_cg.js'), 'utf8');
  const m05b = fs.readFileSync(path.join(ROOT, 'src', 'frontend', 'hud', '05b_inline_cards.js'), 'utf8');
  assert.ok(m11.includes("cond === '充盈' || cond === '健旺'"), 'Beasts condition bar must treat 充盈 as 100%');
  assert.ok(m11.includes('getCareCosts(mt, sd)'), 'Beasts care costs must pass sd for trait discount');
  assert.ok(m11.includes("生死 !== '已死'") && m12.includes("生死 === '已死'"), 'Spar must use 已死 enum instead of 死亡');
  assert.ok(m12.includes('makeMaskedSparProxy'), 'Spar loader must mask hidden-identity NPCs');
  assert.ok(m14.includes('function maskFwChar('), 'Fengwuzhi must mask hidden-identity characters');
  assert.ok(m08.includes("'PRE'"), 'STORY_BLOCK_TAGS must include PRE to protect inline cards');
  assert.ok(m04.includes('function matchExplicitDialogue('), 'Dialogue matcher must use balanced quote scanner');
  const fnMatch = m04.match(/function matchExplicitDialogue\(rawTxt\) \{[\s\S]*?\n  \}/);
  assert.ok(fnMatch, 'Could not extract matchExplicitDialogue');
  const matchDlg = new Function(`${fnMatch[0]}\nreturn matchExplicitDialogue;`)();
  const dlgRes = matchDlg('{陆离}「这药先喝下。」她指了指桌上的「断魂散」瓷瓶。');
  assert.ok(dlgRes && dlgRes[1] === '陆离' && dlgRes[2] === '「这药先喝下。」' && dlgRes[3].includes('断魂散'), 'Dialogue quote scanner must not swallow narration quotes');
  assert.ok(m05b.includes('isMessageCurrentlyGenerating'), 'Inline card renderer must defer during streaming');
  assert.ok(!m05b.includes("|\\s*对\\s*"), 'Inline card splitter must not split single char 对');
  assert.ok(m05b.includes('renderInlineCardHtml._svgSeq'), 'Inline combat SVG must generate unique gradient IDs');

  // v4.0.6 regression checks: NSFW >=150 & maskNsfw split, dual-identity single-key reveal, fw dual-pair check
  const m06 = fs.readFileSync(path.join(ROOT, 'src', 'frontend', 'hud', '06_reader_and_theme.js'), 'utf8');
  assert.ok(m04.includes('fav >= 150') && m06.includes('好感 ≥ 150'), 'NSFW affection threshold must be >= 150 across code & UI copy');
  assert.ok(m04.includes('allowNsfw: !mv.maskNsfw') && m11.includes('allowNsfw: !mv.maskNsfw'), 'NSFW gating must use mv.maskNsfw instead of mv.masked');
  assert.ok(/HUD_XIAOQUE_RULE[\s\S]*maskNsfw:\s*true/.test(m11), 'HUD_XIAOQUE_RULE must set maskNsfw: true');
  assert.ok(/HUD_QISHI_RULE[\s\S]*maskNsfw:\s*true/.test(m11), 'HUD_QISHI_RULE must set maskNsfw: true');
  assert.ok(/'沈知白':[\s\S]*maskNsfw:\s*true/.test(m11), '沈知白 must set maskNsfw: true');
  assert.ok(!/'阴重华':[^\n]*maskNsfw/.test(m11), '阴重华 (no disguise, only hidden sect) must NOT lock NSFW via maskNsfw');
  assert.ok(m11.includes('else if (hasS && !hasT && revealed && pair.surface !== pair.revealedKey)'), 'HUD dedupe must promote single-key surface NPC when revealed');
  assert.ok(m14.includes('pairNpc && pairNpc.身份已揭晓 === true'), 'Fengwuzhi must check dual-identity pair key for revealed state');
  assert.ok(m04.includes('HUD_DUAL_PAIRS'), 'resolveUiNpcView must fall back to HUD_DUAL_PAIRS bidirectional lookup');
}

console.log(`[PASS] Card v${VERSION} + 26 Regexes + 10 TH Scripts + Shadow HUD + Sealed Scroll + Expandable NPCs + 绘绘遣流年_v${PRESET_FILE_VERSION} Preset all verified!`);
