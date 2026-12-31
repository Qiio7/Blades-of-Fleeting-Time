  // 悬浮丸自由拖拽 + 触屏直开（效仿《龙族小手机》onPointerUp 判定轻点，彻底避免移动浏览器 setPointerCapture 吞掉 click）
  const orbEl = $id('djhOrb');
  const ORB_POS_KEY = 'djqln_orb_pos_v2';
  let orbDragged = false;
  let lastOrbOpenAt = 0;

  function getViewportSize() {
    const r = getViewportRect();
    return { vw: r.w, vh: r.h };
  }

  function applyOrbPos(left, top, save) {
    const { x: vx, y: vy, w: vw, h: vh } = getViewportRect();
    const rect = orbEl.getBoundingClientRect();
    const ow = Math.max(44, Math.round(rect.width || (vw <= 760 ? 92 : 148)));
    const oh = Math.max(38, Math.round(rect.height || 44));
    const minY = vy + (vw <= 760 ? 52 : 16);
    const maxX = Math.max(vx + 6, vx + vw - ow - 8);
    const maxY = Math.max(minY, vy + vh - oh - (vw <= 760 ? 78 : 16));
    const cx = Math.max(vx + 8, Math.min(maxX, Math.round(left)));
    const cy = Math.max(minY, Math.min(maxY, Math.round(top)));
    orbEl.style.left = `${cx}px`;
    orbEl.style.top = `${cy}px`;
    orbEl.style.right = 'auto';
    orbEl.style.bottom = 'auto';
    if (save) {
      try { localStorage.setItem(ORB_POS_KEY, JSON.stringify({ x: cx - vx, y: cy - vy })); } catch (e) {}
    }
  }

  function initOrbPos() {
    const { x: vx, y: vy, w: vw, h: vh } = getViewportRect();
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(ORB_POS_KEY) || 'null'); } catch (e) {}
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      applyOrbPos(vx + saved.x, vy + saved.y, false);
      return;
    }
    const isNarrow = vw <= 760 || vh > vw;
    const defX = vx + (isNarrow ? (vw - 102) : (vw - 176));
    const defY = vy + (isNarrow ? Math.round(vh * 0.52) : (vh - 150));
    applyOrbPos(defX, defY, false);
  }

  (function bindOrbDrag() {
    let active = false, startX = 0, startY = 0, baseX = 0, baseY = 0, pointerId = null;
    const DRAG_PX = 12;
    const getPt = (e) => {
      if (e.touches && e.touches[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      if (e.changedTouches && e.changedTouches[0]) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
      return { x: e.clientX, y: e.clientY };
    };

    const onDown = (e) => {
      if (e.type === 'mousedown' && e.button !== 0) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const pt = getPt(e);
      const rect = orbEl.getBoundingClientRect();
      active = true;
      orbDragged = false;
      startX = pt.x; startY = pt.y;
      baseX = rect.left; baseY = rect.top;
      pointerId = e.pointerId != null ? e.pointerId : null;
      if (pointerId != null && orbEl.setPointerCapture) {
        try { orbEl.setPointerCapture(pointerId); } catch (_) {}
      }
      orbEl.classList.add('dragging');
    };

    const onMove = (e) => {
      if (!active) return;
      if (pointerId != null && e.pointerId != null && e.pointerId !== pointerId) return;
      const pt = getPt(e);
      const dx = pt.x - startX;
      const dy = pt.y - startY;
      if (!orbDragged && Math.hypot(dx, dy) >= DRAG_PX) orbDragged = true;
      if (orbDragged) {
        if (e.cancelable) e.preventDefault();
        applyOrbPos(baseX + dx, baseY + dy, false);
      }
    };

    const onUp = (e) => {
      if (!active) return;
      if (pointerId != null && e && e.pointerId != null && e.pointerId !== pointerId) return;
      const wasCancel = e && (e.type === 'pointercancel' || e.type === 'touchcancel');
      active = false;
      orbEl.classList.remove('dragging');
      if (pointerId != null && orbEl.releasePointerCapture) {
        try { orbEl.releasePointerCapture(pointerId); } catch (_) {}
      }
      pointerId = null;
      if (orbDragged) {
        const rect = orbEl.getBoundingClientRect();
        applyOrbPos(rect.left, rect.top, true);
        setTimeout(() => { orbDragged = false; }, 120);
      } else if (!wasCancel) {
        lastOrbOpenAt = Date.now();
        openForge();
      }
    };

    if ('PointerEvent' in hostWin) {
      orbEl.addEventListener('pointerdown', onDown);
      onTarget(hostWin, 'pointermove', onMove, { passive: false });
      onTarget(hostWin, 'pointerup', onUp);
      onTarget(hostWin, 'pointercancel', onUp);
    } else {
      orbEl.addEventListener('mousedown', onDown);
      onTarget(hostWin, 'mousemove', onMove);
      onTarget(hostWin, 'mouseup', onUp);
      orbEl.addEventListener('touchstart', onDown, { passive: true });
      onTarget(hostWin, 'touchmove', onMove, { passive: false });
      onTarget(hostWin, 'touchend', onUp);
      onTarget(hostWin, 'touchcancel', onUp);
    }
    orbEl.addEventListener('dragstart', e => e.preventDefault());
  })();

  initOrbPos();
  const onOrbViewportResize = () => {
    if (destroyed) return;
    const rect = orbEl.getBoundingClientRect();
    applyOrbPos(rect.left, rect.top, false);
  };
  onTarget(hostWin, 'resize', onOrbViewportResize);
  onTarget(hostWin, 'orientationchange', () => setTimeout(() => { if (!destroyed) initOrbPos(); }, 120));
  if (hostWin.visualViewport) {
    onTarget(hostWin.visualViewport, 'resize', onOrbViewportResize);
  }

  function closeForge() {
    const bp = $id('djhBackdrop');
    if (bp) bp.classList.remove('open');
    const body = $id('djhBody');
    if (body) body.innerHTML = '';
  }

  function openDrawer(tabName) {
    if (destroyed) return;
    if (tabName) ui.drawerTab = tabName;
    root.querySelectorAll('.djh-dr-tab').forEach(b => b.classList.toggle('active', b.dataset.drtab === ui.drawerTab));
    closeForge();
    syncDrawerAboveInput();
    const db = $id('djhDrawerBack');
    if (db) db.classList.add('open');
    render();
  }
  function closeDrawer() {
    const db = $id('djhDrawerBack');
    if (db) db.classList.remove('open');
    const drBody = $id('djhDrawerBody');
    if (drBody) drBody.innerHTML = '';
  }

  function openForge(tabName) {
    if (destroyed) return;
    if (tabName) ui.tab = tabName;
    root.querySelectorAll('.djh-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === ui.tab));
    closeDrawer();
    syncOverlaysViewport();
    const bp = $id('djhBackdrop');
    if (bp) bp.classList.add('open');
    render();
  }

  const cycleStoryTone = () => {
    const order = ['paper', 'warm', 'night'];
    const cur = order.indexOf(ui.storyTone);
    ui.storyTone = order[(cur + 1) % order.length];
    applyStoryPrefs();
    render();
  };

  $id('djhDockBar').addEventListener('click', (e) => {
    const rawT = e.target;
    const elT = (rawT && rawT.nodeType === 1) ? rawT : (rawT && rawT.parentElement);
    if (elT && elT.closest && elT.closest('#djhDockFoldBtn, #djhDockToneBtn, #djhDockForgeBtn')) return;
    openDrawer();
  });
  const dockForgeBtn = $id('djhDockForgeBtn');
  if (dockForgeBtn) {
    dockForgeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openForge();
    });
  }
  const dockToneBtn = $id('djhDockToneBtn');
  if (dockToneBtn) {
    dockToneBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      cycleStoryTone();
    });
  }
  $id('djhDockOpenBtn').addEventListener('click', (e) => { e.stopPropagation(); openDrawer(); });
  $id('djhDockFoldBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    ui.dockCollapsed = true;
    try { localStorage.setItem('djqln_dock_collapsed', '1'); } catch (_) {}
    $id('djhDockWrap').classList.add('collapsed');
  });
  $id('djhDockUnfoldBtn').addEventListener('click', () => {
    ui.dockCollapsed = false;
    try { localStorage.setItem('djqln_dock_collapsed', '0'); } catch (_) {}
    $id('djhDockWrap').classList.remove('collapsed');
  });
  $id('djhDrClose').addEventListener('click', closeDrawer);
  const drGrab = $id('djhDrGrab');
  if (drGrab) drGrab.addEventListener('click', closeDrawer);
  $id('djhDrawerBack').addEventListener('click', e => { if (e.target.id === 'djhDrawerBack') closeDrawer(); });
  const drToneEl = $id('djhDrTone');
  if (drToneEl) drToneEl.addEventListener('click', cycleStoryTone);
  $id('djhDrToForge').addEventListener('click', () => openForge());
  const drFwBtn = $id('djhDrFw');
  if (drFwBtn) drFwBtn.addEventListener('click', () => openFengwuzhi());
  root.querySelectorAll('.djh-dr-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      ui.drawerTab = btn.dataset.drtab;
      if (ui.drawerTab === 'meridian') { ui.meridianView = null; ui.meridianPick = null; }
      root.querySelectorAll('.djh-dr-tab').forEach(b => b.classList.toggle('active', b === btn));
      render();
    });
  });

  orbEl.addEventListener('click', () => {
    if (orbDragged || (Date.now() - lastOrbOpenAt) < 420) return;
    openForge();
  });
  $id('djhOpenDrawer').addEventListener('click', () => openDrawer());
  const openFwBtn = $id('djhOpenFw');
  if (openFwBtn) openFwBtn.addEventListener('click', () => openFengwuzhi());
  $id('djhClose').addEventListener('click', closeForge);
  $id('djhBackdrop').addEventListener('click', e => {
    if (e.target.id === 'djhBackdrop') closeForge();
  });
  const fanDockEl = $id('djhFanDock');
  if (fanDockEl) {
    (function bindFanDrag() {
      let active = false, startX = 0, startY = 0, baseX = 0, baseY = 0, pointerId = null, downTarget = null;
      const DRAG_PX = 12;
      const getPt = (e) => {
        if (e.touches && e.touches[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
        if (e.changedTouches && e.changedTouches[0]) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
        return { x: e.clientX, y: e.clientY };
      };

      const onDown = (e) => {
        if (e.type === 'mousedown' && e.button !== 0) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const pt = getPt(e);
        const rect = fanDockEl.getBoundingClientRect();
        const rawT = e.target;
        const elT = (rawT && rawT.nodeType === 1) ? rawT : (rawT && rawT.parentElement);
        downTarget = elT && elT.closest ? elT.closest('[data-fan-open], #djhFanFold') : null;
        active = true;
        fanDragged = false;
        startX = pt.x; startY = pt.y;
        baseX = rect.left; baseY = rect.top;
        pointerId = e.pointerId != null ? e.pointerId : null;
        if (pointerId != null && fanDockEl.setPointerCapture) {
          try { fanDockEl.setPointerCapture(pointerId); } catch (_) {}
        }
        fanDockEl.classList.add('dragging');
      };

      const onMove = (e) => {
        if (!active) return;
        if (pointerId != null && e.pointerId != null && e.pointerId !== pointerId) return;
        const pt = getPt(e);
        const dx = pt.x - startX;
        const dy = pt.y - startY;
        if (!fanDragged && Math.hypot(dx, dy) >= DRAG_PX) fanDragged = true;
        if (fanDragged) {
          if (e.cancelable) e.preventDefault();
          applyFanPos(baseX + dx, baseY + dy, false);
        }
      };

      const onUp = (e) => {
        if (!active) return;
        if (pointerId != null && e && e.pointerId != null && e.pointerId !== pointerId) return;
        const wasCancel = e && (e.type === 'pointercancel' || e.type === 'touchcancel');
        const tapEl = downTarget;
        downTarget = null;
        active = false;
        fanDockEl.classList.remove('dragging');
        if (pointerId != null && fanDockEl.releasePointerCapture) {
          try { fanDockEl.releasePointerCapture(pointerId); } catch (_) {}
        }
        pointerId = null;
        if (fanDragged) {
          const rect = fanDockEl.getBoundingClientRect();
          applyFanPos(rect.left, rect.top, true);
          setTimeout(() => { fanDragged = false; }, 160);
        } else if (!wasCancel && tapEl) {
          lastFanActAt = Date.now();
          if (tapEl.id === 'djhFanFold') {
            ui.fanFolded = !ui.fanFolded;
            try { localStorage.setItem('djqln_fan_folded', ui.fanFolded ? '1' : '0'); } catch (_) {}
            syncFanDock(ui.stat || {});
          } else if (tapEl.dataset && tapEl.dataset.fanOpen) {
            openCgModal(tapEl.dataset.fanOpen);
          }
        }
      };

      if ('PointerEvent' in hostWin) {
        fanDockEl.addEventListener('pointerdown', onDown);
        onTarget(hostWin, 'pointermove', onMove, { passive: false });
        onTarget(hostWin, 'pointerup', onUp);
        onTarget(hostWin, 'pointercancel', onUp);
      } else {
        fanDockEl.addEventListener('mousedown', onDown);
        onTarget(hostWin, 'mousemove', onMove);
        onTarget(hostWin, 'mouseup', onUp);
        fanDockEl.addEventListener('touchstart', onDown, { passive: true });
        onTarget(hostWin, 'touchmove', onMove, { passive: false });
        onTarget(hostWin, 'touchend', onUp);
        onTarget(hostWin, 'touchcancel', onUp);
      }
      fanDockEl.addEventListener('dragstart', e => e.preventDefault());
    })();
  }
  const fanFoldBtn = $id('djhFanFold');
  if (fanFoldBtn) {
    fanFoldBtn.addEventListener('click', () => {
      if (fanDragged || (Date.now() - lastFanActAt) < 420) return;
      ui.fanFolded = !ui.fanFolded;
      try { localStorage.setItem('djqln_fan_folded', ui.fanFolded ? '1' : '0'); } catch (_) {}
      syncFanDock(ui.stat || {});
    });
  }
  const cgBackEl = $id('djhCgBack');
  if (cgBackEl) {
    cgBackEl.addEventListener('click', (e) => {
      if (e.target.id === 'djhCgBack') cgBackEl.classList.remove('open');
    });
  }
  $id('djhTheme').addEventListener('click', () => {
    cycleStoryTone();
  });
  root.querySelectorAll('.djh-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      ui.tab = btn.dataset.tab;
      root.querySelectorAll('.djh-nav-btn').forEach(b => b.classList.toggle('active', b === btn));
      render();
    });
  });

  try {
    const on = typeof eventOn === 'function' ? eventOn : hostWin.eventOn;
    const off = typeof eventRemoveListener === 'function' ? eventRemoveListener : hostWin.eventRemoveListener;
    const te = (typeof tavern_events !== 'undefined' && tavern_events) || window.tavern_events || hostWin.tavern_events || {};
    const subEvent = (evName, fn) => {
      if (!evName || typeof on !== 'function') return;
      on(evName, fn);
      if (typeof off === 'function') {
        addDisposer(() => { try { off(evName, fn); } catch (_) {} });
      }
    };
    if (typeof on === 'function') {
      // 自动刷新：事件只负责“叫醒”，合并成一次延迟刷新，并在稍后补读一次存储校准
      let autoTimers = [];
      const scheduleAuto = (delays) => {
        autoTimers.forEach(t => clearTimeout(t));
        autoTimers = (delays || [120, 900]).map(d => setTimeout(() => { renderCore(null, true); }, d));
      };
      addDisposer(() => { autoTimers.forEach(t => clearTimeout(t)); autoTimers = []; });
      for (const [k, fallback] of [
        ['MESSAGE_RECEIVED', 'message_received'], ['MESSAGE_SWIPED', 'message_swiped'],
        ['MESSAGE_DELETED', 'message_deleted'], ['MESSAGE_EDITED', 'message_edited'],
        ['MESSAGE_UPDATED', 'message_updated'], ['GENERATION_ENDED', 'generation_ended']
      ]) subEvent(te[k] || fallback, () => {
        if (k === 'MESSAGE_RECEIVED') { ui.bagMsg = ''; ui.marketMsg = ''; ui.beastMsg = ''; }
        scheduleAuto([120, 900]);
      });
      subEvent(te.CHAT_CHANGED || 'chat_changed', () => { ui.bagMsg = ''; ui.marketMsg = ''; ui.beastMsg = ''; lastRenderSig = ''; render(); scheduleAuto([300, 1000]); });
      subEvent('mag_variable_updated', () => scheduleAuto([150, 900]));
      // MVU 会先发“更新结束”事件、后写存储：先保留已缓存的暂停与特质锁，避免约 200ms 闪回
      const onMvuVars = (vars) => {
        try {
          const st = vars && vars.stat_data;
          if (st && typeof st === 'object' && Object.keys(st).length) {
            const viewSt = (ui.stat && ui.stat.江湖 && ui.stat.江湖.剧情线 && ui.stat.江湖.剧情线.暂停自动接入 === true)
              ? { ...st, 江湖: { ...(st.江湖 || {}), 剧情线: { ...((st.江湖 && st.江湖.剧情线) || {}), 暂停自动接入: true } } }
              : st;
            renderCore(viewSt, true);
          }
        } catch (_) {}
        scheduleAuto([200, 900]);
      };
      let mvuBound = false;
      const bindMvu = () => {
        if (destroyed) return;
        const mvu = (typeof Mvu !== 'undefined' && Mvu) || window.Mvu || hostWin.Mvu;
        if (!mvuBound && mvu && mvu.events) {
          mvuBound = true;
          if (mvu.events.VARIABLE_UPDATE_ENDED) subEvent(mvu.events.VARIABLE_UPDATE_ENDED, onMvuVars);
          if (mvu.events.VARIABLE_INITIALIZED) subEvent(mvu.events.VARIABLE_INITIALIZED, onMvuVars);
        }
      };
      bindMvu();
      const waitInit = typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized : hostWin.waitGlobalInitialized;
      if (!mvuBound && typeof waitInit === 'function') {
        Promise.resolve(waitInit('Mvu')).then(bindMvu).catch(() => {});
      }
    }
  } catch (e) {}

