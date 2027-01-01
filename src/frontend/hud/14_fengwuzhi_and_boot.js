  // ── 流年风物志（零常驻 DOM 懒挂载 · 关闭即销毁 · 4 镜像云端热升级 + 离线简版兜底）──
  const FW_STORAGE_KEY = 'djh_fw_v1';
  const FW_MIRRORS = [
    'https://fastly.jsdelivr.net/gh/Qiio7/Blades-of-Fleeting-Time@main/data/fengwuzhi.json',
    'https://testingcf.jsdelivr.net/gh/Qiio7/Blades-of-Fleeting-Time@main/data/fengwuzhi.json',
    'https://cdn.jsdelivr.net/gh/Qiio7/Blades-of-Fleeting-Time@main/data/fengwuzhi.json',
    'https://raw.githubusercontent.com/Qiio7/Blades-of-Fleeting-Time/main/data/fengwuzhi.json'
  ];
  const FW_DIP_CLASS = {
    '同气连枝': 'ally',
    '守望相助': 'help',
    '井水不犯': 'neutral',
    '势同水火': 'hostile',
    '血海深仇': 'blood'
  };
  let _fwData = null;
  let _fwSource = 'lite';
  let _fwLoading = false;
  let _fwError = '';
  let _fwEscHandler = null;
  const fwState = {
    tab: 'provinces',
    q: '',
    activeProv: '全部',
    factionExpanded: new Set(),
    charProv: '全部',
    charGender: '全部',
    charOnlyPortrait: false,
    storyProv: '全部',
    storyTag: '全部',
    almanacSub: 'rankings',
    overviewId: '',
    detailChar: '',
    detailPure: false
  };

  function getFwData() {
    if (_fwData) return _fwData;
    try {
      const cached = sessionStorage.getItem(FW_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Array.isArray(parsed.provinces) && Array.isArray(parsed.characters)) {
          _fwData = parsed;
          _fwSource = 'cloud';
          return _fwData;
        }
      }
    } catch (_) {}
    const lite = (FW_LITE && typeof FW_LITE === 'object') ? FW_LITE : {};
    return {
      provinces: Array.isArray(lite.provinces) ? lite.provinces : [],
      factions: Array.isArray(lite.factions) ? lite.factions : [],
      characters: Array.isArray(lite.characters) ? lite.characters : [],
      storylines: Array.isArray(lite.storylines) ? lite.storylines : [],
      rankings: Array.isArray(lite.rankings) ? lite.rankings : [],
      livelihoods: Array.isArray(lite.livelihoods) ? lite.livelihoods : [],
      festivals: Array.isArray(lite.festivals) ? lite.festivals : [],
      secret_realms: Array.isArray(lite.secret_realms) ? lite.secret_realms : [],
      overview: Array.isArray(lite.overview) ? lite.overview : []
    };
  }

  async function fetchFullFengwuzhi(force) {
    if (destroyed) return false;
    if (!force && (_fwSource === 'cloud' || _fwLoading)) return _fwSource === 'cloud';
    const fetchFn = typeof fetch === 'function' ? fetch : (hostWin && hostWin.fetch);
    if (typeof fetchFn !== 'function') {
      _fwLoading = false;
      _fwError = '当前环境不支持网络拉取，展示离线简版';
      if ($id('djhFwBack')) updateFwChrome();
      return false;
    }
    _fwLoading = true;
    _fwError = '';
    if ($id('djhFwBack')) updateFwChrome();
    let loaded = null;
    for (const u of FW_MIRRORS) {
      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, 6000) : null;
      try {
        const url = force ? `${u}?t=${Date.now()}` : u;
        const res = await fetchFn(url, ctrl ? { signal: ctrl.signal, cache: force ? 'no-cache' : 'default' } : { cache: force ? 'no-cache' : 'default' });
        if (timer) clearTimeout(timer);
        if (res && res.ok) {
          const json = await res.json();
          if (json && Array.isArray(json.provinces) && Array.isArray(json.characters)) {
            loaded = json;
            break;
          }
        }
      } catch (_) {
        if (timer) clearTimeout(timer);
      }
    }
    _fwLoading = false;
    if (loaded) {
      _fwData = loaded;
      _fwSource = 'cloud';
      _fwError = '';
      if (!fwState.overviewId && Array.isArray(loaded.overview) && loaded.overview[0]) {
        fwState.overviewId = loaded.overview[0].id;
      }
      try { sessionStorage.setItem(FW_STORAGE_KEY, JSON.stringify(loaded)); } catch (_) {}
      if (!destroyed && $id('djhFwBack')) {
        const bodyEl = $id('djhFwBody');
        const prevTop = bodyEl ? bodyEl.scrollTop : 0;
        updateFwChrome();
        renderFwBody();
        if (bodyEl) bodyEl.scrollTop = prevTop;
      }
      return true;
    }
    _fwError = '云端完整版暂不可达（当前显示离线简版）';
    if (!destroyed && $id('djhFwBack')) updateFwChrome();
    return false;
  }

  function fwMatch(obj, q) {
    if (!q) return true;
    return JSON.stringify(obj).toLowerCase().includes(q.toLowerCase());
  }

  function maskFwChar(ch) {
    if (!ch || typeof ch !== 'object') return ch;
    const sd = ui.stat || {};
    const liveNpc = (sd.人物 && sd.人物[ch.name]) || null;
    const uiView = resolveUiNpcView(ch.name, sd);
    const mv = uiView.mv || {};
    const rule = typeof HUD_HIDDEN_ID_MAP === 'object' && HUD_HIDDEN_ID_MAP ? HUD_HIDDEN_ID_MAP[ch.name] : null;
    const doneArr = (sd && sd.江湖 && sd.江湖.剧情线 && Array.isArray(sd.江湖.剧情线.已完成)) ? sd.江湖.剧情线.已完成 : [];
    const dualPairs = (typeof HUD_DUAL_PAIRS !== 'undefined' && Array.isArray(HUD_DUAL_PAIRS)) ? HUD_DUAL_PAIRS : [];
    const matchedPair = dualPairs.find(p => p.surface === ch.name || p.truth === ch.name);
    const pairAlt = matchedPair ? (matchedPair.surface === ch.name ? matchedPair.truth : matchedPair.surface) : '';
    const pairNpc = (sd.人物 && pairAlt && sd.人物[pairAlt]) || null;
    const revealed = Boolean(
      (liveNpc && liveNpc.身份已揭晓 === true)
      || (pairNpc && pairNpc.身份已揭晓 === true)
      || (uiView.hasNpc && !mv.masked)
      || (rule && Array.isArray(rule.revealPlots) && rule.revealPlots.some(p => doneArr.includes(p)))
    );
    if (revealed || (!mv.masked && !rule)) return ch;
    const dispName = (mv.masked && mv.dispName) || (rule && rule.alias) || ch.name;
    const realmStr = (rule && rule.realm) ? getRealmName(rule.realm) : (mv.realmObj && typeof mv.realmObj === 'object' ? getRealmName(mv.realmObj) : ch.realm);
    const sectStr = (rule && rule.sect) || (mv.masked ? mv.sect : ch.faction) || ch.faction;
    const roleStr = (rule && rule.role) || (mv.masked ? mv.role : ch.identity) || ch.identity;
    return {
      ...ch,
      _origName: ch.name,
      name: dispName,
      faction: sectStr,
      realm: realmStr,
      identity: roleStr,
      public_skills: (rule && rule.hideArts) ? [] : (ch.public_skills || []),
    };
  }

  function fwTabHits(data, q) {
    if (!q) return null;
    const provHits = (data.provinces || []).filter(p => fwMatch(p, q)).length + (data.factions || []).filter(f => fwMatch(f, q)).length;
    const charHits = (data.characters || []).map(maskFwChar).filter(c => fwMatch(c, q)).length;
    const storyHits = (data.storylines || []).filter(s => fwMatch(s, q)).length;
    const almHits = (data.rankings || []).filter(r => fwMatch(r, q)).length
      + (data.livelihoods || []).filter(l => fwMatch(l, q)).length
      + (data.festivals || []).filter(f => fwMatch(f, q)).length
      + (data.secret_realms || []).filter(sr => fwMatch(sr, q)).length;
    const econ = getEconEngine();
    const beastHits = ((econ && econ.SHANHAI_BEAST_CODEX) || []).filter(b => `${b.name}${b.owner}${b.prov}${b.role}${b.realmEq}${b.brief}`.toLowerCase().includes(q.toLowerCase())).length;
    const ovHits = (data.overview || []).filter(o => fwMatch(o, q)).length;
    return { provinces: provHits, characters: charHits, storylines: storyHits, almanac: almHits, beasts: beastHits, overview: ovHits };
  }

  function fwCloudHint(label) {
    if (_fwSource === 'cloud') return '';
    return `
      <div class="djh-fw-empty">
        <div>${esc(label)}需完整云端风物志数据支持。</div>
        <div style="margin-top:8px;">
          ${_fwLoading
            ? '<span class="djh-fw-pill warn">正在从云端同步完整风物志（4 重镜像）…</span>'
            : `<button type="button" class="djh-btn on" data-fw-retry="1">↻ 重新拉取云端完整版</button>`}
        </div>
      </div>`;
  }

  function renderFwProvinces(data, q, charMap) {
    const provs = data.provinces || [];
    const factions = data.factions || [];
    const provMap = new Map(provs.map(p => [p.name, p]));
    const activeObj = fwState.activeProv !== '全部' ? provMap.get(fwState.activeProv) : (provs[0] || null);
    const pinsHtml = provs.map(p => {
      const sel = fwState.activeProv === p.name;
      return `<button type="button" class="djh-pin ${sel ? 'sel' : ''}" data-fw-prov="${esc(p.name)}" style="left:${p.x}%;top:${p.y}%;"><i class="djh-pin-dot"></i><span>${esc(p.name)}</span></button>`;
    }).join('');

    const provCardHtml = activeObj ? `
      <div class="djh-fw-prov-card">
        <div class="djh-fw-card-head">
          <div>
            <h4 class="djh-fw-card-title">${esc(activeObj.name)} · ${esc(activeObj.capital || '')}</h4>
            <span class="djh-fw-badge gold" style="margin-top:4px;">${esc(activeObj.macro || '')}</span>
          </div>
          ${fwState.activeProv !== '全部'
            ? '<button type="button" class="djh-fw-chip" id="djhFwResetProv">全部十二州</button>'
            : '<span class="djh-fw-badge">点击舆图州名筛选</span>'}
        </div>
        ${activeObj.poem ? `<div class="djh-fw-poem">${esc(activeObj.poem)}</div>` : ''}
        ${activeObj.overview ? `<div style="font-size:12.5px;color:var(--f-soft);line-height:1.7;">${esc(activeObj.overview)}</div>` : ''}
        ${activeObj.towns ? `<div style="font-size:12px;color:var(--f-soft);"><b>重镇：</b>${esc(activeObj.towns)}</div>` : ''}
        ${activeObj.geography ? `<div style="font-size:12px;color:var(--f-soft);"><b>地理：</b>${esc(activeObj.geography)}</div>` : ''}
        ${Array.isArray(activeObj.landmarks) && activeObj.landmarks.length ? `<div style="font-size:12px;color:var(--f-soft);"><b>要地：</b>${activeObj.landmarks.map(esc).join(' ／ ')}</div>` : ''}
        ${activeObj.flavors ? `<div style="font-size:12px;color:var(--f-soft);"><b>风物：</b>${esc(activeObj.flavors)}</div>` : ''}
        ${activeObj.jianghu ? `<div style="font-size:12px;color:var(--f-soft);"><b>江湖：</b>${esc(activeObj.jianghu)}</div>` : ''}
        ${Array.isArray(activeObj.neighbors) && activeObj.neighbors.length ? `
          <div>
            <div style="font-size:11.5px;color:var(--f-cel);font-weight:600;margin-bottom:5px;">官道驿程</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${activeObj.neighbors.map(nb => `<button type="button" class="djh-fw-chip" data-fw-jump="${esc(nb.to)}">→ ${esc(nb.to)}（步${nb.days_foot}日/马${nb.days_horse}日${nb.route ? ' · ' + esc(nb.route) : ''}）</button>`).join('')}
            </div>
          </div>` : ''}
      </div>` : '';

    const filteredFacs = factions.filter(f => {
      if (fwState.activeProv !== '全部' && f.province !== fwState.activeProv) return false;
      return fwMatch(f, q);
    });

    const facHtml = !factions.length
      ? fwCloudHint('46 处公开宗门势力（含 5 阶外交、驻地风物与武学阶梯）')
      : (filteredFacs.length ? `<div class="djh-fw-cards-2">${filteredFacs.map(f => {
          const isOpen = fwState.factionExpanded.has(f.name) || Boolean(q);
          const dips = (f.diplomacy || []).map(d => {
            const cls = FW_DIP_CLASS[d.tier] || 'neutral';
            return `<div class="djh-fw-dip-row"><span class="djh-fw-dip ${cls}">[${esc(d.tier)}]</span><span><b>${esc(d.target)}</b>${d.note ? ' · ' + esc(d.note) : ''}</span></div>`;
          }).join('');
          const leadersHtml = (f.leaders || []).map(ld => {
            const nm = String(ld).split(/[:：]/)[0].trim();
            return charMap.has(nm)
              ? `<button type="button" class="djh-fw-cast-chip" data-fw-char="${esc(nm)}">${esc(ld)}</button>`
              : `<span class="djh-fw-badge">${esc(ld)}</span>`;
          }).join('');
          return `
            <article class="djh-fw-card">
              <div class="djh-fw-card-head">
                <h4 class="djh-fw-card-title">${esc(f.name)}</h4>
                <span class="djh-fw-badge red">${esc(f.province)}</span>
              </div>
              <div style="font-size:12px;color:var(--f-cel);"><b>驻地：</b>${esc(f.base || f.province)}</div>
              <div style="font-size:12.5px;color:var(--f-soft);line-height:1.65;">${esc(f.stance || '')}</div>
              ${dips ? `<div style="display:flex;flex-direction:column;gap:4px;">${dips}</div>` : ''}
              <button type="button" class="djh-fw-chip" style="align-self:flex-start;" data-fw-fac="${esc(f.name)}">${isOpen ? '收起详情 ▲' : '展开风物、阶梯与武学 ▼'}</button>
              ${isOpen ? `
                <div class="djh-fw-subblock">
                  ${f.scenery && f.scenery.length ? `<div><h4>驻地风物</h4><ul class="djh-fw-ul">${f.scenery.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
                  ${f.ranks && f.ranks.length ? `<div><h4>门内架构与晋升阶梯</h4><ul class="djh-fw-ul">${f.ranks.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
                  ${f.arts && f.arts.length ? `<div><h4>核心功法传承</h4><ul class="djh-fw-ul">${f.arts.map(a => `<li><b>${esc(a.name)}</b>（${esc(a.cat)}）${a.desc ? '：' + esc(a.desc) : ''}</li>`).join('')}</ul></div>` : ''}
                  ${leadersHtml ? `<div><h4>公开核心人物</h4><div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:4px;">${leadersHtml}</div></div>` : ''}
                </div>` : ''}
            </article>`;
        }).join('')}</div>` : '<div class="djh-fw-empty">当前筛选条件下暂无符合的势力条目。</div>');

    return `
      <div class="djh-fw-sec-head">
        <h3>十二州舆图与公开势力</h3>
        <span class="djh-fw-sec-note">轻触州名切换路网驿程，联动筛选本州公开宗门（共 ${factions.length || '待同步'} 处）</span>
      </div>
      <div class="djh-fw-map-grid">
        <div class="djh-map-stage" style="margin-bottom:0;">
          ${MAP_IMG && MAP_IMG.startsWith('data:image/') ? `<img class="djh-map-bg" src="${MAP_IMG}" alt="大景十二州水墨舆图">` : ''}
          ${pinsHtml}
        </div>
        ${provCardHtml}
      </div>
      <div class="djh-fw-filter">
        <span style="font-size:12px;color:var(--f-mute);">筛选州属：</span>
        <button type="button" class="djh-fw-chip ${fwState.activeProv === '全部' ? 'on' : ''}" data-fw-prov-chip="全部">全部十二州</button>
        ${provs.map(p => `<button type="button" class="djh-fw-chip ${fwState.activeProv === p.name ? 'on' : ''}" data-fw-prov-chip="${esc(p.name)}">${esc(p.name)}</button>`).join('')}
      </div>
      ${facHtml}
    `;
  }

  function renderFwCharacters(data, q) {
    const provs = data.provinces || [];
    const chars = (data.characters || []).map(maskFwChar);
    let portraitTotal = 0;
    const withSpec = chars.map(ch => {
      const spec = resolvePortraitSpec(ch.name, { slot: 'scene', allowNsfw: false, sd: ui.stat || {} });
      if (spec) portraitTotal++;
      return { ch, spec };
    });
    const list = withSpec.filter(({ ch, spec }) => {
      if (fwState.charProv !== '全部' && ch.province !== fwState.charProv) return false;
      if (fwState.charGender !== '全部' && ch.gender !== fwState.charGender) return false;
      if (fwState.charOnlyPortrait && !spec) return false;
      return fwMatch(ch, q);
    });
    const cardsHtml = list.length ? list.map(({ ch, spec }) => {
      const artHtml = spec
        ? `${portraitImgTag(spec, ch.name, '')}${spec.total > 1 ? `<span class="djh-fw-char-cnt">${spec.total}幅</span>` : ''}`
        : makeSealHtml(ch.name);
      return `
        <button type="button" class="djh-fw-char-card" data-fw-char="${esc(ch.name)}">
          <div class="djh-fw-char-art" data-fw-seal-name="${esc(ch.name)}">${artHtml}</div>
          <div class="djh-fw-char-body">
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:5px;">
              <span class="djh-fw-char-name">${esc(ch.name)}</span>
              <span class="djh-fw-badge red">${esc(ch.province)}</span>
            </div>
            <div class="djh-fw-char-meta">${esc(ch.faction || '江湖散人')} · ${esc(ch.realm || '未明')}</div>
            <div class="djh-fw-char-id">${esc(ch.identity || '江湖中人')}</div>
          </div>
        </button>`;
    }).join('') : '<div class="djh-fw-empty">未找到符合条件的江湖人物。</div>';

    return `
      <div class="djh-fw-sec-head">
        <h3>江湖人物志</h3>
        <span class="djh-fw-sec-note">共 ${list.length} / ${chars.length} 位公开人物（含 ${portraitTotal} 位已绘丹青立绘）</span>
      </div>
      <div class="djh-fw-filter">
        <select id="djhFwCharProv" class="djh-select" aria-label="按州筛选人物">
          <option value="全部">全部十二州</option>
          ${provs.map(p => `<option value="${esc(p.name)}" ${fwState.charProv === p.name ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        </select>
        <select id="djhFwCharGen" class="djh-select" aria-label="按性别筛选人物">
          <option value="全部">男女不限</option>
          <option value="男" ${fwState.charGender === '男' ? 'selected' : ''}>男</option>
          <option value="女" ${fwState.charGender === '女' ? 'selected' : ''}>女</option>
        </select>
        <button type="button" class="djh-fw-chip ${fwState.charOnlyPortrait ? 'on' : ''}" id="djhFwOnlyCg">仅看有立绘 (${portraitTotal})</button>
        <button type="button" class="djh-fw-chip" id="djhFwResetChar">重置筛选</button>
      </div>
      <div class="djh-fw-char-grid">${cardsHtml}</div>
    `;
  }

  function renderFwCharDetail(rawCh) {
    const ch = maskFwChar(rawCh);
    const spec = resolvePortraitSpec(ch.name, { allowNsfw: false, sd: ui.stat || {} });
    const hasArt = Boolean(spec);
    const pure = fwState.detailPure && hasArt;
    const artInner = hasArt
      ? `${portraitImgTag(spec, ch.name, '')}
         <div class="djh-cg-art-dock">
           ${spec.total > 1 ? `
             <button type="button" class="djh-cg-dock-btn nav" id="djhFwPrevCg" title="上一幅丹青">‹</button>
             <span class="djh-cg-dock-num">${spec.idx + 1} / ${spec.total}</span>
             <button type="button" class="djh-cg-dock-btn nav" id="djhFwNextCg" title="下一幅丹青">›</button>
             <i class="djh-cg-dock-sep"></i>
           ` : ''}
           <button type="button" class="djh-cg-dock-btn" id="djhFwPureBtn">${pure ? '显录卷宗' : '纯画'}</button>
         </div>`
      : makeSealHtml(ch.name);
    const skillsHtml = Array.isArray(ch.public_skills) && ch.public_skills.length
      ? `<div style="display:flex;flex-wrap:wrap;gap:6px;">${ch.public_skills.map(s => `<span class="djh-fw-badge">${esc(s)}</span>`).join('')}</div>`
      : `<div class="djh-tl-v">${_fwSource === 'cloud' ? '未载公开武学' : '完整武学名录需云端完整版'}</div>`;

    return `
      <div class="djh-fw-detail-bar">
        <button type="button" class="djh-btn" id="djhFwBackList">← 返回名录</button>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:12px;color:var(--f-mute);">${esc(ch.province)} · ${esc(ch.faction || '江湖散人')}</span>
          ${hasArt && spec.total > 1 ? `<button type="button" class="djh-fw-chip" id="djhFwSwapTop">↻ 换画 ${spec.idx + 1}/${spec.total}</button>` : ''}
        </div>
      </div>
      <div class="djh-fw-detail ${pure ? 'pure' : ''}">
        <div class="djh-fw-detail-art ${hasArt && spec.total > 1 ? 'can-cycle' : ''}" id="djhFwDetailArt" data-fw-seal-name="${esc(ch.name)}">
          ${artInner}
        </div>
        <div class="djh-fw-detail-side">
          <div class="djh-npc-ed-head">
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <h3 class="djh-npc-ed-name">${esc(ch.name)}</h3>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <span class="djh-fw-badge red">${esc(ch.province)}</span>
                <span class="djh-fw-badge cel">${esc(ch.faction || '江湖散人')}</span>
                <span class="djh-fw-badge gold">${esc(ch.realm || '未明')}</span>
              </div>
            </div>
            <div class="djh-npc-ed-sub">
              <div style="font-size:13px;color:var(--f-ink);">${esc(ch.gender || '未知')} · ${esc(ch.age ? ch.age + '岁' : '年岁不详')}</div>
              <div class="djh-npc-ed-id">${esc(ch.identity || '江湖中人')}</div>
            </div>
          </div>
          <div class="djh-npc-tl">
            <div class="djh-tl-node">
              <div class="djh-tl-k">容貌仪态</div>
              <div class="djh-tl-v">${esc(ch.appearance || (_fwSource === 'cloud' ? '暂无详细绘录。' : '完整外貌绘录正在云端同步，或当前为离线简版。'))}</div>
            </div>
            <div class="djh-tl-node">
              <div class="djh-tl-k">出身与往事</div>
              <div class="djh-tl-v">${esc(ch.past || (_fwSource === 'cloud' ? '过往行迹未载。' : '完整出身与往事需云端完整版支持。'))}</div>
            </div>
            <div class="djh-tl-node">
              <div class="djh-tl-k">公开武学</div>
              ${skillsHtml}
            </div>
            <div class="djh-tl-node">
              <div class="djh-tl-k">随身兵刃</div>
              <div class="djh-tl-v">${esc(ch.public_weapon || (_fwSource === 'cloud' ? '无' : '见云端完整版'))}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderFwStorylines(data, q) {
    const provs = data.provinces || [];
    const stories = data.storylines || [];
    const tags = ['全部', '朝堂暗流', '江湖奇案', '市井趣事', '志怪悬疑', '边塞烽烟'];
    const list = stories.filter(s => {
      if (fwState.storyProv !== '全部' && s.province !== fwState.storyProv) return false;
      if (fwState.storyTag !== '全部' && s.tag !== fwState.storyTag) return false;
      return fwMatch(s, q);
    });
    const cardsHtml = list.length ? `<div class="djh-fw-cards-2">${list.map(st => {
      const tCls = st.tag === '朝堂暗流' ? 'red' : (st.tag === '志怪悬疑' ? 'cel' : (st.tag === '边塞烽烟' ? 'gold' : ''));
      const cast = Array.isArray(st.public_cast) ? st.public_cast : [];
      return `
        <article class="djh-fw-card">
          <div class="djh-fw-card-head">
            <h4 class="djh-fw-card-title">《${esc(st.title)}》</h4>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <span class="djh-fw-badge red">${esc(st.province)}</span>
              <span class="djh-fw-badge ${tCls}">${esc(st.tag)}</span>
            </div>
          </div>
          <div style="font-size:12px;color:var(--f-soft);"><b>涉事地界：</b>${esc(st.location)}</div>
          <div style="font-size:12px;color:var(--f-gold);"><b>传闻门槛：</b>${esc(st.threshold)}</div>
          <div class="djh-fw-rumor">${esc(st.rumor)}</div>
          ${cast.length ? `
            <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
              <span style="font-size:11.5px;color:var(--f-mute);">传闻牵涉：</span>
              ${cast.map(nm => `<button type="button" class="djh-fw-cast-chip" data-fw-char="${esc(nm)}">${esc(nm)}</button>`).join('')}
            </div>` : ''}
        </article>`;
    }).join('')}</div>` : '<div class="djh-fw-empty">未找到符合条件的江湖风声。</div>';

    return `
      <div class="djh-fw-sec-head">
        <h3>十二州茶楼风声</h3>
        <span class="djh-fw-sec-note">仅录市井茶楼公开闲闻，恪守无剧透原则（共 ${list.length} / ${stories.length} 卷）</span>
      </div>
      <div class="djh-fw-filter">
        <select id="djhFwStoryProv" class="djh-select" aria-label="按州筛选风声">
          <option value="全部">全部十二州</option>
          ${provs.map(p => `<option value="${esc(p.name)}" ${fwState.storyProv === p.name ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        </select>
        ${tags.map(t => `<button type="button" class="djh-fw-chip ${fwState.storyTag === t ? 'on' : ''}" data-fw-stag="${esc(t)}">${esc(t)}</button>`).join('')}
      </div>
      ${cardsHtml}
    `;
  }

  function linkifyFwEntry(txt, charMap) {
    const m = String(txt || '').match(/^(?:第[^:：]+[:：]\s*)?([^｜|：:\s]{2,5})｜/);
    if (m && charMap.has(m[1])) {
      const nm = m[1];
      return esc(txt).replace(esc(nm), `<button type="button" class="djh-fw-cast-chip" style="padding:0 6px;margin-right:3px;" data-fw-char="${esc(nm)}">${esc(nm)}</button>`);
    }
    return esc(txt);
  }

  function renderFwAlmanac(data, q, charMap) {
    const rankings = data.rankings || [];
    const livelihoods = data.livelihoods || [];
    const festivals = data.festivals || [];
    const realms = data.secret_realms || [];
    if (!rankings.length && !livelihoods.length && !festivals.length && !realms.length) {
      return `
        <div class="djh-fw-sec-head">
          <h3>榜谱岁时与秘境传闻</h3>
          <span class="djh-fw-sec-note">流年鉴三榜、八门营生、十四岁时节令与各地秘境传闻</span>
        </div>
        ${fwCloudHint('流年鉴三榜、八门营生、十四节令与各地秘境传闻')}
      `;
    }
    const subs = [
      ['rankings', `流年鉴三榜 (${rankings.length})`],
      ['livelihoods', `八门营生 (${livelihoods.length})`],
      ['festivals', `十四节令 (${festivals.length})`],
      ['secret_realms', `秘境传闻 (${realms.length})`]
    ];
    let bodyHtml = '';
    if (fwState.almanacSub === 'rankings') {
      const items = rankings.filter(r => fwMatch(r, q));
      bodyHtml = items.length ? `<div class="djh-fw-cards-2">${items.map(r => `
        <article class="djh-fw-card">
          <div class="djh-fw-card-head">
            <h4 class="djh-fw-card-title">${esc(r.name)}</h4>
            <span class="djh-fw-badge gold">${esc(r.subtitle || '')}</span>
          </div>
          ${(r.sections || []).map(sec => `
            <div class="djh-fw-subblock">
              <h4>${esc(sec.title)}</h4>
              <ul class="djh-fw-ul">${(sec.entries || []).map(e => `<li>${linkifyFwEntry(e, charMap)}</li>`).join('')}</ul>
            </div>`).join('')}
        </article>`).join('')}</div>` : '<div class="djh-fw-empty">未找到匹配的榜单条目。</div>';
    } else if (fwState.almanacSub === 'livelihoods') {
      const items = livelihoods.filter(l => fwMatch(l, q));
      bodyHtml = items.length ? `<div class="djh-fw-cards-2">${items.map(l => `
        <article class="djh-fw-card">
          <div class="djh-fw-card-head">
            <h4 class="djh-fw-card-title">营生 · ${esc(l.name)}</h4>
            <span class="djh-fw-badge cel">八门生计</span>
          </div>
          ${(l.sections || []).map(sec => `
            <div class="djh-fw-subblock">
              <h4>${esc(sec.title)}</h4>
              <ul class="djh-fw-ul">${(sec.items || []).map(it => `<li>${esc(it)}</li>`).join('')}</ul>
            </div>`).join('')}
        </article>`).join('')}</div>` : '<div class="djh-fw-empty">未找到匹配的营生条目。</div>';
    } else if (fwState.almanacSub === 'festivals') {
      const items = festivals.filter(f => fwMatch(f, q));
      bodyHtml = items.length ? `<div class="djh-fw-cards-2">${items.map(f => `
        <article class="djh-fw-card">
          <div class="djh-fw-card-head">
            <h4 class="djh-fw-card-title">${esc(f.name)}</h4>
            <span class="djh-fw-badge red">岁时节令</span>
          </div>
          ${f.season ? `<div style="font-size:12px;color:var(--f-gold);">${esc(f.season)}</div>` : ''}
          ${(f.sections || []).map(sec => `
            <div class="djh-fw-subblock">
              <h4>${esc(sec.title)}</h4>
              <ul class="djh-fw-ul">${(sec.items || []).map(it => `<li>${esc(it)}</li>`).join('')}</ul>
            </div>`).join('')}
        </article>`).join('')}</div>` : '<div class="djh-fw-empty">未找到匹配的节令条目。</div>';
    } else {
      const items = realms.filter(sr => fwMatch(sr, q));
      bodyHtml = items.length ? `<div class="djh-fw-cards-2">${items.map(sr => `
        <article class="djh-fw-card">
          <div class="djh-fw-card-head">
            <h4 class="djh-fw-card-title">${esc(sr.name)}</h4>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <span class="djh-fw-badge red">${esc(sr.province)}</span>
              <span class="djh-fw-badge gold">门槛：${esc(sr.recommended_realm)}</span>
            </div>
          </div>
          <div style="font-size:12px;color:var(--f-cel);"><b>传闻所在：</b>${esc(sr.location)}</div>
          <div class="djh-fw-rumor">${esc(sr.rumor)}</div>
          ${sr.prep ? `<div style="font-size:12px;color:var(--f-soft);"><b>行前备具：</b>${esc(sr.prep)}</div>` : ''}
        </article>`).join('')}</div>` : '<div class="djh-fw-empty">未找到匹配的秘境传闻。</div>';
    }
    return `
      <div class="djh-fw-sec-head">
        <h3>榜谱岁时与秘境传闻</h3>
        <span class="djh-fw-sec-note">流年鉴三榜、八门营生、十四岁时节令与各地秘境传闻</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
        ${subs.map(([k, lbl]) => `<button type="button" class="djh-fw-chip ${fwState.almanacSub === k ? 'on' : ''}" data-fw-alm="${k}">${lbl}</button>`).join('')}
      </div>
      ${bodyHtml}
    `;
  }

  function renderFwOverview(data, q) {
    const list = (data.overview || []).filter(o => fwMatch(o, q));
    if (!(data.overview || []).length) {
      return `
        <div class="djh-fw-sec-head">
          <h3>江湖通识百卷</h3>
          <span class="djh-fw-sec-note">武道十三境、玄经自创、兵器名录、百年简史与世情物价</span>
        </div>
        ${fwCloudHint('9 卷无剧透江湖通识百科')}
      `;
    }
    const current = list.find(o => o.id === fwState.overviewId) || list[0];
    if (!current) return '<div class="djh-fw-empty">未找到符合条件的江湖通识卷目。</div>';
    return `
      <div class="djh-fw-sec-head">
        <h3>江湖通识百卷</h3>
        <span class="djh-fw-sec-note">共 ${data.overview.length} 卷 · 武道十三境、玄经自创、百年简史、官制世情与塞外风物</span>
      </div>
      <div class="djh-fw-ov-layout">
        <aside class="djh-fw-ov-nav">
          ${list.map(o => `
            <button type="button" class="djh-fw-ov-btn ${o.id === current.id ? 'on' : ''}" data-fw-ov="${esc(o.id)}">
              <span>${esc(o.title)}</span>
              <span class="djh-fw-badge">${esc(o.badge)}</span>
            </button>`).join('')}
        </aside>
        <section class="djh-fw-ov-body">
          <div class="djh-fw-card-head">
            <h4 style="margin:0;font-size:19px;letter-spacing:.16em;">${esc(current.title)}</h4>
            <span class="djh-fw-badge gold">${esc(current.badge)}</span>
          </div>
          ${current.lead ? `<p style="margin:10px 0 14px;padding:9px 13px;border-left:2.5px solid var(--f-gold);background:rgba(166,124,82,0.06);font-size:13px;line-height:1.82;color:var(--f-soft);">${esc(current.lead)}</p>` : ''}
          ${(current.sections || []).map(sec => `
            <div class="djh-fw-ov-sec">
              <h4>${esc(sec.title)}</h4>
              <ul class="djh-fw-ul">${(sec.items || []).map(it => `<li style="font-size:13px;color:var(--f-soft);line-height:1.78;">${esc(it)}</li>`).join('')}</ul>
            </div>`).join('')}
        </section>
      </div>
    `;
  }

  function updateFwChrome() {
    const data = getFwData();
    const q = fwState.q.trim();
    const hits = fwTabHits(data, q);
    const stEl = $id('djhFwStatus');
    if (stEl) {
      if (_fwSource === 'cloud') {
        stEl.innerHTML = '<span class="djh-fw-pill cloud">完整云端版</span>';
      } else if (_fwLoading) {
        stEl.innerHTML = '<span class="djh-fw-pill warn">离线简版 · 云端同步中…</span>';
      } else {
        stEl.innerHTML = `<span class="djh-fw-pill" title="${esc(_fwError || '')}">离线简版</span><button type="button" class="djh-fw-chip" data-fw-retry="1" style="padding:2px 8px;font-size:10.5px;">↻ 同步云端</button>`;
        stEl.querySelectorAll('[data-fw-retry]').forEach(b => b.addEventListener('click', () => fetchFullFengwuzhi(true)));
      }
    }
    const navEl = $id('djhFwNav');
    if (navEl) {
      navEl.querySelectorAll('[data-fw-tab]').forEach(btn => {
        const t = btn.dataset.fwTab;
        btn.classList.toggle('on', t === fwState.tab && !fwState.detailChar);
        const old = btn.querySelector('.djh-fw-hit');
        if (old) old.remove();
        if (hits && hits[t] > 0) {
          const sp = hostDoc.createElement('span');
          sp.className = 'djh-fw-hit';
          sp.textContent = String(hits[t]);
          btn.appendChild(sp);
        }
      });
    }
  }

  function renderFwBody() {
    const body = $id('djhFwBody');
    if (!body) return;
    const data = getFwData();
    const q = fwState.q.trim();
    const charMap = new Map();
    (data.characters || []).forEach(c => {
      const mc = maskFwChar(c);
      charMap.set(c.name, mc);
      if (mc && mc.name && mc.name !== c.name) charMap.set(mc.name, mc);
    });
    if (fwState.detailChar && !charMap.has(fwState.detailChar)) {
      fwState.detailChar = '';
      fwState.detailPure = false;
    }

    if (fwState.detailChar && charMap.has(fwState.detailChar)) {
      body.innerHTML = renderFwCharDetail(charMap.get(fwState.detailChar));
    } else if (fwState.tab === 'provinces') {
      body.innerHTML = renderFwProvinces(data, q, charMap);
    } else if (fwState.tab === 'characters') {
      body.innerHTML = renderFwCharacters(data, q);
    } else if (fwState.tab === 'storylines') {
      body.innerHTML = renderFwStorylines(data, q);
    } else if (fwState.tab === 'almanac') {
      body.innerHTML = renderFwAlmanac(data, q, charMap);
    } else if (fwState.tab === 'beasts') {
      const econ = getEconEngine();
      const list = ((econ && econ.SHANHAI_BEAST_CODEX) || []).filter(b => !q || `${b.name}${b.owner}${b.prov}${b.role}${b.realmEq}${b.brief}`.includes(q));
      const sel = list.find(b => b.id === ui.selBeastId) || list[0];
      body.innerHTML = `
        <div class="djh-fw-section">
          <div class="djh-fw-sec-h"><span>大景山海异兽录（${list.length} 头）</span><span style="font-size:12px;color:var(--f-mute);">高武微玄 · 绝域血肉古兽</span></div>
          ${list.length ? `
            <div class="djh-beast-layout" style="margin-top:12px;">
              <div class="djh-beast-list">
                ${list.map(b => `
                  <button type="button" class="djh-beast-item ${sel && sel.id === b.id ? 'on' : ''}" data-fw-beast="${esc(b.id)}">
                    <span class="djh-beast-item-ch">${esc(b.seal)}</span>
                    <span style="min-width:0;">
                      <div style="font-weight:600;font-size:13.5px;line-height:1.25;">${esc(b.name)}</div>
                      <div style="font-size:11px;color:var(--f-mute);margin-top:2px;">${esc(b.prov)} · ${esc(b.role)}</div>
                    </span>
                  </button>
                `).join('')}
              </div>
              ${sel ? `
                <div class="djh-beast-showcase">
                  <div style="display:flex;align-items:center;gap:22px;flex-wrap:wrap;">
                    ${renderBeastCalliSeal(sel.seal, sel.name, 'lg')}
                    <div style="flex:1;min-width:190px;">
                      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        <strong style="font-size:22px;letter-spacing:.14em;color:var(--f-ink);">${esc(sel.name)}</strong>
                        <span class="djh-chop cel">${esc(sel.role)}</span>
                        <span class="djh-chop mute">${esc(sel.prov)}</span>
                        ${sel.dailyForm ? `<span class="djh-chop cel">可化微相</span>` : ''}
                      </div>
                      <div style="font-size:13.5px;color:var(--f-red);margin-top:8px;font-weight:600;">战力折合：${esc(sel.realmEq)}</div>
                      <div style="font-size:12.5px;color:var(--f-soft);margin-top:4px;">归属 / 出没：${esc(sel.owner)}</div>
                    </div>
                  </div>
                  <div style="border-top:1px solid var(--f-line);padding-top:12px;font-size:14px;color:var(--f-ink);line-height:1.9;">
                    ${esc(sel.brief)}
                  </div>
                  ${sel.dailyForm ? `<div style="font-size:13px;color:var(--f-cel);line-height:1.75;padding:9px 12px;border-left:2px solid var(--f-cel);background:rgba(42,91,96,.05);"><b>日常微相：</b>${esc(sel.dailyForm)}</div>` : ''}
                  <div style="font-size:12px;color:var(--f-mute);line-height:1.65;">
                    高武微玄定例：山海古兽皆为血肉奇种，绝不口吐人言，认主结缘后可凭灵犀传念心意相通；仅螭吻、毕方、钦原、夫诸可缩形化作日常微相，其余诸兽常持本貌。
                  </div>
                </div>
              ` : ''}
            </div>
          ` : '<div style="font-size:13px;color:var(--f-mute);padding:20px 0;text-align:center;">未检索到对应山海异兽。</div>'}
        </div>
      `;
    } else {
      body.innerHTML = renderFwOverview(data, q);
    }

    bindPortraitImgFallback(body);

    body.querySelectorAll('[data-fw-retry]').forEach(b => b.addEventListener('click', () => fetchFullFengwuzhi(true)));
    body.querySelectorAll('[data-fw-prov]').forEach(b => b.addEventListener('click', () => {
      fwState.activeProv = fwState.activeProv === b.dataset.fwProv ? '全部' : b.dataset.fwProv;
      renderFwBody();
    }));
    body.querySelectorAll('[data-fw-prov-chip]').forEach(b => b.addEventListener('click', () => {
      fwState.activeProv = b.dataset.fwProvChip;
      renderFwBody();
    }));
    body.querySelectorAll('[data-fw-jump]').forEach(b => b.addEventListener('click', () => {
      fwState.activeProv = b.dataset.fwJump;
      renderFwBody();
    }));
    const resetProv = $id('djhFwResetProv');
    if (resetProv) resetProv.addEventListener('click', () => { fwState.activeProv = '全部'; renderFwBody(); });
    body.querySelectorAll('[data-fw-beast]').forEach(b => b.addEventListener('click', () => {
      ui.selBeastId = b.dataset.fwBeast;
      renderFwBody();
    }));
    body.querySelectorAll('[data-fw-fac]').forEach(b => b.addEventListener('click', () => {
      const nm = b.dataset.fwFac;
      if (fwState.factionExpanded.has(nm)) fwState.factionExpanded.delete(nm); else fwState.factionExpanded.add(nm);
      renderFwBody();
    }));
    body.querySelectorAll('[data-fw-char]').forEach(b => b.addEventListener('click', () => {
      const nm = b.dataset.fwChar;
      if (!charMap.has(nm)) return;
      fwState.detailChar = nm;
      fwState.detailPure = false;
      updateFwChrome();
      renderFwBody();
      body.scrollTop = 0;
    }));
    const cProv = $id('djhFwCharProv');
    if (cProv) cProv.addEventListener('change', () => { fwState.charProv = cProv.value; renderFwBody(); });
    const cGen = $id('djhFwCharGen');
    if (cGen) cGen.addEventListener('change', () => { fwState.charGender = cGen.value; renderFwBody(); });
    const cOnly = $id('djhFwOnlyCg');
    if (cOnly) cOnly.addEventListener('click', () => { fwState.charOnlyPortrait = !fwState.charOnlyPortrait; renderFwBody(); });
    const cReset = $id('djhFwResetChar');
    if (cReset) cReset.addEventListener('click', () => {
      fwState.charProv = '全部'; fwState.charGender = '全部'; fwState.charOnlyPortrait = false;
      renderFwBody();
    });
    const sProv = $id('djhFwStoryProv');
    if (sProv) sProv.addEventListener('change', () => { fwState.storyProv = sProv.value; renderFwBody(); });
    body.querySelectorAll('[data-fw-stag]').forEach(b => b.addEventListener('click', () => {
      fwState.storyTag = b.dataset.fwStag;
      renderFwBody();
    }));
    body.querySelectorAll('[data-fw-alm]').forEach(b => b.addEventListener('click', () => {
      fwState.almanacSub = b.dataset.fwAlm;
      renderFwBody();
    }));
    body.querySelectorAll('[data-fw-ov]').forEach(b => b.addEventListener('click', () => {
      fwState.overviewId = b.dataset.fwOv;
      renderFwBody();
    }));
    const backList = $id('djhFwBackList');
    if (backList) backList.addEventListener('click', () => {
      fwState.detailChar = '';
      fwState.detailPure = false;
      updateFwChrome();
      renderFwBody();
    });
    const pureBtn = $id('djhFwPureBtn');
    if (pureBtn) pureBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      fwState.detailPure = !fwState.detailPure;
      renderFwBody();
    });
    const doSwap = (step = 1) => {
      if (!fwState.detailChar) return;
      if (cyclePortraitVariant(fwState.detailChar, step)) renderFwBody();
    };
    const prevBtn = $id('djhFwPrevCg');
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); doSwap(-1); });
    const nextBtn = $id('djhFwNextCg');
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); doSwap(1); });
    const swapTop = $id('djhFwSwapTop');
    if (swapTop) swapTop.addEventListener('click', (e) => { e.stopPropagation(); doSwap(1); });
    const dArt = $id('djhFwDetailArt');
    if (dArt && dArt.classList.contains('can-cycle')) {
      dArt.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('.djh-cg-art-dock')) return;
        doSwap(1);
      });
    }
  }

  function closeFengwuzhi() {
    if (_fwEscHandler) {
      try { hostDoc.removeEventListener('keydown', _fwEscHandler, true); } catch (_) {}
      _fwEscHandler = null;
    }
    const back = $id('djhFwBack');
    if (back) back.remove();
  }

  function openFengwuzhi(initialTab) {
    if (destroyed) return;
    if (initialTab) fwState.tab = initialTab;
    fwState.detailChar = '';
    fwState.detailPure = false;
    closeFengwuzhi();

    const toneName = ui.storyTone === 'night' ? '玄墨' : (ui.storyTone === 'warm' ? '暖笺' : '素宣');
    const back = hostDoc.createElement('div');
    back.className = 'djh-fw-back';
    back.id = 'djhFwBack';
    back.innerHTML = `
      <div class="djh-fw-modal" id="djhFwModal" role="dialog" aria-label="流年风物志">
        <header class="djh-fw-head">
          <div class="djh-fw-brand">
            <span class="djh-fw-seal">流年<br>风物</span>
            <span class="djh-fw-title">流年风物志</span>
            <span class="djh-fw-status" id="djhFwStatus"></span>
          </div>
          <div class="djh-fw-tools">
            <div class="djh-fw-search-wrap">
              <input type="text" class="djh-fw-search" id="djhFwSearch" value="${esc(fwState.q)}" placeholder="搜人物、门派、风声、通识…">
              <button type="button" class="djh-fw-search-clr" id="djhFwSearchClr" title="清空搜索" style="display:${fwState.q ? 'block' : 'none'};">×</button>
            </div>
            <button type="button" class="djh-sp-act" id="djhFwThemeBtn" title="切换 素宣 / 暖笺 / 玄墨">${toneName}</button>
            <button type="button" class="djh-sp-act" id="djhFwCloseBtn">合卷 ×</button>
          </div>
        </header>
        <nav class="djh-fw-nav" id="djhFwNav">
          <button type="button" class="djh-fw-tab" data-fw-tab="provinces">山河势力</button>
          <button type="button" class="djh-fw-tab" data-fw-tab="characters">江湖人物</button>
          <button type="button" class="djh-fw-tab" data-fw-tab="storylines">江湖风声</button>
          <button type="button" class="djh-fw-tab" data-fw-tab="almanac">榜谱岁时</button>
          <button type="button" class="djh-fw-tab" data-fw-tab="beasts">山海异兽</button>
          <button type="button" class="djh-fw-tab" data-fw-tab="overview">江湖通识</button>
        </nav>
        <main class="djh-fw-body" id="djhFwBody"></main>
      </div>
    `;
    root.appendChild(back);
    syncOverlaysViewport();

    back.addEventListener('click', (e) => {
      if (e.target && e.target.id === 'djhFwBack') closeFengwuzhi();
    });
    const closeBtn = $id('djhFwCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeFengwuzhi);
    const themeBtn = $id('djhFwThemeBtn');
    if (themeBtn) themeBtn.addEventListener('click', cycleStoryTone);

    const navEl = $id('djhFwNav');
    if (navEl) {
      navEl.querySelectorAll('[data-fw-tab]').forEach(btn => btn.addEventListener('click', () => {
        fwState.tab = btn.dataset.fwTab;
        fwState.detailChar = '';
        fwState.detailPure = false;
        updateFwChrome();
        renderFwBody();
        const bodyEl = $id('djhFwBody');
        if (bodyEl) bodyEl.scrollTop = 0;
      }));
    }

    const sInp = $id('djhFwSearch');
    const sClr = $id('djhFwSearchClr');
    if (sInp) {
      let fwIme = false;
      const onSearch = () => {
        fwState.q = sInp.value;
        if (sClr) sClr.style.display = fwState.q ? 'block' : 'none';
        fwState.detailChar = '';
        updateFwChrome();
        renderFwBody();
      };
      sInp.addEventListener('compositionstart', () => { fwIme = true; });
      sInp.addEventListener('compositionend', () => { fwIme = false; onSearch(); });
      sInp.addEventListener('input', () => { if (!fwIme) onSearch(); });
    }
    if (sClr) {
      sClr.addEventListener('click', () => {
        fwState.q = '';
        if (sInp) sInp.value = '';
        sClr.style.display = 'none';
        fwState.detailChar = '';
        updateFwChrome();
        renderFwBody();
      });
    }

    _fwEscHandler = (ev) => {
      if (ev.key === 'Escape') {
        if (fwState.detailChar) {
          fwState.detailChar = '';
          fwState.detailPure = false;
          updateFwChrome();
          renderFwBody();
        } else {
          closeFengwuzhi();
        }
      }
    };
    try { hostDoc.addEventListener('keydown', _fwEscHandler, true); } catch (_) {}

    updateFwChrome();
    renderFwBody();
    if (_fwSource !== 'cloud') {
      fetchFullFengwuzhi(false).catch(() => {});
    }
  }

  // 对齐《龙族状态栏》《龙族小手机》原生生命周期卸载机制（零轮询）：
  // 切换角色卡或关闭当前卡时，TavernHelper 会卸载本脚本 iframe 并触发 pagehide / unload / script-unload，立即彻底拆除抽屉、状态条、流年匣与防护样式
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    closeFengwuzhi();
    while (disposers.length) {
      const fn = disposers.pop();
      try { fn(); } catch (_) {}
    }
    try { if (hudHost && hudHost.parentNode) hudHost.remove(); } catch (_) {}
    try { if (dockHostEl && dockHostEl.parentNode) dockHostEl.remove(); } catch (_) {}
    try {
      const sh = hostDoc.getElementById('djqln-cards-theme-shield');
      if (sh) sh.remove();
      const ic = hostDoc.getElementById('djqln-inline-cards-style');
      if (ic) ic.remove();
    } catch (_) {}
    try {
      if (hostWin[LIFECYCLE_KEY] && hostWin[LIFECYCLE_KEY].destroy === destroy) {
        delete hostWin[LIFECYCLE_KEY];
      }
    } catch (_) {}
    try {
      if (hostWin.__DJQLN_DLG_OBSERVER__) delete hostWin.__DJQLN_DLG_OBSERVER__;
      if (hostWin.__DJQLN_GEAR_HANDLER__) delete hostWin.__DJQLN_GEAR_HANDLER__;
      if (hostWin.__DJQLN_KONAMI_HANDLER__) delete hostWin.__DJQLN_KONAMI_HANDLER__;
    } catch (_) {}
  }

  function setPref(key, val) {
    if (destroyed) return;
    if (key === 'storyTone' && ['paper', 'warm', 'night'].includes(val)) {
      ui.storyTone = val;
      applyStoryPrefs();
      render();
    } else if (key === 'storyArtMode' && ['full', 'compact', 'off', 'header'].includes(val)) {
      ui.storyArtMode = val === 'header' ? 'off' : val;
      try { localStorage.setItem('djqln_story_art_mode', ui.storyArtMode); } catch (_) {}
      enhanceStoryScrollPortraits(true);
    } else if (key === 'nsfwEnabled') {
      ui.nsfwEnabled = Boolean(val);
      if (!ui.nsfwEnabled) cgState.nsfwMode.clear();
      try { localStorage.setItem('djqln_nsfw_enabled', ui.nsfwEnabled ? '1' : '0'); } catch (_) {}
      if ($id('djhCgBack') && $id('djhCgBack').classList.contains('open')) renderCgModal();
      render();
    }
  }

  const lifecycleHandle = { destroy, setPref };
  try { hostWin[LIFECYCLE_KEY] = lifecycleHandle; } catch (_) {}
  try {
    window.addEventListener('pagehide', destroy, { once: true });
    window.addEventListener('unload', destroy, { once: true });
    window.addEventListener('script-unload', destroy, { once: true });
    if (typeof $ === 'function') {
      $(window).one('pagehide', destroy);
    }
  } catch (_) {}

  render();
  loadRemotePortraitManifest(false).catch(() => {});
})();
