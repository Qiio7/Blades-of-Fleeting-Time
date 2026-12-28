#!/usr/bin/env node
/**
 * 《刀剑遣流年》Live 在线热更新发布与校验工具
 *
 * 用法：
 *   1. 首次建立种子版本（v3.1.0 建档并生成「已是最新版」签名清单）：
 *        node scripts/publish_update.mjs --init --notes "v3.1.0 首发 Live 底座"
 *   2. 以后每次发布热更新（自动递增 build、重新构建整卡、生成所有历史批次→最新版的签名差分补丁）：
 *        正式版通道：node scripts/publish_update.mjs --notes "修复xxx，新增xxx"
 *        Test 抢先版通道：node scripts/publish_update.mjs --channel test --notes "Test 抢先体验：xxx"
 *      若已手动构建好 build/刀剑遣流年_v*.json，可加 --no-build 跳过重新构建。
 *   3. 校验所有 updates/*.json 与 updates/test/*.json 签名与差分补丁往返完整性（含主角入世档案防覆盖测试）：
 *        node scripts/publish_update.mjs --verify
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const CFG_PATH = path.join(ROOT, 'data', 'live_update_config.json');
const PRIV_PATH = path.join(ROOT, 'keys', 'update_signing_private.pem');
const RELEASES_DIR = path.join(ROOT, 'releases');
const UPDATES_DIR = path.join(ROOT, 'updates');
const BUILD_DIR = path.join(ROOT, 'build');

const PROTECTED_KEYS = new Set([
  'id', 'uid', 'enabled', 'disabled', 'disable', 'data',
  '__proto__', 'prototype', 'constructor',
]);

const HUD_SCRIPT_NAME = '10 · 流年匣宋韵状态栏';

function isProtectedArchiveComment(comment) {
  const s = String(comment || '').trim();
  return s === '主角入世档案' || s.startsWith('主角入世档案·');
}

export function stableStringify(val) {
  return JSON.stringify(val, (_, v) => {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      return Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]]));
    }
    return v;
  });
}

export function sha256Hex(str) {
  return crypto.createHash('sha256').update(String(str), 'utf8').digest('hex');
}

function pick(obj, keys) {
  const out = {};
  for (const k of keys) {
    if (Object.prototype.hasOwnProperty.call(obj, k)) out[k] = obj[k];
  }
  return out;
}

function clone(x) {
  return JSON.parse(JSON.stringify(x));
}

export function v3EntryToWorldEntry(e, fallbackUid = 0) {
  const ext = e.extensions || {};
  return {
    uid: Number.isFinite(Number(e.id)) ? Number(e.id) : fallbackUid,
    key: Array.isArray(e.keys) ? e.keys : [],
    keysecondary: Array.isArray(e.secondary_keys) ? e.secondary_keys : [],
    comment: String(e.comment || ''),
    content: String(e.content || ''),
    constant: Boolean(e.constant),
    vectorized: Boolean(ext.vectorized),
    selective: e.selective !== false,
    selectiveLogic: Number(ext.selectiveLogic ?? 0),
    addMemo: true,
    order: Number(e.insertion_order ?? 100),
    position: Number(ext.position ?? (e.position === 'after_char' ? 1 : 0)),
    disable: e.enabled === false,
    excludeRecursion: Boolean(ext.exclude_recursion),
    preventRecursion: Boolean(ext.prevent_recursion),
    delayUntilRecursion: Boolean(ext.delay_until_recursion),
    probability: Number(ext.probability ?? 100),
    useProbability: ext.useProbability !== false,
    depth: Number(ext.depth ?? 4),
    group: String(ext.group ?? ''),
    groupOverride: Boolean(ext.group_override),
    groupWeight: Number(ext.group_weight ?? 100),
    scanDepth: ext.scan_depth ?? null,
    caseSensitive: ext.case_sensitive ?? null,
    matchWholeWords: ext.match_whole_words ?? null,
    useGroupScoring: Boolean(ext.use_group_scoring),
    automationId: String(ext.automation_id ?? ''),
    role: Number(ext.role ?? 0),
    sticky: Number(ext.sticky ?? 0),
    cooldown: Number(ext.cooldown ?? 0),
    delay: Number(ext.delay ?? 0),
    displayIndex: Number(ext.display_index ?? fallbackUid),
  };
}

function extractCardModel(cardJson) {
  const d = cardJson.data || cardJson;
  const ex = d.extensions || {};
  const scripts = (ex.tavern_helper && Array.isArray(ex.tavern_helper.scripts))
    ? ex.tavern_helper.scripts
    : [];
  const regex = Array.isArray(ex.regex_scripts) ? ex.regex_scripts : [];
  const entries = (d.character_book && Array.isArray(d.character_book.entries))
    ? d.character_book.entries
    : [];
  const world = {};
  entries.forEach((e, idx) => {
    const we = v3EntryToWorldEntry(e, idx);
    world[String(we.uid)] = we;
  });
  return {
    version: String(d.character_version || ''),
    scripts,
    regex,
    entries,
    world,
  };
}

function diffCollectionByKey(kind, oldArr, newArr, keyField, { skipProtectedArchive = false } = {}) {
  const ops = [];
  const oldMap = new Map();
  for (const row of oldArr) {
    const k = String(row[keyField] ?? '');
    if (!k) continue;
    if (skipProtectedArchive && isProtectedArchiveComment(k)) continue;
    oldMap.set(k, row);
  }
  const newMap = new Map();
  for (const row of newArr) {
    const k = String(row[keyField] ?? '');
    if (!k) continue;
    if (skipProtectedArchive && isProtectedArchiveComment(k)) continue;
    newMap.set(k, row);
  }

  for (const [k, newRow] of newMap.entries()) {
    const oldRow = oldMap.get(k);
    if (!oldRow) {
      ops.push({
        kind,
        op: 'upsert',
        [keyField]: k,
        before: null,
        value: clone(newRow),
      });
    } else {
      const changedKeys = [];
      for (const field of Object.keys(newRow)) {
        if (PROTECTED_KEYS.has(field)) continue;
        if (stableStringify(oldRow[field]) !== stableStringify(newRow[field])) {
          changedKeys.push(field);
        }
      }
      if (changedKeys.length > 0) {
        const oldSub = pick(oldRow, changedKeys);
        const newSub = pick(newRow, changedKeys);
        ops.push({
          kind,
          op: 'upsert',
          [keyField]: k,
          before: sha256Hex(stableStringify(oldSub)),
          value: clone(newSub),
        });
      }
    }
  }

  for (const [k, oldRow] of oldMap.entries()) {
    if (!newMap.has(k)) {
      const checkKeys = Object.keys(oldRow).filter((f) => !PROTECTED_KEYS.has(f));
      ops.push({
        kind,
        op: 'delete',
        [keyField]: k,
        before: sha256Hex(stableStringify(pick(oldRow, checkKeys))),
      });
    }
  }
  return ops;
}

export function buildDiffPatch(oldCardJson, newCardJson) {
  const oldM = extractCardModel(oldCardJson);
  const newM = extractCardModel(newCardJson);
  const ops = [];

  if (oldM.version !== newM.version && newM.version) {
    ops.push({
      kind: 'meta',
      op: 'upsert',
      id: 'character_version',
      before: sha256Hex(stableStringify({ character_version: oldM.version })),
      value: { character_version: newM.version },
    });
  }

  ops.push(...diffCollectionByKey('scripts', oldM.scripts, newM.scripts, 'id'));
  ops.push(...diffCollectionByKey('regex', oldM.regex, newM.regex, 'id'));
  ops.push(...diffCollectionByKey('entries', oldM.entries, newM.entries, 'comment', { skipProtectedArchive: true }));
  ops.push(...diffCollectionByKey(
    'world',
    Object.values(oldM.world),
    Object.values(newM.world),
    'comment',
    { skipProtectedArchive: true },
  ));
  return ops;
}

/**
 * Pure reference applier (mirrors client-side logic in hud_liunianxia.js 1:1)
 * Used by --verify and automated tests.
 */
