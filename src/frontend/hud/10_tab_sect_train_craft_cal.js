  function renderSectWorkshop(sd) {
    const p = sd.主角 || {};
    const curProv = (sd.所在 && sd.所在.州) || '襄州';
    const curLoc = (sd.所在 && sd.所在.具体地点) || `${curProv}城外清幽山院`;
    const silver = Number(p.银两 || 0);
    const arts = flattenArts(p.武学);
    const sect = p.自建宗门 && typeof p.自建宗门 === 'object' ? p.自建宗门 : null;
    const sectTypes = ['江湖山门', '市井武馆', '走镖行会', '商号船帮', '杏林医庐', '暗堂情报阁'];
    const sectTypeSub = {
      '江湖山门': '名山开府 · 传道授艺',
      '市井武馆': '街坊立馆 · 广结乡里',
      '走镖行会': '押货通衢 · 镖旗护道',
      '商号船帮': '漕运货栈 · 通商十二州',
      '杏林医庐': '悬壶采药 · 济世活人',
      '暗堂情报阁': '听风织网 · 暗影耳目',
    };

    if (!sect) {
      const selProv = ui.sectProv || curProv;
      const selArt = ui.sectArt || (arts[0] ? arts[0].name : '');
      const needWen = ui.sectPayMode === 'real' ? 50000 : 0;
      const canFound = ui.sectName.trim().length >= 2 && silver >= needWen;
      const previewName = ui.sectName.trim() || '山门未定';
      return `
        <div class="djh-folio-flow">
          <div class="djh-plaque-stage">
            ${SECT_IMG && SECT_IMG.startsWith('data:image/') ? `<img src="${SECT_IMG}" alt="开山立派">` : ''}
            <div class="djh-plaque-board">
              <div class="djh-plaque-name" id="djhPlaqueLive">${esc(previewName)}</div>
              <div class="djh-plaque-seal">山<br>门</div>
            </div>
            <div class="djh-plaque-meta">
              <p><b>${esc(selProv)} · ${esc(ui.sectType || '江湖山门')}</b></p>
              <p>悬匾立宗，一纸开山令谕即载入岁录。${ui.sectPayMode === 'real' ? '写实置产实扣 50 两，另拨 10 两入宗门公账。' : '剧情直立不扣盘缠，直接落印入卷。'}</p>
            </div>
          </div>

          ${ui.sectReceipt ? `<div class="djh-note-bar">${esc(ui.sectReceipt)}</div>` : ''}

          <div class="djh-stat-strip" style="margin-bottom:6px;">
            <div class="djh-stat-cell"><div class="djh-stat-k">个人盘缠</div><div class="djh-stat-v">${formatSilver(silver)}</div></div>
            <div class="djh-stat-cell"><div class="djh-stat-k">当前修为</div><div class="djh-stat-v cel">${esc(getRealmName(p.境界))}</div></div>
            <div class="djh-stat-cell"><div class="djh-stat-k">当下归属</div><div class="djh-stat-v">${esc(p.势力 || '江湖散人')}</div></div>
            <div class="djh-stat-cell"><div class="djh-stat-k">开山口径</div><div class="djh-stat-v red">${ui.sectPayMode === 'real' ? '实扣 50 两置产' : '剧情直立落印'}</div></div>
          </div>

          <div class="djh-sec-h" style="margin-top:2px;">壹 · 择定堂口定位</div>
          <div class="djh-sect-type-grid">
            ${sectTypes.map(t => `<button type="button" class="djh-sect-type-card ${ui.sectType === t ? 'on' : ''}" data-sect-type="${esc(t)}"><strong>${esc(t)}</strong><span>${esc(sectTypeSub[t] || '')}</span></button>`).join('')}
          </div>
          <select class="djh-select" id="djhSectType" style="display:none;">
            ${sectTypes.map(t => `<option value="${t}" ${ui.sectType === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>

          <div class="djh-sec-h" style="margin-top:4px;">贰 · 拟定匾额与山门规制</div>
          <div class="djh-folio-card">
            <div class="djh-form-grid" style="margin-bottom:0;">
              <div class="djh-form-fld">
                <label>宗门匾额名号（2～10 字）</label>
                <input class="djh-input" id="djhSectName" value="${esc(ui.sectName)}" maxlength="10" placeholder="如：听雪剑庐、青松武馆、沧溟镖行">
              </div>
              <div class="djh-form-fld">
                <label>驻地州府</label>
                <select class="djh-select" id="djhSectProv">
                  ${Object.keys(MAP_NODES).map(pr => `<option value="${pr}" ${selProv === pr ? 'selected' : ''}>${pr}</option>`).join('')}
                </select>
              </div>
              <div class="djh-form-fld">
                <label>山门 / 堂口地名</label>
                <input class="djh-input" id="djhSectLoc" value="${esc(ui.sectLoc)}" maxlength="20" placeholder="留空默认：${esc(curLoc)}">
              </div>
              <div class="djh-form-fld">
                <label>镇山武学</label>
                <input class="djh-input" id="djhSectArt" value="${esc(selArt)}" maxlength="20" placeholder="如：自创绝艺或拿手招式">
              </div>
              <div class="djh-form-fld full">
                <label>立宗门规与宗旨</label>
                <input class="djh-input" id="djhSectRule" value="${esc(ui.sectRule)}" maxlength="60" placeholder="如：重信守诺，护弱不欺，凡入本门者须守江湖道义">
              </div>
              <div class="djh-form-fld full">
                <label>开山落印方式</label>
                <div class="djh-chip-row">
                  <button type="button" class="djh-chip ${ui.sectPayMode === 'real' ? 'on' : ''}" data-sect-pay="real">江湖写实（实扣 50 两置产）</button>
                  <button type="button" class="djh-chip cel ${ui.sectPayMode === 'free' ? 'on' : ''}" data-sect-pay="free">剧情直立（不扣银两落印）</button>
                </div>
                <select class="djh-select" id="djhSectPayMode" style="display:none;">
                  <option value="real" ${ui.sectPayMode === 'real' ? 'selected' : ''}>江湖写实</option>
                  <option value="free" ${ui.sectPayMode === 'free' ? 'selected' : ''}>剧情直立</option>
                </select>
              </div>
            </div>
          </div>

          <div class="djh-star-bottom" style="margin-top:16px;">
            <div class="djh-star-foot-note">
              <span>• ${ui.sectPayMode === 'real' && silver < 50000 ? '当前盘缠不足 50 两，可攒银后再建或切至「剧情直立」。' : '落印后将立即写入 /主角/自建宗门，并更改势力与开山宗主职阶。'}</span>
            </div>
            <button type="button" class="djh-seal-action" id="djhDoFoundSect" ${canFound ? '' : 'disabled'}>
              <span class="djh-seal-chop"><b>开</b><b>山</b><b>立</b><b>派</b></span>
              <span class="djh-seal-action-txt">
                <strong>${ui.sectName.trim().length < 2 ? '请先拟定宗门匾额' : (ui.sectPayMode === 'real' && silver < 50000 ? '盘缠尚缺（需 50 两）' : '悬匾落印 · 开宗立派')}</strong>
                <span>${ui.sectPayMode === 'real' ? '实扣 50 两 · 即刻写入岁录' : '不扣盘缠 · 即刻写入岁录'}</span>
              </span>
            </button>
          </div>
        </div>
      `;
    }

    const ownedFac = Array.isArray(sect.设施) ? sect.设施 : ['议事正堂'];
    const up = SECT_SCALE_UP[sect.规模 || '草创'];
    const sectFunds = Number(sect.资金 || 0);
    return `
      <div class="djh-folio-flow">
        <div class="djh-plaque-stage">
          ${SECT_IMG && SECT_IMG.startsWith('data:image/') ? `<img src="${SECT_IMG}" alt="宗门山门">` : ''}
          <div class="djh-plaque-board">
            <div class="djh-plaque-name">${esc(sect.名称)}</div>
            <div class="djh-plaque-seal">${esc((sect.规模 || '草创').slice(0, 1))}<br>${esc((sect.规模 || '草创').slice(1, 2) || '堂')}</div>
          </div>
          <div class="djh-plaque-meta">
            <p><b>${esc(sect.定位 || '江湖山门')}</b> ｜ ${esc(sect.驻地州 || curProv)} · ${esc(sect.驻地名 || '山门正院')}</p>
            <p>镇山武学：<b>${esc(sect.镇山武学 || '待立')}</b>${sect.门规 ? ` ｜ 门规：${esc(sect.门规)}` : ''}</p>
          </div>
        </div>

        ${ui.sectReceipt ? `<div class="djh-note-bar" style="margin-bottom:10px;"><div>${esc(ui.sectReceipt)}</div><button type="button" class="djh-btn on" id="djhSendSectCmd" style="margin-top:8px;">派发至剧情演出</button></div>` : ''}

        <div class="djh-stat-strip">
          <div class="djh-stat-cell"><div class="djh-stat-k">宗门规模</div><div class="djh-stat-v red">${esc(sect.规模 || '草创')}</div></div>
          <div class="djh-stat-cell"><div class="djh-stat-k">在册弟子</div><div class="djh-stat-v cel">${Number(sect.弟子数 || 0)} 人</div></div>
          <div class="djh-stat-cell"><div class="djh-stat-k">堂口公账</div><div class="djh-stat-v">${formatSilver(sectFunds)}</div></div>
          <div class="djh-stat-cell"><div class="djh-stat-k">江湖声望</div><div class="djh-stat-v">${Number(sect.声望 || 0)}</div></div>
        </div>

        <div class="djh-sec-h">壹 · 堂口政务令牌</div>
        <div class="djh-cmd-grid">
          <button type="button" class="djh-cmd-card" data-sect-fund="10000" ${silver < 10000 ? 'disabled' : ''}>
            <strong>个人注资 10 两</strong>
            <span>自随身盘缠划入公账</span>
          </button>
          <button type="button" class="djh-cmd-card" data-sect-fund="50000" ${silver < 50000 ? 'disabled' : ''}>
            <strong>个人注资 50 两</strong>
            <span>充盈堂口扩建银钱</span>
          </button>
          <button type="button" class="djh-cmd-card" id="djhSectRecruit">
            <strong>广发招徒令谕</strong>
            <span>开山考校收徒并贴告示</span>
          </button>
          <button type="button" class="djh-cmd-card" id="djhSectCouncil">
            <strong>召开堂口议事</strong>
            <span>核账听风布置门内差事</span>
          </button>
          ${up ? `
            <button type="button" class="djh-cmd-card ${sectFunds >= up.cost ? 'red' : ''}" id="djhSectUpgrade" ${sectFunds >= up.cost ? '' : 'disabled'}>
              <strong>晋升「${esc(up.next)}」</strong>
              <span>耗公账 ${formatSilver(up.cost)} · 声望 +30</span>
            </button>
          ` : `<div class="djh-cmd-card" style="cursor:default;"><strong style="color:var(--f-cel);">天下名宗</strong><span>声震数州，已臻宗门极境</span></div>`}
        </div>

        <div class="djh-sec-h">贰 · 已建堂口（${ownedFac.length} 处）与营造图谱</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
          ${ownedFac.map(f => `<span class="djh-chop cel">${esc(f)}</span>`).join('')}
        </div>
        <div class="djh-fac-grid">
          ${SECT_FACILITIES.filter(f => !ownedFac.includes(f.name)).map(f => `
            <div class="djh-fac-card">
              <div>
                <div class="djh-fac-top">
                  <strong>${esc(f.name)}</strong>
                  <span class="djh-goods-price">${formatSilver(f.cost)}</span>
                </div>
                <p style="margin-top:5px;">${esc(f.desc)}</p>
              </div>
              <div style="display:flex;justify-content:flex-end;">
                <button type="button" class="djh-btn ${sectFunds >= f.cost ? 'on' : ''}" ${sectFunds >= f.cost ? '' : 'disabled'} data-sect-build="${esc(f.name)}" data-sect-cost="${f.cost}">动工修建</button>
              </div>
            </div>
          `).join('') || '<div style="font-size:12.5px;color:var(--f-cel);padding:6px 0;">核心堂口设施已全部修缮齐备。</div>'}
        </div>
      </div>
    `;
  }

  function getWujiProfileLocal(realmIdx) {
    const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
    if (cult && typeof cult.getRealmWujiProfile === 'function') return cult.getRealmWujiProfile(realmIdx);
    const r = Math.max(0, Math.min(12, Number(realmIdx) || 0));
    if (r >= 9) return { label: '玄门通天', bonus: 0.22, pityLimit: 2, doubleChance: 0.35, maxChance: 0.95 };
    if (r >= 8) return { label: '八生满溢', bonus: 0.15, pityLimit: 3, doubleChance: 0.45, maxChance: 0.92 };
    if (r >= 6) return { label: '六七生出体', bonus: 0.08, pityLimit: 3, doubleChance: 0.25, maxChance: 0.90 };
    return { label: '凡躯筑基', bonus: 0, pityLimit: 5, doubleChance: 0, maxChance: 0.88 };
  }

  function getEffectivePityLimitLocal(hero, realmIdx) {
    const base = getWujiProfileLocal(realmIdx).pityLimit || 5;
    let pityCap = null;
    let pityDelta = 0;
    try {
      const truth = hostWin.DJQLN_TRUTH || window.DJQLN_TRUTH;
      const list = truth && typeof truth.resolveHeroTraits === 'function' ? truth.resolveHeroTraits(hero) : [];
      for (const t of list) {
        const fx = (t && t.fx) || {};
        if (typeof fx.wujiPityCap === 'number') pityCap = pityCap === null ? fx.wujiPityCap : Math.min(pityCap, fx.wujiPityCap);
        if (typeof fx.wujiPityDelta === 'number') pityDelta += fx.wujiPityDelta;
      }
    } catch (_) {}
    let eff = Math.max(2, base + pityDelta);
    if (pityCap !== null) eff = Math.min(eff, pityCap);
    return eff;
  }

  function checkYunjinGateLocal(sd) {
    const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
    if (cult && typeof cult.checkCustomYunjinGate === 'function') return cult.checkCustomYunjinGate(sd);
    const p = (sd && sd.主角) || {};
    const b = p.境界 || {};
    const r = Number(b.境 || 0), st = String(b.阶段 || '无');
    const realmOk = r >= 7 || (r === 6 && st === '圆满');
    const yiCount = flattenArts(p.武学).filter(a => a.cat !== '运劲与玄经' && PROF_ORDER.indexOf(a.prof) >= 2).length;
    const haveWuji = Math.max(0, Number((p.悟机 && p.悟机.当前) || 0));
    const profOk = yiCount >= 1, wujiOk = haveWuji >= 18;
    return {
      ok: realmOk && profOk && wujiOk, realmOk, profOk, wujiOk, yiCount, haveWuji, cost: 18, initProf: '灵',
      items: [
        { ok: realmOk, text: `修为达六生圆满或七生以上（当前：${getRealmName(b)}）` },
        { ok: profOk, text: `至少 1 门武学达「意」（当前：${yiCount}/1）` },
        { ok: wujiOk, text: `悟机满 18 份（当前：${haveWuji}/18）` },
      ],
    };
  }

  function checkXuanjingGateLocal(sd) {
    const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
    if (cult && typeof cult.checkCustomXuanjingGate === 'function') return cult.checkCustomXuanjingGate(sd);
    const p = (sd && sd.主角) || {};
    const b = p.境界 || {};
    const r = Number(b.境 || 0), st = String(b.阶段 || '无');
    const realmOk = r >= 9 || (r === 8 && st === '圆满');
    const arts = flattenArts(p.武学);
    const yiCount = arts.filter(a => a.cat !== '运劲与玄经' && PROF_ORDER.indexOf(a.prof) >= 2).length;
    const xinCount = arts.filter(a => a.cat !== '运劲与玄经' && PROF_ORDER.indexOf(a.prof) >= 3).length;
    const yjNames = arts.filter(a => a.cat === '运劲与玄经').map(a => a.name);
    const haveWuji = Math.max(0, Number((p.悟机 && p.悟机.当前) || 0));
    const profOk = yiCount >= 3 && xinCount >= 1, yunjinOk = yjNames.length >= 1, wujiOk = haveWuji >= 42;
    return {
      ok: realmOk && profOk && yunjinOk && wujiOk, realmOk, profOk, yunjinOk, wujiOk, yiCount, xinCount, yunjinNames: yjNames, haveWuji, cost: 42, initProf: '意',
      items: [
        { ok: realmOk, text: `修为达八生圆满或踏入玄门（当前：${getRealmName(b)}）` },
        { ok: profOk, text: `至少 3 门达「意」且 1 门达「心」（当前：意 ${yiCount}/3，心 ${xinCount}/1）` },
        { ok: yunjinOk, text: `已有运劲法门作骨架（当前：${yjNames.length ? yjNames.join('、') : '尚无'}）` },
        { ok: wujiOk, text: `悟机满 42 份（当前：${haveWuji}/42）` },
      ],
    };
  }

  function renderTrain(sd) {
    const p = sd.主角 || {};
    const wuji = p.悟机 || { 当前: 0, 保底计数: 0 };
    const wujiCount = Math.max(0, Number(wuji.当前) || 0);
    const realmIdx = Number((p.境界 && p.境界.境) || 0);
    const wProf = getWujiProfileLocal(realmIdx);
    const pityLimit = getEffectivePityLimitLocal(p, realmIdx);
    const pity = Math.max(0, Math.min(pityLimit, Number(wuji.保底计数) || 0));
    const arts = flattenArts(p.武学);
    const pending = Array.isArray(p.待报突破) ? p.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
    const artKeyOf = a => `${a.cat}::${a.name}`;
    const activeArt = arts.find(a => artKeyOf(a) === ui.selArtKey) || arts[0] || null;
    if (activeArt) ui.selArtKey = artKeyOf(activeArt);

    const isDark = ui.storyTone === 'night';
    const inkMain = isDark ? '#f6e7c4' : 'var(--f-ink)';
    const inkDim = isDark ? 'rgba(232,223,205,.48)' : 'var(--f-mute)';
    const inkSub = isDark ? 'rgba(214,182,118,.80)' : 'var(--f-cel)';
    const railBase = isDark ? 'rgba(214,182,118,.24)' : 'rgba(154,119,58,.32)';
    const nodeReach = isDark ? '#f6e1b2' : '#ad8a4b';
    const nodeCore = isDark ? '#fff8e3' : '#f7f4ec';

    // 星宿星轨排布（对标参考图：左下至右上自然微弯折升 + 交错细金星轨环 + 辅星三角连线 + 光晕圆珠节点，无卡通星形）
    const STAGE_META = [
      { key: '拙', no: '01', sub: '平拙入微 · 根基初定', x: 104, y: 266 },
      { key: '灵', no: '02', sub: '通灵化境 · 瞬影瞬变', x: 248, y: 226 },
      { key: '意', no: '03', sub: '心意融剑 · 招势自生', x: 388, y: 150 },
      { key: '心', no: '04', sub: '物我皆忘 · 随心无形', x: 558, y: 114 },
      { key: '道', no: '05', sub: '天人合一 · 技近乎道', x: 706, y: 58 },
    ];
    const ORBIT_SATS = [
      [188, 168], [298, 52], [358, 256], [492, 54], [526, 206], [646, 162],
    ];
    const curIdx = activeArt ? Math.max(0, PROF_ORDER.indexOf(activeArt.prof)) : 0;
    const activeBaseReq = activeArt ? PROF_NEXT_REQ[activeArt.prof] : null;
    const activeReq = (activeArt && activeBaseReq)
      ? { next: activeBaseReq.next, cost: getBreakthroughCostLocal(activeArt.prof, activeArt.lineage, activeArt.cat) }
      : null;
    const activeStageCosts = activeArt
      ? [
          0,
          getBreakthroughCostLocal('拙', activeArt.lineage, activeArt.cat),
          getBreakthroughCostLocal('灵', activeArt.lineage, activeArt.cat),
          getBreakthroughCostLocal('意', activeArt.lineage, activeArt.cat),
          getBreakthroughCostLocal('心', activeArt.lineage, activeArt.cat),
        ]
      : [0, 3, 8, 15, 30];
    const canActiveBreak = Boolean(activeArt && activeReq && wujiCount >= activeReq.cost);
    const pityDotsHtml = Array.from({ length: pityLimit }, (_, i) => `<i class="djh-pity-dot ${i < pity ? 'on' : ''}"></i>`).join('');
    const bonusBadge = wProf.bonus > 0
      ? `<span class="djh-chop cel" style="font-size:10px;">${esc(wProf.label)} +${Math.round(wProf.bonus * 100)}%${wProf.doubleChance > 0 ? ` · ${Math.round(wProf.doubleChance * 100)}%双倍` : ''}</span>`
      : '';

    if (!activeArt) {
      return `
        <div class="djh-star-stage">
          <div class="djh-star-bar">
            <span style="font-size:13px;letter-spacing:.14em;color:var(--f-soft);">尚未习得武学 · 实战切磋或名师指点皆可攒悟机</span>
            <div class="djh-wuji-meter">
              ${bonusBadge}
              <span>悟机 <b class="djh-wuji-num">${wujiCount}</b> 份</span>
              <span>保底 <span class="djh-pity-dots">${pityDotsHtml}</span> ${pity}/${pityLimit}</span>
            </div>
          </div>
          <div class="djh-star-bottom">
            <div class="djh-star-foot-note">破招耗费：拙→灵 3｜灵→意 8/12｜意→心 15/20/24｜心→道 统一 36</div>
            <button type="button" class="djh-sp-act" id="djhToggleCreate">前往「创招」自创武学 →</button>
          </div>
        </div>`;
    }

    return `
      <div class="djh-star-stage">
        <div class="djh-star-bar">
          <div class="djh-art-tabs">
            ${arts.map(a => {
              const k = artKeyOf(a);
              const isSel = k === ui.selArtKey;
              return `<button type="button" class="djh-art-pill ${isSel ? 'on' : ''}" data-select-art="${esc(k)}">${esc(a.name)} · ${esc(a.prof)}</button>`;
            }).join('')}
          </div>
          <div class="djh-wuji-meter">
            ${bonusBadge}
            <span>悟机 <b class="djh-wuji-num">${wujiCount}</b> 份</span>
            <span title="连续 ${pityLimit} 次未中则下一次真实悟道契机必保底得悟机">保底 <span class="djh-pity-dots">${pityDotsHtml}</span> ${pity}/${pityLimit}</span>
          </div>
        </div>

        <div class="djh-star-canvas">
          <div class="djh-star-meta">
            <div>当前参悟：<b>${esc(activeArt.name)}</b></div>
            <div>类别传承：<b>${esc(activeArt.displayCat || activeArt.cat)} · ${esc(activeArt.lineage)}</b></div>
            <div>领悟阶位：<b>${esc(activeArt.prof)}</b>${activeReq ? ` → 下重「${esc(activeReq.next)}」（需 ${activeReq.cost} 悟机）` : '（已臻至道）'}</div>
          </div>

          <svg class="djh-star-svg" viewBox="0 0 820 330" preserveAspectRatio="xMidYMid meet">
            <defs>
              <radialGradient id="djStarHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="${isDark ? '#f7e1ad' : '#b8944f'}" stop-opacity="${isDark ? '.58' : '.38'}"/>
                <stop offset="55%" stop-color="${isDark ? '#d6b676' : '#2a5b60'}" stop-opacity="${isDark ? '.16' : '.12'}"/>
                <stop offset="100%" stop-color="#d6b676" stop-opacity="0"/>
              </radialGradient>
              <linearGradient id="djOrbitLine" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stop-color="${isDark ? '#a5864c' : '#8c6a2e'}" stop-opacity=".62"/>
                <stop offset="55%" stop-color="${isDark ? '#f4d996' : '#ad8a4b'}" stop-opacity=".96"/>
                <stop offset="100%" stop-color="${isDark ? '#7bc2c4' : '#2a5b60'}" stop-opacity=".82"/>
              </linearGradient>
            </defs>
            <circle cx="418" cy="166" r="144" fill="none" stroke="${railBase}" stroke-width=".95"/>
            <circle cx="384" cy="180" r="102" fill="none" stroke="${railBase}" stroke-width=".75" opacity=".78"/>
            <circle cx="468" cy="144" r="82" fill="none" stroke="${railBase}" stroke-width=".7" stroke-dasharray="3 6" opacity=".68"/>
            <polyline points="248,226 188,168 388,150" fill="none" stroke="${railBase}" stroke-width=".72" opacity=".62"/>
            <polyline points="188,168 298,52 492,54 558,114" fill="none" stroke="${railBase}" stroke-width=".65" opacity=".46"/>
            <polyline points="248,226 358,256 388,150 526,206 558,114" fill="none" stroke="${railBase}" stroke-width=".68" opacity=".52"/>
            <line x1="558" y1="114" x2="646" y2="162" stroke="${railBase}" stroke-width=".65" opacity=".46"/>
            ${ORBIT_SATS.map(([sx, sy]) => `<g><circle cx="${sx}" cy="${sy}" r="7.5" fill="url(#djStarHalo)" opacity=".55"/><circle cx="${sx}" cy="${sy}" r="2.7" fill="${nodeReach}" opacity="${isDark ? '.88' : '.68'}"/></g>`).join('')}
            <polyline points="${STAGE_META.map(s => `${s.x},${s.y}`).join(' ')}" fill="none" stroke="${railBase}" stroke-width="1.2"/>
            ${curIdx > 0 ? `<polyline points="${STAGE_META.slice(0, curIdx + 1).map(s => `${s.x},${s.y}`).join(' ')}" fill="none" stroke="url(#djOrbitLine)" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
            ${STAGE_META.map((s, idx) => {
              const reached = idx <= curIdx;
              const isCur = idx === curIdx;
              const isNext = idx === curIdx + 1;
              const costBadge = idx > 0 ? activeStageCosts[idx] : 0;
              return `<g>
                ${(isCur || isNext || reached) ? `<circle cx="${s.x}" cy="${s.y}" r="${isCur ? 34 : (isNext ? 26 : 18)}" fill="url(#djStarHalo)" opacity="${isCur ? '1' : (isNext ? '.85' : '.48')}"/>` : ''}
                ${isCur ? `<circle cx="${s.x}" cy="${s.y}" r="18" fill="none" stroke="${nodeReach}" stroke-width=".95" opacity=".72"/>` : ''}
                ${isNext ? `<circle cx="${s.x}" cy="${s.y}" r="16" fill="none" stroke="${canActiveBreak ? '#a5342e' : railBase}" stroke-width="1.05" stroke-dasharray="3 3"/>` : ''}
                <circle cx="${s.x}" cy="${s.y}" r="${isCur ? 6.6 : (reached ? 5.0 : 4.2)}" fill="${reached ? nodeReach : (isNext ? '#c9a663' : railBase)}" stroke="${isCur ? nodeCore : nodeReach}" stroke-width="1.25"/>
                <text x="${s.x}" y="${s.y - 22}" text-anchor="middle" fill="${reached ? inkMain : (isNext ? inkMain : inkDim)}" font-size="${isCur ? 25 : 20}" font-family="Noto Serif SC,Songti SC,serif" letter-spacing="2">「${s.key}」</text>
                <text x="${s.x}" y="${s.y + 24}" text-anchor="middle" fill="${reached ? inkMain : inkDim}" font-size="11.5" font-family="Noto Serif SC,Songti SC,serif" letter-spacing="1">${s.no} · ${s.key}${isNext ? `（需${costBadge}悟机）` : ''}</text>
                <text x="${s.x}" y="${s.y + 41}" text-anchor="middle" fill="${reached ? inkSub : inkDim}" font-size="10.5" font-family="Noto Serif SC,Songti SC,serif">${s.sub}</text>
              </g>`;
            }).join('')}
          </svg>

          ${pending.length ? `<div class="djh-note-bar red" style="padding:6px 0;margin-bottom:6px;"><strong>待报破招演出</strong>${pending.map(esc).join('；')}</div>` : ''}
          ${ui.trainReceipt ? `<div class="djh-note-bar" style="padding:6px 0;margin-bottom:6px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;"><span>${esc(ui.trainReceipt)}</span><span style="display:inline-flex;align-items:center;gap:6px;">${ui.trainReceiptSendable ? '<button type="button" class="djh-btn on" id="djhSendTrain" style="padding:3px 10px;font-size:11.5px;">带破招令入剧情演出</button>' : ''}<button type="button" class="djh-btn" id="djhDismissTrain" style="padding:2px 8px;font-size:11px;" title="关闭提示">×</button></span></div>` : ''}

          <div class="djh-star-bottom">
            <div class="djh-star-foot-note">
              <span>• 【${esc(activeArt.name)}】· ${esc(activeArt.lineage)}（前辈所录越深，冲破高重越省悟机）</span>
              <span>• 本招破招：拙→灵 ${activeStageCosts[1]}｜灵→意 ${activeStageCosts[2]}｜意→心 ${activeStageCosts[3]}｜心→道 ${activeStageCosts[4]} 悟机</span>
            </div>
            <div class="djh-star-card">
              <h4>${activeReq ? `研习重关 · ${esc(activeArt.prof)}入${esc(activeReq.next)}境` : `已登绝巅 · ${esc(activeArt.name)}入道`}</h4>
              <p>${activeReq ? `当前余 ${wujiCount} 份悟机，${canActiveBreak ? '悟机既足，点击下方朱印即可破境落账。' : `尚缺 ${activeReq.cost - wujiCount} 份悟机，可经实战切磋与名师指点积攒。`}` : '此门武学已臻「道」境，举手投足皆合天理。'}</p>
              <div class="djh-star-card-acts">
                <button type="button" class="djh-seal-action" ${canActiveBreak ? '' : 'disabled'} data-bk-cat="${esc(activeArt.cat)}" data-bk-name="${esc(activeArt.name)}">
                  <span class="djh-seal-chop"><b>研</b><b>习</b><b>破</b><b>招</b></span>
                  <span class="djh-seal-action-txt">
                    <strong>${activeReq ? (canActiveBreak ? `落印破「${esc(activeReq.next)}」` : `悟机尚缺（需 ${activeReq.cost}）`) : '已臻至道'}</strong>
                    <span>${activeReq ? `消耗 ${activeReq.cost} 份悟机 · 即刻落账` : '无需再破'}</span>
                  </span>
                </button>
                <button type="button" class="djh-npc-act danger ${ui.forgetPendingKey === ui.selArtKey ? 'armed' : ''}" data-forget-cat="${esc(activeArt.cat)}" data-forget-name="${esc(activeArt.name)}" title="主动散去并遗忘此门旧艺（二次点击确认）">${ui.forgetPendingKey === ui.selArtKey ? '再点确认散去' : '散去此艺'}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderCraft(sd) {
    const p = sd.主角 || {};
    const wuji = p.悟机 || { 当前: 0, 保底计数: 0 };
    const wujiCount = Math.max(0, Number(wuji.当前) || 0);
    const realmIdx = Number((p.境界 && p.境界.境) || 0);
    const wProf = getWujiProfileLocal(realmIdx);
    const pityLimit = getEffectivePityLimitLocal(p, realmIdx);
    const pity = Math.max(0, Math.min(pityLimit, Number(wuji.保底计数) || 0));
    const pityDotsHtml = Array.from({ length: pityLimit }, (_, i) => `<i class="djh-pity-dot ${i < pity ? 'on' : ''}"></i>`).join('');
    const pending = Array.isArray(p.待报突破) ? p.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
    const mode = ui.craftMode || 'art';
    const isDark = ui.storyTone === 'night';

    const pillarsHtml = `
      <div class="djh-craft-pillars">
        <button type="button" class="djh-pillar-btn ${mode === 'art' ? 'on' : ''}" data-craft-mode="art">
          <span class="djh-pillar-seal">立招</span>
          <span class="djh-pillar-copy">
            <strong>自创武学</strong>
            <span>招式 · 身法 · 秘艺（六阶传承）</span>
            <em>耗 5 ～ 36 悟机</em>
          </span>
        </button>
        <button type="button" class="djh-pillar-btn yj ${mode === 'yunjin' ? 'on' : ''}" data-craft-mode="yunjin">
          <span class="djh-pillar-seal">束劲</span>
          <span class="djh-pillar-copy">
            <strong>自创运劲法门</strong>
            <span>七八生由招意逆推 · 无品级招经同源</span>
            <em>耗 18 悟机 · 初成「灵」</em>
          </span>
        </button>
        <button type="button" class="djh-pillar-btn xj ${mode === 'xuanjing' ? 'on' : ''}" data-craft-mode="xuanjing">
          <span class="djh-pillar-seal">证经</span>
          <span class="djh-pillar-copy">
            <strong>开山自创《玄经》</strong>
            <span>百廿八脉叩玄鼎炉 · 无品级论性相</span>
            <em>耗 42 悟机 · 初成「意」</em>
          </span>
        </button>
      </div>
    `;

    let bodyHtml = '';
    if (mode === 'yunjin') {
      const yGate = checkYunjinGateLocal(sd);
      const canYj = yGate.ok && ui.yjName.trim().length >= 2;
      const yAspects = ['凝寒', '藏锋', '柔卸', '蓄势', '绵长续气', '裂甲沉劲', '归元敛息'];
      const accent = isDark ? '#d6b676' : '#9a7432';
      const gold = isDark ? '#f4d898' : '#ad8a4b';
      bodyHtml = `
        <div class="djh-gate-strip">
          ${yGate.items.map(it => `<div class="djh-gate-pill ${it.ok ? 'ok' : ''}"><span class="djh-gate-mark">${it.ok ? '✓' : '·'}</span><span>${esc(it.text)}</span></div>`).join('')}
        </div>
        <div class="djh-craft-split">
          <div class="djh-folio-card">
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>壹 · 运劲法门雅名（2～14 字）</label>
              <input class="djh-input" id="djhYjName" value="${esc(ui.yjName)}" maxlength="14" placeholder="如：听雪凝霜劲、寒江敛锋诀">
            </div>
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>贰 · 择定主性相（点选或手写）</label>
              <div class="djh-chip-row" style="margin-bottom:8px;">
                ${yAspects.map(a => `<button type="button" class="djh-chip cel ${ui.yjAspect === a ? 'on' : ''}" data-yj-aspect="${esc(a)}">${esc(a)}</button>`).join('')}
              </div>
              <input class="djh-input" id="djhYjAspect" value="${esc(ui.yjAspect)}" maxlength="16" placeholder="自拟性相，如：清风化劲、沉雷蓄势">
            </div>
            <div class="djh-form-fld" style="margin-bottom:12px;">
              <label>叁 · 逆推束气法度（如何顺着本命招意收束离体真气）</label>
              <input class="djh-input" id="djhYjMethod" value="${esc(ui.yjMethod)}" maxlength="120" placeholder="如：借本命剑意将外放真气束于三寸剑脊，连斩不泄">
            </div>
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:12px;color:var(--f-soft);cursor:pointer;">
              <input type="checkbox" id="djhYjPrimary" ${ui.yjSetPrimary ? 'checked' : ''}>
              <span>落成后立即设为当前主修运劲法门</span>
            </label>
          </div>

          <div class="djh-draft-scroll yj">
            <div class="djh-manual-layout">
              <div class="djh-manual-spine">
                <span class="djh-manual-tag">运劲谱</span>
                <div class="djh-draft-title" id="djhYjPreviewName">${esc(ui.yjName.trim() || '未题运劲名')}</div>
              </div>
              <div class="djh-manual-info">
                <div class="djh-draft-top">
                  <div class="djh-draft-sub">散修逆推 · 无品级招经同源</div>
                  <span class="djh-chop cel" style="font-size:10px;">初成灵</span>
                </div>
                <svg class="djh-emblem-svg" viewBox="0 0 280 76" aria-hidden="true">
                  <circle cx="140" cy="38" r="30" fill="none" stroke="${accent}" stroke-opacity=".35" stroke-width="1"/>
                  <circle cx="140" cy="38" r="21" fill="none" stroke="${gold}" stroke-opacity=".55" stroke-width="1" stroke-dasharray="3 4"/>
                  <circle cx="140" cy="38" r="10" fill="none" stroke="${accent}" stroke-width="1.3"/>
                  <line x1="36" y1="38" x2="108" y2="38" stroke="${accent}" stroke-opacity=".35" stroke-width="1"/>
                  <line x1="172" y1="38" x2="244" y2="38" stroke="${accent}" stroke-opacity=".35" stroke-width="1"/>
                  <circle cx="140" cy="38" r="3.2" fill="${gold}"/>
                  <text x="52" y="32" fill="${accent}" font-size="10" font-family="Noto Serif SC,serif" opacity=".84">六十四脉</text>
                  <text x="188" y="32" fill="${accent}" font-size="10" font-family="Noto Serif SC,serif" opacity=".84">招经同源</text>
                </svg>
                <div class="djh-draft-body">
                  <div class="djh-draft-kv cel">
                    <b>主性相</b>
                    <span id="djhYjPreviewAspect">${esc(ui.yjAspect.trim() || '凝寒')}</span>
                  </div>
                  <div class="djh-draft-kv">
                    <b>行气法度</b>
                    <span id="djhYjPreviewMethod">${esc(ui.yjMethod.trim() || '顺本命招意收束离体真气，与自身武学百分之百招经同源、耗气减半。')}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="djh-manual-foot">
              <div class="djh-manual-note">与上五门拆经下放之运劲法门同档平权，亦是日后扩建百廿八脉自创《玄经》之骨架。</div>
              <div class="djh-manual-stamp" aria-hidden="true">束劲<br>同源</div>
            </div>
          </div>
        </div>

        <div class="djh-star-bottom" style="margin-top:16px;">
          <div class="djh-star-foot-note">
            <span>• 运劲定位：七至八生散修逆推法门（无品级 · 初成「灵」境 · 与自身招式同源）</span>
            <span>• 需消耗 <strong>18</strong> 份悟机（当前余 ${wujiCount} 份）</span>
          </div>
          <button type="button" class="djh-seal-action" id="djhDoCreateYunjin" ${canYj ? '' : 'disabled'}>
            <span class="djh-seal-chop"><b>逆</b><b>推</b><b>束</b><b>劲</b></span>
            <span class="djh-seal-action-txt">
              <strong>${!yGate.realmOk ? '未达六生圆满/七生' : (!yGate.profOk ? '尚缺一门「意」境招' : (!yGate.wujiOk ? `悟机尚缺（需 18）` : (ui.yjName.trim().length < 2 ? '请先拟定法门雅名' : '落印成法 · 写入岁录')))}</strong>
              <span>消耗 18 份悟机 · 初成入「灵」</span>
            </span>
          </button>
        </div>
      `;
    } else if (mode === 'xuanjing') {
      const xGate = checkXuanjingGateLocal(sd);
      const canXj = xGate.ok && ui.xjName.trim().length >= 2 && ui.xjFlaw.trim().length >= 4;
      const xAspects = ['太初阴阳', '秋霜肃杀', '大江吞吐', '沙场军煞', '幽谷清露', '沧溟潮汐', '孤雪寒冥'];
      const xFlaws = ['极寒损脉：久催则血气凝滞', '极刚易折：失守中门易受反震', '杀念滞气：须守清明本心', '逆势折血：强引玄气反耗气血'];
      const red = isDark ? '#e0635a' : '#a9322c';
      const gold = isDark ? '#f4d898' : '#ad8a4b';
      bodyHtml = `
        <div class="djh-gate-strip">
          ${xGate.items.map(it => `<div class="djh-gate-pill ${it.ok ? 'ok' : ''}"><span class="djh-gate-mark">${it.ok ? '✓' : '·'}</span><span>${esc(it.text)}</span></div>`).join('')}
        </div>
        <div class="djh-craft-split">
          <div class="djh-folio-card">
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>壹 · 《玄经》经名（2～14 字，天下玄经无品级、只论性相）</label>
              <input class="djh-input" id="djhXjName" value="${esc(ui.xjName)}" maxlength="14" placeholder="如：长天、悲回风、和光同尘">
            </div>
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>贰 · 效法天地物候 / 主性相</label>
              <div class="djh-chip-row" style="margin-bottom:8px;">
                ${xAspects.map(a => `<button type="button" class="djh-chip ${ui.xjAspect === a ? 'on' : ''}" data-xj-aspect="${esc(a)}">${esc(a)}</button>`).join('')}
              </div>
              <input class="djh-input" id="djhXjAspect" value="${esc(ui.xjAspect)}" maxlength="20" placeholder="自拟天地性相">
            </div>
            <div class="djh-form-fld" style="margin-bottom:10px;">
              <label>叁 · 引玄异象（动用天地玄气时身周气象）</label>
              <input class="djh-input" id="djhXjPhenom" value="${esc(ui.xjPhenom)}" maxlength="120" placeholder="如：周身数丈秋风骤冷，草木结霜，剑锋嗡鸣与天风共振">
            </div>
            <div class="djh-xj-flaw-box">
              <div class="djh-form-fld">
                <label style="color:var(--f-red);font-weight:600;">肆 · 真实偏性 / 修习代价（必填，至少 4 字 · 杜绝全能神功）</label>
                <div class="djh-chip-row" style="margin-bottom:8px;">
                  ${xFlaws.map(fl => `<button type="button" class="djh-chip red ${ui.xjFlaw === fl ? 'on' : ''}" data-xj-flaw="${esc(fl)}">${esc(fl.split('：')[0])}</button>`).join('')}
                </div>
                <input class="djh-input" id="djhXjFlaw" value="${esc(ui.xjFlaw)}" maxlength="120" placeholder="必填：如「极寒损脉：连催三息以上须调息温脉，否则气血暗耗」">
              </div>
            </div>
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:12px;color:var(--f-soft);cursor:pointer;margin-top:10px;">
              <input type="checkbox" id="djhXjPrimary" ${ui.xjSetPrimary ? 'checked' : ''}>
              <span>证经落成后立即定为当前主修《玄经》</span>
            </label>
          </div>

          <div class="djh-draft-scroll xj">
            <div class="djh-manual-layout">
              <div class="djh-manual-spine">
                <span class="djh-manual-tag" style="color:var(--f-red);">玄经卷</span>
                <div class="djh-draft-title" id="djhXjPreviewName">${esc(ui.xjName.trim() ? `《${ui.xjName.trim().replace(/[《》]/g, '')}》` : '《未题玄经》')}</div>
              </div>
              <div class="djh-manual-info">
                <div class="djh-draft-top">
                  <div class="djh-draft-sub" style="color:var(--f-red);">百廿八脉鼎炉 · 无品级</div>
                  <span class="djh-chop" style="font-size:10px;">初成意</span>
                </div>
                <svg class="djh-emblem-svg" viewBox="0 0 280 76" aria-hidden="true">
                  <circle cx="140" cy="38" r="32" fill="none" stroke="${gold}" stroke-opacity=".42" stroke-width="1"/>
                  <polygon points="140,8 168,38 140,68 112,38" fill="none" stroke="${red}" stroke-opacity=".58" stroke-width="1"/>
                  <circle cx="140" cy="38" r="16" fill="none" stroke="${gold}" stroke-width="1.2" stroke-dasharray="2 3"/>
                  <circle cx="140" cy="38" r="4" fill="${red}"/>
                  <text x="26" y="42" fill="${gold}" font-size="10" font-family="Noto Serif SC,serif" opacity=".88">百廿八脉</text>
                  <text x="196" y="42" fill="${red}" font-size="10" font-family="Noto Serif SC,serif" opacity=".88">叩玄鼎炉</text>
                </svg>
                <div class="djh-draft-body">
                  <div class="djh-draft-kv">
                    <b>天地性相与异象</b>
                    <span id="djhXjPreviewAspect">${esc(ui.xjAspect.trim() || '秋霜肃杀')} — ${esc(ui.xjPhenom.trim() || '动念引玄，身周数丈气象相随')}</span>
                  </div>
                  <div class="djh-draft-kv red">
                    <b>偏性代价（证经必载）</b>
                    <span id="djhXjPreviewFlaw">${esc(ui.xjFlaw.trim() || '尚未落笔：须写明真实偏性或修习代价，方可落印证经')}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="djh-manual-foot">
              <div class="djh-manual-note"><strong style="color:var(--f-red);">天下回响：</strong>引动天地玄气后，司玄阁、藏兵阁与蛰龙会皆将闻风造册注目。</div>
              <div class="djh-manual-stamp" aria-hidden="true">开山<br>证经</div>
            </div>
          </div>
        </div>

        <div class="djh-star-bottom" style="margin-top:16px;">
          <div class="djh-star-foot-note">
            <span>• 证经底子：以现有运劲法门扩建至 128 脉呼吸回路（初成「意」境）</span>
            <span>• 需消耗 <strong>42</strong> 份悟机（当前余 ${wujiCount} 份）</span>
          </div>
          <button type="button" class="djh-seal-action" id="djhDoCreateXuanjing" ${canXj ? '' : 'disabled'}>
            <span class="djh-seal-chop"><b>开</b><b>山</b><b>证</b><b>经</b></span>
            <span class="djh-seal-action-txt">
              <strong>${!xGate.realmOk ? '未达八生圆满/玄门' : (!xGate.profOk ? '需 3 意 + 1 心武学' : (!xGate.yunjinOk ? '需先有运劲法门骨架' : (!xGate.wujiOk ? '悟机尚缺（需 42）' : (ui.xjName.trim().length < 2 ? '请先拟定玄经经名' : (ui.xjFlaw.trim().length < 4 ? '请先写明偏性代价' : '落印证经 · 载入岁录')))))}</strong>
              <span>消耗 42 份悟机 · 证就独门《玄经》</span>
            </span>
          </button>
        </div>
      `;
    } else {
      const tier = CREATE_TIERS[ui.cLineage] || CREATE_TIERS['脉传'];
      const aGate = checkCustomArtGateLocal(sd, ui.cLineage);
      const canCraft = aGate.ok && ui.cName.trim().length >= 2;
      const styles = ui.cCat === '身法' ? ['贴身', '脱身', '长途'] : (ui.cCat === '秘艺' ? ['点穴', '暗器', '毒蛊', '音律', '易容'] : ['剑', '刀', '拳脚', '枪棍', '奇门']);
      const tierFlavor = {
        '馆传': '市井立架 · 二生+1灵',
        '山传': '一派门户 · 二生+1灵',
        '脉传': '嫡传核心 · 五生+1灵',
        '朝传': '武库制式 · 五生+1灵',
        '蕴意': '宗门镇派 · 七生+2意',
        '心传': '绝世孤本 · 八圆/玄门+2意1心',
      };
      bodyHtml = `
        <div class="djh-sec-h" style="margin-top:2px;">壹 · 择定传承品阶</div>
        <div class="djh-craft-tiers">
          ${Object.entries(CREATE_TIERS).map(([lin, t]) => {
            const profCls = t.initProf === '心' ? 'is-xin' : (t.initProf === '意' ? 'is-yi' : '');
            const gLin = checkCustomArtGateLocal(sd, lin);
            return `
            <button type="button" class="djh-tier-card ${ui.cLineage === lin ? 'on' : ''}" data-craft-lineage="${esc(lin)}" style="${gLin.realmOk && gLin.profOk ? '' : 'opacity:.76;'}">
              <div class="djh-tier-head">
                <span class="djh-tier-name">${esc(lin)}</span>
                <span class="djh-tier-cost">耗 ${t.cost} 悟机</span>
              </div>
              <div class="djh-tier-foot">
                <span class="djh-tier-sub">${esc(tierFlavor[lin] || `初成入「${t.initProf}」境`)}</span>
                <span class="djh-tier-prof ${profCls}">初成${esc(t.initProf)}</span>
              </div>
            </button>`;
          }).join('')}
        </div>

        <div class="djh-gate-strip" style="margin:8px 0 12px;">
          ${aGate.items.map(it => `<div class="djh-gate-pill ${it.ok ? 'ok' : ''}"><span class="djh-gate-mark">${it.ok ? '✓' : '·'}</span><span>${esc(it.text)}</span></div>`).join('')}
        </div>

        <div class="djh-sec-h" style="margin-top:4px;">贰 · 拟定招式名目与路数</div>
        <div class="djh-craft-split">
          <div class="djh-folio-card">
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>招式雅名（2～14 字）</label>
              <input class="djh-input" id="djhCreateName" value="${esc(ui.cName)}" maxlength="14" placeholder="如：听雨断流剑">
            </div>
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>武学类别</label>
              <div class="djh-chip-row">
                ${['招式', '身法', '秘艺'].map(c => `<button type="button" class="djh-chip ${ui.cCat === c ? 'on' : ''}" data-craft-cat="${esc(c)}">${esc(c)}</button>`).join('')}
              </div>
              <select class="djh-select" id="djhCreateCat" style="display:none;">
                ${['招式', '身法', '秘艺'].map(c => `<option value="${c}" ${ui.cCat === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>兵刃 / 专长路数</label>
              <div class="djh-chip-row">
                ${styles.map(s => `<button type="button" class="djh-chip cel ${ui.cStyle === s ? 'on' : ''}" data-craft-style="${esc(s)}">${esc(s)}</button>`).join('')}
              </div>
              <select class="djh-select" id="djhCreateStyle" style="display:none;">
                ${styles.map(s => `<option value="${s}" ${ui.cStyle === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="djh-form-fld">
              <label>招意简述（选填，将写入武学档案与正文演出）</label>
              <input class="djh-input" id="djhCreateEssence" value="${esc(ui.cEssence)}" maxlength="120" placeholder="如：以静制动、斜掠听风破中门，收剑无声">
            </div>
          </div>

          <div class="djh-draft-scroll">
            <div class="djh-manual-layout">
              <div class="djh-manual-spine">
                <span class="djh-manual-tag">${esc(ui.cLineage)}</span>
                <div class="djh-draft-title" id="djhArtPreviewName">${esc(ui.cName.trim() || '未题招名')}</div>
              </div>
              <div class="djh-manual-info">
                <div class="djh-draft-top">
                  <div class="djh-draft-sub">${esc(ui.cCat)} · ${esc(ui.cStyle)}</div>
                  <span class="djh-tier-prof ${tier.initProf === '心' ? 'is-xin' : (tier.initProf === '意' ? 'is-yi' : '')}">初成${esc(tier.initProf)}</span>
                </div>
                <div class="djh-draft-body">
                  <div class="djh-draft-kv">
                    <b>招意路数</b>
                    <span id="djhArtPreviewEssence">${esc(ui.cEssence.trim() || '融百家之长自成一派，攻守转合自合己心。')}</span>
                  </div>
                  <div class="djh-draft-kv cel">
                    <b>耗费与同源</b>
                    <span>消耗 ${tier.cost} 份悟机 · 自创招式天然与己身真气相契</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="djh-manual-foot">
              <div class="djh-manual-note">落印后即时入账并写入待报突破，下轮正文由 AI 自然演出顿悟创招并落破招笺。</div>
              <div class="djh-manual-stamp" aria-hidden="true">初成<br>「${esc(tier.initProf)}」</div>
            </div>
          </div>
        </div>

        <div class="djh-star-bottom" style="margin-top:16px;">
          <div class="djh-star-foot-note">
            <span>• 所选阶位：<strong>${esc(ui.cLineage)}</strong>（创成初阶「${esc(tier.initProf)}」）</span>
            <span>• 将消耗 <strong>${tier.cost}</strong> 份悟机（当前余 ${wujiCount} 份）</span>
          </div>
          <button type="button" class="djh-seal-action" id="djhDoCreate" ${canCraft ? '' : 'disabled'}>
            <span class="djh-seal-chop"><b>开</b><b>宗</b><b>立</b><b>招</b></span>
            <span class="djh-seal-action-txt">
              <strong>${!aGate.realmOk ? '修为未达门槛' : (!aGate.profOk ? '武学底子未足' : (!aGate.wujiOk ? `悟机尚缺（需 ${tier.cost}）` : (ui.cName.trim().length < 2 ? '请先拟定招式雅名' : '落印创招 · 写入岁录')))}</strong>
              <span>消耗 ${tier.cost} 份悟机 · 初成入「${esc(tier.initProf)}」</span>
            </span>
          </button>
        </div>
      `;
    }

    return `
      <div class="djh-folio-flow">
        <div class="djh-star-bar">
          <div>
            <h2 style="margin:0;font-size:20px;font-weight:500;letter-spacing:.22em;color:var(--f-ink);">创招证经 · 自成一脉</h2>
            <div style="font-size:12px;color:var(--f-soft);margin-top:4px;letter-spacing:.08em;">立招演武、逆推运劲、百廿八脉证《玄经》——三途分仪，皆凭悟机落印入卷。</div>
          </div>
          <div class="djh-wuji-meter">
            <span>悟机 <b class="djh-wuji-num">${wujiCount}</b> 份</span>
            <span>保底 <span class="djh-pity-dots">${pityDotsHtml}</span> ${pity}/${pityLimit}</span>
          </div>
        </div>

        ${pending.length ? `<div class="djh-note-bar red" style="padding:7px 0;margin-bottom:8px;"><strong>待报演出</strong>${pending.map(esc).join('；')}</div>` : ''}
        ${ui.trainReceipt ? `<div class="djh-note-bar" style="padding:7px 0;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;"><span>${esc(ui.trainReceipt)}</span><span style="display:inline-flex;align-items:center;gap:6px;">${ui.trainReceiptSendable ? '<button type="button" class="djh-btn on" id="djhSendTrain" style="padding:3px 10px;font-size:11.5px;">带破招令入剧情演出</button>' : ''}<button type="button" class="djh-btn" id="djhDismissTrain" style="padding:2px 8px;font-size:11px;" title="关闭提示">×</button></span></div>` : ''}

        ${pillarsHtml}
        ${bodyHtml}
      </div>
    `;
  }

  function renderCal(sd) {
    const t = sd.时序 || {};
    const curM = Math.max(1, Math.min(12, Number(t.月) || 3));
    const curD = Math.max(1, Math.min(30, Number(t.日) || 1));
    const curProv = (sd.所在 && sd.所在.州) || '襄州';
    const curDOY = (curM - 1) * 30 + curD;

    const upcoming = ALMANAC.map(ev => {
      const evDOY = (ev.m - 1) * 30 + ev.d;
      let delta = evDOY - curDOY;
      if (delta < 0) delta += 360;
      return { ...ev, delta };
    }).sort((a, b) => a.delta - b.delta).slice(0, 3);

    const filtered = ALMANAC.filter(ev => {
      if (ui.calFilter === 'sched') return ev.kind === '日程';
      if (ui.calFilter === 'fest') return ev.kind === '节庆';
      if (ui.calFilter === 'local') return ev.prov.includes(curProv) || ev.prov === '十二州';
      return true;
    });

    const byMonth = {};
    filtered.forEach(ev => { (byMonth[ev.m] = byMonth[ev.m] || []).push(ev); });

    // 默认锁定当前月份（比如在腊月打开直接看腊月，零滚动）；0 = 全年顺时针（当月置顶）
    const activeMonth = ui.calMonth === null ? curM : Number(ui.calMonth);
    const shortM = ['', '正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
    const prevM = activeMonth >= 1 ? (activeMonth === 1 ? 12 : activeMonth - 1) : (curM === 1 ? 12 : curM - 1);
    const nextM = activeMonth >= 1 ? (activeMonth === 12 ? 1 : activeMonth + 1) : (curM === 12 ? 1 : curM + 1);

    let monthsToShow = [];
    if (activeMonth === 0) {
      // 全年模式：从当月起顺时针循环排列，眼前大事永远在最顶上
      for (let i = 0; i < 12; i++) {
        const m = ((curM - 1 + i) % 12) + 1;
        if (byMonth[m] && byMonth[m].length) monthsToShow.push(m);
      }
    } else {
      monthsToShow = [activeMonth];
    }

    return `
      <div class="djh-page-head" style="margin-bottom:14px;">
        <h2 class="djh-page-title">岁时 · 大景江湖历</h2>
        <span class="djh-page-sub">当前：元狩${t.年 || 2}年${MONTH_CN[curM] || curM + '月'}${curD}日 · ${esc(t.节气 || '')} ｜ 所在：${esc(curProv)}</span>
      </div>

      <div class="djh-cal-up-grid">
        ${upcoming.map(u => `
          <button type="button" class="djh-cal-up-card ${u.delta === 0 ? 'today' : ''}" data-cm="${u.m}" title="点击跳转查看 ${MONTH_CN[u.m]}">
            <div class="djh-cal-up-top">
              <span class="djh-cal-up-days">${u.delta === 0 ? '今日当令' : `${u.delta} 日后`}</span>
              <span>${esc(u.span)}</span>
            </div>
            <div class="djh-cal-up-name">${esc(u.name)}</div>
            <div class="djh-cal-up-sub">${esc(u.kind)} · ${esc(u.prov)}</div>
          </button>
        `).join('')}
      </div>

      <div class="djh-cal-toolbar">
        <div class="djh-filter-row">
          <button type="button" class="djh-btn ${ui.calFilter === 'all' ? 'on' : ''}" data-cf="all">全部（${ALMANAC.length}）</button>
          <button type="button" class="djh-btn ${ui.calFilter === 'sched' ? 'on' : ''}" data-cf="sched">盛会招生</button>
          <button type="button" class="djh-btn ${ui.calFilter === 'fest' ? 'on' : ''}" data-cf="fest">节庆</button>
          <button type="button" class="djh-btn ${ui.calFilter === 'local' ? 'on' : ''}" data-cf="local">本州(${esc(curProv)})</button>
        </div>
        <div class="djh-cal-nav-acts">
          <button type="button" class="djh-btn" data-cm="${prevM}" title="查看上月">‹</button>
          <button type="button" class="djh-btn ${activeMonth === curM ? 'on' : ''}" data-cm="${curM}">当月</button>
          <button type="button" class="djh-btn" data-cm="${nextM}" title="查看下月">›</button>
        </div>
      </div>

      <div class="djh-month-rail" role="tablist" aria-label="十二月岁时速切">
        <button type="button" class="djh-m-pill ${activeMonth === 0 ? 'on' : ''}" data-cm="0" title="按当月起顺排全年">
          <span>全年</span>
          <span class="djh-m-cnt">${filtered.length}</span>
        </button>
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => {
          const cnt = (byMonth[m] || []).length;
          return `<button type="button" class="djh-m-pill ${activeMonth === m ? 'on' : ''} ${m === curM ? 'cur' : ''} ${cnt === 0 ? 'empty' : ''}" data-cm="${m}" title="${MONTH_CN[m]}${m === curM ? '（当前月份）' : ''} · ${cnt} 项">
            <span>${shortM[m]}月</span>
            <span class="djh-m-cnt">${cnt || '·'}</span>
          </button>`;
        }).join('')}
      </div>

      ${monthsToShow.map(m => {
        const list = byMonth[m] || [];
        return `
          <div class="djh-month-block">
            <div class="djh-month-head ${m === curM ? 'now' : ''}">
              <b>${MONTH_CN[m]}${m === curM ? ' · 当令' : ''}</b>
              <span style="font-size:11.5px;color:var(--f-mute);">${list.length ? `${list.length} 项` : '本月无该类岁时'}</span>
            </div>
            ${list.length ? list.map(ev => `
              <div class="djh-cal-item">
                <div class="djh-cal-date">${esc(ev.span)}</div>
                <div>
                  <strong style="letter-spacing:.06em;">${esc(ev.name)}</strong>
                  <div class="djh-cal-desc">${esc(ev.desc)}</div>
                </div>
                <div style="text-align:right;white-space:nowrap;">
                  <span class="djh-chop ${ev.kind === '节庆' ? '' : 'cel'}">${esc(ev.kind)}</span>
                  <div style="font-size:11px;color:var(--f-mute);margin-top:3px;">${esc(ev.prov)}</div>
                </div>
              </div>
            `).join('') : `<div style="font-size:12.5px;color:var(--f-mute);padding:14px 4px;">${MONTH_CN[m]}暂无符合当前筛选的江湖盛会或节庆，可点上方月份或切回「全部」。</div>`}
          </div>
        `;
      }).join('')}
    `;
  }

