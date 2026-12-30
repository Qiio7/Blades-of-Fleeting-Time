    /* ── 岁录 · 脉境双画卷（只读 · 宋画留白 + 精准 SVG 活脉）── */
    @keyframes djhMjPulse {
      0%, 100% { transform: scale(1); opacity: .72; }
      50% { transform: scale(1.26); opacity: .28; }
    }
    @keyframes djhMjBrittle {
      0%, 100% { opacity: .88; filter: drop-shadow(0 0 2px rgba(155,47,42,.36)); }
      50% { opacity: .52; filter: drop-shadow(0 0 7px rgba(155,47,42,.68)); }
    }
    @keyframes djhMjCurGlow {
      0%, 100% { filter: drop-shadow(0 0 4px rgba(154,46,40,.22)); }
      50% { filter: drop-shadow(0 0 10px rgba(154,46,40,.44)); }
    }
    @keyframes djhMjCurGlowDark {
      0%, 100% { filter: drop-shadow(0 0 5px rgba(226,129,118,.34)); }
      50% { filter: drop-shadow(0 0 12px rgba(226,129,118,.64)); }
    }
    @keyframes djhMjDawn {
      0%, 100% { opacity: .66; }
      50% { opacity: .94; }
    }
    @keyframes djhMjBreatheHalo {
      0%, 100% { opacity: .24; }
      50% { opacity: .66; }
    }
    @keyframes djhMjBreatheCore {
      0%, 100% { opacity: .72; }
      50% { opacity: .96; }
    }
    @keyframes djhMjBreatheSleeve {
      0%, 100% { opacity: .54; }
      50% { opacity: .92; }
    }
    .djh-mj-wrap {
      position: relative; width: 100%; min-height: 100%;
      display: flex; flex-direction: column; justify-content: center;
      background: #f4efe4; color: #2b2722;
      font-family: "Noto Serif SC", "Songti SC", "STSong", serif;
    }
    #djqln-hud-root[data-tone="warm"] .djh-mj-wrap { background: #efe4ce; color: #31281d; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-wrap { background: #161410; color: #ede5d4; }
    .djh-mj-stage {
      position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden;
      background: #f4efe4; flex-shrink: 0; isolation: isolate;
    }
    #djqln-hud-root[data-tone="warm"] .djh-mj-stage { background: #efe4ce; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-stage { background: #161410; }
    .djh-mj-bg {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
      pointer-events: none; user-select: none; transition: opacity .28s ease, filter .28s ease;
    }
    .djh-mj-bg.is-light { opacity: 1; }
    .djh-mj-bg.is-dark { opacity: 0; }
    #djqln-hud-root[data-tone="warm"] .djh-mj-bg.is-light { filter: sepia(.12) saturate(.94) brightness(.98); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-bg.is-light { opacity: 0; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-bg.is-dark { opacity: 1; }
    .djh-mj-svg {
      position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 2;
    }
    .djh-mj-sleeve-layer {
      position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 1;
      pointer-events: none; mix-blend-mode: soft-light;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-sleeve-layer { mix-blend-mode: screen; }
    .djh-mj-sleeve-wash { opacity: .36; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-sleeve-wash { opacity: .32; }
    .djh-mj-node { cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
    .djh-mj-node:focus, .djh-mj-node:focus-visible, .djh-mj-svg:focus, .djh-mj-svg *:focus { outline: none !important; }
    .djh-mj-node:hover .djh-mj-hit-ring { opacity: .75 !important; }
    .djh-mj-node:hover .djh-mj-lbl.is-xuan { opacity: 1 !important; }
    .djh-mj-xuan-glow { pointer-events: none; }
    .djh-mj-breathe-halo { animation: djhMjBreatheHalo 4.2s ease-in-out infinite; }
    .djh-mj-breathe-core { animation: djhMjBreatheCore 4.2s ease-in-out infinite; }
    .djh-mj-breathe-sleeve { animation: djhMjBreatheSleeve 4.4s ease-in-out infinite; }
    .djh-mj-pulse-ring {
      transform-box: fill-box; transform-origin: center;
      animation: djhMjPulse 2.8s ease-in-out infinite;
    }
    .djh-mj-brittle-ring {
      transform-box: fill-box; transform-origin: center;
      animation: djhMjBrittle 1.9s ease-in-out infinite;
    }
    .djh-mj-dawn { animation: djhMjDawn 4.8s ease-in-out infinite; pointer-events: none; }
    .djh-mj-lbl {
      font-family: "Zhi Mang Xing", "Long Cang", "STXingkai", "华文行楷", "Ma Shan Zheng", cursive;
      font-size: 25px; font-weight: 400; letter-spacing: .04em;
      fill: #302a22; user-select: none; pointer-events: none;
      paint-order: stroke; stroke: rgba(244,239,228,.58); stroke-width: 2.2px; stroke-linejoin: round;
      transition: fill .22s ease, opacity .22s ease;
    }
    .djh-mj-lbl .djh-mj-ch1 { font-size: 1.22em; }
    .djh-mj-lbl .djh-mj-ch2 { font-size: .82em; }
    .djh-mj-lbl.is-xuan { font-size: 29px; letter-spacing: .20em; }
    .djh-mj-lbl.is-xuan.is-future { fill: #7c7160; opacity: .38; }
    .djh-mj-lbl.is-xuan.is-lit { fill: #7c5316; font-size: 34px; opacity: 1; filter: drop-shadow(0 0 6px rgba(214,164,62,.42)); }
    .djh-mj-lbl.is-future { fill: #847a6c; opacity: .42; }
    .djh-mj-lbl.is-cur:not(.is-xuan) {
      fill: #962c26; font-size: 30px; opacity: 1;
      filter: drop-shadow(0 0 3px rgba(150,44,38,.18));
    }
    .djh-mj-lbl.is-cur.is-st-mid:not(.is-xuan) { filter: drop-shadow(0 0 6px rgba(150,44,38,.28)); }
    .djh-mj-lbl.is-cur.is-st-full:not(.is-xuan) { animation: djhMjCurGlow 3.6s ease-in-out infinite; }
    .djh-mj-lbl.is-brittle:not(.is-xuan) {
      fill: #6a564f; font-size: 29px;
      animation: djhMjBrittle 2.1s ease-in-out infinite;
    }
    .djh-mj-lbl.is-brittle.is-xuan { fill: #8b2824; }
    .djh-mj-node:hover .djh-mj-lbl:not(.is-cur):not(.is-lit) { opacity: .92; }
    #djqln-hud-root[data-tone="warm"] .djh-mj-lbl { stroke: rgba(239,228,206,.64); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl {
      fill: #d6cab4; stroke: rgba(22,20,16,.66);
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-future { fill: #867b6c; opacity: .34; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-xuan.is-future { fill: #8c806d; opacity: .36; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-xuan.is-lit {
      fill: #f7dfa2; stroke: rgba(22,20,16,.58);
      filter: drop-shadow(0 0 9px rgba(235,190,94,.62));
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-cur:not(.is-xuan) {
      fill: #e28176;
      filter: drop-shadow(0 0 6px rgba(226,129,118,.38));
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-cur.is-st-mid:not(.is-xuan) { filter: drop-shadow(0 0 8px rgba(226,129,118,.48)); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-cur.is-st-full:not(.is-xuan) { animation: djhMjCurGlowDark 3.6s ease-in-out infinite; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-brittle:not(.is-xuan) { fill: #a88f86; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-brittle.is-xuan { fill: #f08a80; }

    /* 左上三行印文 & 右下只读关隘小卡片 */
    .djh-mj-head {
      padding: 12px 16px 8px; display: flex; flex-direction: column; gap: 3px; z-index: 4;
    }
    .djh-mj-h-line1 {
      font-size: 15px; font-weight: 700; letter-spacing: .12em; color: #241f18;
      display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
    }
    .djh-mj-h-line2 { font-size: 12.5px; letter-spacing: .08em; color: #544b3e; }
    .djh-mj-h-line2.is-warn { color: #9b2f2a; font-weight: 600; }
    .djh-mj-h-line3 { font-size: 12px; letter-spacing: .08em; color: #7a6b52; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-h-line1 { color: #f2e8d2; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-h-line2 { color: #c9bca5; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-h-line2.is-warn { color: #f08a80; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-h-line3 { color: #bfa679; }
    .djh-mj-sw {
      appearance: none; cursor: pointer; align-self: flex-start; margin-top: 4px;
      padding: 2px 9px; border-radius: 3px; font-size: 11.5px; letter-spacing: .08em;
      font-family: inherit;
      border: 1px solid rgba(138,108,58,.42); background: rgba(249,245,236,.78); color: #5c4928;
      transition: background .16s ease, border-color .16s ease;
    }
    .djh-mj-sw:hover { border-color: #9e783c; background: rgba(249,245,236,.95); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-sw {
      border-color: rgba(214,182,118,.34); background: rgba(22,20,16,.72); color: #dec48e;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-sw:hover { background: rgba(34,30,24,.90); }

    .djh-mj-card {
      margin: 10px 14px 14px; padding: 10px 12px; z-index: 4;
      border: 1px solid rgba(154,126,76,.36); border-radius: 4px;
      background: rgba(249,245,236,.90); box-shadow: 0 4px 16px rgba(48,38,24,.08);
      display: flex; align-items: center; gap: 12px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-mj-card { background: rgba(245,236,216,.92); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-card {
      border-color: rgba(214,182,118,.28); background: rgba(24,21,17,.86);
      box-shadow: 0 6px 20px rgba(0,0,0,.38);
    }
    .djh-mj-card-body { flex: 1; min-width: 0; }
    .djh-mj-card-title {
      font-size: 12.5px; font-weight: 700; letter-spacing: .10em; color: #2b241b;
      margin-bottom: 5px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-card-title { color: #f1e6cf; }
    .djh-mj-card-sub { font-size: 10.5px; font-weight: 400; color: #82735c; letter-spacing: .04em; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-card-sub { color: #a8997e; }
    .djh-mj-checks { display: flex; flex-direction: column; gap: 4px; }
    .djh-mj-chk { font-size: 11.5px; line-height: 1.45; color: #4f4639; display: flex; align-items: baseline; gap: 6px; }
    .djh-mj-chk > span:first-child { white-space: nowrap; flex-shrink: 0; }
    .djh-mj-chk > span:last-child { min-width: 0; }
    .djh-mj-chk.ok { color: #2e5d52; }
    .djh-mj-chk.miss { color: #7a6850; }
    .djh-mj-chk.is-danger { color: #8f302b; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-chk { color: #c9bca5; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-chk.ok { color: #d8c296; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-chk.miss { color: #9c907e; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-chk.is-danger { color: #c97b74; }
    .djh-mj-seal {
      width: 44px; height: 44px; flex-shrink: 0; border-radius: 3px;
      border: 1.5px solid #9b2f2a; color: #9b2f2a;
      background: rgba(155,47,42,.05);
      display: grid; grid-template-columns: 1fr 1fr; place-items: center;
      padding: 3px; font-size: 12.5px; font-weight: 700; line-height: 1;
      letter-spacing: 0; writing-mode: horizontal-tb; user-select: none;
    }
    .djh-mj-seal.is-gold { border-color: #9e783c; color: #8c672c; background: rgba(158,120,60,.08); }
    .djh-mj-seal.is-cel { border-color: #2e665c; color: #2e665c; background: rgba(46,102,92,.06); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-seal { border-color: #cf564f; color: #ef8f87; background: rgba(190,62,56,.12); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-seal.is-gold { border-color: #d6b676; color: #edd193; background: rgba(214,182,118,.12); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-seal.is-cel { border-color: #77b7ab; color: #98d3c8; background: rgba(119,183,171,.12); }
    button.djh-mj-seal.is-action {
      cursor: pointer; font-family: inherit;
      border-color: #a6342e; color: #fff8ec;
      background: linear-gradient(145deg, #b23a32, #8c2620);
      box-shadow: 0 0 0 2px rgba(178,58,50,.18), 0 4px 14px rgba(155,47,42,.32);
      transition: transform .15s, box-shadow .18s, filter .18s;
    }
    button.djh-mj-seal.is-action:hover { transform: translateY(-1px); filter: brightness(1.06); box-shadow: 0 0 0 3px rgba(178,58,50,.26), 0 6px 18px rgba(155,47,42,.38); }
    button.djh-mj-seal.is-action.is-armed {
      border-color: #b89146; color: #fff9ec;
      background: linear-gradient(145deg, #2d6568, #1f4c4f);
      box-shadow: 0 0 0 2px rgba(196,158,86,.32), 0 4px 16px rgba(42,91,96,.38);
    }
    #djqln-hud-root[data-theme="dark"] button.djh-mj-seal.is-action {
      border-color: #d8a95d; color: #fff5e2;
      background: linear-gradient(145deg, #9f352e, #76221c);
      box-shadow: 0 0 0 2px rgba(216,169,93,.22), 0 4px 16px rgba(0,0,0,.45);
    }
    #djqln-hud-root[data-theme="dark"] button.djh-mj-seal.is-action.is-armed {
      border-color: #e2be74; color: #eef8f7;
      background: linear-gradient(145deg, #2c6266, #1d4447);
      box-shadow: 0 0 0 2px rgba(226,190,116,.34), 0 4px 18px rgba(0,0,0,.48);
    }
    .djh-mj-wayhint {
      margin-top: 6px; padding-top: 5px; border-top: 1px dashed rgba(154,126,76,.26);
      font-size: 10.8px; line-height: 1.5; color: #7b6e58; letter-spacing: .03em;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-wayhint { color: #a3957c; border-top-color: rgba(218,198,165,.14); }
    .djh-mj-jump-btn {
      appearance: none; cursor: pointer; padding: 1.5px 7px; border-radius: 3px;
      border: 1px solid rgba(158,120,60,.52); background: rgba(158,120,60,.10);
      color: #8c672c; font-family: inherit; font-size: 10.5px; letter-spacing: .06em;
      transition: background .15s, color .15s;
    }
    .djh-mj-jump-btn:hover { background: rgba(158,120,60,.20); color: #5f4216; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-jump-btn {
      border-color: rgba(214,182,118,.42); background: rgba(214,182,118,.12); color: #e2c588;
    }

    .djh-mj-poem {
      margin: 0 16px 12px; font-size: 11px; line-height: 1.65; letter-spacing: .08em;
      color: #827664; user-select: none; z-index: 3;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-poem { color: #8d806c; }

    /* 节点点击浮笺 */
    .djh-mj-pop {
      margin: 0 14px 10px; padding: 10px 12px; z-index: 6;
      border: 1px solid rgba(154,126,76,.48); border-radius: 4px;
      background: rgba(251,247,239,.95); box-shadow: 0 8px 24px rgba(32,25,16,.14);
      font-size: 12px; line-height: 1.55; color: #362e23;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-pop {
      border-color: rgba(214,182,118,.38); background: rgba(26,23,18,.94); color: #e8decb;
      box-shadow: 0 10px 28px rgba(0,0,0,.52);
    }
    .djh-mj-pop-h {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      margin-bottom: 4px; padding-bottom: 4px; border-bottom: 1px solid rgba(154,126,76,.22);
    }
    .djh-mj-pop-t { font-size: 13.5px; font-weight: 700; letter-spacing: .10em; }
    .djh-mj-pop-x {
      appearance: none; cursor: pointer; border: none; background: transparent;
      color: inherit; opacity: .65; font-size: 13px; padding: 0 3px;
    }
    .djh-mj-pop-x:hover { opacity: 1; }
    .djh-mj-pop-meta { font-size: 11px; color: #86714d; margin-bottom: 4px; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-pop-meta { color: #cbb280; }

    /* 桌面端：四要素轻悬浮在画卷干净留白四角，沉浸全幅宋画 */
    @media (min-width: 720px) {
      .djh-mj-wrap { position: relative; display: block; }
      .djh-mj-stage { position: relative; width: 100%; aspect-ratio: 16 / 9; }
      .djh-mj-head { position: absolute; top: 18px; left: 22px; padding: 0; max-width: 44%; pointer-events: none; }
      .djh-mj-head .djh-mj-sw { pointer-events: auto; }
      .djh-mj-poem { position: absolute; bottom: 18px; left: 22px; margin: 0; max-width: 34%; pointer-events: none; }
      .djh-mj-card { position: absolute; bottom: 16px; right: 20px; margin: 0; width: auto; min-width: 280px; max-width: min(460px, 50%); backdrop-filter: blur(4px); }
      .djh-mj-pop { position: absolute; top: 18px; right: 20px; margin: 0; width: min(296px, 34%); backdrop-filter: blur(4px); }
    }

    /* Sect & Martial Training Hero Banners (Dao-Jian + Mountain Gate) */
    .djh-sect-hero, .djh-train-hero {
      position: relative; overflow: hidden; border-radius: 7px; min-height: 124px;
      border: 1px solid var(--f-gold-l); margin-bottom: 16px; background: var(--f-paper2);
    }
    .djh-sect-hero img, .djh-train-hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: right center; opacity: .92; pointer-events: none; transition: filter .25s, opacity .25s; }
    #djqln-hud-root[data-theme="dark"] .djh-sect-hero img { filter: brightness(.42) contrast(1.08); }
    #djqln-hud-root[data-theme="dark"] .djh-train-hero img { filter: invert(.92) hue-rotate(180deg) brightness(.84) contrast(1.1); opacity: .52; }
    #djqln-hud-root[data-tone="warm"] .djh-train-hero img { filter: sepia(.24) contrast(1.03); }
    .djh-sect-veil, .djh-train-veil {
      position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(96deg, rgba(246,242,232,.96) 0%, rgba(246,242,232,.86) 50%, rgba(246,242,232,.14) 100%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-sect-veil,
    #djqln-hud-root[data-tone="warm"] .djh-train-veil {
      background: linear-gradient(96deg, rgba(243,231,204,.96) 0%, rgba(243,231,204,.86) 50%, rgba(243,231,204,.16) 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-sect-veil,
    #djqln-hud-root[data-theme="dark"] .djh-train-veil {
      background: linear-gradient(96deg, rgba(20,26,31,.96) 0%, rgba(20,26,31,.84) 52%, rgba(20,26,31,.22) 100%);
    }
    .djh-sect-copy { position: relative; z-index: 2; padding: 16px 20px; max-width: 66%; }
    .djh-sect-copy h3 { margin: 0 0 5px; font-size: 18px; letter-spacing: .18em; display: flex; align-items: center; gap: 8px; }
    .djh-sect-copy p { margin: 0; font-size: 12.5px; color: var(--f-soft); line-height: 1.65; }
    .djh-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 14px; margin-bottom: 12px; }
    .djh-form-fld { display: flex; flex-direction: column; gap: 4px; }
    .djh-form-fld.full { grid-column: 1 / -1; }
    .djh-form-fld label { font-size: 11.5px; color: var(--f-soft); letter-spacing: .08em; }
    #djqln-hud-root.is-compact .djh-back { padding: 0; align-items: stretch; justify-content: stretch; }
    #djqln-hud-root.is-compact .djh-folio {
      border-radius: 0 !important; border: none;
      grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr);
    }
    #djqln-hud-root.is-compact .djh-spine {
      padding: calc(8px + env(safe-area-inset-top, 0px)) 10px 8px;
      border-right: none; border-bottom: 1px solid rgba(184,148,79,.22);
    }
    #djqln-hud-root.is-compact .djh-sp-top { display: none; }
    #djqln-hud-root.is-compact .djh-nav {
      display: grid; grid-template-columns: repeat(7, minmax(0, 1fr));
      padding: 0; gap: 2px; overflow: visible;
    }
    #djqln-hud-root.is-compact .djh-nav-btn {
      justify-content: center; padding: 8px 2px; border-left: none;
      border-bottom: 2px solid transparent; white-space: nowrap;
      font-size: 11.5px; letter-spacing: .04em; gap: 3px;
    }
    #djqln-hud-root.is-compact .djh-nav-btn.active { border-bottom-color: #c94e47; border-left-color: transparent; }
    #djqln-hud-root.is-compact .djh-sp-foot {
      padding: 8px 0 0; gap: 4px; flex-wrap: wrap; justify-content: space-between;
    }
    #djqln-hud-root.is-compact .djh-sp-act { padding: 5px 8px; font-size: 12px; letter-spacing: .06em; }
    #djqln-hud-root.is-compact .djh-main {
      padding: 14px 14px calc(26px + env(safe-area-inset-bottom, 0px));
      -webkit-overflow-scrolling: touch; overflow-x: hidden;
    }
    #djqln-hud-root.is-compact .djh-stat-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    #djqln-hud-root.is-compact .djh-vitals,
    #djqln-hud-root.is-compact .djh-npc-grid,
    #djqln-hud-root.is-compact .djh-2col { grid-template-columns: minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-cal-item { grid-template-columns: minmax(0, 1fr); gap: 4px; }
    #djqln-hud-root.is-compact .djh-orb-seal { width: 44px; height: 44px; }
    #djqln-hud-root.is-compact .djh-orb-glyph { font-size: 11px; }
    #djqln-hud-root.is-compact .djh-orb-cord { height: 11px; }
    #djqln-hud-root.is-compact .djh-orb-tip { display: none; }
    #djqln-hud-root.is-compact .djh-drawer-back { align-items: flex-end; justify-content: center; }
    #djqln-hud-root.is-compact .djh-drawer {
      border-radius: 14px 14px 0 0 !important; border-left: none; border-right: none; border-bottom: none;
    }
    #djqln-hud-root.is-compact .djh-dr-head { padding: 6px 10px 10px; gap: 8px; min-width: 0; max-width: 100%; }
    #djqln-hud-root.is-compact .djh-dr-tabs {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
      width: 100%; gap: 5px; overflow: visible;
    }
    #djqln-hud-root.is-compact .djh-dr-tab {
      width: 100%; text-align: center; padding: 7px 2px; font-size: 12px;
      letter-spacing: .04em; min-height: 36px; overflow: hidden; text-overflow: ellipsis;
    }
    #djqln-hud-root.is-compact .djh-dr-acts {
      display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
      width: 100%; gap: 4px; padding-bottom: 4px;
    }
    #djqln-hud-root.is-compact .djh-dr-acts .djh-sp-act,
    #djqln-hud-root.is-compact .djh-dr-acts .djh-btn {
      width: 100%; text-align: center; padding: 5px 2px; font-size: 11px; letter-spacing: .04em; min-height: 30px;
    }
    #djqln-hud-root.is-compact .djh-row { flex-wrap: wrap; gap: 8px 10px; }
    #djqln-hud-root.is-compact .djh-dr-body { padding: 14px 12px calc(28px + env(safe-area-inset-bottom, 0px)); }
    #djqln-hud-root.is-compact .djh-sect-copy { max-width: 100%; padding: 12px 14px; }
    #djqln-hud-root.is-compact .djh-form-grid { grid-template-columns: minmax(0, 1fr); }

    @media (max-width: 760px) {
      .djh-dock-wrap { bottom: 0; width: 100%; max-width: 100%; }
      .djh-dock { min-height: 44px; padding: 5px 8px 5px 10px !important; gap: 6px; }
      .djh-dock-left { gap: 7px; }
      .djh-dock-name { font-size: 13px; max-width: 74px; overflow: hidden; text-overflow: ellipsis; }
      .djh-dock-loc, .djh-dock-plot, .djh-dock-sep { display: none; }
      .djh-dock-bars { gap: 8px; }
      .djh-dock-flow { width: 42px; }
      .djh-dock-flow-clip svg { width: 42px; }
      .djh-dock-btn { padding: 4px 8px; font-size: 11.5px; min-height: 28px; touch-action: manipulation; }
      .djh-drawer-back { align-items: flex-end; justify-content: center; bottom: 0 !important; }
      .djh-drawer {
        width: 100%; max-width: 100%; height: 92vh; max-height: 94vh !important;
        border-radius: 14px 14px 0 0 !important; border-left: none; border-right: none; border-bottom: none;
      }
      .djh-dr-head { padding: 4px 10px 6px; gap: 6px; min-width: 0; max-width: 100%; }
      .djh-dr-tabs {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
        width: 100%; gap: 2px; overflow: visible;
      }
      .djh-dr-tab {
        width: 100%; text-align: center; padding: 8px 2px 9px; font-size: 12px;
        letter-spacing: .04em; min-height: 36px; overflow: hidden; text-overflow: ellipsis;
      }
      .djh-dr-acts {
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
        width: 100%; gap: 4px; padding-bottom: 4px;
      }
      .djh-dr-acts .djh-sp-act,
      .djh-dr-acts .djh-btn {
        width: 100%; text-align: center; padding: 5px 2px; font-size: 11px; letter-spacing: .04em; min-height: 30px;
      }
      .djh-row { flex-wrap: wrap; gap: 8px 10px; }
      .djh-dr-body { padding: 14px 12px calc(28px + env(safe-area-inset-bottom, 0px)); }
      .djh-sect-copy { max-width: 100%; padding: 12px 14px; }
      .djh-form-grid { grid-template-columns: minmax(0, 1fr); }
    }
    @media (max-width: 520px) {
      .djh-dock-seal, .djh-dock-flow, #djhDockToneBtn { display: none; }
      .djh-dock-bar { gap: 3px; font-size: 11px; }
      .djh-dock-bar:first-child b { color: #e8776e; opacity: 1; }
      .djh-dock-bar:last-child b { color: #8ad3d5; opacity: 1; }
      .djh-dock-btn { padding: 4px 8px; font-size: 11.5px; }
    }

    /* ── 3A 在场人物八角冷金浮窗（含极细青玉流苏与竖排雅名）── */
    .djh-fan-dock {
      position: fixed; left: 0; top: 0; right: auto; bottom: auto; transform: none;
      z-index: 2147483002; pointer-events: auto; touch-action: none; user-select: none; cursor: grab;
      display: none; flex-direction: column; align-items: center; gap: 10px;
      padding: 6px 4px; border-radius: 6px; box-sizing: border-box;
      background: transparent; border: 1px solid transparent;
      transition: background .2s, border-color .2s;
    }
    .djh-fan-dock.dragging {
      cursor: grabbing; background: rgba(12,17,22,.62); border-color: rgba(214,182,118,.38);
      backdrop-filter: blur(8px);
    }
    .djh-fan-dock.has-items { display: flex; }
    .djh-fan-dock.folded { padding: 2px; gap: 0; }
    .djh-fan-dock.folded .djh-fan-list,
    .djh-fan-dock.folded .djh-fan-cord { display: none; }
    .djh-fan-list { display: flex; flex-direction: column; align-items: center; gap: 10px; }
    .djh-fan-btn {
      appearance: none; background: transparent; border: none; padding: 0; margin: 0;
      cursor: pointer; display: flex; align-items: center; gap: 4px;
      color: var(--f-orb-ink); font-family: var(--f-serif); transition: transform .2s ease;
    }
    .djh-fan-btn:hover { transform: translateX(-3px); }
    .djh-fan-frame { position: relative; display: flex; flex-direction: column; align-items: center; }
    .djh-fan-oct-outer {
      width: 54px; height: 54px; padding: 2px;
      clip-path: polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%);
      background: var(--f-fan-oct-bg);
      filter: drop-shadow(0 5px 12px rgba(10,16,22,.28));
      transition: filter .2s ease, background .25s ease;
    }
    .djh-fan-btn:hover .djh-fan-oct-outer {
      filter: drop-shadow(0 0 12px var(--f-gold-l));
    }
    .djh-fan-ring {
      width: 100%; height: 100%; overflow: hidden; display: block;
      clip-path: polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%);
      background: var(--f-paper2);
    }
    .djh-fan-ring img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .djh-fan-tassel {
      display: block; width: 10px; height: 18px; margin-top: -2px; pointer-events: none;
      opacity: .9; filter: drop-shadow(0 2px 3px rgba(0,0,0,.22));
    }
    .djh-fan-name {
      writing-mode: vertical-rl; text-orientation: upright;
      font-family: "ZCOOL XiaoWei","LXGW WenKai Screen","STKaiti","Noto Serif SC",serif;
      font-size: 12px; font-weight: 600; letter-spacing: .16em; line-height: 1.05;
      padding: 2px 1px; border: none; background: transparent;
      color: #1c262c;
      text-shadow: 0 0 7px rgba(247,244,236,.96), 0 0 14px rgba(247,244,236,.88), 0 1px 2px rgba(247,244,236,.95);
      max-height: 66px; overflow: hidden; transition: color .2s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-fan-name {
      color: #2b2013;
      text-shadow: 0 0 7px rgba(243,231,204,.96), 0 0 14px rgba(243,231,204,.88), 0 1px 2px rgba(243,231,204,.95);
    }
    #djqln-hud-root[data-theme="dark"] .djh-fan-name {
      color: #eee4d2;
      text-shadow: 0 0 8px rgba(8,12,16,.96), 0 0 16px rgba(8,12,16,.88), 0 1px 2px rgba(0,0,0,.95);
    }
    .djh-fan-btn:hover .djh-fan-name { color: var(--f-cel); }
    #djqln-hud-root[data-theme="dark"] .djh-fan-btn:hover .djh-fan-name { color: #f2d89c; }
    /* 与「流年」菱形玉印同源的极细金线 ∧ 菱形玉扣 */
    .djh-fan-clasp-wrap {
      display: flex; flex-direction: column; align-items: center; margin-top: -6px;
    }
    .djh-fan-dock.folded .djh-fan-clasp-wrap { margin-top: 0; }
    .djh-fan-cord {
      display: block; width: 1px; height: 9px; pointer-events: none;
      background: linear-gradient(180deg, rgba(184,148,79,.72), rgba(184,148,79,.28));
    }
    .djh-fan-clasp {
      appearance: none; cursor: pointer; position: relative; padding: 0; margin: 0;
      width: 28px; height: 28px; border: none; background: transparent;
      display: grid; place-items: center; color: var(--f-orb-ink);
      transition: transform .2s ease, width .2s ease, height .2s ease;
    }
    .djh-fan-dock.folded .djh-fan-clasp { width: 36px; height: 36px; }
    .djh-fan-clasp-d {
      position: absolute; inset: 4px; transform: rotate(45deg);
      border: 1px solid var(--f-gold); background: var(--f-orb-bg);
      backdrop-filter: blur(8px);
      box-shadow: 0 5px 16px rgba(8,14,20,.22), inset 0 0 0 1px rgba(255,255,255,.10);
      transition: border-color .2s, box-shadow .2s, background .25s;
    }
    .djh-fan-clasp-in {
      position: absolute; inset: 7.5px; transform: rotate(45deg);
      border: 1px solid var(--f-gold-l); pointer-events: none; opacity: .72;
    }
    .djh-fan-dock.folded .djh-fan-clasp-in { inset: 8.5px; }
    .djh-fan-clasp:hover .djh-fan-clasp-d {
      border-color: var(--f-gold-hi);
      box-shadow: 0 6px 18px rgba(8,14,20,.30), 0 0 12px var(--f-gold-l);
    }
    .djh-fan-clasp-ico {
      position: relative; z-index: 2; width: 11px; height: 11px; display: block;
      transition: transform .22s ease; pointer-events: none;
    }
    .djh-fan-dock.folded .djh-fan-clasp-ico { width: 12px; height: 12px; transform: rotate(180deg); }
    .djh-fan-clasp-cnt {
      display: none; position: absolute; top: 1px; right: 1px; z-index: 3;
      min-width: 14px; height: 14px; padding: 0 3px; border-radius: 99px; box-sizing: border-box;
      background: var(--f-red); color: #fbf5e8; border: 1px solid rgba(250,245,235,.75);
      font-family: var(--f-serif); font-size: 9px; font-weight: 700; line-height: 12px; text-align: center;
      box-shadow: 0 2px 6px rgba(165,46,42,.45); pointer-events: none;
    }
    .djh-fan-dock.folded .djh-fan-clasp-cnt { display: block; }
    #djqln-hud-root.is-compact .djh-fan-oct-outer { width: 44px; height: 44px; }
    #djqln-hud-root.is-compact .djh-fan-tassel { height: 13px; }
    #djqln-hud-root.is-compact .djh-fan-name { font-size: 11px; }
    #djqln-hud-root.is-compact .djh-fan-clasp { width: 25px; height: 25px; }
    #djqln-hud-root.is-compact .djh-fan-dock.folded .djh-fan-clasp { width: 32px; height: 32px; }

    /* ── 3A 人物志：八角小像、2×2朱砂方印、纵轴时间线与「四向羽化+环境微光」立绘融合 ── */
    .djh-npc-head-row { display: flex; align-items: flex-start; gap: 12px; }
    .djh-npc-head-main { flex: 1; min-width: 0; }
    .djh-npc-ava-btn {
      appearance: none; padding: 1.5px; margin: 1px 0 0; cursor: pointer; flex-shrink: 0;
      width: 48px; height: 48px; border: none;
      clip-path: polygon(28% 0%, 72% 0%, 100% 28%, 100% 72%, 72% 100%, 28% 100%, 0% 72%, 0% 28%);
      background: linear-gradient(145deg, rgba(214,182,118,.82), rgba(123,194,196,.48));
      transition: transform .18s ease, filter .18s ease;
    }
    .djh-npc-ava-btn:hover { transform: scale(1.06); filter: drop-shadow(0 0 8px rgba(214,182,118,.45)); }
    .djh-npc-ava-btn img {
      width: 100%; height: 100%; object-fit: cover; display: block;
      clip-path: polygon(28% 0%, 72% 0%, 100% 28%, 100% 72%, 72% 100%, 28% 100%, 0% 72%, 0% 28%);
    }
    .djh-seal-stamp {
      flex-shrink: 0; width: 46px; height: 46px; margin-top: 2px; border-radius: 3px;
      border: 1.4px solid rgba(186,62,56,.72);
      background: linear-gradient(145deg, rgba(169,50,44,.12), rgba(184,148,79,.06));
      color: var(--f-red); display: inline-flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 1px;
      box-shadow: inset 0 0 0 2px rgba(169,50,44,.16);
      font-family: "ZCOOL XiaoWei","Noto Serif SC","STSong",serif;
      user-select: none; line-height: 1.05; box-sizing: border-box;
    }
    .djh-seal-stamp b { font-size: 16px; letter-spacing: .04em; font-weight: 700; }
    .djh-seal-stamp span { font-size: 9px; letter-spacing: .12em; opacity: .82; }
    .djh-seal-stamp.is-grid {
      display: inline-grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr);
      place-items: center; gap: 0; padding: 3px; line-height: 1;
    }
    .djh-seal-stamp.is-grid b { font-size: 14px; letter-spacing: 0; font-weight: 700; line-height: 1; }
    .djh-seal-stamp.is-grid i { font-style: normal; font-size: 11px; font-weight: 600; line-height: 1; opacity: .74; transform: scale(.94); }

    /* ── 全画幅 3A 人物志主展台（素宣 / 暖笺 / 玄墨 三套皮肤原生适配，告别手风琴黑盒！）── */
    .djh-npc-shell {
      position: relative; flex: 1; min-height: 0; height: 100%;
      display: flex; flex-direction: column; overflow: hidden;
      background: var(--f-paper); color: var(--f-ink);
    }
    .djh-npc-ambient {
      position: absolute; inset: -32px; width: calc(100% + 64px); height: calc(100% + 64px);
      object-fit: cover; pointer-events: none; z-index: 0;
      filter: blur(42px) saturate(.65) brightness(1.06); opacity: .16;
      transition: opacity .3s ease, filter .3s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-npc-ambient { filter: blur(42px) sepia(.28) brightness(1.02); opacity: .18; }
    #djqln-hud-root[data-theme="dark"] .djh-npc-ambient { filter: blur(40px) brightness(.24) saturate(.82); opacity: .82; }

    .djh-npc-topbar {
      position: relative; z-index: 5; flex-shrink: 0;
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      padding: 10px 28px; border-bottom: 1px solid var(--f-line);
    }
    .djh-npc-topbar-l { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 180px; }
    .djh-npc-topbar-r { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .djh-npc-search {
      width: 200px; max-width: 100%; padding: 4px 8px; border: none; border-bottom: 1px solid var(--f-hair);
      background: transparent; color: var(--f-ink); font-family: var(--f-serif); font-size: 12.5px; outline: none;
    }
    .djh-npc-search:focus { border-bottom-color: var(--f-gold); }
    .djh-npc-ftag {
      appearance: none; cursor: pointer; padding: 3px 9px; border: 1px solid transparent; background: transparent;
      color: var(--f-mute); font-family: var(--f-serif); font-size: 12px; letter-spacing: .1em; border-radius: 2px;
      transition: all .15s;
    }
    .djh-npc-ftag:hover { color: var(--f-ink); }
    .djh-npc-ftag.on { color: var(--f-ink); border-color: var(--f-gold-l); background: rgba(214,182,118,.10); font-weight: 600; }

    .djh-npc-dossier {
      position: relative; z-index: 3; flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden;
      display: grid; grid-template-columns: minmax(280px, 44%) minmax(0, 1fr); gap: 36px; align-items: center;
      padding: 12px 46px 14px 28px; background: transparent;
    }
    .djh-npc-dossier.no-art { grid-template-columns: minmax(220px, 34%) minmax(0, 1fr); }
    .djh-npc-cg-wrap {
      position: relative; width: 100%; height: 100%; max-height: 495px;
      display: flex; align-items: center; justify-content: center;
    }
    .djh-npc-cg-card {
      appearance: none; padding: 0; margin: 0; cursor: pointer; display: block;
      width: 100%; height: 100%; max-width: 390px; aspect-ratio: 832 / 1216;
      border: none; background: transparent; overflow: hidden; position: relative;
      -webkit-mask-image:
        linear-gradient(90deg, transparent 0%, #000 10%, #000 72%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 8%, #000 84%, transparent 100%);
      -webkit-mask-composite: source-in;
      mask-image:
        linear-gradient(90deg, transparent 0%, #000 10%, #000 72%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 8%, #000 84%, transparent 100%);
      mask-composite: intersect;
      transition: transform .25s ease;
    }
    .djh-npc-cg-card:hover { transform: scale(1.018); }
    .djh-npc-cg-card img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 18%; display: block; }
    .djh-npc-cg-swap {
      position: absolute; top: 10px; right: 16px; z-index: 5;
      appearance: none; cursor: pointer; padding: 3px 10px; border-radius: 2px;
      border: 1px solid var(--f-gold-l); background: var(--f-panel); color: var(--f-ink);
      font-size: 11px; letter-spacing: .08em; font-family: var(--f-serif);
      backdrop-filter: blur(6px); transition: all .16s ease;
    }
    .djh-npc-cg-swap:hover { border-color: var(--f-gold); }
    .djh-npc-cg-open-hint {
      position: absolute; left: 14px; bottom: 10px; z-index: 5; pointer-events: none;
      font-size: 11px; letter-spacing: .14em; color: var(--f-soft); opacity: .78;
    }
    #djqln-hud-root[data-theme="dark"] .djh-npc-cg-open-hint { color: rgba(242,229,200,.72); text-shadow: 0 1px 6px rgba(0,0,0,.9); }

    .djh-npc-seal-stage {
      position: relative; min-height: 300px; width: 100%;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
      background: radial-gradient(circle at 50% 48%, var(--f-red-bg) 0%, transparent 66%);
    }
    .djh-npc-seal-stage .djh-seal-stamp { width: 92px; height: 92px; border-width: 2px; }
    .djh-npc-seal-stage .djh-seal-stamp b { font-size: 28px; }
    .djh-npc-seal-stage .djh-seal-stamp.is-grid b { font-size: 26px; }
    .djh-npc-seal-stage .djh-seal-stamp.is-grid i { font-size: 18px; }
    .djh-npc-seal-wm { writing-mode: vertical-rl; font-size: 12px; letter-spacing: .28em; color: var(--f-mute); }

    /* Right Editorial Vertical Timeline (1:1 对标图 4，全三套皮肤原生色！) */
    .djh-npc-ed { position: relative; z-index: 2; display: flex; flex-direction: column; gap: 16px; min-width: 0; padding: 6px 0; }
    .djh-npc-ed-head { padding-bottom: 14px; border-bottom: 1px solid var(--f-hair); }
    .djh-npc-ed-name-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .djh-npc-ed-name { margin: 0; font-size: 34px; font-weight: 500; letter-spacing: .26em; color: var(--f-ink); line-height: 1.2; }
    #djqln-hud-root[data-theme="dark"] .djh-npc-ed-name { color: #f5ecdc; }
    .djh-npc-ed-badges { display: inline-flex; align-items: center; gap: 6px; }
    .djh-npc-ed-sub {
      margin-top: 10px; padding-left: 13px; border-left: 1.5px solid var(--f-gold);
      display: flex; flex-direction: column; gap: 4px;
    }
    .djh-npc-ed-realm { display: flex; align-items: center; gap: 9px; font-size: 15.5px; letter-spacing: .18em; color: var(--f-ink); }
    #djqln-hud-root[data-theme="dark"] .djh-npc-ed-realm { color: #ebe0ca; }
    .djh-mini-seal {
      display: inline-block; padding: 0 5px; font-size: 10.5px; line-height: 1.45;
      border: 1px solid var(--f-red); color: var(--f-red); border-radius: 2px; letter-spacing: .08em;
    }
    .djh-mini-seal.cel { border-color: var(--f-cel); color: var(--f-cel); }
    .djh-mini-seal.gold { border-color: var(--f-gold-l); color: var(--f-dock-realm); }
    #djqln-hud-root[data-theme="dark"] .djh-mini-seal.gold { border-color: rgba(214,182,118,.45); color: #d6b676; }
    .djh-npc-ed-id { font-size: 12.5px; color: var(--f-soft); letter-spacing: .1em; }
    .djh-npc-tl { position: relative; padding-left: 20px; display: flex; flex-direction: column; gap: 15px; }
    .djh-npc-tl::before {
      content: ""; position: absolute; left: 4px; top: 8px; bottom: 8px; width: 1px;
      background: linear-gradient(180deg, var(--f-gold-l) 0%, var(--f-line) 100%);
    }
    .djh-tl-node { position: relative; }
    .djh-tl-node::before {
      content: ""; position: absolute; left: -19px; top: 7px; width: 5px; height: 5px; border-radius: 50%;
      background: var(--f-gold); box-shadow: 0 0 6px var(--f-gold-l);
    }
    .djh-tl-k { font-size: 13px; letter-spacing: .2em; color: var(--f-cel); margin-bottom: 4px; font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-tl-k { color: #e6d1a4; font-weight: 500; }
    .djh-tl-v { font-size: 13px; line-height: 1.8; color: var(--f-soft); }
    #djqln-hud-root[data-theme="dark"] .djh-tl-v { color: rgba(238,231,217,.84); }
    .djh-bond-line { display: flex; align-items: center; gap: 14px; margin-top: 5px; }
    .djh-bond-rail { position: relative; flex: 1; height: 1px; background: var(--f-hair); }
    .djh-bond-dot {
      position: absolute; top: 50%; width: 7px; height: 7px; border-radius: 50%; transform: translate(-50%,-50%);
      background: var(--f-gold); box-shadow: 0 0 10px var(--f-gold-l);
    }
    #djqln-hud-root[data-theme="dark"] .djh-bond-dot { background: #f5dd9f; }
    .djh-bond-word { font-size: 13.5px; letter-spacing: .18em; color: var(--f-red); font-weight: 600; white-space: nowrap; }
    .djh-bond-num { font-size: 11.5px; color: var(--f-mute); font-variant-numeric: tabular-nums; font-weight: 400; }

    /* 底部极薄人物画廊切换条 */
    .djh-npc-strip {
      position: relative; z-index: 5; flex-shrink: 0;
      display: flex; align-items: center; gap: 8px; overflow-x: auto;
      padding: 10px 26px 12px; border-top: 1px solid var(--f-hair);
      background: linear-gradient(180deg, transparent 0%, rgba(173,138,75,.06) 100%);
      scrollbar-width: thin;
    }
    #djqln-hud-root[data-theme="dark"] .djh-npc-strip { background: rgba(7,11,15,.65); }
    .djh-npc-chip {
      appearance: none; cursor: pointer; flex-shrink: 0;
      display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px 5px 6px;
      border: 1px solid var(--f-line); border-radius: 2px; background: transparent;
      color: var(--f-soft); font-family: var(--f-serif); transition: all .18s;
    }
    .djh-npc-chip:hover { border-color: var(--f-gold-l); color: var(--f-ink); }
    .djh-npc-chip.on {
      border-color: var(--f-gold); color: var(--f-ink); font-weight: 600;
      background: linear-gradient(90deg, rgba(214,182,118,.16), rgba(214,182,118,.04));
    }
    #djqln-hud-root[data-theme="dark"] .djh-npc-chip.on { color: #f6e3b6; }
    .djh-npc-chip-ava {
      width: 28px; height: 28px; overflow: hidden; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center;
      clip-path: polygon(28% 0%, 72% 0%, 100% 28%, 100% 72%, 72% 100%, 28% 100%, 0% 72%, 0% 28%);
      background: var(--f-paper2); font-size: 11px; color: var(--f-red); font-weight: 700;
    }
    .djh-npc-chip-ava img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .djh-npc-chip-meta { display: flex; flex-direction: column; text-align: left; line-height: 1.25; }
    .djh-npc-chip-name { font-size: 12.5px; letter-spacing: .1em; white-space: nowrap; }
    .djh-npc-chip-sub { font-size: 10px; color: var(--f-mute); letter-spacing: .04em; white-space: nowrap; }
    .djh-npc-edit-bar {
      display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 4px;
      padding-top: 10px; border-top: 1px solid var(--f-line);
    }

    #djqln-hud-root.is-compact .djh-f-stage { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-spine { padding: 6px 12px; justify-content: flex-start; border-bottom: 1px solid var(--f-hair); }
    #djqln-hud-root.is-compact .djh-nav { flex-direction: row; justify-content: space-around; gap: 4px; }
    #djqln-hud-root.is-compact .djh-nav::before, #djqln-hud-root.is-compact .djh-nav-btn::before { display: none; }
    #djqln-hud-root.is-compact .djh-nav-btn { padding: 6px 2px; font-size: 12.5px; letter-spacing: .04em; justify-content: center; }
    #djqln-hud-root.is-compact .djh-f-top { padding: 10px 14px; flex-wrap: wrap; gap: 6px; }
    #djqln-hud-root.is-tablet .djh-f-brand-date,
    #djqln-hud-root.is-compact .djh-f-brand-date { display: none; }
    #djqln-hud-root.is-tablet .djh-f-top { padding: 13px 20px 11px; gap: 10px; }
    #djqln-hud-root.is-compact .djh-dr-head { grid-template-columns: minmax(0, 1fr); padding: 6px 12px 4px; }
    #djqln-hud-root.is-compact .djh-dr-brand { display: none; }
    #djqln-hud-root.is-compact .djh-npc-dossier,
    #djqln-hud-root.is-narrow .djh-npc-dossier {
      grid-template-columns: minmax(0, 1fr); padding: 12px 16px 18px; gap: 16px; align-items: start;
    }
    #djqln-hud-root.is-compact .djh-npc-cg-wrap,
    #djqln-hud-root.is-narrow .djh-npc-cg-wrap { max-height: 320px; }
    #djqln-hud-root.is-compact .djh-npc-cg-card,
    #djqln-hud-root.is-narrow .djh-npc-cg-card {
      max-width: 240px;
      -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,.95) 0%, #000 72%, transparent 100%);
      mask-image: linear-gradient(180deg, rgba(0,0,0,.95) 0%, #000 72%, transparent 100%);
    }
    #djqln-hud-root.is-compact .djh-npc-ed-name { font-size: 24px; }
    #djqln-hud-root.is-compact .djh-npc-seal-stage { min-height: 120px; }

    /* 全屏丹青鉴赏窗（素宣 / 暖笺 / 玄墨 三套皮肤原生适配 + 羽化融边） */
    .djh-cg-back {
      position: fixed; inset: 0; z-index: 2147483008;
      background: rgba(14,19,24,.56); backdrop-filter: blur(8px);
      display: none; align-items: center; justify-content: center;
      padding: 16px; box-sizing: border-box; pointer-events: auto;
    }
    #djqln-hud-root[data-tone="warm"] .djh-cg-back { background: rgba(24,18,12,.58); }
    #djqln-hud-root[data-theme="dark"] .djh-cg-back { background: rgba(5,9,13,.82); }
    .djh-cg-back.open { display: flex; }
    .djh-cg-modal {
      position: relative; width: min(920px, calc(100% - 8px)); max-height: 92%;
      background: var(--f-npc-stage-bg); color: var(--f-ink);
      border: 1px solid var(--f-gold-l); border-radius: 4px;
      box-shadow: 0 28px 72px rgba(10,16,22,.34), inset 0 0 0 1px var(--f-hair);
      display: grid; grid-template-columns: minmax(280px, 430px) minmax(0, 1fr);
      overflow: hidden; box-sizing: border-box;
    }
    #djqln-hud-root[data-theme="dark"] .djh-cg-modal {
      border-color: rgba(214,182,118,.42);
      box-shadow: 0 32px 84px rgba(0,0,0,.72), inset 0 0 0 1px rgba(214,182,118,.14);
    }
    .djh-cg-modal::before {
      content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none;
      background: var(--f-npc-glow);
    }
    .djh-cg-modal.pure {
      width: auto; max-width: min(560px, calc(100% - 16px));
      grid-template-columns: minmax(0, 1fr);
    }
    .djh-cg-modal.pure .djh-cg-side { display: none; }
    .djh-cg-art {
      position: relative; z-index: 2; background: transparent;
      aspect-ratio: 832 / 1216; max-height: 88vh; width: 100%;
      display: flex; align-items: center; justify-content: center; overflow: hidden;
    }
    .djh-cg-art.can-cycle { cursor: pointer; }
    .djh-cg-art img.djh-cg-main-img {
      position: relative; z-index: 2; width: 100%; height: 100%; object-fit: cover; display: block; transition: opacity .18s ease;
    }
    .djh-cg-modal:not(.pure) .djh-cg-art img.djh-cg-main-img {
      -webkit-mask-image:
        linear-gradient(90deg, transparent 0%, #000 8%, #000 72%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 6%, #000 86%, transparent 100%);
      -webkit-mask-composite: source-in;
      mask-image:
        linear-gradient(90deg, transparent 0%, #000 8%, #000 72%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 6%, #000 86%, transparent 100%);
      mask-composite: intersect;
    }
    .djh-cg-art-top {
      position: absolute; top: 10px; left: 10px; right: 10px;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      z-index: 4; pointer-events: none;
    }
    .djh-cg-art-top > * { pointer-events: auto; }
    .djh-cg-art-dock {
      position: absolute; left: 50%; bottom: 12px; transform: translateX(-50%); z-index: 4;
      display: inline-flex; align-items: center; gap: 2px; flex-wrap: nowrap;
      padding: 3px 6px; border-radius: 3px;
      background: var(--f-panel); border: 1px solid var(--f-gold-l);
      box-shadow: 0 6px 18px rgba(14,20,26,.14); backdrop-filter: blur(8px);
      white-space: nowrap; max-width: calc(100% - 20px);
    }
    #djqln-hud-root[data-theme="dark"] .djh-cg-art-dock {
      background: rgba(11,16,21,.76); border-color: rgba(214,182,118,.34);
    }
    .djh-cg-dock-btn {
      appearance: none; border: none; background: transparent; cursor: pointer;
      padding: 3px 7px; border-radius: 2px; color: var(--f-ink);
      font-family: var(--f-serif); font-size: 11.5px; letter-spacing: .08em;
      line-height: 1.25; white-space: nowrap; flex-shrink: 0; transition: all .15s;
    }
    .djh-cg-dock-btn:hover { background: rgba(169,138,79,.14); color: var(--f-cel); }
    .djh-cg-dock-btn.nav { padding: 2px 7px; font-size: 14px; font-weight: 600; letter-spacing: 0; }
    .djh-cg-dock-btn.on { color: var(--f-gold); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-dock-btn { color: #f3e6cc; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-dock-btn:hover { background: rgba(214,182,118,.16); color: #fff; }
    .djh-cg-dock-num {
      padding: 0 5px; font-size: 11px; color: var(--f-soft); letter-spacing: .06em;
      font-variant-numeric: tabular-nums; white-space: nowrap; user-select: none;
    }
    #djqln-hud-root[data-theme="dark"] .djh-cg-dock-num { color: rgba(214,182,118,.82); }
    .djh-cg-dock-sep {
      display: inline-block; width: 1px; height: 12px; margin: 0 3px;
      background: var(--f-hair); flex-shrink: 0;
    }
    .djh-cg-pill {
      appearance: none; cursor: pointer; padding: 4px 10px; border-radius: 2px;
      border: 1px solid var(--f-gold-l); background: var(--f-panel);
      color: var(--f-ink); font-size: 11.5px; letter-spacing: .08em; font-family: var(--f-serif);
      line-height: 1.25; white-space: nowrap; flex-shrink: 0;
      backdrop-filter: blur(6px); transition: all .16s;
    }
    .djh-cg-pill:hover { border-color: var(--f-gold); color: var(--f-cel); }
    .djh-cg-pill.subtle {
      background: transparent; border-color: var(--f-line); color: var(--f-soft); padding: 3px 9px; font-size: 11px;
    }
    .djh-cg-pill.subtle:hover { border-color: var(--f-gold); color: var(--f-ink); background: rgba(169,138,79,.08); }
    #djqln-hud-root[data-theme="dark"] .djh-cg-pill { color: #f3e6cc; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-pill:hover { border-color: #f0d79e; color: #fff; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-pill.subtle { border-color: rgba(214,182,118,.26); color: rgba(243,230,204,.82); }
    .djh-cg-side {
      position: relative; z-index: 2; padding: 24px 24px 18px 22px; overflow-y: auto;
      display: flex; flex-direction: column; gap: 14px; min-width: 0; box-sizing: border-box;
    }
    .djh-cg-cap { font-size: 12.5px; color: var(--f-cel); line-height: 1.7; border-left: 1.5px solid var(--f-gold); padding-left: 10px; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-cap { color: #b7d7d8; border-left-color: rgba(214,182,118,.58); }
    .djh-cg-foot-bar {
      margin-top: auto; padding-top: 12px; border-top: 1px solid var(--f-line);
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
    }
    .djh-cg-foot { font-size: 11px; color: var(--f-mute); letter-spacing: .08em; line-height: 1.5; }
    .djh-cg-foot-acts { display: inline-flex; align-items: center; gap: 6px; flex-wrap: nowrap; flex-shrink: 0; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-foot { color: rgba(214,182,118,.68); }
    #djqln-hud-root.is-compact .djh-cg-back { padding: 8px; }
    #djqln-hud-root.is-compact .djh-cg-modal {
      grid-template-columns: minmax(0, 1fr); overflow-y: auto; display: flex; flex-direction: column; max-height: 94%;
    }
    #djqln-hud-root.is-compact .djh-cg-art { max-height: 58vh; width: 100%; flex-shrink: 0; }
    #djqln-hud-root.is-compact .djh-cg-modal:not(.pure) .djh-cg-art img.djh-cg-main-img {
      -webkit-mask-image:
        linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 5%, #000 74%, transparent 100%);
      -webkit-mask-composite: source-in;
      mask-image:
        linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 5%, #000 74%, transparent 100%);
      mask-composite: intersect;
    }
    #djqln-hud-root.is-compact .djh-cg-modal.pure .djh-cg-art { max-height: 86vh; }
    #djqln-hud-root.is-compact .djh-cg-side { padding: 16px; overflow: visible; }

    /* 阅读设置里的立绘库配置微组件 */
    .djh-cg-cfg-box {
      border-top: 1px solid var(--f-line); padding-top: 12px; margin-top: 12px;
      display: flex; flex-direction: column; gap: 8px;
    }
    .djh-cg-cfg-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .djh-cg-cfg-inp {
      width: 100%; box-sizing: border-box; padding: 6px 8px; border-radius: 4px;
      border: 1px solid var(--f-line); background: var(--f-paper); color: var(--f-ink);
      font-size: 12px; font-family: inherit; outline: none;
    }
    .djh-cg-cfg-inp:focus { border-color: var(--f-cel); }
    .djh-cg-cfg-msg { font-size: 11.5px; color: var(--f-cel); line-height: 1.5; }

    /* ── 流年风物志（零常驻DOM懒加载 · 三套主题原生继承 · 移动端窄屏全适配）── */
    .djh-fw-back {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 2147483006;
      background: rgba(5,9,13,.66); backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center; padding: 14px;
      pointer-events: auto; overflow: hidden; box-sizing: border-box;
    }
    .djh-fw-modal {
      position: relative; width: 1140px; max-width: 100%; height: 780px; max-height: 100%;
      background: var(--f-paper); color: var(--f-ink);
      border: 1px solid var(--f-gold-l); border-radius: 4px !important;
      box-shadow: 0 32px 90px rgba(2,6,10,.55), inset 0 0 0 1px var(--f-hair);
      display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box;
    }
    .djh-fw-modal::before, .djh-fw-modal::after {
      content: ""; position: absolute; width: 12px; height: 12px; pointer-events: none; z-index: 12;
      border-color: var(--f-gold); border-style: solid; opacity: .68;
    }
    .djh-fw-modal::before { top: 6px; left: 6px; border-width: 1px 0 0 1px; }
    .djh-fw-modal::after { bottom: 6px; right: 6px; border-width: 0 1px 1px 0; }
    .djh-fw-head {
      position: relative; z-index: 6; flex-shrink: 0;
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      padding: 12px 22px 10px; border-bottom: 1px solid var(--f-hair); background: var(--f-panel);
    }
    .djh-fw-brand { display: flex; align-items: center; gap: 10px; min-width: 0; flex-wrap: wrap; }
    .djh-fw-seal {
      width: 28px; height: 28px; border: 1.4px solid var(--f-red); color: var(--f-red);
      background: var(--f-red-bg); display: grid; place-items: center;
      font-size: 9.5px; font-weight: 700; line-height: 1.02; border-radius: 2px; flex-shrink: 0;
    }
    .djh-fw-title { font-size: 16.5px; font-weight: 600; letter-spacing: .22em; color: var(--f-ink); white-space: nowrap; }
    .djh-fw-status { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .djh-fw-pill {
      font-size: 10.5px; padding: 1px 7px; border-radius: 2px; letter-spacing: .06em;
      border: 1px solid var(--f-hair); color: var(--f-soft); background: var(--f-paper2); white-space: nowrap;
    }
    .djh-fw-pill.cloud { border-color: var(--f-cel); color: var(--f-cel); background: var(--f-cel-bg); }
    .djh-fw-pill.warn { border-color: var(--f-gold); color: var(--f-gold); }
    .djh-fw-tools { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
    .djh-fw-search-wrap { position: relative; display: flex; align-items: center; }
    .djh-fw-search {
      width: 195px; max-width: 52vw; padding: 5px 24px 5px 9px;
      border: 1px solid var(--f-hair); background: var(--f-paper); color: var(--f-ink);
      border-radius: 2px; font-size: 12px; font-family: inherit; outline: none;
    }
    .djh-fw-search:focus { border-color: var(--f-gold); }
    .djh-fw-search-clr {
      position: absolute; right: 4px; top: 0; bottom: 0;
      display: flex; align-items: center; justify-content: center;
      appearance: none; border: none; background: transparent; color: var(--f-mute);
      cursor: pointer; font-size: 14px; line-height: 1; padding: 0 5px;
    }
    .djh-fw-nav {
      position: relative; z-index: 5; flex-shrink: 0;
      display: flex; align-items: stretch; gap: 4px; padding: 0 20px;
      border-bottom: 1px solid var(--f-line); background: var(--f-paper2);
      overflow-x: auto; scrollbar-width: none;
    }
    .djh-fw-nav::-webkit-scrollbar { display: none; }
    .djh-fw-tab {
      position: relative; appearance: none; cursor: pointer; border: none; background: transparent;
      color: var(--f-mute); font-family: var(--f-serif); font-size: 13px; letter-spacing: .14em;
      padding: 10px 14px; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px;
      transition: color .16s;
    }
    .djh-fw-tab:hover { color: var(--f-ink); }
    .djh-fw-tab.on { color: var(--f-ink); font-weight: 600; }
    .djh-fw-tab.on::after {
      content: ""; position: absolute; left: 8px; right: 8px; bottom: 0; height: 2px;
      background: linear-gradient(90deg, transparent, var(--f-gold), transparent);
    }
    .djh-fw-hit {
      font-size: 10px; padding: 0 5px; border-radius: 99px;
      background: var(--f-red-bg); color: var(--f-red); font-weight: 600; letter-spacing: 0;
    }
    .djh-fw-body {
      position: relative; z-index: 3; flex: 1; min-height: 0;
      overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch;
      padding: 18px 24px calc(28px + env(safe-area-inset-bottom, 0px));
    }
    .djh-fw-sec-head {
      display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      padding-bottom: 8px; margin-bottom: 14px; border-bottom: 1px solid var(--f-hair);
    }
    .djh-fw-sec-head h3 { margin: 0; font-size: 17px; font-weight: 600; letter-spacing: .18em; }
    .djh-fw-sec-note { font-size: 12px; color: var(--f-mute); }
    .djh-fw-filter {
      display: flex; align-items: center; gap: 7px; flex-wrap: wrap; margin-bottom: 14px;
      padding: 10px 12px; border: 1px solid var(--f-hair); border-radius: 3px; background: var(--f-paper2);
    }
    .djh-fw-chip {
      appearance: none; cursor: pointer; padding: 4px 10px; border: 1px solid var(--f-hair);
      background: var(--f-paper); color: var(--f-soft); font-size: 11.5px; letter-spacing: .06em;
      border-radius: 2px; font-family: inherit; transition: all .15s;
    }
    .djh-fw-chip:hover { border-color: var(--f-gold); color: var(--f-ink); }
    .djh-fw-chip.on { border-color: var(--f-gold); background: rgba(173,138,75,.18); color: var(--f-ink); font-weight: 600; }
    .djh-fw-map-grid {
      display: grid; grid-template-columns: minmax(320px, 1.15fr) minmax(280px, 0.85fr);
      gap: 18px; margin-bottom: 16px; align-items: start;
    }
    .djh-fw-prov-card {
      border: 1px solid var(--f-hair); border-radius: 4px; padding: 15px 17px;
      background: var(--f-panel); display: flex; flex-direction: column; gap: 9px;
    }
    .djh-fw-poem {
      padding: 7px 11px; border-left: 2px solid var(--f-gold); font-size: 12.5px;
      color: var(--f-soft); background: rgba(173,138,75,.07); font-style: italic;
    }
    .djh-fw-cards-2 { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 14px; }
    .djh-fw-card {
      border: 1px solid var(--f-hair); border-radius: 4px; padding: 14px 16px;
      background: var(--f-panel); display: flex; flex-direction: column; gap: 8px;
      transition: border-color .16s;
    }
    .djh-fw-card:hover { border-color: var(--f-gold); }
    .djh-fw-card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .djh-fw-card-title { margin: 0; font-size: 15.5px; font-weight: 600; letter-spacing: .12em; }
    .djh-fw-badge {
      display: inline-block; padding: 1px 7px; font-size: 11px; border-radius: 2px;
      border: 1px solid var(--f-hair); color: var(--f-soft); letter-spacing: .06em;
    }
    .djh-fw-badge.red { border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg); }
    .djh-fw-badge.cel { border-color: var(--f-cel); color: var(--f-cel); background: var(--f-cel-bg); }
    .djh-fw-badge.gold { border-color: var(--f-gold); color: var(--f-gold); background: rgba(173,138,75,.12); }
    .djh-fw-dip-row { display: flex; align-items: baseline; gap: 7px; font-size: 12px; flex-wrap: wrap; }
    .djh-fw-dip { padding: 1px 6px; font-size: 10.5px; border-radius: 2px; font-weight: 600; white-space: nowrap; }
    .djh-fw-dip.ally { background: rgba(42,115,96,.13); color: #226654; border: 1px solid rgba(42,115,96,.4); }
    .djh-fw-dip.help { background: rgba(176,130,45,.15); color: #8c631c; border: 1px solid rgba(176,130,45,.45); }
    .djh-fw-dip.neutral { background: rgba(120,120,115,.12); color: var(--f-soft); border: 1px solid var(--f-line); }
    .djh-fw-dip.hostile { background: rgba(206,92,42,.14); color: #b44618; border: 1px solid rgba(206,92,42,.42); }
    .djh-fw-dip.blood { background: rgba(169,42,36,.16); color: #9e2a22; border: 1px solid rgba(169,42,36,.5); }
    #djqln-hud-root[data-theme="dark"] .djh-fw-dip.ally { color: #7cd4bd; }
    #djqln-hud-root[data-theme="dark"] .djh-fw-dip.help { color: #ecc478; }
    #djqln-hud-root[data-theme="dark"] .djh-fw-dip.hostile { color: #f19165; }
    #djqln-hud-root[data-theme="dark"] .djh-fw-dip.blood { color: #eb736b; }
    .djh-fw-subblock { border-top: 1px dashed var(--f-line); padding-top: 8px; display: flex; flex-direction: column; gap: 7px; font-size: 12.5px; color: var(--f-soft); }
    .djh-fw-subblock h4 { margin: 0; font-size: 12px; color: var(--f-cel); letter-spacing: .1em; }
    .djh-fw-ul { margin: 0; padding-left: 17px; display: flex; flex-direction: column; gap: 4px; }
    .djh-fw-cast-chip {
      appearance: none; cursor: pointer; padding: 2px 8px; border: 1px solid var(--f-gold-l);
      background: rgba(173,138,75,.09); color: var(--f-ink); font-size: 11.5px; border-radius: 2px;
      font-family: inherit; transition: all .14s;
    }
    .djh-fw-cast-chip:hover { border-color: var(--f-red); color: var(--f-red); }
    .djh-fw-char-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 14px; }
    .djh-fw-char-card {
      appearance: none; text-align: left; cursor: pointer; padding: 0;
      background: var(--f-panel); border: 1px solid var(--f-hair); border-radius: 4px;
      overflow: hidden; display: flex; flex-direction: column; color: var(--f-ink); font-family: inherit;
      transition: transform .18s, border-color .18s;
    }
    .djh-fw-char-card:hover { transform: translateY(-2px); border-color: var(--f-gold); }
    .djh-fw-char-art {
      position: relative; width: 100%; aspect-ratio: 832 / 1100; background: var(--f-paper2);
      overflow: hidden; display: flex; align-items: center; justify-content: center;
    }
    .djh-fw-char-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .djh-fw-char-cnt {
      position: absolute; top: 6px; right: 6px; padding: 1px 6px; font-size: 10px;
      background: rgba(15,16,18,.76); color: #f3e6cc; border: 1px solid rgba(214,182,118,.45); border-radius: 2px;
    }
    .djh-fw-char-body { padding: 10px 11px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
    .djh-fw-char-name { font-size: 15px; font-weight: 600; letter-spacing: .12em; color: var(--f-ink); }
    .djh-fw-char-meta { font-size: 11px; color: var(--f-gold); letter-spacing: .04em; }
    .djh-fw-char-id {
      font-size: 11.5px; color: var(--f-soft); line-height: 1.5;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .djh-fw-rumor {
      padding: 9px 12px; border-left: 2px solid var(--f-red); background: var(--f-red-bg);
      font-size: 12.5px; color: var(--f-ink); line-height: 1.72; white-space: pre-line;
    }
    .djh-fw-ov-layout { display: grid; grid-template-columns: 225px minmax(0, 1fr); gap: 16px; align-items: start; }
    .djh-fw-ov-nav {
      background: var(--f-panel); border: 1px solid var(--f-hair); border-radius: 4px; padding: 7px;
      display: flex; flex-direction: column; gap: 3px;
    }
    .djh-fw-ov-btn {
      appearance: none; text-align: left; cursor: pointer; padding: 7px 9px; border: 1px solid transparent;
      background: transparent; color: var(--f-soft); font-size: 12px; border-radius: 2px; font-family: inherit;
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
    }
    .djh-fw-ov-btn:hover { color: var(--f-ink); background: rgba(173,138,75,.08); }
    .djh-fw-ov-btn.on { border-color: var(--f-gold); background: rgba(173,138,75,.16); color: var(--f-ink); font-weight: 600; }
    .djh-fw-ov-body {
      background: var(--f-panel); border: 1px solid var(--f-hair); border-radius: 4px; padding: 18px 20px;
      display: flex; flex-direction: column; gap: 14px;
    }
    .djh-fw-ov-sec h4 {
      margin: 0 0 7px; font-size: 14.5px; letter-spacing: .12em; color: var(--f-cel);
      padding-bottom: 4px; border-bottom: 1px solid var(--f-line);
    }
    .djh-fw-detail-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      padding-bottom: 12px; margin-bottom: 14px; border-bottom: 1px solid var(--f-hair);
    }
    .djh-fw-detail {
      display: grid; grid-template-columns: minmax(240px, 360px) minmax(0, 1fr); gap: 22px; align-items: start;
    }
    .djh-fw-detail.pure { grid-template-columns: minmax(0, 1fr); justify-items: center; }
    .djh-fw-detail.pure .djh-fw-detail-side { display: none; }
    .djh-fw-detail.pure .djh-fw-detail-art { max-width: 480px; }
    .djh-fw-detail-art {
      position: relative; width: 100%; aspect-ratio: 832 / 1216; background: var(--f-npc-stage-bg);
      border-radius: 4px; overflow: hidden; display: flex; align-items: center; justify-content: center;
      border: 1px solid var(--f-hair);
    }
    .djh-fw-detail-art.can-cycle { cursor: pointer; }
    .djh-fw-detail-art img {
      width: 100%; height: 100%; object-fit: cover; display: block;
    }
    .djh-fw-detail-side { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .djh-fw-empty {
      text-align: center; padding: 36px 16px; color: var(--f-mute);
      border: 1px dashed var(--f-hair); border-radius: 4px; font-size: 13px; line-height: 1.8;
    }
    #djqln-hud-root.is-compact .djh-fw-back,
    #djqln-hud-root.is-narrow .djh-fw-back { padding: 0; align-items: stretch; justify-content: stretch; }
    #djqln-hud-root.is-compact .djh-fw-modal,
    #djqln-hud-root.is-narrow .djh-fw-modal { border-radius: 0 !important; border: none; }
    #djqln-hud-root.is-compact .djh-fw-head,
    #djqln-hud-root.is-narrow .djh-fw-head { padding: 10px 12px 8px; gap: 8px; }
    #djqln-hud-root.is-compact .djh-fw-tools,
    #djqln-hud-root.is-narrow .djh-fw-tools { width: 100%; justify-content: space-between; }
    #djqln-hud-root.is-compact .djh-fw-search-wrap,
    #djqln-hud-root.is-narrow .djh-fw-search-wrap { flex: 1; min-width: 120px; }
    #djqln-hud-root.is-compact .djh-fw-search,
    #djqln-hud-root.is-narrow .djh-fw-search { width: 100%; max-width: 100%; }
    #djqln-hud-root.is-compact .djh-fw-nav,
    #djqln-hud-root.is-narrow .djh-fw-nav { padding: 0 6px; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 2px; }
    #djqln-hud-root.is-compact .djh-fw-tab,
    #djqln-hud-root.is-narrow .djh-fw-tab { justify-content: center; padding: 9px 2px; font-size: 11.5px; letter-spacing: .03em; }
    #djqln-hud-root.is-compact .djh-fw-body,
    #djqln-hud-root.is-narrow .djh-fw-body { padding: 12px 12px calc(28px + env(safe-area-inset-bottom, 0px)); }
    #djqln-hud-root.is-compact .djh-fw-map-grid,
    #djqln-hud-root.is-narrow .djh-fw-map-grid,
    #djqln-hud-root.is-compact .djh-fw-cards-2,
    #djqln-hud-root.is-narrow .djh-fw-cards-2,
    #djqln-hud-root.is-compact .djh-fw-ov-layout,
    #djqln-hud-root.is-narrow .djh-fw-ov-layout,
    #djqln-hud-root.is-compact .djh-fw-detail,
    #djqln-hud-root.is-narrow .djh-fw-detail { grid-template-columns: minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-fw-ov-nav,
    #djqln-hud-root.is-narrow .djh-fw-ov-nav { flex-direction: row; flex-wrap: wrap; }
    #djqln-hud-root.is-compact .djh-fw-char-grid,
    #djqln-hud-root.is-narrow .djh-fw-char-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    #djqln-hud-root.is-compact .djh-fw-detail-art,
    #djqln-hud-root.is-narrow .djh-fw-detail-art { max-width: 260px; margin: 0 auto; }

    /* ── 先天命格：主角档案高定徽章 + 老档一次性补录弹窗 ── */
    @keyframes djhTraitShimmer {
      0% { transform: translateX(-140%) skewX(-22deg); }
      100% { transform: translateX(260%) skewX(-22deg); }
    }
    .djh-trait-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin: 8px 0 14px; }
    .djh-tbadge {
      position: relative; overflow: hidden; padding: 11px 13px; border-radius: 5px;
      border: 1px solid var(--f-line); background: var(--f-paper2);
      display: flex; flex-direction: column; gap: 5px;
    }
    .djh-tbadge.is-red {
      border: 1.4px solid #c28e3c;
      background: linear-gradient(145deg, #fff6f0 0%, #f8e5d8 54%, #efd1be 100%);
      box-shadow: inset 0 0 0 1px rgba(255,244,218,.62), 0 4px 14px rgba(162,48,38,.10);
    }
    .djh-tbadge.is-red::after, .djh-tcard.is-red::after {
      content: ""; position: absolute; inset: 0; width: 42%; pointer-events: none;
      background: linear-gradient(90deg, transparent, rgba(255,232,174,.40), transparent);
      animation: djhTraitShimmer 4.8s ease-in-out infinite;
    }
    .djh-tbadge.is-gold { border: 1.3px solid #c49642; background: linear-gradient(145deg, #fffdf4 0%, #f7ebd0 58%, #eedab1 100%); }
    .djh-tbadge.is-purple { border: 1.2px solid #8f6ca2; background: linear-gradient(145deg, #fbf8fe 0%, #f0e8f7 60%, #e6d9f1 100%); }
    .djh-tbadge.is-blue { border: 1.2px solid #4c7f8a; background: linear-gradient(145deg, #f4fbfc 0%, #e5f2f4 60%, #d8e9ec 100%); }
    .djh-tbadge.is-flaw { border: 1.2px dashed rgba(78,72,64,.52); background: linear-gradient(145deg, #f4f1ea 0%, #e8e3d8 100%); }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-red,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-red {
      border-color: rgba(226,188,114,.70);
      background: linear-gradient(145deg, #2d1516 0%, #1f1012 58%, #160c0e 100%);
      box-shadow: inset 0 0 0 1px rgba(226,188,114,.18), 0 8px 20px rgba(0,0,0,.40);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-red::after,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-red::after {
      background: linear-gradient(90deg, transparent, rgba(235,198,125,.16), transparent);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-gold,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-gold {
      border-color: rgba(214,179,108,.56);
      background: linear-gradient(145deg, #251e12 0%, #1a150d 62%, #13100b 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-purple,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-purple {
      border-color: rgba(176,144,198,.46);
      background: linear-gradient(145deg, #201828 0%, #17121e 62%, #120e17 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-blue,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-blue {
      border-color: rgba(132,178,186,.44);
      background: linear-gradient(145deg, #132025 0%, #0f181c 62%, #0c1316 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-flaw,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-flaw {
      border-color: rgba(168,162,152,.36);
      background: linear-gradient(145deg, #1b1b1d 0%, #131315 100%);
    }
    .djh-t-seal {
      display: inline-flex; align-items: center; justify-content: center; width: 21px; height: 21px;
      border-radius: 3px; font-size: 11px; font-weight: 700; flex-shrink: 0;
    }
    .is-red .djh-t-seal { background: linear-gradient(135deg, #9d241f, #c43f30); color: #fdecba; border: 1px solid #e5c070; }
    .is-gold .djh-t-seal { background: linear-gradient(135deg, #9c7228, #c49742); color: #fff8e6; }
    .is-purple .djh-t-seal { background: linear-gradient(135deg, #644579, #845e9c); color: #faf4ff; }
    .is-blue .djh-t-seal { background: linear-gradient(135deg, #2e5d66, #437b86); color: #f0fafb; }
    .is-flaw .djh-t-seal { background: #3b3834; color: #dcd6ca; border: 1px solid rgba(220,214,202,.32); }
    .djh-t-name { font-size: 14px; font-weight: 700; letter-spacing: .08em; color: var(--f-ink); }
    .is-red .djh-t-name { color: #8c201b; }
    #djqln-hud-root[data-theme="dark"] .is-red .djh-t-name { color: #f1ce8b; }
    #djqln-hud-root[data-theme="dark"] .is-gold .djh-t-name { color: #e2c58a; }
    #djqln-hud-root[data-theme="dark"] .is-purple .djh-t-name { color: #d3b8e4; }
    #djqln-hud-root[data-theme="dark"] .is-blue .djh-t-name { color: #a7d1d7; }
    .djh-t-mech { font-size: 11.8px; line-height: 1.6; color: var(--f-ink); font-weight: 600; position: relative; z-index: 2; }
    .djh-t-lore { font-size: 11.2px; line-height: 1.55; color: var(--f-soft); opacity: .9; position: relative; z-index: 2; }

    .djh-trait-back {
      position: fixed; inset: 0; z-index: 2147483012; display: none; align-items: center; justify-content: center;
      padding: 16px; box-sizing: border-box; pointer-events: auto; overflow: hidden;
      background: rgba(14,17,21,.64); backdrop-filter: blur(5px);
    }
    .djh-trait-back.open { display: flex; }
    .djh-trait-sheet {
      width: 100%; max-width: 820px; max-height: 88vh; overflow-y: auto; -webkit-overflow-scrolling: touch;
      background: var(--f-panel); color: var(--f-ink); border: 1px solid var(--f-gold-l);
      border-radius: 4px; padding: 18px 20px 18px; box-shadow: 0 22px 54px rgba(0,0,0,.42);
      display: flex; flex-direction: column; gap: 12px; box-sizing: border-box; pointer-events: auto;
    }
    .djh-trait-entry {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      margin: 10px 0 14px; padding: 10px 14px; border-radius: 3px;
      border: 1px solid rgba(173,138,75,.34);
      background: linear-gradient(90deg, rgba(201,168,106,.09) 0%, rgba(201,168,106,.02) 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-trait-entry {
      border-color: rgba(214,182,118,.26);
      background: linear-gradient(90deg, rgba(214,182,118,.08) 0%, rgba(18,17,15,.55) 100%);
    }
    .djh-trait-entry-lbl {
      display: inline-flex; align-items: center; gap: 8px;
      font-size: 13.5px; font-weight: 600; letter-spacing: .16em; color: var(--f-ink);
    }
    .djh-trait-entry-lbl::before {
      content: ""; width: 6px; height: 6px; transform: rotate(45deg);
      background: var(--f-gold); flex-shrink: 0;
    }
    /* 宋韵鎏金 / 朱砂按钮族（取代突兀荧光青色块） */
    .djh-tbtn {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      font-family: var(--f-serif); font-size: 12px; letter-spacing: .12em; line-height: 1.2;
      padding: 6px 13px; border-radius: 2px; white-space: nowrap; transition: all .16s ease;
      border: 1px solid var(--f-line); background: transparent; color: var(--f-soft);
    }
    .djh-tbtn:hover:not(:disabled) {
      border-color: var(--f-gold); color: var(--f-ink); background: rgba(201,168,106,.09);
    }
    .djh-tbtn.gold {
      border-color: #b48a42; color: #634614; font-weight: 600;
      background: linear-gradient(180deg, rgba(235,213,166,.46) 0%, rgba(214,182,118,.24) 100%);
      box-shadow: inset 0 1px 0 rgba(255,248,232,.55);
    }
    .djh-tbtn.gold:hover:not(:disabled) {
      border-color: #9b722b; color: #47300a;
      background: linear-gradient(180deg, rgba(235,213,166,.65) 0%, rgba(214,182,118,.38) 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbtn.gold {
      border-color: rgba(214,182,118,.58); color: #f5dfb0;
      background: linear-gradient(180deg, rgba(214,182,118,.18) 0%, rgba(214,182,118,.08) 100%);
      box-shadow: inset 0 0 12px rgba(214,182,118,.10);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbtn.gold:hover:not(:disabled) {
      border-color: #e4c686; color: #fff2d2;
      background: linear-gradient(180deg, rgba(214,182,118,.28) 0%, rgba(214,182,118,.14) 100%);
    }
    .djh-tbtn.seal {
      border-color: #a53c32; color: #fbf2e3; font-weight: 600;
      background: linear-gradient(180deg, #9a3028 0%, #7d231d 100%);
      box-shadow: inset 0 1px 0 rgba(255,220,190,.24);
    }
    .djh-tbtn.seal:hover:not(:disabled) {
      border-color: #c24b40; background: linear-gradient(180deg, #ad372e 0%, #8c2821 100%);
    }
    .djh-tbtn:disabled { opacity: .42; cursor: not-allowed; }
    .djh-trait-pts {
      display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 2px;
      border: 1px solid rgba(173,138,75,.52); background: rgba(201,168,106,.10);
      font-size: 12px; letter-spacing: .06em; color: var(--f-ink); user-select: none;
    }
    .djh-trait-pts b { font-size: 14px; color: var(--f-red); font-variant-numeric: tabular-nums; }
    #djqln-hud-root[data-theme="dark"] .djh-trait-pts b { color: #e8776a; }
    .djh-tpicked-box {
      display: flex; flex-direction: column; gap: 7px; padding: 9px 11px; border-radius: 3px;
      border: 1px solid var(--f-line); background: rgba(201,168,106,.04);
    }
    .djh-tpicked-lbl {
      font-size: 11px; letter-spacing: .16em; color: var(--f-mute);
    }
    .djh-tpicked-chips {
      display: flex; flex-wrap: wrap; align-items: center; gap: 7px;
    }
    .djh-tpick-chip {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      height: 28px; padding: 0 9px 0 5px; border-radius: 3px; font-family: var(--f-serif);
      font-size: 12px; color: var(--f-ink); border: 1px solid var(--f-line); background: var(--f-paper2);
      transition: all .15s ease;
    }
    .djh-tpick-chip:hover { border-color: var(--f-gold); transform: translateY(-1px); }
    .djh-tpick-chip .djh-t-seal { width: 18px; height: 18px; font-size: 10px; }
    .djh-tpick-chip .djh-tpick-cost { font-size: 10.5px; color: var(--f-mute); }
    .djh-tpick-chip .djh-tpick-x { font-size: 12px; color: var(--f-mute); margin-left: 2px; line-height: 1; }
    .djh-tpick-chip:hover .djh-tpick-x { color: var(--f-red); }
    .djh-tpick-chip.is-red { border-color: rgba(194,142,60,.62); }
    .djh-tpick-chip.is-gold { border-color: rgba(196,150,66,.54); }
    .djh-tpick-chip.is-purple { border-color: rgba(154,116,176,.50); }
    .djh-tpick-chip.is-blue { border-color: rgba(84,136,148,.48); }
    .djh-tpick-chip.is-flaw { border-style: dashed; border-color: rgba(150,144,134,.48); }
    /* 宋韵首次入世须知弹窗 */
    .djh-ob-sheet {
      position: relative; padding: 20px 22px 18px; gap: 14px;
      border: 1px solid var(--f-gold-l); border-radius: 4px;
      background: var(--f-panel); color: var(--f-ink);
    }
    .djh-ob-head {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding-bottom: 12px; border-bottom: 1px solid var(--f-line);
    }
    .djh-ob-brand { display: flex; align-items: center; gap: 10px; }
    .djh-ob-chop {
      writing-mode: vertical-rl; font-size: 10px; letter-spacing: .16em; line-height: 1.15;
      padding: 4px 3px; border-radius: 2px; font-weight: 700;
      background: linear-gradient(180deg, #9a3028 0%, #7d231d 100%); color: #fbf0dc;
      border: 1px solid rgba(226,188,114,.45);
    }
    .djh-ob-title { font-size: 16px; font-weight: 600; letter-spacing: .2em; color: var(--f-ink); }
    .djh-ob-sub { font-size: 11px; letter-spacing: .1em; color: var(--f-mute); margin-top: 2px; }
    .djh-ob-steps { display: flex; flex-direction: column; gap: 10px; }
    .djh-ob-step {
      display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border-radius: 3px;
      border: 1px solid rgba(173,138,75,.24); background: rgba(201,168,106,.06);
      font-size: 12.5px; line-height: 1.75; color: var(--f-ink);
    }
    #djqln-hud-root[data-theme="dark"] .djh-ob-step {
      border-color: rgba(214,182,118,.18); background: rgba(214,182,118,.05);
    }
    .djh-ob-num {
      flex-shrink: 0; width: 20px; height: 20px; border-radius: 50%; margin-top: 2px;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 600; color: var(--f-gold);
      border: 1px solid var(--f-gold-l); background: rgba(201,168,106,.10);
    }
    .djh-ob-foot {
      display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap;
      padding-top: 12px; border-top: 1px solid var(--f-line);
    }
    .djh-trait-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 11px; }
    @media (max-width: 740px) { .djh-trait-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 500px) { .djh-trait-grid { grid-template-columns: 1fr; } }
    .djh-tcard {
      position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 6px;
      padding: 12px 13px; border-radius: 6px; cursor: pointer;
      border: 1px solid var(--f-line); background: var(--f-paper2);
      transition: transform .16s ease, box-shadow .16s ease;
    }
    .djh-tcard:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(18,22,26,.14); }
    .djh-tcard.sel { box-shadow: 0 0 0 2px var(--f-gold), 0 10px 22px rgba(173,138,75,.22); }
    .djh-tcard.is-red { border: 1.5px solid #c28e3c; background: linear-gradient(145deg, #fff6f0 0%, #f8e5d8 54%, #efd1be 100%); }
    .djh-tcard.is-gold { border: 1.3px solid #c49642; background: linear-gradient(145deg, #fffdf4 0%, #f7ebd0 58%, #eedab1 100%); }
    .djh-tcard.is-purple { border: 1.2px solid #8f6ca2; background: linear-gradient(145deg, #fbf8fe 0%, #f0e8f7 60%, #e6d9f1 100%); }
    .djh-tcard.is-blue { border: 1.2px solid #4c7f8a; background: linear-gradient(145deg, #f4fbfc 0%, #e5f2f4 60%, #d8e9ec 100%); }
    .djh-tcard.is-flaw { border: 1.2px dashed rgba(78,72,64,.52); background: linear-gradient(145deg, #f4f1ea 0%, #e8e3d8 100%); }
    .djh-tcard-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; position: relative; z-index: 2; }
    .djh-tcard-cost {
      font-size: 10.5px; font-weight: 700; padding: 1.5px 6px; border-radius: 3px;
      border: 1px solid var(--f-line); color: var(--f-soft); background: rgba(255,255,255,.45);
    }
    .is-flaw .djh-tcard-cost { color: #2b6859; border-color: rgba(43,104,89,.42); background: rgba(43,104,89,.08); }
    #djqln-hud-root[data-theme="dark"] .djh-tcard-cost { background: rgba(0,0,0,.32); color: #d1c9ba; }
    #djqln-hud-root[data-theme="dark"] .is-flaw .djh-tcard-cost { color: #95cbbd; border-color: rgba(149,203,189,.42); }
    .djh-tcard-lock {
      appearance: none; cursor: pointer; padding: 1.5px 6px; border-radius: 3px; font-size: 10.5px;
      border: 1px solid var(--f-line); background: transparent; color: var(--f-mute);
    }
    .djh-tcard-lock.on { border-color: var(--f-gold); color: var(--f-gold); background: rgba(173,138,75,.14); font-weight: 700; }
    .djh-tcard-foot { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; font-size: 10.5px; color: var(--f-mute); margin-top: auto; padding-top: 4px; border-top: 1px dashed rgba(173,138,75,.22); }
  `;
  hudShadow.appendChild(styleEl);