export function applyDiffPatch(snapshot, patchOps, { forceConflict = false, skipConflict = false } = {}) {
  const next = clone(snapshot);
  const conflicts = [];

  for (const op of patchOps) {
    if (op.kind === 'meta') {
      if (op.value && typeof op.value.character_version === 'string') {
        next.card.character_version = op.value.character_version;
      }
      continue;
    }
    if (op.kind === 'world' && !next.book) continue;
    if ((op.kind === 'entries' || op.kind === 'world') && isProtectedArchiveComment(op.comment)) {
      continue;
    }

    const isWorld = op.kind === 'world';
    const keyField = (op.kind === 'scripts' || op.kind === 'regex') ? 'id' : 'comment';
    const targetKey = String(op[keyField] ?? '');
    let list;
    if (op.kind === 'scripts') list = next.card.extensions.tavern_helper.scripts;
    else if (op.kind === 'regex') list = next.card.extensions.regex_scripts;
    else if (op.kind === 'entries') list = next.card.character_book.entries;
    else if (op.kind === 'world') list = next.book.entries;
    else throw new Error(`Unsupported patch kind: ${op.kind}`);

    const entriesList = Array.isArray(list)
      ? list.map((row, i) => [i, row])
      : Object.entries(list);
    const hits = entriesList.filter(([, row]) => row && String(row[keyField] ?? '') === targetKey);

    if (op.op === 'delete') {
      if (!hits.length) continue;
      const [slotKey, row] = hits[0];
      const checkKeys = Object.keys(row).filter((f) => !PROTECTED_KEYS.has(f));
      const curHash = sha256Hex(stableStringify(pick(row, checkKeys)));
      if (op.before && curHash !== op.before && !forceConflict) {
        if (skipConflict) continue;
        conflicts.push(row.comment || row.name || row.scriptName || targetKey);
        continue;
      }
      if (Array.isArray(list)) list.splice(slotKey, 1);
      else delete list[slotKey];
      continue;
    }

    // op === 'upsert'
    if (op.before === null) {
      if (hits.length > 0) {
        // Already exists locally -> treat as conflict unless already identical
        const row = hits[0][1];
        const cmpKeys = Object.keys(op.value).filter((f) => !PROTECTED_KEYS.has(f));
        if (stableStringify(pick(row, cmpKeys)) !== stableStringify(pick(op.value, cmpKeys))) {
          if (forceConflict) Object.assign(row, pick(op.value, cmpKeys));
          else if (!skipConflict) conflicts.push(row.comment || row.name || row.scriptName || targetKey);
        }
        continue;
      }
      const fresh = clone(op.value);
      if (op.kind === 'entries') {
        const maxId = list.reduce((m, x) => Math.max(m, Number.isFinite(Number(x?.id)) ? Number(x.id) : -1), -1);
        fresh.id = maxId + 1;
        list.push(fresh);
      } else if (isWorld) {
        const maxUid = Object.values(list).reduce((m, x) => Math.max(m, Number.isFinite(Number(x?.uid)) ? Number(x.uid) : -1), -1);
        const nextUid = maxUid + 1;
        fresh.uid = nextUid;
        list[String(nextUid)] = fresh;
      } else {
        list.push(fresh);
      }
    } else {
      if (hits.length !== 1) {
        if (skipConflict) continue;
        if (forceConflict && hits.length === 0 && op.value) {
          // Cannot safely recreate partial diff without full row; skip gracefully
          continue;
        }
        conflicts.push(targetKey);
        continue;
      }
      const row = hits[0][1];
      const keys = Object.keys(op.value || {});
      if (keys.some((k) => PROTECTED_KEYS.has(k))) {
        throw new Error(`Patch attempted to overwrite protected key in ${op.kind}/${targetKey}`);
      }
      const curSub = stableStringify(pick(row, keys));
      const newSub = stableStringify(op.value);
      if (curSub !== newSub) {
        if (sha256Hex(curSub) !== op.before && !forceConflict) {
          if (skipConflict) continue;
          conflicts.push(row.comment || row.name || row.scriptName || targetKey);
          continue;
        }
        Object.assign(row, clone(op.value));
      }
    }
  }
  return { next, conflicts };
}

