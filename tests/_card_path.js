'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function resolveLatestCardPath() {
  const buildDir = path.join(ROOT, 'build');
  const cfgPath = path.join(ROOT, 'data', 'live_update_config.json');
  if (fs.existsSync(cfgPath)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      const ver = String(cfg.version || '').trim();
      if (ver) {
        const p = path.join(buildDir, `刀剑遣流年_v${ver}.json`);
        if (fs.existsSync(p)) return { cardPath: p, version: ver };
      }
    } catch (_) {}
  }
  const candidates = fs.existsSync(buildDir)
    ? fs.readdirSync(buildDir)
      .filter((f) => /^刀剑遣流年_v[\d.]+\.json$/.test(f))
      .map((f) => ({ f, mt: fs.statSync(path.join(buildDir, f)).mtimeMs }))
      .sort((a, b) => b.mt - a.mt)
    : [];
  if (!candidates.length) {
    throw new Error('No built card found under build/刀剑遣流年_v*.json');
  }
  const m = candidates[0].f.match(/^刀剑遣流年_v([\d.]+)\.json$/);
  return {
    cardPath: path.join(buildDir, candidates[0].f),
    version: m ? m[1] : '',
  };
}

module.exports = { resolveLatestCardPath };
