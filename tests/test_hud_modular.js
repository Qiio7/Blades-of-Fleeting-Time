'use strict';

const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HUD_DIR = path.join(ROOT, 'src', 'frontend', 'hud');
const HUD_BUNDLE = path.join(ROOT, 'src', 'frontend', 'hud_liunianxia.js');
const BUILD_CARD = path.join(ROOT, 'scripts', 'build_card_v3.py');
const PY_WIN = 'C:\\Users\\Qiio7\\AppData\\Local\\Python\\bin\\python.exe';
const PY_BIN = fs.existsSync(PY_WIN) ? PY_WIN : 'python';

// 1. All 16 modular HUD files exist and are non-empty
const parts = fs.readdirSync(HUD_DIR).filter((f) => f.endsWith('.js')).sort();
assert.strictEqual(parts.length, 16, `Expected 16 modular HUD parts, found ${parts.length}`);
for (const p of parts) {
  const sz = fs.statSync(path.join(HUD_DIR, p)).size;
  assert.ok(sz > 5000, `HUD module ${p} unexpectedly small (${sz} bytes)`);
}

// 2. Bundler --check confirms src/frontend/hud_liunianxia.js matches src/frontend/hud/* 100%
const checkOut = execFileSync(PY_BIN, ['-X', 'utf8', path.join(ROOT, 'scripts', 'build_hud.py'), '--check'], {
  cwd: ROOT,
  encoding: 'utf8',
});
assert.ok(checkOut.includes('[PASS] HUD bundle in sync'), `Unexpected build_hud.py --check output: ${checkOut}`);

// 3. Bundled HUD passes Node syntax check
execFileSync(process.execPath, ['--check', HUD_BUNDLE], { cwd: ROOT });

// 4. Lazy-render & DOM-cleanup optimizations are present in bundle
const hudSrc = fs.readFileSync(HUD_BUNDLE, 'utf8');
assert.ok(hudSrc.includes('const forgeOpen = Boolean('), 'Missing lazy forgeOpen render guard');
assert.ok(hudSrc.includes('const drawerOpen = Boolean('), 'Missing lazy drawerOpen render guard');
assert.ok(hudSrc.includes('if (forgeOpen || drawerOpen) bindEvents();'), 'bindEvents must skip when both panels are closed');
assert.ok(hudSrc.includes('function closeForge()'), 'Missing closeForge DOM cleanup helper');

// 5. build_card_v3.py auto-bundles HUD before reading hud_liunianxia.js
const buildCardSrc = fs.readFileSync(BUILD_CARD, 'utf8');
assert.ok(buildCardSrc.includes('from build_hud import build_hud') && buildCardSrc.includes('build_hud()'), 'build_card_v3.py must auto-bundle modular HUD');

console.log(`PASS test_hud_modular.js (${parts.length} modules synced, syntax valid, lazy-render & auto-bundle wired)`);
