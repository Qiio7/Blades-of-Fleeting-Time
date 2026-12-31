  const CREATE_TIERS = {
    '馆传': { cost: 5, initProf: '灵', minRealm: 2, needFull: false, needLing: 1, needYi: 0, needXin: 0 },
    '山传': { cost: 5, initProf: '灵', minRealm: 2, needFull: false, needLing: 1, needYi: 0, needXin: 0 },
    '脉传': { cost: 12, initProf: '灵', minRealm: 5, needFull: false, needLing: 1, needYi: 0, needXin: 0 },
    '朝传': { cost: 12, initProf: '灵', minRealm: 5, needFull: false, needLing: 1, needYi: 0, needXin: 0 },
    '蕴意': { cost: 20, initProf: '灵', minRealm: 7, needFull: false, needLing: 0, needYi: 2, needXin: 0 },
    '心传': { cost: 36, initProf: '意', minRealm: 8, needFull: true, needLing: 0, needYi: 2, needXin: 1 }
  };
  const LINEAGE_BREAK_COST_LOCAL = {
    '拙': { '馆传': 3, '山传': 3, '脉传': 3, '朝传': 3, '蕴意': 3, '心传': 3, '运劲': 3, '玄经': 3 },
    '灵': { '馆传': 12, '山传': 12, '脉传': 12, '朝传': 12, '蕴意': 8, '心传': 8, '运劲': 8, '玄经': 8 },
    '意': { '馆传': 24, '山传': 24, '脉传': 24, '朝传': 24, '蕴意': 20, '心传': 15, '运劲': 15, '玄经': 15 },
    '心': { '馆传': 36, '山传': 36, '脉传': 36, '朝传': 36, '蕴意': 36, '心传': 36, '运劲': 36, '玄经': 36 }
  };
  function getBreakthroughCostLocal(curProf, lineage, cat) {
    const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
    if (cult && typeof cult.getBreakthroughWujiCost === 'function') {
      return cult.getBreakthroughWujiCost(curProf, lineage, cat);
    }
    const base = (PROF_NEXT_REQ[curProf] && PROF_NEXT_REQ[curProf].cost) || 0;
    if (cat === '运劲与玄经' || lineage === '运劲' || lineage === '玄经') return base;
    const row = LINEAGE_BREAK_COST_LOCAL[curProf];
    return (row && row[lineage] != null) ? row[lineage] : base;
  }
  function checkCustomArtGateLocal(sd, lineage) {
    const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
    if (cult && typeof cult.checkCustomArtGate === 'function') return cult.checkCustomArtGate(sd, lineage);
    const tier = CREATE_TIERS[lineage] || CREATE_TIERS['脉传'];
    const p = (sd && sd.主角) || {};
    const b = p.境界 || {};
    const r = Number(b.境 || 0), st = String(b.阶段 || '无');
    const realmOk = tier.needFull ? (r > tier.minRealm || (r === tier.minRealm && st === '圆满')) : (r >= tier.minRealm);
    const arts = flattenArts(p.武学).filter(a => a.cat !== '运劲与玄经');
    const lingCount = arts.filter(a => PROF_ORDER.indexOf(a.prof) >= 1).length;
    const yiCount = arts.filter(a => PROF_ORDER.indexOf(a.prof) >= 2).length;
    const xinCount = arts.filter(a => PROF_ORDER.indexOf(a.prof) >= 3).length;
    const profOk = lingCount >= tier.needLing && yiCount >= tier.needYi && xinCount >= tier.needXin;
    const haveWuji = Math.max(0, Number((p.悟机 && p.悟机.当前) || 0));
    const wujiOk = haveWuji >= tier.cost;
    const rNames = ['未开脉', '一生', '二生', '三生', '四生', '五生', '六生', '七生', '八生', '玄一', '玄二', '玄三', '天楼'];
    const realmNeedTxt = tier.needFull
      ? `修为达${rNames[tier.minRealm]}圆满或玄门以上（当前：${getRealmName(b)}）`
      : `修为达${rNames[tier.minRealm]}及以上（当前：${getRealmName(b)}）`;
    const profNeedTxt = tier.needXin > 0
      ? `至少 ${tier.needYi} 门武学达「意」且 ${tier.needXin} 门达「心」（当前：意 ${yiCount}/${tier.needYi}，心 ${xinCount}/${tier.needXin}）`
      : (tier.needYi > 0
        ? `至少 ${tier.needYi} 门武学达「意」（当前：${yiCount}/${tier.needYi}）`
        : `至少 ${tier.needLing} 门武学达「灵」（当前：${lingCount}/${tier.needLing}）`);
    return {
      ok: realmOk && profOk && wujiOk, realmOk, profOk, wujiOk, haveWuji, cost: tier.cost, initProf: tier.initProf,
      items: [
        { ok: realmOk, text: realmNeedTxt },
        { ok: profOk, text: profNeedTxt },
        { ok: wujiOk, text: `悟机满 ${tier.cost} 份（当前：${haveWuji}/${tier.cost}）` },
      ],
    };
  }
  const DIE_FACE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  function renderSelf(sd) {
    const p = sd.主角 || {};
    const b = p.境界 || {};
    const hp = (p.气血 && p.气血.当前 != null) ? p.气血.当前 : 100;
    const qi = (p.真气 && p.真气.当前 != null) ? p.真气.当前 : 100;
    const loc = sd.所在 || {};
    const livs = p.营生 && typeof p.营生 === 'object' ? Object.entries(p.营生).filter(([k]) => k !== '$meta') : [];
    const injs = Array.isArray(p.伤势) ? p.伤势.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
    const bt = p.破境 || {};
    const goals = Array.isArray(bt.目标条件) ? bt.目标条件 : [];
    const arts = flattenArts(p.武学);
    const wpn = p.手持兵刃 ? (typeof p.手持兵刃 === 'string' ? p.手持兵刃 : p.手持兵刃.名称) : '赤手空拳';
    const sect = p.自建宗门 && typeof p.自建宗门 === 'object' ? p.自建宗门 : null;
    const titleObj = p.名号与通缉 || {};
    const wanted = titleObj.通缉 && titleObj.通缉.等级 && titleObj.通缉.等级 !== '无'
      ? `${titleObj.通缉.等级}（悬赏 ${formatSilver(titleObj.通缉.悬赏文钱)} · ${titleObj.通缉.发文官府 || '官府'}）`
      : '清白无案底';

    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">${esc(p.姓名 || '无名游侠')} <span class="djh-chop" style="vertical-align:middle;margin-left:6px;">${esc(getRealmName(b))}</span></h2>
        <span class="djh-page-sub">${esc(p.性别 || '')} · ${esc(p.年龄 || '')}岁 ｜ ${esc(loc.州 || '')}·${esc(loc.具体地点 || '')} ｜ 称号：${esc(titleObj.称号 || '无名之辈')}</span>
      </div>

      <div class="djh-stat-strip">
        <div class="djh-stat-cell"><div class="djh-stat-k">盘缠</div><div class="djh-stat-v">${formatSilver(p.银两)}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">势力与职阶</div><div class="djh-stat-v cel">${esc(p.势力 || '江湖散人')}${p.职阶 ? ' · ' + esc(p.职阶) : ''}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">经脉气机</div><div class="djh-stat-v ${getMeridianText(p.经脉) !== '通畅' ? 'red' : ''}">${esc(getMeridianText(p.经脉))}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">官府通缉</div><div class="djh-stat-v ${wanted !== '清白无案底' ? 'red' : ''}">${esc(wanted)}</div></div>
      </div>

      <div class="djh-vitals">
        <div>
          <div class="djh-v-lbl"><span>气血</span><span>${hp} / 100</span></div>
          <div class="djh-v-track"><div class="djh-v-fill hp" style="width:${Math.max(0, Math.min(100, hp))}%"></div></div>
        </div>
        <div>
          <div class="djh-v-lbl"><span>真气</span><span>${qi} / 100</span></div>
          <div class="djh-v-track"><div class="djh-v-fill qi" style="width:${Math.max(0, Math.min(100, qi))}%"></div></div>
        </div>
      </div>

      ${injs.length ? `<div class="djh-note-bar red"><strong>当前伤势</strong>${injs.map(ij => `${esc(ij.名称 || ij)}（${esc(ij.严重度 || '伤')}）`).join('、')}</div>` : ''}
      ${(() => {
        const cf = sd.交锋 || {};
        if (!cf.是否交锋) return '';
        const curTac = cf.战术 || '常规交锋';
        const curMode = cf.伤害口径 || '实战';
        const tacs = ['常规交锋', '全力强攻', '游斗蓄势', '防守掩护', '动用底牌', '强行突围'];
        const modes = ['实战', '切磋', '擂台', '擒拿'];
        return `<div class="djh-note-bar red" style="margin-bottom:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <strong>临阵战术 · 第 ${Math.max(1, Number(cf.回合) || 1)} 合</strong>
            <span style="display:inline-flex;gap:4px;flex-wrap:wrap;">${modes.map(m => `<button type="button" class="djh-tbtn ${curMode === m ? 'seal' : ''}" style="padding:2px 8px;font-size:11px;" data-combat-mode="${esc(m)}">${esc(m)}</button>`).join('')}</span>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            ${tacs.map(t => `<button type="button" class="djh-tbtn ${curTac === t ? 'gold' : ''}" style="padding:3px 9px;font-size:11.5px;" data-combat-tactic="${esc(t)}">${esc(t)}</button>`).join('')}
          </div>
        </div>`;
      })()}
      ${(() => {
        const bio = String(p.出身 || '').trim();
        if (!bio) return '';
        const limit = 88;
        if (bio.length <= limit) {
          return `<div class="djh-note-bar"><strong>身世来历</strong><span class="djh-bio-text">${esc(bio)}</span></div>`;
        }
        const shown = ui.bioExpanded ? bio : (bio.slice(0, limit) + '……');
        return `<div class="djh-note-bar djh-bio-bar${ui.bioExpanded ? ' is-open' : ''}"><strong>身世来历</strong><span class="djh-bio-text">${esc(shown)}</span><button type="button" class="djh-bio-toggle" data-toggle-bio="1" aria-expanded="${ui.bioExpanded ? 'true' : 'false'}">${ui.bioExpanded ? '收起' : '展开'}</button></div>`;
      })()}

      ${(() => {
        const rawTraits = Array.isArray(p.先天特质) ? p.先天特质.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
        if (rawTraits.length) {
          const tr = getHudTruth();
          return `<div class="djh-sec-h">先天命格（${rawTraits.length}）</div><div class="djh-trait-list">${rawTraits.map(tn => {
            const def = tr && typeof tr.getTraitByName === 'function' ? tr.getTraitByName(tn) : null;
            const tier = (def && def.tier) || 'blue';
            const tm = getHudTierMeta(tier);
            return `<div class="djh-tbadge is-${esc(tier)}" title="${esc((def && def.mech) || '')}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;position:relative;z-index:2;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span class="djh-t-seal">${esc(tm.seal)}</span><span class="djh-t-name">${esc(tn)}</span></span>
                <span style="font-size:10.5px;color:var(--f-mute);">${esc(tm.short)}${def && def.cat ? ' · ' + esc(def.cat) : ''}</span>
              </div>
              ${def && def.lore ? `<div class="djh-t-lore">${esc(def.lore)}</div>` : ''}
            </div>`;
          }).join('')}</div>`;
        }
        if (!ui.traitsLocked) {
          return `<div class="djh-trait-entry">
            <span class="djh-trait-entry-lbl">先天命格</span>
            <button type="button" class="djh-tbtn gold" id="djhOpenTraitBackfill">补录命格</button>
          </div>`;
        }
        return '';
      })()}

      ${(() => {
        const mStatus = getMeridianText(p.经脉);
        const rIdx = Number(b.境 || 0);
        const rStage = String(b.阶段 || '无');
        const growthMap = { '初入': '新枝初发 · 支脉尚嫩，宜实战磨合养实', '稳固': '枝干长实 · 真气圆转，渐蓄满溢之势', '圆满': '满溢待生 · 气满枝头，可叩下一大境' };
        const growthDesc = rIdx === 0 ? '尚未开脉 · 须正经筑基吐纳冲开首脉' : (growthMap[rStage] || '经脉气机流转如常');
        const damagedArr = (p.经脉 && Array.isArray(p.经脉.受损处)) ? p.经脉.受损处.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
        const isBrittle = mStatus !== '通畅';
        if (goals.length) {
          return `<div class="djh-sec-h" style="display:flex;align-items:center;gap:8px;"><span>大境破关 · 下一目标：${esc(bt.下一目标 || '待定')}</span><button type="button" class="djh-tbtn gold" data-goto-drtab="meridian" style="padding:1px 8px;font-size:11px;margin-left:auto;">观脉境 →</button></div>
            ${isBrittle ? `<div class="djh-note-bar red" style="margin-bottom:8px;"><strong>经脉警示</strong>当前经脉处于「${esc(mStatus)}」${damagedArr.length ? `（${damagedArr.map(esc).join('、')}）` : ''}，未压实或治好前强冲大境必触折枝反噬。</div>` : ''}
            <div class="djh-bt-triad">${goals.map((g, i) => {
              const done = g.状态 === '已完成';
              const txt = g.内容 || g.项 || g;
              const typeLbl = g.类型 || ['火候', '试锋', '契机'][i] || '关隘';
              return `<div class="djh-bt-slip ${done ? 'done' : ''}">
                <div class="djh-bt-slip-top">
                  <span class="djh-bt-type">${esc(typeLbl)}</span>
                  <span class="djh-bt-seal">${done ? '既成' : '未竟'}</span>
                </div>
                <div class="djh-bt-desc">${esc(txt)}</div>
              </div>`;
            }).join('')}</div>`;
        }
        return `<div class="djh-sec-h" style="display:flex;align-items:center;gap:8px;"><span>经脉树长势 · 下一阶段：${esc(bt.下一目标 || '顺势养实')}</span><button type="button" class="djh-tbtn gold" data-goto-drtab="meridian" style="padding:1px 8px;font-size:11px;margin-left:auto;">观脉境 →</button></div>
          <div class="djh-note-bar ${isBrittle ? 'red' : ''}" style="margin-bottom:10px;">
            <strong>${isBrittle ? esc(mStatus) : '脉势扎实'}</strong>
            ${esc(growthDesc)}${isBrittle ? ` ｜ ${damagedArr.length ? damagedArr.map(esc).join('、') + '，' : ''}须先压实或洗脉，忌带虚强冲` : ''}
          </div>`;
      })()}

      <div class="djh-sec-h">已习武学（${arts.length} 门）与江湖营生</div>
      ${arts.length ? arts.map(a => `<div class="djh-row"><span><strong>${esc(a.name)}</strong> <span style="font-size:11.5px;color:var(--f-mute);margin-left:6px;">${esc(a.displayCat || a.cat)} · ${esc(a.lineage)}</span></span><span class="djh-chop">${esc(a.prof)}</span></div>`).join('') : '<div style="font-size:12.5px;color:var(--f-mute);padding:6px 0;">暂未习得武学。</div>'}
      <div class="djh-row"><span>江湖营生</span><span>${livs.length ? livs.map(([k, v]) => `${esc(k)}（${esc(v)}）`).join('、') : '尚未涉足'}</span></div>
      <div class="djh-row"><span>手持兵刃</span><span>${esc(wpn)}</span></div>
      ${sect ? `<div class="djh-note-bar" style="margin-top:12px;"><strong>自建宗门</strong>${esc(sect.名称)}（${esc(sect.规模 || '草创')} · ${esc(sect.定位 || '江湖山门')} · ${esc(sect.驻地州 || '')}${sect.驻地名 ? '·' + esc(sect.驻地名) : ''}）｜弟子 ${sect.弟子数 || 0} 人｜堂口资金 ${formatSilver(sect.资金 || 0)}｜镇山武学：${esc(sect.镇山武学 || '待定')}</div>` : ''}
    `;
  }

  // ── 岁录 · 脉境双画卷（只读展示 · 严密贴合 Final1.jpeg / Final.jpeg / xuanmen_ascent_dark.png）──
  const MERIDIAN_MORTAL_PATH = 'M 22 434 C 28.6 429.6, 52.2 412.5, 66 405 C 79.8 397.5, 98.4 387.6, 114 384 C 129.6 380.4, 153.2 381.6, 170 381 C 186.8 380.4, 210.1 381.8, 226 380 C 241.9 378.2, 262.2 374.4, 276 369 C 289.8 363.6, 308.7 352.2, 318 344 C 327.3 335.8, 330.2 321.5, 338 314 C 345.8 306.5, 358.3 298.2, 370 294 C 381.7 289.8, 402.2 286.1, 416 286 C 429.8 285.9, 446.2 289.2, 462 293 C 477.8 296.8, 505.1 310.9, 521 311 C 536.9 311.1, 554.0 300.9, 568 294 C 582.0 287.1, 601.4 273.2, 614 265 C 626.6 256.8, 640.3 244.7, 652 239 C 663.7 233.3, 680.8 230.2, 692 227 C 703.2 223.8, 716.2 222.7, 727 218 C 737.8 213.3, 753.4 201.8, 764 196 C 774.6 190.2, 787.8 183.1, 798 179 C 808.2 174.9, 826.9 170.5, 832 169';
  const MERIDIAN_XUAN_PATH = 'M 188 396 C 275 418, 355 418, 406 336 C 455 256, 518 326, 596 252 C 674 186, 758 194, 834 170';
  const MERIDIAN_SLEEVE_SHAPE = 'M 96 398 C 138 366, 206 348, 250 356 C 282 364, 304 388, 326 404 C 316 416, 292 418, 260 406 C 218 398, 174 416, 134 434 C 114 442, 100 442, 96 398 Z';
  const MERIDIAN_SLEEVE_FILAMENT_A = 'M 110 392 C 154 364, 214 352, 260 364 C 284 371, 304 388, 322 404';
  const MERIDIAN_SLEEVE_FILAMENT_B = 'M 122 424 C 166 400, 216 388, 258 394 C 282 398, 298 408, 316 414';
  const MERIDIAN_SMOKE_PATH = 'M 584 304 C 586 276, 628 256, 622 234 C 616 212, 582 206, 588 188 C 594 170, 634 162, 626 142 C 621 128, 614 118, 616 106';
  const MERIDIAN_NODES = [
    { id: 1, canvas: 'mortal', label: '一生', short: '壹生', veins: '一脉', x: 114, y: 384, pct: 11.79, lx: -16, ly: -34, gate: false, motif: '气入主干', desc: '正经吐纳筑基，冲开周身第一条主干经脉，初离凡夫。' },
    { id: 2, canvas: 'mortal', label: '二生', short: '贰生', veins: '二脉', x: 226, y: 380, pct: 24.35, lx: 16, ly: 44, gate: false, motif: '一气分二', desc: '经脉初分两支，真气内转渐顺，可承寻常馆传招式。' },
    { id: 3, canvas: 'mortal', label: '三生', short: '叁生', veins: '四脉', x: 318, y: 344, pct: 35.59, lx: -34, ly: -32, gate: false, motif: '脉网初成', desc: '四脉相连，真气只于体内奔流；圆满后再前即为「气出凡躯关」。' },
    { id: 4, canvas: 'mortal', label: '四生', short: '肆生', veins: '八脉', x: 416, y: 286, pct: 49.15, lx: 6, ly: 44, gate: true, gateName: '气出凡躯关', motif: '气出凡躯', desc: '八脉贯通，真气首次离体传导兵刃；须经见血真战或破境灵药冲开。' },
    { id: 5, canvas: 'mortal', label: '五生', short: '伍生', veins: '十六脉', x: 521, y: 311, pct: 61.30, lx: -6, ly: -40, gate: false, motif: '刚柔并济', desc: '十六脉渐宽，已可闯荡州府；再前一步便叩江湖分水岭。' },
    { id: 6, canvas: 'mortal', label: '六生', short: '陆生', veins: '三十二脉', x: 614, y: 265, pct: 73.05, lx: 22, ly: 46, gate: true, gateName: '独当一面关', motif: '独当一面', desc: '三十二脉成势，须有名动一州的硬实绩，空靠静坐难成。' },
    { id: 7, canvas: 'mortal', label: '七生', short: '柒生', veins: '六十四脉', x: 727, y: 218, pct: 86.95, lx: -24, ly: -38, gate: true, gateName: '离体束气关', motif: '离体束气', desc: '六十四脉离体束气，须习得《运劲》且至少 1 门武学入「意」。' },
    { id: 8, canvas: 'mortal', label: '八生', short: '捌生', veins: '百廿八脉', x: 832, y: 169, pct: 100.0, lx: 28, ly: 46, gate: true, gateName: '凡躯极境', motif: '凡躯极境', desc: '百廿八脉凡躯尽头；欲叩玄门须圆融无虚、3 门入「意」并修《玄经》。' },
    { id: 9, canvas: 'xuanmen', label: '玄一·缁衣', short: '缁衣', veins: '玄门初阶', x: 188, y: 396, pct: 0.0, lx: -36, ly: -52, gate: true, gateName: '百廿八脉叩玄关', motif: '墨袖褪尘', desc: '重编百廿八脉为叩玄鼎炉，褪尘衣阻隔而接天地玄气；周身由《玄经》统摄。' },
    { id: 10, canvas: 'xuanmen', label: '玄二·抟身', short: '抟身', veins: '玄门中阶', x: 406, y: 336, pct: 34.23, lx: 76, ly: 82, gate: true, gateName: '引玄洗骨劫', motif: '引玄洗骨', desc: '引天地玄气洗炼血骨五脏；须至少 1 门核心武学达「心」且身无重内伤岔脉。' },
    { id: 11, canvas: 'xuanmen', label: '玄三·谒阙', short: '谒阙', veins: '玄门高阶', x: 596, y: 252, pct: 64.43, lx: -62, ly: -44, gate: true, gateName: '灵躯镇魂劫', motif: '灵躯镇魂', desc: '血脉筋骨与灵玄混融；须核心武学达「心」且以本心镇住灵台，防遭大势同化。' },
    { id: 12, canvas: 'xuanmen', label: '天楼', short: '天楼', veins: '大道通玄', x: 834, y: 170, pct: 100.0, lx: 34, ly: 66, gate: true, gateName: '大道通玄', motif: '云巅天楼', desc: '至少 1 门本命武学达「道」，并历世所罕见之大造化，方能登临云巅天楼。' }
  ];

  function evaluateMeridianChecklist(sd) {
    const p = (sd && sd.主角) || {};
    const b = p.境界 || {};
    const rIdx = Math.max(0, Math.min(12, Number(b.境) || 0));
    const stage = String(b.阶段 || (rIdx === 0 ? '无' : '初入'));
    const mStatus = getMeridianText(p.经脉);
    const merClean = mStatus === '通畅';
    const damagedArr = (p.经脉 && Array.isArray(p.经脉.受损处))
      ? p.经脉.受损处.filter(x => x && x !== '$__META_EXTENSIBLE__$')
      : [];
    const injs = Array.isArray(p.伤势) ? p.伤势.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
    const hasHeavyInj = injs.some(ij => /重伤|危殆|内伤|经脉|毒|蛊/.test(String((ij && (ij.严重度 || ij.类型 || ij.名称)) || ij)));

    const arts = flattenArts(p.武学);
    const yjEntries = arts.filter(a => a.cat === '运劲与玄经');
    const hasYunjin = yjEntries.length > 0;
    const hasXuanjing = yjEntries.some(a => (a.raw && a.raw.类别 === '玄经') || /玄经/.test(String(a.name || '')));
    const countAtLeast = (rankName) => {
      const need = PROF_ORDER.indexOf(rankName);
      return arts.filter(a => a.cat !== '运劲与玄经' && PROF_ORDER.indexOf(a.prof) >= need).length;
    };
    const yiCnt = countAtLeast('意');
    const xinCnt = countAtLeast('心');
    const daoCnt = countAtLeast('道');

    const bt = p.破境 || {};
    const goals = Array.isArray(bt.目标条件) ? bt.目标条件.filter(Boolean) : [];
    const needStakes = rIdx === 0
      ? 2
      : (rIdx >= 12
        ? 0
        : (rIdx >= 7 && rIdx <= 8
          ? 3
          : (rIdx >= 4 && rIdx <= 6 && stage !== '初入' ? 3 : 2)));
    const hasStakesField = Object.prototype.hasOwnProperty.call(bt, '实绩计数') && bt.实绩计数 != null;
    const stakes = Math.max(0, Number(bt.实绩计数) || 0);
    const isFullStage = rIdx >= 1 && stage === '圆满';
    const huohou = isFullStage
      ? (merClean ? 100 : 99)
      : ((hasStakesField && needStakes > 0)
        ? Math.max(0, Math.min(merClean ? 100 : 99, Math.round((stakes / needStakes) * 100)))
        : Math.max(0, Math.min(100, Number(bt.气脉积淀) || 0)));
    const stakesFull = needStakes <= 0 ? true : (isFullStage ? merClean : (hasStakesField ? stakes >= needStakes : huohou >= 100));
    const huohouWord = stakesFull && merClean
      ? '满溢待破'
      : (huohou >= 75 ? '将满未溢' : (huohou >= 50 ? '气脉渐盈' : (huohou >= 20 ? '蓄势初成' : '气脉初凝')));

    // 核验下一步关隘（与 Engine 05 buildMeridianGuardBlock / checkMajorRealmGates 同口径；零数字展示）
    let cardTitle = '';
    let seal = ['养', '实', '脉', '气'];
    let sealTone = 'is-gold';
    let majorGatesMet = false;
    let needTrainJump = false;
    const checks = [];

    if (!merClean) {
      seal = ['脉', '阻', '待', '洗'];
      sealTone = '';
    }

    if (rIdx === 0) {
      cardTitle = '未开脉 → 一生·初入';
      checks.push({ ok: merClean, text: merClean ? '经脉底子 · 尚稳' : `经脉状态 · ${mStatus}（须先调理）` });
      checks.push({ ok: arts.length > 0, text: arts.length > 0 ? `筑基法门 · 已习 ${arts.length} 门` : '筑基法门 · 未习（须正经入门法）' });
      checks.push({ ok: stakesFull, text: `历练火候 · ${huohouWord}` });
      majorGatesMet = merClean && arts.length > 0;
      if (merClean) seal = stakesFull && arts.length > 0 ? ['筑', '基', '将', '成'] : ['筑', '基', '开', '脉'];
    } else if (rIdx >= 12) {
      cardTitle = '天楼 · 大道通玄';
      checks.push({ ok: true, text: '百廿八脉已叩玄登楼，此世武道绝巅' });
      checks.push({ ok: daoCnt >= 1, text: daoCnt >= 1 ? `入「道」本命武学 · ${daoCnt} 门既备` : '武道余韵 · 犹可证「道」' });
      seal = ['天', '楼', '既', '登'];
      sealTone = 'is-gold';
    } else if (stage !== '圆满') {
      const nextSt = stage === '初入' ? '稳固' : '圆满';
      cardTitle = `${REALM_INFO[rIdx][0]} · ${stage} → ${nextSt}`;
      checks.push({ ok: merClean, text: merClean ? '经脉通畅 · 满则静默水到渠成' : `经脉「${mStatus}」· 未压实封顶待洗` });
      if (rIdx >= 9) {
        checks.push({ ok: !hasHeavyInj, text: !hasHeavyInj ? `宗师气脉 · ${huohouWord}（脏腑无重伤）` : '身负重内伤/毒蛊 · 宜先医治' });
      } else {
        checks.push({ ok: stakesFull, text: `脉势火候 · ${huohouWord}` });
      }
      if (merClean) seal = rIdx >= 9 ? ['灵', '躯', '稳', '固'] : ['凝', '枝', '养', '实'];
      if (merClean) sealTone = 'is-cel';
    } else {
      // 圆满：显示下一大境硬关隘现状
      const nextRealm = REALM_INFO[rIdx + 1] ? REALM_INFO[rIdx + 1][0] : '下境';
      cardTitle = `${REALM_INFO[rIdx][0]}·圆满 → ${nextRealm}`;
      checks.push({ ok: merClean, text: merClean ? '经脉通畅 · 无虚浮岔脉' : `经脉「${mStatus}」· 未压实忌强冲` });
      if (rIdx === 3) {
        majorGatesMet = merClean && !hasHeavyInj;
        checks.push({ ok: stakesFull && !hasHeavyInj, text: `气出凡躯关 · ${huohouWord}（须历真战或破招）` });
        if (merClean) seal = ['引', '气', '分', '生'];
      } else if (rIdx === 5) {
        majorGatesMet = merClean && !hasHeavyInj;
        checks.push({ ok: stakesFull && !hasHeavyInj, text: `独当一面关 · ${huohouWord}（硬仗或大风波）` });
        if (merClean) seal = ['破', '势', '分', '生'];
      } else if (rIdx === 6) {
        majorGatesMet = merClean && hasYunjin && yiCnt >= 1;
        needTrainJump = !hasYunjin || yiCnt < 1;
        checks.push({ ok: hasYunjin, text: hasYunjin ? '运劲法门 · 已习既备' : '运劲法门 · 尚未习得（硬锁）' });
        checks.push({ ok: yiCnt >= 1, text: yiCnt >= 1 ? `武学入「意」 · ${yiCnt}/1 既备` : `武学入「意」 · ${yiCnt}/1 未备（硬锁）` });
        if (merClean) seal = ['束', '气', '分', '生'];
      } else if (rIdx === 8) {
        majorGatesMet = merClean && hasXuanjing && yiCnt >= 3;
        needTrainJump = !hasXuanjing || yiCnt < 3;
        checks.push({ ok: hasXuanjing, text: hasXuanjing ? '《玄经》 · 已修习既备' : '《玄经》 · 尚未修习（硬锁）' });
        checks.push({ ok: yiCnt >= 3, text: yiCnt >= 3 ? `武学入「意」 · ${yiCnt}/3 既备` : `武学入「意」 · ${yiCnt}/3 未备（硬锁）` });
        if (merClean) seal = ['叩', '问', '玄', '门'];
      } else if (rIdx === 9 || rIdx === 10) {
        majorGatesMet = merClean && xinCnt >= 1 && !hasHeavyInj;
        needTrainJump = xinCnt < 1;
        checks.push({ ok: xinCnt >= 1, text: xinCnt >= 1 ? `核心武学入「心」 · ${xinCnt}/1 既备` : `核心武学入「心」 · ${xinCnt}/1 未备（硬锁）` });
        checks.push({ ok: !hasHeavyInj, text: !hasHeavyInj ? '无重内伤毒蛊 · 既备' : '身负重内伤/毒蛊 · 宜先医治' });
        if (merClean) seal = rIdx === 9 ? ['引', '玄', '洗', '骨'] : ['灵', '躯', '镇', '魂'];
      } else if (rIdx === 11) {
        majorGatesMet = merClean && daoCnt >= 1;
        needTrainJump = daoCnt < 1;
        checks.push({ ok: daoCnt >= 1, text: daoCnt >= 1 ? `本命武学入「道」 · ${daoCnt}/1 既备` : `本命武学入「道」 · ${daoCnt}/1 未备（硬锁）` });
        checks.push({ ok: stakesFull, text: `大道契机 · ${huohouWord}（须历大造化）` });
        if (merClean) seal = ['叩', '问', '天', '楼'];
      } else {
        majorGatesMet = merClean && !hasHeavyInj;
        checks.push({ ok: !hasHeavyInj && stakesFull, text: !hasHeavyInj ? `满溢历练 · ${huohouWord}` : '身负重内伤 · 宜先调理' });
        if (merClean) seal = ['满', '溢', '待', '生'];
      }
      if (goals.length && rIdx !== 6 && rIdx !== 8 && rIdx !== 9 && rIdx !== 10 && rIdx !== 11) {
        checks.splice(1, checks.length - 1);
        let allGoalsDone = true;
        goals.slice(0, 2).forEach((g) => {
          const done = g.状态 === '已完成';
          if (!done) allGoalsDone = false;
          checks.push({ ok: done, text: `${g.类型 || '关隘'} · ${g.内容 || g.项 || g}（${done ? '既成' : '未竟'}）` });
        });
        if (!allGoalsDone) majorGatesMet = false;
      }
    }

    const canArmBreakthrough = rIdx < 12 && (rIdx === 0 || stage === '圆满') && merClean && stakesFull && majorGatesMet;
    const armedBreakthrough = Boolean(bt.立意叩关) && canArmBreakthrough;
    if (canArmBreakthrough) {
      seal = armedBreakthrough ? ['已', '立', '叩', '关'] : ['立', '意', '叩', '关'];
      sealTone = armedBreakthrough ? 'is-action is-armed' : 'is-action';
    }

    let wayHint = '';
    if (!merClean) {
      wayHint = '新枝尚虚或脉络受损，宜经硬仗磨合、静心化气或名医洗脉压实。';
    } else if (armedBreakthrough) {
      wayHint = '已立叩关之意——下一轮行文将顺势演出破关大戏（再点方印可暂缓）。';
    } else if (canArmBreakthrough) {
      wayHint = '脉势满溢、关隘既备：可候剧情高潮顺势破关，或轻点右侧「立意叩关」即刻冲关。';
    } else if (rIdx < 12 && !stakesFull) {
      wayHint = rIdx >= 9
        ? '凡躯敌手已难砺锋：宜与玄门同阶交锋论道、本命招式入「心/道」或定鼎一方大风波。'
        : (rIdx >= 7
          ? '寻常闲谈与静坐难催新枝：宜逢同境/高境真战或名宿论剑、于研武破入高境或完结大线风波。'
          : '寻常闲谈与静坐难催新枝：宜逢旗鼓相当之真战、于研武破入高境或走完一桩江湖风波。');
    }

    return {
      rIdx, stage, mStatus, merClean, damagedArr, cardTitle, seal, sealTone, checks,
      artsCount: arts.length, hasYunjin, hasXuanjing, yiCnt, xinCnt, daoCnt,
      huohou, huohouWord, stakesFull, canArmBreakthrough, armedBreakthrough, needTrainJump, wayHint,
    };
  }

  function renderMeridian(sd) {
    const info = evaluateMeridianChecklist(sd);
    const {
      rIdx, stage, mStatus, merClean, damagedArr, cardTitle, seal, sealTone, checks,
      huohou, huohouWord, canArmBreakthrough, armedBreakthrough, needTrainJump, wayHint,
    } = info;
    const isXuan = ui.meridianView ? ui.meridianView === 'xuanmen' : rIdx >= 9;
    const nodes = MERIDIAN_NODES.filter(n => n.canvas === (isXuan ? 'xuanmen' : 'mortal'));
    const pathD = isXuan ? MERIDIAN_XUAN_PATH : MERIDIAN_MORTAL_PATH;
    const lightSrc = isXuan ? XUANMEN_LIGHT_IMG : MERIDIAN_TREE_LIGHT_IMG;
    const darkSrc = isXuan ? XUANMEN_DARK_IMG : MERIDIAN_TREE_DARK_IMG;
    const hasLight = lightSrc && lightSrc.startsWith('data:image/');
    const hasDark = darkSrc && darkSrc.startsWith('data:image/');

    // 活脉百分比：按 (小阶 + 真实气脉积淀/100) / 3 连续平滑蔓延，不显示数字经验条
    const stIdx = stage === '圆满' ? 2 : (stage === '稳固' ? 1 : 0);
    const smoothFrac = Math.min(0.99, (stIdx + huohou / 100) / 3);
    let litPct = 0;
    if (!isXuan) {
      if (rIdx <= 0) litPct = Number((MERIDIAN_NODES[0].pct * (huohou / 100) * 0.85).toFixed(2));
      else if (rIdx >= 9) litPct = 100;
      else {
        const curNode = MERIDIAN_NODES[rIdx - 1];
        const nextNode = MERIDIAN_NODES[rIdx];
        litPct = rIdx < 8 && nextNode && nextNode.canvas === 'mortal'
          ? curNode.pct + (nextNode.pct - curNode.pct) * smoothFrac
          : curNode.pct;
      }
    } else {
      if (rIdx <= 8) litPct = 0;
      else if (rIdx >= 12) litPct = 100;
      else {
        const curNode = MERIDIAN_NODES[rIdx - 1];
        const nextNode = MERIDIAN_NODES[rIdx];
        litPct = curNode && nextNode
          ? curNode.pct + (nextNode.pct - curNode.pct) * smoothFrac
          : (curNode ? curNode.pct : 0);
      }
    }
    litPct = Math.max(0, Math.min(100, Number(litPct.toFixed(2))));

    const realmText = rIdx === 0 ? '未开脉' : `${REALM_INFO[rIdx][0]} · ${stage}`;
    const veinWord = rIdx === 0 ? '未开脉' : MERIDIAN_NODES[rIdx - 1].veins;
    const stageHint = armedBreakthrough
      ? '已立叩关 · 候下轮破境大戏'
      : (canArmBreakthrough
        ? '满溢既备 · 可点方印立意叩关'
        : (rIdx === 0
          ? `尚未开脉 · ${huohouWord}`
          : (rIdx >= 12 ? '大道通玄 · 云巅既登' : `${huohouWord} · ${stage === '圆满' ? '满溢待破大关' : (stage === '稳固' ? '枝干长实' : '新枝初发')}`)));

    const pickNode = ui.meridianPick ? MERIDIAN_NODES.find(n => n.id === Number(ui.meridianPick)) : null;

    // SVG 节点层（异兽同款行草书法题款 · 左上右下自然错落 · 玄门纯鎏金独立点亮，天楼四阶全亮）
    let sleeveLayerSvg = '';
    const nodeSvg = nodes.map(n => {
      const done = rIdx > n.id;
      const isCur = rIdx === n.id;
      const isBrittleCur = isCur && !merClean;
      const ringCol = isBrittleCur ? '#b8322c' : (isXuan ? '#e5be6a' : '#6c9594');
      const tx = n.x + (n.lx || 0);
      const ty = n.y + (n.ly || 0);
      if (isXuan) {
        const isAllLit = rIdx >= 12;
        const isLit = isAllLit || isCur;
        const lblCls = [
          'djh-mj-lbl', 'is-xuan',
          isBrittleCur ? 'is-brittle' : (isLit ? 'is-lit' : 'is-future'),
        ].filter(Boolean).join(' ');
        const strokeGrad = isBrittleCur ? 'url(#djhMjBrittleStroke)' : 'url(#djhMjXuanStroke)';
        const auraFill = isBrittleCur ? 'url(#djhMjBrittleAura)' : 'url(#djhMjXuanAura)';
        let shapeGlow = '';
        if (isLit) {
          const haloCls = isCur ? 'djh-mj-breathe-halo' : '';
          const coreCls = isCur ? 'djh-mj-breathe-core' : '';
          if (n.id === 9) {
            // 缁衣：独立混合层（暗色 screen / 亮色 soft-light），极淡去饱和底晕 + 两道飞白金丝顺袖势流转
            const slvGrad = isBrittleCur ? 'url(#djhMjSleeveBrittle)' : 'url(#djhMjSleeveGold)';
            const slvCls = isCur ? 'djh-mj-breathe-sleeve' : '';
            sleeveLayerSvg = `
            <svg class="djh-mj-sleeve-layer" viewBox="0 0 1000 562.5" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              <defs>
                <filter id="djhMjXuanUltraBlur" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="562.5">
                  <feGaussianBlur stdDeviation="18" />
                </filter>
                <filter id="djhMjSleeveLineBlur" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="562.5">
                  <feGaussianBlur stdDeviation="2.6" />
                </filter>
                <linearGradient id="djhMjSleeveGold" x1="0%" y1="65%" x2="100%" y2="35%">
                  <stop offset="0%" stop-color="#faecc6" stop-opacity="0" />
                  <stop offset="15%" stop-color="#f2dfad" stop-opacity=".64" />
                  <stop offset="48%" stop-color="#e2c382" stop-opacity=".96" />
                  <stop offset="78%" stop-color="#d2af6a" stop-opacity=".66" />
                  <stop offset="100%" stop-color="#caa45c" stop-opacity="0" />
                </linearGradient>
                <linearGradient id="djhMjSleeveBrittle" x1="0%" y1="65%" x2="100%" y2="35%">
                  <stop offset="0%" stop-color="#ebb0a8" stop-opacity="0" />
                  <stop offset="15%" stop-color="#dfa097" stop-opacity=".64" />
                  <stop offset="50%" stop-color="#c97870" stop-opacity=".94" />
                  <stop offset="80%" stop-color="#b8665e" stop-opacity=".62" />
                  <stop offset="100%" stop-color="#a8554e" stop-opacity="0" />
                </linearGradient>
              </defs>
              <g class="djh-mj-xuan-glow" opacity="${isCur ? 1 : 0.68}">
                <g class="djh-mj-sleeve-wash">
                  <path class="${slvCls}" d="${MERIDIAN_SLEEVE_SHAPE}" fill="${slvGrad}" filter="url(#djhMjXuanUltraBlur)" />
                </g>
                <g class="${slvCls}">
                  <path d="${MERIDIAN_SLEEVE_FILAMENT_A}" fill="none" stroke="${slvGrad}" stroke-width="3.0" stroke-linecap="round" filter="url(#djhMjSleeveLineBlur)" opacity="${isCur ? 0.58 : 0.40}" />
                  <path d="${MERIDIAN_SLEEVE_FILAMENT_B}" fill="none" stroke="${slvGrad}" stroke-width="2.3" stroke-linecap="round" filter="url(#djhMjSleeveLineBlur)" opacity="${isCur ? 0.48 : 0.32}" />
                </g>
              </g>
            </svg>`;
            shapeGlow = '';
          } else if (n.id === 10) {
            // 抟身：涡心暖金径向柔光（主体静止，仅外晕明暗呼吸晕开）
            shapeGlow = `
              <g class="djh-mj-xuan-glow" opacity="${isCur ? 1 : 0.74}">
                <circle class="${haloCls}" cx="${n.x}" cy="${n.y}" r="${isCur ? 66 : 48}" fill="${auraFill}" opacity="${isCur ? 0.62 : 0.42}" />
                <circle class="${coreCls}" cx="${n.x}" cy="${n.y}" r="${isCur ? 26 : 18}" fill="${isBrittleCur ? 'rgba(184,50,44,.28)' : 'rgba(247,218,142,.46)'}" filter="url(#djhMjXuanCoreBlur)" opacity="${isCur ? 0.86 : 0.56}" />
              </g>`;
          } else if (n.id === 11) {
            // 谒阙：顺香烟 S 曲线袅袅亮起暖金烟光（主体静止，仅外雾原地晕开）
            shapeGlow = `
              <g class="djh-mj-xuan-glow" opacity="${isCur ? 1 : 0.72}">
                <path class="${haloCls}" d="${MERIDIAN_SMOKE_PATH}" fill="none" stroke="${strokeGrad}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" filter="url(#djhMjXuanWideBlur)" opacity="${isCur ? 0.46 : 0.28}" />
                <path class="${coreCls}" d="${MERIDIAN_SMOKE_PATH}" fill="none" stroke="${strokeGrad}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" filter="url(#djhMjXuanCoreBlur)" opacity="${isCur ? 0.64 : 0.40}" />
              </g>`;
          } else if (n.id === 12) {
            // 天楼：飞檐已由顶部 dawnSvg 泛起破晓云光，节点本身不画任何圆圈
            shapeGlow = '';
          }
        }
        return `
        <g class="djh-mj-node" data-mj-node="${n.id}" tabindex="0" role="button" aria-label="${esc(n.label)}">
          <circle cx="${n.x}" cy="${n.y}" r="42" fill="transparent" stroke="none" />
          ${shapeGlow}
          <text class="${lblCls}" x="${tx}" y="${ty}" text-anchor="middle">${esc(n.short)}</text>
        </g>`;
      }
      const stageCls = isCur ? (stage === '圆满' ? 'is-st-full' : (stage === '稳固' ? 'is-st-mid' : 'is-st-init')) : '';
      const lblCls = [
        'djh-mj-lbl',
        isBrittleCur ? 'is-brittle' : (isCur ? `is-cur ${stageCls}` : (done ? '' : 'is-future')),
      ].filter(Boolean).join(' ');
      const ch1 = n.short.slice(0, 1);
      const ch2 = n.short.slice(1);
      return `
        <g class="djh-mj-node" data-mj-node="${n.id}" tabindex="0" role="button" aria-label="${esc(n.label)}">
          <circle cx="${tx}" cy="${ty}" r="30" fill="transparent" stroke="none" />
          <text class="${lblCls}" x="${tx}" y="${ty}" text-anchor="middle"><tspan class="djh-mj-ch1">${esc(ch1)}</tspan><tspan class="djh-mj-ch2" dx="0" dy="10">${esc(ch2)}</tspan></text>
        </g>`;
    }).join('');

    // 天楼破晓暖金光晕：仅当主角真正登临 12 境「天楼」时才点亮云隙天光
    const dawnSvg = (isXuan && rIdx >= 12) ? `
      <g class="djh-mj-dawn">
        <circle cx="836" cy="148" r="108" fill="url(#djhMjDawnGrad)" />
        <ellipse cx="836" cy="162" rx="140" ry="52" fill="url(#djhMjDawnGlow)" opacity=".65" />
      </g>` : '';

    // 凡躯画卷与玄门画卷统一极简：不画树干线、不画圆点，仅以纯行草书法字落墨点睛
    const rootHintSvg = '';

    const poemHtml = isXuan
      ? '洗骨伐髓，以武登天阶。<br>风烟万里，叩问九重楼。'
      : '真刀真枪搏命历练，破招悟理反哺周天。<br>风波百折意通经络，凝枝养实方能破境。';

    const switchBtnHtml = isXuan
      ? `<button type="button" class="djh-mj-sw" data-mj-switch="mortal">← 观凡躯脉树</button>`
      : `<button type="button" class="djh-mj-sw" data-mj-switch="xuanmen">瞻玄门登楼 →</button>`;

    const popHtml = pickNode ? `
      <div class="djh-mj-pop" role="dialog" aria-label="${esc(pickNode.label)}">
        <div class="djh-mj-pop-h">
          <span class="djh-mj-pop-t">${esc(pickNode.label)}${pickNode.gate ? ` <span style="font-size:10.5px;font-weight:400;color:#9b2f2a;">〔大关〕</span>` : ''}</span>
          <button type="button" class="djh-mj-pop-x" data-mj-close-pop="1" title="收起">✕</button>
        </div>
        <div class="djh-mj-pop-meta">${esc(pickNode.veins)} ｜ 境象：${esc(pickNode.motif)}${pickNode.gateName ? ` ｜ ${esc(pickNode.gateName)}` : ''}</div>
        <div>${esc(pickNode.desc)}</div>
      </div>` : '';

    return `
      <div class="djh-mj-wrap">
        <div class="djh-mj-head">
          <div class="djh-mj-h-line1">当前境界：${esc(realmText)}</div>
          <div class="djh-mj-h-line2 ${!merClean ? 'is-warn' : ''}">脉象：${esc(mStatus)} · ${esc(veinWord)}${damagedArr.length ? `（${esc(damagedArr[0])}）` : ''}</div>
          <div class="djh-mj-h-line3">长势：${esc(stageHint)}</div>
          ${switchBtnHtml}
        </div>
        <div class="djh-mj-stage">
          ${hasLight ? `<img class="djh-mj-bg is-light" src="${lightSrc}" alt="" aria-hidden="true">` : ''}
          ${hasDark ? `<img class="djh-mj-bg is-dark" src="${darkSrc}" alt="" aria-hidden="true">` : ''}
          ${sleeveLayerSvg}
          <svg class="djh-mj-svg" viewBox="0 0 1000 562.5" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${isXuan ? '玄门登楼图' : '凡躯脉树图'}">
            <defs>
              <linearGradient id="djhMjQiGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#bea87d" />
                <stop offset="46%" stop-color="#8ea99f" />
                <stop offset="78%" stop-color="#6c908e" />
                <stop offset="100%" stop-color="#5a7f80" />
              </linearGradient>
              <linearGradient id="djhMjQiSoft" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#c4ae84" stop-opacity=".52" />
                <stop offset="52%" stop-color="#83a39d" stop-opacity=".48" />
                <stop offset="100%" stop-color="#62898a" stop-opacity=".44" />
              </linearGradient>
              <filter id="djhMjMistBlur" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="4.5" />
              </filter>
              <filter id="djhMjSilkBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1.4" />
              </filter>
              <filter id="djhMjXuanWideBlur" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="562.5">
                <feGaussianBlur stdDeviation="14" />
              </filter>
              <filter id="djhMjXuanCoreBlur" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="562.5">
                <feGaussianBlur stdDeviation="5.5" />
              </filter>
              <linearGradient id="djhMjXuanStroke" x1="50%" y1="100%" x2="50%" y2="0%">
                <stop offset="0%" stop-color="#cfc3a6" stop-opacity="0" />
                <stop offset="18%" stop-color="#d8ccb0" stop-opacity=".22" />
                <stop offset="46%" stop-color="#e5dac2" stop-opacity=".64" />
                <stop offset="72%" stop-color="#d4c6a8" stop-opacity=".48" />
                <stop offset="100%" stop-color="#c2b394" stop-opacity="0" />
              </linearGradient>
              <linearGradient id="djhMjBrittleStroke" x1="50%" y1="100%" x2="50%" y2="0%">
                <stop offset="0%" stop-color="#c46b64" stop-opacity="0" />
                <stop offset="20%" stop-color="#d9817a" stop-opacity=".24" />
                <stop offset="50%" stop-color="#c95b52" stop-opacity=".64" />
                <stop offset="78%" stop-color="#b44941" stop-opacity=".44" />
                <stop offset="100%" stop-color="#9e3932" stop-opacity="0" />
              </linearGradient>
              <radialGradient id="djhMjDawnGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ffe7ad" stop-opacity=".72" />
                <stop offset="45%" stop-color="#e5b863" stop-opacity=".28" />
                <stop offset="100%" stop-color="#e5b863" stop-opacity="0" />
              </radialGradient>
              <radialGradient id="djhMjDawnGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#fff4d6" stop-opacity=".55" />
                <stop offset="100%" stop-color="#d6a44e" stop-opacity="0" />
              </radialGradient>
              <radialGradient id="djhMjXuanAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#fff1c7" stop-opacity=".72" />
                <stop offset="42%" stop-color="#e5be6a" stop-opacity=".38" />
                <stop offset="100%" stop-color="#b88936" stop-opacity="0" />
              </radialGradient>
              <radialGradient id="djhMjBrittleAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#e87b72" stop-opacity=".52" />
                <stop offset="50%" stop-color="#b8322c" stop-opacity=".22" />
                <stop offset="100%" stop-color="#b8322c" stop-opacity="0" />
              </radialGradient>
            </defs>
            ${dawnSvg}
            ${rootHintSvg}
            ${nodeSvg}
          </svg>
        </div>
        ${popHtml}
        <div class="djh-mj-poem">${poemHtml}</div>
        <div class="djh-mj-card">
          <div class="djh-mj-card-body">
            <div class="djh-mj-card-title">
              <span>${esc(cardTitle)}</span>
              ${needTrainJump
                ? `<button type="button" class="djh-mj-jump-btn" data-mj-goto-train="1">前往研武 →</button>`
                : `<span class="djh-mj-card-sub">${canArmBreakthrough ? (armedBreakthrough ? '叩关已立' : '可立叩关') : '脉鉴实况'}</span>`}
            </div>
            <div class="djh-mj-checks">
              ${checks.map(c => `<div class="djh-mj-chk ${c.ok ? 'ok' : (!merClean && /经脉|未压实/.test(c.text) ? 'miss is-danger' : 'miss')}"><span>${c.ok ? '〔既备〕' : '〔未竟〕'}</span><span>${esc(c.text)}</span></div>`).join('')}
            </div>
            ${wayHint ? `<div class="djh-mj-wayhint">${esc(wayHint)}</div>` : ''}
          </div>
          ${canArmBreakthrough
            ? `<button type="button" class="djh-mj-seal ${sealTone}" data-mj-breakthrough="1" title="${armedBreakthrough ? '点击暂缓叩关' : '点击立意叩关：下轮行文将为你演出完整破境大戏'}">${seal.map(ch => `<span>${esc(ch)}</span>`).join('')}</button>`
            : `<div class="djh-mj-seal ${sealTone}" aria-hidden="true">${seal.map(ch => `<span>${esc(ch)}</span>`).join('')}</div>`}
        </div>
      </div>
    `;
  }

  function renderBag(sd) {
    const p = sd.主角 || {};
    const bag = sd.行囊 && typeof sd.行囊 === 'object' ? Object.entries(sd.行囊).filter(([k]) => k !== '$meta') : [];
    const wpn = p.手持兵刃 ? (typeof p.手持兵刃 === 'string' ? { 名称: p.手持兵刃, 品阶: '寻常', 类别: '兵刃' } : p.手持兵刃) : null;
    const arm = p.护具衣物 ? (typeof p.护具衣物 === 'string' ? { 名称: p.护具衣物, 品阶: '寻常' } : p.护具衣物) : null;
    const mt = p.坐骑与伴兽 && typeof p.坐骑与伴兽 === 'object' && p.坐骑与伴兽.名称 ? p.坐骑与伴兽 : null;
    const inCombat = !!(sd.交锋 && sd.交锋.是否交锋);
    const bagActionLabel = (k, cat) => {
      if (cat === '兵器') return '执用';
      if (cat === '护具') return '穿戴';
      if (cat === '丹药') return '服用';
      if (cat === '秘籍') return '研习';
      if (/玄鱼干|朱果/.test(k)) return '喂食';
      if (/鞍甲|马铠/.test(k)) return '配装';
      return '';
    };
    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">行囊与兵装</h2>
        <span class="djh-page-sub">盘缠：${formatSilver(p.银两)} ｜ 囊中物件：${bag.length} 种</span>
      </div>
      <div class="djh-stat-strip">
        <div class="djh-stat-cell"><div class="djh-stat-k">随身银两</div><div class="djh-stat-v">${formatSilver(p.银两)}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">手持兵刃</div><div class="djh-stat-v cel">${wpn ? esc(wpn.名称) : '赤手空拳'}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">护具衣物</div><div class="djh-stat-v">${arm ? esc(arm.名称) : '寻常衣衫'}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">坐骑伴兽</div><div class="djh-stat-v ${mt ? 'cel' : ''}">${mt ? esc(mt.名称) : '尚未购置'}</div></div>
      </div>
      ${ui.bagMsg ? `<div class="djh-note-bar" style="margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;"><span><strong>行囊回执</strong>${esc(ui.bagMsg)}</span><button type="button" class="djh-btn" style="padding:2px 8px;font-size:11px;flex-shrink:0;" data-clear-bag-msg="1">知晓</button></div>` : ''}
      <div class="djh-sec-h">贴身装备与坐骑详录</div>
      <div class="djh-row"><span><strong>兵刃：</strong>${wpn ? `${esc(wpn.名称)}（${esc(wpn.品阶 || '寻常')} · ${esc(wpn.类别 || '兵刃')}）` : '赤手空拳'}</span><span style="font-size:12px;color:var(--f-mute);">${wpn && wpn.耐久 != null ? '耐久 ' + wpn.耐久 + '/100' : ''}</span></div>
      <div class="djh-row"><span><strong>护具：</strong>${arm ? `${esc(arm.名称)}（${esc(arm.品阶 || '寻常')}）` : '寻常布衣'}</span><span style="font-size:12px;color:var(--f-mute);">${arm && arm.特征 ? esc(String(arm.特征).slice(0, 24)) : ''}</span></div>
      <div class="djh-row">
        <span><strong>坐骑与伴兽：</strong>${mt ? `${esc(mt.名称)}（${esc(mt.品阶 || '良驹')} · 脚力-${mt.脚力减免 || 0}% · 亲近 ${mt.亲近 ?? 50} · 体况${esc(mt.体况 || '寻常')}${mt.鞍甲 ? ' · ' + esc(mt.鞍甲) : ''}）` : '<span style="color:var(--f-mute);">尚未购置良驹或结缘异兽，可往流年匣「坊市」选马</span>'}</span>
        <button type="button" class="djh-btn" id="djhBagOpenBeasts">${mt ? '前往驭兽养护' : '打开驭兽匣'}</button>
      </div>
      <div class="djh-sec-h">随身行囊（${bag.length} 种）</div>
      ${bag.length ? bag.map(([k, v]) => {
        const qty = v && typeof v === 'object' ? (v.数量 ?? 1) : v;
        const cat = v && typeof v === 'object' && v.类别 ? v.类别 : '杂物';
        const grade = v && typeof v === 'object' && v.品阶 ? v.品阶 : '寻常';
        const desc = v && typeof v === 'object' ? (v.效用 || v.描述 || '') : '';
        const actLbl = bagActionLabel(k, cat);
        return `<div class="djh-row" style="align-items:flex-start;gap:10px;">
          <div style="flex:1;min-width:0;"><strong>${esc(k)}</strong> <span class="djh-chop mute" style="margin-left:6px;">${esc(cat)} · ${esc(grade)}</span>${desc ? `<div style="font-size:12px;color:var(--f-soft);margin-top:3px;">${esc(desc)}</div>` : ''}</div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
            <span style="font-weight:600;color:var(--f-cel);white-space:nowrap;">× ${esc(qty)}</span>
            ${actLbl ? `<button type="button" class="djh-btn" ${inCombat ? 'disabled' : ''} data-bag-use="${esc(k)}">${actLbl}</button>` : ''}
            <button type="button" class="djh-btn" style="color:var(--f-mute);border-color:var(--f-line);" data-bag-discard="${esc(k)}">弃置</button>
          </div>
        </div>`;
      }).join('') : '<div style="font-size:13px;color:var(--f-mute);padding:16px 0;text-align:center;">行囊暂空。</div>'}
    `;
  }

  // 日程的「州」与「地点」常有重复或夹带日期（如 襄州 / 十二州（三月初一）），整理成「去处 · 时日」两段
  function splitSchedPlace(s) {
    const prov = String(s.州 || '').trim();
    let place = String(s.地点 || '').trim();
    let when = '';
    const m = place.match(/^(.*?)[（(]([^（）()]+)[）)]\s*$/);
    if (m) { place = m[1].trim(); when = m[2].trim(); }
    if (!place || place === prov || place === '十二州') place = '';
    else if (prov && place.startsWith(prov)) place = place.slice(prov.length).replace(/^[·・\s]+/, '');
    const where = [prov, place].filter(Boolean).join(' · ') || '地点未明';
    return { where, when };
  }

  function renderStoryAndCal(sd) {
    const jh = sd.江湖 || {};
    const pl = jh.剧情线 || {};
    const recs = pl.结局记录 && typeof pl.结局记录 === 'object' ? Object.entries(pl.结局记录).filter(([k]) => k !== '$meta') : [];
    const ws = hostWin.DJQLN_WORLD_SITUATION || window.DJQLN_WORLD_SITUATION;
    const digest = ws && typeof ws.getPublicDigest === 'function' ? ws.getPublicDigest(sd) : null;
    const activeScheds = Array.isArray(jh.日程) ? jh.日程.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
    const autoPlotPaused = Boolean(pl.暂停自动接入);

    return `
      <div class="djh-trend-hero">
        ${TREND_IMG && TREND_IMG.startsWith('data:image/') ? `<img src="${TREND_IMG}" alt="大景天下大势">` : ''}
        <div class="djh-trend-copy">
          <h2>剧情卷宗与大景岁时</h2>
          <span>十二州风潮动静 · 四季岁时历法与江湖日程</span>
        </div>
        <div class="djh-trend-badge">天下大势 · ${esc((digest && digest.trend) || jh.天下大势 || '承平暗涌')}</div>
      </div>
      <div class="djh-stat-strip">
        <div class="djh-stat-cell"><div class="djh-stat-k">当前剧情线</div><div class="djh-stat-v ${pl.当前 ? 'red' : 'cel'}">${esc(pl.当前 || (autoPlotPaused ? '纯自由游历' : '空闲 · 自由游历'))}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">已结卷宗</div><div class="djh-stat-v">${recs.length} 卷</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">北疆边情</div><div class="djh-stat-v cel">${esc((digest && digest.northLabel) || '边风平稳')}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">汴京朝野</div><div class="djh-stat-v">${esc((digest && digest.courtLabel) || '暗流平衡')}</div></div>
      </div>
      <div class="djh-row" style="margin-bottom:8px;padding:10px 12px;border:1px solid var(--f-line);border-radius:3px;background:var(--f-paper2);">
        <span class="djh-sched-main">
          <span style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong>自动接取剧情线</strong>
            <span class="djh-chop ${autoPlotPaused ? 'mute' : 'cel'}">${autoPlotPaused ? '已暂停（防重摇已锁）' : '已开启（14日冷却+境界门禁）'}</span>
          </span>
          <span class="djh-sched-sub">${autoPlotPaused && pl.当前
            ? `已禁止后续自动拉入新线（跨重摇持久化）；当前《${esc(pl.当前)}》仍在进行中，如需立刻退出请点右侧「暂搁当前线」。`
            : (autoPlotPaused
              ? '已暂停自动起线并同步写入防重摇锁：自由游历不再自动抽签起线或推送剧情暗钩，重摇上一楼亦不会失效；随时可恢复。'
              : '开启中：结线后冷却 14 日并按所在州、前情与境界之槛自动抽签起线；若眼下不想打断日常，可随时暂搁或关闭。')}</span>
        </span>
        <span style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
          ${pl.当前 ? `<button type="button" class="djh-btn ${ui.shelvePending ? 'red' : ''}" id="djhShelvePlot">${ui.shelvePending ? '再点确认暂搁' : '暂搁当前线'}</button>` : ''}
          <button type="button" class="djh-btn ${autoPlotPaused ? 'on' : ''}" id="djhToggleAutoPlot">${autoPlotPaused ? '恢复自动接取' : '关闭自动接取'}</button>
        </span>
      </div>
      ${digest && digest.bulletin ? `<div class="djh-note-bar"><strong>近期边报</strong>${esc(digest.bulletin)}</div>` : ''}
      ${recs.length ? `<div class="djh-sec-h">已结剧情线记录</div>${recs.map(([k, v]) => `<div class="djh-row"><strong>${esc(k)}</strong><span class="djh-chop cel">${esc(v)}</span></div>`).join('')}` : ''}
      <div style="margin-top:16px;">${renderCal(sd)}</div>
    `;
  }

  const SECT_FACILITIES = [
    { name: '演武坪', cost: 20000, desc: '青石演武场与兵器架，提升门下弟子操练与比武成色（耗 20 两宗门资金）' },
    { name: '丹药房', cost: 25000, desc: '炼制常备金疮药与解瘴散，疗伤护脉有保障（耗 25 两宗门资金）' },
    { name: '藏经阁', cost: 40000, desc: '收录本派镇山武学与各州秘谱，筑牢宗门百年底蕴（耗 40 两宗门资金）' },
    { name: '迎客堂', cost: 18000, desc: '接待各州来客与侠士递帖，加快堂口声望与商路拓展（耗 18 两宗门资金）' },
    { name: '听风暗哨', cost: 30000, desc: '于本州茶楼码头布设耳目，先知江湖暗流与悬赏风声（耗 30 两宗门资金）' }
  ];
  const SECT_SCALE_UP = {
    '草创': { next: '立堂', cost: 50000, desc: '扩置堂口院落并正式挂牌立堂（耗 50 两宗门资金）' },
    '立堂': { next: '大派', cost: 150000, desc: '筑起山门牌坊、分设内外堂口（耗 150 两宗门资金）' },
    '大派': { next: '名宗', cost: 400000, desc: '威震数州、设跨州分舵跻身天下名宗（耗 400 两宗门资金）' },
    '名宗': null
  };

