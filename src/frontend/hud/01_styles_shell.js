  const styleEl = hostDoc.createElement('style');
  styleEl.id = 'djqln-hud-style';
  styleEl.textContent = `
    :host {
      all: initial;
      display: block;
      position: fixed;
      top: 0;
      left: 0;
      width: 0;
      height: 0;
      overflow: visible;
      z-index: 2147483000;
      pointer-events: none;
      color-scheme: light;
      color-scheme: only light;
      forced-color-adjust: none;
      text-shadow: none !important;
      font-weight: 400 !important;
      font-style: normal !important;
      -webkit-text-stroke: 0 transparent !important;
    }
    *, *::before, *::after { box-sizing: border-box; }
    button, input, select { font-family: inherit; text-shadow: inherit; }
    #djqln-hud-root, #djqln-dock-root {
      /* 素宣 · 次世代（高定冷玉宣纸：底条/悬浮匣/八角栏全原生亮宣风，显式锁 only light + 阻断宿主继承阴影与强加粗） */
      color-scheme: light;
      color-scheme: only light;
      forced-color-adjust: none;
      text-shadow: none;
      font-weight: 400;
      font-style: normal;
      font-variant: normal;
      letter-spacing: normal;
      word-spacing: normal;
      text-transform: none;
      text-indent: 0;
      -webkit-text-stroke: 0 transparent;
      --f-paper: #f7f4ec; --f-paper2: #efeadf; --f-panel: rgba(249,246,239,.96);
      --f-spine: #10161b; --f-spine2: #0a0f13;
      --f-ink: #162026; --f-soft: #38464e; --f-mute: #5d6a70;
      --f-cel: #2a5b60; --f-cel-bg: rgba(42,91,96,.08);
      --f-gold: #ad8a4b; --f-gold-l: rgba(173,138,75,.40); --f-gold-hi: #cfa962;
      --f-red: #a9322c; --f-red-bg: rgba(169,50,44,.09);
      --f-line: rgba(26,35,40,.11); --f-hair: rgba(173,138,75,.30);
      --f-dock-bg: linear-gradient(180deg, rgba(250,248,242,.95) 0%, rgba(242,237,225,.98) 100%);
      --f-dock-ink: #1a2328; --f-dock-soft: #4c5960; --f-dock-mute: #79848a;
      --f-dock-realm: #8f6b2d; --f-dock-border: rgba(173,138,75,.42);
      --f-dock-btn-bg: rgba(255,254,250,.72); --f-dock-btn-hover: rgba(173,138,75,.16);
      --f-dock-btn-pri-bg: rgba(42,91,96,.10); --f-dock-btn-pri-ink: #225156;
      --f-dock-seal-bg: rgba(169,50,44,.10); --f-dock-seal-ink: #a9322c;
      --f-dock-rail: rgba(26,35,40,.16);
      --f-dock-shadow: 0 -4px 18px rgba(22,32,38,.10), inset 0 1px 0 rgba(255,255,255,.92);
      --f-orb-bg: linear-gradient(155deg, rgba(251,249,243,.95) 0%, rgba(241,235,221,.97) 100%);
      --f-orb-ink: #1a2328; --f-orb-sub: #7f6434; --f-orb-badge: rgba(173,138,75,.14);
      --f-fan-tag-bg: rgba(250,247,240,.92); --f-fan-tag-ink: #1a2328; --f-fan-tag-bd: rgba(173,138,75,.45);
      --f-fan-oct-bg: linear-gradient(145deg, rgba(196,158,86,.92), rgba(154,126,76,.62) 55%, rgba(42,91,96,.72));
      --f-stage-bg: radial-gradient(ellipse at 54% 48%, #182128 0%, #0e1419 56%, #090d10 100%);
      --f-npc-stage-bg: radial-gradient(ellipse at 28% 44%, rgba(255,253,247,.98) 0%, #f7f4ec 58%, #efeadf 100%);
      --f-npc-glow: radial-gradient(circle at 34% 48%, rgba(42,91,96,.08) 0%, rgba(173,138,75,.07) 44%, transparent 74%);
      --f-serif: "Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif;
      font-family: var(--f-serif); color: var(--f-ink);
      line-height: 1.5; -webkit-font-smoothing: antialiased;
    }
    #djqln-hud-root {
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; z-index: 9998; pointer-events: none; overflow: visible;
    }
    #djqln-hud-root[data-tone="warm"], #djqln-dock-root[data-tone="warm"] {
      /* 暖笺 · 经典原味古宣（全套温润仿古暖宣手卷质感） */
      color-scheme: light;
      color-scheme: only light;
      forced-color-adjust: none;
      --f-paper: #f3e7cc; --f-paper2: #eadab7; --f-panel: rgba(244,232,205,.96);
      --f-ink: #22190f; --f-soft: #443523; --f-mute: #6b5a42;
      --f-cel: #2b575b; --f-cel-bg: rgba(43,87,91,.10);
      --f-gold: #9d7738; --f-gold-l: rgba(157,119,56,.48); --f-gold-hi: #bd944d;
      --f-red: #9b2f2a; --f-red-bg: rgba(155,47,42,.11);
      --f-line: rgba(38,29,18,.12); --f-hair: rgba(157,119,56,.36);
      --f-dock-bg: linear-gradient(180deg, rgba(244,232,205,.96) 0%, rgba(232,216,180,.98) 100%);
      --f-dock-ink: #261d12; --f-dock-soft: #594730; --f-dock-mute: #806c50;
      --f-dock-realm: #875d22; --f-dock-border: rgba(157,119,56,.52);
      --f-dock-btn-bg: rgba(252,244,224,.76); --f-dock-btn-hover: rgba(157,119,56,.20);
      --f-dock-btn-pri-bg: rgba(155,47,42,.10); --f-dock-btn-pri-ink: #8c2824;
      --f-dock-seal-bg: rgba(155,47,42,.12); --f-dock-seal-ink: #9b2f2a;
      --f-dock-rail: rgba(38,29,18,.18);
      --f-dock-shadow: 0 -4px 18px rgba(42,30,14,.14), inset 0 1px 0 rgba(255,248,230,.85);
      --f-orb-bg: linear-gradient(155deg, rgba(246,234,207,.96) 0%, rgba(233,216,179,.98) 100%);
      --f-orb-ink: #261d12; --f-orb-sub: #7a5822; --f-orb-badge: rgba(157,119,56,.16);
      --f-fan-tag-bg: rgba(244,232,204,.94); --f-fan-tag-ink: #261d12; --f-fan-tag-bd: rgba(157,119,56,.52);
      --f-fan-oct-bg: linear-gradient(145deg, rgba(186,142,68,.95), rgba(140,104,48,.68) 55%, rgba(43,87,91,.68));
      --f-npc-stage-bg: radial-gradient(ellipse at 28% 44%, rgba(249,240,219,.98) 0%, #f3e7cc 58%, #eadab7 100%);
      --f-npc-glow: radial-gradient(circle at 34% 48%, rgba(157,119,56,.12) 0%, rgba(155,47,42,.06) 44%, transparent 74%);
    }
    #djqln-hud-root[data-theme="dark"], #djqln-dock-root[data-theme="dark"],
    #djqln-hud-root[data-tone="night"], #djqln-dock-root[data-tone="night"] {
      /* 玄墨 · 3A 黑金沉浸（100% 复刻概念图深玄墨琉璃金锋） */
      color-scheme: dark;
      forced-color-adjust: none;
      --f-paper: #0d1216; --f-paper2: #131a20; --f-panel: rgba(13,18,22,.96);
      --f-spine: #090d10; --f-spine2: #06090c;
      --f-ink: #ede6d8; --f-soft: #b6b0a3; --f-mute: #7c878e;
      --f-cel: #7bc2c4; --f-cel-bg: rgba(123,194,196,.12);
      --f-gold: #d6b676; --f-gold-l: rgba(214,182,118,.34); --f-gold-hi: #f0d79e;
      --f-red: #d45850; --f-red-bg: rgba(212,88,80,.15);
      --f-line: rgba(237,230,216,.10); --f-hair: rgba(214,182,118,.26);
      --f-dock-bg: linear-gradient(180deg, rgba(16,22,27,.95) 0%, rgba(9,13,17,.98) 100%);
      --f-dock-ink: #efe8da; --f-dock-soft: #a6b0b5; --f-dock-mute: #727e85;
      --f-dock-realm: #e2cfa4; --f-dock-border: rgba(214,182,118,.36);
      --f-dock-btn-bg: rgba(255,255,255,.045); --f-dock-btn-hover: rgba(214,182,118,.18);
      --f-dock-btn-pri-bg: rgba(214,182,118,.10); --f-dock-btn-pri-ink: #f0d79e;
      --f-dock-seal-bg: rgba(120,26,22,.38); --f-dock-seal-ink: #de6f67;
      --f-dock-rail: rgba(255,255,255,.16);
      --f-dock-shadow: 0 -6px 24px rgba(0,0,0,.52), inset 0 1px 0 rgba(214,182,118,.26);
      --f-orb-bg: linear-gradient(155deg, rgba(16,23,29,.95) 0%, rgba(9,13,17,.98) 100%);
      --f-orb-ink: #f3ecde; --f-orb-sub: #d6b676; --f-orb-badge: rgba(214,182,118,.12);
      --f-fan-tag-bg: rgba(12,18,23,.82); --f-fan-tag-ink: #efe7d8; --f-fan-tag-bd: rgba(214,182,118,.32);
      --f-fan-oct-bg: linear-gradient(145deg, rgba(242,218,162,.90), rgba(140,115,72,.52) 55%, rgba(123,194,196,.68));
      --f-npc-stage-bg: radial-gradient(ellipse at 28% 44%, #172028 0%, #0d1216 56%, #080b0f 100%);
      --f-npc-glow: radial-gradient(circle at 34% 48%, rgba(214,182,118,.12) 0%, rgba(123,194,196,.06) 44%, transparent 74%);
    }

    /* 3A 悬墨菱形玉印挂坠（彻底告别胶囊条与纸箱图标：无底板双层冷金菱形玉印 + 竖排流年 + 青玉悬丝，三套皮肤原生适配） */
    .djh-orb {
      appearance: none; -webkit-appearance: none; margin: 0;
      position: fixed; right: 18px; bottom: 112px; z-index: 2147483001; pointer-events: auto;
      display: flex; flex-direction: column; align-items: center; gap: 0;
      padding: 4px; border: none; border-radius: 0 !important;
      background: transparent; color: var(--f-orb-ink);
      cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none;
      transition: transform .2s ease;
    }
    .djh-orb:hover { transform: translateY(-2px); }
    .djh-orb.dragging { cursor: grabbing; opacity: .92; }
    .djh-orb-seal {
      position: relative; width: 52px; height: 52px; display: flex; align-items: center; justify-content: center;
      pointer-events: none;
    }
    .djh-orb-diamond {
      position: absolute; inset: 4px; transform: rotate(45deg);
      border: 1px solid var(--f-gold); background: var(--f-orb-bg);
      backdrop-filter: blur(10px);
      box-shadow: 0 8px 24px rgba(8,14,20,.26), inset 0 0 0 1px rgba(255,255,255,.10);
      transition: border-color .22s, box-shadow .22s, background .25s;
    }
    .djh-orb-diamond-in {
      position: absolute; inset: 9px; transform: rotate(45deg);
      border: 1px solid var(--f-gold-l); pointer-events: none; opacity: .78;
    }
    .djh-orb:hover .djh-orb-diamond {
      border-color: var(--f-gold-hi);
      box-shadow: 0 10px 28px rgba(8,14,20,.34), 0 0 18px var(--f-gold-l);
    }
    .djh-orb-glyph {
      position: relative; z-index: 2; font-size: 12.5px; font-weight: 600;
      letter-spacing: .12em; text-indent: .12em; line-height: 1.15;
      color: var(--f-orb-ink); pointer-events: none;
      writing-mode: vertical-rl; text-orientation: upright;
    }
    .djh-orb-dot {
      position: absolute; top: 7px; right: 7px; z-index: 3;
      width: 5px; height: 5px; border-radius: 50%;
      background: var(--f-red); box-shadow: 0 0 7px var(--f-red); pointer-events: none;
    }
    .djh-orb-cord {
      position: relative; width: 1px; height: 15px; margin-top: -1px; pointer-events: none;
      background: linear-gradient(180deg, var(--f-gold) 0%, var(--f-cel) 100%); opacity: .82;
    }
    .djh-orb-cord::after {
      content: ""; position: absolute; left: 50%; bottom: -2px; width: 5px; height: 5px; border-radius: 50%;
      transform: translateX(-50%); background: var(--f-cel); border: 1px solid var(--f-gold-l);
    }
    .djh-orb-tip {
      position: absolute; right: calc(100% + 10px); top: 12px; transform: translateX(6px);
      padding: 4px 11px; border-radius: 2px; white-space: nowrap; pointer-events: none;
      background: var(--f-fan-tag-bg); color: var(--f-fan-tag-ink);
      border: 1px solid var(--f-fan-tag-bd); backdrop-filter: blur(8px);
      font-size: 11px; letter-spacing: .1em; opacity: 0;
      box-shadow: 0 6px 18px rgba(8,14,20,.20); transition: opacity .18s ease, transform .18s ease;
    }
    .djh-orb:hover .djh-orb-tip { opacity: 1; transform: translateX(0); }
    #djqln-hud-root.is-compact .djh-orb-seal { width: 44px; height: 44px; }
    #djqln-hud-root.is-compact .djh-orb-glyph { font-size: 11px; }
    #djqln-hud-root.is-compact .djh-orb-cord { height: 11px; }
    #djqln-hud-root.is-compact .djh-orb-tip { display: none; }

    /* ── 流年匣全画幅一体式画布（彻底去掉旧侧边书脊，1:1 对标 3A 水墨飞白全幅布局）── */
    .djh-back {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(5,9,13,.76);
      backdrop-filter: blur(10px); z-index: 2147483002; display: none;
      align-items: center; justify-content: center; padding: 16px;
      pointer-events: auto; overflow: hidden;
    }
    .djh-back.open { display: flex; }
    .djh-folio {
      position: relative;
      width: 1120px; max-width: 100%;
      height: 700px; max-height: 100%;
      background: var(--f-paper); border: 1px solid var(--f-gold-l);
      border-radius: 3px !important; overflow: hidden;
      display: flex; flex-direction: column;
      isolation: isolate;
      color-scheme: inherit;
      forced-color-adjust: none;
      box-shadow: 0 36px 96px rgba(2,6,10,.68), inset 0 0 0 1px rgba(214,182,118,.12);
      flex-shrink: 0; color: var(--f-ink);
    }
    .djh-folio::before, .djh-folio::after {
      content: ""; position: absolute; width: 14px; height: 14px; pointer-events: none; z-index: 12;
      border-color: var(--f-gold); border-style: solid; opacity: .72;
    }
    .djh-folio::before { top: 6px; left: 6px; border-width: 1px 0 0 1px; }
    .djh-folio::after { bottom: 6px; right: 6px; border-width: 0 1px 1px 0; }

    /* 全幅水墨飞白双主题底图（玄墨黑金 / 素宣青墨 / 暖笺柔古；亮宣以 multiply 融纸防反色白底白字） */
    .djh-folio-bg {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 54% 50%;
      pointer-events: none; z-index: 0; transition: opacity .3s ease, filter .3s ease;
    }
    .djh-folio-bg.is-dark { opacity: 0; mix-blend-mode: normal; }
    .djh-folio-bg.is-xuan { opacity: .76; mix-blend-mode: multiply; }
    #djqln-hud-root[data-tone="warm"] .djh-folio-bg.is-xuan { filter: sepia(.14) saturate(.94) brightness(.99); opacity: .74; mix-blend-mode: multiply; }
    #djqln-hud-root[data-theme="dark"] .djh-folio-bg.is-dark { opacity: .96; }
    #djqln-hud-root[data-theme="dark"] .djh-folio-bg.is-xuan { opacity: 0; }
    .djh-folio-veil {
      position: absolute; inset: 0; pointer-events: none; z-index: 1;
      background: radial-gradient(ellipse at 52% 48%, rgba(248,245,238,.12) 0%, rgba(247,244,236,.44) 72%, rgba(244,239,229,.72) 100%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-folio-veil {
      background: radial-gradient(ellipse at 52% 48%, rgba(243,231,204,.14) 0%, rgba(240,226,196,.48) 72%, rgba(234,218,183,.78) 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio-veil {
      background: radial-gradient(ellipse at 54% 48%, rgba(10,14,18,.04) 0%, rgba(8,12,16,.38) 70%, rgba(6,9,13,.76) 100%);
    }

    /* ── 流年匣非「研武」五页（创招 / 立派 / 驭兽 / 舆图 / 坊市）专属降噪遮罩与暖金雅韵统一；研武星轨舞台保持 100% 原样 ── */
    .djh-folio:not([data-active-tab="train"]) .djh-folio-bg.is-xuan { opacity: .28; }
    #djqln-hud-root[data-tone="warm"] .djh-folio:not([data-active-tab="train"]) .djh-folio-bg.is-xuan { opacity: .26; }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-folio-bg.is-dark {
      opacity: .22; filter: brightness(.78) contrast(1.04);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-folio-veil {
      background: radial-gradient(ellipse at 52% 48%, rgba(247,244,236,.76) 0%, rgba(246,242,233,.84) 68%, rgba(241,235,222,.92) 100%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-folio:not([data-active-tab="train"]) .djh-folio-veil {
      background: radial-gradient(ellipse at 52% 48%, rgba(243,231,204,.78) 0%, rgba(239,224,192,.86) 68%, rgba(232,214,177,.94) 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-folio-veil {
      background: radial-gradient(ellipse at 54% 48%, rgba(12,16,21,.76) 0%, rgba(9,13,17,.85) 68%, rgba(6,9,13,.94) 100%);
    }
    /* 五页小节标题统一改为「菱形鎏金印 + 渐隐金线」，彻底消除冷青与暖金打架 */
    .djh-folio:not([data-active-tab="train"]) .djh-sec-h {
      color: #8b6729; letter-spacing: .22em; gap: 9px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-folio:not([data-active-tab="train"]) .djh-sec-h { color: #7e5920; }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-sec-h { color: #e2c484; }
    .djh-folio:not([data-active-tab="train"]) .djh-sec-h::before {
      content: ""; width: 5px; height: 5px; flex-shrink: 0; transform: rotate(45deg);
      background: var(--f-gold); box-shadow: 0 0 6px var(--f-gold-l);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-sec-h::after {
      background: linear-gradient(90deg, var(--f-hair) 0%, rgba(214,182,118,.04) 100%);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-pity-dot { border-color: var(--f-gold); }
    .djh-folio:not([data-active-tab="train"]) .djh-pity-dot.on {
      background: var(--f-gold); box-shadow: 0 0 6px var(--f-gold-l);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-input,
    .djh-folio:not([data-active-tab="train"]) .djh-select {
      border-bottom: 1px solid rgba(154,120,58,.24);
      padding: 7px 4px;
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-input,
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-select {
      border-bottom-color: rgba(214,182,118,.22);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-input:focus,
    .djh-folio:not([data-active-tab="train"]) .djh-select:focus {
      border-bottom-color: var(--f-gold);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-btn {
      border-color: rgba(154,120,58,.30); border-radius: 2px;
    }
    .djh-folio:not([data-active-tab="train"]) .djh-btn:hover:not(:disabled) {
      border-color: var(--f-gold); color: var(--f-gold); background: rgba(201,168,106,.08);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-btn.on {
      background: rgba(168,129,60,.15); border-color: var(--f-gold); color: #6c4c16; font-weight: 600;
    }
    .djh-folio:not([data-active-tab="train"]) .djh-btn.on:hover:not(:disabled) {
      background: rgba(168,129,60,.24); color: #53390e;
    }
    #djqln-hud-root[data-tone="warm"] .djh-folio:not([data-active-tab="train"]) .djh-btn.on {
      background: rgba(150,111,44,.16); color: #5b3e11;
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-btn.on {
      background: rgba(214,182,118,.16); border-color: var(--f-gold); color: #f5dfb0;
      box-shadow: inset 0 0 14px rgba(214,182,118,.12);
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-btn.on:hover:not(:disabled) {
      background: rgba(214,182,118,.26); color: #fff0cd;
    }
    .djh-folio:not([data-active-tab="train"]) .djh-note-bar > strong:first-child { color: #8c6626; }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-note-bar > strong:first-child { color: #e2c484; }
    .djh-folio:not([data-active-tab="train"]) .djh-note-bar.red > strong:first-child { color: var(--f-red); }
    .djh-folio-card {
      padding: 15px 17px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.15);
      background: rgba(251,248,241,.84); backdrop-filter: blur(10px);
    }
    #djqln-hud-root[data-tone="warm"] .djh-folio-card {
      background: rgba(246,236,214,.86); border-color: rgba(145,108,48,.18);
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio-card {
      background: rgba(15,20,25,.84); border-color: rgba(214,182,118,.13);
    }

    /* 极简单行顶栏（1:1 对标图 2 顶部） */
    .djh-f-top {
      position: relative; z-index: 6; flex-shrink: 0;
      display: flex; align-items: center; justify-content: space-between; gap: 14px;
      padding: 15px 28px 12px;
      background: rgba(247,244,236,.52); backdrop-filter: blur(4px);
      border-bottom: 1px solid var(--f-hair);
    }
    #djqln-hud-root[data-tone="warm"] .djh-f-top { background: rgba(243,231,204,.56); }
    #djqln-hud-root[data-theme="dark"] .djh-f-top { background: rgba(10,14,19,.46); }
    .djh-f-brand { display: flex; align-items: center; gap: 10px; flex: 1 1 auto; min-width: 0; overflow: hidden; }
    .djh-f-brand-title {
      font-size: 13.5px; letter-spacing: .24em; font-weight: 600; color: var(--f-ink);
      padding-bottom: 3px; border-bottom: 1.5px solid var(--f-gold); white-space: nowrap; flex-shrink: 0;
    }
    .djh-ver-pill {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;
      font-family: var(--f-serif); font-size: 10.5px; letter-spacing: .06em; line-height: 1.2;
      padding: 2px 8px; border-radius: 99px; white-space: nowrap; flex-shrink: 0;
      border: 1px solid var(--f-gold-l); color: var(--f-gold);
      background: rgba(201,168,106,.08); transition: all .16s ease;
    }
    .djh-ver-pill:hover {
      border-color: var(--f-gold); color: var(--f-ink); background: rgba(201,168,106,.18);
    }
    .djh-ver-pill.is-test {
      border-color: var(--f-cel); color: var(--f-cel); background: rgba(65,126,130,.10);
    }
    .djh-ver-pill.is-test:hover {
      background: rgba(65,126,130,.18); color: var(--f-ink);
    }
    #djqln-hud-root[data-theme="dark"] .djh-ver-pill {
      border-color: rgba(214,182,118,.34); color: #e2c484; background: rgba(214,182,118,.10);
    }
    #djqln-hud-root[data-theme="dark"] .djh-ver-pill:hover {
      border-color: #e2c484; color: #fff0cd; background: rgba(214,182,118,.20);
    }
    #djqln-hud-root[data-theme="dark"] .djh-ver-pill.is-test {
      border-color: rgba(126,201,203,.42); color: #8ad4d6; background: rgba(71,158,163,.16);
    }
    .djh-upd-ch-row {
      display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      padding: 8px 10px; border: 1px solid var(--f-line); border-radius: 2px;
      background: rgba(201,168,106,.05);
    }
    #djqln-hud-root[data-theme="dark"] .djh-upd-ch-row {
      background: rgba(214,182,118,.06);
    }
    .djh-upd-ch-lbl { font-size: 11.5px; color: var(--f-soft); letter-spacing: .08em; }
    .djh-upd-ch-seg { display: inline-flex; gap: 4px; }
    .djh-upd-ch-btn {
      appearance: none; cursor: pointer; font-family: var(--f-serif); font-size: 11px;
      letter-spacing: .08em; padding: 3px 10px; border-radius: 2px;
      border: 1px solid var(--f-line); background: transparent; color: var(--f-mute);
      transition: all .15s ease;
    }
    .djh-upd-ch-btn:hover:not(:disabled) { border-color: var(--f-gold); color: var(--f-ink); }
    .djh-upd-ch-btn.on {
      border-color: var(--f-gold); background: rgba(201,168,106,.16); color: var(--f-ink); font-weight: 600;
    }
    .djh-upd-ch-btn.on.is-test {
      border-color: var(--f-cel); background: rgba(65,126,130,.15); color: var(--f-cel);
    }
    #djqln-hud-root[data-theme="dark"] .djh-upd-ch-btn.on { color: #f5dfb0; }
    #djqln-hud-root[data-theme="dark"] .djh-upd-ch-btn.on.is-test { color: #8ad4d6; border-color: #7ec9cb; }
    .djh-upd-ch-btn:disabled { opacity: .45; cursor: not-allowed; }
    .djh-upd-prog {
      display: flex; flex-direction: column; gap: 10px;
      padding: 12px 13px; border: 1px solid var(--f-line); border-radius: 2px;
      background: rgba(201,168,106,.055);
    }
    #djqln-hud-root[data-theme="dark"] .djh-upd-prog { background: rgba(214,182,118,.06); }
    .djh-upd-prog-top {
      display: flex; align-items: baseline; justify-content: space-between; gap: 10px;
    }
    .djh-upd-prog-lbl { font-size: 12.5px; font-weight: 600; color: var(--f-ink); letter-spacing: .06em; }
    .djh-upd-prog-pct {
      font-family: var(--f-serif); font-size: 12px; font-weight: 600;
      color: var(--f-gold); letter-spacing: .06em; font-variant-numeric: tabular-nums;
    }
    .djh-upd-track {
      position: relative; width: 100%; height: 6px; border-radius: 99px; overflow: hidden;
      background: rgba(154,119,58,.18);
    }
    #djqln-hud-root[data-theme="dark"] .djh-upd-track { background: rgba(214,182,118,.18); }
    .djh-upd-fill {
      height: 100%; width: 0%; border-radius: 99px;
      background: linear-gradient(90deg, var(--f-gold), var(--f-cel));
      transition: width .24s ease;
    }
    .djh-upd-fill.indet {
      width: 38%;
      animation: djhUpdSlide 1.25s ease-in-out infinite;
    }
    @keyframes djhUpdSlide {
      0% { transform: translateX(-110%); }
      100% { transform: translateX(300%); }
    }
    .djh-upd-prog-detail {
      font-size: 11.5px; color: var(--f-soft); line-height: 1.55; letter-spacing: .04em;
      min-height: 18px;
    }
    .djh-upd-steps {
      display: flex; flex-direction: column; gap: 5px;
      padding-top: 6px; border-top: 1px dashed var(--f-hair);
    }
    .djh-upd-step {
      display: flex; align-items: center; gap: 8px;
      font-size: 11.5px; color: var(--f-mute); letter-spacing: .04em;
      transition: color .18s ease;
    }
    .djh-upd-step-dot {
      width: 15px; height: 15px; border-radius: 50%; flex-shrink: 0;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 9.5px; font-weight: 700;
      border: 1px solid var(--f-line); color: var(--f-mute); background: transparent;
    }
    .djh-upd-step.active { color: var(--f-ink); font-weight: 600; }
    .djh-upd-step.active .djh-upd-step-dot {
      border-color: var(--f-gold); color: var(--f-gold); background: rgba(201,168,106,.16);
    }
    .djh-upd-step.done { color: var(--f-cel); }
    .djh-upd-step.done .djh-upd-step-dot {
      border-color: var(--f-cel); color: #fff; background: var(--f-cel);
    }
    .djh-f-brand-sep { width: 1px; height: 13px; background: var(--f-hair); flex-shrink: 0; }
    .djh-f-brand-sub { font-size: 13px; letter-spacing: .18em; color: var(--f-soft); white-space: nowrap; flex-shrink: 0; }
    .djh-f-brand-date {
      font-size: 11px; letter-spacing: .1em; color: var(--f-mute); margin-left: 4px;
      white-space: nowrap; flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis;
    }
    .djh-sp-foot {
      display: flex; align-items: center; gap: 6px; flex-wrap: nowrap; flex-shrink: 0;
    }
    .djh-sp-act {
      appearance: none; cursor: pointer; border: 1px solid var(--f-hair); background: transparent;
      color: var(--f-soft); font-family: var(--f-serif); border-radius: 2px;
      font-size: 11.5px; letter-spacing: .14em; padding: 4px 10px; transition: all .16s; white-space: nowrap;
    }
    .djh-sp-act:hover { color: var(--f-ink); border-color: var(--f-gold); background: rgba(214,182,118,.10); }

    /* 全幅舞台体：左侧透明悬浮竖轨 + 右侧无边界主画布 */
    .djh-f-stage {
      position: relative; z-index: 4; flex: 1; min-height: 0;
      display: grid; grid-template-columns: 112px minmax(0, 1fr); overflow: hidden;
    }
    .djh-spine {
      min-width: 0; background: transparent; display: flex; flex-direction: column;
      justify-content: center; padding: 20px 0 36px 26px; position: relative;
    }
    .djh-nav { display: flex; flex-direction: column; gap: 14px; position: relative; }
    .djh-nav::before {
      content: ""; position: absolute; left: 2px; top: -28px; bottom: -28px; width: 1px;
      background: linear-gradient(180deg, transparent 0%, var(--f-hair) 18%, var(--f-hair) 82%, transparent 100%);
      pointer-events: none;
    }
    .djh-nav-btn {
      position: relative; cursor: pointer; border: none; background: transparent; text-align: left;
      padding: 8px 10px 8px 18px; color: var(--f-mute); font-family: var(--f-serif);
      font-size: 14.5px; letter-spacing: .24em; display: flex; align-items: center; gap: 6px;
      transition: all .2s ease;
    }
    .djh-nav-btn::before {
      content: ""; position: absolute; left: -1px; top: 50%; width: 6px; height: 6px;
      transform: translateY(-50%) rotate(45deg);
      background: var(--f-paper); border: 1px solid var(--f-gold-l); transition: all .2s ease;
    }
    .djh-nav-btn:hover { color: var(--f-ink); }
    .djh-nav-btn.active {
      color: var(--f-ink); font-weight: 600;
      background: linear-gradient(90deg, rgba(214,182,118,.16) 0%, rgba(214,182,118,.02) 78%, transparent 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-nav-btn.active { color: #f6e3b6; }
    .djh-nav-btn.active::before {
      width: 8px; height: 8px; left: -2px;
      background: var(--f-gold); border-color: var(--f-gold-hi);
      box-shadow: 0 0 10px var(--f-gold-l);
    }
    .djh-nav-btn.active::after {
      content: ""; width: 5px; height: 5px; border-radius: 50%; margin-left: 1px;
      background: var(--f-red); box-shadow: 0 0 8px var(--f-red);
    }

    /* 主画布区域（完全透明承接水墨底图） */
    .djh-main {
      min-width: 0; max-width: 100%; height: 100%; overflow-y: auto; overflow-x: hidden;
      padding: 18px 34px 26px 14px; background: transparent;
      display: flex; flex-direction: column;
    }
    .djh-page-head {
      display: flex; align-items: baseline; justify-content: space-between; gap: 14px;
      padding-bottom: 14px; border-bottom: 1px solid var(--f-line); margin-bottom: 22px;
      flex-wrap: wrap;
    }
    .djh-page-title { margin: 0; font-size: 22px; font-weight: 600; letter-spacing: .2em; }
    .djh-page-sub { font-size: 12.5px; color: var(--f-mute); letter-spacing: .08em; }

    .djh-sec-h {
      font-size: 12.5px; font-weight: 600; letter-spacing: .2em; color: var(--f-cel);
      margin: 22px 0 12px; display: flex; align-items: center; gap: 10px;
    }
    .djh-sec-h:first-of-type { margin-top: 4px; }
    .djh-sec-h::after { content: ""; flex: 1; height: 1px; background: var(--f-line); }

    /* Clean Hairline Stats & Strokes */
    .djh-stat-strip {
      display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 16px;
      padding: 14px 0; border-bottom: 1px solid var(--f-line); margin-bottom: 18px;
    }
    .djh-stat-cell { border-left: 1px solid var(--f-line); padding-left: 14px; }
    .djh-stat-cell:first-child { border-left: none; padding-left: 0; }
    .djh-stat-k { font-size: 11px; letter-spacing: .16em; color: var(--f-mute); margin-bottom: 5px; }
    .djh-stat-v { font-size: 15px; font-weight: 600; letter-spacing: .06em; color: var(--f-ink); }
    .djh-stat-v.red { color: var(--f-red); }
    .djh-stat-v.cel { color: var(--f-cel); }

    /* 3A Flowing Ink Vital Bars (Red Ink HP / Gold-Cyan Qi) & Breakthrough Triad Slips */
    .djh-vitals { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-bottom: 18px; }
    .djh-v-lbl { display: flex; justify-content: space-between; align-items: baseline; font-size: 12px; color: var(--f-soft); margin-bottom: 5px; letter-spacing: .14em; }
    .djh-v-lbl span:last-child { font-variant-numeric: tabular-nums; color: var(--f-ink); font-weight: 600; font-size: 11.5px; }
    .djh-v-track { position: relative; height: 8px; background: transparent; overflow: visible; display: flex; align-items: center; }
    .djh-v-track::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: var(--f-line); transform: translateY(-50%); }
    .djh-v-fill { position: relative; height: 3px; border-radius: 99px; transition: width .35s ease; }
    .djh-v-fill::after { content: ""; position: absolute; right: -2px; top: 50%; width: 6px; height: 6px; border-radius: 50%; transform: translateY(-50%); }
    .djh-v-fill.hp { background: linear-gradient(90deg, rgba(142,36,31,.42) 0%, #c8423a 68%, #ff7a6b 100%); box-shadow: 0 0 10px rgba(212,72,62,.52); }
    .djh-v-fill.hp::after { background: #ffb0a4; box-shadow: 0 0 8px #ff6d5e; }
    .djh-v-fill.qi { background: linear-gradient(90deg, rgba(214,182,118,.88) 0%, #7ec9cb 62%, #479ea3 100%); box-shadow: 0 0 10px rgba(123,194,196,.48); }
    .djh-v-fill.qi::after { background: #d6f5f6; box-shadow: 0 0 8px #7bc2c4; }
    .djh-v-fill.gold { background: linear-gradient(90deg, rgba(184,148,79,.45) 0%, #d6b676 75%, #f5dfb0 100%); box-shadow: 0 0 8px rgba(214,182,118,.45); }
    .djh-v-fill.gold::after { background: #f8e8c2; box-shadow: 0 0 8px #d6b676; }

    /* Breakthrough 3-Lock Slips (Aligned with v1.1.6 3-task substage progression) */
    .djh-bt-triad { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 10px 0 16px; }
    .djh-bt-slip {
      position: relative; padding: 13px 14px 12px; border: 1px solid var(--f-line);
      background: linear-gradient(180deg, rgba(214,182,118,.04) 0%, transparent 100%);
      display: flex; flex-direction: column; gap: 7px; transition: border-color .2s;
    }
    .djh-bt-slip.done { border-color: var(--f-gold-l); background: linear-gradient(180deg, rgba(214,182,118,.11) 0%, rgba(214,182,118,.02) 100%); }
    .djh-bt-slip-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    .djh-bt-type { font-size: 13px; font-weight: 600; letter-spacing: .2em; color: var(--f-ink); }
    .djh-bt-seal {
      font-size: 10.5px; letter-spacing: .16em; text-indent: .16em; padding: 1px 6px;
      border: 1px solid var(--f-line); color: var(--f-mute); border-radius: 2px;
    }
    .djh-bt-slip.done .djh-bt-seal { border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg); font-weight: 600; }
    .djh-bt-desc { font-size: 12px; color: var(--f-soft); line-height: 1.7; }
    #djqln-hud-root.is-compact .djh-bt-triad, #djqln-hud-root.is-narrow .djh-bt-triad { grid-template-columns: 1fr; }

    /* ── 流年匣 · 研武全画幅星轨舞台（透明铺在真实水墨飞白底图上，三套皮肤全适配）── */
    .djh-star-stage {
      position: relative; flex: 1; min-height: 520px; display: flex; flex-direction: column;
      justify-content: space-between; background: transparent; border: none; padding: 2px 0 4px;
    }
    .djh-folio-flow {
      position: relative; display: flex; flex-direction: column; gap: 14px;
      background: transparent; border: none; padding: 2px 0 10px;
    }
    .djh-star-bar {
      position: relative; z-index: 4; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 8px 14px; padding-bottom: 10px;
    }
    .djh-art-tabs { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
    .djh-art-pill {
      appearance: none; cursor: pointer; padding: 3px 2px 5px; border: none; border-bottom: 1.5px solid transparent;
      background: transparent; color: var(--f-mute); font-family: var(--f-serif);
      font-size: 13px; letter-spacing: .12em; transition: all .18s;
    }
    .djh-art-pill:hover { color: var(--f-ink); }
    .djh-art-pill.on {
      color: var(--f-ink); border-bottom-color: var(--f-gold); font-weight: 600;
    }
    #djqln-hud-root[data-theme="dark"] .djh-art-pill.on { color: #f6e1b2; }
    .djh-wuji-meter { display: inline-flex; align-items: center; gap: 14px; font-size: 12px; color: var(--f-soft); letter-spacing: .1em; }
    .djh-wuji-num { color: var(--f-gold); font-weight: 700; font-size: 15px; }
    #djqln-hud-root[data-theme="dark"] .djh-wuji-num { color: #f4d898; }
    .djh-pity-dots { display: inline-flex; align-items: center; gap: 4px; }
    .djh-pity-dot { width: 6px; height: 6px; border-radius: 50%; border: 1px solid var(--f-cel); background: transparent; opacity: .55; }
    .djh-pity-dot.on { background: var(--f-cel); opacity: 1; box-shadow: 0 0 6px var(--f-cel); }

    .djh-star-canvas {
      position: relative; flex: 1; min-height: 410px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .djh-star-meta {
      position: absolute; top: 14px; left: 8px; z-index: 4;
      border-left: 1.5px solid var(--f-gold-l); padding-left: 12px;
      font-size: 12px; line-height: 1.9; color: var(--f-soft); letter-spacing: .1em; pointer-events: none;
    }
    .djh-star-meta b { color: var(--f-ink); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-star-meta b { color: #f4e6c8; }
    .djh-star-svg { width: 100%; height: 340px; display: block; overflow: visible; margin: auto 0; }
    .djh-star-bottom {
      position: relative; z-index: 5; display: flex; align-items: flex-end; justify-content: space-between;
      gap: 16px; flex-wrap: wrap; margin-top: auto;
    }
    .djh-star-foot-note {
      display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--f-soft); letter-spacing: .08em;
    }
    .djh-star-card {
      width: min(350px, 100%); padding: 15px 18px 14px; border-radius: 2px;
      border: 1px solid var(--f-hair);
      background: rgba(248,245,238,.78); backdrop-filter: blur(10px);
      box-shadow: 0 12px 32px rgba(16,24,30,.12);
      display: flex; flex-direction: column; gap: 10px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-star-card { background: rgba(242,229,200,.82); }
    #djqln-hud-root[data-theme="dark"] .djh-star-card {
      background: rgba(12,17,22,.78); border-color: rgba(214,182,118,.26);
      box-shadow: 0 14px 36px rgba(0,0,0,.52);
    }
    .djh-star-card h4 { margin: 0; font-size: 15.5px; font-weight: 600; letter-spacing: .18em; color: var(--f-ink); }
    .djh-star-card p { margin: 0; font-size: 12px; line-height: 1.72; color: var(--f-soft); }
    .djh-star-card-acts { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    .djh-seal-action {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 10px;
      padding: 6px 14px 6px 8px; border: 1px solid rgba(186,62,56,.68);
      background: var(--f-red-bg); color: var(--f-ink); font-family: var(--f-serif);
      border-radius: 2px; transition: all .2s;
    }
    #djqln-hud-root[data-theme="dark"] .djh-seal-action {
      background: linear-gradient(135deg, rgba(169,50,44,.26) 0%, rgba(24,12,12,.86) 100%);
      color: #f6e9d5;
    }
    .djh-seal-action:hover:not(:disabled) { border-color: var(--f-red); box-shadow: 0 0 18px rgba(212,88,80,.32); transform: translateY(-1px); }
    .djh-seal-action:disabled { opacity: .44; cursor: not-allowed; border-color: var(--f-line); background: transparent; }
    .djh-seal-chop {
      display: inline-grid; grid-template-columns: 1fr 1fr; place-items: center;
      width: 32px; height: 32px; border: 1.3px solid var(--f-red); border-radius: 2px;
      color: var(--f-red); font-size: 10.5px; line-height: 1.02; font-weight: 700;
      box-shadow: inset 0 0 0 1px rgba(186,62,56,.22);
    }
    .djh-seal-action-txt { display: flex; flex-direction: column; text-align: left; gap: 1px; }
    .djh-seal-action-txt strong { font-size: 13px; letter-spacing: .16em; }
    .djh-seal-action-txt span { font-size: 10.5px; letter-spacing: .08em; color: var(--f-gold); }
    .djh-craft-panel {
      position: relative; z-index: 6; margin-top: 4px; padding: 4px 2px;
      border: none; border-radius: 0; background: transparent; backdrop-filter: none;
    }
    #djqln-hud-root[data-tone="warm"] .djh-craft-panel,
    #djqln-hud-root[data-theme="dark"] .djh-craft-panel { background: transparent; }
    #djqln-hud-root.is-compact .djh-star-meta { position: static; margin-bottom: 6px; }
    #djqln-hud-root.is-compact .djh-star-svg { height: 220px; }
    #djqln-hud-root.is-compact .djh-star-card { width: 100%; }

    .djh-row {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 11px 0; border-bottom: 1px solid var(--f-line); font-size: 13px;
    }
    .djh-row:last-child { border-bottom: none; }
    .djh-sched-main { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .djh-sched-sub { font-size: 11.5px; color: var(--f-mute); letter-spacing: .06em; }
    .djh-sched-tip { font-size: 11.5px; color: var(--f-mute); line-height: 1.7; margin: -4px 0 6px; }
    .djh-chop {
      display: inline-block; font-size: 11px; padding: 1px 7px;
      border: 1px solid var(--f-red); color: var(--f-red); border-radius: 2px;
      letter-spacing: .12em; font-weight: 600;
    }
    .djh-chop.cel { border-color: var(--f-cel); color: var(--f-cel); }
    .djh-chop.mute { border-color: var(--f-line); color: var(--f-mute); font-weight: 400; }

    .djh-btn {
      cursor: pointer; padding: 5px 12px; border: 1px solid var(--f-gold-l);
      background: transparent; color: var(--f-ink); font-family: var(--f-serif);
      font-size: 12px; letter-spacing: .1em; transition: all .18s;
    }
    .djh-btn:hover { border-color: var(--f-cel); color: var(--f-cel); }
    .djh-btn.on { background: var(--f-cel); border-color: var(--f-cel); color: #f6f3eb; }
    .djh-btn.red { background: var(--f-red); border-color: var(--f-red); color: #faf5ea; }
    .djh-btn.red:hover { filter: brightness(1.08); }
    .djh-btn:disabled { opacity: .4; cursor: not-allowed; }

    /* 题签式批注：无底色、无色块；行首一枚小印签 + 正文，行间以细线相隔 */
    .djh-note-bar {
      padding: 11px 0; border: none; border-bottom: 1px solid var(--f-line); background: none;
      font-size: 12.5px; line-height: 1.9; color: var(--f-soft); margin: 0;
    }
    .djh-note-bar > strong:first-child {
      display: inline-block; margin-right: 10px; padding: 0 7px; line-height: 1.55;
      font-size: 11px; font-weight: 600; letter-spacing: .2em; text-indent: .2em;
      color: var(--f-cel); border: 1px solid currentColor; border-radius: 2px; vertical-align: 1px;
    }
    .djh-note-bar.red > strong:first-child { color: var(--f-red); }
    .djh-bio-bar .djh-bio-text { white-space: pre-line; }
    .djh-bio-bar.is-open .djh-bio-text { animation: djhBioReveal .22s ease; }
    .djh-bio-toggle {
      display: inline-block; margin-left: 8px; padding: 1px 8px; line-height: 1.5;
      font-family: var(--f-serif); font-size: 11px; letter-spacing: .16em; text-indent: .16em;
      color: var(--f-cel); background: transparent; border: 1px solid var(--f-line); border-radius: 2px;
      cursor: pointer; vertical-align: 1px; transition: border-color .16s, background .16s, color .16s;
    }
    .djh-bio-toggle:hover { border-color: var(--f-cel); background: rgba(74, 108, 106, .08); }
    @keyframes djhBioReveal {
      from { opacity: .45; }
      to { opacity: 1; }
    }

    /* Almanac (现代十二月切签条 + 3列倒计时微笺，默认直达当月免长滚动) */
    .djh-cal-up-grid {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px;
    }
    .djh-cal-up-card {
      position: relative; padding: 10px 12px; border-radius: 3px;
      border: 1px solid var(--f-hair); border-left: 2.5px solid var(--f-gold);
      background: var(--f-panel); display: flex; flex-direction: column; gap: 3px;
      cursor: pointer; transition: border-color .16s, transform .16s; text-align: left; font-family: inherit;
    }
    .djh-cal-up-card:hover { border-color: var(--f-gold); transform: translateY(-1px); }
    .djh-cal-up-card.today { border-left-color: var(--f-red); background: var(--f-red-bg); }
    .djh-cal-up-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11px; color: var(--f-mute); }
    .djh-cal-up-days { font-weight: 600; color: var(--f-cel); letter-spacing: .06em; }
    .djh-cal-up-card.today .djh-cal-up-days { color: var(--f-red); }
    .djh-cal-up-name { font-size: 13.5px; font-weight: 600; color: var(--f-ink); letter-spacing: .08em; }
    .djh-cal-up-sub { font-size: 11px; color: var(--f-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .djh-cal-toolbar {
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .djh-filter-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 0; }
    .djh-cal-nav-acts { display: inline-flex; align-items: center; gap: 5px; }
    .djh-month-rail {
      display: grid; grid-template-columns: repeat(13, minmax(0, 1fr)); gap: 4px;
      padding: 6px; border: 1px solid var(--f-line); border-radius: 3px;
      background: var(--f-paper2); margin-bottom: 14px;
    }
    .djh-m-pill {
      position: relative; appearance: none; cursor: pointer; padding: 6px 2px; border-radius: 2px;
      border: 1px solid transparent; background: transparent; color: var(--f-soft);
      font-family: var(--f-serif); font-size: 12px; letter-spacing: .04em;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;
      transition: all .15s;
    }
    .djh-m-pill:hover { color: var(--f-ink); background: rgba(173,138,75,.10); }
    .djh-m-pill.on {
      border-color: var(--f-gold); background: var(--f-panel); color: var(--f-ink); font-weight: 600;
      box-shadow: 0 2px 8px rgba(16,24,30,.08);
    }
    .djh-m-pill.cur::after {
      content: ""; position: absolute; top: 3px; right: 3px; width: 5px; height: 5px; border-radius: 50%;
      background: var(--f-red); box-shadow: 0 0 5px var(--f-red);
    }
    .djh-m-cnt { font-size: 9.5px; color: var(--f-mute); line-height: 1; font-variant-numeric: tabular-nums; }
    .djh-m-pill.on .djh-m-cnt { color: var(--f-cel); }
    .djh-m-pill.empty { opacity: .45; }
    #djqln-hud-root.is-compact .djh-cal-up-grid { grid-template-columns: minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-month-rail { grid-template-columns: repeat(7, minmax(0, 1fr)); }
    @media (max-width: 640px) {
      .djh-cal-up-grid { grid-template-columns: minmax(0, 1fr); }
      .djh-month-rail { grid-template-columns: repeat(7, minmax(0, 1fr)); }
    }
    .djh-month-block { margin-bottom: 16px; }
    .djh-month-head {
      display: flex; align-items: baseline; justify-content: space-between;
      padding: 6px 0; border-bottom: 1px solid var(--f-gold-l); margin-bottom: 6px;
    }
    .djh-month-head b { font-size: 14.5px; letter-spacing: .18em; color: var(--f-ink); }
    .djh-month-head.now b { color: var(--f-red); }
    .djh-cal-item {
      display: grid; grid-template-columns: 118px 1fr auto; gap: 12px;
      padding: 9px 0; border-bottom: 1px solid var(--f-line); font-size: 12.5px; align-items: baseline;
    }
    .djh-cal-date { color: var(--f-cel); font-size: 12px; letter-spacing: .04em; }
    .djh-cal-desc { color: var(--f-soft); font-size: 12px; margin-top: 3px; line-height: 1.6; }

    /* NPC two-column expandable ledger */
    .djh-npc-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 14px 20px; }
    .djh-npc-item {
      padding: 13px 14px; border: 1px solid var(--f-line); border-radius: 6px;
      background: rgba(255,255,255,.18); transition: border-color .18s, background .18s;
    }
    #djqln-hud-root[data-theme="dark"] .djh-npc-item { background: rgba(255,255,255,.025); }
    .djh-npc-item.open { grid-column: 1 / -1; border-color: var(--f-gold-l); background: var(--f-paper2); }
    .djh-npc-head { cursor: pointer; user-select: none; }
    .djh-npc-toggle { font-size: 11px; color: var(--f-cel); letter-spacing: .1em; margin-left: 8px; }
    .djh-npc-acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .djh-npc-act { font: inherit; font-size: 11px; letter-spacing: .06em; padding: 3px 9px; min-height: 28px; cursor: pointer; color: var(--f-soft); background: transparent; border: 1px solid var(--f-gold-l); border-radius: 3px; }
    .djh-npc-act:hover:not(:disabled) { color: var(--f-ink); border-color: var(--f-cel); }
    .djh-npc-act:disabled { opacity: .35; cursor: default; }
    .djh-npc-act.danger { margin-left: auto; color: var(--f-red); }
    .djh-npc-act.danger.armed { background: var(--f-red); color: #fff; border-color: var(--f-red); }
    .djh-npc-detail {
      margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--f-line);
      display: flex; flex-direction: column; gap: 10px; font-size: 12.5px;
    }
    .djh-npc-meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px 16px; }
    .djh-npc-kv { display: flex; flex-direction: column; gap: 2px; padding: 7px 10px; border-left: 2px solid var(--f-gold-l); background: var(--f-paper); }
    .djh-npc-kv span { font-size: 10.5px; color: var(--f-mute); letter-spacing: .14em; }
    .djh-npc-kv b { font-size: 12.5px; font-weight: 600; color: var(--f-ink); line-height: 1.5; }
    .djh-thought-box { padding: 10px 0 0; border-top: 1px solid var(--f-line); }
    .djh-th-lbl { display: inline-flex; align-items: center; gap: 10px; }
    .djh-th-seal {
      font-style: normal; font-size: 10.5px; font-weight: 600; letter-spacing: .2em; text-indent: .2em;
      padding: 0 6px; line-height: 1.5; border: 1px solid var(--f-mute); border-radius: 2px; color: var(--f-mute);
      transition: color .18s, border-color .18s;
    }
    .djh-thought-btn:hover .djh-th-seal, .djh-thought-btn.open .djh-th-seal { color: var(--f-red); border-color: var(--f-red); }
    .djh-th-act { display: inline-flex; align-items: center; gap: 7px; letter-spacing: .2em; }
    .djh-th-act::after {
      content: ""; width: 5px; height: 5px; margin-top: -3px;
      border-right: 1.3px solid currentColor; border-bottom: 1.3px solid currentColor; transform: rotate(45deg);
      transition: transform .2s, margin .2s;
    }
    .djh-thought-btn.open .djh-th-act::after { transform: rotate(225deg); margin-top: 3px; }
    .djh-thought-btn {
      appearance: none; cursor: pointer; width: 100%; text-align: left; border: none;
      background: transparent; color: var(--f-mute); font-family: var(--f-serif);
      font-size: 12px; letter-spacing: .14em; display: flex; align-items: center; justify-content: space-between; padding: 2px 0;
      transition: color .18s;
    }
    .djh-thought-btn:hover { color: var(--f-cel); }
    .djh-thought-txt {
      margin-top: 6px; padding: 6px 2px 2px; letter-spacing: .04em;
      font-family: "LXGW WenKai Screen","LXGW WenKai","STKaiti","KaiTi",serif;
      font-size: 13px; line-height: 1.75; color: var(--f-ink);
    }

    /* Mobile-friendly Reading Settings Modal (Shadow DOM, pixel-locked via visualViewport) */
    .djh-rd-back {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(10,16,22,.56);
      backdrop-filter: blur(5px); z-index: 2147483005; display: none;
      align-items: center; justify-content: center; padding: 14px; pointer-events: auto; overflow: hidden;
    }
    .djh-rd-back.open { display: flex; }
    .djh-rd-sheet {
      width: 448px; max-width: 100%; max-height: 88%; overflow-y: auto; -webkit-overflow-scrolling: touch;
      background: var(--f-paper); border: 1px solid var(--f-gold-l);
      border-radius: 10px !important; padding: 18px 20px 20px;
      box-shadow: 0 24px 64px rgba(6,12,18,.52); color: var(--f-ink); flex-shrink: 0;
    }
    .djh-rd-head {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 12px;
    }
    .djh-rd-head h3 { margin: 0; font-size: 15.5px; letter-spacing: .2em; font-weight: 600; }
    .djh-rd-tabs {
      display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px;
      padding: 3px; border-radius: 7px; background: var(--f-paper2);
      border: 1px solid var(--f-line); margin-bottom: 14px;
    }
    .djh-rd-tab {
      appearance: none; cursor: pointer; padding: 7px 10px; border-radius: 5px; border: none;
      background: transparent; color: var(--f-soft); font-family: var(--f-serif);
      font-size: 12.5px; letter-spacing: .16em; font-weight: 500; transition: all .16s;
    }
    .djh-rd-tab.on {
      background: var(--f-paper); color: var(--f-ink); font-weight: 600;
      box-shadow: 0 2px 8px rgba(12,20,26,.12); border: 1px solid var(--f-gold-l);
    }
    .djh-rd-preview {
      padding: 11px 14px; border-radius: 6px; border: 1px solid var(--f-gold-l);
      margin-bottom: 14px; text-indent: 2em; transition: all .18s;
    }
    .djh-rd-sec { margin-bottom: 14px; }
    .djh-rd-sec:last-child { margin-bottom: 0; }
    .djh-rd-lbl {
      font-size: 11px; color: var(--f-mute); letter-spacing: .18em; margin-bottom: 7px;
      display: flex; justify-content: space-between; align-items: center;
    }
    .djh-rd-tones { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    .djh-rd-tone {
      appearance: none; cursor: pointer; padding: 9px 10px; border-radius: 6px;
      border: 1px solid var(--f-line); background: var(--f-paper2); color: var(--f-ink);
      display: flex; align-items: center; justify-content: center; gap: 7px;
      font-family: var(--f-serif); font-size: 12.5px; letter-spacing: .1em; transition: all .16s;
    }
    .djh-rd-tone .sw {
      width: 14px; height: 14px; border-radius: 50%; flex-shrink: 0;
      border: 1px solid rgba(150,120,70,.55); box-shadow: inset 0 1px 2px rgba(0,0,0,.12);
    }
    .djh-rd-tone.on { border-color: var(--f-cel); background: var(--f-cel-bg); color: var(--f-cel); font-weight: 600; }
    .djh-rd-night-box {
      margin-top: 9px; padding: 10px 11px; border-radius: 7px;
      border: 1px solid var(--f-line); background: var(--f-paper2);
    }
    .djh-rd-night-top {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      margin-bottom: 8px; font-size: 11px; color: var(--f-mute); letter-spacing: .12em;
    }
    .djh-rd-night-acts { display: inline-flex; align-items: center; gap: 6px; }
    .djh-rd-mini-btn {
      appearance: none; cursor: pointer; padding: 2px 7px; border-radius: 4px;
      border: 1px solid var(--f-line); background: transparent; color: var(--f-soft);
      font-family: var(--f-serif); font-size: 10.5px; letter-spacing: .06em; transition: all .14s;
    }
    .djh-rd-mini-btn:hover { border-color: var(--f-cel); color: var(--f-cel); }
    .djh-rd-sliders {
      margin-top: 9px; padding-top: 8px; border-top: 1px dashed var(--f-line);
      display: grid; grid-template-columns: 1fr; gap: 7px;
    }
    .djh-rd-slrow {
      display: grid; grid-template-columns: 58px 1fr 38px; align-items: center; gap: 8px;
      font-size: 11.5px; color: var(--f-soft); letter-spacing: .06em;
    }
    .djh-rd-slrow input[type="range"] {
      width: 100%; margin: 0; accent-color: var(--f-cel); cursor: pointer; height: 4px;
    }
    .djh-rd-slrow .val {
      text-align: right; font-size: 11px; color: var(--f-gold);
      font-variant-numeric: tabular-nums; font-family: ui-monospace, Consolas, monospace;
    }
    .djh-rd-fonts-top { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-bottom: 7px; }
    .djh-rd-fonts-bot { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
    .djh-rd-fbtn {
      appearance: none; cursor: pointer; padding: 8px 10px; border-radius: 6px; text-align: left;
      border: 1px solid var(--f-line); background: var(--f-paper2); color: var(--f-ink);
      display: flex; flex-direction: column; gap: 2px; transition: all .15s;
    }
    .djh-rd-fbtn.compact { text-align: center; align-items: center; padding: 8px 6px; }
    .djh-rd-fbtn b { font-size: 13.5px; font-weight: 600; line-height: 1.25; }
    .djh-rd-fbtn span { font-size: 10px; color: var(--f-mute); font-family: var(--f-serif); }
    .djh-rd-fbtn.on { border-color: var(--f-cel); background: var(--f-cel); color: #faf6ec; }
    .djh-rd-fbtn.on span { color: rgba(250,246,236,.82); }
    .djh-rd-split { display: grid; grid-template-columns: 1fr 1.25fr; gap: 10px; }
    .djh-rd-stepper {
      display: grid; grid-template-columns: 36px 1fr 36px; align-items: center;
      border: 1px solid var(--f-line); border-radius: 6px; background: var(--f-paper2); overflow: hidden; height: 36px;
    }
    .djh-rd-stepper button {
      appearance: none; cursor: pointer; border: none; background: transparent; color: var(--f-ink);
      font-size: 15px; font-weight: 600; height: 100%; transition: background .14s;
    }
    .djh-rd-stepper button:hover { background: var(--f-cel-bg); color: var(--f-cel); }
    .djh-rd-stepper span { text-align: center; font-size: 12.5px; font-weight: 600; color: var(--f-cel); letter-spacing: .04em; }
    .djh-rd-seg {
      display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 3px;
      padding: 3px; border-radius: 6px; border: 1px solid var(--f-line); background: var(--f-paper2); height: 36px;
    }
    .djh-rd-seg button {
      appearance: none; cursor: pointer; border: none; border-radius: 4px; background: transparent;
      color: var(--f-soft); font-family: var(--f-serif); font-size: 12px; letter-spacing: .06em;
      padding: 0 6px; transition: all .15s; white-space: nowrap;
    }
    .djh-rd-seg button.on { background: var(--f-cel); color: #faf6ec; font-weight: 600; }
    .djh-rd-list {
      border: 1px solid var(--f-line); border-radius: 8px; background: var(--f-paper2); overflow: hidden;
    }
    .djh-rd-item {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 11px 13px; border-bottom: 1px solid var(--f-line);
    }
    .djh-rd-item:last-child { border-bottom: none; }
    .djh-rd-item-meta { min-width: 0; flex: 1; }
    .djh-rd-item-title { font-size: 13px; font-weight: 600; color: var(--f-ink); letter-spacing: .06em; line-height: 1.3; }
    .djh-rd-item-sub { font-size: 11px; color: var(--f-mute); margin-top: 2px; line-height: 1.45; }
    .djh-rd-switch {
      appearance: none; cursor: pointer; position: relative; flex-shrink: 0;
      width: 42px; height: 24px; border-radius: 999px; border: 1px solid var(--f-line);
      background: rgba(120,130,136,.28); padding: 0; transition: all .18s ease;
    }
    .djh-rd-switch::after {
      content: ""; position: absolute; top: 2px; left: 2px; width: 18px; height: 18px;
      border-radius: 50%; background: #fffdf8; box-shadow: 0 1px 4px rgba(0,0,0,.24);
      transition: transform .18s ease;
    }
    .djh-rd-switch.on { background: var(--f-cel); border-color: var(--f-cel); }
    .djh-rd-switch.on::after { transform: translateX(18px); }
    .djh-rd-switch.red.on { background: var(--f-red); border-color: var(--f-red); }
    .djh-rd-confirm {
      appearance: none; cursor: pointer; flex-shrink: 0;
      padding: 4px 10px; border-radius: 999px; border: 1px solid var(--f-red);
      background: var(--f-red); color: #fffdf8; font-family: var(--f-serif);
      font-size: 11.5px; letter-spacing: .06em; white-space: nowrap;
    }
    .djh-rd-tools {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 12px;
    }
    .djh-rd-tool {
      appearance: none; cursor: pointer; padding: 9px 10px; border-radius: 6px;
      border: 1px solid var(--f-line); background: var(--f-paper2); color: var(--f-ink);
      font-family: var(--f-serif); font-size: 12px; letter-spacing: .08em; transition: all .15s;
    }
    .djh-rd-tool:hover { border-color: var(--f-gold); color: var(--f-cel); }
    .djh-rd-tool.red { border-color: var(--f-red); background: var(--f-red); color: #fffdf8; }
    .djh-rd-note { font-size: 11px; color: var(--f-mute); margin-top: 8px; line-height: 1.5; text-align: center; }
    .djh-rd-ava-card {
      margin-bottom: 12px; padding: 11px 12px; border-radius: 7px;
      border: 1px solid var(--f-line); background: var(--f-paper2);
      display: flex; flex-direction: column; gap: 9px;
    }
    .djh-rd-ava-row { display: flex; align-items: center; gap: 11px; }
    .djh-rd-ava-thumb {
      width: 46px; height: 46px; flex-shrink: 0; border-radius: 6px; padding: 2px;
      border: 1px solid var(--f-gold-l); background: var(--f-paper);
      display: grid; place-items: center; overflow: hidden; box-sizing: border-box;
    }
    .djh-rd-ava-thumb img { width: 100%; height: 100%; object-fit: cover; border-radius: 4px; display: block; }
    .djh-rd-ava-thumb b { font-family: "ZCOOL XiaoWei", var(--f-serif); font-size: 20px; color: var(--f-cel); }
    .djh-rd-ava-info { flex: 1; min-width: 0; }
    .djh-rd-ava-info strong { display: block; font-size: 13px; color: var(--f-ink); letter-spacing: .06em; }
    .djh-rd-ava-info span { display: block; font-size: 11px; color: var(--f-mute); margin-top: 2px; line-height: 1.4; }
    .djh-rd-ava-chips { display: flex; flex-wrap: wrap; gap: 6px; padding-top: 8px; border-top: 1px dashed var(--f-line); }
    .djh-rd-ava-chip {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
      padding: 3px 8px 3px 4px; border-radius: 999px; border: 1px solid var(--f-line);
      background: var(--f-paper); color: var(--f-ink); font-family: var(--f-serif); font-size: 11.5px;
      transition: border-color .15s, color .15s;
    }
    .djh-rd-ava-chip:hover { border-color: var(--f-gold); color: var(--f-cel); }
    .djh-rd-ava-chip img { width: 20px; height: 20px; border-radius: 50%; object-fit: cover; display: block; }
    .djh-rd-ava-chip.add { padding: 3px 9px; border-style: dashed; color: var(--f-soft); }
    /* ── 自定义头像弹窗（素宣 / 暖笺 / 玄墨 全适配，层级高于阅读设置与丹青窗）── */
    .djh-ava-back {
      position: fixed; inset: 0; z-index: 2147483010;
      background: rgba(12,18,24,.52); backdrop-filter: blur(5px);
      display: none; align-items: center; justify-content: center;
      padding: 16px; box-sizing: border-box; pointer-events: auto;
    }
    .djh-ava-back.open { display: flex; }
    .djh-ava-sheet {
      width: min(440px, calc(100% - 8px)); max-height: 88vh; overflow-y: auto;
      background: var(--f-paper); color: var(--f-ink);
      border: 1px solid var(--f-gold-l); border-radius: 8px;
      box-shadow: 0 24px 60px rgba(8,14,18,.34);
      padding: 18px 20px 18px; box-sizing: border-box;
      display: flex; flex-direction: column; gap: 14px;
    }
    .djh-ava-head {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding-bottom: 10px; border-bottom: 1px solid var(--f-line);
    }
    .djh-ava-head h3 { margin: 0; font-size: 15.5px; letter-spacing: .16em; color: var(--f-ink); }
    .djh-ava-hero {
      display: flex; align-items: center; gap: 16px;
      padding: 12px 14px; border-radius: 7px; border: 1px solid var(--f-line); background: var(--f-paper2);
    }
    .djh-ava-prev {
      width: 96px; height: 96px; flex-shrink: 0; border-radius: 8px; padding: 3px;
      border: 1px solid var(--f-gold); background: var(--f-paper); box-sizing: border-box;
      display: grid; place-items: center; overflow: hidden;
      box-shadow: 0 6px 16px rgba(15,24,30,.12);
    }
    .djh-ava-prev img { width: 100%; height: 100%; object-fit: cover; border-radius: 5px; display: block; }
    .djh-ava-prev-glyph {
      width: 100%; height: 100%; border-radius: 5px; display: grid; place-items: center;
      border: 1px dashed var(--f-gold-l); font-family: "ZCOOL XiaoWei", var(--f-serif);
      font-size: 36px; font-weight: 700; color: var(--f-cel);
    }
    .djh-ava-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
    .djh-ava-meta strong { font-size: 16px; letter-spacing: .12em; color: var(--f-ink); }
    .djh-ava-badge {
      display: inline-flex; align-self: flex-start; padding: 2px 8px; border-radius: 999px;
      border: 1px solid var(--f-gold-l); font-size: 11px; color: var(--f-cel); letter-spacing: .06em;
    }
    .djh-ava-meta p { margin: 0; font-size: 11.5px; color: var(--f-mute); line-height: 1.55; }
    .djh-ava-sec { display: flex; flex-direction: column; gap: 7px; }
    .djh-ava-sec label { font-size: 11.5px; letter-spacing: .12em; color: var(--f-soft); font-weight: 600; }
    .djh-ava-upload-btn {
      appearance: none; cursor: pointer; width: 100%; padding: 12px 14px; border-radius: 6px;
      border: 1.5px dashed var(--f-gold); background: var(--f-paper2); color: var(--f-ink);
      font-family: var(--f-serif); font-size: 13px; letter-spacing: .08em;
      display: flex; flex-direction: column; align-items: center; gap: 3px; transition: all .16s;
    }
    .djh-ava-upload-btn:hover { border-color: var(--f-cel); background: rgba(42,91,96,.06); color: var(--f-cel); }
    .djh-ava-upload-btn span { font-size: 11px; color: var(--f-mute); letter-spacing: .03em; }
    .djh-ava-row { display: flex; gap: 8px; align-items: stretch; }
    .djh-ava-inp {
      flex: 1; min-width: 0; padding: 8px 10px; border-radius: 5px;
      border: 1px solid var(--f-line); background: var(--f-paper2); color: var(--f-ink);
      font-family: var(--f-serif); font-size: 12.5px; outline: none; box-sizing: border-box;
    }
    .djh-ava-inp:focus { border-color: var(--f-gold); }
    .djh-ava-foot {
      display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      padding-top: 10px; border-top: 1px solid var(--f-line);
    }
    .djh-ava-msg { font-size: 11.5px; color: var(--f-cel); line-height: 1.5; min-height: 17px; }
    .djh-ava-msg.err { color: var(--f-red); }
    #djqln-hud-root.is-narrow .djh-ava-back { align-items: flex-end; padding: 0; }
    #djqln-hud-root.is-narrow .djh-ava-sheet { border-radius: 14px 14px 0 0 !important; padding: 16px 15px calc(22px + env(safe-area-inset-bottom, 0px)); border-left: none; border-right: none; border-bottom: none; }
    @media (max-width: 640px) {
      .djh-ava-back { align-items: flex-end; padding: 0; }
      .djh-ava-sheet { border-radius: 14px 14px 0 0 !important; padding: 16px 15px calc(22px + env(safe-area-inset-bottom, 0px)); }
    }
    #djqln-hud-root.is-narrow .djh-rd-back { align-items: flex-end; padding: 0; }
    #djqln-hud-root.is-narrow .djh-rd-sheet { border-radius: 14px 14px 0 0 !important; padding: 16px 15px calc(22px + env(safe-area-inset-bottom, 0px)); border-left: none; border-right: none; border-bottom: none; }
    #djqln-hud-root.is-narrow .djh-npc-meta-grid { grid-template-columns: 1fr; }
    @media (max-width: 640px) {
      .djh-rd-back { align-items: flex-end; padding: 0; }
      .djh-rd-sheet { border-radius: 14px 14px 0 0 !important; padding: 16px 15px calc(22px + env(safe-area-inset-bottom, 0px)); }
      .djh-rd-split { grid-template-columns: 1fr; }
      .djh-npc-meta-grid { grid-template-columns: 1fr; }
    }

    /* Map (flex-shrink:0 彻底杜绝被 flexbox 压扁；去框融合淡墨宋画 + 宣纸直书州名) */
    .djh-map-stage {
      position: relative; flex-shrink: 0; width: 100%; aspect-ratio: 16 / 9; min-height: 360px;
      overflow: hidden; border: none; border-radius: 6px;
      background: transparent; margin-bottom: 18px;
      box-shadow: none;
    }
    .djh-map-bg {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .95;
      transition: filter .25s ease;
      -webkit-mask-image: radial-gradient(ellipse 96% 94% at 50% 50%, #000 78%, rgba(0,0,0,.62) 92%, transparent 100%);
      mask-image: radial-gradient(ellipse 96% 94% at 50% 50%, #000 78%, rgba(0,0,0,.62) 92%, transparent 100%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-map-bg { filter: sepia(.22) contrast(1.03); }
    #djqln-hud-root[data-theme="dark"] .djh-map-bg { filter: invert(.90) hue-rotate(180deg) brightness(.84) contrast(1.08); }
    .djh-pin {
      position: absolute; transform: translate(-50%,-50%);
      display: inline-flex; align-items: center; gap: 6px;
      appearance: none; -webkit-appearance: none; cursor: pointer;
      background: transparent; border: none; border-radius: 0; box-shadow: none; outline: none;
      padding: 4px 6px; margin: 0; white-space: nowrap;
      font-family: "ZCOOL XiaoWei","LXGW WenKai Screen","STKaiti","KaiTi","Noto Serif SC",serif;
      font-size: 16px; font-weight: 600; letter-spacing: .24em; line-height: 1.25;
      color: #1c262c;
      text-shadow: 0 0 8px rgba(247,244,236,.96), 0 0 16px rgba(247,244,236,.88), 0 1px 2px rgba(247,244,236,.94);
      transition: color .18s ease, transform .18s ease, text-shadow .18s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-pin {
      color: #2b2013;
      text-shadow: 0 0 8px rgba(243,231,204,.96), 0 0 16px rgba(243,231,204,.88), 0 1px 2px rgba(243,231,204,.94);
    }
    #djqln-hud-root[data-theme="dark"] .djh-pin {
      color: #e8dec9;
      text-shadow: 0 0 9px rgba(10,14,18,.96), 0 0 18px rgba(10,14,18,.88), 0 1px 2px rgba(0,0,0,.95);
    }
    .djh-pin:hover { color: var(--f-cel); transform: translate(-50%,-55%) scale(1.06); }
    #djqln-hud-root[data-tone="warm"] .djh-pin:hover { color: #7a5620; }
    #djqln-hud-root[data-theme="dark"] .djh-pin:hover { color: #f0d79e; }
    .djh-pin.here,
    .djh-pin.here:hover {
      color: #a9322c; background: transparent; border: none; box-shadow: none;
    }
    #djqln-hud-root[data-theme="dark"] .djh-pin.here,
    #djqln-hud-root[data-theme="dark"] .djh-pin.here:hover { color: #e0635a; }
    .djh-pin-dot {
      display: inline-block; flex-shrink: 0;
      width: 6px; height: 6px;
      background: #a9322c;
      transform: rotate(45deg);
      box-shadow: 0 0 0 2.5px rgba(247,244,236,.78), 0 0 8px rgba(169,50,44,.42);
    }
    #djqln-hud-root[data-tone="warm"] .djh-pin-dot {
      box-shadow: 0 0 0 2.5px rgba(243,231,204,.82), 0 0 8px rgba(169,50,44,.42);
    }
    #djqln-hud-root[data-theme="dark"] .djh-pin-dot {
      background: #e0635a;
      box-shadow: 0 0 0 2.5px rgba(13,18,22,.82), 0 0 10px rgba(224,99,90,.55);
    }
    .djh-pin.sel,
    .djh-pin.sel:hover {
      color: #8c621b; background: transparent; border: none; box-shadow: none;
    }
    .djh-pin.sel::after {
      content: ""; position: absolute; left: 8%; right: 8%; bottom: 0; height: 1.5px; pointer-events: none;
      background: linear-gradient(90deg, transparent 0%, var(--f-gold) 24%, #d6b676 50%, var(--f-gold) 76%, transparent 100%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-pin.sel,
    #djqln-hud-root[data-tone="warm"] .djh-pin.sel:hover { color: #7a5214; }
    #djqln-hud-root[data-theme="dark"] .djh-pin.sel,
    #djqln-hud-root[data-theme="dark"] .djh-pin.sel:hover { color: #f2d694; }
    #djqln-hud-root[data-theme="dark"] .djh-pin.sel::after {
      background: linear-gradient(90deg, transparent 0%, rgba(214,182,118,.45) 18%, #f2d694 50%, rgba(214,182,118,.45) 82%, transparent 100%);
    }
    .djh-pin-bdg { font-size: 10px; letter-spacing: .08em; color: var(--f-red); font-weight: 600; }
    .djh-map-panel {
      padding: 15px 17px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.15);
      background: rgba(251,248,241,.84); backdrop-filter: blur(10px);
    }
    #djqln-hud-root[data-tone="warm"] .djh-map-panel {
      background: rgba(246,236,214,.86); border-color: rgba(145,108,48,.18);
    }
    #djqln-hud-root[data-theme="dark"] .djh-map-panel {
      background: rgba(15,20,25,.84); border-color: rgba(214,182,118,.13);
    }

    /* ── 独立创招页（方案A：玄墨/素宣/暖笺 + 鎏金/暗金 + 朱砂，克制小面积玉青点缀，彻底去 SaaS 表单框感）── */
    .djh-craft-pillars {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;
      margin: 0 0 14px; border: none;
    }
    .djh-pillar-btn {
      position: relative; appearance: none; cursor: pointer; text-align: left;
      padding: 12px 14px 11px; border: 1px solid rgba(154,120,58,.13); border-radius: 2px;
      background: rgba(251,248,241,.76); backdrop-filter: blur(10px);
      color: var(--f-ink); font-family: var(--f-serif);
      display: flex; align-items: center; gap: 11px; transition: all .18s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-pillar-btn {
      background: rgba(246,236,214,.78); border-color: rgba(145,108,48,.16);
    }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-btn {
      background: rgba(16,20,25,.80); border-color: rgba(255,255,255,.07);
    }
    .djh-pillar-btn::after {
      content: ""; position: absolute; left: 14px; right: 14px; bottom: 0; height: 2px; opacity: 0; transition: opacity .18s;
      background: linear-gradient(90deg, transparent, var(--f-gold), transparent);
    }
    .djh-pillar-btn:hover { border-color: rgba(176,138,68,.38); background: rgba(251,248,241,.90); }
    #djqln-hud-root[data-tone="warm"] .djh-pillar-btn:hover { background: rgba(246,236,214,.92); }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-btn:hover { border-color: rgba(214,182,118,.30); background: rgba(22,27,33,.88); }
    .djh-pillar-btn.on {
      border-color: var(--f-gold); background: rgba(251,248,241,.94);
      box-shadow: inset 0 0 18px rgba(196,158,84,.12);
    }
    #djqln-hud-root[data-tone="warm"] .djh-pillar-btn.on {
      background: rgba(247,238,216,.95); box-shadow: inset 0 0 18px rgba(175,134,58,.14);
    }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-btn.on {
      border-color: var(--f-gold); background: rgba(22,26,30,.90);
      box-shadow: inset 0 0 20px rgba(214,182,118,.13);
    }
    .djh-pillar-btn.xj.on { border-color: rgba(186,62,56,.68); }
    .djh-pillar-btn.xj.on::after { background: linear-gradient(90deg, transparent, var(--f-red), transparent); }
    .djh-pillar-btn.on::after { opacity: 1; }
    .djh-pillar-seal {
      flex-shrink: 0; width: 32px; height: 32px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.24); color: var(--f-mute);
      display: grid; place-items: center; font-size: 12px; font-weight: 600; letter-spacing: .04em;
      background: transparent; transition: all .18s;
    }
    .djh-pillar-btn.on .djh-pillar-seal {
      border-color: var(--f-gold); color: #8c6622; background: rgba(201,168,106,.12);
    }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-btn.on .djh-pillar-seal {
      color: #f4dc9e; background: rgba(214,182,118,.14);
    }
    .djh-pillar-btn.xj.on .djh-pillar-seal {
      border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg);
    }
    .djh-pillar-copy { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .djh-pillar-copy strong { font-size: 13.5px; letter-spacing: .16em; color: var(--f-ink); font-weight: 600; }
    .djh-pillar-copy span { font-size: 11px; color: var(--f-soft); line-height: 1.45; }
    .djh-pillar-copy em { font-style: normal; font-size: 11px; color: var(--f-gold); font-weight: 600; letter-spacing: .06em; }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-copy em { color: #e8c987; }

    .djh-craft-tiers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; margin-bottom: 14px; }
    .djh-tier-card {
      position: relative; appearance: none; cursor: pointer; text-align: left; padding: 11px 14px 10px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.14);
      background: rgba(251,248,241,.82); backdrop-filter: blur(10px);
      color: var(--f-ink); font-family: var(--f-serif); display: flex; flex-direction: column; gap: 5px; transition: all .18s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-tier-card {
      background: rgba(246,236,214,.84); border-color: rgba(145,108,48,.16);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tier-card {
      background: rgba(16,20,25,.84); border-color: rgba(255,255,255,.07);
    }
    .djh-tier-card::before, .djh-tier-card::after {
      content: ""; position: absolute; width: 7px; height: 7px; pointer-events: none;
      border-color: var(--f-gold); border-style: solid; opacity: 0; transition: opacity .18s ease;
    }
    .djh-tier-card::before { top: 3px; left: 3px; border-width: 1px 0 0 1px; }
    .djh-tier-card::after { bottom: 3px; right: 3px; border-width: 0 1px 1px 0; }
    .djh-tier-card:hover {
      border-color: rgba(176,138,68,.40); background: rgba(251,248,241,.92); transform: translateY(-1px);
    }
    #djqln-hud-root[data-tone="warm"] .djh-tier-card:hover { background: rgba(247,238,217,.94); }
    #djqln-hud-root[data-theme="dark"] .djh-tier-card:hover {
      border-color: rgba(214,182,118,.32); background: rgba(22,27,33,.90);
    }
    .djh-tier-card.on {
      border-color: var(--f-gold); background: rgba(252,249,242,.95);
      box-shadow: inset 0 0 18px rgba(196,158,84,.14);
    }
    #djqln-hud-root[data-tone="warm"] .djh-tier-card.on {
      background: rgba(248,239,218,.96); box-shadow: inset 0 0 18px rgba(175,134,58,.16);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tier-card.on {
      border-color: var(--f-gold); background: rgba(23,26,30,.92);
      box-shadow: inset 0 0 20px rgba(214,182,118,.14);
    }
    .djh-tier-card.on::before, .djh-tier-card.on::after { opacity: .92; }
    .djh-tier-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; }
    .djh-tier-name { font-size: 16px; letter-spacing: .2em; font-weight: 600; color: var(--f-ink); }
    .djh-tier-card.on .djh-tier-name { color: #7a5514; }
    #djqln-hud-root[data-theme="dark"] .djh-tier-card.on .djh-tier-name { color: #f6e0aa; }
    .djh-tier-cost {
      font-size: 11px; color: var(--f-soft); font-variant-numeric: tabular-nums; letter-spacing: .04em;
      padding: 1px 6px; border-radius: 2px; background: rgba(154,120,58,.08);
    }
    .djh-tier-card.on .djh-tier-cost { color: #7e5918; background: rgba(186,144,68,.18); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-tier-cost { background: rgba(214,182,118,.08); color: #b8ae99; }
    #djqln-hud-root[data-theme="dark"] .djh-tier-card.on .djh-tier-cost { color: #f4d898; background: rgba(214,182,118,.18); }
    .djh-tier-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .djh-tier-sub { font-size: 11px; color: var(--f-soft); letter-spacing: .04em; line-height: 1.4; }
    .djh-tier-prof {
      flex-shrink: 0; font-size: 10px; padding: 1px 5px; border-radius: 2px; letter-spacing: .08em;
      border: 1px solid rgba(47,94,98,.32); color: var(--f-cel); background: rgba(47,94,98,.06);
    }
    .djh-tier-prof.is-yi { border-color: rgba(176,138,68,.46); color: #8c6622; background: rgba(186,144,68,.10); }
    #djqln-hud-root[data-theme="dark"] .djh-tier-prof.is-yi { color: #e8c987; background: rgba(214,182,118,.12); }
    .djh-tier-prof.is-xin { border-color: rgba(186,62,56,.46); color: var(--f-red); background: var(--f-red-bg); }

    .djh-craft-split { display: grid; grid-template-columns: minmax(0, 1.24fr) minmax(264px, .92fr); gap: 20px; align-items: stretch; }
    .djh-gate-strip {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 8px; margin-bottom: 12px;
    }
    .djh-gate-pill {
      display: flex; align-items: center; gap: 8px; padding: 8px 11px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.15); background: rgba(251,248,241,.80); backdrop-filter: blur(8px);
      font-size: 11.5px; color: var(--f-soft); line-height: 1.45;
    }
    #djqln-hud-root[data-tone="warm"] .djh-gate-pill { background: rgba(246,236,214,.82); }
    #djqln-hud-root[data-theme="dark"] .djh-gate-pill { background: rgba(16,20,25,.82); border-color: rgba(255,255,255,.07); }
    .djh-gate-pill.ok { border-color: rgba(176,138,68,.48); color: var(--f-ink); background: rgba(251,248,241,.92); }
    #djqln-hud-root[data-tone="warm"] .djh-gate-pill.ok { background: rgba(248,239,218,.94); }
    #djqln-hud-root[data-theme="dark"] .djh-gate-pill.ok { border-color: rgba(214,182,118,.42); background: rgba(24,27,28,.90); }
    .djh-gate-mark {
      flex-shrink: 0; width: 15px; height: 15px; border-radius: 2px; display: grid; place-items: center;
      font-size: 10px; font-weight: 700; border: 1px solid var(--f-line); color: var(--f-mute);
    }
    .djh-gate-pill.ok .djh-gate-mark { border-color: var(--f-gold); background: var(--f-gold); color: #161410; }

    .djh-chip-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
    .djh-chip {
      appearance: none; cursor: pointer; padding: 5px 12px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.14); background: rgba(251,248,241,.68); color: var(--f-soft);
      font-family: var(--f-serif); font-size: 12px; letter-spacing: .1em; transition: all .15s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-chip { background: rgba(246,236,214,.70); border-color: rgba(145,108,48,.16); }
    #djqln-hud-root[data-theme="dark"] .djh-chip { background: rgba(255,255,255,.035); border-color: rgba(255,255,255,.07); color: #b8b2a5; }
    .djh-chip:hover { border-color: rgba(176,138,68,.46); color: var(--f-ink); }
    .djh-chip.on, .djh-chip.cel.on {
      border-color: var(--f-gold); background: rgba(196,158,84,.16); color: #6e4e16; font-weight: 600;
      box-shadow: inset 0 0 12px rgba(196,158,84,.12);
    }
    .djh-chip.red.on { border-color: var(--f-red); background: var(--f-red-bg); color: var(--f-red); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-chip.on,
    #djqln-hud-root[data-theme="dark"] .djh-chip.cel.on {
      color: #f5dfb0; background: rgba(214,182,118,.16); border-color: var(--f-gold);
      box-shadow: inset 0 0 14px rgba(214,182,118,.14);
    }

    /* ── 宋版武学秘籍预览卡（竖排书签题名 + 乌丝双线框 + 斜落朱砂方印，三套皮肤原生纸韵）── */
    .djh-draft-scroll {
      position: relative; padding: 18px 18px 16px; border-radius: 2px;
      border: 1px solid rgba(160,126,64,.42);
      background:
        repeating-linear-gradient(90deg, rgba(160,126,64,.045) 0 1px, transparent 1px 28px),
        linear-gradient(155deg, #fcf9f2 0%, #f5efe0 100%);
      box-shadow: inset 0 0 0 4px transparent, inset 0 0 0 5px rgba(160,126,64,.16), 0 10px 26px rgba(24,20,14,.08);
      display: flex; flex-direction: column; justify-content: space-between; gap: 12px; overflow: hidden;
    }
    #djqln-hud-root[data-tone="warm"] .djh-draft-scroll {
      border-color: rgba(148,110,48,.48);
      background:
        repeating-linear-gradient(90deg, rgba(148,110,48,.055) 0 1px, transparent 1px 28px),
        linear-gradient(155deg, #f8ecd2 0%, #eedbb7 100%);
      box-shadow: inset 0 0 0 4px transparent, inset 0 0 0 5px rgba(148,110,48,.18), 0 10px 26px rgba(42,30,12,.10);
    }
    #djqln-hud-root[data-theme="dark"] .djh-draft-scroll {
      border-color: rgba(214,182,118,.34);
      background:
        repeating-linear-gradient(90deg, rgba(214,182,118,.035) 0 1px, transparent 1px 28px),
        linear-gradient(155deg, rgba(28,25,20,.95) 0%, rgba(18,16,14,.97) 100%);
      box-shadow: inset 0 0 0 4px transparent, inset 0 0 0 5px rgba(214,182,118,.12), 0 14px 32px rgba(0,0,0,.44);
    }
    .djh-draft-scroll.xj { border-color: rgba(180,62,56,.46); }
    #djqln-hud-root[data-theme="dark"] .djh-draft-scroll.xj { border-color: rgba(212,88,80,.42); }
    .djh-manual-layout {
      position: relative; z-index: 2; display: grid; grid-template-columns: 54px minmax(0, 1fr); gap: 16px; align-items: stretch;
    }
    .djh-manual-spine {
      display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 8px;
      padding: 10px 6px; border: 1px solid rgba(160,126,64,.36); border-radius: 1px;
      background: rgba(255,253,248,.62);
      box-shadow: inset 0 0 0 2px transparent, inset 0 0 0 3px rgba(160,126,64,.14);
    }
    #djqln-hud-root[data-tone="warm"] .djh-manual-spine { background: rgba(250,240,218,.68); }
    #djqln-hud-root[data-theme="dark"] .djh-manual-spine {
      background: rgba(14,12,10,.62); border-color: rgba(214,182,118,.30);
      box-shadow: inset 0 0 0 2px transparent, inset 0 0 0 3px rgba(214,182,118,.10);
    }
    .djh-manual-tag {
      font-size: 9.5px; letter-spacing: .12em; color: var(--f-gold); padding-bottom: 5px;
      border-bottom: 1px solid rgba(160,126,64,.32); writing-mode: horizontal-tb; white-space: nowrap;
    }
    .djh-draft-title {
      writing-mode: vertical-rl; text-orientation: upright;
      font-family: "ZCOOL XiaoWei","LXGW WenKai Screen","STKaiti","KaiTi","Noto Serif SC",serif;
      font-size: 20px; font-weight: 600; letter-spacing: .24em; color: var(--f-ink);
      line-height: 1.2; max-height: 210px; overflow: hidden;
    }
    #djqln-hud-root[data-theme="dark"] .djh-draft-title { color: #f5e2b8; }
    .djh-manual-info { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
    .djh-draft-top {
      position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding-bottom: 8px; border-bottom: 1px solid var(--f-line);
    }
    .djh-draft-sub { font-size: 11.5px; color: var(--f-gold); letter-spacing: .12em; font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-draft-sub { color: #e5c686; }
    .djh-draft-body { position: relative; z-index: 1; font-size: 12.5px; color: var(--f-soft); line-height: 1.75; display: flex; flex-direction: column; gap: 0; }
    .djh-draft-kv { padding: 8px 0; border-bottom: 1px dashed var(--f-line); background: transparent; border-left: none; }
    .djh-draft-kv:last-child { border-bottom: none; }
    .djh-draft-kv.red b { color: var(--f-red); }
    .djh-draft-kv.cel b { color: var(--f-gold); }
    #djqln-hud-root[data-theme="dark"] .djh-draft-kv.cel b { color: #e5c686; }
    .djh-draft-kv b { display: block; font-size: 11px; letter-spacing: .16em; color: var(--f-mute); margin-bottom: 3px; font-weight: 600; }
    .djh-manual-foot {
      position: relative; z-index: 2; display: flex; align-items: flex-end; justify-content: space-between; gap: 12px;
      padding-top: 8px; border-top: 1px solid var(--f-line);
    }
    .djh-manual-note { font-size: 11px; color: var(--f-mute); line-height: 1.6; flex: 1; }
    .djh-manual-stamp {
      flex-shrink: 0; width: 46px; height: 46px; border-radius: 2px;
      border: 1.6px solid var(--f-red); color: var(--f-red);
      box-shadow: inset 0 0 0 2px transparent, inset 0 0 0 3px rgba(180,55,48,.34);
      background: rgba(169,50,44,.06);
      display: grid; place-items: center; text-align: center;
      font-family: "ZCOOL XiaoWei","STKaiti","Noto Serif SC",serif;
      font-size: 12.5px; font-weight: 700; line-height: 1.1; letter-spacing: .1em;
      transform: rotate(-7deg); user-select: none;
    }
    #djqln-hud-root[data-theme="dark"] .djh-manual-stamp {
      background: rgba(212,88,80,.10); border-color: #df6960; color: #ef7c73;
      box-shadow: inset 0 0 0 2px transparent, inset 0 0 0 3px rgba(223,105,96,.28);
    }
    .djh-emblem-svg { width: 100%; height: 68px; display: block; opacity: .88; }
    .djh-xj-flaw-box {
      padding: 10px 0 4px; border-top: 1px dashed rgba(165,52,46,.38); border-radius: 0;
      background: transparent; margin-top: 10px;
    }
    /* 立派 · 堂口定位 3×2 宋韵卡片格 */
    .djh-sect-type-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 4px; }
    .djh-sect-type-card {
      position: relative; appearance: none; cursor: pointer; text-align: left;
      padding: 9px 12px; border-radius: 2px; border: 1px solid rgba(154,120,58,.14);
      background: rgba(251,248,241,.76); backdrop-filter: blur(8px);
      color: var(--f-ink); font-family: var(--f-serif); display: flex; flex-direction: column; gap: 2px; transition: all .16s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-sect-type-card { background: rgba(246,236,214,.78); border-color: rgba(145,108,48,.16); }
    #djqln-hud-root[data-theme="dark"] .djh-sect-type-card { background: rgba(16,20,25,.82); border-color: rgba(255,255,255,.07); }
    .djh-sect-type-card::before, .djh-sect-type-card::after {
      content: ""; position: absolute; width: 6px; height: 6px; pointer-events: none;
      border-color: var(--f-gold); border-style: solid; opacity: 0; transition: opacity .16s;
    }
    .djh-sect-type-card::before { top: 3px; left: 3px; border-width: 1px 0 0 1px; }
    .djh-sect-type-card::after { bottom: 3px; right: 3px; border-width: 0 1px 1px 0; }
    .djh-sect-type-card:hover { border-color: rgba(176,138,68,.42); }
    .djh-sect-type-card.on {
      border-color: var(--f-gold); background: rgba(252,249,242,.95);
      box-shadow: inset 0 0 16px rgba(196,158,84,.14);
    }
    #djqln-hud-root[data-tone="warm"] .djh-sect-type-card.on { background: rgba(248,239,218,.96); }
    #djqln-hud-root[data-theme="dark"] .djh-sect-type-card.on {
      border-color: var(--f-gold); background: rgba(23,26,30,.92); box-shadow: inset 0 0 18px rgba(214,182,118,.14);
    }
    .djh-sect-type-card.on::before, .djh-sect-type-card.on::after { opacity: .9; }
    .djh-sect-type-card strong { font-size: 13px; letter-spacing: .14em; color: var(--f-ink); font-weight: 600; }
    .djh-sect-type-card.on strong { color: #7a5514; }
    #djqln-hud-root[data-theme="dark"] .djh-sect-type-card.on strong { color: #f6e0aa; }
    .djh-sect-type-card span { font-size: 10.5px; color: var(--f-mute); line-height: 1.4; }

    /* ── 开宗立派 · 3A 三主题原生宋韵山门横幅（左字右景、零挡图磨砂盒，右半全幅清透露画）── */
    .djh-plaque-stage {
      position: relative; border-radius: 3px; overflow: hidden; min-height: 168px;
      border: 1px solid var(--f-hair); margin-bottom: 16px; isolation: isolate;
      display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 10px;
      padding: 20px 26px; background: var(--f-paper); color: var(--f-ink);
    }
    .djh-plaque-stage::before {
      content: ""; position: absolute; inset: 5px; border: 1px solid var(--f-line); pointer-events: none; z-index: 3; opacity: .55;
    }
    .djh-plaque-stage > img {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 62% 52%;
      opacity: .96; pointer-events: none; z-index: 0;
      transition: opacity .25s ease, filter .25s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-plaque-stage > img {
      filter: sepia(.18) saturate(.94) brightness(.98); opacity: .94;
    }
    #djqln-hud-root[data-theme="dark"] .djh-plaque-stage > img {
      opacity: .82; filter: brightness(.76) contrast(1.06);
    }
    .djh-plaque-stage::after {
      content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
      background: linear-gradient(96deg, rgba(247,244,236,.90) 0%, rgba(247,244,236,.68) 24%, rgba(247,244,236,.08) 44%, rgba(247,244,236,0) 62%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-plaque-stage::after {
      background: linear-gradient(96deg, rgba(243,231,204,.90) 0%, rgba(243,231,204,.68) 24%, rgba(243,231,204,.08) 44%, rgba(243,231,204,0) 62%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-plaque-stage::after {
      background: linear-gradient(96deg, rgba(11,16,21,.88) 0%, rgba(11,16,21,.62) 26%, rgba(11,16,21,.12) 48%, rgba(11,16,21,0) 66%);
    }
    .djh-plaque-board {
      position: relative; z-index: 4; padding: 2px 0 2px 15px;
      border-left: 2px solid var(--f-gold);
      background: transparent; box-shadow: none;
      display: flex; align-items: center; gap: 12px;
    }
    .djh-plaque-name {
      font-family: "ZCOOL XiaoWei","LXGW WenKai Screen","STKaiti","KaiTi","Noto Serif SC",serif;
      font-size: 28px; font-weight: 600; letter-spacing: .26em; color: var(--f-ink);
      line-height: 1.2; text-shadow: 0 1px 12px rgba(247,244,236,.95);
    }
    #djqln-hud-root[data-tone="warm"] .djh-plaque-name { text-shadow: 0 1px 12px rgba(243,231,204,.95); }
    #djqln-hud-root[data-theme="dark"] .djh-plaque-name {
      color: #f6dfaa; text-shadow: 0 2px 14px rgba(0,0,0,.85);
    }
    .djh-plaque-seal {
      width: 26px; height: 26px; border: 1.2px solid var(--f-red); color: var(--f-red); border-radius: 2px;
      display: grid; place-items: center; font-size: 10px; font-weight: 700; line-height: 1;
      background: var(--f-panel); flex-shrink: 0;
    }
    .djh-plaque-meta {
      position: relative; z-index: 4; color: var(--f-soft); max-width: 48%;
      padding: 0 0 0 17px; background: transparent; border: none;
    }
    .djh-plaque-meta p { margin: 0; font-size: 12px; line-height: 1.75; color: var(--f-soft); letter-spacing: .06em; text-shadow: 0 1px 8px rgba(247,244,236,.92); }
    #djqln-hud-root[data-tone="warm"] .djh-plaque-meta p { text-shadow: 0 1px 8px rgba(243,231,204,.92); }
    .djh-plaque-meta b { color: var(--f-ink); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-plaque-meta p { color: rgba(232,222,201,.90); text-shadow: 0 1px 8px rgba(0,0,0,.85); }
    #djqln-hud-root[data-theme="dark"] .djh-plaque-meta b { color: #f5dfb0; }

    /* ── 岁录 · 剧情岁时顶部「天下大势」宋韵边塞横幅（清透露图，三主题全适配）── */
    .djh-trend-hero {
      position: relative; border-radius: 3px; overflow: hidden; min-height: 128px;
      border: 1px solid var(--f-hair); margin-bottom: 16px; isolation: isolate;
      display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; flex-wrap: wrap;
      padding: 16px 22px 15px; background: var(--f-paper); color: var(--f-ink);
    }
    .djh-trend-hero > img {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 68%;
      opacity: .95; pointer-events: none; z-index: 0;
    }
    #djqln-hud-root[data-tone="warm"] .djh-trend-hero > img {
      filter: sepia(.18) saturate(.94) brightness(.98); opacity: .93;
    }
    #djqln-hud-root[data-theme="dark"] .djh-trend-hero > img {
      opacity: .76; filter: brightness(.74) contrast(1.08);
    }
    .djh-trend-hero::after {
      content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
      background: linear-gradient(95deg, rgba(247,244,236,.90) 0%, rgba(247,244,236,.68) 26%, rgba(247,244,236,.10) 48%, rgba(247,244,236,0) 68%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-trend-hero::after {
      background: linear-gradient(95deg, rgba(243,231,204,.90) 0%, rgba(243,231,204,.68) 26%, rgba(243,231,204,.10) 48%, rgba(243,231,204,0) 68%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-trend-hero::after {
      background: linear-gradient(95deg, rgba(11,16,21,.88) 0%, rgba(11,16,21,.64) 28%, rgba(11,16,21,.16) 52%, rgba(11,16,21,.04) 74%);
    }
    .djh-trend-copy { position: relative; z-index: 3; display: flex; flex-direction: column; gap: 4px; }
    .djh-trend-copy h2 { margin: 0; font-size: 21px; font-weight: 600; letter-spacing: .2em; color: var(--f-ink); text-shadow: 0 1px 10px rgba(247,244,236,.95); }
    .djh-trend-copy span { font-size: 12px; color: var(--f-soft); letter-spacing: .1em; text-shadow: 0 1px 8px rgba(247,244,236,.92); }
    #djqln-hud-root[data-tone="warm"] .djh-trend-copy h2,
    #djqln-hud-root[data-tone="warm"] .djh-trend-copy span { text-shadow: 0 1px 10px rgba(243,231,204,.95); }
    #djqln-hud-root[data-theme="dark"] .djh-trend-copy h2,
    #djqln-hud-root[data-theme="dark"] .djh-trend-copy span { text-shadow: 0 1px 10px rgba(0,0,0,.85); }
    .djh-trend-badge {
      position: relative; z-index: 3; padding: 3px 11px; border-radius: 2px;
      border: 1px solid var(--f-red); background: var(--f-panel); backdrop-filter: blur(5px);
      font-size: 12px; letter-spacing: .14em; color: var(--f-red); font-weight: 600;
    }
    #djqln-hud-root.is-compact .djh-plaque-stage { padding: 14px 16px; min-height: 132px; gap: 8px; }
    #djqln-hud-root.is-compact .djh-plaque-meta { max-width: 100%; padding-left: 12px; }
    #djqln-hud-root.is-compact .djh-plaque-name { font-size: 22px; letter-spacing: .18em; }
    #djqln-hud-root.is-compact .djh-trend-hero { padding: 12px 14px; min-height: 98px; }
    #djqln-hud-root.is-compact .djh-trend-copy h2 { font-size: 17px; letter-spacing: .12em; }

    .djh-cmd-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 16px; }
    .djh-cmd-card {
      appearance: none; cursor: pointer; text-align: left; padding: 12px 14px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.16); background: rgba(251,248,241,.84); backdrop-filter: blur(10px);
      color: var(--f-ink); font-family: var(--f-serif); display: flex; flex-direction: column; gap: 4px; transition: all .18s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-cmd-card { background: rgba(246,236,214,.86); border-color: rgba(145,108,48,.18); }
    #djqln-hud-root[data-theme="dark"] .djh-cmd-card { background: rgba(16,20,25,.84); border-color: rgba(255,255,255,.08); }
    .djh-cmd-card:hover:not(:disabled) { border-color: var(--f-gold); transform: translateY(-1px); box-shadow: inset 0 0 16px rgba(201,168,106,.10); }
    .djh-cmd-card.red { border-color: rgba(186,62,56,.58); background: var(--f-red-bg); }
    .djh-cmd-card:disabled { opacity: .42; cursor: not-allowed; }
    .djh-cmd-card strong { font-size: 13px; letter-spacing: .12em; color: var(--f-ink); }
    .djh-cmd-card span { font-size: 11px; color: var(--f-soft); line-height: 1.5; }
    .djh-fac-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .djh-fac-card {
      padding: 13px 15px; border-radius: 2px; border: 1px solid rgba(154,120,58,.15);
      background: rgba(251,248,241,.84); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; justify-content: space-between; gap: 10px; transition: border-color .18s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-fac-card { background: rgba(246,236,214,.86); border-color: rgba(145,108,48,.18); }
    #djqln-hud-root[data-theme="dark"] .djh-fac-card { background: rgba(16,20,25,.84); border-color: rgba(255,255,255,.08); }
    .djh-fac-card:hover { border-color: rgba(176,138,68,.42); }
    .djh-fac-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .djh-fac-top strong { font-size: 13.5px; letter-spacing: .14em; color: var(--f-ink); }
    .djh-fac-card p { margin: 0; font-size: 11.5px; color: var(--f-soft); line-height: 1.65; }

    /* ── 坊市与瓦市 · 宋版行市坊牌与演武沙盘（高可读磨砂底 + 暖金主色）── */
    .djh-bounty-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .djh-bounty-card {
      position: relative; padding: 14px 16px; border-radius: 2px; border: 1px solid rgba(154,120,58,.16);
      border-top: 2px solid var(--f-gold-l);
      background: rgba(251,248,241,.86); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; justify-content: space-between; gap: 10px; transition: all .18s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-bounty-card { background: rgba(246,236,214,.88); border-color: rgba(145,108,48,.18); border-top-color: var(--f-gold); }
    #djqln-hud-root[data-theme="dark"] .djh-bounty-card { background: rgba(16,20,25,.86); border-color: rgba(255,255,255,.08); border-top-color: rgba(214,182,118,.48); }
    .djh-bounty-card:hover { border-color: var(--f-gold); box-shadow: inset 0 0 16px rgba(201,168,106,.09); }
    .djh-bounty-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
    .djh-bounty-title { font-size: 14px; font-weight: 600; letter-spacing: .12em; color: var(--f-ink); line-height: 1.4; }
    .djh-bounty-desc { font-size: 12px; color: var(--f-soft); line-height: 1.7; }
    .djh-bounty-foot {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding-top: 9px; border-top: 1px solid var(--f-line);
    }
    .djh-goods-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }
    .djh-goods-card {
      padding: 13px 15px; border-radius: 2px; border: 1px solid rgba(154,120,58,.15);
      background: rgba(251,248,241,.86); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; justify-content: space-between; gap: 8px; transition: border-color .16s, box-shadow .16s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-goods-card { background: rgba(246,236,214,.88); border-color: rgba(145,108,48,.18); }
    #djqln-hud-root[data-theme="dark"] .djh-goods-card { background: rgba(16,20,25,.86); border-color: rgba(255,255,255,.08); }
    .djh-goods-card:hover { border-color: rgba(176,138,68,.44); }
    .djh-goods-card.owned { border-color: var(--f-gold); box-shadow: inset 0 0 14px rgba(201,168,106,.10); }
    .djh-beast-calli {
      position: relative; flex: none; display: flex; align-items: center; justify-content: center;
      overflow: visible; background: transparent; border: none;
    }
    .djh-beast-calli-svg {
      position: absolute; inset: -6px; width: calc(100% + 12px); height: calc(100% + 12px);
      pointer-events: none; opacity: .88;
    }
    .djh-beast-calli-ch {
      position: relative; z-index: 1;
      font-family: "Liu Jian Mao Cao", "Long Cang", "Zhi Mang Xing", "STXingkai", "华文行楷", "FZShuTi", "方正舒体", "Ma Shan Zheng", cursive;
      font-weight: 400; line-height: .95; color: var(--f-red);
      transform: rotate(-8deg) skewX(-9deg) scale(1.06, 1.12);
      text-shadow: 0 3px 10px rgba(165,52,46,.22), 1px 1px 0 rgba(26,36,43,.10);
      user-select: none; letter-spacing: 0;
    }
    .djh-beast-calli.sm { width: 56px; height: 56px; }
    .djh-beast-calli.sm .djh-beast-calli-ch { font-size: 40px; }
    .djh-beast-calli.lg { width: 108px; height: 108px; }
    .djh-beast-calli.lg .djh-beast-calli-ch { font-size: 76px; }
    .djh-beast-layout { display: grid; grid-template-columns: 196px 1fr; gap: 16px; align-items: start; }
    @media (max-width: 680px) { .djh-beast-layout { grid-template-columns: 1fr; } }
    .djh-beast-list { display: flex; flex-direction: column; gap: 6px; }
    @media (max-width: 680px) { .djh-beast-list { flex-direction: row; flex-wrap: wrap; } }
    .djh-beast-item {
      display: flex; align-items: center; gap: 9px; padding: 7px 10px; text-align: left;
      border: 1px solid var(--f-line); border-radius: 2px; background: var(--f-paper2);
      color: var(--f-ink); cursor: pointer; transition: all .15s;
    }
    .djh-beast-item:hover { border-color: var(--f-gold); }
    .djh-beast-item.on { border-color: var(--f-red); background: rgba(165,52,46,.07); }
    .djh-beast-item-ch {
      font-family: "Liu Jian Mao Cao", "Long Cang", "Zhi Mang Xing", "STXingkai", "华文行楷", "FZShuTi", "方正舒体", "Ma Shan Zheng", cursive;
      font-size: 27px; line-height: 1; color: var(--f-red); width: 28px; text-align: center;
      transform: rotate(-7deg) skewX(-8deg); flex: none;
    }
    .djh-beast-showcase {
      position: relative; padding: 20px 22px; border: 1px solid rgba(154,120,58,.24); border-top: 2px solid var(--f-gold); border-radius: 2px;
      background: rgba(251,248,241,.86); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; gap: 15px;
    }
    .djh-beast-showcase::before, .djh-beast-showcase::after {
      content: ""; position: absolute; width: 9px; height: 9px; pointer-events: none;
      border-color: var(--f-gold); border-style: solid; opacity: .55;
    }
    .djh-beast-showcase::before { top: 4px; left: 4px; border-width: 1px 0 0 1px; }
    .djh-beast-showcase::after { bottom: 4px; right: 4px; border-width: 0 1px 1px 0; }
    #djqln-hud-root[data-tone="warm"] .djh-beast-showcase { background: rgba(246,236,214,.88); border-color: rgba(145,108,48,.28); border-top-color: var(--f-gold); }
    #djqln-hud-root[data-theme="dark"] .djh-beast-showcase { background: rgba(16,20,25,.86); border-color: rgba(214,182,118,.22); border-top-color: var(--f-gold); }
    .djh-beast-bars { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 10px; }
    .djh-beast-specs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 16px; padding-top: 12px; border-top: 1px dashed var(--f-line); }
    .djh-beast-spec { display: flex; flex-direction: column; gap: 2px; }
    .djh-beast-spec b { font-size: 10.5px; letter-spacing: .16em; color: var(--f-mute); font-weight: 600; }
    .djh-beast-spec span { font-size: 12.5px; color: var(--f-soft); line-height: 1.65; }
    .djh-goods-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .djh-goods-head strong { font-size: 13.5px; letter-spacing: .1em; color: var(--f-ink); }
    .djh-goods-price { font-size: 12.5px; font-weight: 600; color: var(--f-gold); font-variant-numeric: tabular-nums; }
    #djqln-hud-root[data-theme="dark"] .djh-goods-price { color: #f4d898; }
    .djh-goods-sub { font-size: 11.5px; color: var(--f-soft); line-height: 1.55; }
    .djh-goods-acts { display: flex; align-items: center; justify-content: flex-end; gap: 6px; padding-top: 7px; border-top: 1px dashed var(--f-line); }

    .djh-casino-tray {
      padding: 18px 20px; border-radius: 2px; border: 1px solid rgba(154,120,58,.22);
      background: rgba(251,248,241,.86); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; gap: 13px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-casino-tray { background: rgba(246,236,214,.88); border-color: rgba(145,108,48,.24); }
    #djqln-hud-root[data-theme="dark"] .djh-casino-tray { background: rgba(16,20,25,.86); border-color: rgba(214,182,118,.20); }
    .djh-spar-stage {
      position: relative; padding: 18px 20px 16px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.24); border-top: 2px solid var(--f-gold);
      background: rgba(251,248,241,.88); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; gap: 13px;
    }
    .djh-spar-stage::before, .djh-spar-stage::after {
      content: ""; position: absolute; width: 8px; height: 8px; pointer-events: none;
      border-color: var(--f-gold); border-style: solid; opacity: .55;
    }
    .djh-spar-stage::before { top: 4px; left: 4px; border-width: 1px 0 0 1px; }
    .djh-spar-stage::after { bottom: 4px; right: 4px; border-width: 0 1px 1px 0; }
    #djqln-hud-root[data-tone="warm"] .djh-spar-stage { background: rgba(246,236,214,.90); border-color: rgba(145,108,48,.26); }
    #djqln-hud-root[data-theme="dark"] .djh-spar-stage { background: rgba(16,20,25,.88); border-color: rgba(214,182,118,.20); border-top-color: var(--f-gold); }
    .djh-spar-meter {
      display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 14px;
    }
    .djh-spar-side { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .djh-spar-side.right { text-align: right; align-items: flex-end; }
    .djh-spar-side-lbl { font-size: 12.5px; font-weight: 600; letter-spacing: .12em; color: var(--f-ink); }
    .djh-spar-side .djh-spar-pwr { font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; color: #8c6622; line-height: 1.1; letter-spacing: .02em; }
    #djqln-hud-root[data-theme="dark"] .djh-spar-side .djh-spar-pwr { color: #f4d898; }
    .djh-spar-side.right .djh-spar-pwr { color: var(--f-red); }
    .djh-spar-side-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
    .djh-spar-side.right .djh-spar-side-tags { justify-content: flex-end; }
    .djh-spar-tag {
      font-size: 10.5px; padding: 1px 6px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.24); color: var(--f-soft); background: rgba(154,120,58,.06);
    }
    .djh-spar-tag.red { border-color: rgba(186,62,56,.36); color: var(--f-red); background: var(--f-red-bg); }
    .djh-spar-tag.gold { border-color: var(--f-gold); color: #7e5918; background: rgba(196,158,84,.14); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-spar-tag.gold { color: #f4d898; }
    .djh-spar-vs { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
    .djh-spar-delta {
      min-width: 82px; padding: 5px 12px; border-radius: 2px; border: 1px solid var(--f-gold);
      font-size: 13.5px; font-weight: 700; font-variant-numeric: tabular-nums; color: #7e5918;
      background: rgba(196,158,84,.12); letter-spacing: .06em;
    }
    #djqln-hud-root[data-theme="dark"] .djh-spar-delta { color: #f4d898; background: rgba(214,182,118,.14); }
    .djh-spar-delta.red { border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg); }
    .djh-spar-tug {
      position: relative; height: 7px; border-radius: 99px; overflow: hidden;
      display: flex; background: rgba(154,120,58,.12);
    }
    .djh-spar-tug-a {
      height: 100%; background: linear-gradient(90deg, rgba(168,129,60,.55), var(--f-gold));
      transition: width .28s ease;
    }
    .djh-spar-tug-b {
      height: 100%; flex: 1; background: linear-gradient(90deg, var(--f-red), rgba(165,52,46,.55));
    }
    .djh-spar-tug-mid {
      position: absolute; left: 50%; top: 50%; width: 7px; height: 7px;
      transform: translate(-50%,-50%) rotate(45deg);
      background: var(--f-paper); border: 1.5px solid var(--f-gold); z-index: 2;
    }
    .djh-spar-verdict {
      display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      padding: 9px 12px; border-left: 2.5px solid var(--f-gold); background: rgba(154,120,58,.05);
      font-size: 12.5px; line-height: 1.7; color: var(--f-ink);
    }
    #djqln-hud-root[data-theme="dark"] .djh-spar-verdict { background: rgba(255,255,255,.028); }
    .djh-spar-verdict.red { border-left-color: var(--f-red); }
    .djh-spar-math {
      padding: 10px 12px; border-top: 1px dashed var(--f-line);
      font-size: 11.5px; color: var(--f-soft); line-height: 1.75;
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 16px;
    }
    .djh-spar-ctrl-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 8px 12px; flex-wrap: wrap;
      padding: 10px 14px; border-radius: 2px; border: 1px solid rgba(154,120,58,.15);
      background: rgba(251,248,241,.80); backdrop-filter: blur(8px);
    }
    #djqln-hud-root[data-tone="warm"] .djh-spar-ctrl-bar { background: rgba(246,236,214,.82); }
    #djqln-hud-root[data-theme="dark"] .djh-spar-ctrl-bar { background: rgba(16,20,25,.82); border-color: rgba(255,255,255,.07); }
    .djh-spar-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    .djh-spar-box {
      padding: 14px 16px; border-radius: 2px; border: 1px solid rgba(154,120,58,.16);
      background: rgba(251,248,241,.86); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; gap: 11px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-spar-box { background: rgba(246,236,214,.88); border-color: rgba(145,108,48,.18); }
    #djqln-hud-root[data-theme="dark"] .djh-spar-box { background: rgba(16,20,25,.86); border-color: rgba(255,255,255,.08); }
    .djh-spar-box-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      padding-bottom: 9px; border-bottom: 1px solid var(--f-line);
    }
    .djh-spar-roster { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .djh-spar-member {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
      padding: 4px 9px; border-radius: 2px; border: 1px solid rgba(154,120,58,.18);
      background: transparent; color: var(--f-soft); font-family: var(--f-serif); font-size: 11.5px;
      transition: all .15s;
    }
    .djh-spar-member:hover { border-color: var(--f-gold); color: var(--f-ink); }
    .djh-spar-member.on {
      border-color: var(--f-gold); background: rgba(196,158,84,.16); color: #6e4e16; font-weight: 600;
    }
    #djqln-hud-root[data-theme="dark"] .djh-spar-member.on { color: #f5dfb0; background: rgba(214,182,118,.16); }
    .djh-spar-member-rm {
      margin-left: 2px; font-style: normal; opacity: .65; padding: 0 2px; font-size: 12px;
    }
    .djh-spar-member-rm:hover { opacity: 1; color: var(--f-red); }
    .djh-spar-adv-toggle {
      appearance: none; cursor: pointer; width: 100%; text-align: left;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 7px 0 2px; margin-top: 2px; border: none; border-top: 1px dashed var(--f-line);
      background: transparent; color: var(--f-soft); font-family: var(--f-serif); font-size: 11.5px; letter-spacing: .08em;
      transition: color .15s;
    }
    .djh-spar-adv-toggle:hover { color: var(--f-gold); }
    .djh-spar-adv-sum { font-size: 11px; color: var(--f-mute); letter-spacing: .04em; }
    .djh-spar-adv-body { display: flex; flex-direction: column; gap: 9px; padding-top: 4px; }
    .djh-spar-row2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .djh-spar-check { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--f-soft); cursor: pointer; user-select: none; }
    .djh-spar-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    #djqln-hud-root.is-compact .djh-spar-grid,
    #djqln-hud-root.is-compact .djh-spar-math,
    #djqln-hud-root.is-compact .djh-beast-bars,
    #djqln-hud-root.is-compact .djh-beast-specs { grid-template-columns: minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-sect-type-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    @media (max-width: 720px) {
      .djh-spar-grid, .djh-spar-math, .djh-beast-bars, .djh-beast-specs { grid-template-columns: minmax(0, 1fr); }
      .djh-spar-meter { grid-template-columns: 1fr; text-align: left; }
      .djh-spar-side.right { text-align: left; align-items: flex-start; }
      .djh-spar-side.right .djh-spar-side-tags { justify-content: flex-start; }
      .djh-sect-type-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }

    #djqln-hud-root.is-compact .djh-craft-pillars,
    #djqln-hud-root.is-compact .djh-craft-split,
    #djqln-hud-root.is-compact .djh-bounty-grid,
    #djqln-hud-root.is-compact .djh-goods-grid,
    #djqln-hud-root.is-compact .djh-fac-grid { grid-template-columns: minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-craft-tiers { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    #djqln-hud-root.is-compact .djh-map-stage { min-height: 220px; }
    #djqln-hud-root.is-compact .djh-pin { font-size: 13px; letter-spacing: .16em; padding: 3px 4px; gap: 4px; }
    #djqln-hud-root.is-compact .djh-pin-dot { width: 5px; height: 5px; }
    @media (max-width: 640px) {
      .djh-craft-pillars, .djh-craft-split, .djh-bounty-grid, .djh-goods-grid, .djh-fac-grid { grid-template-columns: minmax(0, 1fr); }
      .djh-craft-tiers { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .djh-map-stage { min-height: 220px; }
      .djh-pin { font-size: 13px; letter-spacing: .16em; padding: 3px 4px; gap: 4px; }
      .djh-pin-dot { width: 5px; height: 5px; }
    }

    /* Casino */
    .djh-2col { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 26px; }
    .djh-dice-row { display: flex; justify-content: center; gap: 14px; margin: 16px 0; }
    .djh-die {
      width: 48px; height: 48px; border-radius: 6px;
      background: linear-gradient(145deg,#fffdf8,#eae0ca);
      border: 1px solid var(--f-gold); color: #1a242b;
      display: flex; align-items: center; justify-content: center;
      font-size: 28px; box-shadow: 0 4px 12px rgba(20,28,34,.12);
    }
    .djh-die.red { color: #a5342e; }
    .djh-input, .djh-select {
      padding: 7px 2px; border: none; border-bottom: 1px solid var(--f-hair); border-radius: 0;
      background: transparent; color: var(--f-ink); font-family: var(--f-serif); font-size: 13px; outline: none;
      transition: border-color .16s;
    }
    .djh-input:focus, .djh-select:focus { border-bottom-color: var(--f-cel); }
    .djh-select option { background: var(--f-paper); color: var(--f-ink); }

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
      .djh-back { padding: 0; align-items: stretch; justify-content: stretch; }
      .djh-folio {
        width: 100%; max-width: 100%; height: 100%; max-height: 100%;
        border-radius: 0 !important; border: none;
        grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr);
      }
      .djh-spine {
        padding: calc(8px + env(safe-area-inset-top, 0px)) 10px 8px;
        border-right: none; border-bottom: 1px solid rgba(184,148,79,.22);
      }
      .djh-sp-top { display: none; }
      .djh-nav {
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
        padding: 0; gap: 2px; overflow: visible;
      }
      .djh-nav-btn {
        justify-content: center; padding: 8px 4px; border-left: none;
        border-bottom: 2px solid transparent; white-space: nowrap;
        font-size: 12.5px; letter-spacing: .06em; gap: 4px;
      }
      .djh-nav-btn.active { border-bottom-color: #c94e47; border-left-color: transparent; }
      .djh-sp-foot {
        padding: 8px 0 0; gap: 4px; flex-wrap: wrap; justify-content: space-between;
      }
      .djh-sp-act { padding: 5px 8px; font-size: 12px; letter-spacing: .06em; }
      .djh-main {
        padding: 14px 14px calc(26px + env(safe-area-inset-bottom, 0px));
        -webkit-overflow-scrolling: touch; overflow-x: hidden;
      }
      .djh-stat-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .djh-vitals, .djh-npc-grid, .djh-2col { grid-template-columns: minmax(0, 1fr); }
      .djh-cal-item { grid-template-columns: minmax(0, 1fr); gap: 4px; }
      .djh-orb-seal { width: 44px; height: 44px; }
      .djh-orb-glyph { font-size: 11px; }
      .djh-orb-cord { height: 11px; }
      .djh-orb-tip { display: none; }
    }

    /* Bottom Status Dock (3A Obsidian Strip: Vermilion Seal + Flowing Red-Ink HP & Gold-Cyan Qi + Casket Trigger) */
    .djh-dock-wrap {
      position: fixed; left: 50%; bottom: max(10px, env(safe-area-inset-bottom, 0px)); transform: translateX(-50%);
      z-index: 2147483001; pointer-events: auto;
      width: min(96vw, 980px);
      display: flex; align-items: center; justify-content: center;
    }
    .djh-dock {
      position: relative;
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: nowrap;
      width: 100%; min-height: 44px;
      padding: 5px 14px 5px 14px;
      border-radius: 4px !important;
      background: var(--f-dock-bg);
      backdrop-filter: blur(10px);
      border: 1px solid var(--f-dock-border);
      box-shadow: var(--f-dock-shadow);
      color: var(--f-dock-ink); cursor: pointer; user-select: none; touch-action: manipulation;
      transition: background .25s ease, color .25s ease, border-color .2s ease;
      overflow: hidden;
    }
    .djh-dock::before {
      content: ""; position: absolute; left: 0; right: 0; top: 0; height: 1px; pointer-events: none; z-index: 3;
      background: linear-gradient(90deg, transparent 0%, rgba(214,182,118,.58) 18%, rgba(214,182,118,.58) 82%, transparent 100%);
    }
    .djh-dock-bg, .djh-dock-veil { display: none; }
    .djh-dock:hover { border-color: rgba(214,182,118,.62); }
    .djh-dock-left, .djh-dock-right { position: relative; z-index: 2; }
    .djh-dock-left { display: flex; align-items: center; gap: 11px; min-width: 0; flex: 1; overflow: hidden; }
    .djh-dock-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .djh-dock-seal {
      display: inline-grid; grid-template-columns: 1fr 1fr; place-items: center;
      width: 24px; height: 24px; flex-shrink: 0; border-radius: 2px;
      border: 1px solid var(--f-dock-seal-ink); background: var(--f-dock-seal-bg);
      color: var(--f-dock-seal-ink); font-size: 9px; line-height: 1; font-weight: 700;
      box-shadow: inset 0 0 0 1px rgba(196,74,66,.18);
    }
    .djh-dock-identity { display: inline-flex; align-items: baseline; gap: 5px; white-space: nowrap; }
    .djh-dock-name { font-size: 13.5px; font-weight: 600; letter-spacing: .12em; color: var(--f-dock-ink); }
    .djh-dock-dot { color: var(--f-gold); font-size: 11px; opacity: .75; }
    .djh-dock-realm { font-size: 12.5px; font-weight: 600; letter-spacing: .08em; color: var(--f-dock-realm); white-space: nowrap; }
    .djh-dock-sep { width: 1px; height: 15px; background: var(--f-dock-border); flex-shrink: 0; }
    .djh-dock-bars { display: inline-flex; align-items: center; gap: 14px; }
    .djh-dock-bar { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; letter-spacing: .1em; color: var(--f-dock-soft); white-space: nowrap; }
    .djh-dock-bar b { color: var(--f-dock-ink); font-weight: 500; font-size: 11px; font-variant-numeric: tabular-nums; opacity: .82; }
    .djh-dock-flow { position: relative; display: inline-block; width: 92px; height: 18px; vertical-align: middle; flex-shrink: 0; }
    .djh-dock-flow svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: visible; }
    .djh-dock-flow .djh-rail-line { stroke: var(--f-dock-rail); }
    .djh-dock-flow-clip { position: absolute; inset: 0; overflow: hidden; transition: width .35s ease; }
    .djh-dock-flow-clip svg { width: 92px; height: 18px; }
    .djh-dock-plot {
      font-size: 11px; padding: 1px 8px; border-radius: 2px; white-space: nowrap;
      border: 1px solid var(--f-cel); color: var(--f-cel); background: var(--f-cel-bg);
      max-width: 140px; overflow: hidden; text-overflow: ellipsis; letter-spacing: .08em;
    }
    .djh-dock-plot.active { border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg); font-weight: 600; }
    .djh-dock-loc { font-size: 11.5px; color: var(--f-dock-mute); white-space: nowrap; letter-spacing: .06em; }
    .djh-dock-btn {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
      border: 1px solid var(--f-dock-border);
      background: var(--f-dock-btn-bg); color: var(--f-dock-ink); border-radius: 3px;
      padding: 4px 10px; font-family: var(--f-serif); font-size: 11.5px; letter-spacing: .1em; white-space: nowrap;
      min-height: 28px; transition: all .16s;
    }
    .djh-dock-btn:hover { background: var(--f-dock-btn-hover); border-color: var(--f-gold); color: var(--f-dock-ink); }
    .djh-dock-btn.primary { border-color: var(--f-gold); color: var(--f-dock-btn-pri-ink); background: var(--f-dock-btn-pri-bg); font-weight: 600; }
    .djh-dock-btn.primary:hover { filter: brightness(1.06); }
    .djh-dock-btn svg { width: 14px; height: 14px; flex-shrink: 0; }
    .djh-dock-mini {
      display: none; appearance: none; cursor: pointer; width: 100%;
      padding: 5px 14px; border-radius: 0 !important;
      background: var(--f-dock-bg); border: none;
      border-top: 1px solid var(--f-dock-border); border-bottom: 1px solid var(--f-dock-border);
      color: var(--f-dock-ink); font-family: var(--f-serif); font-size: 11.5px; letter-spacing: .2em;
      justify-content: center; align-items: center; gap: 8px; min-height: 28px;
      box-shadow: var(--f-dock-shadow); transition: background .25s, color .25s, border-color .25s;
    }
    .djh-dock-mini:hover { color: var(--f-gold); }
    .djh-dock-wrap.collapsed .djh-dock { display: none; }
    .djh-dock-wrap.collapsed .djh-dock-mini { display: flex; }

    @keyframes djhDrawerRise {
      from { transform: translateY(28px); opacity: .76; }
      to { transform: translateY(0); opacity: 1; }
    }
    .djh-drawer-back {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 2147483004;
      background: rgba(5, 9, 13, 0.54); backdrop-filter: blur(5px);
      display: none; align-items: flex-end; justify-content: center; padding: 0;
      pointer-events: auto; overflow: hidden;
    }
    .djh-drawer-back.open { display: flex; }
    .djh-drawer-back.open .djh-drawer { animation: djhDrawerRise .22s cubic-bezier(.22,1,.36,1); }
    .djh-drawer {
      position: relative;
      width: min(1140px, 100%); max-width: 100%; height: min(84vh, 740px); max-height: 92vh;
      background: var(--f-paper); border: 1px solid var(--f-gold-l); border-bottom: none;
      border-radius: 12px 12px 0 0 !important; overflow: hidden;
      display: flex; flex-direction: column; min-width: 0; flex-shrink: 0;
      box-shadow: 0 -18px 56px rgba(2, 6, 10, 0.42), inset 0 1px 0 rgba(214,182,118,.28);
      color: var(--f-ink);
    }
    .djh-drawer::before, .djh-drawer::after {
      content: ""; position: absolute; width: 12px; height: 12px; pointer-events: none; z-index: 12;
      border-color: var(--f-gold); border-style: solid; opacity: .62;
    }
    .djh-drawer::before { top: 8px; left: 10px; border-width: 1px 0 0 1px; }
    .djh-drawer::after { top: 8px; right: 10px; border-width: 1px 1px 0 0; }
    .djh-dr-grab {
      display: flex; align-items: center; justify-content: center;
      padding: 8px 0 2px; cursor: pointer; flex-shrink: 0;
    }
    .djh-dr-grab i {
      display: block; width: 42px; height: 4px; border-radius: 99px;
      background: var(--f-gold-l); opacity: .65; transition: opacity .18s, width .18s;
    }
    .djh-dr-grab:hover i { opacity: 1; width: 56px; }
    .djh-dr-head {
      position: relative; overflow: hidden; flex-shrink: 0;
      display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px;
      padding: 6px 28px 0; background: transparent; border-bottom: 1px solid var(--f-hair);
    }
    .djh-dr-brand {
      font-size: 13.5px; letter-spacing: .24em; font-weight: 600; color: var(--f-soft);
      padding-bottom: 6px; white-space: nowrap;
    }
    .djh-dr-head-bg, .djh-dr-head-veil { display: none; }
    .djh-dr-tabs, .djh-dr-acts { position: relative; z-index: 2; }
    .djh-dr-tabs { display: flex; align-items: stretch; justify-content: center; gap: 6px; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
    .djh-dr-tabs::-webkit-scrollbar { display: none; }
    .djh-dr-tab {
      position: relative; appearance: none; cursor: pointer; border: none; background: transparent;
      color: var(--f-mute); font-family: var(--f-serif); font-size: 14px; letter-spacing: .18em;
      padding: 12px 16px 13px; min-height: 44px; white-space: nowrap; transition: color .18s;
    }
    .djh-dr-tab::before {
      content: ""; position: absolute; right: -3px; top: 34%; bottom: 34%; width: 1px; background: var(--f-line);
    }
    .djh-dr-tab:last-child::before { display: none; }
    .djh-dr-tab:hover { color: var(--f-ink); }
    .djh-dr-tab.active { color: var(--f-ink); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-dr-tab.active { color: #f4e1b6; }
    .djh-dr-tab.active::after {
      content: ""; position: absolute; left: 10px; right: 10px; bottom: 0; height: 2px;
      background: linear-gradient(90deg, transparent, var(--f-gold), transparent);
      box-shadow: 0 0 8px var(--f-gold-l);
    }
    .djh-dr-tab.active .djh-tab-dot { display: inline-block; }
    .djh-tab-dot {
      display: none; width: 5px; height: 5px; border-radius: 50%; margin-left: 5px; vertical-align: super;
      background: var(--f-red); box-shadow: 0 0 6px var(--f-red);
    }
    .djh-dr-acts { display: flex; align-items: center; justify-content: flex-end; gap: 6px; padding-bottom: 6px; }
    .djh-dr-body {
      flex: 1; min-width: 0; max-width: 100%; overflow-y: auto; overflow-x: hidden;
      padding: 20px 32px calc(26px + env(safe-area-inset-bottom, 0px));
      -webkit-overflow-scrolling: touch; display: flex; flex-direction: column;
    }
    .djh-dr-body.is-npc-stage { padding: 0; overflow: hidden; }
    .djh-dr-body.is-meridian-stage { padding: 0; overflow-y: auto; background: #f4efe4; }
    #djqln-hud-root[data-tone="warm"] .djh-dr-body.is-meridian-stage { background: #efe4ce; }
    #djqln-hud-root[data-theme="dark"] .djh-dr-body.is-meridian-stage { background: #161410; }

