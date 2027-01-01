  // ── 丹青人物立绘解析器（Cloudflare R2 + GitHub 4 镜像容灾 + 分场景槽位 + 情缘/好感私密秘卷）──
  const CG_CFG_KEY = 'djqln_cg_cfg_v1';
  const DEFAULT_MIRRORS = [
    'https://fastly.jsdelivr.net/gh/{owner}/{repo}@{branch}/{basePath}/{file}',
    'https://testingcf.jsdelivr.net/gh/{owner}/{repo}@{branch}/{basePath}/{file}',
    'https://cdn.jsdelivr.net/gh/{owner}/{repo}@{branch}/{basePath}/{file}',
    'https://raw.githubusercontent.com/{owner}/{repo}/{branch}/{basePath}/{file}'
  ];
  const cgState = {
    manifest: null,
    manifestLoading: false,
    manifestLoadedKey: '',
    variantIdx: new Map(),
    nsfwVariantIdx: new Map(),
    nsfwMode: new Set()
  };

  function extractPortraitFiles(entry, key) {
    if (!entry) return [];
    if (typeof entry === 'string') return [entry];
    if (Array.isArray(entry)) return entry.filter(x => typeof x === 'string' && x.trim());
    if (typeof entry === 'object') {
      if (Array.isArray(entry.urls) && entry.urls.length) return entry.urls.filter(x => typeof x === 'string' && x.trim());
      if (Array.isArray(entry.files) && entry.files.length) return entry.files.filter(x => typeof x === 'string' && x.trim());
      const single = entry.url || entry.file || (entry.ext ? `${key}.${entry.ext}` : '');
      return single ? [single] : [];
    }
    return [];
  }

  function extractPortraitNsfwFiles(entry) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return [];
    return Array.isArray(entry.nsfwFiles) ? entry.nsfwFiles.filter(x => typeof x === 'string' && x.trim()) : [];
  }

  function countPortraitStats(cfg) {
    const chars = (cfg && cfg.characters && typeof cfg.characters === 'object') ? cfg.characters : {};
    const names = Object.keys(chars);
    let imgCount = 0;
    let nsfwCount = 0;
    names.forEach(k => {
      imgCount += extractPortraitFiles(chars[k], k).length;
      nsfwCount += extractPortraitNsfwFiles(chars[k]).length;
    });
    return { charCount: names.length, imgCount, nsfwCount };
  }

  const LEGACY_GITHUB_REF = '5983de0';
  const BUILTIN_PORTRAIT_ALIASES = {
    '阴散人': '阴重华',
    '姜大侠': '姜无断',
    '血观音': '陆离',
    '崇宁太后': '李持盈',
    '太后娘娘': '李持盈',
    '元狩天子': '戚晏',
    '移花宫主': '纪流徽',
    '素月大夫': '李雾月',
    '白发女大夫': '李雾月',
    '老太君': '唐无漪',
    '唐老太君': '唐无漪',
    '鬼新娘': '苏绛雪',
    '八袋女龙头': '辛小满',
    '温瓷': '长夜欢',
    '绯夜玥': '七时',
    '公子阙': '李空厌',
    '沈知白': '戚梦洲',
  };
  const LEGACY_EXTRA_CHARS = {
    '唐无漪': { files: ['tangwy_01.webp', 'tangwy_02.webp', 'tangwy_03.webp'], focusY: 18, caption: '巴蜀 · 蜀中唐门镇堡老祖宗' },
    '明心': { files: ['mingx_01.webp', 'mingx_02.webp', 'mingx_03.webp'], focusY: 18, caption: '汴京 · 慈云别庵当代庵主' }
  };
  const LEGACY_FILE_COUNT_OVERRIDES = { '蓝彩蝶': 4, '陆离': 5 };

  function buildLegacyCharMap(srcChars) {
    const out = {};
    Object.entries(srcChars || {}).forEach(([nm, entry]) => {
      const files = extractPortraitFiles(entry, nm);
      if (!files.length) return;
      const m = String(files[0]).match(/^([a-z0-9]+)_\d+\.webp$/i);
      if (!m) return;
      const pref = m[1];
      const cnt = LEGACY_FILE_COUNT_OVERRIDES[nm] || 3;
      const legacyFiles = [];
      for (let i = 1; i <= cnt; i++) legacyFiles.push(`${pref}_${String(i).padStart(2, '0')}.webp`);
      out[nm] = {
        files: legacyFiles,
        slots: { main: 0, closeup: 0 },
        focusY: Number.isFinite(Number(entry && entry.focusY)) ? Number(entry.focusY) : 18,
        caption: (entry && entry.caption) ? String(entry.caption) : ''
      };
    });
    Object.entries(LEGACY_EXTRA_CHARS).forEach(([nm, entry]) => {
      if (!out[nm]) out[nm] = entry;
    });
    return out;
  }

  function getPortraitRuntimeCfg(opts) {
    const base = (PORTRAIT_BASE_CFG && typeof PORTRAIT_BASE_CFG === 'object') ? PORTRAIT_BASE_CFG : {};
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(CG_CFG_KEY) || '{}') || {}; } catch (_) {}
    const isLegacy = !(opts && opts.forceV2) && ui.portraitPack === 'legacy';
    const r2BaseUrl = isLegacy ? '' : String(
      saved.r2BaseUrl ? saved.r2BaseUrl : (cgState.manifest && cgState.manifest.r2BaseUrl ? cgState.manifest.r2BaseUrl : (base.r2BaseUrl || ''))
    ).trim().replace(/\/+$/, '');
    const owner = String(saved.owner != null ? saved.owner : (base.githubOwner || 'Qiio7')).trim() || 'Qiio7';
    const repo = String(saved.repo != null ? saved.repo : (base.githubRepo || 'Blades-of-Fleeting-Time')).trim() || 'Blades-of-Fleeting-Time';
    const branch = isLegacy ? LEGACY_GITHUB_REF : (String(saved.branch != null ? saved.branch : (base.branch || 'main')).trim() || 'main');
    const basePath = isLegacy ? 'portraits' : String(saved.basePath != null ? saved.basePath : (base.basePath || 'portraits')).trim().replace(/^\/+|\/+$/g, '');
    const mirrors = Array.isArray(base.mirrors) && base.mirrors.length ? base.mirrors : DEFAULT_MIRRORS;
    const defaultFocusY = Number.isFinite(Number(base.defaultFocusY)) ? Number(base.defaultFocusY) : 20;
    const demoMap = (hostWin && hostWin.__DJQLN_DEMO_PORTRAITS__ && typeof hostWin.__DJQLN_DEMO_PORTRAITS__ === 'object')
      ? hostWin.__DJQLN_DEMO_PORTRAITS__
      : ((typeof window !== 'undefined' && window.__DJQLN_DEMO_PORTRAITS__) || null);
    const mergedRawChars = Object.assign(
      {},
      base.characters && typeof base.characters === 'object' ? base.characters : {},
      cgState.manifest && cgState.manifest.characters && typeof cgState.manifest.characters === 'object' ? cgState.manifest.characters : {},
      demoMap && typeof demoMap === 'object' ? demoMap : {}
    );
    const mergedChars = isLegacy ? buildLegacyCharMap(mergedRawChars) : mergedRawChars;
    const mergedAliases = Object.assign(
      {},
      BUILTIN_PORTRAIT_ALIASES,
      base.aliases && typeof base.aliases === 'object' ? base.aliases : {},
      cgState.manifest && cgState.manifest.aliases && typeof cgState.manifest.aliases === 'object' ? cgState.manifest.aliases : {}
    );
    return {
      isLegacy,
      r2BaseUrl, owner, repo, branch, basePath, mirrors, defaultFocusY,
      autoFetchManifest: !isLegacy && base.autoFetchManifest !== false,
      characters: mergedChars,
      aliases: mergedAliases
    };
  }

  function buildMirrorUrls(cfg, fileOrUrl) {
    const raw = String(fileOrUrl || '').trim();
    if (!raw) return [];
    if (/^(?:https?:|data:image\/|blob:)/i.test(raw)) return [raw];
    const safeFile = raw.replace(/^\/+/, '').split('/').map(seg => encodeURIComponent(seg)).join('/');
    const bp = cfg.basePath ? cfg.basePath.split('/').map(seg => encodeURIComponent(seg)).join('/') : '';
    const out = [];
    try {
      if (!cfg.isLegacy && typeof window !== 'undefined' && window.location && window.location.protocol === 'file:' && !safeFile.endsWith('.json')) {
        out.push(`../portraits/${safeFile}`);
      }
    } catch (_) {}
    if (cfg.r2BaseUrl) {
      const r2 = cfg.r2BaseUrl.replace(/\/+$/, '');
      out.push(bp && !r2.endsWith('/' + bp) ? `${r2}/${bp}/${safeFile}` : `${r2}/${safeFile}`);
    }
    if (cfg.owner && cfg.repo) {
      cfg.mirrors.forEach(tpl => out.push(tpl
        .replace(/\{owner\}/g, encodeURIComponent(cfg.owner))
        .replace(/\{repo\}/g, encodeURIComponent(cfg.repo))
        .replace(/\{branch\}/g, encodeURIComponent(cfg.branch))
        .replace(/\{basePath\}\//g, bp ? (bp + '/') : '')
        .replace(/\{basePath\}/g, bp)
        .replace(/\{file\}/g, safeFile)
      ));
    }
    return out;
  }

  function getNpcNsfwMeta(rawName, sd) {
    const name = String(rawName || '').trim();
    if (!name) return { hasNsfw: false, count: 0, unlocked: false, active: false };
    const cfg = getPortraitRuntimeCfg();
    const key = cfg.aliases[name] || name;
    const entry = cfg.characters[key] || cfg.characters[name];
    const nsfwFiles = extractPortraitNsfwFiles(entry);
    const hasNsfw = nsfwFiles.length > 0;
    const stat = sd || ui.stat || {};
    let npc = (stat && stat.人物 && (stat.人物[name] || stat.人物[key])) || null;
    if (!npc && typeof getDedupedNpcEntries === 'function') {
      const hit = getDedupedNpcEntries(stat).find(([k]) => k === name || k === key);
      if (hit) npc = hit[1];
    }
    const bond = npc && typeof npc.情谊 === 'string' ? npc.情谊.trim() : '';
    const fav = npc ? Number(npc.好感 || 0) : 0;
    // 纯情缘 / 高好感解锁：定情、结发 或 好感 ≥ 150（且全局私密画卷总开关已开启）
    const qualified = Boolean(npc && (bond === '定情' || bond === '结发' || fav >= 150));
    const unlocked = Boolean(ui.nsfwEnabled && hasNsfw && qualified);
    const active = Boolean(unlocked && cgState.nsfwMode.has(key));
    return { hasNsfw, count: nsfwFiles.length, unlocked, active, key };
  }

  function resolvePortraitSpec(rawName, opts) {
    const name = String(rawName || '').trim();
    if (!name) return null;
    const opt = (opts && typeof opts === 'object') ? opts : {};
    const slot = opt.slot || '';
    const allowNsfw = Boolean(opt.allowNsfw);
    const cfg = getPortraitRuntimeCfg({ forceV2: Boolean(opt.forceV2) });
    const key = cfg.aliases[name] || name;
    const entry = cfg.characters[key] || cfg.characters[name];
    if (!entry) return null;
    const sfwFiles = extractPortraitFiles(entry, key);
    if (!sfwFiles.length) return null;
    let focusY = cfg.defaultFocusY;
    let caption = '';
    let slots = null;
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      if (Number.isFinite(Number(entry.focusY))) focusY = Number(entry.focusY);
      if (entry.caption) caption = String(entry.caption);
      if (entry.slots && typeof entry.slots === 'object') slots = entry.slots;
    }

    // 私密秘卷仅在人物志/全屏赏画且已通过纯情缘/高好感解锁并主动切换时生效
    const nsfwMeta = allowNsfw ? getNpcNsfwMeta(name, opt.sd) : { hasNsfw: false, count: 0, unlocked: false, active: false };
    if (allowNsfw && nsfwMeta.active) {
      const nsfwFiles = extractPortraitNsfwFiles(entry);
      if (nsfwFiles.length) {
        let nIdx = cgState.nsfwVariantIdx.get(key);
        if (!Number.isInteger(nIdx) || nIdx < 0 || nIdx >= nsfwFiles.length) {
          nIdx = 0;
          cgState.nsfwVariantIdx.set(key, 0);
        }
        const urls = buildMirrorUrls(cfg, nsfwFiles[nIdx]);
        if (urls.length) {
          return {
            name, key, urls, idx: nIdx, total: nsfwFiles.length,
            sfwTotal: sfwFiles.length, nsfwTotal: nsfwFiles.length,
            isNsfw: true, nsfwUnlocked: true,
            focusY: Math.max(0, Math.min(100, focusY)), caption
          };
        }
      }
    }

    const total = sfwFiles.length;
    let idx = 0;
    if (slot === 'avatar' && entry && typeof entry === 'object' && entry.avatar) {
      const avUrls = buildMirrorUrls(cfg, entry.avatar);
      const clIdx = (slots && Number.isInteger(slots.closeup) && slots.closeup >= 0 && slots.closeup < total)
        ? slots.closeup : Math.min(3, total - 1);
      const fbUrls = buildMirrorUrls(cfg, sfwFiles[clIdx]);
      const mergedUrls = [...avUrls, ...fbUrls];
      if (mergedUrls.length) {
        return {
          name, key, urls: mergedUrls, idx: clIdx, total,
          sfwTotal: total, nsfwTotal: nsfwMeta.count || 0,
          isNsfw: false, nsfwUnlocked: Boolean(nsfwMeta.unlocked),
          nsfwHasAny: Boolean(nsfwMeta.hasNsfw),
          isAvatar: true,
          focusY: 50, caption
        };
      }
    }
    if (slot === 'closeup' || slot === 'avatar') {
      idx = (slots && Number.isInteger(slots.closeup) && slots.closeup >= 0 && slots.closeup < total)
        ? slots.closeup : Math.min(3, total - 1);
    } else if (slot === 'scene') {
      idx = (slots && Number.isInteger(slots.scene) && slots.scene >= 0 && slots.scene < total)
        ? slots.scene : (total - 1);
    } else {
      const savedIdx = cgState.variantIdx.get(key);
      if (Number.isInteger(savedIdx) && savedIdx >= 0 && savedIdx < total) {
        idx = savedIdx;
      } else {
        idx = (slots && Number.isInteger(slots.card) && slots.card >= 0 && slots.card < total) ? slots.card : 0;
        cgState.variantIdx.set(key, idx);
      }
    }
    const urls = buildMirrorUrls(cfg, sfwFiles[idx]);
    if (!urls.length) return null;
    return {
      name, key, urls, idx, total,
      sfwTotal: total, nsfwTotal: nsfwMeta.count || 0,
      isNsfw: false, nsfwUnlocked: Boolean(nsfwMeta.unlocked),
      nsfwHasAny: Boolean(nsfwMeta.hasNsfw),
      focusY: Math.max(0, Math.min(100, focusY)), caption
    };
  }

  function togglePortraitNsfwMode(rawName) {
    const meta = getNpcNsfwMeta(rawName, ui.stat || {});
    if (!meta.unlocked) return false;
    if (cgState.nsfwMode.has(meta.key)) {
      cgState.nsfwMode.delete(meta.key);
    } else {
      cgState.nsfwMode.add(meta.key);
      if (!cgState.nsfwVariantIdx.has(meta.key)) cgState.nsfwVariantIdx.set(meta.key, 0);
    }
    if (ui.cgOpenName === rawName && $id('djhCgBack') && $id('djhCgBack').classList.contains('open')) {
      renderCgModal();
    }
    if (ui.drawerTab === 'npcs' && $id('djhNpcListWrap')) {
      render();
    }
    return true;
  }

  function refreshBondMedallions(targetName) {
    try {
      const sel = targetName
        ? `.dj-bd-cg-medallion[data-dj-cg-open="${String(targetName).replace(/"/g, '\\"')}"]`
        : '.dj-bd-cg-medallion[data-dj-cg-open]';
      hostDoc.querySelectorAll(sel).forEach(btn => {
        const nm = btn.getAttribute('data-dj-cg-open');
        const spec = resolvePortraitSpec(nm, { slot: 'closeup' });
        if (!spec) return;
        btn.innerHTML = portraitImgTag(spec, nm, 'object-position:50% ' + spec.focusY + '%;');
        bindPortraitImgFallback(btn);
      });
    } catch (_) {}
  }

  function cyclePortraitVariant(rawName, delta) {
    const name = String(rawName || '').trim();
    if (!name) return false;
    const cfg = getPortraitRuntimeCfg();
    const key = cfg.aliases[name] || name;
    const entry = cfg.characters[key] || cfg.characters[name];
    const step = Number.isFinite(Number(delta)) ? Number(delta) : 1;
    const nsfwMeta = getNpcNsfwMeta(name, ui.stat || {});
    if (nsfwMeta.active) {
      const nFiles = extractPortraitNsfwFiles(entry);
      if (nFiles.length <= 1) return false;
      const cur = cgState.nsfwVariantIdx.has(key) ? cgState.nsfwVariantIdx.get(key) : 0;
      const next = ((cur + step) % nFiles.length + nFiles.length) % nFiles.length;
      cgState.nsfwVariantIdx.set(key, next);
    } else {
      const files = extractPortraitFiles(entry, key);
      if (files.length <= 1) return false;
      const cur = cgState.variantIdx.has(key) ? cgState.variantIdx.get(key) : 0;
      const next = ((cur + step) % files.length + files.length) % files.length;
      cgState.variantIdx.set(key, next);
    }
    if (ui.cgOpenName === name && $id('djhCgBack') && $id('djhCgBack').classList.contains('open')) {
      renderCgModal();
    }
    syncFanDock(ui.stat || {});
    if (ui.drawerTab === 'npcs' && $id('djhNpcListWrap')) {
      render();
    }
    refreshBondMedallions(name);
    return true;
  }

  function randomizeAllPortraits() {
    cgState.variantIdx.clear();
    syncFanDock(ui.stat || {});
    if ($id('djhCgBack') && $id('djhCgBack').classList.contains('open') && ui.cgOpenName) {
      renderCgModal();
    }
    if (ui.drawerTab === 'npcs' && $id('djhNpcListWrap')) {
      render();
    }
    refreshBondMedallions('');
  }

  function makeSealHtml(name) {
    const clean = String(name || '侠').trim().replace(/[（(].*?[)）]/g, '').replace(/[·•・\s]+/g, '');
    const chars = Array.from(clean || '侠');
    const title = `${esc(name)}（暂未绘入丹青立绘）`;
    if (chars.length >= 3) {
      const [c0, c1, c2] = chars.slice(0, 3);
      return `<span class="djh-seal-stamp is-grid" title="${title}"><b>${esc(c0)}</b><b>${esc(c1)}</b><b>${esc(c2)}</b><i>印</i></span>`;
    }
    return `<span class="djh-seal-stamp" title="${title}"><b>${esc(chars.join(''))}</b><span>岁录印</span></span>`;
  }

  function bindPortraitImgFallback(scope) {
    if (!scope) return;
    scope.querySelectorAll('img[data-cg-urls]').forEach(img => {
      if (img.dataset.cgBound === '1') return;
      img.dataset.cgBound = '1';
      img.addEventListener('error', () => {
        let urls = [];
        try { urls = JSON.parse(img.dataset.cgUrls || '[]'); } catch (_) {}
        const nextIdx = (Number(img.dataset.cgIdx) || 0) + 1;
        if (nextIdx < urls.length) {
          img.dataset.cgIdx = String(nextIdx);
          img.src = urls[nextIdx];
        } else {
          img.style.opacity = '0';
          const btn = img.closest('.djh-npc-ava-btn');
          if (btn && btn.dataset.cgOpen) {
            btn.outerHTML = makeSealHtml(btn.dataset.cgOpen);
            return;
          }
          const fwWrap = img.closest('[data-fw-seal-name]');
          if (fwWrap && fwWrap.dataset.fwSealName) {
            fwWrap.innerHTML = makeSealHtml(fwWrap.dataset.fwSealName);
          }
        }
      });
    });
  }

  function portraitImgTag(spec, alt, extraStyle) {
    const urlsJson = esc(JSON.stringify(spec.urls));
    const pos = `object-position:50% ${spec.focusY}%;`;
    return `<img src="${esc(spec.urls[0])}" data-cg-urls="${urlsJson}" data-cg-idx="0" alt="${esc(alt || spec.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="${pos}${extraStyle || ''}">`;
  }

  async function loadRemotePortraitManifest(force) {
    const cfg = getPortraitRuntimeCfg();
    if (!cfg.r2BaseUrl && (!cfg.owner || !cfg.repo)) {
      if (force) ui.cgStatusMsg = '未填写 R2 图床域名或 GitHub 仓库（已静默回退朱砂篆印）。';
      return false;
    }
    const repoKey = `${cfg.r2BaseUrl}|${cfg.owner}/${cfg.repo}@${cfg.branch}/${cfg.basePath}`;
    if (!force && (cgState.manifestLoading || cgState.manifestLoadedKey === repoKey)) return false;
    if (typeof fetch !== 'function') return false;
    cgState.manifestLoading = true;
    const urls = buildMirrorUrls(cfg, 'manifest.json');
    let loaded = null;
    for (const u of urls) {
      try {
        const res = await fetch(u + (force ? `?t=${Date.now()}` : ''), { cache: force ? 'no-cache' : 'default' });
        if (res && res.ok) {
          const json = await res.json();
          if (json && typeof json === 'object') { loaded = json; break; }
        }
      } catch (_) {}
    }
    cgState.manifestLoading = false;
    if (loaded) {
      cgState.manifest = loaded;
      cgState.manifestLoadedKey = repoKey;
      const stats = countPortraitStats(loaded);
      const srcLabel = cfg.r2BaseUrl ? 'Cloudflare R2 图床' : `${cfg.owner}/${cfg.repo}`;
      ui.cgStatusMsg = `已连通 ${srcLabel}，同步 ${stats.charCount} 位人物 · 常卷 ${stats.imgCount} 幅${stats.nsfwCount ? ` / 秘卷 ${stats.nsfwCount} 幅` : ''}。`;
      if (!destroyed) {
        render();
        enhanceBondScrollPortraits();
        if ($id('djhReaderBack') && $id('djhReaderBack').classList.contains('open')) renderReaderSheet();
      }
      return true;
    }
    if (force) {
      ui.cgStatusMsg = `未能拉取 ${cfg.r2BaseUrl || (cfg.owner + '/' + cfg.repo)} 的 manifest.json，请确认图床可公开访问且已上传清单。`;
      if ($id('djhReaderBack') && $id('djhReaderBack').classList.contains('open')) renderReaderSheet();
    }
    return false;
  }

  function resolveUiNpcView(rawName, sd) {
    const nm = String(rawName || '').trim();
    const empty = { hasNpc: false, key: nm, npc: {}, mv: { dispName: nm, age: null, role: '', sect: '独行', realmObj: null, thought: '', masked: false, hideArts: false, secretRe: null } };
    if (!nm) return empty;
    const state = (sd && typeof sd === 'object') ? sd : {};
    const entries = (typeof getDedupedNpcEntries === 'function') ? getDedupedNpcEntries(state) : [];
    const safeMask = (k, o) => (typeof maskNpcForHud === 'function')
      ? maskNpcForHud(k, o, state)
      : { dispName: k, age: o && o.年龄, role: (o && o.身份) || '', sect: (o && o.势力) || '独行', realmObj: o && o.境界, thought: (o && o.心声) || '', masked: false, hideArts: false, secretRe: null };
    const hiddenMap = (typeof HUD_HIDDEN_ID_MAP === 'object' && HUD_HIDDEN_ID_MAP) ? HUD_HIDDEN_ID_MAP : {};
    const doneArr = (state.江湖 && state.江湖.剧情线 && Array.isArray(state.江湖.剧情线.已完成)) ? state.江湖.剧情线.已完成 : [];

    let matchedKey = '';
    let matchedObj = null;
    for (const [k, v] of entries) {
      if (k === nm) { matchedKey = k; matchedObj = v; break; }
    }
    if (!matchedObj) {
      for (const [k, v] of entries) {
        const mvTmp = safeMask(k, v);
        if (mvTmp.dispName === nm || (v && String(v.表层姓名 || '').trim() === nm)) {
          matchedKey = k; matchedObj = v; break;
        }
      }
    }
    if (!matchedObj) {
      const target = BUILTIN_PORTRAIT_ALIASES[nm];
      if (target) {
        for (const [k, v] of entries) {
          if (k === target) { matchedKey = k; matchedObj = v; break; }
        }
      }
    }
    if (!matchedObj && typeof HUD_DUAL_PAIRS !== 'undefined' && Array.isArray(HUD_DUAL_PAIRS)) {
      for (const pair of HUD_DUAL_PAIRS) {
        if (nm === pair.surface || nm === pair.truth) {
          const alt = nm === pair.surface ? pair.truth : pair.surface;
          for (const [k, v] of entries) {
            if (k === alt) { matchedKey = k; matchedObj = v; break; }
          }
          if (matchedObj) break;
        }
      }
    }
    if (matchedObj) {
      const rawRule = hiddenMap[nm];
      const matchedRule = hiddenMap[matchedKey];
      const revealed = Boolean(
        matchedObj.身份已揭晓 === true
        || (matchedRule && Array.isArray(matchedRule.revealPlots) && matchedRule.revealPlots.some(p => doneArr.includes(p)))
        || (rawRule && Array.isArray(rawRule.revealPlots) && rawRule.revealPlots.some(p => doneArr.includes(p)))
      );
      let mv;
      if (!revealed && nm !== matchedKey && rawRule) {
        mv = safeMask(nm, Object.assign({}, matchedObj, { 表层姓名: nm }));
      } else {
        mv = safeMask(matchedKey, matchedObj);
      }
      return { hasNpc: true, key: matchedKey, npc: matchedObj, mv };
    }
    const mv = safeMask(nm, {});
    return { hasNpc: false, key: nm, npc: {}, mv };
  }

  function renderCgModal() {
    const modal = $id('djhCgModal');
    const back = $id('djhCgBack');
    if (!modal || !back) return;
    const name = ui.cgOpenName;
    const sd = ui.stat || {};
    const uiView = resolveUiNpcView(name, sd);
    const npc = uiView.npc;
    const mv = uiView.mv;
    const hasNpc = uiView.hasNpc;
    const dispName = mv.dispName || name;
    const spec = resolvePortraitSpec(dispName, { allowNsfw: !mv.maskNsfw, sd })
      || resolvePortraitSpec(uiView.key, { allowNsfw: !mv.maskNsfw, sd })
      || resolvePortraitSpec(name, { allowNsfw: !mv.maskNsfw, sd });
    if (!spec) {
      back.classList.remove('open');
      return;
    }
    modal.classList.toggle('pure', !!ui.cgPure);
    const realmText = mv.realmObj && typeof mv.realmObj === 'object' ? getRealmName(mv.realmObj) : (typeof mv.realmObj === 'string' ? mv.realmObj : '');
    const fav = Number(npc.好感 || 0);
    const pct = Math.max(2, Math.min(98, ((fav + 200) / 400) * 100));
    const thought = mv.thought || '';
    const showThought = ui.revealedThoughts.has(dispName) || ui.revealedThoughts.has(name);
    const filterSecretKeys = (raw) => {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
      if (mv.hideArts) return {};
      if (!mv.secretRe) return raw;
      const out = {};
      Object.entries(raw).forEach(([k, v]) => { if (!mv.secretRe.test(String(k))) out[k] = v; });
      return out;
    };
    const formatNpcYunjin = (raw, brief) => {
      if (!raw) return '';
      if (typeof raw === 'string') {
        const s = raw.trim();
        if (!s || s === '无') return '';
        return (mv.hideArts || (mv.secretRe && mv.secretRe.test(s))) ? '' : s;
      }
      if (Array.isArray(raw)) {
        return raw.map(x => (typeof x === 'string' ? x.trim() : (x && x.名称) || ''))
          .filter(s => s && s !== '无' && !mv.hideArts && !(mv.secretRe && mv.secretRe.test(s))).join('、');
      }
      if (typeof raw === 'object') {
        if (typeof raw.名称 === 'string' && !Object.keys(raw).some(k => !['名称', '类别', '领悟度', '特质', '$meta'].includes(k))) {
          const nm = raw.名称.trim();
          if (!nm || nm === '无' || mv.hideArts || (mv.secretRe && mv.secretRe.test(nm))) return '';
          return brief ? nm : `${nm}（${raw.类别 || '运劲'}·${raw.领悟度 || '拙'}）`;
        }
        return Object.entries(filterSecretKeys(raw))
          .filter(([k, v]) => k !== '$meta' && k !== '$__META_EXTENSIBLE__$' && k && k !== '无' && v)
          .map(([k, v]) => brief ? k : (typeof v === 'object' ? `${k}（${v.类别 || '运劲'}·${v.领悟度 || '拙'}）` : k))
          .join('、');
      }
      return '';
    };
    const formatNpcSkills = (raw, brief) => {
      if (!raw) return '';
      if (typeof raw === 'string') {
        const s = raw.trim();
        if (!s || s === '无') return '';
        return (mv.hideArts || (mv.secretRe && mv.secretRe.test(s))) ? '' : s;
      }
      if (Array.isArray(raw)) {
        return raw.map(x => (typeof x === 'string' ? x.trim() : (x && x.名称) || ''))
          .filter(s => s && s !== '无' && !mv.hideArts && !(mv.secretRe && mv.secretRe.test(s))).join('、');
      }
      if (typeof raw === 'object') {
        if (typeof raw.名称 === 'string' && !Object.keys(raw).some(k => !['名称', '流派', '类别', '传承', '阶位', '领悟度', '耗气', '路数', '配套同源', '$meta'].includes(k))) {
          const nm = raw.名称.trim();
          if (!nm || nm === '无' || mv.hideArts || (mv.secretRe && mv.secretRe.test(nm))) return '';
          return brief ? nm : `${nm}（${raw.传承 || '馆传'}·${raw.流派 || '拳脚'}·${raw.领悟度 || '拙'}）`;
        }
        return Object.entries(filterSecretKeys(raw))
          .filter(([k, v]) => k !== '$meta' && k !== '$__META_EXTENSIBLE__$' && k && k !== '无' && v)
          .map(([k, v]) => brief ? k : (typeof v === 'object' ? `${k}（${v.传承 || '馆传'}·${v.流派 || '拳脚'}·${v.领悟度 || '拙'}）` : k))
          .join('、');
      }
      return '';
    };
    const rawWpn = npc.手持兵刃 ? (typeof npc.手持兵刃 === 'string' ? npc.手持兵刃 : npc.手持兵刃.名称) : '';
    const wpn = (mv.masked && (mv.hideArts || (mv.secretRe && mv.secretRe.test(String(rawWpn || ''))))) ? '' : rawWpn;
    const zhaoshi = formatNpcSkills(npc.常用招式, true);
    const yunjinBrief = formatNpcYunjin(npc.运劲与玄经, true);
    const safeCap = mv.masked
      ? (!hasNpc && (mv.sect || mv.role) ? [mv.sect, mv.role].filter(Boolean).join(' · ') : '')
      : (spec.caption || '');
    const mainImgHtml = portraitImgTag(spec, dispName, 'object-position:50% 18%;').replace('<img ', '<img class="djh-cg-main-img" ');
    const ambImgHtml = portraitImgTag(spec, '', 'object-position:50% 25%;').replace('<img ', '<img class="djh-npc-ambient" aria-hidden="true" ');

    modal.innerHTML = `
      ${!ui.cgPure ? ambImgHtml : ''}
      <div class="djh-cg-art ${spec.total > 1 ? 'can-cycle' : ''}" id="djhCgArtArea" title="${spec.total > 1 ? '点击画卷切换下一幅立绘' : esc(dispName)}">
        ${mainImgHtml}
        <div class="djh-cg-art-top">
          <div>${spec.nsfwUnlocked ? `<button type="button" class="djh-cg-pill" id="djhCgNsfwBtn" style="${spec.isNsfw ? 'border-color:var(--f-red);color:#fff;background:var(--f-red);' : 'border-color:var(--f-red);color:var(--f-red);'}">${spec.isNsfw ? `常卷 ${spec.sfwTotal}` : `秘卷 ${spec.nsfwTotal}`}</button>` : ''}</div>
          <div>${ui.cgPure ? `<button type="button" class="djh-cg-pill" id="djhCgCloseBtn">× 合画</button>` : ''}</div>
        </div>
        <div class="djh-cg-art-dock">
          ${spec.total > 1 ? `
            <button type="button" class="djh-cg-dock-btn nav" id="djhCgPrevBtn" title="上一幅丹青">‹</button>
            <span class="djh-cg-dock-num">${spec.isNsfw ? '秘卷 ' : ''}${spec.idx + 1} / ${spec.total}</span>
            <button type="button" class="djh-cg-dock-btn nav" id="djhCgNextBtn" title="下一幅丹青">›</button>
            <i class="djh-cg-dock-sep"></i>
          ` : ''}
          <button type="button" class="djh-cg-dock-btn" id="djhCgPureBtn">${ui.cgPure ? '展开卷宗' : '纯画'}</button>
          ${ui.cgPure ? `
            <i class="djh-cg-dock-sep"></i>
            <button type="button" class="djh-cg-dock-btn ${ui.portraitPack === 'legacy' ? 'on' : ''}" id="djhCgEraBtn" title="切换新版高清 R2 立绘或旧版 GitHub 经典立绘（不改正文方像）">${ui.portraitPack === 'legacy' ? '切新版' : '切旧画'}</button>
          ` : ''}
        </div>
      </div>
      <div class="djh-cg-side">
        <div class="djh-npc-ed-head">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <h3 class="djh-npc-ed-name">${esc(dispName)}</h3>
            ${!ui.cgPure ? `<button type="button" class="djh-cg-pill subtle" id="djhCgCloseBtn">× 合画</button>` : ''}
          </div>
          <div class="djh-npc-ed-sub">
            <div class="djh-npc-ed-realm">
              <span>${esc(realmText || '深浅未明')}</span>
              ${npc.在场 ? '<span class="djh-mini-seal cel">在场</span>' : ''}
              ${npc.生死 === '已死' ? '<span class="djh-mini-seal">已逝</span>' : ''}
            </div>
            <div class="djh-npc-ed-id">${esc([mv.sect || '独行', mv.role || '', mv.age ? mv.age + '岁' : ''].filter(Boolean).join(' · '))}</div>
          </div>
        </div>
        ${safeCap ? `<div class="djh-cg-cap">${esc(safeCap)}</div>` : ''}
        ${hasNpc ? `
          <div class="djh-npc-tl">
            <div class="djh-tl-node">
              <div class="djh-tl-k">去处 · 关系</div>
              <div class="djh-tl-v">${esc(npc.位置 || '行踪未明')} ｜ ${esc(npc.客观关系 || '陌路相逢')}</div>
            </div>
            ${(wpn || zhaoshi || yunjinBrief) ? `<div class="djh-tl-node">
              <div class="djh-tl-k">武学 · 兵刃</div>
              <div class="djh-tl-v">${esc([wpn && wpn !== '无' ? wpn : '', yunjinBrief, zhaoshi && zhaoshi !== '无' ? zhaoshi : ''].filter(Boolean).join(' ｜ ') || '未显')}</div>
            </div>` : ''}
            <div class="djh-tl-node">
              <div class="djh-tl-k">情谊 · 好感 <span class="djh-bond-num">（${fav > 0 ? '+' + fav : fav}）</span></div>
              <div class="djh-bond-line">
                <span class="djh-bond-rail"><i class="djh-bond-dot" style="left:${pct}%;"></i></span>
                <span class="djh-bond-word">${esc(npc.情谊 && npc.情谊 !== '无' ? npc.情谊 : '素昧')}</span>
              </div>
            </div>
            <div class="djh-tl-node">
              <div class="djh-thought-box" style="border-top:none;padding-top:0;">
                <button type="button" class="djh-thought-btn ${showThought ? 'open' : ''}" id="djhCgThoughtBtn">
                  <span class="djh-th-lbl"><i class="djh-th-seal">心声</i><span>${showThought ? '此刻所思' : '笺封未启'}</span></span>
                  <span class="djh-th-act">${showThought ? '合笺' : '启笺'}</span>
                </button>
                ${showThought ? `<div class="djh-thought-txt">${thought ? `「${esc(thought)}」` : '暂未流露心绪，随相处渐明。'}</div>` : ''}
              </div>
            </div>
          </div>
        ` : `<div class="djh-tl-v">该人物尚未入本局岁录档案，已为你展开丹青立绘全卷。</div>`}
        <div class="djh-cg-foot-bar">
          <div class="djh-cg-foot">${spec.total > 1 ? '轻点画卷翻页 · 点画外合画' : '点画外暗处或「合画」返回'}${ui.nsfwEnabled && spec.nsfwHasAny && !spec.nsfwUnlocked ? ' · 秘卷未启（需定情/结发或好感 ≥ 151）' : ''}</div>
          <div class="djh-cg-foot-acts">
            ${!ui.cgPure ? `<button type="button" class="djh-cg-pill subtle" id="djhCgEraBtn" style="${ui.portraitPack === 'legacy' ? 'border-color:var(--f-gold);color:var(--f-gold);' : ''}" title="切换新版高清 R2 立绘或旧版 GitHub 经典立绘（不改正文方像）">${ui.portraitPack === 'legacy' ? '切新版' : '切旧画'}</button>` : ''}
            <button type="button" class="djh-cg-pill subtle" id="djhCgAvaBtn" title="为该角色自定义正文对白头像（本地上传或图床链接）">换头像</button>
          </div>
        </div>
      </div>
    `;
    bindPortraitImgFallback(modal);
    const artArea = $id('djhCgArtArea');
    if (artArea && spec.total > 1) {
      artArea.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('.djh-cg-art-top, .djh-cg-art-dock')) return;
        cyclePortraitVariant(name, 1);
      });
    }
    const nsfwBtn = $id('djhCgNsfwBtn');
    if (nsfwBtn) nsfwBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePortraitNsfwMode(name); });
    const prevBtn = $id('djhCgPrevBtn');
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); cyclePortraitVariant(name, -1); });
    const nBtn = $id('djhCgNextBtn');
    if (nBtn) nBtn.addEventListener('click', (e) => { e.stopPropagation(); cyclePortraitVariant(name, 1); });
    const eraBtn = $id('djhCgEraBtn');
    if (eraBtn) eraBtn.addEventListener('click', (e) => { e.stopPropagation(); switchPortraitPack(); });
    const avaBtn = $id('djhCgAvaBtn');
    if (avaBtn) avaBtn.addEventListener('click', (e) => { e.stopPropagation(); openAvatarModal({ key: dispName, label: dispName, isPlayer: false }); });
    const pBtn = $id('djhCgPureBtn');
    if (pBtn) pBtn.addEventListener('click', () => { ui.cgPure = !ui.cgPure; renderCgModal(); syncOverlaysViewport(); });
    const cBtn = $id('djhCgCloseBtn');
    if (cBtn) cBtn.addEventListener('click', () => { back.classList.remove('open'); });
    const tBtn = $id('djhCgThoughtBtn');
    if (tBtn) tBtn.addEventListener('click', () => {
      if (ui.revealedThoughts.has(dispName)) ui.revealedThoughts.delete(dispName); else ui.revealedThoughts.add(dispName);
      renderCgModal();
    });
  }

  function openCgModal(name) {
    if (destroyed) return;
    const uiView = resolveUiNpcView(name, ui.stat || {});
    const dispName = (uiView && uiView.mv && uiView.mv.dispName) || name;
    if (!resolvePortraitSpec(dispName) && !resolvePortraitSpec(uiView.key) && !resolvePortraitSpec(name)) return;
    ui.cgOpenName = dispName;
    ui.cgPure = false;
    renderCgModal();
    syncOverlaysViewport();
    const back = $id('djhCgBack');
    if (back) back.classList.add('open');
  }

  function switchPortraitPack(nextPack) {
    const target = nextPack ? (nextPack === 'legacy' ? 'legacy' : 'v2') : (ui.portraitPack === 'legacy' ? 'v2' : 'legacy');
    ui.portraitPack = target;
    try { localStorage.setItem('djqln_portrait_pack', target); } catch (_) {}
    cgState.variantIdx.clear();
    if (target === 'legacy') cgState.nsfwMode.clear();
    ui.cgStatusMsg = target === 'legacy'
      ? '已切换为旧版经典立绘（团扇/人物志/赏画窗生效，正文方像保持新版高清）'
      : '已切换为新版高清丹青（Cloudflare R2 · 119 位）';
    syncFanDock(ui.stat || {});
    refreshBondMedallions();
    if ($id('djhCgBack') && $id('djhCgBack').classList.contains('open') && ui.cgOpenName) renderCgModal();
    if ($id('djhReaderBack') && $id('djhReaderBack').classList.contains('open')) renderReaderSheet();
    render();
  }

  function syncFanDock(sd) {
    const dock = $id('djhFanDock');
    const listEl = $id('djhFanList');
    const foldBtn = $id('djhFanFold');
    const cntEl = $id('djhFanCnt');
    if (!dock || !listEl) return;
    if (!ui.fanEnabled) {
      dock.classList.remove('has-items');
      return;
    }
    const npcs = (typeof getDedupedNpcEntries === 'function')
      ? getDedupedNpcEntries(sd)
      : (sd && sd.人物 && typeof sd.人物 === 'object' ? Object.entries(sd.人物).filter(([k]) => k !== '$meta') : []);
    const present = [];
    for (const [name, n] of npcs) {
      if (!n || typeof n !== 'object' || !n.在场 || n.生死 === '已死') continue;
      const mv = (typeof maskNpcForHud === 'function') ? maskNpcForHud(name, n, sd) : { dispName: name };
      const dispName = (mv && mv.dispName) || name;
      const spec = resolvePortraitSpec(dispName, { slot: 'avatar' }) || resolvePortraitSpec(name, { slot: 'avatar' });
      if (spec) present.push({ name: dispName, spec });
      if (present.length >= 4) break;
    }
    if (!present.length) {
      dock.classList.remove('has-items');
      listEl.innerHTML = '';
      return;
    }
    dock.classList.add('has-items');
    dock.classList.toggle('folded', !!ui.fanFolded);
    if (cntEl) cntEl.textContent = String(present.length);
    if (foldBtn) foldBtn.title = ui.fanFolded ? `展开在场人物（${present.length} 位）` : '收起在场人物';
    listEl.innerHTML = present.map(({ name, spec }) => `
      <button type="button" class="djh-fan-btn" data-fan-open="${esc(name)}" title="赏鉴「${esc(name)}」丹青立绘">
        <span class="djh-fan-frame">
          <span class="djh-fan-oct-outer"><span class="djh-fan-ring">${portraitImgTag(spec, name, 'object-position:50% ' + (spec.isAvatar ? 50 : 14) + '%;')}</span></span>
          ${TASSEL_SVG}
        </span>
        <span class="djh-fan-name">${esc(name)}</span>
      </button>
    `).join('');
    bindPortraitImgFallback(listEl);
    listEl.querySelectorAll('[data-fan-open]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (fanDragged || (Date.now() - lastFanActAt) < 420) return;
        openCgModal(btn.dataset.fanOpen);
      });
    });
    positionFanDock();
    try { hostWin.requestAnimationFrame(() => positionFanDock()); } catch (_) {}
  }

  function resolveCharTheme(name, caption) {
    const uiView = resolveUiNpcView(name, ui.stat || {});
    const mv = uiView.mv || {};
    const disp = mv.dispName || name || '';
    const text = `${disp} ${mv.sect || ''} ${mv.role || ''} ${caption || ''}`;
    if (/玉真|白帝|凌霄|寒|雪|霜|冰/.test(text)) {
      return { day: '#265c66', night: '#7ec8ce', sigil: /雪|白帝|凌霄/.test(text) ? '雪' : '玉' };
    }
    if (/皇室|太后|公主|慈宁|御前|朝廷|武成监|司玄/.test(text)) {
      return { day: '#883046', night: '#dfb876', sigil: /司玄/.test(text) ? '玄' : '御' };
    }
    if (/移花|素月|医庐|药|百草|杏林/.test(text)) {
      return { day: '#2a685c', night: '#77ccb9', sigil: /医|药/.test(text) ? '医' : '花' };
    }
    if (/五毒|魔|蛰龙|红尘|娑罗|蛊|黑旗|恶/.test(text)) {
      return { day: '#9c2c34', night: '#e2787e', sigil: /蛊|毒/.test(text) ? '蛊' : '绛' };
    }
    if (/真武|青城|书院|衍圣|四照|禅|佛|道/.test(text)) {
      return { day: '#344f62', night: '#8cb6cf', sigil: /书院|衍圣|四照/.test(text) ? '儒' : (/禅|佛/.test(text) ? '禅' : '道') };
    }
    if (/边军|龙骧|铁马|镖|昭武|军|营|刀/.test(text)) {
      return { day: '#8a4c26', night: '#dc9c66', sigil: '锋' };
    }
    if (/世家|商|潮生|画舫|温氏|钱塘|漕|帮|船/.test(text)) {
      return { day: '#8a6326', night: '#d9b46e', sigil: '商' };
    }
    return { day: '#44575e', night: '#9db4bc', sigil: (name && name[0]) || '侠' };
  }

  function matchExplicitDialogue(rawTxt) {
    const m = String(rawTxt || '').match(/^[\{｛]\s*([^\{｝\}\n\r]{1,16})\s*[\}｝]\s*[:：]?\s*([「『“])([\s\S]*)$/);
    if (!m) return null;
    const rawName = (m[1] || '').trim();
    const openCh = m[2];
    const closeCh = openCh === '「' ? '」' : (openCh === '『' ? '』' : '”');
    const rest = m[3];
    // 栈平衡扫描找到首段完整闭合引号，绝不贪婪吞吃动作旁白里的二次引号
    let depth = 1;
    let endIdx = -1;
    for (let i = 0; i < rest.length; i++) {
      const ch = rest[i];
      if (ch === openCh) depth += 1;
      else if (ch === closeCh) {
        depth -= 1;
        if (depth === 0) { endIdx = i; break; }
      }
    }
    if (endIdx < 0) return null;
    return [rawTxt, rawName, openCh + rest.slice(0, endIdx + 1), rest.slice(endIdx + 1)];
  }
  const EXPLICIT_DLG_RE = /^[\{｛]\s*([^\{｝\}\n\r]{1,16})\s*[\}｝]\s*[:：]?\s*([「『“][\s\S]*?[」』”])([\s\S]*)$/;
  const EXPLICIT_DLG_INLINE_RE = /[\{｛]\s*[^\{｝\}\n\r]{1,16}\s*[\}｝]\s*[:：]?\s*[「『“]/;
  const CUSTOM_AVATAR_KEY = 'djqln_custom_avatars_v1';
  const PLAYER_AVATAR_KEY = '__player__';
  const AVATAR_FILE_LIMIT = 8 * 1024 * 1024;
  let customAvatarRev = 0;
  let personaAvatarCache = null;

  function readCustomAvatars() {
    try {
      const raw = JSON.parse(localStorage.getItem(CUSTOM_AVATAR_KEY) || '{}');
      return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    } catch (_) {
      return {};
    }
  }

  function normalizeCustomAvatarUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(s)) return s;
    try {
      const u = new URL(s);
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
    } catch (_) {}
    return '';
  }

  function writeCustomAvatar(key, record) {
    const k = String(key || '').trim();
    if (!k) throw new Error('请先填写角色名称');
    const cur = readCustomAvatars();
    if (record && record.src) {
      cur[k] = { src: record.src, kind: record.kind || 'url', updatedAt: Date.now() };
    } else {
      delete cur[k];
    }
    try {
      localStorage.setItem(CUSTOM_AVATAR_KEY, JSON.stringify(cur));
    } catch (_) {
      throw new Error('浏览器本地存储空间不足，请删减旧自定义头像或改用图床链接');
    }
    customAvatarRev += 1;
    return cur;
  }

  function getPersonaAvatarUrl() {
    if (personaAvatarCache !== null) return personaAvatarCache;
    personaAvatarCache = '';
    const finders = [];
    try { if (typeof getPersonaAvatarPath === 'function') finders.push(getPersonaAvatarPath); } catch (_) {}
    try { if (typeof TavernHelper !== 'undefined' && TavernHelper && typeof TavernHelper.getPersonaAvatarPath === 'function') finders.push(TavernHelper.getPersonaAvatarPath); } catch (_) {}
    try { if (hostWin && typeof hostWin.getPersonaAvatarPath === 'function') finders.push(hostWin.getPersonaAvatarPath); } catch (_) {}
    try { if (hostWin && hostWin.TavernHelper && typeof hostWin.TavernHelper.getPersonaAvatarPath === 'function') finders.push(hostWin.TavernHelper.getPersonaAvatarPath); } catch (_) {}
    const baseHref = (() => {
      try { return (hostWin && hostWin.location && hostWin.location.href) || document.baseURI || 'http://localhost/'; } catch (_) { return 'http://localhost/'; }
    })();
    for (const fn of finders) {
      try {
        const p = fn('current');
        if (typeof p === 'string' && p.trim()) {
          personaAvatarCache = new URL(p.trim(), baseHref).href;
          break;
        }
      } catch (_) {}
    }
    return personaAvatarCache;
  }

  function getCurrentPlayerName() {
    let nm = String((ui.stat && ui.stat.主角 && ui.stat.主角.姓名) || '').trim();
    if (!nm) {
      try {
        const demo = hostWin.__DJQLN_DEMO_STATE__ || window.__DJQLN_DEMO_STATE__;
        if (demo && demo.主角 && demo.主角.姓名) nm = String(demo.主角.姓名).trim();
        if (!nm && typeof getVariables === 'function') {
          const gv = getVariables({ type: 'chat' });
          if (gv && !gv.then && gv.stat_data && gv.stat_data.主角 && gv.stat_data.主角.姓名) {
            nm = String(gv.stat_data.主角.姓名).trim();
          }
        }
      } catch (_) {}
    }
    return nm;
  }

  function resolveCustomAvatar(displayName, canonName, isPlayer) {
    const map = readCustomAvatars();
    const pick = (k) => {
      const r = k && map[k];
      if (!r || typeof r !== 'object') return null;
      const src = normalizeCustomAvatarUrl(r.src);
      return src ? { src, kind: r.kind || 'url', key: k } : null;
    };
    if (isPlayer) {
      const hit = pick(displayName) || pick(PLAYER_AVATAR_KEY);
      if (hit) return { ...hit, sourceLabel: hit.kind === 'upload' ? '本地上传头像' : '自定义图床头像', isOverride: true };
      const persona = getPersonaAvatarUrl();
      if (persona) return { src: persona, kind: 'persona', key: '', sourceLabel: '酒馆人设头像', isOverride: false };
      return { src: '', kind: 'glyph', key: '', sourceLabel: '默认宋韵篆印', isOverride: false };
    }
    const hit = pick(canonName) || pick(displayName);
    if (hit) return { ...hit, sourceLabel: hit.kind === 'upload' ? '本地上传头像' : '自定义图床头像', isOverride: true };
    return { src: '', kind: 'default', key: '', sourceLabel: '', isOverride: false };
  }

  function compressAvatarFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('未选择图片文件'));
      if (file.size > AVATAR_FILE_LIMIT) return reject(new Error('图片不能超过 8MB'));
      if (file.type && !/^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.type)) {
        return reject(new Error('仅支持 PNG / JPG / WebP / GIF 格式图片'));
      }
      const FR = (hostWin && hostWin.FileReader) || FileReader;
      const ImgCtor = (hostWin && hostWin.Image) || Image;
      const reader = new FR();
      reader.onerror = () => reject(new Error('读取本地图片失败'));
      reader.onload = () => {
        const img = new ImgCtor();
        img.onerror = () => reject(new Error('无法解码该图片，请更换文件'));
        img.onload = () => {
          try {
            const EDGE = 280;
            const w = img.naturalWidth || img.width || EDGE;
            const h = img.naturalHeight || img.height || EDGE;
            const side = Math.min(w, h);
            const sx = w > h ? Math.round((w - side) / 2) : 0;
            // 竖图优先偏上裁切（20% 处起裁），避免把人物头部裁掉
            const sy = h > w ? Math.round((h - side) * 0.20) : 0;
            const canvas = hostDoc.createElement('canvas');
            canvas.width = EDGE;
            canvas.height = EDGE;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('浏览器不支持画布压缩'));
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.fillStyle = '#f5efe2';
            ctx.fillRect(0, 0, EDGE, EDGE);
            ctx.drawImage(img, sx, sy, side, side, 0, 0, EDGE, EDGE);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
            if (!dataUrl || !dataUrl.startsWith('data:image/')) {
              return reject(new Error('生成头像数据失败'));
            }
            resolve(dataUrl);
          } catch (e) {
            reject(new Error((e && e.message) || '裁切压缩失败'));
          }
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  const avaModalState = {
    key: PLAYER_AVATAR_KEY,
    label: '',
    isPlayer: true,
    allowNameEdit: false,
    msg: '',
    isErr: false
  };

  function renderAvatarModal() {
    const sheet = $id('djhAvaSheet');
    if (!sheet) return;
    const isPlayer = !!avaModalState.isPlayer;
    const curPlayerName = getCurrentPlayerName() || '主角';
    const targetKey = isPlayer ? PLAYER_AVATAR_KEY : String(avaModalState.key || '').trim();
    const displayLabel = isPlayer ? curPlayerName : (avaModalState.label || targetKey || '未指定角色');
    const resolved = resolveCustomAvatar(displayLabel, targetKey, isPlayer);
    const builtInSp = (!isPlayer && targetKey) ? resolvePortraitSpec(targetKey, { slot: 'avatar' }) : null;
    const previewSrc = resolved.src || (builtInSp && builtInSp.urls && builtInSp.urls[0]) || '';
    const sourceBadge = resolved.isOverride
      ? resolved.sourceLabel
      : (isPlayer ? resolved.sourceLabel : (builtInSp ? '默认丹青立绘' : '默认宋韵篆印'));
    const glyph = extractFallbackGlyph(displayLabel);
    const existingUrl = (resolved.isOverride && resolved.kind === 'url') ? resolved.src : '';

    sheet.innerHTML = `
      <div class="djh-ava-head">
        <h3>${isPlayer ? '自定义主角头像' : (avaModalState.allowNameEdit ? '为任意角色自定义头像' : `自定义头像 · ${esc(displayLabel)}`)}</h3>
        <button type="button" class="djh-btn" id="djhAvaCloseBtn">关闭</button>
      </div>
      ${avaModalState.allowNameEdit ? `
        <div class="djh-ava-sec">
          <label for="djhAvaNameInp">角色名（须与正文 {角色名} 一致，如 阿木、店小二、冰清颐）</label>
          <input type="text" class="djh-ava-inp" id="djhAvaNameInp" placeholder="输入角色名或称谓" value="${esc(targetKey)}">
        </div>
      ` : ''}
      <div class="djh-ava-hero">
        <div class="djh-ava-prev">
          ${previewSrc
            ? `<img src="${esc(previewSrc)}" alt="${esc(displayLabel)}">`
            : `<span class="djh-ava-prev-glyph">${esc(glyph)}</span>`}
        </div>
        <div class="djh-ava-meta">
          <strong>${esc(displayLabel)}${isPlayer ? '（主角）' : ''}</strong>
          <span class="djh-ava-badge">${esc(sourceBadge)}</span>
          <p>${isPlayer
            ? '未上传时将优先读取酒馆当前人设头像，其次以宋韵篆印兜底。'
            : (builtInSp ? '自定义后仅替换正文对白方像，丹青全卷立绘不受影响。' : '为无专属立绘的配角或自创角色设定头像，正文对白将即时生效。')}</p>
        </div>
      </div>
      <div class="djh-ava-sec">
        <label>方式一 · 本地上传（自动居中偏上裁切为 280×280 高清方像）</label>
        <input type="file" id="djhAvaFileInp" accept="image/png,image/jpeg,image/webp,image/gif" style="display:none;">
        <button type="button" class="djh-ava-upload-btn" id="djhAvaUploadBtn">
          <b>选择本地图片上传</b>
          <span>支持 PNG / JPG / WebP / GIF · 单张 ≤ 8MB · 仅存本机浏览器</span>
        </button>
      </div>
      <div class="djh-ava-sec">
        <label for="djhAvaUrlInp">方式二 · 粘贴图床链接（https://...）</label>
        <div class="djh-ava-row">
          <input type="url" class="djh-ava-inp" id="djhAvaUrlInp" placeholder="https://example.com/avatar.webp" value="${esc(existingUrl)}">
          <button type="button" class="djh-btn primary" id="djhAvaUrlApplyBtn">应用链接</button>
        </div>
      </div>
      <div class="djh-ava-foot">
        <div class="djh-ava-msg ${avaModalState.isErr ? 'err' : ''}">${esc(avaModalState.msg || '仅保存在当前浏览器本地，不占用酒馆聊天存档体积')}</div>
        ${resolved.isOverride ? `<button type="button" class="djh-btn danger" id="djhAvaResetBtn">恢复默认</button>` : ''}
      </div>
    `;

    const closeBtn = $id('djhAvaCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => { const b = $id('djhAvaBack'); if (b) b.classList.remove('open'); });

    const resolveSaveKey = () => {
      if (isPlayer) return PLAYER_AVATAR_KEY;
      const nameInp = $id('djhAvaNameInp');
      const v = nameInp ? nameInp.value.trim() : targetKey;
      if (nameInp) { avaModalState.key = v; avaModalState.label = v; }
      return v;
    };

    const afterMutation = (msg, isErr) => {
      avaModalState.msg = msg;
      avaModalState.isErr = !!isErr;
      if (!isErr) {
        enhanceStoryScrollPortraits(true);
        if ($id('djhReaderBack') && $id('djhReaderBack').classList.contains('open')) renderReaderSheet();
      }
      renderAvatarModal();
    };

    const fileInp = $id('djhAvaFileInp');
    const uploadBtn = $id('djhAvaUploadBtn');
    if (uploadBtn && fileInp) {
      uploadBtn.addEventListener('click', () => {
        if (!isPlayer && !resolveSaveKey()) {
          afterMutation('请先输入要设定头像的角色名', true);
          return;
        }
        fileInp.click();
      });
      fileInp.addEventListener('change', async () => {
        const f = fileInp.files && fileInp.files[0];
        if (!f) return;
        const saveKey = resolveSaveKey();
        if (!saveKey) { afterMutation('请先输入要设定头像的角色名', true); return; }
        try {
          avaModalState.msg = '正在裁切并压缩为高清方像…';
          avaModalState.isErr = false;
          renderAvatarModal();
          const dataUrl = await compressAvatarFile(f);
          writeCustomAvatar(saveKey, { src: dataUrl, kind: 'upload' });
          if (isPlayer && curPlayerName && curPlayerName !== '主角') {
            try { writeCustomAvatar(curPlayerName, null); } catch (_) {}
          }
          afterMutation(`已保存本地头像（${Math.round(dataUrl.length / 1024)} KB），正文已即时生效`, false);
        } catch (err) {
          afterMutation((err && err.message) || '上传失败，请换一张图片重试', true);
        }
      });
    }

    const urlApplyBtn = $id('djhAvaUrlApplyBtn');
    const urlInp = $id('djhAvaUrlInp');
    if (urlApplyBtn && urlInp) {
      urlApplyBtn.addEventListener('click', () => {
        const saveKey = resolveSaveKey();
        if (!saveKey) { afterMutation('请先输入要设定头像的角色名', true); return; }
        const normalized = normalizeCustomAvatarUrl(urlInp.value);
        if (!normalized) {
          afterMutation('链接格式无效，请输入完整的 http:// 或 https:// 图片地址', true);
          return;
        }
        try {
          writeCustomAvatar(saveKey, { src: normalized, kind: 'url' });
          if (isPlayer && curPlayerName && curPlayerName !== '主角') {
            try { writeCustomAvatar(curPlayerName, null); } catch (_) {}
          }
          afterMutation('已应用图床头像链接，正文已即时生效', false);
        } catch (err) {
          afterMutation((err && err.message) || '保存失败', true);
        }
      });
    }

    const resetBtn = $id('djhAvaResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        try {
          if (isPlayer) {
            writeCustomAvatar(PLAYER_AVATAR_KEY, null);
            if (curPlayerName && curPlayerName !== '主角') writeCustomAvatar(curPlayerName, null);
          } else if (resolved.key) {
            writeCustomAvatar(resolved.key, null);
          } else if (targetKey) {
            writeCustomAvatar(targetKey, null);
          }
          afterMutation('已恢复默认头像', false);
        } catch (err) {
          afterMutation((err && err.message) || '恢复失败', true);
        }
      });
    }
  }

  function openAvatarModal(opts) {
    if (destroyed) return;
    const o = opts || {};
    avaModalState.isPlayer = Boolean(o.isPlayer || o.key === PLAYER_AVATAR_KEY);
    avaModalState.key = avaModalState.isPlayer ? PLAYER_AVATAR_KEY : String(o.key || '').trim();
    avaModalState.label = String(o.label || avaModalState.key || '').trim();
    avaModalState.allowNameEdit = Boolean(o.allowNameEdit);
    avaModalState.msg = '';
    avaModalState.isErr = false;
    renderAvatarModal();
    syncOverlaysViewport();
    const back = $id('djhAvaBack');
    if (back) back.classList.add('open');
  }

  function extractFallbackGlyph(name) {
    const raw = String(name || '').trim();
    if (!raw) return '客';
    if (raw.length === 2 && /^[阿小老]/.test(raw) && /[\u4e00-\u9fff]/.test(raw[1])) {
      return raw[1];
    }
    const m = raw.match(/[\u4e00-\u9fffA-Za-z0-9]/);
    return m ? m[0].toUpperCase() : raw.charAt(0);
  }

  function resolveUnportraitedTheme(name) {
    const palettes = [
      { day: '#485b64', night: '#94aeb9' },
      { day: '#765339', night: '#cfa47e' },
      { day: '#3d586e', night: '#8cb2cf' },
      { day: '#456154', night: '#8bb8a3' }
    ];
    let h = 0;
    const s = String(name || '');
    for (let i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
    return palettes[h % palettes.length];
  }