function loadConfig() {
  return JSON.parse(fs.readFileSync(CFG_PATH, 'utf8'));
}

function loadPrivateKey() {
  if (!fs.existsSync(PRIV_PATH)) {
    throw new Error(`Missing signing private key: ${PRIV_PATH}`);
  }
  return fs.readFileSync(PRIV_PATH, 'utf8');
}

function signManifest(payloadObj, privPem) {
  const payload = JSON.stringify(payloadObj);
  const sig = crypto.sign('sha256', Buffer.from(payload, 'utf8'), {
    key: privPem,
    dsaEncoding: 'ieee-p1363',
  }).toString('base64');
  return { payload, signature: sig };
}

function verifyManifestSignature(manifest, expectedPubB64) {
  const pubObj = crypto.createPublicKey({
    key: Buffer.from(expectedPubB64, 'base64'),
    format: 'der',
    type: 'spki',
  });
  return crypto.verify(
    'sha256',
    Buffer.from(manifest.payload, 'utf8'),
    { key: pubObj, dsaEncoding: 'ieee-p1363' },
    Buffer.from(manifest.signature, 'base64'),
  );
}

function nextBuildNumber(curBuild) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const todayBase = Number(`${y}${m}${d}01`);
  return Math.max(todayBase, Number(curBuild || 0) + 1);
}

