  /* ── __DJQLN_LIVE_UPDATER__：卡内安全差分在线热更新（ECDSA-P256 验签 + R2/GitHub 双源容灾 + IndexedDB 自动备份回退 + 永久保护主角入世档案与原聊天）── */
  const liveUpdater = (() => {
    const CFG = (LIVE_UPD_CFG && typeof LIVE_UPD_CFG === 'object') ? LIVE_UPD_CFG : {};
    const BUILD = Number(CFG.build || 0);
    const VERSION = String(CFG.version || '3.1.0');
    const PUB_KEY = String(CFG.publicKeySpki || '');
    const PRODUCT = String(CFG.product || 'djqln-live');
    const SELF_ID = String(CFG.hudScriptId || '');
    const MIRRORS = Array.isArray(CFG.updateMirrors) && CFG.updateMirrors.length ? CFG.updateMirrors : [];
    const CHANNEL_KEY = 'djqln_update_channel_v1';

    function getChannel() {
      try {
        return localStorage.getItem(CHANNEL_KEY) === 'test' ? 'test' : 'stable';
      } catch (_) {
        return 'stable';
      }
    }
    function setChannel(ch) {
      const next = ch === 'test' ? 'test' : 'stable';
      try { localStorage.setItem(CHANNEL_KEY, next); } catch (_) {}
      syncVersionPills();
      return next;
    }
    function channelPrefix(ch) {
      return ch === 'test' ? 'test/' : '';
    }
    function syncVersionPills() {
      const ch = getChannel();
      const label = ch === 'test' ? `v${VERSION} · Test` : `v${VERSION}`;
      const tip = ch === 'test'
        ? '在线热更新中心（当前已开启 Test 抢先测试通道，点击检查或切换回正式版）'
        : '在线热更新中心（正式版通道，点击检查更新或切换 Test 抢先版）';
      ['djhCheckUpdateBtn', 'djhDrCheckUpdateBtn'].forEach(id => {
        const el = $id(id);
        if (!el) return;
        el.textContent = label;
        el.title = tip;
        el.classList.toggle('is-test', ch === 'test');
      });
    }
    const PROTECTED_KEYS = new Set(['id', 'uid', 'enabled', 'disabled', 'disable', 'data', '__proto__', 'prototype', 'constructor']);
    const isProtectedArchive = (comment) => {
      const s = String(comment || '').trim();
      return s === '主角入世档案' || s.startsWith('主角入世档案·');
    };
    const need = (ok, msg) => { if (!ok) throw new Error(msg); };
    const clone = (x) => JSON.parse(JSON.stringify(x));
    const pick = (obj, keys) => Object.fromEntries(keys.filter(k => Object.prototype.hasOwnProperty.call(obj, k)).map(k => [k, obj[k]]));
    const stable = (val) => JSON.stringify(val, (_, v) => (v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]]))
      : v));
    const decodeB64 = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));

    // 纯 JS SHA-256 兜底（供局域网 HTTP 手机访问未开放 crypto.subtle 时做完整性校验）
    function sha256Js(str) {
      const bytes = new TextEncoder().encode(String(str));
      const K = [
        0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
        0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
        0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
        0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
        0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
        0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
        0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
        0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
      ];
      let H0 = 0x6a09e667, H1 = 0xbb67ae85, H2 = 0x3c6ef372, H3 = 0xa54ff53a;
      let H4 = 0x510e527f, H5 = 0x9b05688c, H6 = 0x1f83d9ab, H7 = 0x5be0cd19;
      const bitLen = bytes.length * 8;
      const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
      const buf = new Uint8Array(padLen);
      buf.set(bytes);
      buf[bytes.length] = 0x80;
      const dv = new DataView(buf.buffer);
      dv.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
      dv.setUint32(padLen - 4, bitLen >>> 0, false);
      const W = new Uint32Array(64);
      const rotr = (x, n) => (x >>> n) | (x << (32 - n));
      for (let off = 0; off < padLen; off += 64) {
        for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4, false);
        for (let i = 16; i < 64; i++) {
          const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
          const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
          W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
        }
        let a = H0, b = H1, c = H2, d = H3, e = H4, f = H5, g = H6, h = H7;
        for (let i = 0; i < 64; i++) {
          const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
          const ch = (e & f) ^ (~e & g);
          const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
          const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
          const maj = (a & b) ^ (a & c) ^ (b & c);
          const t2 = (S0 + maj) >>> 0;
          h = g; g = f; f = e; e = (d + t1) >>> 0;
          d = c; c = b; b = a; a = (t1 + t2) >>> 0;
        }
        H0 = (H0 + a) >>> 0; H1 = (H1 + b) >>> 0; H2 = (H2 + c) >>> 0; H3 = (H3 + d) >>> 0;
        H4 = (H4 + e) >>> 0; H5 = (H5 + f) >>> 0; H6 = (H6 + g) >>> 0; H7 = (H7 + h) >>> 0;
      }
      return [H0, H1, H2, H3, H4, H5, H6, H7].map(n => n.toString(16).padStart(8, '0')).join('');
    }
    async function sha256(str) {
      if (hostWin.crypto && hostWin.crypto.subtle) {
        const digest = await hostWin.crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(str)));
        return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
      }
      return sha256Js(str);
    }

    function getStCtx() {
      const st = hostWin.SillyTavern || window.SillyTavern;
      return st && typeof st.getContext === 'function' ? st.getContext() : null;
    }
    function getCurAvatar(ctx) {
      if (!ctx) return '';
      if (ctx.characterId != null && Array.isArray(ctx.characters) && ctx.characters[ctx.characterId]) {
        return String(ctx.characters[ctx.characterId].avatar || '');
      }
      return '';
    }
    function getCurChatId(ctx) {
      if (!ctx) return '';
      if (typeof ctx.getCurrentChatId === 'function') return String(ctx.getCurrentChatId() || '');
      return String(ctx.chatId || '');
    }
    function guardState(sess) {
      const ctx = getStCtx();
      need(ctx && !destroyed, '当前为离线预览或酒馆上下文未就绪，请在正式 SillyTavern 中使用在线更新。');
      need(!ctx.groupId, '请切回单人聊天后再执行在线更新，暂不支持群聊内直接更新。');
      need(sess.avatar && getCurAvatar(ctx) === sess.avatar && sess.chatId === getCurChatId(ctx), '请保持在当前《刀剑遣流年》单人聊天中，勿中途切换角色或聊天。');
      const busy = (typeof ctx.isGenerating === 'function' && ctx.isGenerating())
        || Boolean(hostDoc.querySelector('#stop_but') && hostDoc.querySelector('#stop_but').getClientRects().length)
        || Boolean(hostDoc.querySelector('#chat .edit_textarea'));
      need(!busy, '请等待当前对话生成或消息编辑结束后再操作。');
      return ctx;
    }
    async function stApi(path, body) {
      const ctx = getStCtx();
      const headers = ctx && typeof ctx.getRequestHeaders === 'function' ? ctx.getRequestHeaders() : null;
      need(headers, '当前酒馆未提供原生请求头接口。');
      const r = await hostWin.fetch('/api/' + path, {
        method: 'POST',
        headers,
        credentials: 'same-origin',
        body: JSON.stringify(body),
      });
      need(r.ok, `酒馆接口 /api/${path} 返回异常（HTTP ${r.status}）`);
      return path.endsWith('/get') ? r.json() : null;
    }
    async function downloadFromMirrors(file, maxBytes, bustCache, onProgress, expectedBytes) {
      need(MIRRORS.length > 0, '未配置在线更新源地址。');
      let lastErr = '';
      for (const base of MIRRORS) {
        const cleanBase = String(base || '').replace(/\/+$/, '') + '/';
        const qs = bustCache ? `?t=${Date.now()}` : '';
        try {
          const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
          const timer = ctrl ? setTimeout(() => ctrl.abort(), 30000) : null;
          let r;
          try {
            r = await hostWin.fetch(cleanBase + file + qs, {
              credentials: 'omit',
              referrerPolicy: 'no-referrer',
              cache: 'no-store',
              signal: ctrl ? ctrl.signal : undefined,
            });
          } finally {
            if (timer) clearTimeout(timer);
          }
          if (r.status === 404) { lastErr = '404'; continue; }
          if (!r.ok) { lastErr = `HTTP ${r.status}`; continue; }
          let txt = '';
          const totalBytes = Number(r.headers && r.headers.get && r.headers.get('content-length')) || Number(expectedBytes) || 0;
          if (typeof onProgress === 'function' && r.body && typeof r.body.getReader === 'function' && typeof TextDecoder === 'function') {
            const reader = r.body.getReader();
            const decoder = new TextDecoder('utf-8');
            const chunks = [];
            let loaded = 0;
            let lastEmit = 0;
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              if (value && value.byteLength) {
                loaded += value.byteLength;
                need(loaded <= maxBytes, '下载文件体积超出安全上限，已中止。');
                chunks.push(decoder.decode(value, { stream: true }));
                const now = Date.now();
                if (now - lastEmit >= 80 || (totalBytes > 0 && loaded >= totalBytes)) {
                  lastEmit = now;
                  try { onProgress(loaded, totalBytes, cleanBase); } catch (_) {}
                }
              }
            }
            chunks.push(decoder.decode());
            txt = chunks.join('');
            try { onProgress(loaded || txt.length, totalBytes || loaded || txt.length, cleanBase); } catch (_) {}
          } else {
            txt = await r.text();
            if (typeof onProgress === 'function') {
              try { onProgress(txt.length, totalBytes || txt.length, cleanBase); } catch (_) {}
            }
          }
          need(txt.length <= maxBytes, '下载文件体积超出安全上限，已中止。');
          return { text: txt, source: cleanBase };
        } catch (e) {
          lastErr = String((e && e.message) || e);
        }
      }
      if (lastErr === '404') {
        const err404 = new Error('NOT_FOUND_404');
        err404.code = 404;
        throw err404;
      }
      throw new Error(`暂时连不上更新源（R2 与 GitHub 镜像均不可达：${lastErr || '网络超时'}），请稍后重试。`);
    }
    async function checkRemoteManifest(channel) {
      const ch = channel === 'test' ? 'test' : 'stable';
      need(BUILD > 0 && PUB_KEY, '当前角色卡未配置有效的在线更新批次号或公钥。');
      let dl;
      try {
        dl = await downloadFromMirrors(`${channelPrefix(ch)}${BUILD}.json`, 65536, true);
      } catch (e) {
        if (e && (e.code === 404 || e.message === 'NOT_FOUND_404')) {
          if (ch === 'test') {
            throw new Error('当前 Test 抢先通道暂无高于您当前版本的测试包；作者发布新测试包后点此即可抢先体验。');
          }
          throw new Error('当前正式版通道暂无高于您当前批次的更新包（若您正在使用 Test 抢先版，可等下次正式版发布后自动无缝回归，或点下方「恢复备份」一键退回）。');
        }
        throw e;
      }
      const { text, source } = dl;
      const parsed = JSON.parse(text);
      need(parsed && typeof parsed.payload === 'string' && typeof parsed.signature === 'string', '更新清单格式异常。');
      let sigVerified = false;
      if (hostWin.crypto && hostWin.crypto.subtle) {
        const key = await hostWin.crypto.subtle.importKey('spki', decodeB64(PUB_KEY), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
        const ok = await hostWin.crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, decodeB64(parsed.signature), new TextEncoder().encode(parsed.payload));
        need(ok, '官方数字签名校验未通过，已取消更新！');
        sigVerified = true;
      }
      const m = JSON.parse(parsed.payload);
      const manifestCh = m && m.channel ? String(m.channel) : 'stable';
      need(
        m && m.product === PRODUCT && m.key === PUB_KEY && manifestCh === ch && Number(m.from) === BUILD
        && Number.isSafeInteger(m.to) && m.to >= BUILD && /^[0-9a-f]{64}$/.test(String(m.sha256 || '')),
        '更新清单与当前角色卡批次或通道不匹配，已取消。'
      );
      return { manifest: m, source, sigVerified, channel: ch };
    }
    async function idbBackup(key, value) {
      const db = await new Promise((resolve, reject) => {
        const req = hostWin.indexedDB.open('DJQLN-Live-Update-v1', 1);
        req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('rollback')) req.result.createObjectStore('rollback'); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(new Error('无法打开浏览器本地回退备份库'));
      });
      try {
        return await new Promise((resolve, reject) => {
          const mode = value === undefined ? 'readonly' : 'readwrite';
          const tx = db.transaction('rollback', mode);
          const os = tx.objectStore('rollback');
          const req = value === undefined ? os.get(key) : (value === null ? os.delete(key) : os.put(value, key));
          tx.oncomplete = () => resolve(req.result);
          tx.onabort = () => reject(new Error('写入回退备份失败，请检查浏览器存储空间'));
          tx.onerror = () => reject(new Error('读写回退备份失败'));
        });
      } finally {
        db.close();
      }
    }
    async function readLocalSnapshot(sess) {
      const ctx = guardState(sess);
      const obj = await stApi('characters/get', { avatar_url: sess.avatar });
      const d = obj && obj.data ? obj.data : {};
      const e = d.extensions || {};
      const w = String(e.world || '');
      const thScripts = e.tavern_helper && Array.isArray(e.tavern_helper.scripts) ? e.tavern_helper.scripts : [];
      need(obj.avatar === sess.avatar && (!SELF_ID || thScripts.some(x => x && x.id === SELF_ID)), '当前卡片并非《刀剑遣流年》官方卡，已中止。');
      const card = {
        character_version: String(d.character_version || VERSION),
        extensions: {
          regex_scripts: Array.isArray(e.regex_scripts) ? e.regex_scripts : [],
          tavern_helper: { scripts: thScripts },
        },
        character_book: { entries: (d.character_book && Array.isArray(d.character_book.entries)) ? d.character_book.entries : [] },
      };
      need(card.character_book.entries.length > 0, '未读取到卡内世界书条目。');
      if (w) {
        const sharedBy = (ctx.characters || []).find(c => c && c.avatar !== sess.avatar && c.data && c.data.extensions && c.data.extensions.world === w);
        need(!sharedBy, `世界书「${w}」同时被其他角色（${sharedBy ? sharedBy.name : ''}）共用，为防误改请先单独绑定。`);
      }
      const book = w ? await stApi('worldinfo/get', { name: w }) : null;
      need(!w || (book && book.entries && typeof book.entries === 'object'), `绑定的外部世界书「${w}」读取失败。`);
      return { avatar: sess.avatar, w, card, book };
    }
    async function planTargetSnapshot(original, manifest, conflictMode, channel, onStep) {
      const ch = channel === 'test' ? 'test' : 'stable';
      const emit = typeof onStep === 'function' ? onStep : () => {};
      const expectedBytes = Number(manifest && manifest.patchSize) || 0;
      const fmtSz = (n) => n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
      emit(1, 16, '正在连接镜像下载增量差分补丁…');
      const { text, source } = await downloadFromMirrors(
        `${channelPrefix(ch)}${BUILD}-${manifest.to}.json`,
        32 * 1024 * 1024,
        false,
        (loaded, total) => {
          const ratio = total > 0 ? Math.min(1, loaded / total) : 0.5;
          const pct = Math.round(16 + ratio * 42);
          const szTxt = total > 0 ? `${fmtSz(loaded)} / ${fmtSz(total)}` : fmtSz(loaded);
          emit(1, pct, `正在下载增量差分补丁（${szTxt}）…`);
        },
        expectedBytes
      );
      const srcName = source && source.includes('kdns.fr') ? 'R2 主源' : '镜像源';
      emit(2, 60, `补丁下载完成（${srcName}），正在核对 SHA-256 完整性…`);
      need(await sha256(text) === manifest.sha256, '补丁文件 SHA-256 校验失败，可能传输损坏，已中止。');
      const ops = JSON.parse(text);
      need(Array.isArray(ops) && ops.length > 0, '补丁包内容为空。');
      emit(2, 66, `完整性校验通过，正在合入 ${ops.length} 处改动并保护个人档案…`);
      const next = clone(original);
      const conflicts = [];

      for (const op of ops) {
        if (!op || typeof op !== 'object') continue;
        if (op.kind === 'meta') {
          if (op.value && typeof op.value.character_version === 'string') next.card.character_version = op.value.character_version;
          continue;
        }
        if (op.kind === 'world' && !next.book) continue;
        if ((op.kind === 'entries' || op.kind === 'world') && isProtectedArchive(op.comment)) continue;

        const isWorld = op.kind === 'world';
        const keyField = (op.kind === 'scripts' || op.kind === 'regex') ? 'id' : 'comment';
        const targetKey = String(op[keyField] || '');
        let list = null;
        if (op.kind === 'scripts') list = next.card.extensions.tavern_helper.scripts;
        else if (op.kind === 'regex') list = next.card.extensions.regex_scripts;
        else if (op.kind === 'entries') list = next.card.character_book.entries;
        else if (op.kind === 'world') list = next.book.entries;
        need(list, `不支持的更新区块：${op.kind}`);

        const rows = Array.isArray(list) ? list.map((r, i) => [i, r]) : Object.entries(list);
        const hits = rows.filter(([, r]) => r && String(r[keyField] || '') === targetKey);

        if (op.op === 'delete') {
          if (!hits.length) continue;
          const [slot, row] = hits[0];
          const checkKeys = Object.keys(row).filter(k => !PROTECTED_KEYS.has(k));
          const curH = await sha256(stable(pick(row, checkKeys)));
          if (op.before && curH !== op.before && conflictMode !== 'force') {
            if (conflictMode === 'skip') continue;
            conflicts.push(row.comment || row.name || row.scriptName || targetKey);
            continue;
          }
          if (Array.isArray(list)) list.splice(slot, 1);
          else delete list[slot];
          continue;
        }

        if (op.before === null) {
          if (hits.length > 0) {
            const row = hits[0][1];
            const cmpKeys = Object.keys(op.value || {}).filter(k => !PROTECTED_KEYS.has(k));
            if (stable(pick(row, cmpKeys)) !== stable(pick(op.value || {}, cmpKeys))) {
              if (conflictMode === 'force') Object.assign(row, pick(op.value, cmpKeys));
              else if (conflictMode !== 'skip') conflicts.push(row.comment || row.name || row.scriptName || targetKey);
            }
            continue;
          }
          const fresh = clone(op.value);
          if (op.kind === 'entries') {
            const maxId = list.reduce((m, x) => Math.max(m, Number.isFinite(Number(x && x.id)) ? Number(x.id) : -1), -1);
            fresh.id = maxId + 1;
            list.push(fresh);
          } else if (isWorld) {
            const maxUid = Object.values(list).reduce((m, x) => Math.max(m, Number.isFinite(Number(x && x.uid)) ? Number(x.uid) : -1), -1);
            const nextUid = maxUid + 1;
            fresh.uid = nextUid;
            list[String(nextUid)] = fresh;
          } else {
            list.push(fresh);
          }
        } else {
          if (hits.length !== 1) {
            if (hits.length === 0 && conflictMode === 'force' && op.value && typeof op.value === 'object' && (op.value.comment || op.value.scriptName || op.value.name)) {
              const fresh = clone(op.value);
              if (Array.isArray(list)) {
                list.push(fresh);
              } else if (isWorld) {
                const maxUid = Object.values(list).reduce((m, x) => Math.max(m, Number.isFinite(Number(x && x.uid)) ? Number(x.uid) : -1), -1);
                const nextUid = maxUid + 1;
                fresh.uid = nextUid;
                list[String(nextUid)] = fresh;
              }
              continue;
            }
            if (conflictMode === 'skip' || conflictMode === 'force') continue;
            conflicts.push(targetKey);
            continue;
          }
          const row = hits[0][1];
          const keys = Object.keys(op.value || {});
          need(!keys.some(k => PROTECTED_KEYS.has(k)), `补丁包含受保护字段，已拒绝：${targetKey}`);
          const curSub = stable(pick(row, keys));
          const newSub = stable(op.value);
          if (curSub !== newSub) {
            const curH = await sha256(curSub);
            if (curH !== op.before && conflictMode !== 'force') {
              if (conflictMode === 'skip') continue;
              conflicts.push(row.comment || row.name || row.scriptName || targetKey);
              continue;
            }
            Object.assign(row, clone(op.value));
          }
        }
      }

      if (conflicts.length && conflictMode === 'ask') {
        const err = new Error('LOCAL_CONFLICT');
        err.conflicts = Array.from(new Set(conflicts));
        throw err;
      }

      // 防变砖校验：确认目标新版仍保留在线更新入口与同一作者公钥
      emit(2, 74, '正在执行新版防变砖校验与个人档案护盾核验…');
      const hudNew = next.card.extensions.tavern_helper.scripts.find(x => x && (SELF_ID ? x.id === SELF_ID : x.name === '10 · 流年匣宋韵状态栏'));
      need(hudNew && hudNew.content && hudNew.content.includes('__DJQLN_LIVE_UPDATER__') && hudNew.content.includes(PUB_KEY) && hudNew.content.includes(`"build":${manifest.to}`), '新版脚本缺少后续更新入口校验，为防变砖已中止安装。');
      return { target: next, skippedCount: conflictMode === 'skip' ? conflicts.length : 0 };
    }
    async function saveSnapshot(sess, fromSnap, toSnap, onPhase) {
      const emit = typeof onPhase === 'function' ? onPhase : () => {};
      guardState(sess);
      if (toSnap.w && stable(fromSnap.book) !== stable(toSnap.book)) {
        emit(88, '正在写入绑定的外部世界书…');
        await stApi('worldinfo/edit', { name: toSnap.w, data: toSnap.book });
      }
      if (stable(fromSnap.card) !== stable(toSnap.card)) {
        emit(93, '正在写入角色卡脚本、正则与内嵌世界书…');
        await stApi('characters/merge-attributes', { avatar: sess.avatar, data: toSnap.card });
      }
      emit(97, '正在回读核对写入一致性…');
      const verify = await readLocalSnapshot(sess);
      need(stable(verify.card) === stable(toSnap.card) && (!toSnap.w || stable(verify.book) === stable(toSnap.book)), '写入后核对未通过，正在尝试回滚。');
    }

    let writing = false;
    let seq = 0;

    function renderModal(title, bodyLines, btns, toneNote, opts = {}) {
      const sheet = $id('djhUpdSheet');
      if (!sheet) return;
      const ch = getChannel();
      const showChannelBar = opts.showChannelBar !== false;
      const chBarHtml = showChannelBar ? `
        <div class="djh-upd-ch-row">
          <span class="djh-upd-ch-lbl">更新通道</span>
          <div class="djh-upd-ch-seg">
            <button type="button" class="djh-upd-ch-btn ${ch === 'stable' ? 'on' : ''}" data-upd-ch="stable" ${writing ? 'disabled' : ''}>正式版</button>
            <button type="button" class="djh-upd-ch-btn ${ch === 'test' ? 'on is-test' : ''}" data-upd-ch="test" ${writing ? 'disabled' : ''}>Test 抢先版</button>
          </div>
        </div>
      ` : '';
      const progressHtml = opts.progress ? (() => {
        const pg = opts.progress;
        const steps = Array.isArray(pg.steps) ? pg.steps : [];
        const cur = Number.isFinite(pg.stepIdx) ? pg.stepIdx : 0;
        const pct = Math.max(0, Math.min(100, Math.round(Number(pg.pct) || 0)));
        const indet = Boolean(pg.indeterminate);
        return `
          <div class="djh-upd-prog" id="djhUpdProg">
            <div class="djh-upd-prog-top">
              <span class="djh-upd-prog-lbl" id="djhUpdProgLbl">${esc(pg.label || (steps[cur] || '正在处理…'))}</span>
              <span class="djh-upd-prog-pct" id="djhUpdProgPct">${indet ? '连接中' : `${pct}%`}</span>
            </div>
            <div class="djh-upd-track">
              <div class="djh-upd-fill ${indet ? 'indet' : ''}" id="djhUpdProgFill" style="${indet ? '' : `width:${pct}%;`}"></div>
            </div>
            <div class="djh-upd-prog-detail" id="djhUpdProgDetail">${esc(pg.detail || '')}</div>
            ${steps.length ? `<div class="djh-upd-steps" id="djhUpdSteps">${steps.map((st, idx) => {
              const cls = idx < cur ? 'done' : (idx === cur ? 'active' : '');
              const mark = idx < cur ? '✓' : String(idx + 1);
              return `<div class="djh-upd-step ${cls}" data-upd-step="${idx}"><span class="djh-upd-step-dot">${mark}</span><span>${esc(st)}</span></div>`;
            }).join('')}</div>` : ''}
          </div>
        `;
      })() : '';
      sheet.innerHTML = `
        <div class="djh-ava-head">
          <h3>${esc(title)}</h3>
          <span style="display:inline-flex;align-items:center;gap:6px;">
            <button type="button" class="djh-tbtn" id="djhUpdOpenGuide" style="padding:2px 8px;font-size:10.5px;">入世须知</button>
            <span class="djh-ver-pill" style="cursor:default;">v${esc(VERSION)} · ${BUILD}${ch === 'test' ? ' · Test' : ''}</span>
          </span>
        </div>
        ${chBarHtml}
        ${progressHtml}
        ${bodyLines ? `<div style="font-size:13px;line-height:1.85;color:var(--f-ink);white-space:pre-wrap;word-break:break-word;">${esc(bodyLines)}</div>` : ''}
        ${toneNote ? `<div class="djh-note-bar" style="margin:0;padding:8px 0;font-size:11.5px;">${esc(toneNote)}</div>` : ''}
        <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--f-line);" id="djhUpdBtns"></div>
      `;
      if (showChannelBar) {
        sheet.querySelectorAll('[data-upd-ch]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (writing) return;
            const targetCh = btn.dataset.updCh === 'test' ? 'test' : 'stable';
            if (targetCh === getChannel()) return;
            setChannel(targetCh);
            open();
          });
        });
      }
      const guideBtn = $id('djhUpdOpenGuide');
      if (guideBtn) {
        guideBtn.addEventListener('click', () => {
          if (writing) return;
          closeModal();
          openOnboardGuide(true);
        });
      }
      const box = $id('djhUpdBtns');
      if (box) {
        btns.forEach(b => {
          const el = hostDoc.createElement('button');
          el.type = 'button';
          el.className = 'djh-tbtn' + (b.primary ? ' gold' : '') + (b.red ? ' seal' : '');
          el.textContent = b.label;
          el.addEventListener('click', b.onClick);
          box.appendChild(el);
        });
      }
    }

    function closeModal() {
      if (writing) return;
      seq++;
      const bk = $id('djhUpdBack');
      if (bk) bk.classList.remove('open');
    }

    function updateProgressDom(steps, stepIdx, pct, detail) {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      const lbl = $id('djhUpdProgLbl');
      const pctEl = $id('djhUpdProgPct');
      const fill = $id('djhUpdProgFill');
      const det = $id('djhUpdProgDetail');
      if (lbl) lbl.textContent = steps[stepIdx] || (clamped >= 100 ? '全部完成' : '正在处理…');
      if (pctEl) pctEl.textContent = `${clamped}%`;
      if (fill) { fill.classList.remove('indet'); fill.style.width = `${clamped}%`; }
      if (det && detail != null) det.textContent = String(detail);
      const wrap = $id('djhUpdSteps');
      if (wrap) {
        wrap.querySelectorAll('[data-upd-step]').forEach(el => {
          const i = Number(el.dataset.updStep);
          el.classList.toggle('done', i < stepIdx || clamped >= 100);
          el.classList.toggle('active', i === stepIdx && clamped < 100);
          const dot = el.querySelector('.djh-upd-step-dot');
          if (dot) dot.textContent = (i < stepIdx || clamped >= 100) ? '✓' : String(i + 1);
        });
      }
    }

    async function runApply(sess, manifest, { revert = false, conflictMode = 'ask', channel = 'stable' } = {}) {
      if (writing) return;
      writing = true;
      const ch = channel === 'test' ? 'test' : 'stable';
      const steps = revert
        ? [
            '读取当前角色卡与世界书快照',
            '校验本地回退备份并保留入世档案',
            '同步写回旧版脚本、正则与世界书',
            '写入后一致性核对',
          ]
        : [
            '读取本地角色卡与世界书快照',
            '下载增量差分补丁',
            '核对 SHA-256 完整性并安全合入改动',
            '写入浏览器本地回退备份',
            '同步写入酒馆并完成二次核对',
          ];
      const setProg = (stepIdx, pct, detail) => updateProgressDom(steps, stepIdx, pct, detail);
      renderModal(
        revert ? '恢复上次备份' : (ch === 'test' ? '正在安装 Test 抢先版' : `正在更新至 v${(manifest && manifest.toVersion) || VERSION}`),
        '',
        [],
        '请留在当前聊天；不会修改您的聊天记录与「主角入世档案」。',
        {
          showChannelBar: false,
          progress: { steps, stepIdx: 0, pct: 5, detail: '正在读取当前角色卡与绑定世界书…' },
        }
      );
      try {
        const original = await readLocalSnapshot(sess);
        let target;
        if (revert) {
          setProg(1, 30, '正在读取浏览器本地备份并核对角色归属…');
          const prior = await idbBackup(sess.backupKey);
          need(prior && prior.old && prior.old.avatar === original.avatar && prior.old.w === original.w, '未找到当前角色卡可用的本地回退备份。');
          // 保留用户更新后可能新增/修改的「主角入世档案」（外部世界书与内嵌 character_book 均保护）
          target = clone(prior.old);
          const preserveArchiveEntries = (srcMap, dstMap) => {
            if (!srcMap || !dstMap) return;
            Object.entries(srcMap).forEach(([uid, row]) => {
              if (row && isProtectedArchive(row.comment)) {
                const existingKey = Object.keys(dstMap).find(k => dstMap[k] && dstMap[k].comment === row.comment);
                if (existingKey) dstMap[existingKey] = clone(row);
                else dstMap[uid] = clone(row);
              }
            });
          };
          if (original.book && original.book.entries && target.book && target.book.entries) {
            preserveArchiveEntries(original.book.entries, target.book.entries);
          }
          if (original.card && original.card.character_book && original.card.character_book.entries && target.card && target.card.character_book && target.card.character_book.entries) {
            preserveArchiveEntries(original.card.character_book.entries, target.card.character_book.entries);
          }
          setProg(2, 55, '备份校验通过，准备写回旧版内容…');
        } else {
          setProg(1, 14, '本地快照读取完成，准备下载差分补丁…');
          const planned = await planTargetSnapshot(original, manifest, conflictMode, ch, (sIdx, p, msg) => setProg(sIdx, p, msg));
          target = planned.target;
          setProg(3, 78, '正在将旧版完整快照存入浏览器回退备份库…');
          await idbBackup(sess.backupKey, {
            fromBuild: BUILD,
            fromVersion: VERSION,
            toBuild: manifest.to,
            toVersion: manifest.toVersion || VERSION,
            channel: ch,
            savedAt: new Date().toISOString(),
            old: original,
          });
          setProg(4, 84, '本地备份已落盘，正在复核卡片无并发改动…');
        }
        need(stable(await readLocalSnapshot(sess)) === stable(original), '下载期间本地卡片发生变化，请关闭后重新检查更新。');
        try {
          await saveSnapshot(sess, original, target, (p, msg) => setProg(revert ? (p >= 95 ? 3 : 2) : 4, p, msg));
        } catch (writeErr) {
          setProg(revert ? 2 : 4, 85, '写入异常，正在自动回滚至操作前状态…');
          try {
            const nowSnap = await readLocalSnapshot(sess);
            await saveSnapshot(sess, nowSnap, original);
          } catch (_) {
            throw new Error('写入中途中断，请保持在当前聊天，重新点顶栏版本号 →「恢复上次备份」。');
          }
          throw new Error('写入未完成，已自动恢复到操作前状态。原因：' + (writeErr && writeErr.message || writeErr));
        }
        if (revert) await idbBackup(sess.backupKey, null);
        setProg(steps.length - 1, 100, '写入与一致性核对全部完成！');
        writing = false;
        const chTag = ch === 'test' ? '（Test 抢先版）' : '';
        renderModal(
          revert ? '已恢复至上一版本' : `已更新至 v${manifest.toVersion || VERSION}${chTag}`,
          revert
            ? '已完整恢复上次更新前的脚本、正则与世界书（原聊天与主角入世档案均完好保留）。\n请点击下方按钮刷新酒馆页面使新版脚本生效。'
            : `已成功升级至 v${manifest.toVersion || VERSION}${chTag}（批次 ${manifest.to}）并完成写入核对。\n原聊天记录、主角入世档案与个人开关设置均原封不动保留。\n\n请刷新酒馆页面后继续游玩。`,
          [
            { label: '立即刷新酒馆', primary: true, onClick: () => hostWin.location.reload() },
            { label: '稍后手动刷新', onClick: closeModal },
          ],
          '',
          { showChannelBar: false }
        );
      } catch (e) {
        writing = false;
        if (e && e.message === 'LOCAL_CONFLICT' && Array.isArray(e.conflicts)) {
          const previewNames = e.conflicts.slice(0, 6).join('、') + (e.conflicts.length > 6 ? ` 等共 ${e.conflicts.length} 项` : '');
          renderModal(
            '检测到本地手改内容',
            `以下官方条目您在本地手动修改过，为保护您的改动已暂停安装：\n「${previewNames}」\n\n请选择处理方式（无论选哪项，都不会改动您的聊天记录与主角入世档案）：`,
            [
              { label: '保留我的修改（跳过冲突项更新其余）', primary: true, onClick: () => runApply(sess, manifest, { conflictMode: 'skip', channel: ch }) },
              { label: '覆盖本地修改（全部同步官方新版）', red: true, onClick: () => runApply(sess, manifest, { conflictMode: 'force', channel: ch }) },
              { label: '取消', onClick: closeModal },
            ],
            '',
            { showChannelBar: false }
          );
          return;
        }
        renderModal('操作未完成', String((e && e.message) || e), [{ label: '关闭', onClick: closeModal }]);
      }
    }

    async function open() {
      if (destroyed || writing) return;
      const mySeq = ++seq;
      const ch = getChannel();
      const chName = ch === 'test' ? 'Test 抢先版' : '正式版';
      syncVersionPills();
      syncOverlaysViewport();
      const bk = $id('djhUpdBack');
      if (bk) bk.classList.add('open');
      renderModal(
        `检查在线更新 · ${chName}`,
        '',
        [{ label: '取消', onClick: closeModal }],
        '',
        {
          progress: {
            indeterminate: true,
            label: `正在连接${chName}更新源…`,
            detail: '核对 Cloudflare R2 主源 / GitHub 镜像清单与官方 ECDSA 数字签名',
          },
        }
      );

      const ctx = getStCtx();
      const sess = {
        avatar: getCurAvatar(ctx),
        chatId: getCurChatId(ctx),
        backupKey: `djqln::${getCurAvatar(ctx) || 'default'}`,
      };
      let backup = null;
      let res = null;
      let errMsg = '';
      try {
        guardState(sess);
        try { backup = await idbBackup(sess.backupKey); } catch (_) { backup = null; }
        res = await checkRemoteManifest(ch);
      } catch (e) {
        errMsg = String((e && e.message) || e);
      }
      if (mySeq !== seq) return;

      const btns = [];
      let text = '';
      let note = ch === 'test'
        ? 'Test 通道包含尚未全面推送的抢先体验功能或新 DLC 试玩；更新仍永久保护聊天记录与「主角入世档案」，随时可切回正式版或一键恢复备份。'
        : '更新仅同步官方脚本、正则与世界书；您的聊天记录、个人「主角入世档案」与条目开关均永久保留。';
      if (errMsg) {
        text = errMsg;
      } else {
        const m = res.manifest;
        const srcTag = res.source.includes('kdns.fr') ? 'Cloudflare R2 主源' : 'GitHub / jsDelivr 镜像';
        if (!res.sigVerified) {
          note = '提示：当前为局域网 HTTP 环境，浏览器未开放密码学验签，已改用内置 SHA-256 校验文件完整性；如需严格 ECDSA 验签请用 HTTPS 或 localhost 访问酒馆。';
        }
        if (m.to <= BUILD) {
          text = `当前已是${chName}最新状态 v${VERSION}（批次 ${BUILD}）。\n更新源：${srcTag}${res.sigVerified ? ' · 官方签名校验通过' : ''}`;
        } else {
          const kb = m.patchSize ? `（增量补丁约 ${(m.patchSize / 1024).toFixed(1)} KB，共 ${m.opCount || 0} 处变更）` : '';
          text = `发现${chName}更新：v${m.toVersion || VERSION}（批次 ${m.to}）${kb}\n更新源：${srcTag}${res.sigVerified ? ' · 官方签名校验通过' : ''}\n\n更新说明：\n${String(m.notes || '常规修复与内容更新')}`;
          btns.push({ label: ch === 'test' ? '安装 Test 抢先版' : '下载并一键更新', primary: true, onClick: () => runApply(sess, m, { conflictMode: 'ask', channel: ch }) });
        }
      }
      if (backup && backup.old) {
        btns.push({
          label: `恢复备份（v${backup.fromVersion || ''}）`,
          onClick: () => renderModal(
            '确认恢复上次备份？',
            `将脚本、正则与世界书回退至上次更新前的 v${backup.fromVersion || ''}（批次 ${backup.fromBuild || ''}）。\n您的聊天记录与「主角入世档案」保持不变。`,
            [
              { label: '确认恢复', red: true, onClick: () => runApply(sess, null, { revert: true }) },
              { label: '取消', onClick: closeModal },
            ],
            '',
            { showChannelBar: false }
          ),
        });
      }
      btns.push({ label: '关闭', onClick: closeModal });
      renderModal(`《刀剑遣流年》更新中心 · ${chName}`, text, btns, note);
    }

    const updBackEl = $id('djhUpdBack');
    if (updBackEl) {
      updBackEl.addEventListener('click', (e) => { if (e.target.id === 'djhUpdBack') closeModal(); });
    }
    syncVersionPills();
    return { open, sha256Js, getChannel, setChannel, syncVersionPills };
  })();

