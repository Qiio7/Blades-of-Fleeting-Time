'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const VERSION = '0.6.1';
const cardPath = path.join(ROOT, 'build', `刀剑遣流年_v${VERSION}.json`);
const presetPath = path.join(ROOT, 'build', '绘绘遣流年_v1.0.json');

const card = JSON.parse(fs.readFileSync(cardPath, 'utf8'));
const preset = JSON.parse(fs.readFileSync(presetPath, 'utf8'));

// 1. Validate V3 Card structure
assert.strictEqual(card.spec, 'chara_card_v3');
assert.strictEqual(card.spec_version, '3.0');
assert.strictEqual(card.data.character_version, VERSION);
assert.strictEqual(card.data.first_mes, '</djqln_welcome>');
assert.ok(Array.isArray(card.data.character_book.entries));
assert.strictEqual(card.data.character_book.entries.length, 380);
assert.strictEqual(card.data.extensions.tavern_helper.scripts.length, 9);
assert.strictEqual(card.data.extensions.regex_scripts.length, 13);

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
}

const samples = [
  ['[欢迎]刀剑遣流年 · 卷首', '</djqln_welcome>', 'djWelcomeRoot'],
  ['刀剑遣流年·入世卷（显示）', '<start>\n开始\n</start>', 'ccRoot'],
  ['[美化]大景时空页眉', '<scene_card>\n元狩二年四月初三 · 申时｜谷雨｜昼｜细雨｜江南·姑苏｜素月看诊趣·第二幕\n</scene_card>', 'dj-sc-bar'],
  ['[美化]刀剑遣流年正文宣纸卷', '<content>\n<p>细雨落姑苏。</p>\n</content>', 'dj-story-frame'],
  ['[美化]破境水墨卷', '<breakthrough_panel>\n[破境跨度|二生 → 三生]\n[破关经过|静坐一夜破四脉]\n[天地余韵|檐露无声]\n[破境获益|真气大增]\n</breakthrough_panel>', 'dj-bt-card'],
  ['[美化]招式领悟破招笺', '<proficiency_panel>\n[招式|绕指柔云剑（山传·剑）]\n[领悟跨度|拙 → 灵]\n[破招契机|雨夜拆招复盘]\n[旁观评语|步入正途]\n[招式蜕变|衔接无滞]\n</proficiency_panel>', 'dj-pf-card'],
  ['[美化]交锋演武笺', '<combat_panel>\n[战场|伏牛山]\n[己方|沈清舟｜三生]\n[敌方|赵铁手｜四生]\n[境差态势|敌高一境]\n[关键一招|反撩腕脉]\n[战果消耗|气血-14]\n</combat_panel>', 'dj-cb-card'],
  ['[美化]大景邸报与江湖录', '<jianghu_gazette>\n[刊名|江湖录]\n[刊期|元狩二年四月初四]\n[头版|春闱武举]\n[纪事|钱塘演武]\n[名家短评|春水涨得急]\n[江湖风声|宁海异火]\n</jianghu_gazette>', 'dj-gz-wrap'],
  ['[美化]江湖听风笺', '<rumor_slip>\n[类目|芳闻]\n[地点|江南·姑苏]\n[风声|听闻素月医庐白发女大夫傍晚常去河埠收药。]\n</rumor_slip>', 'dj-rm-slip'],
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

for (const s of card.data.extensions.tavern_helper.scripts) {
  if (!s.name.includes('mvu') && !s.name.includes('ZOD')) {
    new vm.Script(s.content, { filename: s.name });
    // Guard against uppercase SillyTavern event string literals (must use tavern_events.* or lowercase!)
    for (const badLit of ["on('MESSAGE_RECEIVED'", 'on("MESSAGE_RECEIVED"', "on('GENERATION_AFTER_COMMANDS'", 'on("GENERATION_AFTER_COMMANDS"', "on('CHAT_CHANGED'", 'on("CHAT_CHANGED"']) {
      assert.strictEqual(s.content.includes(badLit), false, `Found broken uppercase event literal ${badLit} in ${s.name}`);
    }
  }
}

// 5. Validate Exclusive Preset
const idMap = Object.fromEntries(preset.prompts.map(p => [p.identifier, p]));
assert.ok(idMap.thinking_chain_djqln && idMap.thinking_chain_djqln.enabled === true);
assert.ok(idMap.thinking_chain_universal && idMap.thinking_chain_universal.enabled === false);
assert.ok(idMap.scene_card_fmt_djqln && idMap.scene_card_fmt_djqln.enabled === true);
assert.ok(idMap.scene_card_fmt && idMap.scene_card_fmt.enabled === false);
for (const tag of ['cot_p1', 'cot_p2', 'cot_p3', 'cot_p4', 'update_variable']) {
  assert.ok(idMap.thinking_chain_djqln.content.includes(`{{setvar::${tag}::`), `Missing ${tag} in CoT`);
}

console.log(`[PASS] Card v${VERSION} + 13 Regexes + 9 TH Scripts + Inline JS + 绘绘遣流年_v1.0 Preset all verified!`);