function findCurrentBuiltCard(version) {
  const exact = path.join(BUILD_DIR, `刀剑遣流年_v${version}.json`);
  if (fs.existsSync(exact)) return exact;
  const candidates = fs.readdirSync(BUILD_DIR)
    .filter((f) => /^刀剑遣流年_v[\d.]+\.json$/.test(f))
    .map((f) => ({ f, mt: fs.statSync(path.join(BUILD_DIR, f)).mtimeMs }))
    .sort((a, b) => b.mt - a.mt);
  if (!candidates.length) throw new Error('No built card found in build/');
  return path.join(BUILD_DIR, candidates[0].f);
}

function parseReleaseFileName(fname) {
  const m = fname.match(/^(\d{10})_v([\d.]+)\.json$/);
  if (!m) return null;
  return { build: Number(m[1]), version: m[2], file: fname };
}

function runPythonBuild() {
  const py = process.env.PYTHON || 'C:\\Users\\Qiio7\\AppData\\Local\\Python\\bin\\python.exe';
  const pyBin = fs.existsSync(py) ? py : 'python';
  execFileSync(pyBin, ['-X', 'utf8', path.join(ROOT, 'scripts', 'build_worldbook.py')], { cwd: ROOT, stdio: 'inherit' });
  execFileSync(pyBin, ['-X', 'utf8', path.join(ROOT, 'scripts', 'build_card_v3.py')], { cwd: ROOT, stdio: 'inherit' });
}

function verifyChannelDir(dir, channelName, cfg, relByBuild) {
  const manifests = fs.readdirSync(dir).filter((f) => /^\d{10}\.json$/.test(f));
  if (!manifests.length) return { manifests: 0, checkedPatches: 0 };

  let checkedPatches = 0;
  for (const mf of manifests) {
    const man = JSON.parse(fs.readFileSync(path.join(dir, mf), 'utf8'));
    if (!verifyManifestSignature(man, cfg.publicKeySpki)) {
      throw new Error(`Invalid ECDSA signature in ${path.relative(ROOT, path.join(dir, mf))}`);
    }
    const p = JSON.parse(man.payload);
    const actualCh = p.channel || 'stable';
    if (p.product !== cfg.product || p.key !== cfg.publicKeySpki || actualCh !== channelName) {
      throw new Error(`Manifest metadata/channel mismatch in ${path.relative(ROOT, path.join(dir, mf))}`);
    }
    if (p.to > p.from) {
      const patchFile = path.join(dir, `${p.from}-${p.to}.json`);
      const patchText = fs.readFileSync(patchFile, 'utf8');
      if (sha256Hex(patchText) !== p.sha256) {
        throw new Error(`SHA-256 mismatch for ${path.relative(ROOT, patchFile)}`);
      }
      const ops = JSON.parse(patchText);
      const oldCard = relByBuild.get(p.from);
      const newCard = relByBuild.get(p.to);
      if (oldCard && newCard) {
        const oldM = extractCardModel(oldCard);
        const newM = extractCardModel(newCard);
        // Inject a synthetic player personal archive entry to prove it survives untouched
        const sentinelArchive = {
          uid: 9999,
          comment: '主角入世档案·测试侠客',
          content: '<主角入世档案>\n姓名：测试侠客\n</主角入世档案>',
          constant: true,
          disable: false,
          key: [],
          keysecondary: [],
        };
        const snap = {
          card: {
            character_version: oldM.version,
            extensions: {
              regex_scripts: clone(oldM.regex),
              tavern_helper: { scripts: clone(oldM.scripts) },
            },
            character_book: { entries: clone(oldM.entries) },
          },
          book: { entries: { ...clone(oldM.world), '9999': clone(sentinelArchive) } },
        };
        const { next, conflicts } = applyDiffPatch(snap, ops);
        if (conflicts.length) {
          throw new Error(`Unexpected conflicts applying [${channelName}] ${p.from}->${p.to}: ${conflicts.join(', ')}`);
        }
        if (stableStringify(next.book.entries['9999']) !== stableStringify(sentinelArchive)) {
          throw new Error(`Personal archive sentinel was modified during [${channelName}] ${p.from}->${p.to}!`);
        }
        const hud = next.card.extensions.tavern_helper.scripts.find((x) => x.name === HUD_SCRIPT_NAME);
        if (!hud || !hud.content.includes(cfg.publicKeySpki) || !hud.content.includes(`"build":${p.to}`)) {
          throw new Error(`Anti-brick check failed for target build ${p.to}`);
        }
        if (next.card.character_version !== newM.version) {
          throw new Error(`Version mismatch after patch: ${next.card.character_version} vs ${newM.version}`);
        }
        checkedPatches++;
      }
    }
  }
  return { manifests: manifests.length, checkedPatches };
}

