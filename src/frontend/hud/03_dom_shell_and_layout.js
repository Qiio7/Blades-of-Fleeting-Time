  const root = hostDoc.createElement('div');
  root.id = 'djqln-hud-root';
  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('djqln_theme') || 'light'; } catch (e) {}
  root.setAttribute('data-theme', savedTheme);

  const CASKET_SVG = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"><path d="M10 2.4 17 6.2v7.6L10 17.6 3 13.8V6.2L10 2.4Z"/><path d="M3 6.2 10 10l7-3.8M10 10v7.6"/><path d="M7.8 8.8 10 10l2.2-1.2" stroke="#d6b676"/></svg>`;
  const HP_FLOW_SVG = `<svg viewBox="0 0 92 18" preserveAspectRatio="none"><defs><linearGradient id="djHpG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#6e1612" stop-opacity=".45"/><stop offset="55%" stop-color="#c93930"/><stop offset="100%" stop-color="#ff7a6b"/></linearGradient></defs><path d="M2 9 C18 3,34 15,52 9 C68 4,80 13,90 8" fill="none" stroke="url(#djHpG)" stroke-width="4.2" stroke-linecap="round" opacity=".32"/><path d="M2 9 C22 13,44 5,64 10 C76 12,84 8,90 9" fill="none" stroke="url(#djHpG)" stroke-width="2.4" stroke-linecap="round" opacity=".68"/><line x1="2" y1="9" x2="90" y2="9" stroke="url(#djHpG)" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  const QI_FLOW_SVG = `<svg viewBox="0 0 92 18" preserveAspectRatio="none"><defs><linearGradient id="djQiG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#f2d692"/><stop offset="48%" stop-color="#c4b986"/><stop offset="100%" stop-color="#5ec2c6"/></linearGradient></defs><path d="M2 9 C16 15,36 3,54 9 C70 14,80 5,90 9" fill="none" stroke="url(#djQiG)" stroke-width="4.2" stroke-linecap="round" opacity=".34"/><path d="M2 9 C20 5,42 13,62 8 C75 5,84 11,90 9" fill="none" stroke="url(#djQiG)" stroke-width="2.4" stroke-linecap="round" opacity=".72"/><line x1="2" y1="9" x2="90" y2="9" stroke="url(#djQiG)" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  const RAIL_BG_SVG = `<svg viewBox="0 0 92 18" preserveAspectRatio="none"><line class="djh-rail-line" x1="2" y1="9" x2="90" y2="9" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  const TASSEL_SVG = `<svg class="djh-fan-tassel" viewBox="0 0 10 18" fill="none"><line x1="5" y1="0" x2="5" y2="6" stroke="#d6b676" stroke-width="1"/><circle cx="5" cy="7.5" r="2.2" fill="#7bc2c4" stroke="#e8d3a0" stroke-width=".7"/><path d="M5 10 L3.4 17 M5 10 L5 17.5 M5 10 L6.6 17" stroke="#6aaeb0" stroke-width=".9" stroke-linecap="round" opacity=".88"/></svg>`;

  root.innerHTML = `
    <button class="djh-orb" id="djhOrb" type="button" title="展开流年匣 · 研武 / 创招 / 立派 / 舆图 / 坊市（可拖拽）">
      <span class="djh-orb-tip" id="djhOrbSub">研武 · 创招 · 立派 · 舆图</span>
      <span class="djh-orb-seal">
        <span class="djh-orb-diamond"></span>
        <span class="djh-orb-diamond-in"></span>
        <span class="djh-orb-glyph">流年</span>
        <i class="djh-orb-dot"></i>
      </span>
      <span class="djh-orb-cord"></span>
    </button>

    <div class="djh-dock-wrap" id="djhDockWrap">
      <div class="djh-dock" id="djhDockBar" title="点击自底部唤起大景岁录档案抽屉">
        <div class="djh-dock-left">
          <span class="djh-dock-seal" id="djhDockSeal" title="刀剑遣流年 · 岁录"><b>岁</b><b>录</b><b>刀</b><b>剑</b></span>
          <span class="djh-dock-identity">
            <span class="djh-dock-name" id="djhDockName">无名游侠</span>
            <span class="djh-dock-dot">·</span>
            <span class="djh-dock-realm" id="djhDockRealm">一生</span>
          </span>
          <span class="djh-dock-sep"></span>
          <span class="djh-dock-bars">
            <span class="djh-dock-bar">气血<span class="djh-dock-flow">${RAIL_BG_SVG}<span class="djh-dock-flow-clip" id="djhDockHpFill" style="width:100%">${HP_FLOW_SVG}</span></span><b id="djhDockHpNum">100</b></span>
            <span class="djh-dock-bar">真气<span class="djh-dock-flow">${RAIL_BG_SVG}<span class="djh-dock-flow-clip" id="djhDockQiFill" style="width:100%">${QI_FLOW_SVG}</span></span><b id="djhDockQiNum">100</b></span>
          </span>
          <span class="djh-dock-plot" id="djhDockPlot">自由游历</span>
          <span class="djh-dock-loc" id="djhDockLoc">襄州 · 2两500文</span>
        </div>
        <div class="djh-dock-right">
          <button type="button" class="djh-dock-btn" id="djhDockForgeBtn" title="打开流年匣（研武·立派·舆图·坊市）">${CASKET_SVG}<span>流年匣</span></button>
          <button type="button" class="djh-dock-btn" id="djhDockToneBtn" title="一键切换 素宣 / 暖笺 / 玄墨 三套主题">${savedTheme === 'dark' ? '玄墨' : '素宣'}</button>
          <button type="button" class="djh-dock-btn primary" id="djhDockOpenBtn">▴ 岁录</button>
          <button type="button" class="djh-dock-btn" id="djhDockFoldBtn" title="收起为细条">▾</button>
        </div>
      </div>
      <button type="button" class="djh-dock-mini" id="djhDockUnfoldBtn">${BLADE_SVG}<span>▴ 展开岁录 · 刀剑遣流年</span></button>
    </div>

    <div class="djh-drawer-back" id="djhDrawerBack">
      <div class="djh-drawer">
        <div class="djh-dr-grab" id="djhDrGrab" title="点击合起岁录"><i></i></div>
        <div class="djh-dr-head">
          <div class="djh-dr-brand" style="display:flex;align-items:center;gap:8px;">
            <span>刀剑遣流年</span>
            <button type="button" class="djh-ver-pill" id="djhDrCheckUpdateBtn" title="在线热更新中心（正式版 / Test 抢先通道）">v${esc((LIVE_UPD_CFG && LIVE_UPD_CFG.version) || '3.2.0')}</button>
          </div>
          <div class="djh-dr-tabs">
            <button type="button" class="djh-dr-tab active" data-drtab="self">主角岁录<i class="djh-tab-dot"></i></button>
            <button type="button" class="djh-dr-tab" data-drtab="meridian">脉境<i class="djh-tab-dot"></i></button>
            <button type="button" class="djh-dr-tab" data-drtab="npcs">人物志<i class="djh-tab-dot"></i></button>
            <button type="button" class="djh-dr-tab" data-drtab="story">剧情岁时<i class="djh-tab-dot"></i></button>
            <button type="button" class="djh-dr-tab" data-drtab="bag">行囊装备<i class="djh-tab-dot"></i></button>
          </div>
          <div class="djh-dr-acts">
            <button type="button" class="djh-sp-act" id="djhDrFw" title="打开流年风物志（十二州势力、人物、风声、榜谱与通识）">风物志</button>
            <button type="button" class="djh-sp-act" id="djhDrTone" title="切换 素宣 / 暖笺 / 玄墨">${savedTheme === 'dark' ? '玄墨' : '素宣'}</button>
            <button type="button" class="djh-sp-act" id="djhDrReader" title="调整正文字体、字号、行距与三套皮肤">阅读</button>
            <button type="button" class="djh-sp-act" id="djhDrToForge">流年匣</button>
            <button type="button" class="djh-sp-act" id="djhDrClose">收起</button>
          </div>
        </div>
        <div class="djh-dr-body" id="djhDrawerBody"></div>
      </div>
    </div>

    <div class="djh-back" id="djhBackdrop">
      <div class="djh-folio" id="djhFolio" data-active-tab="train">
        ${FORGE_DARK_IMG && FORGE_DARK_IMG.startsWith('data:image/') ? `<img class="djh-folio-bg is-dark" src="${FORGE_DARK_IMG}" alt="" aria-hidden="true">` : ''}
        ${FORGE_XUAN_IMG && FORGE_XUAN_IMG.startsWith('data:image/') ? `<img class="djh-folio-bg is-xuan" src="${FORGE_XUAN_IMG}" alt="" aria-hidden="true">` : ''}
        <div class="djh-folio-veil"></div>
        <header class="djh-f-top">
          <div class="djh-f-brand">
            <span class="djh-f-brand-title">刀剑遣流年</span>
            <button type="button" class="djh-ver-pill" id="djhCheckUpdateBtn" title="在线热更新中心（正式版 / Test 抢先通道）">v${esc((LIVE_UPD_CFG && LIVE_UPD_CFG.version) || '3.2.0')}</button>
            <span class="djh-f-brand-sep"></span>
            <span class="djh-f-brand-sub" id="djhForgeTitle">流年匣 · 武学研习</span>
            <span class="djh-f-brand-date" id="djhSpineDate">元狩二年 · 三月</span>
          </div>
          <div class="djh-sp-foot">
            <button class="djh-sp-act" id="djhOpenDrawer" type="button">岁录</button>
            <button class="djh-sp-act" id="djhOpenFw" type="button" title="打开流年风物志（十二州势力、人物、风声、榜谱与通识）">风物志</button>
            <button class="djh-sp-act" id="djhOpenReader" type="button">阅读</button>
            <button class="djh-sp-act" id="djhTheme" type="button">${savedTheme === 'dark' ? '玄墨' : '素宣'}</button>
            <button class="djh-sp-act" id="djhClose" type="button">合匣</button>
          </div>
        </header>
        <div class="djh-f-stage">
          <aside class="djh-spine">
            <nav class="djh-nav">
              <button class="djh-nav-btn active" data-tab="train" type="button"><span>研武</span></button>
              <button class="djh-nav-btn" data-tab="craft" type="button"><span>创招</span></button>
              <button class="djh-nav-btn" data-tab="spar" type="button"><span>演武</span></button>
              <button class="djh-nav-btn" data-tab="sect" type="button"><span>立派</span></button>
              <button class="djh-nav-btn" data-tab="beasts" type="button"><span>驭兽</span></button>
              <button class="djh-nav-btn" data-tab="map" type="button"><span>舆图</span></button>
              <button class="djh-nav-btn" data-tab="play" type="button"><span>坊市</span></button>
            </nav>
          </aside>
          <main class="djh-main" id="djhBody"></main>
        </div>
      </div>
    </div>
    <div class="djh-rd-back" id="djhReaderBack">
      <div class="djh-rd-sheet" id="djhReaderSheet"></div>
    </div>
    <aside class="djh-fan-dock" id="djhFanDock" aria-label="在场人物丹青浮窗栏">
      <div class="djh-fan-list" id="djhFanList"></div>
      <div class="djh-fan-clasp-wrap">
        <span class="djh-fan-cord" aria-hidden="true"></span>
        <button type="button" class="djh-fan-clasp" id="djhFanFold" title="收起在场人物">
          <span class="djh-fan-clasp-d"></span>
          <span class="djh-fan-clasp-in"></span>
          <svg class="djh-fan-clasp-ico" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.4 7.6 6 4 9.6 7.6"/></svg>
          <i class="djh-fan-clasp-cnt" id="djhFanCnt"></i>
        </button>
      </div>
    </aside>
    <div class="djh-cg-back" id="djhCgBack">
      <div class="djh-cg-modal" id="djhCgModal"></div>
    </div>
    <div class="djh-ava-back" id="djhAvaBack">
      <div class="djh-ava-sheet" id="djhAvaSheet"></div>
    </div>
    <div class="djh-trait-back" id="djhTraitBack">
      <div class="djh-trait-sheet" id="djhTraitSheet"></div>
    </div>
    <div class="djh-ava-back" id="djhUpdBack" style="z-index:2147483014;">
      <div class="djh-ava-sheet" id="djhUpdSheet" style="width:min(480px,calc(100% - 12px));"></div>
    </div>
    <div class="djh-ava-back" id="djhOnboardBack" style="z-index:2147483015;">
      <div class="djh-ava-sheet djh-ob-sheet" id="djhOnboardSheet" style="width:min(460px,calc(100% - 16px));"></div>
    </div>
  `;
  hudShadow.appendChild(root);
  (hostDoc.documentElement || hostDoc.body).appendChild(hudHost);

  // 严丝合缝贴合酒馆 #chat 与 #form_sheld：同宽、零缝隙、无透明割裂，且随窗口/主题自适应
  let dockHostEl = null;
  (function mountDockAboveInput() {
    try {
      const sheld = hostDoc.getElementById('sheld');
      const formSheld = hostDoc.getElementById('form_sheld');
      const dockWrapEl = hudShadow.getElementById('djhDockWrap');
      if (sheld && formSheld && formSheld.parentElement === sheld && dockWrapEl) {
        formSheldEl = formSheld;
        const dockHost = hostDoc.createElement('div');
        dockHost.id = 'djqln-dock-host';
        dockHost.style.cssText = 'display:block;width:100%;flex-shrink:0;position:relative;z-index:25;box-sizing:border-box;margin:0;padding:0;border:none;background:transparent;';
        dockHostEl = dockHost;
        dockShadow = dockHost.attachShadow({ mode: 'open' });
        dockShadow.appendChild(styleEl.cloneNode(true));
        const inlineCss = hostDoc.createElement('style');
        inlineCss.textContent = `
          :host {
            all: initial;
            display: block !important;
            position: relative !important;
            top: auto !important;
            left: auto !important;
            width: 100% !important;
            height: auto !important;
            z-index: 25 !important;
            pointer-events: auto !important;
            overflow: visible !important;
          }
          #djqln-dock-root { display: block; width: 100%; margin: 0; padding: 0; }
          .djh-dock-wrap {
            position: relative !important; left: auto !important; bottom: auto !important;
            transform: none !important; width: 100% !important; max-width: 100% !important;
            padding: 0 !important; margin: 0 !important; box-sizing: border-box !important;
            display: block !important;
          }
          .djh-dock {
            width: 100% !important; max-width: none !important;
            border-radius: 0 !important; border-left: none !important; border-right: none !important;
            min-height: 44px !important; padding: 5px 14px;
          }
          @media (max-width: 760px) {
            .djh-dock { padding: 5px 8px 5px 10px !important; }
          }
          .djh-dock-wrap.collapsed { width: 100% !important; padding: 0 !important; margin: 0 !important; }
          .djh-dock-mini { width: 100% !important; border-radius: 0 !important; }
        `;
        dockShadow.appendChild(inlineCss);
        dockRoot = hostDoc.createElement('div');
        dockRoot.id = 'djqln-dock-root';
        dockRoot.setAttribute('data-theme', savedTheme);
        dockRoot.appendChild(dockWrapEl);
        dockShadow.appendChild(dockRoot);
        sheld.insertBefore(dockHost, formSheld);
      }
    } catch (_) {}
  })();

  function getViewportRect() {
    const vv = hostWin.visualViewport;
    const widths = [
      vv && vv.width,
      hostWin.innerWidth,
      hostDoc.documentElement && hostDoc.documentElement.clientWidth
    ].filter(n => Number.isFinite(n) && n > 0);
    const heights = [
      vv && vv.height,
      hostWin.innerHeight,
      hostDoc.documentElement && hostDoc.documentElement.clientHeight
    ].filter(n => Number.isFinite(n) && n > 0);
    const w = Math.max(260, Math.round(widths.length ? Math.min(...widths) : 390));
    const h = Math.max(360, Math.round(heights.length ? Math.min(...heights) : 720));
    const x = Math.round((vv && Number.isFinite(vv.offsetLeft)) ? vv.offsetLeft : 0);
    const y = Math.round((vv && Number.isFinite(vv.offsetTop)) ? vv.offsetTop : 0);
    return { x, y, w, h };
  }

  function isCompactMobile() {
    return getViewportRect().w <= 760;
  }

  // 效仿《龙族小手机》applyPhone：用真实 visualViewport 像素显式锁死三层弹层与内窗尺寸，彻底根治手机/平板 Shadow DOM 内 %/vw 塌缩或偏移半截
  function syncOverlaysViewport() {
    if (destroyed) return;
    const { x, y, w, h } = getViewportRect();
    const compact = w <= 760;
    const tablet = w <= 1020;
    const narrow = w <= 640;
    root.classList.toggle('is-compact', compact);
    root.classList.toggle('is-tablet', tablet);
    root.classList.toggle('is-narrow', narrow);
    root.style.left = `${x}px`;
    root.style.top = `${y}px`;
    root.style.width = `${w}px`;
    root.style.height = `${h}px`;

    const lockBackdrop = (el, extraBottom) => {
      if (!el) return;
      const eb = Math.max(0, Math.round(extraBottom || 0));
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.right = 'auto';
      el.style.bottom = 'auto';
      el.style.width = `${w}px`;
      el.style.height = `${Math.max(200, h - eb)}px`;
    };

    // 1. 流年匣工坊弹窗
    const bp = $id('djhBackdrop');
    lockBackdrop(bp, 0);
    const folio = bp ? bp.querySelector('.djh-folio') : null;
    if (folio) {
      if (compact) {
        folio.style.width = `${w}px`;
        folio.style.height = `${h}px`;
      } else {
        folio.style.width = `${Math.min(1080, Math.max(320, w - 28))}px`;
        folio.style.height = `${Math.min(780, Math.max(340, h - 28))}px`;
      }
    }

    // 2. 岁录底部向上展开抽屉
    const db = $id('djhDrawerBack');
    lockBackdrop(db, 0);
    const dr = db ? db.querySelector('.djh-drawer') : null;
    if (dr) {
      if (compact) {
        const dh = Math.max(360, Math.round(h * 0.92));
        dr.style.width = `${w}px`;
        dr.style.height = `${dh}px`;
        dr.style.maxHeight = `${h}px`;
      } else {
        const dh = Math.min(740, Math.max(380, Math.round(h * 0.84)));
        dr.style.width = `${Math.min(1140, w)}px`;
        dr.style.height = `${dh}px`;
        dr.style.maxHeight = `${Math.max(380, h - 20)}px`;
      }
    }

    // 3. 阅读设置弹窗
    const rb = $id('djhReaderBack');
    lockBackdrop(rb, 0);
    const rs = $id('djhReaderSheet');
    if (rs) {
      if (narrow) {
        rs.style.width = `${w}px`;
        rs.style.maxWidth = `${w}px`;
        rs.style.maxHeight = `${Math.round(h * 0.86)}px`;
      } else {
        const rw = Math.min(480, Math.max(300, w - 32));
        rs.style.width = `${rw}px`;
        rs.style.maxWidth = `${rw}px`;
        rs.style.maxHeight = `${Math.round(h * 0.88)}px`;
      }
    }

    // 3b. 自定义头像弹窗
    const ab = $id('djhAvaBack');
    lockBackdrop(ab, 0);
    const as = $id('djhAvaSheet');
    if (as) {
      if (narrow) {
        as.style.width = `${w}px`;
        as.style.maxWidth = `${w}px`;
        as.style.maxHeight = `${Math.round(h * 0.86)}px`;
      } else {
        const aw = Math.min(440, Math.max(300, w - 32));
        as.style.width = `${aw}px`;
        as.style.maxWidth = `${aw}px`;
        as.style.maxHeight = `${Math.round(h * 0.88)}px`;
      }
    }

    // 3c. 老档一次性补录先天命格弹窗
    const tb = $id('djhTraitBack');
    lockBackdrop(tb, 0);
    const ts = $id('djhTraitSheet');
    if (ts) {
      const tw = narrow ? Math.max(280, w - 16) : Math.min(820, Math.max(320, w - 36));
      ts.style.width = `${tw}px`;
      ts.style.maxWidth = `${tw}px`;
      ts.style.maxHeight = `${Math.round(h * 0.88)}px`;
    }

    // 3d. 在线热更新弹窗
    const ub = $id('djhUpdBack');
    lockBackdrop(ub, 0);
    const us = $id('djhUpdSheet');
    if (us) {
      const uw = narrow ? Math.max(280, w - 16) : Math.min(480, Math.max(320, w - 32));
      us.style.width = `${uw}px`;
      us.style.maxWidth = `${uw}px`;
      us.style.maxHeight = `${Math.round(h * 0.86)}px`;
    }

    // 3e. 首次打开入世更新须知弹窗
    const ob = $id('djhOnboardBack');
    lockBackdrop(ob, 0);
    const os = $id('djhOnboardSheet');
    if (os) {
      const ow = narrow ? Math.max(280, w - 16) : Math.min(480, Math.max(320, w - 32));
      os.style.width = `${ow}px`;
      os.style.maxWidth = `${ow}px`;
      os.style.maxHeight = `${Math.round(h * 0.86)}px`;
    }

    // 4. 丹青人物鉴赏窗（832×1216 竖幅全屏像素锁）
    const cb = $id('djhCgBack');
    lockBackdrop(cb, 0);
    const cm = $id('djhCgModal');
    if (cm) {
      if (compact) {
        cm.style.width = `${Math.max(260, w - 16)}px`;
        cm.style.maxHeight = `${Math.max(300, h - 18)}px`;
      } else {
        cm.style.width = cm.classList.contains('pure')
          ? `${Math.min(540, Math.max(320, Math.round((h - 48) * 832 / 1216)))}px`
          : `${Math.min(860, Math.max(540, w - 40))}px`;
        cm.style.maxHeight = `${Math.min(820, Math.max(380, h - 32))}px`;
      }
    }

    // 5. 在场人物团扇角标栏（用真实 visualViewport 像素锁定位，彻底根治移动端 Shadow DOM 内 top:50%/translateY(-50%) 飞到屏幕顶部）
    positionFanDock();

    // 6. 流年风物志（仅在挂载时存在，关闭即销毁 DOM）
    const fwb = $id('djhFwBack');
    if (fwb) {
      lockBackdrop(fwb, 0);
      const fwm = $id('djhFwModal');
      if (fwm) {
        if (compact) {
          fwm.style.width = `${w}px`;
          fwm.style.height = `${h}px`;
        } else {
          fwm.style.width = `${Math.min(1140, Math.max(320, w - 28))}px`;
          fwm.style.height = `${Math.min(800, Math.max(360, h - 28))}px`;
        }
      }
    }
  }

  const FAN_POS_KEY = 'djqln_fan_pos_v1';
  let fanDragged = false;
  let lastFanActAt = 0;

  function applyFanPos(left, top, save) {
    if (destroyed) return;
    const dock = $id('djhFanDock');
    if (!dock || !dock.classList.contains('has-items')) return;
    const { x: vx, y: vy, w: vw, h: vh } = getViewportRect();
    const compact = vw <= 760;
    const rect = dock.getBoundingClientRect();
    const fw = Math.max(38, Math.round(rect.width || (compact ? 54 : 64)));
    const fh = Math.max(34, Math.round(rect.height || 92));
    const minY = vy + (compact ? 52 : 16);
    const maxX = Math.max(vx + 6, vx + vw - fw - 8);
    const maxY = Math.max(minY, vy + vh - fh - (compact ? 78 : 16));
    const cx = Math.max(vx + 8, Math.min(maxX, Math.round(left)));
    const cy = Math.max(minY, Math.min(maxY, Math.round(top)));
    dock.style.left = `${cx}px`;
    dock.style.top = `${cy}px`;
    dock.style.right = 'auto';
    dock.style.bottom = 'auto';
    dock.style.transform = 'none';
    if (save) {
      try { localStorage.setItem(FAN_POS_KEY, JSON.stringify({ x: cx - vx, y: cy - vy })); } catch (e) {}
    }
  }

  function positionFanDock() {
    if (destroyed) return;
    const dock = $id('djhFanDock');
    if (!dock || !dock.classList.contains('has-items')) return;
    const { x: vx, y: vy, w: vw, h: vh } = getViewportRect();
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(FAN_POS_KEY) || 'null'); } catch (e) {}
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      applyFanPos(vx + saved.x, vy + saved.y, false);
      return;
    }
    const compact = vw <= 760;
    const rect = dock.getBoundingClientRect();
    const fw = Math.max(38, Math.round(rect.width || (compact ? 54 : 64)));
    const fh = Math.max(34, Math.round(rect.height || 92));
    const marginR = compact ? 8 : 14;
    const defX = vx + vw - fw - marginR;
    const defY = compact ? (vy + Math.round(vh * 0.32)) : (vy + Math.round((vh - fh) / 2));
    applyFanPos(defX, defY, false);
  }

  function syncDockGeometry() {
    if (destroyed || !dockHostEl || !formSheldEl || !hostDoc.contains(formSheldEl)) return;
    try {
      const chatEl = hostDoc.getElementById('chat');
      const refEl = (chatEl && chatEl.getBoundingClientRect().width > 80) ? chatEl : formSheldEl;
      const csForm = hostWin.getComputedStyle(formSheldEl);
      const sheld = hostDoc.getElementById('sheld');
      const sheldW = sheld ? sheld.getBoundingClientRect().width : 0;
      const refW = refEl.getBoundingClientRect().width;
      const formPos = csForm && csForm.position;
      if (formPos === 'absolute' || formPos === 'fixed') {
        // 兼容悬浮磨砂输入框主题（如双色盒子/视觉小说模式 #form_sheld { position: absolute; bottom: 0 }），自动抬升至输入框正上方免被遮挡
        const formH = Math.max(44, Math.round(formSheldEl.getBoundingClientRect().height || 0));
        dockHostEl.style.position = 'absolute';
        dockHostEl.style.left = '0';
        dockHostEl.style.right = '0';
        dockHostEl.style.bottom = `${formH + 2}px`;
        dockHostEl.style.width = (refW > 80 && sheldW > 0 && Math.abs(sheldW - refW) > 2) ? (Math.round(refW) + 'px') : '100%';
        dockHostEl.style.marginLeft = 'auto';
        dockHostEl.style.marginRight = 'auto';
        dockHostEl.style.marginTop = '0px';
        dockHostEl.style.marginBottom = '0px';
        return;
      }
      dockHostEl.style.position = 'relative';
      dockHostEl.style.left = 'auto';
      dockHostEl.style.right = 'auto';
      dockHostEl.style.bottom = 'auto';
      if (refW > 80 && sheldW > 0 && Math.abs(sheldW - refW) > 2) {
        dockHostEl.style.width = Math.round(refW) + 'px';
        dockHostEl.style.marginLeft = 'auto';
        dockHostEl.style.marginRight = 'auto';
      } else {
        dockHostEl.style.width = '100%';
        dockHostEl.style.marginLeft = '0';
        dockHostEl.style.marginRight = '0';
      }
      // 若主题给 #sheld 加了 row-gap、或给 #chat/#form_sheld 加了外边距，用负边距抵消确保上下严丝合缝贴合
      const sheldGap = sheld ? Math.min(24, Math.max(0, parseFloat(hostWin.getComputedStyle(sheld).rowGap) || 0)) : 0;
      const chatMb = chatEl ? Math.min(24, Math.max(0, parseFloat(hostWin.getComputedStyle(chatEl).marginBottom) || 0)) : 0;
      const formMt = Math.min(24, Math.max(0, parseFloat(csForm.marginTop) || 0));
      const topPull = Math.min(28, sheldGap + chatMb);
      const botPull = Math.min(28, sheldGap + formMt);
      dockHostEl.style.marginTop = topPull > 0 ? (-topPull + 'px') : '0px';
      dockHostEl.style.marginBottom = botPull > 0 ? (-botPull + 'px') : '0px';
    } catch (_) {}
  }

  function syncDrawerAboveInput() {
    if (destroyed) return;
    syncDockGeometry();
    syncOverlaysViewport();
  }
  syncDockGeometry();
  syncOverlaysViewport();
  try {
    if (formSheldEl && typeof hostWin.ResizeObserver === 'function') {
      const ro = new hostWin.ResizeObserver(() => syncDrawerAboveInput());
      ro.observe(formSheldEl);
      const chatEl = hostDoc.getElementById('chat');
      if (chatEl) ro.observe(chatEl);
      addDisposer(() => { try { ro.disconnect(); } catch (_) {} });
    }
    onTarget(hostWin, 'resize', syncDrawerAboveInput);
    onTarget(hostWin, 'orientationchange', () => setTimeout(syncDrawerAboveInput, 120));
    if (hostWin.visualViewport) {
      onTarget(hostWin.visualViewport, 'resize', syncOverlaysViewport);
      onTarget(hostWin.visualViewport, 'scroll', syncOverlaysViewport);
    }
    onTarget(hostWin, 'djqln:preview-refresh', (e) => {
      const d = (e && e.detail && typeof e.detail === 'object') ? e.detail : null;
      if (d && d.tone && ['paper', 'warm', 'night'].includes(d.tone)) {
        ui.storyTone = d.tone;
        if (typeof applyStoryPrefs === 'function') applyStoryPrefs();
      }
      if (d && d.openDrawerTab) {
        if (d.openDrawerTab === 'meridian') { ui.meridianView = null; ui.meridianPick = null; }
        openDrawer(d.openDrawerTab);
        return;
      }
      render();
    });
  } catch (_) {}

  const ui = {
    tab: 'train', // 流年匣互动工坊：'train' | 'sect' | 'map' | 'play'
    drawerTab: 'self', // 底部抽屉只读档案：'self' | 'meridian' | 'npcs' | 'story' | 'bag'
    meridianView: null, // null=按境界自动切换 | 'mortal' | 'xuanmen'
    meridianPick: null, // 点击查看详笺的境界序号 1..12
    dockCollapsed: (() => { try { return localStorage.getItem('djqln_dock_collapsed') === '1'; } catch (e) { return false; } })(),
    playSub: 'market', // 'jobs' | 'market' | 'blackmarket' | 'casino'
    beastSub: 'mine', // 'mine' | 'codex'
    selBeastId: 'chiwen',
    marketMsg: '',
    beastMsg: '',
    bagMsg: '',
    txUndoStack: [], // 未跑下一轮对话前允许撤回的实扣交易栈
    calFilter: 'all',
    calMonth: null, // null = 自动聚焦当前游戏月份；0 = 全年（从当月起顺排）；1~12 = 指定月份
    npcFilter: 'all',
    npcQuery: '',
    selNpcName: '',
    openNpcs: new Set(),
    npcDelPending: null,
    npcEdit: false,
    revealedThoughts: new Set(),
    selProv: null,
    selArtKey: '',
    forgetPendingKey: '',
    trainReceipt: '',
    trainReceiptSendable: false,
    trainReceiptTimer: null,
    sectReceipt: '',
    sectName: '',
    sectType: '江湖山门',
    sectProv: '',
    sectLoc: '',
    sectArt: '',
    sectRule: '重信守诺，护弱不欺',
    sectPayMode: 'real', // 'real' (50两置产) | 'free' (自由落印)
    createOpen: false,
    craftMode: 'art', // 'art' (自创武学) | 'yunjin' (自创运劲法门) | 'xuanjing' (自创玄经)
    cName: '',
    cCat: '招式',
    cStyle: '剑',
    cLineage: '脉传',
    cEssence: '',
    yjName: '',
    yjAspect: '凝寒',
    yjMethod: '',
    yjSetPrimary: true,
    xjName: '',
    xjAspect: '秋霜肃杀',
    xjPhenom: '',
    xjFlaw: '',
    xjSetPrimary: true,
    shelvePending: false,
    bioExpanded: false,
    traitsLocked: false,
    traitPool: [],
    traitPickedIds: [],
    traitLockedIds: [],
    traitRolls: 0,
    traitWarn: '',
    betWen: 200,
    betKind: 'big',
    lastDice: [3, 4, 5],
    lastReceipt: '',
    spar: {
      mode: 'duel',
      terrain: 'open',
      posture: 'even',
      imperial: false,
      showMath: false,
      openAdv: { a: false, b: false },
      selIdx: { a: 0, b: 0 },
      pickNpc: '',
      teamA: [
        { label: '己方主将', realm: 6, stage: '稳固', coreKind: '无', coreProf: '意', artLin: '脉传', artProf: '意', paired: false, weapon: '精良', armor: '寻常', beast: 0, cond: 'none' }
      ],
      teamB: [
        { label: '敌方主将', realm: 7, stage: '初入', coreKind: '运劲', coreProf: '灵', artLin: '脉传', artProf: '意', paired: false, weapon: '精良', armor: '寻常', beast: 0, cond: 'none' }
      ]
    },
    storyFont: (() => { try { return localStorage.getItem('djqln_story_font') || 'serif'; } catch (e) { return 'serif'; } })(),
    storyFs: (() => { try { return localStorage.getItem('djqln_story_fs') || '16px'; } catch (e) { return '16px'; } })(),
    storyLh: (() => { try { return localStorage.getItem('djqln_story_lh') || '1.95'; } catch (e) { return '1.95'; } })(),
    storyTone: (() => { try { return localStorage.getItem('djqln_story_tone') || 'paper'; } catch (e) { return 'paper'; } })(),
    nightArt: (() => {
      const def = { preset: 'candle', inv: 0, bri: 46, con: 116, sat: 72, sep: 26, op: 88 };
      try {
        const raw = localStorage.getItem('djqln_night_art_cfg');
        if (!raw) return def;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return def;
        return {
          preset: typeof parsed.preset === 'string' ? parsed.preset : 'custom',
          inv: Math.max(0, Math.min(100, Number.isFinite(Number(parsed.inv)) ? Number(parsed.inv) : def.inv)),
          bri: Math.max(25, Math.min(130, Number.isFinite(Number(parsed.bri)) ? Number(parsed.bri) : def.bri)),
          con: Math.max(80, Math.min(150, Number.isFinite(Number(parsed.con)) ? Number(parsed.con) : def.con)),
          sat: Math.max(0, Math.min(130, Number.isFinite(Number(parsed.sat)) ? Number(parsed.sat) : def.sat)),
          sep: Math.max(0, Math.min(60, Number.isFinite(Number(parsed.sep)) ? Number(parsed.sep) : def.sep)),
          op: Math.max(15, Math.min(100, Number.isFinite(Number(parsed.op)) ? Number(parsed.op) : def.op))
        };
      } catch (e) { return def; }
    })(),
    nightArtExpanded: false,
    fanFolded: (() => { try { return localStorage.getItem('djqln_fan_folded') === '1'; } catch (e) { return false; } })(),
    fanEnabled: (() => { try { return localStorage.getItem('djqln_fan_enabled') !== '0'; } catch (e) { return true; } })(),
    show24hTime: (() => { try { return localStorage.getItem('djqln_show_24h') !== '0'; } catch (e) { return true; } })(),
    storyArtMode: (() => { try { const v = localStorage.getItem('djqln_story_art_mode'); if (v === 'header') return 'off'; return ['full', 'compact', 'off'].includes(v) ? v : 'full'; } catch (e) { return 'full'; } })(),
    avatarLayout: (() => { try { const v = localStorage.getItem('djqln_avatar_layout'); return ['standard', 'compact', 'large'].includes(v) ? v : 'standard'; } catch (e) { return 'standard'; } })(),
    portraitPack: (() => { try { const v = localStorage.getItem('djqln_portrait_pack'); return v === 'legacy' ? 'legacy' : 'v2'; } catch (e) { return 'v2'; } })(),
    readerTab: 'typo',
    nsfwEnabled: (() => { try { return localStorage.getItem('djqln_nsfw_enabled') !== '0'; } catch (e) { return true; } })(),
    nsfwPending: false,
    cgPure: false,
    cgOpenName: '',
    cgStatusMsg: '',
    stat: null
  };

