  const STORY_FONTS = {
    serif: '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif',
    kai: '"LXGW WenKai Screen","LXGW WenKai","Kaiti SC","STKaiti","KaiTi","BiauKai",serif',
    xiaowei: '"ZCOOL XiaoWei","FangSong","STFangsong","Noto Serif SC",serif',
    sans: '"Noto Sans SC","Source Han Sans SC","PingFang SC","Microsoft YaHei",sans-serif',
    sys: 'system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'
  };
  const FONT_META = [
    ['serif', '思源宋体', '宋版古籍 · 经典耐读'],
    ['kai', '霞鹜文楷', '温润楷韵 · 书卷护眼'],
    ['xiaowei', '小薇仿宋', '纤雅刻本 · 偏古韵'],
    ['sans', '思源黑体', '现代清晰 · 手机利落'],
    ['sys', '系统默认', '跟随本机原生字体']
  ];

  const NIGHT_ART_PRESETS = {
    candle: { label: '暗烛角窗', inv: 0, bri: 46, con: 116, sat: 72, sep: 26, op: 88 },
    silver: { label: '月下银墨', inv: 90, bri: 96, con: 106, sat: 78, sep: 8, op: 68 },
    mist: { label: '素月轻纹', inv: 92, bri: 90, con: 104, sat: 64, sep: 10, op: 44 }
  };

  function getNightArtCfg() {
    const def = NIGHT_ART_PRESETS.candle;
    const c = (ui && ui.nightArt && typeof ui.nightArt === 'object') ? ui.nightArt : def;
    return {
      preset: typeof c.preset === 'string' ? c.preset : 'candle',
      inv: Math.max(0, Math.min(100, Number.isFinite(Number(c.inv)) ? Number(c.inv) : def.inv)),
      bri: Math.max(25, Math.min(130, Number.isFinite(Number(c.bri)) ? Number(c.bri) : def.bri)),
      con: Math.max(80, Math.min(150, Number.isFinite(Number(c.con)) ? Number(c.con) : def.con)),
      sat: Math.max(0, Math.min(130, Number.isFinite(Number(c.sat)) ? Number(c.sat) : def.sat)),
      sep: Math.max(0, Math.min(60, Number.isFinite(Number(c.sep)) ? Number(c.sep) : def.sep)),
      op: Math.max(15, Math.min(100, Number.isFinite(Number(c.op)) ? Number(c.op) : def.op))
    };
  }

  function applyNightArtVars(de) {
    const el = de || hostDoc.documentElement;
    if (!el || ui.storyTone !== 'night') return;
    const set = (k, v) => el.style.setProperty(k, v);
    const cfg = getNightArtCfg();
    const parts = [];
    if (cfg.inv > 0) {
      parts.push(`invert(${(cfg.inv / 100).toFixed(2)})`);
      parts.push('hue-rotate(180deg)');
    }
    if (cfg.sep > 0) parts.push(`sepia(${(cfg.sep / 100).toFixed(2)})`);
    parts.push(`brightness(${(cfg.bri / 100).toFixed(2)})`);
    parts.push(`contrast(${(cfg.con / 100).toFixed(2)})`);
    parts.push(`saturate(${(cfg.sat / 100).toFixed(2)})`);
    const filterStr = parts.join(' ');
    const opStr = (cfg.op / 100).toFixed(2);
    const isInverted = cfg.inv >= 40;
    const blendStr = isInverted ? 'lighten' : 'normal';

    set('--dj-card-bt-filter', filterStr);
    set('--dj-cb-img-filter', filterStr);
    set('--dj-card-art-op', opStr);
    set('--dj-sc-art-op', opStr);
    set('--dj-card-art-blend', blendStr);
    set('--dj-sc-art-blend', blendStr);

    if (isInverted) {
      set('--dj-sc-veil', 'linear-gradient(92deg,#181715 0%,rgba(24,23,21,.92) 48%,rgba(24,23,21,.40) 78%,rgba(24,23,21,.08) 100%)');
      set('--dj-cb-veil', 'linear-gradient(92deg,#181715 0%,rgba(24,23,21,.90) 46%,rgba(24,23,21,.34) 78%,rgba(24,23,21,.06) 100%)');
      set('--dj-rm-veil', 'linear-gradient(90deg,#181715 0%,rgba(24,23,21,.84) 22%,rgba(24,23,21,.22) 60%,rgba(24,23,21,0) 100%)');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(24,23,21,.36) 0%,rgba(24,23,21,.76) 52%,rgba(24,23,21,.94) 100%)');
    } else {
      const candleVeil = 'radial-gradient(ellipse 46% 80% at 86% 62%, rgba(25,23,20,.12) 0%, rgba(24,23,21,.64) 48%, rgba(24,23,21,.96) 76%, #181715 100%)';
      set('--dj-sc-veil', candleVeil);
      set('--dj-cb-veil', candleVeil);
      set('--dj-rm-veil', 'linear-gradient(90deg,#181715 0%,rgba(24,23,21,.92) 22%,rgba(24,23,21,.42) 60%,rgba(24,23,21,.22) 100%)');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(24,23,21,.40) 0%,rgba(24,23,21,.78) 54%,rgba(24,23,21,.95) 100%)');
    }
    try { localStorage.setItem('djqln_night_art_cfg', JSON.stringify(cfg)); } catch (_) {}
  }

  function applyStoryPrefs() {
    const de = hostDoc.documentElement;
    if (!de) return;
    const set = (k, v) => de.style.setProperty(k, v);
    set('--dj-story-font', STORY_FONTS[ui.storyFont] || STORY_FONTS.serif);
    set('--dj-story-fs', ui.storyFs);
    set('--dj-story-lh', ui.storyLh);
    de.setAttribute('data-dj-font', ui.storyFont);
    de.setAttribute('data-dj-fs', ui.storyFs);
    de.setAttribute('data-dj-lh', ui.storyLh);
    de.setAttribute('data-dj-tone', ui.storyTone);
    de.setAttribute('data-dj-24h', ui.show24hTime ? '1' : '0');
    de.setAttribute('data-dj-ava-layout', ui.avatarLayout || 'standard');

    if (ui.storyTone === 'warm') {
      set('--dj-color-scheme', 'only light');
      set('--dj-sc-art-blend', 'multiply');
      set('--dj-sc-art-op', '.74');
      set('--dj-card-art-blend', 'normal');
      set('--dj-card-art-op', '.92');
      set('--dj-card-shadow', '0 10px 26px rgba(42,33,22,.12)');
      set('--dj-sl-art-filter', 'sepia(.16)');
      set('--dj-sl-art-op', '.96');
      set('--dj-emblem-filter', 'none');
      set('--dj-story-bg', 'linear-gradient(180deg,#f3e7cc 0%,#e9dab7 100%)');
      set('--dj-story-ink', '#2a2116');
      set('--dj-story-quote', '#5c3818');
      set('--dj-story-shadow', '0 10px 28px rgba(42,33,22,.16), 0 2px 8px rgba(42,33,22,.08)');
      set('--dj-card-bg', 'linear-gradient(155deg,#f0e3c6 0%,#e4d3ae 100%)');
      set('--dj-card-bd', 'rgba(154,119,58,.46)');
      set('--dj-sc-veil', 'linear-gradient(95deg,rgba(240,227,198,.94) 0%,rgba(240,227,198,.80) 54%,rgba(240,227,198,.26) 100%)');
      set('--dj-rm-veil', 'linear-gradient(90deg,rgba(240,227,198,1) 0%,rgba(240,227,198,.86) 20%,rgba(240,227,198,.18) 56%,rgba(240,227,198,0) 100%)');
      set('--dj-sl-veil', 'linear-gradient(96deg,rgba(240,227,198,.90) 0%,rgba(240,227,198,.72) 26%,rgba(240,227,198,.18) 50%,rgba(240,227,198,0) 70%)');
      set('--dj-sl-txt-shadow', '0 1px 8px rgba(240,227,198,.85)');
      set('--dj-card-surface', 'rgba(249,240,220,.78)');
      set('--dj-card-gain-bg', 'rgba(246,232,208,.86)');
      set('--dj-card-code-bg', 'rgba(42,33,22,.07)');
      set('--dj-card-ink', '#261d12');
      set('--dj-card-soft', '#433524');
      set('--dj-card-mute', '#77664e');
      set('--dj-card-line', 'rgba(154,119,58,.42)');
      set('--dj-card-cel', '#2b575b');
      set('--dj-card-gold', '#9a7436');
      set('--dj-card-red', '#9b2f2a');
      set('--dj-chop-red-bg', '#9b2f2a');
      set('--dj-chop-red-ink', '#faf5ea');
      set('--dj-chop-red-bd', 'rgba(255,245,230,.28)');
      set('--dj-chop-cel-bg', '#2b575b');
      set('--dj-chop-cel-ink', '#faf5ea');
      set('--dj-chop-cel-bd', 'rgba(255,245,230,.24)');
      set('--dj-stamp-bg', 'rgba(155,47,42,.08)');
      set('--dj-stamp-ink', '#9b2f2a');
      set('--dj-stamp-bd', 'rgba(155,47,42,.55)');
      set('--dj-stamp-cel-bg', 'rgba(43,87,91,.09)');
      set('--dj-stamp-cel-ink', '#2b575b');
      set('--dj-stamp-cel-bd', 'rgba(43,87,91,.50)');
      set('--dj-subtag-bg', 'rgba(155,47,42,.08)');
      set('--dj-subtag-ink', '#9b2f2a');
      set('--dj-subtag-bd', 'rgba(155,47,42,.45)');
      set('--dj-bar-cel', '#2b575b');
      set('--dj-bar-red', '#9b2f2a');
      set('--dj-bar-grad', 'linear-gradient(180deg,#2b575b,#9b2f2a)');
      set('--dj-bar-grad-rm', 'linear-gradient(180deg,#2b575b,#9a7436)');
      set('--dj-res-bg', 'rgba(155,47,42,.07)');
      set('--dj-res-ink', '#9b2f2a');
      set('--dj-card-gz-bg', 'linear-gradient(155deg,#eddcb8 0%,#e2cc9f 62%,#d9be8b 100%)');
      set('--dj-card-gz-ink', '#261c12');
      set('--dj-card-gz-ring', 'rgba(240,226,196,.72)');
      set('--dj-card-gz-box', 'rgba(250,242,222,.56)');
      set('--dj-card-bt-bg', '#ece0c2');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(238,225,196,.55) 0%,rgba(238,225,196,.86) 55%,rgba(238,225,196,.95) 100%)');
      set('--dj-card-bt-filter', 'sepia(.16)');
      set('--dj-cb-veil', 'linear-gradient(96deg,rgba(240,227,198,.95) 0%,rgba(240,227,198,.82) 48%,rgba(240,227,198,.26) 100%)');
      set('--dj-cb-img-filter', 'sepia(.24) contrast(1.03)');
      set('--dj-cb-me-bg', 'rgba(43,87,91,.13)');
      set('--dj-cb-foe-bg', 'rgba(155,47,42,.13)');
      set('--dj-cb-med-bg', '#efe2c5');
      set('--dj-cb-slash-ink', '#2d2419');
      set('--dj-cb-cross-ink', 'rgba(45,36,25,.24)');
      set('--dj-dlg-bg', 'rgba(138,101,42,.10)');
      set('--dj-dlg-shadow', '0 3px 12px rgba(42,30,14,.09), inset 0 1px 0 rgba(255,248,232,.55)');
      set('--dj-dlg-inline-bg', 'transparent');
    } else if (ui.storyTone === 'night') {
      set('--dj-color-scheme', 'dark');
      set('--dj-story-bg', 'linear-gradient(180deg,#161513 0%,#121110 100%)');
      set('--dj-story-ink', '#ebe4d6');
      set('--dj-story-quote', '#cfb88c');
      set('--dj-story-shadow', '0 16px 40px rgba(0,0,0,.56), inset 0 0 0 1px rgba(218,198,165,.09)');
      set('--dj-card-bg', 'linear-gradient(155deg,#1b1a18 0%,#151412 100%)');
      set('--dj-card-bd', 'rgba(218,198,165,.15)');
      set('--dj-card-shadow', '0 12px 30px rgba(0,0,0,.46), inset 0 1px 0 rgba(255,244,220,.05)');
      set('--dj-sl-art-filter', 'brightness(.56) contrast(1.10) saturate(.84)');
      set('--dj-sl-art-op', '.92');
      set('--dj-sl-veil', 'linear-gradient(94deg,#181715 0%,rgba(24,23,21,.88) 34%,rgba(24,23,21,.44) 60%,rgba(24,23,21,.12) 86%,rgba(24,23,21,.04) 100%)');
      set('--dj-emblem-filter', 'brightness(.82) contrast(1.08) saturate(.92)');
      set('--dj-sl-txt-shadow', '0 1px 8px rgba(10,10,10,.85)');
      set('--dj-card-surface', 'rgba(255,255,255,.028)');
      set('--dj-card-gain-bg', 'rgba(255,255,255,.03)');
      set('--dj-card-code-bg', 'rgba(0,0,0,.38)');
      set('--dj-card-ink', '#ece5d8');
      set('--dj-card-soft', '#c6beb2');
      set('--dj-card-mute', '#8b847a');
      set('--dj-card-line', 'rgba(218,198,165,.11)');
      set('--dj-card-cel', '#8fb0ad');
      set('--dj-card-gold', '#cca96e');
      set('--dj-card-red', '#cf7d74');
      set('--dj-chop-red-bg', '#7a2e28');
      set('--dj-chop-red-ink', '#f0e4d7');
      set('--dj-chop-red-bd', 'transparent');
      set('--dj-chop-cel-bg', '#26464a');
      set('--dj-chop-cel-ink', '#d2e4e4');
      set('--dj-chop-cel-bd', 'transparent');
      set('--dj-stamp-bg', '#7a2e28');
      set('--dj-stamp-ink', '#f0e4d7');
      set('--dj-stamp-bd', 'transparent');
      set('--dj-stamp-cel-bg', '#26464a');
      set('--dj-stamp-cel-ink', '#d2e4e4');
      set('--dj-stamp-cel-bd', 'transparent');
      set('--dj-subtag-bg', 'rgba(218,198,165,.08)');
      set('--dj-subtag-ink', '#d4b888');
      set('--dj-subtag-bd', 'transparent');
      set('--dj-bar-cel', '#3c6b70');
      set('--dj-bar-red', '#9c3c34');
      set('--dj-bar-grad', 'linear-gradient(180deg,#3c6b70,#9c3c34)');
      set('--dj-bar-grad-rm', 'linear-gradient(180deg,#3c6b70,#b89658)');
      set('--dj-res-bg', 'rgba(255,255,255,.028)');
      set('--dj-res-ink', '#d8cfc2');
      set('--dj-card-gz-bg', 'linear-gradient(155deg,#1a1917 0%,#161513 62%,#131210 100%)');
      set('--dj-card-gz-ink', '#ece5d8');
      set('--dj-card-gz-ring', 'rgba(25,24,22,.85)');
      set('--dj-card-gz-box', 'rgba(255,255,255,.024)');
      set('--dj-card-bt-bg', '#191816');
      set('--dj-cb-me-bg', 'rgba(130,162,159,.11)');
      set('--dj-cb-foe-bg', 'rgba(176,104,96,.12)');
      set('--dj-cb-med-bg', '#191816');
      set('--dj-cb-slash-ink', '#d7bd8a');
      set('--dj-cb-cross-ink', 'rgba(215,189,138,.24)');
      set('--dj-dlg-bg', 'rgba(218,198,165,.055)');
      set('--dj-dlg-shadow', 'none');
      set('--dj-dlg-inline-bg', 'transparent');
      applyNightArtVars(de);
    } else {
      set('--dj-color-scheme', 'only light');
      set('--dj-sc-art-blend', 'multiply');
      set('--dj-sc-art-op', '.76');
      set('--dj-card-art-blend', 'normal');
      set('--dj-card-art-op', '.92');
      set('--dj-card-shadow', '0 10px 28px rgba(20,30,36,.11)');
      set('--dj-sl-art-filter', 'none');
      set('--dj-sl-art-op', '.96');
      set('--dj-emblem-filter', 'none');
      set('--dj-story-bg', 'linear-gradient(180deg,#f9f7f1 0%,#f3eee3 100%)');
      set('--dj-story-ink', '#1b2429');
      set('--dj-story-quote', '#21484c');
      set('--dj-story-shadow', '0 12px 32px rgba(18,26,32,.10), inset 0 1px 0 rgba(255,254,250,.92)');
      set('--dj-card-bg', 'linear-gradient(155deg,#f8f5ec 0%,#efe8da 100%)');
      set('--dj-card-bd', 'rgba(173,138,75,.42)');
      set('--dj-sc-veil', 'linear-gradient(95deg,rgba(249,246,238,.94) 0%,rgba(249,246,238,.80) 52%,rgba(249,246,238,.26) 100%)');
      set('--dj-rm-veil', 'linear-gradient(90deg,rgba(246,241,228,1) 0%,rgba(246,241,228,.86) 20%,rgba(246,241,228,.16) 56%,rgba(246,241,228,0) 100%)');
      set('--dj-sl-veil', 'linear-gradient(96deg,rgba(247,244,236,.90) 0%,rgba(247,244,236,.72) 26%,rgba(247,244,236,.18) 50%,rgba(247,244,236,0) 70%)');
      set('--dj-sl-txt-shadow', '0 1px 8px rgba(247,244,236,.88)');
      set('--dj-card-surface', 'rgba(255,254,250,.84)');
      set('--dj-card-gain-bg', 'rgba(255,250,245,.90)');
      set('--dj-card-code-bg', 'rgba(26,35,40,.05)');
      set('--dj-card-ink', '#1a2328');
      set('--dj-card-soft', '#37444b');
      set('--dj-card-mute', '#778186');
      set('--dj-card-line', 'rgba(173,138,75,.34)');
      set('--dj-card-cel', '#2a5b60');
      set('--dj-card-gold', '#ad8a4b');
      set('--dj-card-red', '#a9322c');
      set('--dj-chop-red-bg', '#a9322c');
      set('--dj-chop-red-ink', '#faf5ea');
      set('--dj-chop-red-bd', 'rgba(255,245,230,.28)');
      set('--dj-chop-cel-bg', '#2a5b60');
      set('--dj-chop-cel-ink', '#faf5ea');
      set('--dj-chop-cel-bd', 'rgba(255,245,230,.24)');
      set('--dj-stamp-bg', 'rgba(169,50,44,.08)');
      set('--dj-stamp-ink', '#a9322c');
      set('--dj-stamp-bd', 'rgba(169,50,44,.55)');
      set('--dj-stamp-cel-bg', 'rgba(42,91,96,.08)');
      set('--dj-stamp-cel-ink', '#2a5b60');
      set('--dj-stamp-cel-bd', 'rgba(42,91,96,.48)');
      set('--dj-subtag-bg', 'rgba(169,50,44,.08)');
      set('--dj-subtag-ink', '#a9322c');
      set('--dj-subtag-bd', 'rgba(169,50,44,.45)');
      set('--dj-bar-cel', '#2a5b60');
      set('--dj-bar-red', '#a9322c');
      set('--dj-bar-grad', 'linear-gradient(180deg,#2a5b60,#a9322c)');
      set('--dj-bar-grad-rm', 'linear-gradient(180deg,#2a5b60,#ad8a4b)');
      set('--dj-res-bg', 'rgba(169,50,44,.07)');
      set('--dj-res-ink', '#a9322c');
      set('--dj-card-gz-bg', 'linear-gradient(155deg,#f5eedb 0%,#ebe0c3 62%,#e3d3ae 100%)');
      set('--dj-card-gz-ink', '#251e16');
      set('--dj-card-gz-ring', 'rgba(245,238,219,.78)');
      set('--dj-card-gz-box', 'rgba(255,252,243,.58)');
      set('--dj-card-bt-bg', '#f6f2e8');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(247,243,234,.54) 0%,rgba(247,243,234,.86) 55%,rgba(247,243,234,.96) 100%)');
      set('--dj-card-bt-filter', 'none');
      set('--dj-cb-veil', 'linear-gradient(96deg,rgba(249,245,236,.95) 0%,rgba(249,245,236,.82) 48%,rgba(249,245,236,.24) 100%)');
      set('--dj-cb-img-filter', 'none');
      set('--dj-cb-me-bg', 'rgba(42,91,96,.13)');
      set('--dj-cb-foe-bg', 'rgba(165,48,42,.12)');
      set('--dj-cb-med-bg', '#f6f1e6');
      set('--dj-cb-slash-ink', '#222b31');
      set('--dj-cb-cross-ink', 'rgba(34,43,49,.22)');
      set('--dj-dlg-bg', 'rgba(42,91,96,.065)');
      set('--dj-dlg-shadow', 'none');
      set('--dj-dlg-inline-bg', 'transparent');
    }

    const hudTheme = ui.storyTone === 'night' ? 'dark' : 'light';
    const toneName = ui.storyTone === 'night' ? '玄墨' : (ui.storyTone === 'warm' ? '暖笺' : '素宣');
    root.setAttribute('data-theme', hudTheme);
    root.setAttribute('data-tone', ui.storyTone);
    const applyScheme = (el) => {
      if (!el || !el.style) return;
      el.style.colorScheme = hudTheme === 'dark' ? 'dark' : 'light';
      if (hudTheme !== 'dark') {
        try { el.style.colorScheme = 'only light'; } catch (_) {}
      }
    };
    applyScheme(hudHost);
    applyScheme(root);
    if (dockRoot) {
      dockRoot.setAttribute('data-theme', hudTheme);
      dockRoot.setAttribute('data-tone', ui.storyTone);
      applyScheme(dockHostEl);
      applyScheme(dockRoot);
    }
    const tBtn = $id('djhTheme');
    if (tBtn) tBtn.textContent = toneName;
    const dToneBtn = $id('djhDockToneBtn');
    if (dToneBtn) dToneBtn.textContent = toneName;
    const drToneBtn = $id('djhDrTone');
    if (drToneBtn) drToneBtn.textContent = toneName;
    const fwToneBtn = $id('djhFwThemeBtn');
    if (fwToneBtn) fwToneBtn.textContent = toneName;

    try {
      localStorage.setItem('djqln_story_font', ui.storyFont);
      localStorage.setItem('djqln_story_fs', ui.storyFs);
      localStorage.setItem('djqln_story_lh', ui.storyLh);
      localStorage.setItem('djqln_story_tone', ui.storyTone);
      localStorage.setItem('djqln_theme', hudTheme);
      localStorage.setItem('djqln_show_24h', ui.show24hTime ? '1' : '0');
    } catch (e) {}
    if (typeof decorateSceneHeaders === 'function') decorateSceneHeaders();
  }

  const KE_CN = ['', '一', '二', '三', '四', '五', '六', '七', '八'];
  const SHICHEN_BASE_HOUR = { 子: 23, 丑: 1, 寅: 3, 卯: 5, 辰: 7, 巳: 9, 午: 11, 未: 13, 申: 15, 酉: 17, 戌: 19, 亥: 21 };
  const KE_VAL_MAP = { '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8 };

  function calcShichen24h(sc, keToken) {
    if (!(sc in SHICHEN_BASE_HOUR)) return '';
    const baseH = SHICHEN_BASE_HOUR[sc];
    const pad = (n) => String(n).padStart(2, '0');
    if (keToken == null || keToken === '') {
      return `${pad(baseH)}:00～${pad((baseH + 2) % 24)}:00`;
    }
    const tk = String(keToken).trim();
    if (tk === '初') return `${pad(baseH)}:00`;
    if (tk === '正') return `${pad((baseH + 1) % 24)}:00`;
    if (tk === '末') return `${pad((baseH + 1) % 24)}:45`;
    const k = KE_VAL_MAP[tk] || (Number.isFinite(Number(tk)) ? Math.max(1, Math.min(8, Math.round(Number(tk)))) : 0);
    if (!k) return `${pad(baseH)}:00～${pad((baseH + 2) % 24)}:00`;
    const mins = (baseH * 60 + k * 15) % 1440;
    return `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
  }

  function extractSceneDate24h(rawDateText) {
    const s = String(rawDateText || '').trim();
    if (!s || /\(\s*\d{1,2}:\d{2}/.test(s) || /（\s*\d{1,2}:\d{2}/.test(s)) return '';
    const m = s.match(/([子丑寅卯辰巳午未申酉戌亥])(?:时(?:([一二两三四五六七八1-8])刻|([初正末]))|([一二两三四五六七八1-8])刻|([初正末])|时)/);
    if (!m) return '';
    return calcShichen24h(m[1], m[2] || m[3] || m[4] || m[5] || '');
  }

  function formatShichenLabelWithKe(t) {
    const sc = (t && t.时辰) || '辰';
    const rawKe = t && t.刻 != null ? Number(t.刻) : 0;
    const ke = Number.isFinite(rawKe) && rawKe >= 1 && rawKe <= 8 ? Math.round(rawKe) : 0;
    const base = ke ? `${sc}时${KE_CN[ke]}刻` : `${sc}时`;
    if (!ui.show24hTime) return base;
    const h24 = calcShichen24h(sc, ke || '');
    return h24 ? `${base}（${h24}）` : base;
  }

  function decorateSceneHeaders() {
    try {
      const nodes = hostDoc.querySelectorAll('.dj-sc-card .dj-sc-date, .custom-dj-sc-card .custom-dj-sc-date');
      nodes.forEach((el) => {
        const oldBadge = el.querySelector('.dj-sc-24h, .custom-dj-sc-24h');
        if (!ui.show24hTime) {
          if (oldBadge) oldBadge.remove();
          return;
        }
        const clone = el.cloneNode(true);
        clone.querySelectorAll('.dj-sc-24h, .custom-dj-sc-24h').forEach((n) => n.remove());
        const baseText = (clone.textContent || '').trim();
        const h24 = extractSceneDate24h(baseText);
        if (!h24) return;
        const label = `（${h24}）`;
        if (oldBadge) {
          if (oldBadge.textContent !== label) oldBadge.textContent = label;
          return;
        }
        const span = hostDoc.createElement('span');
        span.className = 'dj-sc-24h custom-dj-sc-24h';
        span.textContent = label;
        el.appendChild(span);
      });
    } catch (_) {}
  }

  applyStoryPrefs();
  try {
    let scDecTimer = null;
    const chatEl = hostDoc.getElementById('chat');
    if (chatEl && typeof MutationObserver === 'function') {
      const scObs = new MutationObserver(() => {
        if (scDecTimer) clearTimeout(scDecTimer);
        scDecTimer = setTimeout(() => { scDecTimer = null; decorateSceneHeaders(); }, 120);
      });
      scObs.observe(chatEl, { childList: true, subtree: true });
      addDisposer(() => {
        try { scObs.disconnect(); } catch (_) {}
        if (scDecTimer) { clearTimeout(scDecTimer); scDecTimer = null; }
      });
    }
  } catch (_) {}

  function renderReaderSheet() {
    if (destroyed) return;
    const sheet = $id('djhReaderSheet');
    if (!sheet) return;
    const curFsNum = Math.max(13, Math.min(22, Math.round((parseFloat(ui.storyFs) || 16) * 2) / 2));
    const pvBg = ui.storyTone === 'night' ? '#171e24' : (ui.storyTone === 'warm' ? '#f3e7cc' : '#faf6ec');
    const pvInk = ui.storyTone === 'night' ? '#e4ddd0' : (ui.storyTone === 'warm' ? '#2a2116' : '#1f282e');
    const pvFont = STORY_FONTS[ui.storyFont] || STORY_FONTS.serif;
    const tab = ui.readerTab === 'art' ? 'art' : 'typo';
    const topFonts = FONT_META.slice(0, 2);
    const botFonts = FONT_META.slice(2);
    const cfg = getPortraitRuntimeCfg();
    const stats = countPortraitStats(cfg);

    const typoHtml = `
      <div class="djh-rd-preview" style="background:${pvBg};color:${pvInk};font-family:${pvFont};font-size:${curFsNum}px;line-height:${ui.storyLh};">
        暮雨顺着乌瓦檐角连成细线，滴在青石阶上溅起淡淡水烟。刀剑收鞘，案头一盏热茶正冒着微白清气。
      </div>
      <div class="djh-rd-sec">
        <div class="djh-rd-lbl"><span>卷面皮肤</span><span>正文与面板同步</span></div>
        <div class="djh-rd-tones">
          <button type="button" class="djh-rd-tone ${ui.storyTone === 'paper' ? 'on' : ''}" data-rd-tone="paper"><i class="sw" style="background:#f8f5ec;"></i><span>素宣</span></button>
          <button type="button" class="djh-rd-tone ${ui.storyTone === 'warm' ? 'on' : ''}" data-rd-tone="warm"><i class="sw" style="background:#ebd8b2;"></i><span>暖笺</span></button>
          <button type="button" class="djh-rd-tone ${ui.storyTone === 'night' ? 'on' : ''}" data-rd-tone="night"><i class="sw" style="background:#151c22;"></i><span>玄墨</span></button>
        </div>
        ${(() => {
          if (ui.storyTone !== 'night') return '';
          const nc = getNightArtCfg();
          return `
          <div class="djh-rd-night-box">
            <div class="djh-rd-night-top">
              <span>玄墨卡图氛围</span>
              <div class="djh-rd-night-acts">
                <button type="button" class="djh-rd-mini-btn" id="djhNightSlToggle">${ui.nightArtExpanded ? '收起滑杆 ▴' : '精调滑杆 ▾'}</button>
                <button type="button" class="djh-rd-mini-btn" id="djhNightReset">恢复默认</button>
              </div>
            </div>
            <div class="djh-rd-seg">
              ${Object.entries(NIGHT_ART_PRESETS).map(([k, p]) => `<button type="button" class="${nc.preset === k ? 'on' : ''}" data-rd-nart="${k}">${p.label}</button>`).join('')}
            </div>
            ${ui.nightArtExpanded ? `
            <div class="djh-rd-sliders">
              <label class="djh-rd-slrow"><span>配图亮度</span><input type="range" min="25" max="130" value="${nc.bri}" data-rd-nsl="bri"><span class="val" data-rd-nval="bri">${nc.bri}%</span></label>
              <label class="djh-rd-slrow"><span>显隐透明</span><input type="range" min="15" max="100" value="${nc.op}" data-rd-nsl="op"><span class="val" data-rd-nval="op">${nc.op}%</span></label>
              <label class="djh-rd-slrow"><span>画面对比</span><input type="range" min="80" max="150" value="${nc.con}" data-rd-nsl="con"><span class="val" data-rd-nval="con">${nc.con}%</span></label>
              <label class="djh-rd-slrow"><span>暖褐氛围</span><input type="range" min="0" max="60" value="${nc.sep}" data-rd-nsl="sep"><span class="val" data-rd-nval="sep">${nc.sep}%</span></label>
              <label class="djh-rd-slrow"><span>色彩饱和</span><input type="range" min="0" max="130" value="${nc.sat}" data-rd-nsl="sat"><span class="val" data-rd-nval="sat">${nc.sat}%</span></label>
              <label class="djh-rd-slrow"><span>保色反相</span><input type="range" min="0" max="100" value="${nc.inv}" data-rd-nsl="inv"><span class="val" data-rd-nval="inv">${nc.inv}%</span></label>
            </div>` : ''}
          </div>`;
        })()}
      </div>
      <div class="djh-rd-sec">
        <div class="djh-rd-lbl"><span>正文字体</span><span>云端自动加载</span></div>
        <div class="djh-rd-fonts-top">
          ${topFonts.map(([k, lbl, sub]) => `<button type="button" class="djh-rd-fbtn ${ui.storyFont === k ? 'on' : ''}" data-rd-font="${k}" style="font-family:${STORY_FONTS[k]};"><b>${lbl}</b><span>${sub}</span></button>`).join('')}
        </div>
        <div class="djh-rd-fonts-bot">
          ${botFonts.map(([k, lbl]) => `<button type="button" class="djh-rd-fbtn compact ${ui.storyFont === k ? 'on' : ''}" data-rd-font="${k}" style="font-family:${STORY_FONTS[k]};"><b>${lbl}</b></button>`).join('')}
        </div>
      </div>
      <div class="djh-rd-sec">
        <div class="djh-rd-split">
          <div>
            <div class="djh-rd-lbl"><span>字号</span></div>
            <div class="djh-rd-stepper">
              <button type="button" data-rd-fs-delta="-1" aria-label="减小字号">−</button>
              <span>${curFsNum} px</span>
              <button type="button" data-rd-fs-delta="1" aria-label="增大字号">+</button>
            </div>
          </div>
          <div>
            <div class="djh-rd-lbl"><span>行距</span></div>
            <div class="djh-rd-seg">
              ${[['1.75', '紧凑'], ['1.95', '舒展'], ['2.2', '宽松']].map(([v, l]) => `<button type="button" class="${ui.storyLh === v ? 'on' : ''}" data-rd-lh="${v}">${l}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const pNameRd = getCurrentPlayerName() || '主角';
    const pAvaRd = resolveCustomAvatar(pNameRd, pNameRd, true);
    const customMapRd = readCustomAvatars();
    const extraCustomKeys = Object.keys(customMapRd).filter(k => k !== PLAYER_AVATAR_KEY && k !== pNameRd && customMapRd[k] && customMapRd[k].src);

    const artHtml = `
      <div class="djh-rd-ava-card">
        <div class="djh-rd-ava-row">
          <div class="djh-rd-ava-thumb">
            ${pAvaRd.src ? `<img src="${esc(pAvaRd.src)}" alt="${esc(pNameRd)}">` : `<b>${esc(extractFallbackGlyph(pNameRd))}</b>`}
          </div>
          <div class="djh-rd-ava-info">
            <strong>自机主角 · ${esc(pNameRd)}</strong>
            <span>${esc(pAvaRd.sourceLabel)} · 点击正文主角头像也可直接更换</span>
          </div>
          <button type="button" class="djh-btn primary" id="djhRdEditPlayerAva">更换头像</button>
        </div>
        <div class="djh-rd-ava-chips">
          ${extraCustomKeys.map(k => `<button type="button" class="djh-rd-ava-chip" data-rd-ava-key="${esc(k)}" title="编辑或恢复「${esc(k)}」自定义头像"><img src="${esc(customMapRd[k].src)}" alt=""><span>${esc(k)}</span></button>`).join('')}
          <button type="button" class="djh-rd-ava-chip add" id="djhRdAddCharAva">+ 为其他角色设头像</button>
        </div>
      </div>
      <div class="djh-rd-list">
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">正文丹青</div>
            <div class="djh-rd-item-sub">完整每段显像 · 简约同楼续言收束 · 关闭仅留卷首</div>
          </div>
          <div class="djh-rd-seg" style="width:168px;flex-shrink:0;">
            <button type="button" class="${ui.storyArtMode === 'full' ? 'on' : ''}" data-rd-art="full">完整</button>
            <button type="button" class="${ui.storyArtMode === 'compact' ? 'on' : ''}" data-rd-art="compact">简约</button>
            <button type="button" class="${ui.storyArtMode === 'off' ? 'on' : ''}" data-rd-art="off">关闭</button>
          </div>
        </div>
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">对白头像版式</div>
            <div class="djh-rd-item-sub">标准（手机顶置全宽防挤字）· 紧凑并排 · 大像并排</div>
          </div>
          <div class="djh-rd-seg" style="width:168px;flex-shrink:0;">
            <button type="button" class="${ui.avatarLayout === 'standard' ? 'on' : ''}" data-rd-avlayout="standard">标准</button>
            <button type="button" class="${ui.avatarLayout === 'compact' ? 'on' : ''}" data-rd-avlayout="compact">紧凑</button>
            <button type="button" class="${ui.avatarLayout === 'large' ? 'on' : ''}" data-rd-avlayout="large">大像</button>
          </div>
        </div>
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">丹青画库版本</div>
            <div class="djh-rd-item-sub">新版高清 R2 或旧版经典立绘（仅换团扇/赏画窗，不改正文方像）</div>
          </div>
          <div class="djh-rd-seg" style="width:144px;flex-shrink:0;">
            <button type="button" class="${ui.portraitPack !== 'legacy' ? 'on' : ''}" data-rd-pack="v2">新版</button>
            <button type="button" class="${ui.portraitPack === 'legacy' ? 'on' : ''}" data-rd-pack="legacy">旧版</button>
          </div>
        </div>
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">在场人物团扇</div>
            <div class="djh-rd-item-sub">右侧悬浮展示当前在场人物近景</div>
          </div>
          <button type="button" class="djh-rd-switch ${ui.fanEnabled ? 'on' : ''}" id="djhSwFan" aria-label="切换在场人物团扇"></button>
        </div>
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">表头 24 小时注记</div>
            <div class="djh-rd-item-sub">仅于时空表头附注如 16:30，不改正文</div>
          </div>
          <button type="button" class="djh-rd-switch ${ui.show24hTime ? 'on' : ''}" id="djhSw24h" aria-label="切换24小时注记"></button>
        </div>
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">私密秘卷（18+）</div>
            <div class="djh-rd-item-sub">默认开启：达到「定情 / 结发」或好感 ≥ 150 后，点人物赏画即可切看秘卷</div>
          </div>
          <button type="button" class="djh-rd-switch red ${ui.nsfwEnabled ? 'on' : ''}" id="djhSwNsfw" aria-label="切换私密秘卷"></button>
        </div>
      </div>
      <div class="djh-rd-tools">
        <button type="button" class="djh-rd-tool" id="djhCgShuffleBtn">↻ 随机换一轮丹青</button>
        <button type="button" class="djh-rd-tool ${ui.trimPending ? 'red' : ''}" id="djhTrimArchiveBtn">${ui.trimPending ? '再点确认清理旧快照' : '岁录瘦身（30楼前）'}</button>
      </div>
      <div class="djh-rd-note">${esc(ui.trimStatusMsg || ui.cgStatusMsg || `丹青画卷已收录 ${stats.charCount} 位人物 · 点击正文任意小像皆可展开全卷赏画`)}</div>
    `;

    sheet.innerHTML = `
      <div class="djh-rd-head">
        <h3>卷面与丹青调校</h3>
        <button type="button" class="djh-btn" id="djhReaderClose">完成</button>
      </div>
      <div class="djh-rd-tabs">
        <button type="button" class="djh-rd-tab ${tab === 'typo' ? 'on' : ''}" data-rd-tab="typo">卷面排版</button>
        <button type="button" class="djh-rd-tab ${tab === 'art' ? 'on' : ''}" data-rd-tab="art">丹青与岁录</button>
      </div>
      ${tab === 'typo' ? typoHtml : artHtml}
    `;

    const cls = $id('djhReaderClose');
    if (cls) cls.addEventListener('click', () => $id('djhReaderBack').classList.remove('open'));
    sheet.querySelectorAll('[data-rd-tab]').forEach(b => b.addEventListener('click', () => {
      ui.readerTab = b.dataset.rdTab === 'art' ? 'art' : 'typo';
      renderReaderSheet();
    }));
    sheet.querySelectorAll('[data-rd-font]').forEach(b => b.addEventListener('click', () => { ui.storyFont = b.dataset.rdFont; applyStoryPrefs(); renderReaderSheet(); }));
    sheet.querySelectorAll('[data-rd-fs-delta]').forEach(b => b.addEventListener('click', () => {
      const next = Math.max(13, Math.min(22, (parseFloat(ui.storyFs) || 16) + Number(b.dataset.rdFsDelta)));
      ui.storyFs = `${next}px`;
      applyStoryPrefs();
      renderReaderSheet();
    }));
    sheet.querySelectorAll('[data-rd-lh]').forEach(b => b.addEventListener('click', () => { ui.storyLh = b.dataset.rdLh; applyStoryPrefs(); renderReaderSheet(); }));
    sheet.querySelectorAll('[data-rd-tone]').forEach(b => b.addEventListener('click', () => { ui.storyTone = b.dataset.rdTone; applyStoryPrefs(); render(); renderReaderSheet(); }));
    sheet.querySelectorAll('[data-rd-nart]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.rdNart;
      const p = NIGHT_ART_PRESETS[k];
      if (!p) return;
      ui.nightArt = { preset: k, inv: p.inv, bri: p.bri, con: p.con, sat: p.sat, sep: p.sep, op: p.op };
      applyNightArtVars();
      renderReaderSheet();
    }));
    const nSlTog = $id('djhNightSlToggle');
    if (nSlTog) nSlTog.addEventListener('click', () => {
      ui.nightArtExpanded = !ui.nightArtExpanded;
      renderReaderSheet();
    });
    const nReset = $id('djhNightReset');
    if (nReset) nReset.addEventListener('click', () => {
      const p = NIGHT_ART_PRESETS.candle;
      ui.nightArt = { preset: 'candle', inv: p.inv, bri: p.bri, con: p.con, sat: p.sat, sep: p.sep, op: p.op };
      applyNightArtVars();
      renderReaderSheet();
    });
    sheet.querySelectorAll('[data-rd-nsl]').forEach(inp => inp.addEventListener('input', () => {
      const key = inp.dataset.rdNsl;
      const val = Number(inp.value);
      if (!key || !Number.isFinite(val)) return;
      const cfg = getNightArtCfg();
      cfg[key] = val;
      cfg.preset = 'custom';
      ui.nightArt = cfg;
      applyNightArtVars();
      const vEl = sheet.querySelector(`[data-rd-nval="${key}"]`);
      if (vEl) vEl.textContent = `${val}%`;
      sheet.querySelectorAll('[data-rd-nart]').forEach(btn => btn.classList.remove('on'));
    }));
    sheet.querySelectorAll('[data-rd-art]').forEach(b => b.addEventListener('click', () => {
      ui.storyArtMode = b.dataset.rdArt || 'full';
      try { localStorage.setItem('djqln_story_art_mode', ui.storyArtMode); } catch (_) {}
      enhanceStoryScrollPortraits(true);
      renderReaderSheet();
    }));
    sheet.querySelectorAll('[data-rd-avlayout]').forEach(b => b.addEventListener('click', () => {
      ui.avatarLayout = ['standard', 'compact', 'large'].includes(b.dataset.rdAvlayout) ? b.dataset.rdAvlayout : 'standard';
      try { localStorage.setItem('djqln_avatar_layout', ui.avatarLayout); } catch (_) {}
      applyStoryPrefs();
      renderReaderSheet();
    }));
    sheet.querySelectorAll('[data-rd-pack]').forEach(b => b.addEventListener('click', () => {
      switchPortraitPack(b.dataset.rdPack === 'legacy' ? 'legacy' : 'v2');
    }));
    const swFan = $id('djhSwFan');
    if (swFan) swFan.addEventListener('click', () => {
      ui.fanEnabled = !ui.fanEnabled;
      try { localStorage.setItem('djqln_fan_enabled', ui.fanEnabled ? '1' : '0'); } catch (_) {}
      syncFanDock(ui.stat || {});
      renderReaderSheet();
    });
    const editPAva = $id('djhRdEditPlayerAva');
    if (editPAva) editPAva.addEventListener('click', () => openAvatarModal({ key: PLAYER_AVATAR_KEY, label: pNameRd, isPlayer: true }));
    const addCharAva = $id('djhRdAddCharAva');
    if (addCharAva) addCharAva.addEventListener('click', () => openAvatarModal({ key: '', label: '', isPlayer: false, allowNameEdit: true }));
    sheet.querySelectorAll('[data-rd-ava-key]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.rdAvaKey;
      if (k) openAvatarModal({ key: k, label: k, isPlayer: false });
    }));
    const sw24h = $id('djhSw24h');
    if (sw24h) sw24h.addEventListener('click', () => {
      ui.show24hTime = !ui.show24hTime;
      applyStoryPrefs();
      renderReaderSheet();
      render();
    });
    const swNsfw = $id('djhSwNsfw');
    if (swNsfw) swNsfw.addEventListener('click', () => {
      ui.nsfwPending = false;
      ui.nsfwEnabled = !ui.nsfwEnabled;
      if (!ui.nsfwEnabled) cgState.nsfwMode.clear();
      try { localStorage.setItem('djqln_nsfw_enabled', ui.nsfwEnabled ? '1' : '0'); } catch (_) {}
      if ($id('djhCgBack') && $id('djhCgBack').classList.contains('open')) renderCgModal();
      render();
      renderReaderSheet();
    });
    const trimBtn = $id('djhTrimArchiveBtn');
    if (trimBtn) {
      trimBtn.addEventListener('click', async () => {
        if (!ui.trimPending) {
          ui.trimPending = true;
          renderReaderSheet();
          setTimeout(() => { if (ui.trimPending) { ui.trimPending = false; renderReaderSheet(); } }, 4500);
          return;
        }
        ui.trimPending = false;
        try {
          const st = hostWin.SillyTavern || window.SillyTavern;
          const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
          const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : null;
          const rg = hostWin.DJQLN_RUMOR_GUARD || window.DJQLN_RUMOR_GUARD;
          if (!chat || !rg || typeof rg.compactHistoricalSnapshots !== 'function') {
            ui.trimStatusMsg = '当前为静态预览或酒馆上下文未就绪，请在酒馆正式存档中使用。';
          } else {
            const report = rg.compactHistoricalSnapshots(chat, 30);
            if (report.cleanedFloors > 0 && typeof ctx.saveChat === 'function') {
              await ctx.saveChat();
            }
            const kb = (report.estimatedBytesSaved / 1024).toFixed(1);
            ui.trimStatusMsg = report.cleanedFloors > 0
              ? `瘦身完成：整理 ${report.cleanedFloors} 层旧楼（清理废分页 ${report.freedSwipes} 个，释放约 ${kb} KB）。`
              : `当前共 ${chat.length} 楼，暂无 30 楼前冗余旧快照需要清理。`;
          }
        } catch (err) {
          ui.trimStatusMsg = `岁录瘦身中止：${String(err && err.message || err)}`;
        }
        renderReaderSheet();
      });
    }
    const cgShuffle = $id('djhCgShuffleBtn');
    if (cgShuffle) {
      cgShuffle.addEventListener('click', () => {
        randomizeAllPortraits();
        ui.trimStatusMsg = '';
        ui.cgStatusMsg = '已为全员随机切换新一轮丹青立绘。';
        renderReaderSheet();
      });
    }
  }