function verifyAll() {
  const cfg = loadConfig();
  if (!fs.existsSync(UPDATES_DIR)) throw new Error('updates/ directory not found');
  const relFiles = fs.existsSync(RELEASES_DIR)
    ? fs.readdirSync(RELEASES_DIR).map(parseReleaseFileName).filter(Boolean)
    : [];
  const relByBuild = new Map(relFiles.map((r) => [r.build, JSON.parse(fs.readFileSync(path.join(RELEASES_DIR, r.file), 'utf8'))]));

  const stableRes = verifyChannelDir(UPDATES_DIR, 'stable', cfg, relByBuild);
  if (!stableRes.manifests) throw new Error('No signed manifests in updates/');

  const testDir = path.join(UPDATES_DIR, 'test');
  const testRes = fs.existsSync(testDir)
    ? verifyChannelDir(testDir, 'test', cfg, relByBuild)
    : { manifests: 0, checkedPatches: 0 };

  console.log(
    `[PASS] Verified stable(${stableRes.manifests} manifests, ${stableRes.checkedPatches} patches)`
    + (testRes.manifests ? ` + test(${testRes.manifests} manifests, ${testRes.checkedPatches} patches)` : '')
    + ' — personal archive shield & anti-brick checks intact.',
  );
}

function pruneObsoletePatches(dir) {
  if (!fs.existsSync(dir)) return { removed: 0, freedBytes: 0 };
  const manifests = fs.readdirSync(dir).filter((f) => /^\d{10}\.json$/.test(f));
  const keepSet = new Set();
  for (const mf of manifests) {
    try {
      const man = JSON.parse(fs.readFileSync(path.join(dir, mf), 'utf8'));
      const p = JSON.parse(man.payload);
      if (p && Number(p.to) > Number(p.from)) {
        keepSet.add(`${p.from}-${p.to}.json`);
      }
    } catch {
      // Skip unreadable manifests; verifyAll() will catch corruption.
    }
  }
  const patches = fs.readdirSync(dir).filter((f) => /^\d{10}-\d{10}\.json$/.test(f));
  let removed = 0;
  let freedBytes = 0;
  for (const pf of patches) {
    if (!keepSet.has(pf)) {
      const full = path.join(dir, pf);
      freedBytes += fs.statSync(full).size;
      fs.unlinkSync(full);
      removed++;
    }
  }
  if (removed > 0) {
    console.log(`[PRUNE] ${path.relative(ROOT, dir) || 'updates'}/ removed ${removed} obsolete intermediate patches (${(freedBytes / 1048576).toFixed(1)} MB freed).`);
  }
  return { removed, freedBytes };
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--verify')) {
    verifyAll();
    return;
  }
  if (args.includes('--prune')) {
    const r1 = pruneObsoletePatches(UPDATES_DIR);
    const r2 = pruneObsoletePatches(path.join(UPDATES_DIR, 'test'));
    verifyAll();
    console.log(`[PRUNE] Total removed: ${r1.removed + r2.removed} files (${((r1.freedBytes + r2.freedBytes) / 1048576).toFixed(1)} MB freed).`);
    return;
  }

  const isInit = args.includes('--init');
  const noBuild = args.includes('--no-build');
  const notesIdx = args.indexOf('--notes');
  const notes = notesIdx >= 0 && args[notesIdx + 1] ? args[notesIdx + 1] : '';
  const chIdx = args.indexOf('--channel');
  const channel = chIdx >= 0 && args[chIdx + 1] ? String(args[chIdx + 1]).trim().toLowerCase() : 'stable';
  if (channel !== 'stable' && channel !== 'test') {
    throw new Error(`Unsupported --channel "${channel}". Allowed values: stable, test`);
  }
  const targetDir = channel === 'test' ? path.join(UPDATES_DIR, 'test') : UPDATES_DIR;

  const cfg = loadConfig();
  const privPem = loadPrivateKey();

  if (!isInit) {
    cfg.build = nextBuildNumber(cfg.build);
    fs.writeFileSync(CFG_PATH, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
    console.log(`[BUMP] live_update_config.json build -> ${cfg.build} (channel=${channel})`);
  }

  if (!noBuild) {
    runPythonBuild();
  }

  const cardPath = findCurrentBuiltCard(cfg.version);
  const newCard = JSON.parse(fs.readFileSync(cardPath, 'utf8'));
  const cardVersion = String((newCard.data && newCard.data.character_version) || cfg.version);
  if (cardVersion && cardVersion !== cfg.version) {
    cfg.version = cardVersion;
    fs.writeFileSync(CFG_PATH, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  }

  // Anti-brick self check on the newly built card
  const hudScript = ((newCard.data?.extensions?.tavern_helper?.scripts) || []).find((s) => s.name === HUD_SCRIPT_NAME);
  if (!hudScript || !hudScript.content.includes(cfg.publicKeySpki) || !hudScript.content.includes(`"build":${cfg.build}`)) {
    throw new Error(`Built card HUD script is missing build=${cfg.build} or publicKeySpki. Run without --no-build so build_card_v3.py injects the latest config.`);
  }

  fs.mkdirSync(RELEASES_DIR, { recursive: true });
  fs.mkdirSync(targetDir, { recursive: true });

  const relDest = path.join(RELEASES_DIR, `${cfg.build}_v${cfg.version}.json`);
  fs.writeFileSync(relDest, JSON.stringify(newCard, null, 2), 'utf8');
  console.log(`[ARCHIVE] Saved release snapshot -> ${path.relative(ROOT, relDest)}`);

  const nowIso = new Date().toISOString();
  const selfPayload = {
    product: cfg.product,
    channel,
    key: cfg.publicKeySpki,
    from: cfg.build,
    to: cfg.build,
    toVersion: cfg.version,
    sha256: sha256Hex('[]'),
    notes: notes || `当前已是${channel === 'test' ? 'Test 抢先版' : '正式版'}最新 v${cfg.version}`,
    publishedAt: nowIso,
  };
  const selfMan = signManifest(selfPayload, privPem);
  fs.writeFileSync(path.join(targetDir, `${cfg.build}.json`), JSON.stringify(selfMan, null, 2) + '\n', 'utf8');

  const allReleases = fs.readdirSync(RELEASES_DIR)
    .map(parseReleaseFileName)
    .filter(Boolean)
    .sort((a, b) => a.build - b.build);

  let generated = 0;
  for (const rel of allReleases) {
    if (rel.build >= cfg.build) continue;
    const oldCard = JSON.parse(fs.readFileSync(path.join(RELEASES_DIR, rel.file), 'utf8'));
    const ops = buildDiffPatch(oldCard, newCard);
    const patchText = JSON.stringify(ops);
    const patchSha = sha256Hex(patchText);
    const patchName = `${rel.build}-${cfg.build}.json`;
    fs.writeFileSync(path.join(targetDir, patchName), patchText, 'utf8');

    const manPayload = {
      product: cfg.product,
      channel,
      key: cfg.publicKeySpki,
      from: rel.build,
      to: cfg.build,
      toVersion: cfg.version,
      sha256: patchSha,
      patchSize: Buffer.byteLength(patchText, 'utf8'),
      opCount: ops.length,
      notes: notes || `升级至${channel === 'test' ? ' Test 抢先版' : ''} v${cfg.version}（批次 ${cfg.build}）`,
      publishedAt: nowIso,
    };
    const signed = signManifest(manPayload, privPem);
    fs.writeFileSync(path.join(targetDir, `${rel.build}.json`), JSON.stringify(signed, null, 2) + '\n', 'utf8');
    console.log(`[PATCH:${channel}] ${rel.build} (v${rel.version}) -> ${cfg.build} (v${cfg.version}): ${ops.length} ops, ${(Buffer.byteLength(patchText) / 1024).toFixed(1)} KB`);
    generated++;
  }

  fs.writeFileSync(
    path.join(targetDir, 'latest.json'),
    JSON.stringify({ product: cfg.product, channel, build: cfg.build, version: cfg.version, notes, publishedAt: nowIso }, null, 2) + '\n',
    'utf8',
  );

  pruneObsoletePatches(targetDir);
  verifyAll();
  console.log(`\n[DONE] Live update [${channel}] build=${cfg.build} (v${cfg.version}) ready (${generated} diff patches generated in ${path.relative(ROOT, targetDir)}/).`);
  console.log('Upload `updates/` folder to Cloudflare R2 (`https://img.qiioseven7.kdns.fr/updates/`) and/or push `updates/` to GitHub.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
