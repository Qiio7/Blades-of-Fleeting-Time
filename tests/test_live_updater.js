#!/usr/bin/env node
/**
 * Unit & integration tests for 《刀剑遣流年》Live Online Updater:
 * 1. Card embedding & anti-brick markers
 * 2. Pure-JS SHA-256 parity with Node crypto (for LAN HTTP fallback)
 * 3. WebCrypto ECDSA P-256 signature verification parity
 * 4. Differential patch round-trip:
 *    - Personal archive (`主角入世档案·沈清舟`) & custom user WB entries 100% untouched
 *    - User's `disable`/`enabled` switches preserved
 *    - New official entries allocate collision-free UIDs
 *    - Hand-edited official entries raise conflicts, and support skip/force modes
 */
const assert = require('node:assert');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..');

async function main() {
  const pubMod = await import(pathToFileURL(path.join(ROOT, 'scripts', 'publish_update.mjs')).href);
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'live_update_config.json'), 'utf8'));
  const card = JSON.parse(fs.readFileSync(path.join(ROOT, 'build', `刀剑遣流年_v${cfg.version}.json`), 'utf8'));
  const hud = card.data.extensions.tavern_helper.scripts.find((s) => s.name === '10 · 流年匣宋韵状态栏');

  // 1. Verify card HUD injection & anti-brick markers
  assert.ok(hud && hud.content, 'HUD script missing in built card');
  assert.strictEqual(hud.content.includes('__DATA_LIVE_UPDATE_JSON__'), false, 'Unresolved __DATA_LIVE_UPDATE_JSON__ token');
  assert.ok(hud.content.includes('__DJQLN_LIVE_UPDATER__'), 'Missing __DJQLN_LIVE_UPDATER__ marker');
  assert.ok(hud.content.includes(cfg.publicKeySpki), 'HUD missing ECDSA public key');
  assert.ok(hud.content.includes(`"build":${cfg.build}`), 'HUD missing current build number');
  assert.ok(hud.content.includes('djhCheckUpdateBtn') && hud.content.includes('djhUpdBack'), 'HUD missing update button/modal');
  assert.ok(hud.content.includes('djqln_update_channel_v1') && hud.content.includes('Test 抢先版'), 'HUD missing dual-channel (stable/test) toggle');
  assert.ok(hud.content.includes('djhOnboardBack') && hud.content.includes('djqln_upd_guide_ack_v1'), 'HUD missing first-open update guide modal');
  const welcomeRx = card.data.extensions.regex_scripts.find((r) => r.scriptName && r.scriptName.includes('卷首'));
  assert.ok(welcomeRx && !welcomeRx.replaceString.includes("slash('/swipe 1')"), 'Welcome page must NOT invoke unsupported /swipe 1 slash command');
  const rdToolsMatch = hud.content.match(/<div class="djh-rd-tools">[\s\S]*?<\/div>/);
  assert.ok(rdToolsMatch && !rdToolsMatch[0].includes('djhCheckUpdateBtn'), 'djhCheckUpdateBtn should be moved OUT of Reading Settings (.djh-rd-tools)');
  const brandMatch = hud.content.match(/<div class="djh-f-brand">[\s\S]*?<\/div>/);
  assert.ok(brandMatch && brandMatch[0].includes('djhCheckUpdateBtn'), 'djhCheckUpdateBtn should live inside top-bar .djh-f-brand');

  // 2. Verify embedded pure-JS sha256Js matches Node crypto SHA-256
  const mSha = hud.content.match(/function sha256Js\(str\)\s*\{[\s\S]*?\n    \}/);
  assert.ok(mSha, 'Could not extract sha256Js from HUD');
  const ctx = vm.createContext({ TextEncoder, Uint8Array, Uint32Array, DataView, Math });
  vm.runInContext(mSha[0] + '\nthis.sha256Js = sha256Js;', ctx);
  for (const sample of ['', 'abc', '刀剑遣流年 · 十二州在线热更新测试', JSON.stringify({ a: 1, b: '主角入世档案·沈清舟' })]) {
    const expected = crypto.createHash('sha256').update(sample, 'utf8').digest('hex');
    const actual = ctx.sha256Js(sample);
    assert.strictEqual(actual, expected, `sha256Js mismatch for sample: ${sample}`);
  }

  // 3. Verify seed manifest in updates/{build}.json (or updates/test/{build}.json when latest build is on Test channel)
  const stableManPath = path.join(ROOT, 'updates', `${cfg.build}.json`);
  const testManPath = path.join(ROOT, 'updates', 'test', `${cfg.build}.json`);
  const manPath = fs.existsSync(stableManPath) ? stableManPath : testManPath;
  assert.ok(fs.existsSync(manPath), `Missing seed manifest: ${stableManPath} or ${testManPath}`);
  const man = JSON.parse(fs.readFileSync(manPath, 'utf8'));
  const subtle = crypto.webcrypto.subtle;
  const spkiBytes = Uint8Array.from(Buffer.from(cfg.publicKeySpki, 'base64'));
  const sigBytes = Uint8Array.from(Buffer.from(man.signature, 'base64'));
  const pubKey = await subtle.importKey('spki', spkiBytes, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const verified = await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pubKey, sigBytes, new TextEncoder().encode(man.payload));
  assert.strictEqual(verified, true, 'WebCrypto ECDSA verification failed for seed manifest');

  // 4. Differential patch round-trip + personal archive shield + toggle preservation + conflict handling
  const vNext = JSON.parse(JSON.stringify(card));
  vNext.data.character_version = '3.1.1';
  const nextHud = vNext.data.extensions.tavern_helper.scripts.find((s) => s.name === '10 · 流年匣宋韵状态栏');
  nextHud.content = nextHud.content.replace(`"build":${cfg.build}`, `"build":${cfg.build + 1}`);
  // Modify an existing official WB entry + add a brand new official WB entry
  const targetWb = vNext.data.character_book.entries.find((e) => e.comment === '规则_战力与交锋');
  assert.ok(targetWb, 'Missing 规则_战力与交锋');
  targetWb.content += '\n# v3.1.1 hotfix line';
  vNext.data.character_book.entries.push({
    ...JSON.parse(JSON.stringify(targetWb)),
    id: 99999,
    comment: '规则_热更新测试新条目',
    content: '新版本增量追加的世界书条目',
  });

  const patchOps = pubMod.buildDiffPatch(card, vNext);
  assert.ok(patchOps.length >= 4, `Expected >=4 diff ops, got ${patchOps.length}`);

  // Build player's local snapshot WITH personal archive, custom entry, AND a toggled-off official entry
  const worldEntries = {};
  card.data.character_book.entries.forEach((e, idx) => {
    const we = pubMod.v3EntryToWorldEntry(e, idx);
    if (we.comment === '规则_战力与交锋') we.disable = true; // user toggled off
    worldEntries[String(we.uid)] = we;
  });
  const playerArchive = {
    uid: 8888,
    comment: '主角入世档案·沈清舟',
    content: '<主角入世档案>\n姓名：沈清舟\n门派：真武\n</主角入世档案>',
    constant: true,
    disable: false,
    key: [],
    keysecondary: [],
  };
  const playerCustom = {
    uid: 8889,
    comment: '玩家自建随笔',
    content: '我自己写的江湖笔记',
    constant: false,
    disable: false,
    key: ['笔记'],
    keysecondary: [],
  };
  worldEntries['8888'] = JSON.parse(JSON.stringify(playerArchive));
  worldEntries['8889'] = JSON.parse(JSON.stringify(playerCustom));

  const playerSnap = {
    card: {
      character_version: card.data.character_version,
      extensions: {
        regex_scripts: JSON.parse(JSON.stringify(card.data.extensions.regex_scripts)),
        tavern_helper: { scripts: JSON.parse(JSON.stringify(card.data.extensions.tavern_helper.scripts)) },
      },
      character_book: { entries: JSON.parse(JSON.stringify(card.data.character_book.entries)) },
    },
    book: { entries: worldEntries },
  };

  // Apply clean patch
  const { next, conflicts } = pubMod.applyDiffPatch(playerSnap, patchOps);
  assert.strictEqual(conflicts.length, 0, `Unexpected conflicts: ${conflicts}`);
  assert.strictEqual(next.card.character_version, '3.1.1');
  // Personal archive & custom entry 100% untouched!
  assert.deepStrictEqual(next.book.entries['8888'], playerArchive, '主角入世档案 must be 100% untouched');
  assert.deepStrictEqual(next.book.entries['8889'], playerCustom, 'Custom user entry must be 100% untouched');
  // User's disable toggle preserved while content updated!
  const updatedCombatWb = Object.values(next.book.entries).find((x) => x.comment === '规则_战力与交锋');
  assert.strictEqual(updatedCombatWb.disable, true, 'User disable toggle must be preserved');
  assert.ok(updatedCombatWb.content.includes('# v3.1.1 hotfix line'), 'Official entry content must be updated');
  // New official entry added with collision-free UID (> 8889)
  const newWb = Object.values(next.book.entries).find((x) => x.comment === '规则_热更新测试新条目');
  assert.ok(newWb && newWb.uid > 8889, 'New entry must allocate collision-free UID above user entries');

  // Verify conflict detection + skipConflict + forceConflict when user hand-edited official content
  const editedSnap = JSON.parse(JSON.stringify(playerSnap));
  const editedEntry = Object.values(editedSnap.book.entries).find((x) => x.comment === '规则_战力与交锋');
  editedEntry.content += '\n# 玩家自己改的战斗规则';
  const rAsk = pubMod.applyDiffPatch(editedSnap, patchOps);
  assert.ok(rAsk.conflicts.includes('规则_战力与交锋'), 'Must detect hand-edited official entry conflict');
  const rSkip = pubMod.applyDiffPatch(editedSnap, patchOps, { skipConflict: true });
  assert.strictEqual(rSkip.conflicts.length, 0);
  const skippedRow = Object.values(rSkip.next.book.entries).find((x) => x.comment === '规则_战力与交锋');
  assert.ok(skippedRow.content.includes('# 玩家自己改的战斗规则'), 'skipConflict must preserve player edit');
  const rForce = pubMod.applyDiffPatch(editedSnap, patchOps, { forceConflict: true });
  const forcedRow = Object.values(rForce.next.book.entries).find((x) => x.comment === '规则_战力与交锋');
  assert.ok(forcedRow.content.includes('# v3.1.1 hotfix line') && !forcedRow.content.includes('玩家自己改的'), 'forceConflict must sync official content');

  console.log('[PASS] test_live_updater.js: ECDSA-P256 WebCrypto verify, pure-JS SHA-256, diff patch, personal archive shield, toggle preservation & conflict modes all verified!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
