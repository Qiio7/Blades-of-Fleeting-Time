  // 首次打开入世须知弹窗（宋韵帖笺风；支持从更新中心随时再次查看）
  function openOnboardGuide(forceShow) {
    if (destroyed) return;
    const ACK_KEY = 'djqln_upd_guide_ack_v1';
    const bk = $id('djhOnboardBack');
    const sh = $id('djhOnboardSheet');
    if (!bk || !sh) return;
    const ver = esc((LIVE_UPD_CFG && LIVE_UPD_CFG.version) || '3.3.1');
    syncOverlaysViewport();
    sh.innerHTML = `
      <div class="djh-ob-head">
        <div class="djh-ob-brand">
          <span class="djh-ob-chop">入世须知</span>
          <div>
            <div class="djh-ob-title">刀剑遣流年</div>
            <div class="djh-ob-sub">在线差分热更新指引</div>
          </div>
        </div>
        <span class="djh-ver-pill" style="cursor:default;">v${ver}</span>
      </div>
      <div class="djh-ob-steps">
        <div class="djh-ob-step">
          <span class="djh-ob-num">壹</span>
          <div>打开本卡第一件事：点悬浮菱印展开<strong>「岁录」</strong>或打开<strong>「流年匣」</strong>，点击顶栏<strong>「刀剑遣流年」</strong>旁的版本号徽章，即可一键同步官方最新剧情、立绘与修复。</div>
        </div>
        <div class="djh-ob-step">
          <span class="djh-ob-num">贰</span>
          <div>热更新永久保留聊天记录与个人「主角入世档案」。若此前曾在酒馆<strong>全局世界书</strong>中手动勾过旧版《刀剑遣流年》，请先取消勾选，仅保留角色卡自带绑定世界书。</div>
        </div>
      </div>
      <div class="djh-ob-foot">
        <button type="button" class="djh-tbtn seal" id="djhOnboardCheckBtn">立即检查更新</button>
        <button type="button" class="djh-tbtn gold" id="djhOnboardAckBtn" ${forceShow ? '' : 'disabled'}>${forceShow ? '我知道了' : '我知道了（3s）'}</button>
      </div>
    `;
    bk.classList.add('open');

    const ackBtn = $id('djhOnboardAckBtn');
    const chkBtn = $id('djhOnboardCheckBtn');
    const markAckAndClose = () => {
      try { localStorage.setItem(ACK_KEY, '1'); } catch (_) {}
      bk.classList.remove('open');
    };
    let iv = null;
    if (!forceShow) {
      let left = 3;
      iv = setInterval(() => {
        if (destroyed || !bk.classList.contains('open')) { clearInterval(iv); return; }
        left--;
        if (ackBtn) {
          if (left <= 0) {
            clearInterval(iv);
            ackBtn.disabled = false;
            ackBtn.textContent = '我知道了';
          } else {
            ackBtn.textContent = `我知道了（${left}s）`;
          }
        }
      }, 1000);
      disposers.push(() => clearInterval(iv));
    }
    if (ackBtn) ackBtn.addEventListener('click', () => { if (iv) clearInterval(iv); markAckAndClose(); });
    if (chkBtn) chkBtn.addEventListener('click', () => { if (iv) clearInterval(iv); markAckAndClose(); liveUpdater.open(); });
  }
  (function setupFirstOpenUpdateGuide() {
    const ACK_KEY = 'djqln_upd_guide_ack_v1';
    const isRealStHost = Boolean(hostWin.SillyTavern && typeof hostWin.SillyTavern.getContext === 'function');
    if (!isRealStHost) return;
    try {
      if (localStorage.getItem(ACK_KEY) === '1') return;
    } catch (_) {}
    const openTimer = setTimeout(() => openOnboardGuide(false), 900);
    disposers.push(() => clearTimeout(openTimer));
  })();

  function openReaderModal() {
    if (destroyed) return;
    syncOverlaysViewport();
    renderReaderSheet();
    const rb = $id('djhReaderBack');
    if (rb) rb.classList.add('open');
  }

  $id('djhReaderBack').addEventListener('click', (e) => {
    if (e.target.id === 'djhReaderBack') $id('djhReaderBack').classList.remove('open');
  });
  const avaBackEl = $id('djhAvaBack');
  if (avaBackEl) {
    avaBackEl.addEventListener('click', (e) => {
      if (e.target.id === 'djhAvaBack') avaBackEl.classList.remove('open');
    });
  }
  const traitBackEl = $id('djhTraitBack');
  if (traitBackEl) {
    traitBackEl.addEventListener('click', (e) => {
      if (e.target.id === 'djhTraitBack') traitBackEl.classList.remove('open');
    });
  }

  function getHudTruth() {
    return hostWin.DJQLN_TRUTH || window.DJQLN_TRUTH || null;
  }
  function getHudTraitCatalog() {
    const tr = getHudTruth();
    return (tr && Array.isArray(tr.TRAITS)) ? tr.TRAITS : [];
  }
  function getHudTraitRules() {
    const tr = getHudTruth();
    return Object.assign({ basePoints: 7, maxTotal: 4, maxFlaws: 1, drawCount: 6, pityRedEvery: 5 }, (tr && tr.TRAIT_RULES) || {});
  }
  function getHudTierMeta(tier) {
    const tr = getHudTruth();
    const def = { red: { short: '绝品', seal: '绝', order: 0 }, gold: { short: '上品', seal: '上', order: 1 }, purple: { short: '中品', seal: '中', order: 2 }, blue: { short: '良品', seal: '良', order: 3 }, flaw: { short: '瑕癖', seal: '瑕', order: 4 } };
    return (tr && tr.TRAIT_TIERS && tr.TRAIT_TIERS[tier]) || def[tier] || def.blue;
  }
  function getHudTraitDisplayName(t, sd) {
    if (!t) return '';
    const gender = (sd && sd.主角 && sd.主角.性别) || '男';
    return (gender === '女' && t.altName) ? t.altName : t.name;
  }
  function calcHudTraitBudget(ids) {
    const all = getHudTraitCatalog();
    const byId = Object.fromEntries(all.map(x => [x.id, x]));
    const rules = getHudTraitRules();
    let budget = Number(rules.basePoints) || 7;
    let spent = 0, flaws = 0;
    const objs = [];
    (ids || []).forEach(id => {
      const t = byId[id];
      if (!t) return;
      objs.push(t);
      if (t.cost < 0) { budget += Math.abs(t.cost); flaws++; }
      else spent += Number(t.cost) || 0;
    });
    return { budget, spent, remain: budget - spent, flaws, count: objs.length, objs, rules };
  }
  function rollHudTraitPool(isInit) {
    const all = getHudTraitCatalog();
    if (!all.length) return;
    const rules = getHudTraitRules();
    const byId = Object.fromEntries(all.map(x => [x.id, x]));
    ui.traitRolls = (ui.traitRolls || 0) + 1;
    ui.traitWarn = '';
    const keepIds = [];
    const seen = new Set();
    [...ui.traitLockedIds, ...ui.traitPickedIds].forEach(id => {
      if (byId[id] && !seen.has(id) && keepIds.length < (rules.drawCount || 6)) {
        seen.add(id); keepIds.push(id);
      }
    });
    const out = keepIds.map(id => byId[id]);
    const hasFlaw = out.filter(x => x.tier === 'flaw').length;
    const targetFlaws = Math.max(hasFlaw, Math.min(2, (rules.drawCount || 6) - out.length >= 2 ? 2 : 1));
    const pickOne = (pool) => {
      const avail = pool.filter(x => !seen.has(x.id));
      if (!avail.length) return null;
      const chosen = avail[Math.floor(Math.random() * avail.length)];
      seen.add(chosen.id);
      return chosen;
    };
    const flawsPool = all.filter(x => x.tier === 'flaw');
    while (out.filter(x => x.tier === 'flaw').length < targetFlaws && out.length < (rules.drawCount || 6)) {
      const f = pickOne(flawsPool);
      if (!f) break;
      out.push(f);
    }
    const wantPityRed = !isInit && rules.pityRedEvery > 0 && (ui.traitRolls % rules.pityRedEvery === 0) && !out.some(x => x.tier === 'red');
    if (wantPityRed && out.length < (rules.drawCount || 6)) {
      const r = pickOne(all.filter(x => x.tier === 'red'));
      if (r) out.push(r);
    }
    const posTiers = [['red', 0.11], ['gold', 0.24], ['purple', 0.35], ['blue', 0.30]];
    while (out.length < (rules.drawCount || 6)) {
      const rnd = Math.random();
      let acc = 0, pk = 'blue';
      for (const [tk, w] of posTiers) { acc += w; if (rnd <= acc) { pk = tk; break; } }
      let cand = pickOne(all.filter(x => x.tier === pk));
      if (!cand) cand = pickOne(all.filter(x => x.tier !== 'flaw'));
      if (!cand) cand = pickOne(all);
      if (!cand) break;
      out.push(cand);
    }
    out.sort((a, b) => (getHudTierMeta(a.tier).order - getHudTierMeta(b.tier).order));
    ui.traitPool = out;
  }
  function renderTraitBackfillSheet() {
    const sheet = $id('djhTraitSheet');
    if (!sheet) return;
    const sd = ui.stat || {};
    const calc = calcHudTraitBudget(ui.traitPickedIds);
    const every = calc.rules.pityRedEvery || 5;
    const toNext = every - (ui.traitRolls % every);
    const pityTxt = ui.traitCheat
      ? '天道暗敕 · 全池解禁'
      : (ui.traitRolls > 0 && ui.traitRolls % every === 0
        ? `第 ${ui.traitRolls} 签 · 绝品保底`
        : `第 ${ui.traitRolls} 签 · 再掷 ${toNext} 签必现绝品`);
    const renderList = (ui.traitCheat && ui.traitShowAll)
      ? getHudTraitCatalog().slice().sort((a, b) => getHudTierMeta(a.tier).order - getHudTierMeta(b.tier).order)
      : (ui.traitPool || []);
    sheet.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:10px;border-bottom:1px solid var(--f-line);">
        <strong style="font-size:15.5px;letter-spacing:.18em;color:var(--f-ink);">先天命格 · 掷签补录</strong>
        <button type="button" class="djh-tbtn" id="djhTraitClose" style="padding:4px 10px;font-size:11.5px;">暂缓</button>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--f-soft);">
          <span class="djh-trait-pts" id="djhTraitPtsBadge">余点 <b>${ui.traitCheat ? '∞' : calc.remain}</b> / ${ui.traitCheat ? '∞' : calc.budget}</span>
          <span>${ui.traitCheat ? `已择 ${calc.count} 签` : `${calc.count} / ${calc.rules.maxTotal} 签 · 瑕癖 ${calc.flaws}/${calc.rules.maxFlaws}`}</span>
          <span style="color:var(--f-mute);font-size:11.5px;">${esc(pityTxt)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          ${ui.traitCheat ? `<button type="button" class="djh-tbtn gold" id="djhTraitShowAll">${ui.traitShowAll ? '六签抽卡' : '全池暗库'}</button><button type="button" class="djh-tbtn" id="djhTraitCheatOff">关闭暗敕</button>` : ''}
          <button type="button" class="djh-tbtn gold" id="djhTraitReroll">重掷命签</button>
          <button type="button" class="djh-tbtn" id="djhTraitClear">清空</button>
        </div>
      </div>
      ${calc.objs.length ? `
        <div class="djh-tpicked-box">
          <div class="djh-tpicked-lbl">已定命格</div>
          <div class="djh-tpicked-chips">
            ${calc.objs.map(t => {
              const tm = getHudTierMeta(t.tier);
              const cStr = t.cost < 0 ? `+${Math.abs(t.cost)}` : `-${t.cost}`;
              return `<button type="button" class="djh-tpick-chip is-${esc(t.tier)}" data-ht-unpick="${esc(t.id)}"><span class="djh-t-seal">${esc(tm.seal)}</span><span>${esc(getHudTraitDisplayName(t, sd))}</span><span class="djh-tpick-cost">${cStr}</span><span class="djh-tpick-x">×</span></button>`;
            }).join('')}
          </div>
        </div>
      ` : ''}
      ${ui.traitWarn ? `<div class="djh-note-bar red" style="margin:0;">${esc(ui.traitWarn)}</div>` : ''}
      <div class="djh-trait-grid">
        ${renderList.map(t => {
          const tm = getHudTierMeta(t.tier);
          const isSel = ui.traitPickedIds.includes(t.id);
          const isLock = ui.traitLockedIds.includes(t.id);
          const costStr = t.cost < 0 ? `返 +${Math.abs(t.cost)} 点` : `耗 ${t.cost} 点`;
          return `
            <div class="djh-tcard is-${esc(t.tier)}${isSel ? ' sel' : ''}" data-ht-pick="${esc(t.id)}" title="${esc(t.mech || '')}">
              <div class="djh-tcard-head">
                <span style="display:inline-flex;align-items:center;gap:6px;min-width:0;">
                  <span class="djh-t-seal">${esc(tm.seal)}</span>
                  <span class="djh-t-name">${esc(getHudTraitDisplayName(t, sd))}</span>
                </span>
                <span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
                  <span class="djh-tcard-cost">${esc(costStr)}</span>
                  <button type="button" class="djh-tcard-lock${isLock ? ' on' : ''}" data-ht-lock="${esc(t.id)}">${isLock ? '已锁' : '锁签'}</button>
                </span>
              </div>
              <div class="djh-t-lore">${esc(t.lore)}</div>
              <div class="djh-tcard-foot"><span>${esc(tm.short)} · ${esc(t.cat)}</span><span>${isSel ? '已入命格' : '点此择选'}</span></div>
            </div>
          `;
        }).join('')}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--f-line);">
        <button type="button" class="djh-tbtn" id="djhTraitSkip">凡胎素骨</button>
        <button type="button" class="djh-tbtn seal" id="djhTraitConfirm" ${calc.objs.length ? '' : 'disabled'}>确认落印${calc.objs.length ? `（${calc.objs.length}）` : ''}</button>
      </div>
    `;
    const cls = $id('djhTraitClose');
    if (cls) cls.addEventListener('click', () => { const b = $id('djhTraitBack'); if (b) b.classList.remove('open'); });
    const rr = $id('djhTraitReroll');
    if (rr) rr.addEventListener('click', () => { ui.traitShowAll = false; rollHudTraitPool(false); renderTraitBackfillSheet(); });
    const clr = $id('djhTraitClear');
    if (clr) clr.addEventListener('click', () => { ui.traitPickedIds = []; ui.traitLockedIds = []; ui.traitWarn = ''; renderTraitBackfillSheet(); });
    const shAll = $id('djhTraitShowAll');
    if (shAll) shAll.addEventListener('click', () => { ui.traitShowAll = !ui.traitShowAll; renderTraitBackfillSheet(); });
    const chOff = $id('djhTraitCheatOff');
    if (chOff) chOff.addEventListener('click', () => { ui.traitCheat = false; ui.traitShowAll = false; ui.traitWarn = ''; renderTraitBackfillSheet(); });
    const ptsBdg = $id('djhTraitPtsBadge');
    if (ptsBdg) {
      ptsBdg.addEventListener('click', () => {
        const now = Date.now();
        ui._traitTaps = (ui._traitTaps || []).filter(ts => now - ts < 3000);
        ui._traitTaps.push(now);
        if (ui._traitTaps.length >= 7) {
          ui._traitTaps = [];
          ui.traitCheat = !ui.traitCheat;
          ui.traitShowAll = ui.traitCheat;
          ui.traitWarn = ui.traitCheat ? '✦ 天道暗敕已启：无限命格点、不限条数与瑕癖上限，已展开全池暗库。' : '';
          renderTraitBackfillSheet();
        }
      });
    }
    const togglePick = (id) => {
      const all = getHudTraitCatalog();
      const t = all.find(x => x.id === id);
      if (!t) return;
      ui.traitWarn = '';
      if (ui.traitPickedIds.includes(id)) {
        const next = ui.traitPickedIds.filter(x => x !== id);
        if (!ui.traitCheat) {
          const c2 = calcHudTraitBudget(next);
          if (c2.remain < 0) {
            ui.traitWarn = `需先卸下部分高阶特质（差 ${Math.abs(c2.remain)} 点），方可卸除瑕癖。`;
            renderTraitBackfillSheet();
            return;
          }
        }
        ui.traitPickedIds = next;
      } else {
        if (!ui.traitCheat) {
          const c1 = calcHudTraitBudget(ui.traitPickedIds);
          if (c1.count >= c1.rules.maxTotal) { ui.traitWarn = `最多佩戴 ${c1.rules.maxTotal} 条先天命格。`; renderTraitBackfillSheet(); return; }
          if (t.tier === 'flaw' && c1.flaws >= c1.rules.maxFlaws) { ui.traitWarn = `先天瑕癖至多承受 ${c1.rules.maxFlaws} 条。`; renderTraitBackfillSheet(); return; }
          if (t.cost > 0 && c1.remain < t.cost) { ui.traitWarn = `命格余点不足（需 ${t.cost} 点，余 ${c1.remain} 点），可择 1 条瑕癖换点。`; renderTraitBackfillSheet(); return; }
        }
        ui.traitPickedIds = ui.traitPickedIds.concat(id);
      }
      renderTraitBackfillSheet();
    };
    sheet.querySelectorAll('[data-ht-pick]').forEach(el => {
      el.addEventListener('click', (ev) => {
        if (ev.target && ev.target.closest && ev.target.closest('[data-ht-lock]')) return;
        togglePick(el.dataset.htPick);
      });
    });
    sheet.querySelectorAll('[data-ht-unpick]').forEach(b => b.addEventListener('click', () => togglePick(b.dataset.htUnpick)));
    sheet.querySelectorAll('[data-ht-lock]').forEach(b => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const id = b.dataset.htLock;
        if (ui.traitLockedIds.includes(id)) ui.traitLockedIds = ui.traitLockedIds.filter(x => x !== id);
        else if (ui.traitLockedIds.length < 3) ui.traitLockedIds = ui.traitLockedIds.concat(id);
        renderTraitBackfillSheet();
      });
    });
    let backfillBusy = false;
    const finishBackfill = async (names) => {
      if (backfillBusy) return;
      backfillBusy = true;
      const okB = $id('djhTraitConfirm');
      const skB = $id('djhTraitSkip');
      if (okB) okB.disabled = true;
      if (skB) skB.disabled = true;
      try {
        const clean = cleanTraitArr(names);
        await mutateStat(s => {
          s.主角 = s.主角 || {};
          s.主角.先天特质 = clean.slice(0, 12);
        });
        await writeChatTraitState({ locked: true, skipped: clean.length === 0, traits: clean });
        if (clean.length) {
          await appendTraitsToProtagonistArchive(clean);
        }
        ui.traitsLocked = true;
        ui.traitPickedIds = [];
        ui.traitLockedIds = [];
        ui.traitWarn = '';
        ui.traitCheat = false;
        ui.traitShowAll = false;
        if (clean.length) {
          await recordHudAction(`玩家在岁录完成了先天命格补录：${clean.join('、')}（已落账写入 /主角/先天特质 与《主角入世档案》，战斗/悟机/坊市数值由后台实算，严禁清空或改写）。`);
        }
        const b = $id('djhTraitBack');
        if (b) b.classList.remove('open');
        render();
      } finally {
        backfillBusy = false;
      }
    };
    const skipBtn = $id('djhTraitSkip');
    if (skipBtn) skipBtn.addEventListener('click', () => finishBackfill([]));
    const okBtn = $id('djhTraitConfirm');
    if (okBtn) okBtn.addEventListener('click', () => {
      const chosen = calcHudTraitBudget(ui.traitPickedIds).objs.map(t => getHudTraitDisplayName(t, sd));
      if (!chosen.length) return;
      finishBackfill(chosen);
    });
  }
  if (hostWin.__DJQLN_KONAMI_HANDLER__) {
    try { hostDoc.removeEventListener('keydown', hostWin.__DJQLN_KONAMI_HANDLER__, true); } catch (e) {}
  }
  (() => {
    const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let kPos = 0;
    const onKonami = (e) => {
      if (destroyed) return;
      const tb = $id('djhTraitBack');
      if (!tb || !tb.classList.contains('open')) { kPos = 0; return; }
      const tag = (e.target && e.target.tagName) || '';
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      const k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === KONAMI[kPos]) {
        kPos++;
        if (kPos === KONAMI.length) {
          kPos = 0;
          ui.traitCheat = !ui.traitCheat;
          ui.traitShowAll = ui.traitCheat;
          ui.traitWarn = ui.traitCheat ? '✦ 天道暗敕已启：无限命格点、不限条数与瑕癖上限，已展开全池暗库。' : '';
          renderTraitBackfillSheet();
        }
      } else {
        kPos = k === KONAMI[0] ? 1 : 0;
      }
    };
    hostWin.__DJQLN_KONAMI_HANDLER__ = onKonami;
    onTarget(hostDoc, 'keydown', onKonami, true);
  })();
  function openTraitBackfillModal() {
    if (destroyed || ui.traitsLocked) return;
    if (!ui.traitPool || !ui.traitPool.length) rollHudTraitPool(true);
    syncOverlaysViewport();
    renderTraitBackfillSheet();
    const b = $id('djhTraitBack');
    if (b) b.classList.add('open');
  }
  const openRdSpine = $id('djhOpenReader');
  if (openRdSpine) openRdSpine.addEventListener('click', openReaderModal);
  const openRdDrawer = $id('djhDrReader');
  if (openRdDrawer) openRdDrawer.addEventListener('click', openReaderModal);
  const updPillForge = $id('djhCheckUpdateBtn');
  if (updPillForge) updPillForge.addEventListener('click', () => liveUpdater.open());
  const updPillDrawer = $id('djhDrCheckUpdateBtn');
  if (updPillDrawer) updPillDrawer.addEventListener('click', () => liveUpdater.open());

  // 正文右上角「⚙ 阅读设置」防酒馆 .custom- 前缀改名与 DOMPurify 净化委托（兼容移动端文本节点点击）
  if (hostWin.__DJQLN_GEAR_HANDLER__) {
    try { hostDoc.removeEventListener('click', hostWin.__DJQLN_GEAR_HANDLER__, true); } catch (e) {}
    try { hostDoc.removeEventListener('click', hostWin.__DJQLN_GEAR_HANDLER__, false); } catch (e) {}
  }
  hostWin.__DJQLN_GEAR_HANDLER__ = (ev) => {
    if (destroyed) return;
    const rawT = ev.target;
    const elT = (rawT && rawT.nodeType === 1) ? rawT : (rawT && rawT.parentElement);
    const trigger = elT && elT.closest ? elT.closest('.dj-gear-trigger, .custom-dj-gear-trigger, [data-dj-reader-trigger]') : null;
    if (trigger) {
      ev.preventDefault();
      ev.stopPropagation();
      openReaderModal();
      return;
    }
    const cgTrigger = elT && elT.closest ? elT.closest('[data-dj-cg-open]') : null;
    if (cgTrigger) {
      ev.preventDefault();
      ev.stopPropagation();
      const nm = cgTrigger.getAttribute('data-dj-cg-open');
      if (nm) openCgModal(nm);
      return;
    }
    const avaTrigger = elT && elT.closest ? elT.closest('[data-dj-ava-edit]') : null;
    if (avaTrigger) {
      ev.preventDefault();
      ev.stopPropagation();
      const k = avaTrigger.getAttribute('data-dj-ava-edit') || '';
      const lbl = avaTrigger.getAttribute('data-dj-ava-label') || k;
      if (k) openAvatarModal({ key: k, label: lbl, isPlayer: k === PLAYER_AVATAR_KEY });
    }
  };
  onTarget(hostDoc, 'click', hostWin.__DJQLN_GEAR_HANDLER__, true);

  // 正文对白智能增强：独立对白段自动升级为预览图同款青瓷竖栏阴影卡；混排段落里的中文对白自动套用柔和楷体对白底纹
  function isStandaloneDialogue(text) {
    const s = String(text || '').trim();
    if (s.length < 3) return false;
    const pairs = { '「': '」', '『': '』', '“': '”' };
    const closeCh = pairs[s[0]];
    if (!closeCh || s[s.length - 1] !== closeCh) return false;
    let depth = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === s[0]) depth++;
      else if (ch === closeCh) {
        depth--;
        if (depth === 0 && i < s.length - 1) return false;
      }
    }
    return depth === 0;
  }

  function wrapInlineChineseQuotes(el) {
    if (!el || el.dataset.djDlgDone === '1') return;
    el.dataset.djDlgDone = '1';
    const quoteRe = /(「[^」\n]{1,420}」|『[^』\n]{1,420}』|“[^”\n]{1,420}”)/g;
    const walker = hostDoc.createTreeWalker(el, 4, null);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      const tag = parent.tagName;
      if (tag === 'Q' || tag === 'SCRIPT' || tag === 'STYLE' || parent.classList.contains('dj-dlg-inline')) continue;
      if (/[「『“]/.test(node.nodeValue || '')) textNodes.push(node);
    }
    textNodes.forEach((tn) => {
      const raw = tn.nodeValue || '';
      quoteRe.lastIndex = 0;
      let match;
      let lastIdx = 0;
      let changed = false;
      const frag = hostDoc.createDocumentFragment();
      while ((match = quoteRe.exec(raw)) !== null) {
        const seg = match[0];
        const inner = seg.slice(1, -1);
        const isSpoken = /[，。！？…；：、]/.test(inner) || inner.length >= 8;
        if (!isSpoken) continue;
        changed = true;
        if (match.index > lastIdx) frag.appendChild(hostDoc.createTextNode(raw.slice(lastIdx, match.index)));
        const sp = hostDoc.createElement('span');
        sp.className = 'dj-dlg-inline';
        sp.textContent = seg;
        frag.appendChild(sp);
        lastIdx = match.index + seg.length;
      }
      if (changed) {
        if (lastIdx < raw.length) frag.appendChild(hostDoc.createTextNode(raw.slice(lastIdx)));
        if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
      }
    });
  }

  const STORY_BLOCK_TAGS = new Set(['DIV', 'P', 'PRE', 'BLOCKQUOTE', 'ARTICLE', 'SECTION', 'HEADER', 'FOOTER', 'UL', 'OL', 'LI', 'TABLE', 'HR', 'STYLE', 'SCRIPT', 'DETAILS', 'FIGURE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6']);

  // 兼容酒馆真实 DOM：marked.js / DOMPurify 常把 .custom-dj-story-body 内的正文输出为散落文本节点 + \n\n 或 <br>（或单 <p> 内含多个 <br>），统一规范为语义 <p> 后再执行对白与丹青剧场渲染
  function normalizeStoryBodyParagraphs(body) {
    if (!body || !body.childNodes || !body.childNodes.length) return;
    // 1. 先检查是否存在散落文本节点 / <br> / 行内节点直接挂在 body 下
    let hasLoose = false;
    for (let i = 0; i < body.childNodes.length; i++) {
      const n = body.childNodes[i];
      if (!n) continue;
      if (n.nodeType === 3 && /\S/.test(n.nodeValue || '')) { hasLoose = true; break; }
      if (n.nodeType === 1 && (n.tagName === 'BR' || !STORY_BLOCK_TAGS.has(n.tagName))) { hasLoose = true; break; }
    }
    if (hasLoose) {
      const nodes = Array.from(body.childNodes);
      const out = [];
      let cur = [];
      const flush = () => {
        if (!cur.length) return;
        const hasVal = cur.some(x => (x.nodeType === 3 ? /\S/.test(x.nodeValue || '') : true));
        if (hasVal) {
          const p = hostDoc.createElement('p');
          p.className = 'dj-auto-p';
          cur.forEach(x => p.appendChild(x));
          out.push(p);
        }
        cur = [];
      };
      nodes.forEach(n => {
        if (!n) return;
        if (n.nodeType === 1) {
          if (n.tagName === 'BR') { flush(); return; }
          if (STORY_BLOCK_TAGS.has(n.tagName)) { flush(); out.push(n); return; }
          cur.push(n);
          return;
        }
        if (n.nodeType === 3) {
          const raw = n.nodeValue || '';
          if (!raw.includes('\n')) {
            if (/\S/.test(raw) || cur.length) cur.push(n);
            return;
          }
          const parts = raw.split(/\r?\n+/);
          parts.forEach((seg, idx) => {
            if (idx > 0) flush();
            if (/\S/.test(seg)) cur.push(hostDoc.createTextNode(seg.trim()));
          });
        }
      });
      flush();
      if (out.length) {
        body.textContent = '';
        out.forEach(el => body.appendChild(el));
      }
    }
    // 2. 再处理单个 <p> 内被 <br> 或原始换行拼接在一起的多段正文（酒馆 breaks:true / false 两种形态全兼容）
    const directPs = Array.from(body.children || []).filter(ch => ch && ch.tagName === 'P' && !ch.hasAttribute('data-dj-dlg-orig'));
    directPs.forEach(p => {
      const hasBr = Boolean(p.querySelector && p.querySelector('br'));
      const rawTxt = p.textContent || '';
      const hasMultiLineExplicit = rawTxt.includes('\n') && EXPLICIT_DLG_INLINE_RE.test(rawTxt);
      if (!p.childNodes || (!hasBr && !hasMultiLineExplicit)) return;
      const nodes = Array.from(p.childNodes);
      const chunks = [];
      let cur = [];
      const flushP = () => {
        if (!cur.length) return;
        if (cur.some(x => (x.nodeType === 3 ? /\S/.test(x.nodeValue || '') : true))) {
          const np = hostDoc.createElement('p');
          np.className = 'dj-auto-p';
          cur.forEach(x => np.appendChild(x));
          chunks.push(np);
        }
        cur = [];
      };
      nodes.forEach(n => {
        if (n && n.nodeType === 1 && n.tagName === 'BR') { flushP(); return; }
        if (hasMultiLineExplicit && n && n.nodeType === 3 && (n.nodeValue || '').includes('\n')) {
          const parts = (n.nodeValue || '').split(/\r?\n+/);
          parts.forEach((seg, idx) => {
            if (idx > 0) flushP();
            if (/\S/.test(seg)) cur.push(hostDoc.createTextNode(seg.trim()));
          });
          return;
        }
        cur.push(n);
      });
      flushP();
      if (chunks.length > 1 && p.parentNode === body) {
        chunks.forEach(np => body.insertBefore(np, p));
        p.remove();
      }
    });
  }

  let isEnhancingStoryDom = false;
  function enhanceStoryDialogues() {
    if (destroyed || isEnhancingStoryDom) return;
    isEnhancingStoryDom = true;
    try {
      const bodies = hostDoc.querySelectorAll('#chat .dj-story-body, #chat .custom-dj-story-body, .dj-story-body, .custom-dj-story-body');
      bodies.forEach((body) => {
        if (typeof isMessageCurrentlyGenerating === 'function' && isMessageCurrentlyGenerating(body)) return;
        normalizeStoryBodyParagraphs(body);
        const ps = body.querySelectorAll('p');
        ps.forEach((p) => {
          if (p.closest('blockquote, .dj-dlg-stage, .dj-cb-card, .custom-dj-cb-card, .dj-bt-card, .custom-dj-bt-card, .dj-pf-card, .custom-dj-pf-card, .dj-gz-wrap, .custom-dj-gz-wrap, .dj-rm-wrap, .custom-dj-rm-wrap, .dj-fs-wrap, .custom-dj-fs-wrap, .dj-nb-wrap, .custom-dj-nb-wrap, .dj-sa-wrap, .custom-dj-sa-wrap, .dj-lv-wrap, .custom-dj-lv-wrap, .dj-bd-wrap, .custom-dj-bd-wrap, .dj-xc-raw, .custom-dj-xc-raw') || p.classList.contains('dj-dlg-plain')) return;
          const t = (p.textContent || '').trim();
          if (EXPLICIT_DLG_RE.test(t)) return;
          if (isStandaloneDialogue(t)) {
            if (!p.classList.contains('dj-dlg-block')) p.classList.add('dj-dlg-block');
          } else {
            wrapInlineChineseQuotes(p);
          }
        });
      });
    } catch (_) {}
    try {
      enhanceBondScrollPortraits();
    } finally {
      isEnhancingStoryDom = false;
    }
  }

  if (hostWin.__DJQLN_DLG_OBSERVER__) {
    try { hostWin.__DJQLN_DLG_OBSERVER__.disconnect(); } catch (_) {}
  }
  try {
    let dlgTimer = null;
    const scheduleEnhance = () => {
      if (isEnhancingStoryDom || dlgTimer) return;
      dlgTimer = setTimeout(() => { dlgTimer = null; enhanceStoryDialogues(); }, 60);
    };
    const chatNode = hostDoc.getElementById('chat') || hostDoc.body;
    if (chatNode && typeof hostWin.MutationObserver === 'function') {
      const mo = new hostWin.MutationObserver(scheduleEnhance);
      mo.observe(chatNode, { childList: true, subtree: true });
      hostWin.__DJQLN_DLG_OBSERVER__ = mo;
      addDisposer(() => {
        if (dlgTimer) { clearTimeout(dlgTimer); dlgTimer = null; }
        try { mo.disconnect(); } catch (_) {}
      });
    }
    enhanceStoryDialogues();
  } catch (_) {}
