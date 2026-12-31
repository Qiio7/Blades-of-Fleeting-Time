  function enhanceStoryScrollPortraits(force) {
    if (destroyed) return;
    try {
      renderInlineCards();
      const cfg = getPortraitRuntimeCfg({ forceV2: true });
      const rawNames = Object.keys(cfg.characters || {});
      const aliasEntries = Object.entries(cfg.aliases || {});
      const tokenMap = new Map();
      rawNames.forEach(nm => { if (nm && nm.length >= 2) tokenMap.set(nm, nm); });
      aliasEntries.forEach(([al, target]) => {
        if (al && al.length >= 2 && cfg.characters && cfg.characters[target]) tokenMap.set(al, target);
      });
      const sortedTokens = Array.from(tokenMap.keys()).sort((a, b) => b.length - a.length);
      const mode = ui.storyArtMode || 'full';
      const playerName = getCurrentPlayerName();

      const findMentioned = (txt, limit) => {
        if (!txt || !sortedTokens.length) return [];
        const hits = [];
        const seen = new Set();
        for (const tok of sortedTokens) {
          const pos = txt.indexOf(tok);
          if (pos >= 0) {
            const canon = tokenMap.get(tok);
            if (canon && !seen.has(canon)) {
              seen.add(canon);
              hits.push({ tok, canon, pos });
            }
          }
        }
        hits.sort((a, b) => a.pos - b.pos);
        return limit ? hits.slice(0, limit) : hits;
      };

      // 严格显式模式：仅解析 {角色名}「对白内容」（彻底杜绝关键词误判串台）
      const parseExplicitDialogue = (el) => {
        if (!el || (el.tagName !== 'P' && el.tagName !== 'BLOCKQUOTE')) return null;
        const rawTxt = (el.textContent || '').trim();
        if (!rawTxt) return null;
        const m = typeof matchExplicitDialogue === 'function' ? matchExplicitDialogue(rawTxt) : rawTxt.match(EXPLICIT_DLG_RE);
        if (!m) return null;
        const rawName = (m[1] || '').trim();
        const quote = (m[2] || '').trim();
        const tail = (m[3] || '').trim();
        if (!rawName || !quote) return null;
        const isPlayer = Boolean((playerName && rawName === playerName) || rawName === '我' || rawName === '主角');
        const canonName = isPlayer ? (playerName || rawName) : (tokenMap.get(rawName) || rawName);
        const displayName = isPlayer ? (playerName || rawName) : rawName;
        return {
          rawName,
          canonName,
          displayName,
          speakerKey: (isPlayer ? 'P:' : 'N:') + canonName,
          isPlayer,
          quote,
          tail
        };
      };

      const getCleanBodyText = (bodyEl) => {
        if (!bodyEl) return '';
        const clone = bodyEl.cloneNode(true);
        clone.querySelectorAll('.dj-dlg-stage, .dj-dlg-plain, .dj-dlg-ava-btn').forEach(n => n.remove());
        return (clone.textContent || '').trim();
      };

      const frames = Array.from(hostDoc.querySelectorAll('#chat .dj-story-frame, #chat .custom-dj-story-frame, .dj-story-frame, .custom-dj-story-frame'));

      frames.forEach(frame => {
        const body = frame.querySelector('.dj-story-body, .custom-dj-story-body');
        if (!body) return;
        normalizeStoryBodyParagraphs(body);
        const bodyTxt = getCleanBodyText(body);
        if (!bodyTxt) return;

        const revealSig = (() => {
          const sd = ui.stat || {};
          const npcs = (sd && sd.人物) || {};
          const done = (sd && sd.江湖 && sd.江湖.剧情线 && Array.isArray(sd.江湖.剧情线.已完成)) ? sd.江湖.剧情线.已完成.length : 0;
          let rev = 0;
          for (const k of Object.keys(npcs)) {
            if (npcs[k] && npcs[k].身份已揭晓 === true) rev += 1;
          }
          return `${rev}:${done}`;
        })();
        let h = 2166136261;
        for (let i = 0; i < bodyTxt.length; i++) {
          h ^= bodyTxt.charCodeAt(i);
          h = (h * 16777619) >>> 0;
        }
        const sig = `v8|${mode}|${playerName}|${customAvatarRev}|${bodyTxt.length}|${h.toString(36)}|${revealSig}|${cfg.r2BaseUrl || cfg.branch || ''}`;
        if (!force && frame.getAttribute('data-dj-art-sig') === sig) {
          return;
        }
        frame.setAttribute('data-dj-art-sig', sig);

        // 无损还原原始段落后再按当前模式重绘
        frame.querySelectorAll('.dj-cast-ribbon, .dj-story-cast-bar, .dj-story-debut-banner').forEach(el => el.remove());
        body.querySelectorAll('.dj-dlg-stage, .dj-dlg-plain, .dj-dlg-ava-btn').forEach(el => el.remove());
        body.querySelectorAll('[data-dj-dlg-orig="1"]').forEach(el => el.removeAttribute('data-dj-dlg-orig'));
        body.querySelectorAll('.dj-p-has-ava, .dj-narr-p').forEach(p => {
          p.classList.remove('dj-p-has-ava');
          p.classList.remove('dj-narr-p');
        });

        const mentioned = findMentioned(bodyTxt, 6);

        // 1. 卷首极简「本回出场」无框墨签栏（三档均保留；关闭档切为更大号卷首小像方便随时赏画；始终使用新版精裁方像，且严格防剧透）
        if (mentioned.length) {
          const ribbonItems = mentioned.map(hit => {
            const sp = resolvePortraitSpec(hit.tok, { slot: 'avatar', forceV2: true }) || resolvePortraitSpec(hit.canon, { slot: 'avatar', forceV2: true });
            if (!sp) return '';
            const uiView = (typeof resolveUiNpcView === 'function') ? resolveUiNpcView(hit.tok, ui.stat || {}) : null;
            const chipName = (uiView && uiView.mv && uiView.mv.dispName) ? uiView.mv.dispName : hit.tok;
            const pal = resolveCharTheme(chipName, (uiView && uiView.mv && uiView.mv.masked) ? (uiView.mv.role || '') : sp.caption);
            return `<button type="button" class="dj-rib-chip" data-dj-cg-open="${esc(chipName)}" style="--dj-ch-day:${pal.day};--dj-ch-night:${pal.night};" title="点击赏鉴「${esc(chipName)}」丹青立绘"><span class="dj-rib-ava">${portraitImgTag(sp, chipName, 'object-position:50% ' + (sp.isAvatar ? 50 : 12) + '%;')}</span><span class="dj-rib-nm">${esc(chipName)}</span></button>`;
          }).filter(Boolean);
          if (ribbonItems.length) {
            const ribbon = hostDoc.createElement('div');
            ribbon.className = `dj-cast-ribbon${mode === 'off' ? ' is-header-only' : ''}`;
            ribbon.innerHTML = `<span class="dj-rib-lbl">本回出场</span><div class="dj-rib-list">${ribbonItems.join('<i class="dj-rib-dot" aria-hidden="true">·</i>')}</div>`;
            frame.insertBefore(ribbon, body);
            bindPortraitImgFallback(ribbon);
          }
        }

        const children = Array.from(body.children);

        // 2. 关闭档（仅留卷首小像）：剥离 {角色名} 原始花括号，以清雅古籍对白行无损呈现
        if (mode === 'off') {
          children.forEach(ch => {
            const parsed = parseExplicitDialogue(ch);
            if (!parsed) return;
            const plain = hostDoc.createElement('p');
            plain.className = `dj-dlg-plain${parsed.isPlayer ? ' is-player' : ''}`;
            plain.innerHTML = `<span class="dj-dlg-plain-nm">${esc(parsed.displayName)}</span><span class="dj-dlg-plain-sep">：</span><span class="dj-dlg-plain-q">${esc(parsed.quote)}</span>${parsed.tail ? `<span class="dj-dlg-plain-tail"> ${esc(parsed.tail)}</span>` : ''}`;
            ch.setAttribute('data-dj-dlg-orig', '1');
            body.insertBefore(plain, ch.nextSibling);
          });
          return;
        }

        // 3. 完整档（每段独立对白卡均展头像） / 简约档（同楼隔段续言切为极简对齐续言笺）
        const shownInFloor = new Set();
        const groups = [];
        let curGroup = null;
        children.forEach(ch => {
          const parsed = parseExplicitDialogue(ch);
          if (!parsed) {
            curGroup = null;
            if (ch && ch.tagName === 'P' && !ch.classList.contains('dj-dlg-block')) {
              ch.classList.add('dj-narr-p');
            }
            return;
          }
          if (curGroup && curGroup.speakerKey === parsed.speakerKey) {
            curGroup.items.push({ el: ch, quote: parsed.quote, tail: parsed.tail });
          } else {
            curGroup = {
              speakerKey: parsed.speakerKey,
              canonName: parsed.canonName,
              displayName: parsed.displayName,
              isPlayer: parsed.isPlayer,
              items: [{ el: ch, quote: parsed.quote, tail: parsed.tail }]
            };
            groups.push(curGroup);
          }
        });

        groups.forEach(grp => {
          const isPlayer = grp.isPlayer;
          const sp = isPlayer ? null : resolvePortraitSpec(grp.canonName, { slot: 'avatar', forceV2: true });
          const hasPortrait = Boolean(sp);
          const uiView = (!isPlayer && typeof resolveUiNpcView === 'function') ? resolveUiNpcView(grp.displayName, ui.stat || {}) : null;
          const isMasked = Boolean(uiView && uiView.mv && uiView.mv.masked);
          const openName = (uiView && uiView.mv && uiView.mv.dispName) ? uiView.mv.dispName : grp.displayName;
          const customAva = resolveCustomAvatar(openName, grp.canonName, isPlayer);
          const customSrc = customAva.src || '';
          const isFirstInFloor = !shownInFloor.has(grp.speakerKey);
          const showAvatar = mode === 'full' || isFirstInFloor;
          shownInFloor.add(grp.speakerKey);

          const pal = isPlayer
            ? { day: '#2a5b60', night: '#d6b676', sigil: '己' }
            : (hasPortrait ? resolveCharTheme(openName, isMasked ? (uiView.mv.role || '') : sp.caption) : resolveUnportraitedTheme(grp.displayName));
          const shortCap = isMasked
            ? ((uiView && uiView.mv && uiView.mv.role) ? String(uiView.mv.role).replace(/^[^·]+·\s*/, '') : '')
            : ((hasPortrait && sp.caption) ? sp.caption.replace(/^[^·]+·\s*/, '') : '');
          const glyph = extractFallbackGlyph(grp.displayName);

          const stage = hostDoc.createElement('article');
          const cls = [
            'dj-dlg-stage',
            showAvatar ? 'is-hero' : 'is-repeat',
            isPlayer ? 'is-player' : (hasPortrait ? 'is-portraited' : 'is-unportraited')
          ].filter(Boolean).join(' ');
          stage.className = cls;
          stage.setAttribute('style', `--dj-ch-day:${pal.day};--dj-ch-night:${pal.night};`);

          let avaHtml = '';
          if (showAvatar) {
            if (isPlayer) {
              if (customSrc) {
                avaHtml = `
                  <button type="button" class="dj-dlg-stage-ava is-player-ava" data-dj-ava-edit="${PLAYER_AVATAR_KEY}" data-dj-ava-label="${esc(grp.displayName)}" title="点击更换主角头像（支持本地上传或图床链接）">
                    <span class="dj-dlg-ava-frame">
                      <img src="${esc(customSrc)}" alt="${esc(grp.displayName)}" loading="lazy" style="object-position:50% 25%;">
                    </span>
                  </button>
                `;
              } else {
                avaHtml = `
                  <button type="button" class="dj-dlg-stage-ava is-monogram is-player-seal" data-dj-ava-edit="${PLAYER_AVATAR_KEY}" data-dj-ava-label="${esc(grp.displayName)}" title="点击自定义主角头像（支持本地上传或图床链接）">
                    <span class="dj-dlg-ava-mono-in"><span class="dj-dlg-ava-glyph">${esc(glyph)}</span></span>
                  </button>
                `;
              }
            } else if (hasPortrait) {
              avaHtml = `
                <button type="button" class="dj-dlg-stage-ava" data-dj-cg-open="${esc(openName)}" title="赏鉴「${esc(openName)}」完整丹青（画窗内可自定义头像）">
                  <span class="dj-dlg-ava-frame">
                    ${customSrc
                      ? `<img src="${esc(customSrc)}" alt="${esc(openName)}" loading="lazy" style="object-position:50% 25%;">`
                      : portraitImgTag(sp, openName, 'object-position:50% ' + (sp.isAvatar ? 50 : 12) + '%;')}
                  </span>
                </button>
              `;
            } else if (customSrc) {
              avaHtml = `
                <button type="button" class="dj-dlg-stage-ava" data-dj-ava-edit="${esc(grp.displayName)}" data-dj-ava-label="${esc(grp.displayName)}" title="点击更换「${esc(grp.displayName)}」自定义头像">
                  <span class="dj-dlg-ava-frame">
                    <img src="${esc(customSrc)}" alt="${esc(grp.displayName)}" loading="lazy" style="object-position:50% 25%;">
                  </span>
                </button>
              `;
            } else {
              avaHtml = `
                <button type="button" class="dj-dlg-stage-ava is-monogram" data-dj-ava-edit="${esc(grp.displayName)}" data-dj-ava-label="${esc(grp.displayName)}" title="点击为「${esc(grp.displayName)}」自定义头像（支持本地上传或图床链接）">
                  <span class="dj-dlg-ava-mono-in"><span class="dj-dlg-ava-glyph">${esc(glyph)}</span></span>
                </button>
              `;
            }
          } else {
            avaHtml = `<div class="dj-dlg-repeat-rail" aria-hidden="true"><i class="dj-dlg-repeat-mark"></i></div>`;
          }

          const nameHtml = isPlayer
            ? `<button type="button" class="dj-dlg-stage-name" data-dj-ava-edit="${PLAYER_AVATAR_KEY}" data-dj-ava-label="${esc(grp.displayName)}" title="点击自定义主角头像">${esc(grp.displayName)}</button>`
            : (hasPortrait
              ? `<button type="button" class="dj-dlg-stage-name" data-dj-cg-open="${esc(openName)}" title="赏鉴「${esc(openName)}」丹青立绘">${esc(grp.displayName)}</button>`
              : `<button type="button" class="dj-dlg-stage-name" data-dj-ava-edit="${esc(grp.displayName)}" data-dj-ava-label="${esc(grp.displayName)}" title="点击为「${esc(grp.displayName)}」自定义头像">${esc(grp.displayName)}</button>`);

          const linesHtml = grp.items.map(it =>
            `<div class="dj-dlg-stage-txt">${esc(it.quote)}</div>${it.tail ? `<div class="dj-dlg-stage-inline-tail">${esc(it.tail)}</div>` : ''}`
          ).join('');

          const mainHtml = `
            <div class="dj-dlg-stage-main">
              <div class="dj-dlg-stage-head">
                ${nameHtml}
                ${(showAvatar && shortCap) ? `<span class="dj-dlg-stage-cap">${esc(shortCap)}</span>` : ''}
              </div>
              <div class="dj-dlg-stage-bubble">
                <div class="dj-dlg-stage-lines">${linesHtml}</div>
              </div>
            </div>
          `;

          stage.innerHTML = isPlayer ? `${mainHtml}${avaHtml}` : `${avaHtml}${mainHtml}`;

          grp.items.forEach(it => it.el.setAttribute('data-dj-dlg-orig', '1'));
          const anchor = grp.items[grp.items.length - 1].el;
          body.insertBefore(stage, anchor.nextSibling);
          if (hasPortrait) bindPortraitImgFallback(stage);
        });
      });

      // 演武笺：不插头像，但将「人名｜境界｜兵刃招式」智能分层为主将名号 + 战阶签 + 出招细述
      hostDoc.querySelectorAll('.dj-cb-cg-strip').forEach(el => el.remove());
      hostDoc.querySelectorAll('.dj-cb-has-cg').forEach(el => el.classList.remove('dj-cb-has-cg'));
      hostDoc.querySelectorAll('.dj-cb-val, .custom-dj-cb-val').forEach(valEl => {
        if (valEl.getAttribute('data-dj-cb-fmt') === '1') return;
        const raw = (valEl.textContent || '').trim();
        if (!raw || !/[｜|]/.test(raw)) return;
        const parts = raw.split(/\s*[｜|]\s*/).filter(Boolean);
        if (parts.length < 2) return;
        const namePart = parts[0];
        const realmPart = parts[1];
        const restPart = parts.slice(2).join(' · ');
        const isFoe = Boolean(valEl.closest('.foe, .custom-foe'));
        const headHtml = isFoe
          ? `<div class="dj-cb-who"><span class="dj-cb-realm">${esc(realmPart)}</span><strong class="dj-cb-name">${esc(namePart)}</strong></div>`
          : `<div class="dj-cb-who"><strong class="dj-cb-name">${esc(namePart)}</strong><span class="dj-cb-realm">${esc(realmPart)}</span></div>`;
        valEl.innerHTML = headHtml + (restPart ? `<div class="dj-cb-arts">${esc(restPart)}</div>` : '');
        valEl.setAttribute('data-dj-cb-fmt', '1');
      });
    } catch (_) {}
  }

  function enhanceBondScrollPortraits() {
    if (destroyed) return;
    try {
      renderInlineCards();
      const cfg = getPortraitRuntimeCfg({ forceV2: true });
      const tokenMap = new Map();
      Object.keys(cfg.characters || {}).forEach(nm => { if (nm && nm.length >= 2) tokenMap.set(nm, nm); });
      Object.entries(cfg.aliases || {}).forEach(([al, target]) => {
        if (al && al.length >= 2 && cfg.characters && cfg.characters[target]) tokenMap.set(al, target);
      });
      const sortedToks = Array.from(tokenMap.keys()).sort((a, b) => b.length - a.length);
      if (!sortedToks.length) return;
      const cards = hostDoc.querySelectorAll('#chat .dj-bd-card, #chat .custom-dj-bd-card, .dj-bd-card, .custom-dj-bd-card');
      cards.forEach(card => {
        if (card.querySelector('.dj-bd-cg-medallion')) return;
        const titleEl = card.querySelector('.dj-bd-names, .custom-dj-bd-names, .dj-bd-title, .custom-dj-bd-title');
        const searchTxt = (titleEl ? titleEl.textContent : '') + ' ' + (card.textContent || '').slice(0, 120);
        let matched = '';
        for (const tok of sortedToks) {
          if (tok && searchTxt.includes(tok)) { matched = tokenMap.get(tok) || tok; break; }
        }
        if (!matched) return;
        const uiView = resolveUiNpcView(matched, ui.stat || {});
        const disp = (uiView.mv && uiView.mv.dispName) || matched;
        const spec = resolvePortraitSpec(disp, { slot: 'closeup', allowNsfw: !(uiView.mv && uiView.mv.masked), sd: ui.stat || {} })
          || resolvePortraitSpec(matched, { slot: 'closeup', allowNsfw: !(uiView.mv && uiView.mv.masked), sd: ui.stat || {} });
        if (!spec) return;
        const btn = hostDoc.createElement('button');
        btn.type = 'button';
        btn.className = 'dj-bd-cg-medallion';
        btn.setAttribute('data-dj-cg-open', disp);
        btn.title = `点击赏鉴「${disp}」丹青立绘`;
        btn.innerHTML = portraitImgTag(spec, disp, 'object-position:50% ' + spec.focusY + '%;');
        card.classList.add('dj-bd-has-cg');
        card.appendChild(btn);
        bindPortraitImgFallback(btn);
      });
    } catch (_) {}
    enhanceStoryScrollPortraits(false);
  }

  // 加载龙族同源中文网页字体（霞鹜文楷 / 思源宋体 / 思源黑体 / 站酷小薇；国内镜像异步非阻塞加载，离线自动回退本机字体）
  (function injectWebFonts() {
    const FONT_LINKS = [
      ['djqln-wf-lxgw', 'https://testingcf.jsdelivr.net/npm/lxgw-wenkai-screen-webfont@1.7.0/style.min.css'],
      ['djqln-wf-gfonts', 'https://fonts.loli.net/css2?family=Noto+Serif+SC:wght@400;600;700&family=Noto+Sans+SC:wght@400;600&family=ZCOOL+XiaoWei&family=Liu+Jian+Mao+Cao&family=Long+Cang&family=Zhi+Mang+Xing&family=Ma+Shan+Zheng&display=swap']
    ];
    FONT_LINKS.forEach(([id, href]) => {
      try {
        if (hostDoc.head && !hostDoc.getElementById(id)) {
          const lk = hostDoc.createElement('link');
          lk.id = id; lk.rel = 'stylesheet'; lk.href = href;
          hostDoc.head.appendChild(lk);
        }
        if (!hudShadow.getElementById(id + '-sh')) {
          const lk2 = hostDoc.createElement('link');
          lk2.id = id + '-sh'; lk2.rel = 'stylesheet'; lk2.href = href;
          hudShadow.appendChild(lk2);
        }
      } catch (e) {}
    });

    // 注入高权重宿主防护样式：对抗酒馆 .custom- 类名前缀与第三方主题对正文宣纸卷 / <q> 引号灰底 / 14 张美化卡的样式覆盖
    try {
      const SHIELD_ID = 'djqln-cards-theme-shield';
      let sh = hostDoc.getElementById(SHIELD_ID);
      if (!sh && hostDoc.head) {
        sh = hostDoc.createElement('style');
        sh.id = SHIELD_ID;
        hostDoc.head.appendChild(sh);
      }
      if (sh) {
        sh.textContent = `
          #chat .mes .mes_text .custom-dj-story-frame,
          #chat .mes .mes_text .dj-story-frame,
          .custom-dj-story-frame,
          .dj-story-frame {
            position: relative !important;
            width: auto !important;
            margin: 8px 6px 16px !important;
            background: var(--dj-story-bg, linear-gradient(180deg,#faf6ec 0%,#f5efe1 100%)) !important;
            color: var(--dj-story-ink, #1f282e) !important;
            color-scheme: var(--dj-color-scheme, only light) !important;
            forced-color-adjust: none !important;
            border: 1px solid var(--dj-card-line, rgba(184,148,79,.42)) !important;
            border-radius: 6px !important;
            box-shadow: var(--dj-story-shadow, 0 10px 28px rgba(20,30,36,.14), 0 2px 8px rgba(20,30,36,.07)) !important;
            padding: 14px 24px 18px !important;
            font-family: var(--dj-story-font, "Noto Serif SC","Source Han Serif SC","Songti SC","STSong","FangSong","SimSun",serif) !important;
            font-size: var(--dj-story-fs, 16px) !important;
            font-weight: 400 !important;
            line-height: var(--dj-story-lh, 1.95) !important;
            letter-spacing: .03em !important;
            text-shadow: none !important;
            -webkit-text-stroke: 0 transparent !important;
            box-sizing: border-box !important;
          }
          #chat .mes .mes_text .custom-dj-story-frame *,
          #chat .mes .mes_text .dj-story-frame *,
          .custom-dj-story-frame *,
          .dj-story-frame * {
            text-shadow: none !important;
            -webkit-text-stroke: 0 transparent !important;
          }
          #chat .mes .mes_text .custom-dj-story-frame::before,
          #chat .mes .mes_text .custom-dj-story-frame::after,
          #chat .mes .mes_text .dj-story-frame::before,
          #chat .mes .mes_text .dj-story-frame::after {
            content: "" !important;
            position: absolute !important;
            width: 13px !important;
            height: 13px !important;
            border-color: var(--dj-card-gold, rgba(184,148,79,.58)) !important;
            border-style: solid !important;
            pointer-events: none !important;
            opacity: .78 !important;
          }
          #chat .mes .mes_text .custom-dj-story-frame::before,
          #chat .mes .mes_text .dj-story-frame::before {
            top: 7px !important; left: 7px !important; border-width: 1.5px 0 0 1.5px !important; border-radius: 2px 0 0 0 !important;
          }
          #chat .mes .mes_text .custom-dj-story-frame::after,
          #chat .mes .mes_text .dj-story-frame::after {
            bottom: 7px !important; right: 7px !important; border-width: 0 1.5px 1.5px 0 !important; border-radius: 0 0 2px 0 !important;
          }
          #chat .mes .mes_text .custom-dj-story-body,
          #chat .mes .mes_text .dj-story-body,
          #chat .mes .mes_text .custom-dj-story-body p,
          #chat .mes .mes_text .dj-story-body p {
            font-family: var(--dj-story-font, "Noto Serif SC","Source Han Serif SC","Songti SC","STSong","FangSong","SimSun",serif) !important;
            font-size: var(--dj-story-fs, 16px) !important;
            font-weight: 400 !important;
            line-height: var(--dj-story-lh, 1.95) !important;
            color: var(--dj-story-ink, #1f282e) !important;
            text-shadow: none !important;
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
          }
          #chat .mes .mes_text .custom-dj-story-body p,
          #chat .mes .mes_text .dj-story-body p {
            text-indent: 2em !important;
            margin: 0 0 1.05em !important;
            padding: 0 !important;
          }
          #chat .mes .mes_text .custom-dj-story-body p:last-child,
          #chat .mes .mes_text .dj-story-body p:last-child {
            margin-bottom: 0 !important;
          }
          #chat .mes .mes_text .custom-dj-story-body p.dj-dlg-block,
          #chat .mes .mes_text .dj-story-body p.dj-dlg-block,
          #chat .mes .mes_text .custom-dj-story-body .dj-dlg-block,
          #chat .mes .mes_text .dj-story-body .dj-dlg-block,
          #chat .mes .mes_text .custom-dj-story-body blockquote,
          #chat .mes .mes_text .dj-story-body blockquote {
            display: block !important;
            margin: 12px 0 !important;
            padding: 10px 16px !important;
            border: none !important;
            border-left: 3px solid var(--dj-card-cel, #2f5e62) !important;
            background: var(--dj-dlg-bg, rgba(47,94,98,.085)) !important;
            border-radius: 0 6px 6px 0 !important;
            box-shadow: var(--dj-dlg-shadow, 0 3px 12px rgba(24,42,46,.08), inset 0 1px 0 rgba(255,253,248,.65)) !important;
            font-family: "LXGW WenKai Screen","LXGW WenKai","STKaiti","KaiTi",serif !important;
            color: var(--dj-story-quote, #22484c) !important;
            text-indent: 0 !important;
          }
          #chat .mes .mes_text .custom-dj-story-body p:not(.dj-dlg-block) q,
          #chat .mes .mes_text .dj-story-body p:not(.dj-dlg-block) q,
          #chat .mes .mes_text .custom-dj-story-body p:not(.dj-dlg-block) .dj-dlg-inline,
          #chat .mes .mes_text .dj-story-body p:not(.dj-dlg-block) .dj-dlg-inline,
          #chat .mes .mes_text .custom-dj-story-body > q,
          #chat .mes .mes_text .dj-story-body > q,
          #chat .mes .mes_text .custom-dj-story-body > .dj-dlg-inline,
          #chat .mes .mes_text .dj-story-body > .dj-dlg-inline {
            display: inline !important;
            background: transparent !important;
            border: none !important;
            border-radius: 0 !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            box-decoration-break: clone !important;
            -webkit-box-decoration-break: clone !important;
            color: var(--dj-story-quote, #22484c) !important;
            font-family: "LXGW WenKai Screen","LXGW WenKai","STKaiti","KaiTi",serif !important;
            font-size: inherit !important;
            line-height: inherit !important;
            font-style: normal !important;
          }
          #chat .mes .mes_text .custom-dj-story-body .dj-dlg-block q,
          #chat .mes .mes_text .dj-story-body .dj-dlg-block q,
          #chat .mes .mes_text .custom-dj-story-body blockquote q,
          #chat .mes .mes_text .dj-story-body blockquote q {
            display: inline !important;
            background: transparent !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            color: inherit !important;
            font-family: inherit !important;
            font-style: normal !important;
          }
          #chat .mes .mes_text .custom-dj-story-body q::before,
          #chat .mes .mes_text .custom-dj-story-body q::after,
          #chat .mes .mes_text .dj-story-body q::before,
          #chat .mes .mes_text .dj-story-body q::after {
            content: none !important;
          }
          #chat .mes .mes_text .custom-dj-story-body blockquote p,
          #chat .mes .mes_text .dj-story-body blockquote p {
            text-indent: 0 !important;
            margin: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
          }
          #chat .mes .mes_text .custom-dj-story-bar,
          #chat .mes .mes_text .dj-story-bar,
          .custom-dj-story-bar,
          .dj-story-bar {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            padding: 0 0 8px !important;
            margin: 0 0 12px !important;
            border-bottom: 1px dashed var(--dj-card-line, rgba(184,148,79,.32)) !important;
            font-size: 11.5px !important;
            letter-spacing: .2em !important;
            color: var(--dj-card-mute, #80898d) !important;
          }
          #chat .mes .mes_text .custom-dj-story-foot,
          #chat .mes .mes_text .dj-story-foot,
          .custom-dj-story-foot,
          .dj-story-foot {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            margin: 16px 0 0 !important;
            padding: 9px 0 0 !important;
            border-top: 1px dashed var(--dj-card-line, rgba(184,148,79,.32)) !important;
            font-size: 11.5px !important;
            letter-spacing: .18em !important;
            color: var(--dj-card-mute, #8a8e8d) !important;
          }
          #chat .mes .mes_text .custom-dj-story-seal,
          #chat .mes .mes_text .dj-story-seal,
          .custom-dj-story-seal,
          .dj-story-seal {
            color: var(--dj-card-red, #a5342e) !important;
            border: 1px solid var(--dj-card-red, rgba(165,52,46,.46)) !important;
            padding: 1px 7px !important;
            border-radius: 2px !important;
            font-weight: 700 !important;
            letter-spacing: .14em !important;
            line-height: 1.4 !important;
          }
          #chat .mes .mes_text .custom-dj-gear-trigger,
          #chat .mes .mes_text .dj-gear-trigger {
            appearance: none !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 4px !important;
            padding: 4px 11px !important;
            border-radius: 4px !important;
            border: 1px solid var(--dj-card-line, rgba(184,148,79,.42)) !important;
            background: var(--dj-card-surface, rgba(255,253,248,.86)) !important;
            color: var(--dj-card-soft, #4c5860) !important;
            font-family: var(--dj-story-font, "Noto Serif SC","Songti SC",serif) !important;
            font-size: 11.5px !important;
            line-height: 1.25 !important;
            min-height: 26px !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-sa-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.custom-dj-mg-wrap,.custom-dj-ac-wrap,.custom-dj-vu-done,.custom-dj-vu-root,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-sa-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap,.dj-vu-done,.dj-vu-root) {
            font-family: var(--dj-story-font, "Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif) !important;
            text-shadow: none !important;
            -webkit-text-stroke: 0 transparent !important;
            box-sizing: border-box !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-sa-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.custom-dj-mg-wrap,.custom-dj-ac-wrap,.custom-dj-vu-done,.custom-dj-vu-root,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-sa-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap,.dj-vu-done,.dj-vu-root) * {
            text-shadow: none !important;
            -webkit-text-stroke: 0 transparent !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-sa-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.custom-dj-mg-wrap,.custom-dj-ac-wrap,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-sa-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap) q {
            background: transparent !important;
            border: none !important;
            padding: 0 !important;
            color: inherit !important;
            font-family: inherit !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-sa-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.custom-dj-mg-wrap,.custom-dj-ac-wrap,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-sa-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap) p {
            text-indent: 0 !important;
            font-family: inherit !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-sa-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.custom-dj-mg-wrap,.custom-dj-ac-wrap,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-sa-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap) img {
            max-width: none !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }
          #chat .mes .mes_text :is(.dj-sc-24h, .custom-dj-sc-24h),
          .dj-sc-24h, .custom-dj-sc-24h {
            font-weight: 400 !important;
            font-size: 11px !important;
            color: var(--dj-card-soft, #4a565d) !important;
            opacity: .84 !important;
            margin-left: 4px !important;
            letter-spacing: .04em !important;
            font-variant-numeric: tabular-nums !important;
          }
          #chat .mes .mes_text :is(.dj-bd-card.dj-bd-has-cg,.custom-dj-bd-card.dj-bd-has-cg),
          .dj-bd-card.dj-bd-has-cg {
            position: relative !important;
            padding-right: 112px !important;
            min-height: 148px !important;
          }
          #chat .mes .mes_text .dj-bd-cg-medallion,
          .dj-bd-cg-medallion {
            appearance: none !important;
            cursor: pointer !important;
            position: absolute !important;
            top: 14px !important;
            right: 14px !important;
            width: 82px !important;
            aspect-ratio: 832 / 1216 !important;
            padding: 0 !important;
            margin: 0 !important;
            border-radius: 5px !important;
            overflow: hidden !important;
            border: 1.5px solid var(--dj-card-gold, #b08a47) !important;
            box-shadow: 0 6px 16px rgba(24,42,46,.22) !important;
            background: var(--dj-card-surface, #f5efe2) !important;
            z-index: 3 !important;
            transition: transform .18s ease !important;
          }
          #chat .mes .mes_text .dj-bd-cg-medallion:hover,
          .dj-bd-cg-medallion:hover {
            transform: translateY(-2px) scale(1.03) !important;
          }
          #chat .mes .mes_text .dj-bd-cg-medallion img,
          .dj-bd-cg-medallion img {
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
            display: block !important;
          }
          /* ── 宋韵剧场 · 丹青入卷（极简无框眉批 + 108×108 半胸正方形玉框剧场对白卡 + 方案 A 续言对齐 + 八大宋画国色）── */
          #chat .mes .mes_text .custom-dj-story-body > [data-dj-dlg-orig="1"],
          #chat .mes .mes_text .dj-story-body > [data-dj-dlg-orig="1"],
          .custom-dj-story-body > [data-dj-dlg-orig="1"],
          .dj-story-body > [data-dj-dlg-orig="1"],
          [data-dj-dlg-orig="1"] {
            display: none !important;
          }
          #chat .mes .mes_text .dj-cast-ribbon,
          .dj-cast-ribbon {
            display: flex !important;
            align-items: center !important;
            gap: 10px !important;
            flex-wrap: wrap !important;
            margin: -6px 0 18px !important;
            padding: 0 0 10px !important;
            border-bottom: 1px solid var(--dj-card-line, rgba(173,138,75,.20)) !important;
          }
          .dj-rib-lbl {
            font-size: 10px !important;
            letter-spacing: .24em !important;
            color: var(--dj-card-mute, #7c878d) !important;
            flex-shrink: 0 !important;
          }
          .dj-rib-list {
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            flex-wrap: wrap !important;
          }
          .dj-rib-dot {
            font-style: normal !important;
            color: var(--dj-card-line, rgba(173,138,75,.55)) !important;
            font-size: 12px !important;
            user-select: none !important;
          }
          #chat .mes .mes_text .dj-rib-chip,
          .dj-rib-chip {
            --dj-ch-acc: var(--dj-ch-day, #2a5b60);
            appearance: none !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            padding: 2px 4px !important;
            border: none !important;
            background: transparent !important;
            color: var(--dj-card-soft, #3d4a52) !important;
            font-family: var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: 12px !important;
            letter-spacing: .1em !important;
            transition: color .16s ease, transform .16s ease !important;
          }
          html[data-dj-tone="night"] .dj-rib-chip { --dj-ch-acc: var(--dj-ch-night, #7ec8ce); }
          .dj-rib-chip:hover {
            color: var(--dj-ch-acc) !important;
            transform: translateY(-1px) !important;
          }
          .dj-rib-ava {
            width: 24px !important;
            height: 24px !important;
            border-radius: 50% !important;
            overflow: hidden !important;
            border: 1px solid color-mix(in srgb, var(--dj-ch-acc) 55%, var(--dj-card-gold, #ad8a4b)) !important;
            flex-shrink: 0 !important;
            display: block !important;
          }
          .dj-cast-ribbon.is-header-only .dj-rib-ava {
            width: 34px !important;
            height: 34px !important;
          }
          .dj-cast-ribbon.is-header-only .dj-rib-chip {
            font-size: 13px !important;
            font-weight: 600 !important;
            gap: 8px !important;
          }
          .dj-rib-ava img {
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
            object-position: 50% 12% !important;
            display: block !important;
          }
          #chat .mes .mes_text .custom-dj-story-body > p.dj-narr-p,
          #chat .mes .mes_text .dj-story-body > p.dj-narr-p,
          .custom-dj-story-body > p.dj-narr-p,
          .dj-story-body > p.dj-narr-p {
            position: relative !important;
            margin: 0 0 1.25em !important;
          }
          @media (min-width: 720px) {
            .custom-dj-story-body > p.dj-narr-p::before,
            .dj-story-body > p.dj-narr-p::before {
              content: "" !important;
              position: absolute !important;
              left: -14px !important;
              top: .78em !important;
              width: 5px !important;
              height: 5px !important;
              border: 1px solid var(--dj-card-gold, rgba(173,138,75,.55)) !important;
              transform: rotate(45deg) !important;
              opacity: .62 !important;
              pointer-events: none !important;
            }
          }
          #chat .mes .mes_text .dj-dlg-stage,
          .dj-dlg-stage {
            --dj-ch-acc: var(--dj-ch-day, #2a5b60);
            position: relative !important;
            display: grid !important;
            grid-template-columns: 108px minmax(0, 1fr) !important;
            gap: 18px !important;
            align-items: start !important;
            margin: 22px 0 !important;
            text-indent: 0 !important;
            white-space: normal !important;
            letter-spacing: normal !important;
          }
          html[data-dj-tone="night"] .dj-dlg-stage {
            --dj-ch-acc: var(--dj-ch-night, #7ec8ce);
          }
          #chat .mes .mes_text .dj-dlg-stage.is-repeat,
          .dj-dlg-stage.is-repeat {
            display: grid !important;
            grid-template-columns: 108px minmax(0, 1fr) !important;
            gap: 18px !important;
            align-items: stretch !important;
            margin: 14px 0 18px !important;
          }
          .dj-dlg-repeat-rail {
            position: relative !important;
            width: 108px !important;
            min-height: 24px !important;
            display: flex !important;
            justify-content: center !important;
            pointer-events: none !important;
          }
          .dj-dlg-repeat-rail::before {
            content: "" !important;
            position: absolute !important;
            top: 2px !important;
            bottom: 4px !important;
            left: 50% !important;
            width: 1px !important;
            background: linear-gradient(180deg, color-mix(in srgb, var(--dj-ch-acc) 40%, transparent) 0%, color-mix(in srgb, var(--dj-ch-acc) 14%, transparent) 100%) !important;
          }
          .dj-dlg-repeat-mark {
            position: relative !important;
            top: 8px !important;
            width: 7px !important;
            height: 7px !important;
            background: var(--dj-story-bg, #f7f3e8) !important;
            border: 1.5px solid color-mix(in srgb, var(--dj-ch-acc) 68%, var(--dj-card-gold, #ad8a4b)) !important;
            transform: rotate(45deg) !important;
            display: block !important;
          }
          #chat .mes .mes_text .dj-dlg-stage-ava,
          .dj-dlg-stage-ava {
            appearance: none !important;
            cursor: pointer !important;
            position: relative !important;
            display: block !important;
            box-sizing: border-box !important;
            width: 108px !important;
            height: 108px !important;
            padding: 3px !important;
            margin: 2px 0 0 !important;
            border-radius: 8px !important;
            border: 1px solid color-mix(in srgb, var(--dj-ch-acc) 48%, var(--dj-card-gold, #c6a463)) !important;
            background: var(--dj-card-surface, #faf6ed) !important;
            box-shadow: 0 6px 18px color-mix(in srgb, var(--dj-ch-acc) 14%, rgba(15,24,30,.14)) !important;
            transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease !important;
          }
          .dj-dlg-stage-ava:hover {
            transform: translateY(-2px) !important;
            border-color: var(--dj-ch-acc) !important;
            box-shadow: 0 10px 24px color-mix(in srgb, var(--dj-ch-acc) 24%, rgba(15,24,30,.20)) !important;
          }
          .dj-dlg-ava-frame {
            display: block !important;
            width: 100% !important;
            height: 100% !important;
            border-radius: 5px !important;
            overflow: hidden !important;
            background: var(--dj-card-bg, #f3ede0) !important;
          }
          .dj-dlg-ava-frame img {
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
            display: block !important;
            transition: transform .36s ease !important;
          }
          .dj-dlg-stage-ava:hover .dj-dlg-ava-frame img {
            transform: scale(1.035) !important;
          }
          .dj-dlg-debut-chop {
            position: absolute !important;
            top: 6px !important;
            left: 6px !important;
            z-index: 4 !important;
            padding: 1px 5px !important;
            border-radius: 2px !important;
            background: rgba(165,46,42,.90) !important;
            color: #fbf5e8 !important;
            border: 1px solid rgba(242,216,162,.62) !important;
            font-family: var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: 9.5px !important;
            font-weight: 600 !important;
            letter-spacing: .14em !important;
            line-height: 1.35 !important;
            box-shadow: 0 2px 6px rgba(0,0,0,.28) !important;
          }
          .dj-dlg-sigil {
            position: absolute !important;
            right: 4px !important;
            bottom: 4px !important;
            z-index: 4 !important;
            width: 22px !important;
            height: 22px !important;
            display: grid !important;
            place-items: center !important;
            background: var(--dj-card-surface, rgba(250,247,239,.94)) !important;
            border: 1px solid color-mix(in srgb, var(--dj-ch-acc) 62%, var(--dj-card-gold, #ad8a4b)) !important;
            color: var(--dj-ch-acc) !important;
            font-family: "ZCOOL XiaoWei", "Noto Serif SC", serif !important;
            font-size: 11px !important;
            font-weight: 700 !important;
            line-height: 1 !important;
            box-shadow: 0 2px 6px rgba(0,0,0,.18) !important;
          }
          .dj-dlg-stage-main {
            min-width: 0 !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 6px !important;
          }
          .dj-dlg-stage-head {
            display: flex !important;
            align-items: baseline !important;
            gap: 10px !important;
            flex-wrap: wrap !important;
          }
          #chat .mes .mes_text .dj-dlg-stage-name,
          .dj-dlg-stage-name {
            appearance: none !important;
            cursor: pointer !important;
            padding: 0 !important;
            margin: 0 !important;
            border: none !important;
            background: transparent !important;
            font-family: "ZCOOL XiaoWei", var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: 19px !important;
            font-weight: 700 !important;
            letter-spacing: .16em !important;
            line-height: 1.25 !important;
            color: var(--dj-ch-acc) !important;
            transition: opacity .15s ease !important;
          }
          .dj-dlg-stage.is-repeat .dj-dlg-stage-name {
            font-size: 14.5px !important;
            letter-spacing: .14em !important;
          }
          .dj-dlg-stage-name:hover { opacity: .78 !important; }
          .dj-dlg-stage-cap {
            font-size: 11px !important;
            letter-spacing: .12em !important;
            color: var(--dj-card-mute, #7b868c) !important;
          }
          .dj-dlg-stage-lead {
            font-family: var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: calc(var(--dj-story-fs, 16px) - 1.5px) !important;
            line-height: 1.72 !important;
            color: var(--dj-card-soft, #4b5860) !important;
            margin: -1px 0 2px !important;
          }
          .dj-dlg-stage-bubble {
            position: relative !important;
            overflow: hidden !important;
            padding: 12px 18px 13px 16px !important;
            border: 1px solid color-mix(in srgb, var(--dj-ch-acc) 26%, var(--dj-card-line, rgba(173,138,75,.32))) !important;
            border-left: 3px solid var(--dj-ch-acc) !important;
            border-radius: 2px 10px 10px 10px !important;
            background: linear-gradient(108deg, color-mix(in srgb, var(--dj-ch-acc) 6.5%, transparent) 0%, transparent 48%), var(--dj-card-surface, rgba(255,254,250,.88)) !important;
            box-shadow: 0 8px 22px rgba(20,32,38,.075) !important;
          }
          html[data-dj-tone="warm"] .dj-dlg-stage-bubble {
            border-radius: 1px 10px 1px 10px !important;
            outline: 1px solid color-mix(in srgb, var(--dj-ch-acc) 14%, transparent) !important;
            outline-offset: -5px !important;
            background: linear-gradient(108deg, color-mix(in srgb, var(--dj-ch-acc) 7%, transparent) 0%, transparent 48%), #fbf3e1 !important;
            box-shadow: 0 6px 18px rgba(64,42,16,.11) !important;
          }
          html[data-dj-tone="night"] .dj-dlg-stage-bubble {
            border-radius: 0 !important;
            clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px)) !important;
            background: linear-gradient(112deg, color-mix(in srgb, var(--dj-ch-acc) 10%, transparent) 0%, transparent 46%), #12181f !important;
            box-shadow: inset 0 0 24px color-mix(in srgb, var(--dj-ch-acc) 5%, transparent), 0 12px 28px rgba(0,0,0,.46) !important;
          }
          .dj-dlg-stage-bubble::after {
            content: "”" !important;
            position: absolute !important;
            right: 10px !important;
            bottom: -18px !important;
            font-family: Georgia, serif !important;
            font-size: 54px !important;
            line-height: 1 !important;
            color: var(--dj-ch-acc) !important;
            opacity: .11 !important;
            pointer-events: none !important;
          }
          #chat .mes .mes_text .dj-dlg-stage-txt,
          .dj-dlg-stage-txt {
            position: relative !important;
            z-index: 1 !important;
            margin: 0 !important;
            padding: 0 !important;
            text-indent: 0 !important;
            font-family: "LXGW WenKai Screen", "LXGW WenKai", "Kaiti SC", "STKaiti", serif !important;
            font-size: var(--dj-story-fs, 16px) !important;
            font-weight: 400 !important;
            line-height: 1.88 !important;
            letter-spacing: .03em !important;
            color: var(--dj-story-ink, #1b2429) !important;
            background: transparent !important;
            border: none !important;
          }
          .dj-dlg-stage-lines {
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
          }
          .dj-dlg-stage-inline-tail {
            font-family: var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: calc(var(--dj-story-fs, 16px) - 1.5px) !important;
            line-height: 1.72 !important;
            color: var(--dj-card-soft, #4b5860) !important;
          }
          .dj-dlg-stage-ava.is-monogram {
            cursor: pointer !important;
            display: block !important;
            pointer-events: auto !important;
          }
          .dj-dlg-ava-mono-in {
            width: 100% !important;
            height: 100% !important;
            border-radius: 5px !important;
            display: grid !important;
            place-items: center !important;
            background: radial-gradient(circle at 30% 24%, color-mix(in srgb, var(--dj-ch-acc) 16%, transparent) 0%, transparent 72%), var(--dj-card-bg, #f3ede0) !important;
            border: 1px dashed color-mix(in srgb, var(--dj-ch-acc) 36%, var(--dj-card-gold, #c6a463)) !important;
            box-sizing: border-box !important;
          }
          html[data-dj-tone="night"] .dj-dlg-ava-mono-in {
            background: radial-gradient(circle at 30% 24%, color-mix(in srgb, var(--dj-ch-acc) 20%, transparent) 0%, transparent 72%), #161d25 !important;
          }
          .dj-dlg-ava-glyph {
            font-family: "ZCOOL XiaoWei", "Noto Serif SC", "STKaiti", serif !important;
            font-size: 40px !important;
            font-weight: 700 !important;
            line-height: 1 !important;
            color: var(--dj-ch-acc) !important;
            user-select: none !important;
          }
          .dj-dlg-stage-name.is-static {
            cursor: default !important;
          }
          .dj-dlg-stage-name.is-static:hover {
            opacity: 1 !important;
          }
          /* 主角右对齐剧场对白卡（与左栏 108×108 严格等宽对称，绝不溢出正文框） */
          #chat .mes .mes_text .dj-dlg-stage.is-player,
          .dj-dlg-stage.is-player,
          #chat .mes .mes_text .dj-dlg-stage.is-player.is-repeat,
          .dj-dlg-stage.is-player.is-repeat {
            grid-template-columns: minmax(0, 1fr) 108px !important;
            gap: 18px !important;
            box-sizing: border-box !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          #chat .mes .mes_text .dj-dlg-stage.is-player .dj-dlg-stage-ava,
          .dj-dlg-stage.is-player .dj-dlg-stage-ava {
            width: 108px !important;
            height: 108px !important;
          }
          .dj-dlg-stage.is-player .dj-dlg-repeat-rail {
            width: 108px !important;
          }
          .dj-dlg-stage.is-player .dj-dlg-stage-head {
            justify-content: flex-end !important;
          }
          .dj-dlg-stage.is-player .dj-dlg-stage-bubble {
            border-left: 1px solid color-mix(in srgb, var(--dj-ch-acc) 26%, var(--dj-card-line, rgba(173,138,75,.32))) !important;
            border-right: 3px solid var(--dj-ch-acc) !important;
            border-radius: 10px 2px 10px 10px !important;
            background: linear-gradient(252deg, color-mix(in srgb, var(--dj-ch-acc) 8%, transparent) 0%, transparent 52%), var(--dj-card-surface, rgba(255,254,250,.90)) !important;
          }
          html[data-dj-tone="warm"] .dj-dlg-stage.is-player .dj-dlg-stage-bubble {
            border-radius: 10px 1px 10px 1px !important;
            background: linear-gradient(252deg, color-mix(in srgb, var(--dj-ch-acc) 8.5%, transparent) 0%, transparent 52%), #fbf3e1 !important;
          }
          html[data-dj-tone="night"] .dj-dlg-stage.is-player .dj-dlg-stage-bubble {
            border-radius: 0 !important;
            background: linear-gradient(248deg, color-mix(in srgb, var(--dj-ch-acc) 12%, transparent) 0%, transparent 50%), #131a22 !important;
          }
          .dj-dlg-stage.is-player .dj-dlg-stage-bubble::after {
            right: auto !important;
            left: 10px !important;
            content: "“" !important;
          }
          /* 仅卷首 / 纯文字模式：去花括号清雅古籍对白行 */
          #chat .mes .mes_text .custom-dj-story-body > p.dj-dlg-plain,
          #chat .mes .mes_text .dj-story-body > p.dj-dlg-plain,
          .custom-dj-story-body > p.dj-dlg-plain,
          .dj-story-body > p.dj-dlg-plain {
            text-indent: 2em !important;
            margin: 0 0 1.08em !important;
            padding: 0 !important;
            background: transparent !important;
            border: none !important;
          }
          .dj-dlg-plain-nm {
            font-weight: 600 !important;
            color: var(--dj-card-cel, #2a5b60) !important;
            letter-spacing: .06em !important;
          }
          html[data-dj-tone="night"] .dj-dlg-plain-nm {
            color: #d6b676 !important;
          }
          .dj-dlg-plain-sep {
            color: var(--dj-card-mute, #7c878d) !important;
          }
          .dj-dlg-plain-q {
            font-family: "LXGW WenKai Screen", "LXGW WenKai", "Kaiti SC", "STKaiti", serif !important;
            color: var(--dj-story-quote, #22484c) !important;
          }
          .dj-dlg-plain-tail {
            color: var(--dj-card-soft, #4b5860) !important;
          }
          .dj-dlg-stage-tail {
            font-family: var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: calc(var(--dj-story-fs, 16px) - 1.5px) !important;
            line-height: 1.72 !important;
            color: var(--dj-card-soft, #4b5860) !important;
            margin-top: 2px !important;
          }
          /* ── 桌面端「紧凑」档：76×76 精致并排 ── */
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage,
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-repeat,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-repeat {
            grid-template-columns: 76px minmax(0, 1fr) !important;
            gap: 14px !important;
          }
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player,
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player.is-repeat,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player.is-repeat {
            grid-template-columns: minmax(0, 1fr) 76px !important;
            gap: 14px !important;
          }
          html[data-dj-ava-layout="compact"] .dj-dlg-repeat-rail,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player .dj-dlg-repeat-rail { width: 76px !important; }
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage-ava,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage-ava,
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player .dj-dlg-stage-ava,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player .dj-dlg-stage-ava { width: 76px !important; height: 76px !important; }
          html[data-dj-ava-layout="compact"] .dj-dlg-ava-glyph { font-size: 28px !important; }
          html[data-dj-ava-layout="compact"] .dj-dlg-sigil { width: 18px !important; height: 18px !important; font-size: 9.5px !important; }
          html[data-dj-ava-layout="compact"] .dj-dlg-debut-chop { font-size: 8.5px !important; padding: 1px 4px !important; top: 4px !important; left: 4px !important; }

          @media (max-width: 640px) {
            /* 手机默认「标准」档：顶置 54×54 方像与名号同行，气泡独享 100% 全宽（每行 18+ 字，彻底解决挤字换行！） */
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-hero,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero {
              grid-template-columns: 54px minmax(0, 1fr) !important;
              grid-template-rows: auto auto !important;
              gap: 8px 10px !important;
              align-items: center !important;
              margin: 16px 0 !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-hero.is-player,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero.is-player {
              grid-template-columns: minmax(0, 1fr) 54px !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero .dj-dlg-stage-main {
              display: contents !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-hero .dj-dlg-stage-ava,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero .dj-dlg-stage-ava {
              grid-column: 1 !important;
              grid-row: 1 !important;
              width: 54px !important;
              height: 54px !important;
              margin: 0 !important;
              padding: 2px !important;
              border-radius: 7px !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-hero.is-player .dj-dlg-stage-ava,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero.is-player .dj-dlg-stage-ava {
              grid-column: 2 !important;
              grid-row: 1 !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero .dj-dlg-stage-head {
              grid-column: 2 !important;
              grid-row: 1 !important;
              align-self: center !important;
              gap: 6px !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero.is-player .dj-dlg-stage-head {
              grid-column: 1 !important;
              grid-row: 1 !important;
              justify-content: flex-end !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero .dj-dlg-stage-bubble {
              grid-column: 1 / -1 !important;
              grid-row: 2 !important;
              padding: 10px 13px !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-repeat,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-repeat,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-repeat.is-player,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-repeat.is-player {
              grid-template-columns: minmax(0, 1fr) !important;
              gap: 0 !important;
              margin: 12px 0 14px !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-repeat .dj-dlg-repeat-rail {
              display: none !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-ava-glyph { font-size: 22px !important; }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-sigil { width: 15px !important; height: 15px !important; font-size: 8.5px !important; right: 2px !important; bottom: 2px !important; }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-debut-chop { font-size: 8px !important; padding: 0 3px !important; top: 3px !important; left: 3px !important; }

            /* 手机「紧凑」档：52×52 精致左右并排 */
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage,
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-repeat,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-repeat {
              grid-template-columns: 52px minmax(0, 1fr) !important;
              gap: 10px !important;
              margin: 14px 0 !important;
            }
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player,
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player.is-repeat,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player.is-repeat {
              grid-template-columns: minmax(0, 1fr) 52px !important;
              gap: 10px !important;
            }
            html[data-dj-ava-layout="compact"] .dj-dlg-repeat-rail,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player .dj-dlg-repeat-rail { width: 52px !important; }
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage-ava,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage-ava,
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player .dj-dlg-stage-ava,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player .dj-dlg-stage-ava { width: 52px !important; height: 52px !important; padding: 2px !important; }
            html[data-dj-ava-layout="compact"] .dj-dlg-ava-glyph { font-size: 21px !important; }
            html[data-dj-ava-layout="compact"] .dj-dlg-sigil { width: 15px !important; height: 15px !important; font-size: 8.5px !important; right: 2px !important; bottom: 2px !important; }
            html[data-dj-ava-layout="compact"] .dj-dlg-debut-chop { font-size: 8px !important; padding: 0 3px !important; top: 3px !important; left: 3px !important; }

            /* 手机「大像」档：76×76 并排（适合平板/折叠屏） */
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage,
            html[data-dj-ava-layout="large"] .dj-dlg-stage,
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage.is-repeat,
            html[data-dj-ava-layout="large"] .dj-dlg-stage.is-repeat {
              grid-template-columns: 76px minmax(0, 1fr) !important;
              gap: 11px !important;
              margin: 16px 0 !important;
            }
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage.is-player,
            html[data-dj-ava-layout="large"] .dj-dlg-stage.is-player,
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage.is-player.is-repeat,
            html[data-dj-ava-layout="large"] .dj-dlg-stage.is-player.is-repeat {
              grid-template-columns: minmax(0, 1fr) 76px !important;
              gap: 11px !important;
            }
            html[data-dj-ava-layout="large"] .dj-dlg-repeat-rail,
            html[data-dj-ava-layout="large"] .dj-dlg-stage.is-player .dj-dlg-repeat-rail { width: 76px !important; }
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage-ava,
            html[data-dj-ava-layout="large"] .dj-dlg-stage-ava,
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage.is-player .dj-dlg-stage-ava,
            html[data-dj-ava-layout="large"] .dj-dlg-stage.is-player .dj-dlg-stage-ava { width: 76px !important; height: 76px !important; }
            html[data-dj-ava-layout="large"] .dj-dlg-ava-glyph { font-size: 28px !important; }

            .dj-dlg-stage-name { font-size: 16px !important; }
            .dj-dlg-stage-bubble { padding: 10px 12px !important; }
          }
          @media (max-width: 640px) {
            #chat .mes .mes_text .custom-dj-story-frame,
            #chat .mes .mes_text .dj-story-frame {
              padding: 12px 15px 16px !important;
            }
            #chat .mes .mes_text :is(.dj-sc-24h, .custom-dj-sc-24h),
          .dj-sc-24h, .custom-dj-sc-24h {
            font-weight: 400 !important;
            font-size: 11px !important;
            color: var(--dj-card-soft, #4a565d) !important;
            opacity: .84 !important;
            margin-left: 4px !important;
            letter-spacing: .04em !important;
            font-variant-numeric: tabular-nums !important;
          }
          #chat .mes .mes_text :is(.dj-bd-card.dj-bd-has-cg,.custom-dj-bd-card.dj-bd-has-cg),
            .dj-bd-card.dj-bd-has-cg {
              padding-right: 88px !important;
              min-height: 120px !important;
            }
            #chat .mes .mes_text .dj-bd-cg-medallion,
            .dj-bd-cg-medallion {
              width: 64px !important;
              top: 12px !important;
              right: 10px !important;
            }
          }
        `;
      }
    } catch (e) {}
  })();

