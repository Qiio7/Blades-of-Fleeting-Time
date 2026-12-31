  // ── 宽容内嵌演出卡片解析与原位渲染引擎（10 张 [字段|值] 卡片统一收口） ──
  const INLINE_CARD_CSS = '__DJ_INLINE_CARD_STYLES__';
  const XC_KIND_RE = /^(?:custom-)?dj-xc-(combat|breakthrough|proficiency|gazette|rumor|festival|notice|sect_affair|livelihood|bond)$/;
  const XC_ART = {
    combat: BLADE_COMBAT_IMG,
    proficiency: '__ART_PROFICIENCY_ART__',
    gazette: '__ART_GAZETTE_BANNER__',
    rumor: '__ART_RUMOR_SLIP__',
    festival: '__ART_FESTIVAL_SCROLL__',
    notice: '__ART_NOTICE_BOARD__',
    sect_affair: '__ART_SECT_AFFAIR__',
    livelihood: '__ART_LIVELIHOOD_BANNER__',
    bond: '__ART_BOND_SCROLL__'
  };
  const XC_CB_SLASH_SVG = '<svg class="dj-cb-slash" viewBox="0 0 1000 320" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="djCbG1" x1="0%" y1="0%" x2="90%" y2="85%"><stop offset="0%" stop-color="var(--dj-cb-me-bg,rgba(42,91,96,.13))"/><stop offset="78%" stop-color="var(--dj-cb-me-bg,rgba(42,91,96,.13))" stop-opacity=".18"/><stop offset="100%" stop-color="transparent"/></linearGradient><linearGradient id="djCbG2" x1="100%" y1="100%" x2="10%" y2="15%"><stop offset="0%" stop-color="var(--dj-cb-foe-bg,rgba(165,48,42,.12))"/><stop offset="78%" stop-color="var(--dj-cb-foe-bg,rgba(165,48,42,.12))" stop-opacity=".18"/><stop offset="100%" stop-color="transparent"/></linearGradient><linearGradient id="djCbBlade" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="var(--dj-cb-slash-ink,#222b31)" stop-opacity=".12"/><stop offset="32%" stop-color="var(--dj-cb-slash-ink,#222b31)" stop-opacity=".86"/><stop offset="50%" stop-color="var(--dj-card-gold,#ad8a4b)" stop-opacity="1"/><stop offset="68%" stop-color="var(--dj-cb-slash-ink,#222b31)" stop-opacity=".86"/><stop offset="100%" stop-color="var(--dj-cb-slash-ink,#222b31)" stop-opacity=".12"/></linearGradient><linearGradient id="djCbCross" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="transparent"/><stop offset="28%" stop-color="var(--dj-cb-cross-ink,rgba(34,43,49,.22))"/><stop offset="50%" stop-color="var(--dj-card-red,#a6342e)" stop-opacity=".52"/><stop offset="72%" stop-color="var(--dj-cb-cross-ink,rgba(34,43,49,.22))"/><stop offset="100%" stop-color="transparent"/></linearGradient></defs><polygon points="0,0 594,0 406,320 0,320" fill="url(#djCbG1)"/><polygon points="594,0 1000,0 1000,320 406,320" fill="url(#djCbG2)"/><polygon points="215,0 226,0 785,320 774,320" fill="url(#djCbCross)" opacity=".65"/><line x1="255" y1="0" x2="745" y2="320" stroke="var(--dj-cb-cross-ink,rgba(34,43,49,.22))" stroke-width="1.2" vector-effect="non-scaling-stroke"/><line x1="70" y1="176" x2="930" y2="144" stroke="var(--dj-card-gold,#ad8a4b)" stroke-width="1" stroke-opacity=".26" vector-effect="non-scaling-stroke"/><polygon points="592,0 597,0 408,320 403,320" fill="url(#djCbBlade)"/><line x1="607" y1="0" x2="419" y2="320" stroke="var(--dj-card-gold,#ad8a4b)" stroke-width="1.2" stroke-opacity=".46" vector-effect="non-scaling-stroke"/><line x1="581" y1="0" x2="393" y2="320" stroke="var(--dj-cb-slash-ink,#222b31)" stroke-width="1" stroke-opacity=".34" vector-effect="non-scaling-stroke"/><line x1="452" y1="108" x2="548" y2="212" stroke="var(--dj-card-red,#a6342e)" stroke-width="1.4" stroke-opacity=".42" vector-effect="non-scaling-stroke"/><circle cx="446" cy="118" r="2.6" fill="var(--dj-card-red,#a6342e)" opacity=".55"/><circle cx="556" cy="204" r="2.2" fill="var(--dj-card-gold,#ad8a4b)" opacity=".65"/><circle cx="534" cy="108" r="1.8" fill="var(--dj-cb-slash-ink,#222b31)" opacity=".45"/><circle cx="468" cy="214" r="2" fill="var(--dj-cb-slash-ink,#222b31)" opacity=".4"/></svg>';
  const XC_CB_MED_SVG = '<svg class="dj-cb-med-svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="39" fill="var(--dj-cb-med-bg,#f6f1e6)" fill-opacity=".94"/><path d="M 19,27 A 39,39 0 0,1 67,15" fill="none" stroke="var(--dj-cb-slash-ink,#222b31)" stroke-width="3.6" stroke-linecap="round" opacity=".78"/><path d="M 81,73 A 39,39 0 0,1 33,85" fill="none" stroke="var(--dj-cb-slash-ink,#222b31)" stroke-width="3.2" stroke-linecap="round" opacity=".72"/><path d="M 76,22 A 44,44 0 0,1 85,68" fill="none" stroke="var(--dj-card-gold,#ad8a4b)" stroke-width="1.5" stroke-linecap="round" opacity=".88"/><path d="M 24,78 A 44,44 0 0,1 15,32" fill="none" stroke="var(--dj-card-gold,#ad8a4b)" stroke-width="1.5" stroke-linecap="round" opacity=".88"/><circle cx="50" cy="50" r="33" fill="none" stroke="var(--dj-card-red,#a6342e)" stroke-width=".9" stroke-dasharray="18 6 4 6" opacity=".48"/><line x1="10" y1="88" x2="90" y2="12" stroke="var(--dj-card-gold,#ad8a4b)" stroke-width="1.1" opacity=".42"/><line x1="16" y1="22" x2="84" y2="78" stroke="var(--dj-card-red,#a6342e)" stroke-width=".9" opacity=".32"/></svg>';

  function isMessageCurrentlyGenerating(el) {
    try {
      const mes = el && el.closest ? el.closest('.mes') : null;
      if (mes && (mes.classList.contains('is_generating') || mes.classList.contains('streaming'))) return true;
      const stopBtn = hostDoc && hostDoc.getElementById ? hostDoc.getElementById('stop_but') : null;
      const isStoppingVisible = Boolean(stopBtn && stopBtn.style && stopBtn.style.display && stopBtn.style.display !== 'none');
      if (isStoppingVisible && mes) {
        const allMes = hostDoc.querySelectorAll('#chat .mes');
        if (allMes.length && allMes[allMes.length - 1] === mes) return true;
      }
    } catch (_) {}
    return false;
  }

  function ensureInlineCardStyles() {
    try {
      if (!hostDoc || !hostDoc.head) return;
      const STYLE_ID = 'djqln-inline-cards-style';
      const extraCss = [
        '.dj-xc-raw,.custom-dj-xc-raw{display:none!important}',
        '.dj-xc-extra-notes{margin-top:8px;padding-top:6px;border-top:1px dashed var(--dj-card-line,rgba(176,138,71,.34))}',
        '.dj-xc-extra-row{display:grid;grid-template-columns:76px minmax(0,1fr);gap:10px;align-items:baseline;padding:5px 0;font-size:12.6px;line-height:1.72;color:var(--dj-card-soft,#344149);border-bottom:1px dashed var(--dj-card-line,rgba(176,138,71,.22))}',
        '.dj-xc-extra-row:last-child{border-bottom:none;padding-bottom:0}',
        '.dj-xc-extra-row b{font-size:11.2px;letter-spacing:.12em;color:var(--dj-card-gold,#9a7436);font-weight:700;white-space:nowrap}',
        '.dj-xc-extra-row b::before{content:"◇ ";font-size:9px;opacity:.75}',
        '@media (max-width:640px){.dj-xc-extra-row{grid-template-columns:1fr;gap:2px}}'
      ].join('\n');
      const cardCss = (INLINE_CARD_CSS && !INLINE_CARD_CSS.startsWith('__DJ_INLINE_CARD')) ? INLINE_CARD_CSS : '';
      const fullCss = extraCss + (cardCss ? '\n' + cardCss : '');
      let st = hostDoc.getElementById(STYLE_ID);
      if (!st) {
        st = hostDoc.createElement('style');
        st.id = STYLE_ID;
        hostDoc.head.appendChild(st);
      }
      if (st.textContent !== fullCss) st.textContent = fullCss;
    } catch (_) {}
  }

  function parseInlineCardFields(raw) {
    let cleaned = String(raw || '').replace(/\r\n?/g, '\n').trim();
    if (!cleaned) return { items: [], fallbackText: '' };
    // 剥离模型偶发包在外层的 Markdown 代码围栏
    cleaned = cleaned.replace(/^```[^\n]*\n([\s\S]*?)\n```$/g, '$1').trim();
    if (!cleaned) return { items: [], fallbackText: '' };

    const cleanKey = (k) => String(k || '')
      .trim()
      .replace(/^(?:[-*•·◇◆]\s+|\d+[.、]\s*)+/, '')
      .replace(/^(?:\*\*|__)(.+?)(?:\*\*|__)$/, '$1')
      .trim();

    const items = [];
    // 模式 A（优先）：括号深度感知 + 行首未闭合恢复，保留值内嵌套 [..]/［..］ 及尾随附记
    const fieldHeadRe = /^[\[\［]\s*([^\]\］|｜:：\n]{1,20}?)\s*[|｜:：]/;
    const nextLineHeadRe = /^\s*[\[\［]\s*[^\]\］|｜:：\n]{1,20}?\s*[|｜:：]/;
    let outside = '';
    const flushOutside = () => {
      const t = outside.trim();
      outside = '';
      if (!t || !items.length) return;
      const prev = items[items.length - 1];
      prev.val = prev.val ? (prev.val + '\n' + t) : t;
    };
    let leadingOutside = '';

    let i = 0;
    while (i < cleaned.length) {
      const ch = cleaned[i];
      if (ch === '[' || ch === '［') {
        const hm = cleaned.slice(i).match(fieldHeadRe);
        if (hm) {
          if (items.length) {
            flushOutside();
          } else if (outside.trim()) {
            leadingOutside = outside.trim();
            outside = '';
          } else {
            outside = '';
          }
          const key = cleanKey(hm[1]);
          const valStart = i + hm[0].length;
          let j = valStart;
          let depth = 1;
          while (j < cleaned.length) {
            const c = cleaned[j];
            if (c === '[' || c === '［') {
              depth += 1;
            } else if (c === ']' || c === '］') {
              depth -= 1;
              if (depth === 0) break;
            } else if (c === '\n' && depth === 1 && nextLineHeadRe.test(cleaned.slice(j + 1))) {
              break;
            }
            j += 1;
          }
          const val = cleaned.slice(valStart, j).trim();
          if (key) {
            if (leadingOutside && !items.length) {
              items.push({ key: '附记', val: leadingOutside, used: false });
              leadingOutside = '';
            }
            items.push({ key, val, used: false });
          }
          i = (j < cleaned.length && (cleaned[j] === ']' || cleaned[j] === '］' || cleaned[j] === '\n'))
            ? (j + 1)
            : j;
          continue;
        }
      }
      outside += ch;
      i += 1;
    }
    if (items.length) flushOutside();

    // 模式 B（兜底）：无方括号的 键：值 / 键|值 行格式（自动剥离列表符与加粗星号）
    if (!items.length) {
      const lines = cleaned.split('\n');
      const lineRe = /^([^:：|｜,，。；;\n]{1,18}?)\s*[:：|｜]\s*(.*?)\s*$/;
      for (const ln of lines) {
        const stripped = ln.replace(/^\s*(?:[-*•·◇◆]\s+|\d+[.、]\s*)+/, '');
        const lm = stripped.match(lineRe);
        const key = lm ? cleanKey(lm[1]) : '';
        if (lm && key) {
          items.push({ key, val: String(lm[2] || '').trim(), used: false });
        } else if (items.length && ln.trim()) {
          const prev = items[items.length - 1];
          prev.val = prev.val ? (prev.val + '\n' + ln.trim()) : ln.trim();
        }
      }
    }

    const hasUsable = items.some(it => it.val);
    return {
      items: hasUsable ? items : [],
      fallbackText: hasUsable ? '' : cleaned
    };
  }

  function renderInlineCardHtml(kind, raw) {
    const parsed = parseInlineCardFields(raw);
    const items = parsed.items;
    const fb = parsed.fallbackText;
    if (!items.length && !fb) return '';

    const pick = (names) => {
      for (const name of names) {
        const exact = items.find(it => !it.used && it.key === name);
        if (exact) {
          exact.used = true;
          return { key: exact.key, val: exact.val };
        }
      }
      for (const name of names) {
        const compact = name.replace(/\s+/g, '');
        const fuzzy = items.find(it => !it.used && it.key.replace(/\s+/g, '') === compact);
        if (fuzzy) {
          fuzzy.used = true;
          return { key: fuzzy.key, val: fuzzy.val };
        }
      }
      return null;
    };

    const pickAll = (names) => {
      const matched = [];
      for (const it of items) {
        if (it.used || !it.val) continue;
        const compactKey = it.key.replace(/\s+/g, '');
        if (names.some(n => it.key === n || compactKey === n.replace(/\s+/g, ''))) {
          it.used = true;
          matched.push(it);
        }
      }
      if (!matched.length) return null;
      return { key: matched[0].key, val: matched.map(x => x.val).join('\n') };
    };

    const remaining = () => items.filter(it => !it.used && it.val);
    const fmtText = (txt) => esc(txt).replace(/\n/g, '<br>');
    const renderExtraBlock = (list) => {
      if (!list || !list.length) return '';
      return '<div class="dj-xc-extra-notes">' + list.map(it =>
        `<div class="dj-xc-extra-row"><b>${esc(it.key)}</b><div>${fmtText(it.val)}</div></div>`
      ).join('') + '</div>';
    };

    if (kind === 'combat') {
      const placeHit = pick(['战场', '交锋地点', '地点', '场域', '场景']);
      const roundHit = pick(['交手回合', '回合', '节拍']);
      let meHit = pickAll(['己方', '我方', '友方', '己方参战']);
      let foeHit = pickAll(['敌方', '对手', '敌手', '敌方参战']);
      let meVal = meHit ? meHit.val : '';
      let foeVal = foeHit ? foeHit.val : '';

      // 双方合写智能拆分：优先强分隔符，避免「一对双胞胎」「应对从容」误拆单字「对」
      if (!meVal || !foeVal) {
        const bothHit = pick(['交锋双方', '交战双方', '参战双方', '双方', '对阵']);
        if (bothHit && bothHit.val) {
          let splitParts = bothHit.val.split(/\s*(?:×|✕|✖|vs\.?|VS\.?|对阵|迎战)\s*/);
          if (splitParts.length < 2) {
            splitParts = bothHit.val.split(/\s+对\s+/);
          }
          if (splitParts.length >= 2) {
            if (!meVal) meVal = splitParts[0].trim();
            if (!foeVal) foeVal = splitParts.slice(1).join(' · ').trim();
          } else if (!meVal) {
            meVal = bothHit.val;
          }
        }
      }

      const fmtSingleSide = (line, isFoe) => {
        const txt = String(line || '').trim();
        if (!txt) return '';
        if (/[｜|]/.test(txt)) {
          const parts = txt.split(/\s*[｜|]\s*/).filter(Boolean);
          if (parts.length >= 2) {
            const namePart = parts[0];
            const realmPart = parts[1];
            const restPart = parts.slice(2).join(' · ');
            const headHtml = isFoe
              ? `<div class="dj-cb-who"><span class="dj-cb-realm">${esc(realmPart)}</span><strong class="dj-cb-name">${esc(namePart)}</strong></div>`
              : `<div class="dj-cb-who"><strong class="dj-cb-name">${esc(namePart)}</strong><span class="dj-cb-realm">${esc(realmPart)}</span></div>`;
            return headHtml + (restPart ? `<div class="dj-cb-arts">${esc(restPart)}</div>` : '');
          }
        }
        return esc(txt);
      };
      const fmtSide = (val, isFoe) => {
        const lines = String(val || '').split('\n').map(s => s.trim()).filter(Boolean);
        if (!lines.length) return '';
        return lines.map(ln => fmtSingleSide(ln, isFoe)).join('<div style="margin-top:4px"></div>');
      };

      const sitHit = pick(['境差态势', '阵型态势', '战局态势', '交锋态势', '态势']);
      const moveHit = pick(['关键一招', '拆招经过', '交手经过', '招式往来', '关键招式']);
      const resHit = pick(['战果消耗', '伤亡与耗气', '战果与消耗', '战果', '结果消耗', '结算']);
      const extras = remaining();

      const placeTxt = placeHit && roundHit
        ? `${placeHit.val} · ${roundHit.val}`
        : (placeHit ? placeHit.val : (roundHit ? roundHit.val : ''));

      const uniqueSlashSvg = (() => {
        renderInlineCardHtml._svgSeq = (renderInlineCardHtml._svgSeq || 0) + 1;
        const s = String(renderInlineCardHtml._svgSeq);
        return XC_CB_SLASH_SVG
          .replace(/id="(djCb(?:G1|G2|Blade|Cross))"/g, `id="$1_${s}"`)
          .replace(/url\(#(djCb(?:G1|G2|Blade|Cross))\)/g, `url(#$1_${s})`);
      })();
      const arenaHtml = (meVal || foeVal)
        ? `<div class="dj-cb-arena">${uniqueSlashSvg}<div class="dj-cb-side me"><div class="dj-cb-tag"><strong>己方</strong><small>出招</small></div><div class="dj-cb-val" data-dj-cb-fmt="1">${fmtSide(meVal, false)}</div></div><div class="dj-cb-msep" aria-hidden="true"><span class="dj-cb-msep-ball">交锋</span></div><div class="dj-cb-side foe"><div class="dj-cb-val" data-dj-cb-fmt="1">${fmtSide(foeVal, true)}</div><div class="dj-cb-tag"><small>迎锋</small><strong>敌方</strong></div></div><div class="dj-cb-med" aria-hidden="true">${XC_CB_MED_SVG}<span class="dj-cb-med-txt"><i>交</i><i>锋</i></span></div></div>`
        : '';

      const notes = [];
      if (sitHit && sitHit.val) notes.push(`<div class="dj-cb-note"><b>${esc(sitHit.key || '境差态势')}</b><div>${fmtText(sitHit.val)}</div></div>`);
      if (moveHit && moveHit.val) notes.push(`<div class="dj-cb-note"><b>${esc(moveHit.key || '关键一招')}</b><div>${fmtText(moveHit.val)}</div></div>`);
      for (const ex of extras) {
        notes.push(`<div class="dj-cb-note"><b>${esc(ex.key)}</b><div>${fmtText(ex.val)}</div></div>`);
      }
      if (resHit && resHit.val) notes.push(`<div class="dj-cb-note res"><b>${esc(resHit.key || '战果消耗')}</b><div>${fmtText(resHit.val)}</div></div>`);
      if (!notes.length && fb) notes.push(`<div class="dj-cb-note"><b>战报纪实</b><div>${fmtText(fb)}</div></div>`);

      return `<div class="dj-cb-card"><div class="dj-cb-top"><img class="dj-cb-bg" src="${XC_ART.combat}" alt="刀剑交锋"><div class="dj-cb-veil"></div><div class="dj-cb-head-l"><span class="dj-cb-crest">锋</span><span class="dj-cb-title">刀剑交锋演武笺</span></div>${placeTxt ? `<span class="dj-cb-place">${esc(placeTxt)}</span>` : ''}</div>${arenaHtml}${notes.length ? `<div class="dj-cb-notes">${notes.join('')}</div>` : ''}</div>`;
    }

    if (kind === 'breakthrough') {
      const spanHit = pick(['破境跨度', '突破跨度', '境界跨度', '跨度']);
      const procHit = pick(['破关经过', '突破经过', '破境经过', '过程']);
      const auraHit = pick(['天地余韵', '异象余韵', '余韵', '气象']);
      const gainHit = pick(['破境获益', '突破获益', '获益', '收获']);
      const extras = remaining();
      const rows = [];
      if (procHit && procHit.val) rows.push(`<div class="dj-bt-row"><div class="dj-bt-label">${esc(procHit.key || '破关经过')}</div><div class="dj-bt-val">${fmtText(procHit.val)}</div></div>`);
      if (auraHit && auraHit.val) rows.push(`<div class="dj-bt-row"><div class="dj-bt-label">${esc(auraHit.key || '天地余韵')}</div><div class="dj-bt-val">${fmtText(auraHit.val)}</div></div>`);
      for (const ex of extras) {
        rows.push(`<div class="dj-bt-row"><div class="dj-bt-label">${esc(ex.key)}</div><div class="dj-bt-val">${fmtText(ex.val)}</div></div>`);
      }
      if (gainHit && gainHit.val) rows.push(`<div class="dj-bt-row gain"><div class="dj-bt-label">${esc(gainHit.key || '破境获益')}</div><div class="dj-bt-val">${fmtText(gainHit.val)}</div></div>`);
      if (!rows.length && fb) rows.push(`<div class="dj-bt-row"><div class="dj-bt-label">破境纪实</div><div class="dj-bt-val">${fmtText(fb)}</div></div>`);
      return `<div class="dj-bt-card"><div class="dj-bt-bg"></div><div class="dj-bt-veil"></div><div class="dj-bt-inner"><div class="dj-bt-head"><div><div class="dj-bt-kicker">武道破境 · 经脉新成</div><div class="dj-bt-span">${esc(spanHit ? spanHit.val : '破境')}</div></div><span class="dj-bt-stamp">破境成</span></div><div class="dj-bt-rows">${rows.join('')}</div></div></div>`;
    }

    if (kind === 'proficiency') {
      const nameHit = pick(['招式', '武学', '武学名', '招式名']);
      const spanHit = pick(['领悟跨度', '熟练度跨度', '跨度', '境界跨度']);
      const oppHit = pick(['破招契机', '领悟契机', '契机']);
      const comHit = pick(['旁观评语', '评语', '见证评语', '旁评']);
      const gainHit = pick(['招式蜕变', '蜕变', '精进', '变化']);
      const extras = remaining();
      const rows = [];
      if (oppHit && oppHit.val) rows.push(`<div class="dj-pf-row"><b>${esc(oppHit.key || '破招契机')}</b><div>${fmtText(oppHit.val)}</div></div>`);
      if (comHit && comHit.val) rows.push(`<div class="dj-pf-row"><b>${esc(comHit.key || '旁观评语')}</b><div>${fmtText(comHit.val)}</div></div>`);
      for (const ex of extras) {
        rows.push(`<div class="dj-pf-row"><b>${esc(ex.key)}</b><div>${fmtText(ex.val)}</div></div>`);
      }
      if (gainHit && gainHit.val) rows.push(`<div class="dj-pf-row gain"><b>${esc(gainHit.key || '招式蜕变')}</b><div>${fmtText(gainHit.val)}</div></div>`);
      if (!rows.length && fb) rows.push(`<div class="dj-pf-row"><b>领悟纪实</b><div>${fmtText(fb)}</div></div>`);
      return `<div class="dj-pf-card"><img class="dj-pf-art" src="${XC_ART.proficiency}" alt=""><div class="dj-pf-veil"></div><div class="dj-pf-in"><div class="dj-pf-head"><div><div class="dj-pf-kicker">研武破招 · 领悟新境</div><div class="dj-pf-name">${esc(nameHit ? nameHit.val : '研武破招')}</div></div>${spanHit && spanHit.val ? `<span class="dj-pf-span">${esc(spanHit.val)}</span>` : ''}</div>${rows.join('')}</div></div>`;
    }

    if (kind === 'gazette') {
      const pubHit = pick(['刊名']);
      const dateHit = pick(['刊期', '日期', '期号']);
      const headHit = pick(['头版', '标题', '头条']);
      const bodyHit = pick(['纪事', '正文', '内容', '报道']);
      const comHit = pick(['名家短评', '短评', '评语']);
      const rumHit = pick(['江湖风声', '风声', '传闻', '余闻']);
      const extras = remaining();
      const cols = [];
      if (comHit && comHit.val) cols.push(`<div class="dj-gz-box"><h5>${esc(comHit.key || '名家短评')}</h5><p>${fmtText(comHit.val)}</p></div>`);
      if (rumHit && rumHit.val) cols.push(`<div class="dj-gz-box"><h5>${esc(rumHit.key || '江湖风声')}</h5><p>${fmtText(rumHit.val)}</p></div>`);
      const bodyTxt = bodyHit ? bodyHit.val : fb;
      return `<div class="dj-gz-wrap"><div class="dj-gz-hero"><img class="dj-gz-art" src="${XC_ART.gazette}" alt=""><div class="dj-gz-veil"></div><div class="dj-gz-mast"><div class="dj-gz-kicker"><span class="dj-gz-chop">雕版传钞</span>${dateHit && dateHit.val ? `<span class="dj-gz-date">${esc(dateHit.val)}</span>` : ''}</div><div class="dj-gz-name">${esc(pubHit && pubHit.val ? pubHit.val : '大景江湖录')}</div>${headHit && headHit.val ? `<h4 class="dj-gz-head">${esc(headHit.val)}</h4>` : ''}</div></div><div class="dj-gz-main">${bodyTxt ? `<p class="dj-gz-body">${fmtText(bodyTxt)}</p>` : ''}${cols.length ? `<div class="dj-gz-cols">${cols.join('')}</div>` : ''}${renderExtraBlock(extras)}</div></div>`;
    }

    if (kind === 'rumor') {
      const tagHit = pick(['类目', '类别', '类型']);
      const locHit = pick(['地点', '出处', '州郡', '时地']);
      const txtHit = pick(['风声', '传闻', '内容', '消息']);
      const extras = remaining();
      const mainTxt = txtHit ? txtHit.val : fb;
      return `<div class="dj-rm-wrap"><div class="dj-rm-slip"><img class="dj-rm-art" src="${XC_ART.rumor}" alt=""><div class="dj-rm-veil"></div><div class="dj-rm-in"><div class="dj-rm-head"><span class="dj-rm-kicker"><span>江湖听风笺</span><span class="dj-rm-tag">${esc(tagHit && tagHit.val ? tagHit.val : '风闻')}</span></span>${locHit && locHit.val ? `<span class="dj-rm-loc">✦ ${esc(locHit.val)}</span>` : ''}</div>${mainTxt ? `<p class="dj-rm-text">${fmtText(mainTxt)}</p>` : ''}${renderExtraBlock(extras)}<div class="dj-rm-foot">茶余偶闻 · 去留由心</div></div></div></div>`;
    }

    if (kind === 'festival') {
      const titleHit = pick(['节庆名', '节庆', '盛会', '名称']);
      const metaHit = pick(['时地', '时间地点', '地点', '时间']);
      const bodyHit = pick(['盛景白描', '盛景', '白描', '正文']);
      const noteHit = pick(['风物注记', '注记', '风物', '忌讳']);
      const extras = remaining();
      const bodyTxt = bodyHit ? bodyHit.val : fb;
      return `<div class="dj-fs-wrap"><div class="dj-fs-card"><img class="dj-fs-art" src="${XC_ART.festival}" alt=""><div class="dj-fs-veil"></div><div class="dj-fs-in"><div class="dj-fs-top"><span class="dj-fs-chop">岁时盛景</span><span class="dj-fs-title">${esc(titleHit && titleHit.val ? titleHit.val : '岁时节庆')}</span></div>${metaHit && metaHit.val ? `<div class="dj-fs-meta">${esc(metaHit.val)}</div>` : ''}${bodyTxt ? `<div class="dj-fs-body">${fmtText(bodyTxt)}</div>` : ''}${noteHit && noteHit.val ? `<div class="dj-fs-note">${fmtText(noteHit.val)}</div>` : ''}${extras.map(ex => `<div class="dj-fs-note">${esc(ex.key)}：${fmtText(ex.val)}</div>`).join('')}</div></div></div>`;
    }

    if (kind === 'notice') {
      const titleHit = pick(['匾题', '标题', '榜题', '令题']);
      const signHit = pick(['落款', '署名', '时地', '颁布方']);
      const bodyHit = pick(['正文', '内容', '告示']);
      const footHit = pick(['注记', '附注', '备注', '赏格']);
      const extras = remaining();
      const bodyTxt = bodyHit ? bodyHit.val : fb;
      return `<div class="dj-nb-wrap"><div class="dj-nb-card"><img class="dj-nb-art" src="${XC_ART.notice}" alt=""><div class="dj-nb-veil"></div><div class="dj-nb-in"><div class="dj-nb-head"><span class="dj-nb-title">${esc(titleHit && titleHit.val ? titleHit.val : '榜文令谕')}</span><span class="dj-nb-chop">榜文令谕</span></div>${signHit && signHit.val ? `<div class="dj-nb-sign">${esc(signHit.val)}</div>` : ''}${bodyTxt ? `<div class="dj-nb-body">${fmtText(bodyTxt)}</div>` : ''}${footHit && footHit.val ? `<div class="dj-nb-foot">${fmtText(footHit.val)}</div>` : ''}${renderExtraBlock(extras)}</div></div></div>`;
    }

    if (kind === 'sect_affair') {
      const catHit = pick(['事务类别', '类别', '类型']);
      const sectHit = pick(['门派名号', '门派', '宗门']);
      const titleHit = pick(['事务标题', '标题']);
      const bodyHit = pick(['事务正文', '正文', '经过']);
      const resHit = pick(['决议结果', '决议', '结果']);
      const quoteHit = pick(['门中议论', '议论', '众议']);
      const dateHit = pick(['落款日期', '落款', '日期']);
      const extras = remaining();
      const rawCat = catHit && catHit.val ? catHit.val.trim() : '事务';
      const chopTxt = rawCat.startsWith('门派') ? rawCat : ('门派' + rawCat);
      const bodyTxt = bodyHit ? bodyHit.val : fb;
      return `<div class="dj-sa-wrap"><div class="dj-sa-card"><img class="dj-sa-art" src="${XC_ART.sect_affair}" alt=""><div class="dj-sa-veil"></div><div class="dj-sa-in"><div class="dj-sa-top"><div class="dj-sa-left"><span class="dj-sa-chop">${esc(chopTxt)}</span>${sectHit && sectHit.val ? `<span class="dj-sa-sect">${esc(sectHit.val)}</span>` : ''}</div>${dateHit && dateHit.val ? `<span class="dj-sa-date">${esc(dateHit.val)}</span>` : ''}</div>${titleHit && titleHit.val ? `<div class="dj-sa-title">${esc(titleHit.val)}</div>` : ''}${bodyTxt ? `<div class="dj-sa-body">${fmtText(bodyTxt)}</div>` : ''}${resHit && resHit.val ? `<div class="dj-sa-res">决议：${fmtText(resHit.val)}</div>` : ''}${quoteHit && quoteHit.val ? `<div class="dj-sa-quote">${fmtText(quoteHit.val)}</div>` : ''}${renderExtraBlock(extras)}</div></div></div>`;
    }

    if (kind === 'livelihood') {
      const tradeHit = pick(['行当', '营生', '技艺', '类别']);
      const actHit = pick(['施展', '过程', '事项', '动作']);
      const bodyHit = pick(['成色', '经过', '品质', '详情']);
      const gainHit = pick(['收获', '收益', '实效', '报酬']);
      const extras = remaining();
      const bodyTxt = bodyHit ? bodyHit.val : fb;
      return `<div class="dj-lv-wrap"><div class="dj-lv-card"><img class="dj-lv-art" src="${XC_ART.livelihood}" alt=""><div class="dj-lv-veil"></div><div class="dj-lv-in"><div class="dj-lv-top"><span class="dj-lv-chop">${esc(tradeHit && tradeHit.val ? tradeHit.val : '江湖营生')}</span>${actHit && actHit.val ? `<span class="dj-lv-act">${esc(actHit.val)}</span>` : ''}</div>${bodyTxt ? `<div class="dj-lv-body">${fmtText(bodyTxt)}</div>` : ''}${gainHit && gainHit.val ? `<div class="dj-lv-gain">实效落账：${fmtText(gainHit.val)}</div>` : ''}${renderExtraBlock(extras)}</div></div></div>`;
    }

    if (kind === 'bond') {
      const titleHit = pick(['契名', '名目', '情契', '类别']);
      const namesHit = pick(['人物', '双方', '缔约人']);
      const vowHit = pick(['契语', '誓言', '誓词', '盟词']);
      const footHit = pick(['信物与印记', '信物', '印记', '见证']);
      const extras = remaining();
      const vowRaw = vowHit ? vowHit.val : fb;
      const vowTxt = String(vowRaw || '').replace(/^[「『]\s*([\s\S]*?)\s*[」』]$/, '$1');
      return `<div class="dj-bd-wrap"><div class="dj-bd-card"><img class="dj-bd-art" src="${XC_ART.bond}" alt=""><div class="dj-bd-veil"></div><div class="dj-bd-in"><div class="dj-bd-top"><span class="dj-bd-chop">${esc(titleHit && titleHit.val ? titleHit.val : '红笺缔契')}</span>${namesHit && namesHit.val ? `<span class="dj-bd-names">${esc(namesHit.val)}</span>` : ''}</div>${vowTxt ? `<div class="dj-bd-vow">「${fmtText(vowTxt)}」</div>` : ''}${footHit && footHit.val ? `<div class="dj-bd-foot">信物与印记：${fmtText(footHit.val)}</div>` : ''}${extras.map(ex => `<div class="dj-bd-foot">${esc(ex.key)}：${fmtText(ex.val)}</div>`).join('')}</div></div></div>`;
    }

    return '';
  }

  function renderInlineCards() {
    if (destroyed) return 0;
    let rendered = 0;
    try {
      ensureInlineCardStyles();
      const nodes = Array.from(hostDoc.querySelectorAll('.dj-xc-raw, .custom-dj-xc-raw'));
      for (const el of nodes) {
        if (!el || !el.parentNode) continue;
        // 流式输出期间暂缓消费，避免半截卡片被永久 replaceWith 销毁
        if (isMessageCurrentlyGenerating(el)) continue;
        let kind = '';
        for (const cls of Array.from(el.classList || [])) {
          const m = cls.match(XC_KIND_RE);
          if (m) { kind = m[1]; break; }
        }
        if (!kind) continue;
        const raw = el.textContent || '';
        const html = renderInlineCardHtml(kind, raw);
        if (!html) continue;
        const tmp = hostDoc.createElement('div');
        tmp.innerHTML = html;
        const cardNode = tmp.firstElementChild;
        if (!cardNode) continue;
        const parent = el.parentElement;
        if (parent && parent.tagName === 'P' && parent.childNodes.length === 1) {
          parent.replaceWith(cardNode);
        } else {
          el.replaceWith(cardNode);
        }
        rendered += 1;
      }
    } catch (_) {}
    return rendered;
  }
