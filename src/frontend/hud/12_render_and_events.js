  function syncDockBar(sd) {
    const p = sd.主角 || {};
    const b = p.境界 || {};
    const loc = sd.所在 || {};
    const pl = (sd.江湖 && sd.江湖.剧情线) || {};
    const hp = Math.max(0, Math.min(100, (p.气血 && p.气血.当前 != null) ? Number(p.气血.当前) : 100));
    const qi = Math.max(0, Math.min(100, (p.真气 && p.真气.当前 != null) ? Number(p.真气.当前) : 100));
    const nmText = p.姓名 && p.姓名 !== '未定' ? String(p.姓名) : '无名游侠';
    const nm = $id('djhDockName'); if (nm) nm.textContent = nmText;
    const sealEl = $id('djhDockSeal');
    if (sealEl) {
      const ch = Array.from(nmText.replace(/[\s·•\-—()（）]/g, '')).slice(0, 3);
      sealEl.innerHTML = ch.length >= 3
        ? `<b>${esc(ch[0])}</b><b>${esc(ch[1])}</b><b>${esc(ch[2])}</b><b>印</b>`
        : (ch.length === 2 ? `<b>${esc(ch[0])}</b><b>${esc(ch[1])}</b><b>岁</b><b>印</b>` : '<b>岁</b><b>录</b><b>刀</b><b>剑</b>');
    }
    const rl = $id('djhDockRealm'); if (rl) rl.textContent = getRealmName(b);
    const hf = $id('djhDockHpFill'); if (hf) hf.style.width = `${hp}%`;
    const hn = $id('djhDockHpNum'); if (hn) hn.textContent = String(hp);
    const qf = $id('djhDockQiFill'); if (qf) qf.style.width = `${qi}%`;
    const qn = $id('djhDockQiNum'); if (qn) qn.textContent = String(qi);
    const pt = $id('djhDockPlot');
    if (pt) {
      const curPlot = String(pl.当前 || '').trim();
      pt.textContent = curPlot || '自由游历';
      pt.classList.toggle('active', Boolean(curPlot));
    }
    const lc = $id('djhDockLoc');
    if (lc) lc.textContent = `${loc.州 || '襄州'} · ${formatSilver(p.银两)}`;
    const wrap = $id('djhDockWrap');
    if (wrap) wrap.classList.toggle('collapsed', Boolean(ui.dockCollapsed));
  }

  // 刷新入口：render() 供界面操作直接重绘；renderCore 供事件自动刷新（带序号、去重与输入保护）
  let renderSeq = 0;
  let lastRenderSig = '';
  function render() { return renderCore(null, false); }
  async function renderCore(override, auto) {
    if (destroyed) return;
    const seq = ++renderSeq;
    const sd = override || await readStatData();
    // 更晚发起的刷新已接手，丢弃这次过期结果，避免旧数据盖掉新数据
    if (destroyed || seq !== renderSeq) return;
    let skipBodies = false;
    if (auto) {
      let sig = '';
      try { sig = JSON.stringify(sd); } catch (_) {}
      if (sig && sig === lastRenderSig) return;
      lastRenderSig = sig;
      // 正在输入检索框等控件时只更新状态条与团扇，不重绘主体，避免打断输入
      const ae = hudShadow.activeElement;
      if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) { skipBodies = true; lastRenderSig = ''; }
    } else {
      try { lastRenderSig = JSON.stringify(sd); } catch (_) { lastRenderSig = ''; }
    }
    ui.stat = sd;
    const t = sd.时序 || {};
    const p = sd.主角 || {};
    const b = p.境界 || {};
    const orbSub = $id('djhOrbSub');
    if (orbSub) orbSub.textContent = `${getRealmName(b)} · ${formatSilver(p.银两)}`;
    const spDate = $id('djhSpineDate');
    if (spDate) spDate.textContent = `元狩${t.年 || 2}年${MONTH_CN[Number(t.月) || 3] || (t.月 + '月')}${t.日 || 1}日 · ${formatShichenLabelWithKe(t)}${t.节气 ? ' · ' + t.节气 : ''}`;
    decorateSceneHeaders();
    const fTitle = $id('djhForgeTitle');
    if (fTitle) {
      const fMap = { train: '流年匣 · 武学研习', craft: '流年匣 · 自创武学', spar: '流年匣 · 演武沙盘', sect: '流年匣 · 开宗立派', beasts: '流年匣 · 良驹与山海异兽', map: '流年匣 · 十二州舆图', play: '流年匣 · 瓦市坊市' };
      fTitle.textContent = fMap[ui.tab] || '流年匣 · 武学研习';
    }

    syncDockBar(sd);
    syncFanDock(sd);
    enhanceStoryScrollPortraits(false);
    if (skipBodies) return;

    // 1. 懒渲染悬浮流年匣互动工坊：仅在面板打开时重绘，合匣态跳过 DOM 构建与事件重绑以节省每轮开销
    const forgeOpen = Boolean($id('djhBackdrop') && $id('djhBackdrop').classList.contains('open'));
    const drawerOpen = Boolean($id('djhDrawerBack') && $id('djhDrawerBack').classList.contains('open'));
    const folioEl = $id('djhFolio');
    if (folioEl) folioEl.setAttribute('data-active-tab', ui.tab || 'train');
    const body = $id('djhBody');
    if (body && forgeOpen) {
      try {
        if (ui.tab === 'train') body.innerHTML = renderTrain(sd);
        else if (ui.tab === 'craft') body.innerHTML = renderCraft(sd);
        else if (ui.tab === 'spar') body.innerHTML = renderSpar(sd);
        else if (ui.tab === 'sect') body.innerHTML = renderSectWorkshop(sd);
        else if (ui.tab === 'beasts') body.innerHTML = renderBeasts(sd);
        else if (ui.tab === 'map') body.innerHTML = renderMap(sd);
        else if (ui.tab === 'play') body.innerHTML = renderPlay(sd);
        else body.innerHTML = renderTrain(sd);
      } catch (err) {
        try { console.error('[DJQLN HUD] 流年匣渲染异常:', ui.tab, err); } catch (_) {}
        body.innerHTML = `<div class="djh-empty" style="padding:24px;text-align:center;color:var(--f-red);">当前页签（${esc(ui.tab || 'train')}）渲染异常：${esc(err && err.message ? err.message : String(err))}，可切换其他页签或更新版本。</div>`;
      }
    }

    // 2. 懒渲染岁录全画幅档案：仅在抽屉打开时重绘
    const drBody = $id('djhDrawerBody');
    if (drBody && drawerOpen) {
      drBody.classList.toggle('is-npc-stage', ui.drawerTab === 'npcs');
      drBody.classList.toggle('is-meridian-stage', ui.drawerTab === 'meridian');
      try {
        if (ui.drawerTab === 'self') drBody.innerHTML = renderSelf(sd);
        else if (ui.drawerTab === 'meridian') drBody.innerHTML = renderMeridian(sd);
        else if (ui.drawerTab === 'npcs') drBody.innerHTML = renderNpcs(sd);
        else if (ui.drawerTab === 'story') drBody.innerHTML = renderStoryAndCal(sd);
        else if (ui.drawerTab === 'bag') drBody.innerHTML = renderBag(sd);
        else drBody.innerHTML = renderSelf(sd);
      } catch (err) {
        try { console.error('[DJQLN HUD] 岁录渲染异常:', ui.drawerTab, err); } catch (_) {}
        drBody.innerHTML = `<div class="djh-empty" style="padding:24px;text-align:center;color:var(--f-red);">岁录当前页签（${esc(ui.drawerTab || 'self')}）渲染异常：${esc(err && err.message ? err.message : String(err))}。</div>`;
      }
    }

    if (forgeOpen || drawerOpen) bindEvents();
  }

  function getForgottenStoreKey(heroName) {
    return 'djqln_forgotten_arts_v1_' + String(heroName || 'hero').trim();
  }
  function loadForgottenArts(heroName) {
    try {
      const raw = JSON.parse(localStorage.getItem(getForgottenStoreKey(heroName)) || '[]');
      return Array.isArray(raw) ? raw.filter(Boolean).slice(-12) : [];
    } catch (_) { return []; }
  }
  function pushForgottenArt(heroName, artName) {
    try {
      const cur = loadForgottenArts(heroName).filter(x => x !== artName);
      cur.push(artName);
      localStorage.setItem(getForgottenStoreKey(heroName), JSON.stringify(cur.slice(-12)));
    } catch (_) {}
  }

  function bindEvents() {
    // 剧情岁时：自动接取剧情线开关（双写有效楼层 stat_data + chat 独立防重摇键 djqln_pause_auto_plot）
    const autoPlotBtn = $id('djhToggleAutoPlot');
    if (autoPlotBtn) {
      autoPlotBtn.addEventListener('click', async () => {
        let nextPaused = false;
        await mutateStat(sd => {
          sd.江湖 = sd.江湖 || {};
          sd.江湖.剧情线 = sd.江湖.剧情线 || { 当前: '', 暂停自动接入: false, 空闲计数: 0, 上次结线日: -999, 已计冷却线: [], 已触发: [], 已完成: [], 结局记录: {}, 节点状态: {} };
          nextPaused = !Boolean(sd.江湖.剧情线.暂停自动接入);
          sd.江湖.剧情线.暂停自动接入 = nextPaused;
        });
        await writeChatPauseFlag(nextPaused);
        recordHudAction(nextPaused
          ? '玩家在岁录「剧情岁时」关闭了自动接取剧情线（/江湖/剧情线/暂停自动接入 = true，并同步写入防重摇锁）：后续自由游历停止自动抽签起线或强拉进入新剧情线，保留当前已接取与已完成记录。'
          : '玩家在岁录「剧情岁时」恢复了自动接取剧情线（/江湖/剧情线/暂停自动接入 = false）：满 14 日结线冷却且满足境界与前置门槛后可按州属自动抽签起线。');
        render();
      });
    }

    const shelveBtn = $id('djhShelvePlot');
    if (shelveBtn) {
      shelveBtn.addEventListener('click', async () => {
        if (!ui.shelvePending) {
          ui.shelvePending = true;
          render();
          setTimeout(() => { if (ui.shelvePending) { ui.shelvePending = false; render(); } }, 3500);
          return;
        }
        ui.shelvePending = false;
        let oldPlot = '';
        await mutateStat(sd => {
          if (sd.江湖 && sd.江湖.剧情线 && sd.江湖.剧情线.当前) {
            oldPlot = String(sd.江湖.剧情线.当前);
            sd.江湖.剧情线.当前 = '';
            sd.江湖.剧情线.空闲计数 = 0;
          }
        });
        if (oldPlot) {
          recordHudAction(`玩家在岁录「剧情岁时」主动暂搁了当前剧情线「${oldPlot}」（/江湖/剧情线/当前 已归空并重置冷却计数），本轮回归自由游历。`);
        }
        render();
      });
    }

    // 主角岁录：身世来历长文折叠/展开 + 观脉境跳转 + 老档一次性先天命格补录
    root.querySelectorAll('[data-goto-drtab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.gotoDrtab;
        if (!target) return;
        ui.drawerTab = target;
        if (target === 'meridian') { ui.meridianView = null; ui.meridianPick = null; }
        root.querySelectorAll('.djh-dr-tab').forEach(b => b.classList.toggle('active', b.dataset.drtab === target));
        render();
      });
    });
    root.querySelectorAll('[data-mj-switch]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.meridianView = btn.dataset.mjSwitch || null;
        ui.meridianPick = null;
        render();
      });
    });
    root.querySelectorAll('[data-mj-node]').forEach(el => {
      const pick = () => {
        const id = Number(el.dataset.mjNode);
        ui.meridianPick = (Number(ui.meridianPick) === id) ? null : id;
        render();
      };
      el.addEventListener('click', pick);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
      });
    });
    root.querySelectorAll('[data-mj-close-pop]').forEach(btn => {
      btn.addEventListener('click', () => { ui.meridianPick = null; render(); });
    });
    root.querySelectorAll('[data-mj-goto-train]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof openForge === 'function') openForge('train');
      });
    });
    root.querySelectorAll('[data-mj-breakthrough]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
        let errMsg = '';
        await mutateStat((sd) => {
          sd.主角 = sd.主角 || {};
          sd.主角.破境 = sd.主角.破境 || { 下一目标: '', 目标条件: [] };
          const nextArmed = !Boolean(sd.主角.破境.立意叩关);
          if (cult && typeof cult.armMajorBreakthrough === 'function') {
            const res = cult.armMajorBreakthrough(sd, nextArmed);
            if (!res || !res.ok) {
              errMsg = (res && res.reason) || '眼下尚不可立意叩关';
              return;
            }
          } else {
            sd.主角.破境.立意叩关 = nextArmed;
          }
        });
        if (errMsg && typeof setTrainReceipt === 'function') setTrainReceipt('【叩关未成】' + errMsg, { sendable: false });
        render();
      });
    });
    root.querySelectorAll('[data-toggle-bio]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.bioExpanded = !ui.bioExpanded;
        render();
      });
    });
    const openTrBtn = $id('djhOpenTraitBackfill');
    if (openTrBtn) {
      openTrBtn.addEventListener('click', openTraitBackfillModal);
    }
    root.querySelectorAll('[data-combat-tactic]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const val = btn.dataset.combatTactic;
        if (!val) return;
        await mutateStat((sd) => {
          sd.交锋 = sd.交锋 || { 是否交锋: true, 回合: 1, 态势: '正常对招', 参战方: [] };
          sd.交锋.战术 = val;
        });
        render();
      });
    });
    root.querySelectorAll('[data-combat-mode]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const val = btn.dataset.combatMode;
        if (!val) return;
        await mutateStat((sd) => {
          sd.交锋 = sd.交锋 || { 是否交锋: true, 回合: 1, 态势: '正常对招', 参战方: [] };
          sd.交锋.伤害口径 = val;
        });
        render();
      });
    });

    const clearTrainReceipt = () => {
      if (ui.trainReceiptTimer) { clearTimeout(ui.trainReceiptTimer); ui.trainReceiptTimer = null; }
      ui.trainReceipt = '';
      ui.trainReceiptSendable = false;
    };
    const setTrainReceipt = (msg, { sendable = false, ttlMs = 3600 } = {}) => {
      clearTrainReceipt();
      ui.trainReceipt = msg || '';
      ui.trainReceiptSendable = Boolean(sendable && msg);
      if (msg && !sendable && ttlMs > 0) {
        ui.trainReceiptTimer = setTimeout(() => {
          if (ui.trainReceipt === msg && !ui.trainReceiptSendable) {
            clearTrainReceipt();
            render();
          }
        }, ttlMs);
      }
    };

    // 研武星轨切换当前参悟武学
    root.querySelectorAll('[data-select-art]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.selArtKey = btn.dataset.selectArt;
        ui.forgetPendingKey = '';
        if (!ui.trainReceiptSendable) clearTrainReceipt();
        render();
      });
    });

    // 研武散去/遗忘旧艺（二次确认防误删 + 自动切换主修招式 + 发后台回执同步给 AI）
    root.querySelectorAll('[data-forget-name]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const cat = btn.dataset.forgetCat;
        const name = btn.dataset.forgetName;
        const key = `${cat}::${name}`;
        if (ui.forgetPendingKey !== key) {
          ui.forgetPendingKey = key;
          render();
          setTimeout(() => { if (ui.forgetPendingKey === key) { ui.forgetPendingKey = ''; render(); } }, 3500);
          return;
        }
        ui.forgetPendingKey = '';
        let heroName = '';
        await mutateStat(sd => {
          heroName = (sd.主角 && sd.主角.姓名) || '';
          if (sd.主角 && sd.主角.武学 && sd.主角.武学[cat] && typeof sd.主角.武学[cat] === 'object') {
            delete sd.主角.武学[cat][name];
          }
          if (sd.主角 && sd.主角.境界 && sd.主角.境界.主修招式 === name) {
            const rem = flattenArts(sd.主角.武学);
            sd.主角.境界.主修招式 = rem.length ? rem[0].name : '';
          }
        });
        pushForgottenArt(heroName, name);
        ui.selArtKey = '';
        setTrainReceipt(`已散去「${name}」，自武学栏移除并同步告知后续剧情。`, { sendable: false, ttlMs: 3200 });
        recordHudAction(`玩家在流年匣中主动散去并封存了旧艺「${name}」（已从主角武学栏移除），后续剧情中主角不再施展此招。`);
        render();
      });
    });

    // 研武落印破招（凭 3/8/15/30 份悟机结算）
    root.querySelectorAll('[data-bk-name]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const cat = btn.dataset.bkCat;
        const name = btn.dataset.bkName;
        let receipt = '';
        let okBreak = false;
        const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
        await mutateStat(sd => {
          if (cult && typeof cult.attemptBreakthrough === 'function') {
            const res = cult.attemptBreakthrough(sd, cat, name);
            if (res && res.ok) {
              okBreak = true;
              receipt = `【研武落印破招】${res.record}，已入账并写入待报突破。`;
            } else if (res && res.reason) {
              receipt = `【破招未成】${res.reason}`;
            }
            return;
          }
          const all = flattenArts(sd.主角 && sd.主角.武学);
          const item = all.find(x => x.cat === cat && x.name === name);
          if (!item) return;
          const req = PROF_NEXT_REQ[item.prof];
          if (!req) return;
          const realCost = getBreakthroughCostLocal(item.prof, item.lineage, item.cat);
          sd.主角.悟机 = sd.主角.悟机 || { 当前: 0, 保底计数: 0 };
          const curWuji = Math.max(0, Number(sd.主角.悟机.当前) || 0);
          if (curWuji < realCost) return;
          sd.主角.悟机.当前 = curWuji - realCost;
          const oldP = item.prof;
          item.raw.领悟度 = req.next;
          sd.主角.待报突破 = Array.isArray(sd.主角.待报突破) ? sd.主角.待报突破.filter(x => x !== '$__META_EXTENSIBLE__$') : [];
          const rec = `〈${name}〉${oldP} → ${req.next}（消耗 ${realCost} 份悟机）`;
          sd.主角.待报突破.push(rec);
          okBreak = true;
          receipt = `【研武落印破招】${rec}，已入账并写入待报突破。`;
        });
        if (receipt) setTrainReceipt(receipt, { sendable: okBreak });
        render();
      });
    });

    const sendTrain = $id('djhSendTrain');
    if (sendTrain) {
      sendTrain.addEventListener('click', () => {
        const msg = ui.trainReceipt;
        clearTrainReceipt();
        sendToChat(msg + ' 请于本轮正文中自然演出此次破招或创招顿悟并输出 <proficiency_panel> 破招笺。', false);
        $id('djhBackdrop').classList.remove('open');
        render();
      });
    }
    const dismissTrain = $id('djhDismissTrain');
    if (dismissTrain) {
      dismissTrain.addEventListener('click', () => {
        clearTrainReceipt();
        render();
      });
    }

    // 自创武学 / 运劲法门 / 《玄经》三途分仪交互
    root.querySelectorAll('[data-craft-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.craftMode = btn.dataset.craftMode || 'art';
        render();
      });
    });
    root.querySelectorAll('[data-craft-lineage]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.cLineage = btn.dataset.craftLineage;
        render();
      });
    });
    root.querySelectorAll('[data-craft-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.cCat = btn.dataset.craftCat;
        ui.cStyle = ui.cCat === '身法' ? '脱身' : (ui.cCat === '秘艺' ? '暗器' : '剑');
        render();
      });
    });
    root.querySelectorAll('[data-craft-style]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.cStyle = btn.dataset.craftStyle;
        render();
      });
    });
    const tgCr = $id('djhToggleCreate');
    if (tgCr) tgCr.addEventListener('click', () => { ui.tab = 'craft'; root.querySelectorAll('.djh-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === 'craft')); render(); });
    const cNameEl = $id('djhCreateName');
    if (cNameEl) cNameEl.addEventListener('input', () => {
      ui.cName = cNameEl.value;
      const pv = $id('djhArtPreviewName');
      if (pv) pv.textContent = ui.cName.trim() || '未题招名';
      const btn = $id('djhDoCreate');
      const tier = CREATE_TIERS[ui.cLineage] || CREATE_TIERS['脉传'];
      const aGate = checkCustomArtGateLocal(ui.stat || {}, ui.cLineage);
      if (btn) {
        const ok = aGate.ok && ui.cName.trim().length >= 2;
        btn.disabled = !ok;
        const stEl = btn.querySelector('strong');
        if (stEl) stEl.textContent = !aGate.realmOk ? '修为未达门槛' : (!aGate.profOk ? '武学底子未足' : (!aGate.wujiOk ? `悟机尚缺（需 ${tier.cost}）` : (ui.cName.trim().length < 2 ? '请先拟定招式雅名' : '落印创招 · 写入岁录')));
      }
    });
    const cLinEl = $id('djhCreateLineage');
    if (cLinEl) cLinEl.addEventListener('change', () => { ui.cLineage = cLinEl.value; render(); });
    const cCatEl = $id('djhCreateCat');
    if (cCatEl) cCatEl.addEventListener('change', () => { ui.cCat = cCatEl.value; ui.cStyle = ui.cCat === '身法' ? '脱身' : (ui.cCat === '秘艺' ? '暗器' : '剑'); render(); });
    const cStyEl = $id('djhCreateStyle');
    if (cStyEl) cStyEl.addEventListener('change', () => { ui.cStyle = cStyEl.value; });
    const cEssEl = $id('djhCreateEssence');
    if (cEssEl) cEssEl.addEventListener('input', () => {
      ui.cEssence = cEssEl.value;
      const pv = $id('djhArtPreviewEssence');
      if (pv) pv.textContent = ui.cEssence.trim() || '融百家之长自成一派，攻守转合自合己心。';
    });

    // 束劲 · 自创运劲法门交互
    root.querySelectorAll('[data-yj-aspect]').forEach(btn => {
      btn.addEventListener('click', () => { ui.yjAspect = btn.dataset.yjAspect; render(); });
    });
    const yjNameEl = $id('djhYjName');
    if (yjNameEl) yjNameEl.addEventListener('input', () => {
      ui.yjName = yjNameEl.value;
      const pv = $id('djhYjPreviewName');
      if (pv) pv.textContent = ui.yjName.trim() || '未题运劲名';
      const btn = $id('djhDoCreateYunjin');
      const g = checkYunjinGateLocal(ui.stat || {});
      if (btn) {
        btn.disabled = !(g.ok && ui.yjName.trim().length >= 2);
        const stEl = btn.querySelector('strong');
        if (stEl && g.ok) stEl.textContent = ui.yjName.trim().length < 2 ? '请先拟定法门雅名' : '落印成法 · 写入岁录';
      }
    });
    const yjAspEl = $id('djhYjAspect');
    if (yjAspEl) yjAspEl.addEventListener('input', () => {
      ui.yjAspect = yjAspEl.value;
      const pv = $id('djhYjPreviewAspect');
      if (pv) pv.textContent = ui.yjAspect.trim() || '凝寒';
    });
    const yjMetEl = $id('djhYjMethod');
    if (yjMetEl) yjMetEl.addEventListener('input', () => {
      ui.yjMethod = yjMetEl.value;
      const pv = $id('djhYjPreviewMethod');
      if (pv) pv.textContent = ui.yjMethod.trim() || '顺本命招意收束离体真气，与自身武学百分之百招经同源、耗气减半。';
    });
    const yjPriEl = $id('djhYjPrimary');
    if (yjPriEl) yjPriEl.addEventListener('change', () => { ui.yjSetPrimary = Boolean(yjPriEl.checked); });
    const doYj = $id('djhDoCreateYunjin');
    if (doYj) {
      doYj.addEventListener('click', async () => {
        let res = null;
        const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
        await mutateStat(sd => {
          if (cult && typeof cult.createCustomYunjin === 'function') {
            res = cult.createCustomYunjin(sd, { name: ui.yjName, aspect: ui.yjAspect, method: ui.yjMethod, setPrimary: ui.yjSetPrimary });
          } else {
            const g = checkYunjinGateLocal(sd);
            const clean = ui.yjName.trim().replace(/[<>《》〈〉]/g, '');
            if (!clean || clean.length < 2) { res = { ok: false, reason: '运劲法门名须至少 2 字' }; return; }
            if (!g.ok) { res = { ok: false, reason: '尚未满足自创运劲法门门槛' }; return; }
            sd.主角.悟机.当前 -= 18;
            sd.主角.武学 = sd.主角.武学 || { 运劲与玄经: { $meta: { extensible: true } }, 招式: { $meta: { extensible: true } }, 身法: { $meta: { extensible: true } }, 秘艺: { $meta: { extensible: true } } };
            sd.主角.武学.运劲与玄经 = sd.主角.武学.运劲与玄经 || { $meta: { extensible: true } };
            const asp = ui.yjAspect.trim() || '凝寒';
            const met = ui.yjMethod.trim() || '顺本命招意收束离体真气，导刃归脉';
            sd.主角.武学.运劲与玄经[clean] = { 类别: '运劲', 领悟度: '灵', 特质: `【自创运劲·性相：${asp}】${met}（与自身武学招经同源，与大宗运劲同档平权）` };
            if (ui.yjSetPrimary || !(sd.主角.境界 && sd.主角.境界.运劲与玄经)) {
              sd.主角.境界 = sd.主角.境界 || {};
              sd.主角.境界.运劲与玄经 = clean;
            }
            const pend = Array.isArray(sd.主角.待报突破) ? sd.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
            const rec = `【自创运劲法门】〈${clean}〉（无品级运劲·初成入「灵」｜消耗 18 份悟机｜主性相：${asp}｜法度：${met}｜与自身武学百分之百招经同源）`;
            pend.push(rec);
            sd.主角.待报突破 = pend;
            res = { ok: true, record: rec };
          }
        });
        if (res && res.ok) {
          setTrainReceipt(res.record, { sendable: true });
          ui.yjName = ''; ui.yjMethod = '';
        } else if (res && res.reason) {
          setTrainReceipt('【创运劲未成】' + res.reason, { sendable: false });
        }
        render();
      });
    }

    // 证经 · 自创《玄经》交互
    root.querySelectorAll('[data-xj-aspect]').forEach(btn => {
      btn.addEventListener('click', () => { ui.xjAspect = btn.dataset.xjAspect; render(); });
    });
    root.querySelectorAll('[data-xj-flaw]').forEach(btn => {
      btn.addEventListener('click', () => { ui.xjFlaw = btn.dataset.xjFlaw; render(); });
    });
    const syncXjBtn = () => {
      const btn = $id('djhDoCreateXuanjing');
      const g = checkXuanjingGateLocal(ui.stat || {});
      if (btn) {
        const ok = g.ok && ui.xjName.trim().length >= 2 && ui.xjFlaw.trim().length >= 4;
        btn.disabled = !ok;
        const stEl = btn.querySelector('strong');
        if (stEl && g.ok) {
          stEl.textContent = ui.xjName.trim().length < 2 ? '请先拟定玄经经名' : (ui.xjFlaw.trim().length < 4 ? '请先写明偏性代价' : '落印证经 · 载入岁录');
        }
      }
    };
    const xjNameEl = $id('djhXjName');
    if (xjNameEl) xjNameEl.addEventListener('input', () => {
      ui.xjName = xjNameEl.value;
      const pv = $id('djhXjPreviewName');
      if (pv) pv.textContent = ui.xjName.trim() ? `《${ui.xjName.trim().replace(/[《》]/g, '')}》` : '《未题玄经》';
      syncXjBtn();
    });
    const syncXjPreviewMeta = () => {
      const pvA = $id('djhXjPreviewAspect');
      if (pvA) pvA.textContent = `${ui.xjAspect.trim() || '秋霜肃杀'} — ${ui.xjPhenom.trim() || '动念引玄，身周数丈气象相随'}`;
      const pvF = $id('djhXjPreviewFlaw');
      if (pvF) pvF.textContent = ui.xjFlaw.trim() || '尚未落笔：须写明真实偏性或修习代价，方可落印证经';
    };
    const xjAspEl = $id('djhXjAspect');
    if (xjAspEl) xjAspEl.addEventListener('input', () => { ui.xjAspect = xjAspEl.value; syncXjPreviewMeta(); });
    const xjPhEl = $id('djhXjPhenom');
    if (xjPhEl) xjPhEl.addEventListener('input', () => { ui.xjPhenom = xjPhEl.value; syncXjPreviewMeta(); });
    const xjFlawEl = $id('djhXjFlaw');
    if (xjFlawEl) xjFlawEl.addEventListener('input', () => { ui.xjFlaw = xjFlawEl.value; syncXjPreviewMeta(); syncXjBtn(); });
    const xjPriEl = $id('djhXjPrimary');
    if (xjPriEl) xjPriEl.addEventListener('change', () => { ui.xjSetPrimary = Boolean(xjPriEl.checked); });
    const doXj = $id('djhDoCreateXuanjing');
    if (doXj) {
      doXj.addEventListener('click', async () => {
        let res = null;
        const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
        await mutateStat(sd => {
          if (cult && typeof cult.createCustomXuanjing === 'function') {
            res = cult.createCustomXuanjing(sd, { name: ui.xjName, aspect: ui.xjAspect, phenomenon: ui.xjPhenom, flaw: ui.xjFlaw, setPrimary: ui.xjSetPrimary });
          } else {
            const g = checkXuanjingGateLocal(sd);
            const clean = ui.xjName.trim().replace(/[<>《》〈〉]/g, '');
            const cleanFlaw = ui.xjFlaw.trim();
            if (!clean || clean.length < 2) { res = { ok: false, reason: '玄经名须至少 2 字' }; return; }
            if (cleanFlaw.length < 4) { res = { ok: false, reason: '必须写明真实偏性或修习代价（至少 4 字）' }; return; }
            if (!g.ok) { res = { ok: false, reason: '尚未满足自创《玄经》前置门槛' }; return; }
            sd.主角.悟机.当前 -= 42;
            sd.主角.武学 = sd.主角.武学 || { 运劲与玄经: { $meta: { extensible: true } }, 招式: { $meta: { extensible: true } }, 身法: { $meta: { extensible: true } }, 秘艺: { $meta: { extensible: true } } };
            sd.主角.武学.运劲与玄经 = sd.主角.武学.运劲与玄经 || { $meta: { extensible: true } };
            const asp = ui.xjAspect.trim() || '秋霜肃杀';
            const ph = ui.xjPhenom.trim() || '周身玄气应天地物候而生';
            sd.主角.武学.运劲与玄经[clean] = { 类别: '玄经', 领悟度: '意', 特质: `【自创玄经·性相：${asp}】异象：${ph}｜偏性代价：${cleanFlaw}` };
            if (ui.xjSetPrimary) {
              sd.主角.境界 = sd.主角.境界 || {};
              sd.主角.境界.运劲与玄经 = clean;
            }
            const pend = Array.isArray(sd.主角.待报突破) ? sd.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
            const rec = `【开山证经·自创《玄经》】〈${clean}〉（无品级玄经·初成即入「意」｜消耗 42 份悟机｜天地性相：${asp}｜玄气异象：${ph}｜真实偏性代价：${cleanFlaw}｜江湖震动联动：显锋后司玄阁造册、武成监藏兵阁品评入谱、蛰龙会暗中盯梢）`;
            pend.push(rec);
            sd.主角.待报突破 = pend;
            res = { ok: true, record: rec };
          }
        });
        if (res && res.ok) {
          setTrainReceipt(res.record, { sendable: true });
          ui.xjName = ''; ui.xjPhenom = ''; ui.xjFlaw = '';
        } else if (res && res.reason) {
          setTrainReceipt('【证经未成】' + res.reason, { sendable: false });
        }
        render();
      });
    }
    const doCreate = $id('djhDoCreate');
    if (doCreate) {
      doCreate.addEventListener('click', async () => {
        let res = null;
        const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
        await mutateStat(sd => {
          if (cult && typeof cult.createCustomArt === 'function') {
            res = cult.createCustomArt(sd, { name: ui.cName, cat: ui.cCat, style: ui.cStyle, lineage: ui.cLineage, essence: ui.cEssence });
          } else {
            const tier = CREATE_TIERS[ui.cLineage] || CREATE_TIERS['脉传'];
            const aGate = checkCustomArtGateLocal(sd, ui.cLineage);
            if (!aGate.realmOk) { res = { ok: false, reason: aGate.items[0].text }; return; }
            if (!aGate.profOk) { res = { ok: false, reason: aGate.items[1].text }; return; }
            const clean = ui.cName.trim().replace(/[<>《》〈〉]/g, '');
            if (!clean || clean.length < 2) { res = { ok: false, reason: '招式名须至少 2 字' }; return; }
            const validCat = ['招式', '身法', '秘艺'].includes(ui.cCat) ? ui.cCat : '招式';
            sd.主角.武学 = sd.主角.武学 || { 运劲与玄经: { $meta: { extensible: true } }, 招式: { $meta: { extensible: true } }, 身法: { $meta: { extensible: true } }, 秘艺: { $meta: { extensible: true } } };
            sd.主角.武学[validCat] = sd.主角.武学[validCat] || { $meta: { extensible: true } };
            if (Object.prototype.hasOwnProperty.call(sd.主角.武学[validCat], clean)) { res = { ok: false, reason: `已习得同名武学〈${clean}〉` }; return; }
            sd.主角.悟机 = sd.主角.悟机 || { 当前: 0, 保底计数: 0 };
            if ((Number(sd.主角.悟机.当前) || 0) < tier.cost) { res = { ok: false, reason: '悟机不足' }; return; }
            sd.主角.悟机.当前 -= tier.cost;
            const qiMap = { '馆传': 4, '山传': 7, '脉传': 12, '朝传': 12, '蕴意': 22, '心传': 30 };
            const qiCost = qiMap[ui.cLineage] || 12;
            const cleanEss = String(ui.cEssence || '自创独门路数').trim().slice(0, 120);
            if (validCat === '身法') {
              sd.主角.武学.身法[clean] = { 传承: ui.cLineage, 领悟度: tier.initProf, 耗气: qiCost, 专长: ui.cStyle || '脱身', 路数: cleanEss };
            } else if (validCat === '秘艺') {
              sd.主角.武学.秘艺[clean] = { 类别: ui.cStyle || '暗器', 传承: ui.cLineage, 领悟度: tier.initProf, 耗气: qiCost, 消耗物: '', 路数: cleanEss };
            } else {
              sd.主角.武学.招式[clean] = { 流派: ui.cStyle || '剑', 传承: ui.cLineage, 领悟度: tier.initProf, 耗气: qiCost, 路数: cleanEss, 配套同源: true };
            }
            const pend = Array.isArray(sd.主角.待报突破) ? sd.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
            const rec = `【自创武学】〈${clean}〉（${ui.cLineage}·${validCat}｜初成即入「${tier.initProf}」｜消耗 ${tier.cost} 份悟机｜路数：${cleanEss}）`;
            pend.push(rec);
            sd.主角.待报突破 = pend;
            res = { ok: true, record: rec };
          }
        });
        if (res && res.ok) {
          setTrainReceipt(res.record, { sendable: true });
          ui.cName = ''; ui.cEssence = ''; ui.createOpen = false;
        } else if (res && res.reason) {
          setTrainReceipt('【创招未成】' + res.reason, { sendable: false });
        }
        render();
      });
    }

    // 坊市、驭兽与营生子页
    root.querySelectorAll('[data-psub]').forEach(b => b.addEventListener('click', () => { ui.playSub = b.dataset.psub; render(); }));
    root.querySelectorAll('[data-bsub]').forEach(b => b.addEventListener('click', () => { ui.beastSub = b.dataset.bsub; render(); }));
    root.querySelectorAll('[data-sel-beast]').forEach(b => b.addEventListener('click', () => { ui.selBeastId = b.dataset.selBeast; render(); }));
    root.querySelectorAll('[data-take-job]').forEach(b => b.addEventListener('click', async () => {
      const title = b.dataset.takeJob, kind = b.dataset.jobKind;
      await mutateStat(sd => {
        sd.主角.营生 = sd.主角.营生 || {};
        if (!sd.主角.营生[kind]) sd.主角.营生[kind] = '初入行';
      });
      sendToChat(`【揭榜承接营生】我上前揭下「${title}」的榜文（${kind}），准备向掌柜/主事问明细情并启程办事。`, false);
      $id('djhBackdrop').classList.remove('open');
    }));
    root.querySelectorAll('[data-buy-name]').forEach(b => b.addEventListener('click', async () => {
      const econ = getEconEngine();
      if (!econ) return;
      let res = null, snap = null;
      const nm = b.dataset.buyName;
      await mutateStat(sd => {
        snap = {
          silver: Number((sd.主角 && sd.主角.银两) || 0),
          bagKey: nm,
          prevBagVal: sd.行囊 && Object.prototype.hasOwnProperty.call(sd.行囊, nm) ? JSON.parse(JSON.stringify(sd.行囊[nm])) : undefined,
        };
        res = econ.buyMarketItem(sd, nm, Number(b.dataset.buyWen), 1, b.dataset.buyDesc);
      });
      if (res && res.ok) {
        const prov = (ui.stat && ui.stat.所在 && ui.stat.所在.州) || '本州';
        ui.marketMsg = `已购入「${res.itemName}」×1，实扣 ${formatSilver(res.costWen)}，余银 ${formatSilver(res.remainWen)}（本轮发话前可撤回）。`;
        const actId = await recordHudAction(`在${prov}坊市购入「${res.itemName}」×1（已实扣 ${formatSilver(res.costWen)}，余银 ${formatSilver(res.remainWen)}）`);
        getValidUndoStack().push({ type: 'bag', label: `购入${res.itemName}`, refundWen: res.costWen, chatLen: getCurrentChatLen(), actId, ...snap });
      } else {
        ui.marketMsg = `【交易未成】${(res && res.reason) || ''}`;
      }
      render();
    }));
    root.querySelectorAll('[data-sell-name]').forEach(b => b.addEventListener('click', async () => {
      const econ = getEconEngine();
      if (!econ) return;
      let res = null, snap = null;
      const nm = b.dataset.sellName;
      await mutateStat(sd => {
        snap = {
          silver: Number((sd.主角 && sd.主角.银两) || 0),
          bagKey: nm,
          prevBagVal: sd.行囊 && Object.prototype.hasOwnProperty.call(sd.行囊, nm) ? JSON.parse(JSON.stringify(sd.行囊[nm])) : undefined,
        };
        res = econ.sellMarketItem(sd, nm, Number(b.dataset.sellWen), 1);
      });
      if (res && res.ok) {
        const prov = (ui.stat && ui.stat.所在 && ui.stat.所在.州) || '本州';
        ui.marketMsg = `已售出「${res.itemName}」×1，实收 ${formatSilver(res.incomeWen)}，余银 ${formatSilver(res.remainWen)}（本轮发话前可撤回）。`;
        const actId = await recordHudAction(`在${prov}坊市售出「${res.itemName}」×1（已实收 ${formatSilver(res.incomeWen)}，余银 ${formatSilver(res.remainWen)}）`);
        getValidUndoStack().push({ type: 'bag', label: `售出${res.itemName}`, refundWen: 0, chatLen: getCurrentChatLen(), actId, ...snap });
      } else {
        ui.marketMsg = `【交易未成】${(res && res.reason) || ''}`;
      }
      render();
    }));
    root.querySelectorAll('[data-buy-mount]').forEach(b => b.addEventListener('click', async () => {
      const econ = getEconEngine();
      if (!econ || typeof econ.buyMount !== 'function') return;
      let res = null, snap = null;
      await mutateStat(sd => {
        snap = {
          silver: Number((sd.主角 && sd.主角.银两) || 0),
          prevMount: sd.主角 && sd.主角.坐骑与伴兽 ? JSON.parse(JSON.stringify(sd.主角.坐骑与伴兽)) : null,
        };
        res = econ.buyMount(sd, b.dataset.buyMount);
      });
      if (res && res.ok) {
        const prov = (ui.stat && ui.stat.所在 && ui.stat.所在.州) || '本州';
        const msg = `已在${prov}马市购入「${res.mountName}」（实扣 ${formatSilver(res.netCostWen)}${res.tradeInWen ? '，旧马折抵 ' + formatSilver(res.tradeInWen) : ''}，余银 ${formatSilver(res.remainWen)}，本轮发话前可撤回）。`;
        ui.marketMsg = msg;
        ui.beastMsg = msg;
        const actId = await recordHudAction(msg);
        getValidUndoStack().push({ type: 'mount', label: `购入${res.mountName}`, refundWen: res.netCostWen, chatLen: getCurrentChatLen(), actId, ...snap });
      } else {
        const err = `【购马未成】${(res && res.reason) || ''}`;
        ui.marketMsg = err;
        ui.beastMsg = err;
      }
      render();
    }));
    root.querySelectorAll('[data-beast-care]').forEach(b => b.addEventListener('click', async () => {
      const econ = getEconEngine();
      if (!econ || typeof econ.careMountOrBeast !== 'function') return;
      let res = null, snap = null;
      await mutateStat(sd => {
        snap = {
          silver: Number((sd.主角 && sd.主角.银两) || 0),
          prevMount: sd.主角 && sd.主角.坐骑与伴兽 ? JSON.parse(JSON.stringify(sd.主角.坐骑与伴兽)) : null,
        };
        res = econ.careMountOrBeast(sd, b.dataset.beastCare);
      });
      if (res && res.ok) {
        const msg = `已为「${res.mountName}」完成「${res.label}」（实扣 ${formatSilver(res.costWen)}，体况：${res.condition}，亲近：${res.affinity}/100，余银 ${formatSilver(res.remainWen)}，本轮发话前可撤回）。`;
        ui.beastMsg = msg;
        const actId = await recordHudAction(msg);
        getValidUndoStack().push({ type: 'mount', label: res.label, refundWen: res.costWen, chatLen: getCurrentChatLen(), actId, ...snap });
      } else {
        ui.beastMsg = `【养护未成】${(res && res.reason) || ''}`;
      }
      render();
    }));
    root.querySelectorAll('[data-tx-undo]').forEach(b => b.addEventListener('click', async () => {
      const stack = getValidUndoStack();
      if (!stack.length) {
        ui.marketMsg = '【无法撤回】本轮已推进新对话或无可撤回交易。';
        ui.beastMsg = ui.marketMsg;
        render();
        return;
      }
      const tx = stack.pop();
      await mutateStat(sd => {
        sd.主角 = sd.主角 || {};
        sd.主角.银两 = tx.silver;
        if (tx.type === 'bag' && tx.bagKey) {
          sd.行囊 = sd.行囊 || {};
          if (tx.prevBagVal === undefined) delete sd.行囊[tx.bagKey];
          else sd.行囊[tx.bagKey] = tx.prevBagVal;
        } else if (tx.type === 'mount') {
          sd.主角.坐骑与伴兽 = tx.prevMount;
        }
      });
      await removeHudAction(tx.actId);
      const doneMsg = `已撤回「${tx.label}」，账面银两已复原为 ${formatSilver(tx.silver)}，对应待发回执亦已撤销。`;
      ui.marketMsg = doneMsg;
      ui.beastMsg = doneMsg;
      render();
    }));
    root.querySelectorAll('[data-bag-use]').forEach(b => b.addEventListener('click', async () => {
      const econ = getEconEngine();
      if (!econ || typeof econ.useBagItem !== 'function') return;
      let res = null;
      await mutateStat(sd => { res = econ.useBagItem(sd, b.dataset.bagUse); });
      if (res && res.ok) {
        ui.bagMsg = res.summary + '（下轮正文将自动知晓）。';
        recordHudAction(res.summary);
      } else {
        ui.bagMsg = `【施用未成】${(res && res.reason) || ''}`;
      }
      render();
    }));
    root.querySelectorAll('[data-bag-discard]').forEach(b => b.addEventListener('click', async () => {
      const econ = getEconEngine();
      const itemName = b.dataset.bagDiscard;
      if (!econ || typeof econ.discardBagItem !== 'function') return;
      let res = null;
      await mutateStat(sd => { res = econ.discardBagItem(sd, itemName, 1); });
      if (res && res.ok) {
        ui.bagMsg = res.remain > 0
          ? `已静默弃置「${res.itemName}」×${res.removed}（余 ${res.remain}）。`
          : `已静默弃置「${res.itemName}」。`;
      } else {
        ui.bagMsg = `【弃置未成】${(res && res.reason) || ''}`;
      }
      render();
    }));
    root.querySelectorAll('[data-clear-bag-msg]').forEach(b => b.addEventListener('click', () => {
      ui.bagMsg = '';
      render();
    }));
    const bagOpenBeasts = $id('djhBagOpenBeasts');
    if (bagOpenBeasts) bagOpenBeasts.addEventListener('click', () => {
      const dr = $id('djhDrawerBack'); if (dr) dr.classList.remove('open');
      ui.tab = 'beasts';
      const bd = $id('djhBackdrop'); if (bd) bd.classList.add('open');
      root.querySelectorAll('.djh-nav-btn').forEach(x => x.classList.toggle('active', x.dataset.tab === 'beasts'));
      render();
    });
    const goMarketMounts = $id('djhGoMarketMounts');
    if (goMarketMounts) goMarketMounts.addEventListener('click', () => {
      ui.tab = 'play';
      ui.playSub = 'market';
      root.querySelectorAll('.djh-nav-btn').forEach(x => x.classList.toggle('active', x.dataset.tab === 'play'));
      render();
    });
    const jumpFwBeasts = () => {
      const bd = $id('djhBackdrop'); if (bd) bd.classList.remove('open');
      fwState.tab = 'beasts';
      fwState.detailChar = '';
      openFengwuzhi();
    };
    const openFwB1 = $id('djhOpenFwBeasts');
    if (openFwB1) openFwB1.addEventListener('click', jumpFwBeasts);
    const openFwB2 = $id('djhOpenFwBeastsTop');
    if (openFwB2) openFwB2.addEventListener('click', jumpFwBeasts);

    root.querySelectorAll('[data-sfs]').forEach(b => b.addEventListener('click', () => { ui.storyFs = b.dataset.sfs; applyStoryPrefs(); render(); }));
    root.querySelectorAll('[data-slh]').forEach(b => b.addEventListener('click', () => { ui.storyLh = b.dataset.slh; applyStoryPrefs(); render(); }));
    root.querySelectorAll('[data-stone]').forEach(b => b.addEventListener('click', () => { ui.storyTone = b.dataset.stone; applyStoryPrefs(); render(); }));
    root.querySelectorAll('[data-cf]').forEach(b => b.addEventListener('click', () => { ui.calFilter = b.dataset.cf; render(); }));
    root.querySelectorAll('[data-cm]').forEach(b => b.addEventListener('click', () => { ui.calMonth = Number(b.dataset.cm); render(); }));
    const refreshNpcListOnly = () => {
      const wrap = $id('djhNpcListWrap');
      if (!wrap) return;
      wrap.innerHTML = renderNpcListHtml(ui.stat || {});
      bindNpcListEvents(wrap);
    };
    const bindNpcListEvents = (scope) => {
      if (!scope) return;
      scope.querySelectorAll('[data-npc-select], [data-npc-toggle]').forEach(el => el.addEventListener('click', () => {
        const k = el.dataset.npcSelect || el.dataset.npcToggle;
        if (!k) return;
        ui.selNpcName = k;
        ui.openNpcs.add(k);
        refreshNpcListOnly();
      }));
      const getPairGroupKeys = (all, targetName) => {
        const res = [];
        if (targetName in all) res.push(targetName);
        if (Array.isArray(HUD_DUAL_PAIRS)) {
          for (const pr of HUD_DUAL_PAIRS) {
            if (pr.surface === targetName || pr.truth === targetName) {
              if (pr.surface in all && !res.includes(pr.surface)) res.push(pr.surface);
              if (pr.truth in all && !res.includes(pr.truth)) res.push(pr.truth);
            }
          }
        }
        return res;
      };
      scope.querySelectorAll('[data-npc-move]').forEach(el => el.addEventListener('click', async (e) => {
        e.stopPropagation();
        const name = el.dataset.npcName, dir = el.dataset.npcMove;
        ui.npcDelPending = null;
        await mutateStat(sd => {
          const all = sd.人物;
          if (!all || typeof all !== 'object') return;
          const groupKeys = getPairGroupKeys(all, name);
          if (!groupKeys.length) return;
          const keys = Object.keys(all);
          // 按当前脱敏筛选后看得见的相邻人物换位
          const q = String(ui.npcQuery || '').trim();
          const visEntries = getDedupedNpcEntries(sd).filter(([k, n]) => {
            if (!n || typeof n !== 'object') return false;
            if (ui.npcFilter === 'here' && !n.在场) return false;
            if (ui.npcFilter === 'dead' && n.生死 !== '已死') return false;
            if (ui.npcFilter === 'alive' && n.生死 === '已死') return false;
            const mv = maskNpcForHud(k, n, sd);
            if (q && !(`${mv.dispName}${mv.role}${mv.sect}${n.位置 || ''}`).includes(q)) return false;
            return true;
          });
          const vis = visEntries.map(([k]) => k);
          const vi = vis.indexOf(name);
          if (vi < 0) return;
          let order = keys.slice();
          if (dir === 'top') {
            if (vi === 0) return;
            order = order.filter(k => !groupKeys.includes(k));
            const ref = order.indexOf(vis[0]);
            order.splice(Math.max(0, ref), 0, ...groupKeys);
          } else {
            const other = vis[dir === 'up' ? vi - 1 : vi + 1];
            if (!other) return;
            const a = order.indexOf(name), b = order.indexOf(other);
            if (a < 0 || b < 0) return;
            order[a] = other; order[b] = name;
          }
          const rebuilt = {};
          order.forEach(k => { rebuilt[k] = all[k]; });
          sd.人物 = rebuilt;
        });
        ui.stat = await readStatData();
        refreshNpcListOnly();
      }));
      scope.querySelectorAll('[data-npc-del]').forEach(el => el.addEventListener('click', async (e) => {
        e.stopPropagation();
        const name = el.dataset.npcDel;
        if (ui.npcDelPending !== name) {
          // 第一次点击只进入待确认，3 秒内再点才真删，防误触
          ui.npcDelPending = name;
          refreshNpcListOnly();
          const t = setTimeout(() => { if (!destroyed && ui.npcDelPending === name) { ui.npcDelPending = null; refreshNpcListOnly(); } }, 3000);
          addDisposer(() => clearTimeout(t));
          return;
        }
        ui.npcDelPending = null;
        let dispLabel = name;
        await mutateStat(sd => {
          if (sd.人物 && typeof sd.人物 === 'object') {
            const mv = maskNpcForHud(name, sd.人物[name], sd);
            dispLabel = mv.dispName || name;
            for (const dk of getPairGroupKeys(sd.人物, name)) delete sd.人物[dk];
          }
        });
        ui.openNpcs.delete(name);
        ui.revealedThoughts.delete(name);
        ui.stat = await readStatData();
        refreshNpcListOnly();
        await recordHudAction(`玩家在人物志中删除了人物「${dispLabel}」，其档案已不再保留。`);
      }));
      scope.querySelectorAll('[data-npc-thought]').forEach(el => el.addEventListener('click', (e) => {
        e.stopPropagation();
        const k = el.dataset.npcThought;
        if (ui.revealedThoughts.has(k)) ui.revealedThoughts.delete(k); else ui.revealedThoughts.add(k);
        refreshNpcListOnly();
      }));
      scope.querySelectorAll('[data-cg-open]').forEach(el => el.addEventListener('click', (e) => {
        e.stopPropagation();
        openCgModal(el.dataset.cgOpen);
      }));
      scope.querySelectorAll('[data-cg-cycle]').forEach(el => el.addEventListener('click', (e) => {
        e.stopPropagation();
        cyclePortraitVariant(el.dataset.cgCycle, 1);
      }));
      scope.querySelectorAll('[data-cg-nsfw-toggle]').forEach(el => el.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePortraitNsfwMode(el.dataset.cgNsfwToggle);
      }));
      bindPortraitImgFallback(scope);
    };
    const ns = $id('djhNpcSearch');
    if (ns) {
      let imeComposing = false;
      ns.addEventListener('compositionstart', () => { imeComposing = true; });
      ns.addEventListener('compositionend', () => {
        imeComposing = false;
        ui.npcQuery = ns.value;
        refreshNpcListOnly();
      });
      ns.addEventListener('input', () => {
        ui.npcQuery = ns.value;
        if (!imeComposing) refreshNpcListOnly();
      });
    }
    root.querySelectorAll('[data-nf]').forEach(b => b.addEventListener('click', () => {
      ui.npcFilter = b.dataset.nf;
      root.querySelectorAll('[data-nf]').forEach(btn => btn.classList.toggle('on', btn === b));
      refreshNpcListOnly();
    }));
    const editBtn = $id('djhNpcEditBtn');
    if (editBtn) editBtn.addEventListener('click', () => {
      ui.npcEdit = !ui.npcEdit;
      ui.npcDelPending = null;
      editBtn.classList.toggle('on', ui.npcEdit);
      editBtn.textContent = ui.npcEdit ? '完成' : '编辑';
      refreshNpcListOnly();
    });
    bindNpcListEvents($id('djhNpcListWrap'));
    root.querySelectorAll('[data-prov]').forEach(b => b.addEventListener('click', () => { ui.selProv = b.dataset.prov; render(); }));
    const trBtn = $id('djhTravelBtn');
    if (trBtn) trBtn.addEventListener('click', () => {
      sendToChat(`【启程远行】我收拾行囊盘缠，准备动身前往${ui.selProv}，请依《十二州路网》结算沿途天数与路费并展开行程。`, false);
      $id('djhBackdrop').classList.remove('open');
    });

    root.querySelectorAll('[data-betw]').forEach(b => b.addEventListener('click', () => { ui.betWen = Number(b.dataset.betw); render(); }));
    root.querySelectorAll('[data-betk]').forEach(b => b.addEventListener('click', () => { ui.betKind = b.dataset.betk; render(); }));
    const rollBtn = $id('djhRollBtn');
    if (rollBtn) {
      rollBtn.addEventListener('click', async () => {
        const silver = Number((ui.stat && ui.stat.主角 && ui.stat.主角.银两) || 0);
        if (silver < ui.betWen) {
          ui.lastReceipt = `【账房驳回】囊中仅余 ${formatSilver(silver)}，不足下此 ${formatSilver(ui.betWen)} 注码。`;
          render();
          return;
        }
        const d = [secureDie(), secureDie(), secureDie()];
        ui.lastDice = d;
        const sum = d[0] + d[1] + d[2];
        const isTriple = d[0] === d[1] && d[1] === d[2];
        let win = false, mult = 1;
        const lbl = { big: '押大', small: '押小', odd: '押单', even: '押双', triple: '押豹子' }[ui.betKind];
        if (ui.betKind === 'triple') { win = isTriple; mult = 24; }
        else if (!isTriple) {
          if (ui.betKind === 'big' && sum >= 11 && sum <= 17) win = true;
          if (ui.betKind === 'small' && sum >= 4 && sum <= 10) win = true;
          if (ui.betKind === 'odd' && sum % 2 === 1) win = true;
          if (ui.betKind === 'even' && sum % 2 === 0) win = true;
        }
        const delta = win ? ui.betWen * mult : -ui.betWen;
        const after = await mutateStat(sd => {
          sd.主角.银两 = Math.max(0, (Number(sd.主角.银两) || 0) + delta);
          return sd.主角.银两;
        });
        ui.lastReceipt = `【瓦市赌坊实算回执】下注 ${formatSilver(ui.betWen)}（${lbl}）｜开盅 ${d.join('-')}（共${sum}点${isTriple ? '·豹子通杀' : ''}）｜${win ? '赢取 +' + formatSilver(delta) : '输去 -' + formatSilver(ui.betWen)}｜余银 ${formatSilver(after != null ? after : silver + delta)}。`;
        recordHudAction(ui.lastReceipt);
        render();
      });
    }
    const sendRec = $id('djhSendReceipt');
    if (sendRec) sendRec.addEventListener('click', () => {
      sendToChat(ui.lastReceipt + ' 请依此实算结果续写赌坊众人反应（账面银两已由前端实扣，勿重复扣减）。', false);
      $id('djhBackdrop').classList.remove('open');
    });
    // 十三境演武沙盘（v3.1 全要素交互）
    const extractSparFromActor = (actor, fallbackLabel) => {
      const r = Math.max(0, Math.min(12, Number((actor && actor.境界 && actor.境界.境) ?? 1)));
      const rawStage = (actor && actor.境界 && actor.境界.阶段) || '初入';
      const stage = ['初入', '稳固', '圆满'].includes(rawStage) ? rawStage : '初入';
      let coreKind = '无', coreProf = '拙', bestCoreScore = -1;
      const scanCore = (dict) => {
        if (!dict || typeof dict !== 'object') return;
        const entries = (typeof dict.名称 === 'string' && !Object.keys(dict).some(k => !['名称', '类别', '领悟度', '特质', '$meta'].includes(k)))
          ? [[dict.名称, dict]]
          : Object.entries(dict);
        for (const [k, v] of entries) {
          if (k === '$meta' || k === '$__META_EXTENSIBLE__$' || !v || typeof v !== 'object' || v.类别 === '无') continue;
          const isX = v.类别 === '玄经' && r >= 9;
          const pr = ['拙', '灵', '意', '心', '道'].includes(v.领悟度) ? v.领悟度 : '拙';
          const sc = (isX ? 240 : 110) * ({ '拙': 0.25, '灵': 0.55, '意': 1.0, '心': 1.45, '道': 2.0 }[pr] || 0.25);
          if (r >= 7 && sc > bestCoreScore) {
            bestCoreScore = sc;
            coreKind = isX ? '玄经' : '运劲';
            coreProf = pr;
          }
        }
      };
      if (actor && actor.武学 && actor.武学.运劲与玄经) scanCore(actor.武学.运劲与玄经);
      if (actor && actor.运劲与玄经) scanCore(actor.运劲与玄经);

      let artLin = r >= 9 ? '蕴意' : (r >= 6 ? '脉传' : '山传');
      let artProf = r >= 10 ? '心' : (r >= 7 ? '意' : '灵');
      let paired = false, bestArtScore = -1;
      const scanArt = (dict) => {
        if (!dict || typeof dict !== 'object' || Array.isArray(dict)) return;
        const entries = (typeof dict.名称 === 'string' && !Object.keys(dict).some(k => !['名称', '流派', '传承', '阶位', '领悟度', '耗气', '路数', '配套同源', '$meta'].includes(k)))
          ? [[dict.名称, dict]]
          : Object.entries(dict);
        for (const [k, v] of entries) {
          if (k === '$meta' || k === '$__META_EXTENSIBLE__$' || !v || typeof v !== 'object') continue;
          const lin = ['馆传', '山传', '脉传', '朝传', '蕴意', '心传'].includes(v.传承 || v.阶位) ? (v.传承 || v.阶位) : '馆传';
          const pr = ['拙', '灵', '意', '心', '道'].includes(v.领悟度) ? v.领悟度 : '拙';
          const sc = ({ '馆传': 46, '山传': 49, '脉传': 52, '朝传': 52, '蕴意': 57, '心传': 62 }[lin] || 46)
            * ({ '拙': 0.25, '灵': 0.55, '意': 1.0, '心': 1.45, '道': 2.0 }[pr] || 0.25);
          if (sc > bestArtScore) {
            bestArtScore = sc;
            artLin = lin;
            artProf = pr;
            paired = Boolean(v.配套同源);
          }
        }
      };
      if (actor && actor.武学) { scanArt(actor.武学.招式); scanArt(actor.武学.秘艺); scanArt(actor.武学.身法); }
      if (actor && actor.常用招式 && typeof actor.常用招式 === 'object') scanArt(actor.常用招式);

      const wGrade = (actor && actor.手持兵刃 && actor.手持兵刃.品阶) || '寻常';
      const aGrade = (actor && actor.护具衣物 && actor.护具衣物.品阶) || '寻常';
      const weapon = ['寻常', '精良', '名器', '神兵'].includes(wGrade) ? wGrade : '寻常';
      const armor = ['寻常', '精良', '名器', '神兵'].includes(aGrade) ? aGrade : '寻常';

      let beast = 0;
      const bm = actor && actor.坐骑与伴兽;
      if (bm && typeof bm === 'object' && bm.名称 && String(bm.类型 || bm.类别 || '').includes('异兽')) {
        const bLv = Number(bm.折合境界 ?? bm.折合境 ?? bm.战力折合境 ?? 0);
        const bCond = String(bm.体况 || '充盈');
        if (bLv >= 5 && !bCond.includes('重伤') && !bCond.includes('昏迷') && Number(bm.亲近 ?? bm.亲近度 ?? 60) >= 40) {
          beast = Math.min(11, Math.max(5, bLv));
        }
      }

      let cond = 'none';
      const merSt = String((actor && actor.经脉 && actor.经脉.状态) || '通畅');
      const qiLow = Boolean(actor && actor.真气 && typeof actor.真气.当前 === 'number' && actor.真气.当前 < 15);
      const injs = Array.isArray(actor && actor.伤势) ? actor.伤势.filter(x => x && typeof x === 'object') : [];
      if (injs.some(x => (x.严重度 || x.轻重 || x.程度) === '重伤')) cond = 'heavy';
      else if (qiLow) cond = 'qilow';
      else if (merSt.includes('受损') || merSt.includes('寸断')) cond = 'mer';
      else if (injs.some(x => (x.严重度 || x.轻重 || x.程度) === '中伤')) cond = 'mid';
      else if (injs.some(x => x.类别 === '毒蛊' || /毒/.test(String(x.名称 || '')))) cond = 'poison';
      else if (merSt.includes('虚浮') || merSt.includes('岔脉')) cond = 'cha';
      else if (injs.length > 0) cond = 'light';

      return { label: (actor && actor.姓名) || fallbackLabel, realm: r, stage, coreKind, coreProf, artLin, artProf, paired, weapon, armor, beast, cond };
    };

    root.querySelectorAll('[data-spar-mode]').forEach(btn => {
      btn.addEventListener('click', () => { ui.spar.mode = btn.dataset.sparMode; render(); });
    });
    root.querySelectorAll('[data-spar-terrain]').forEach(btn => {
      btn.addEventListener('click', () => { ui.spar.terrain = btn.dataset.sparTerrain; render(); });
    });
    const mathBtn = $id('djhSparToggleMath');
    if (mathBtn) mathBtn.addEventListener('click', () => { ui.spar.showMath = !ui.spar.showMath; render(); });
    root.querySelectorAll('[data-spar-adv]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.sparAdv;
        ui.spar.openAdv = ui.spar.openAdv || { a: false, b: false };
        ui.spar.openAdv[k] = !ui.spar.openAdv[k];
        render();
      });
    });
    root.querySelectorAll('[data-spar-sel]').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        if (ev.target && ev.target.closest && ev.target.closest('[data-spar-rm]')) return;
        const [sideKey, idxStr] = String(btn.dataset.sparSel || '').split(':');
        ui.spar.selIdx = ui.spar.selIdx || { a: 0, b: 0 };
        ui.spar.selIdx[sideKey] = Number(idxStr) || 0;
        render();
      });
    });
    root.querySelectorAll('[data-spar-rm]').forEach(el => {
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const [sideKey, idxStr] = String(el.dataset.sparRm || '').split(':');
        const arr = sideKey === 'a' ? ui.spar.teamA : ui.spar.teamB;
        const rmIdx = Number(idxStr) || 0;
        if (arr && arr.length > 1) {
          arr.splice(rmIdx, 1);
          ui.spar.selIdx = ui.spar.selIdx || { a: 0, b: 0 };
          ui.spar.selIdx[sideKey] = Math.max(0, Math.min(arr.length - 1, ui.spar.selIdx[sideKey] || 0));
          render();
        }
      });
    });
    root.querySelectorAll('[data-spar-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sideKey = btn.dataset.sparAdd;
        const arr = sideKey === 'a' ? ui.spar.teamA : ui.spar.teamB;
        if (!arr || arr.length >= 5) return;
        const n = arr.length + 1;
        arr.push({
          label: sideKey === 'a' ? `己方好手${n}` : `敌方好手${n}`,
          realm: 5, stage: '稳固', coreKind: '无', coreProf: '意',
          artLin: '山传', artProf: '灵', paired: false, weapon: '寻常', armor: '寻常', beast: 0, cond: 'none'
        });
        ui.spar.selIdx = ui.spar.selIdx || { a: 0, b: 0 };
        ui.spar.selIdx[sideKey] = arr.length - 1;
        render();
      });
    });
    root.querySelectorAll('[data-spar-side]').forEach(el => {
      el.addEventListener('change', () => {
        const sideKey = el.dataset.sparSide;
        const arr = sideKey === 'a' ? ui.spar.teamA : ui.spar.teamB;
        const idx = ui.spar.mode === 'group' ? Math.max(0, Math.min(arr.length - 1, (ui.spar.selIdx && ui.spar.selIdx[sideKey]) || 0)) : 0;
        const fighter = arr && arr[idx];
        if (!fighter) return;
        const k = el.dataset.sparK;
        if (el.type === 'checkbox') fighter[k] = el.checked;
        else if (k === 'realm' || k === 'beast') fighter[k] = Number(el.value);
        else fighter[k] = el.value;
        if (k === 'realm') {
          if (fighter.realm < 7) fighter.coreKind = '无';
          else if (fighter.realm < 9 && fighter.coreKind === '玄经') fighter.coreKind = '运劲';
        }
        render();
      });
    });
    root.querySelectorAll('[data-spar-pos]').forEach(btn => {
      btn.addEventListener('click', () => { ui.spar.posture = btn.dataset.sparPos; render(); });
    });
    const impChk = $id('djhSparImperial');
    if (impChk) impChk.addEventListener('change', () => { ui.spar.imperial = impChk.checked; render(); });
    const loadHeroBtn = $id('djhSparLoadHero');
    if (loadHeroBtn) loadHeroBtn.addEventListener('click', () => {
      if (ui.stat && ui.stat.主角) {
        const heroF = extractSparFromActor(ui.stat.主角, '主角');
        ui.spar.teamA[0] = heroF;
        ui.spar.selIdx = ui.spar.selIdx || { a: 0, b: 0 };
        ui.spar.selIdx.a = 0;
        render();
      }
    });
    const makeMaskedSparProxy = (nm, obj, sd) => {
      const mv = maskNpcForHud(nm, obj, sd);
      if (!mv.masked) return { actor: obj, label: mv.dispName || nm };
      return {
        label: mv.dispName || nm,
        actor: {
          ...obj,
          境界: (mv.realmObj && typeof mv.realmObj === 'object') ? mv.realmObj : { 境: 1, 阶段: '稳固' },
          运劲与玄经: mv.hideArts ? {} : obj.运劲与玄经,
          常用招式: mv.hideArts ? {} : obj.常用招式,
          手持兵刃: mv.hideArts ? null : obj.手持兵刃,
        },
      };
    };
    const loadSceneBtn = $id('djhSparLoadScene');
    if (loadSceneBtn) loadSceneBtn.addEventListener('click', () => {
      if (!ui.stat) return;
      const allies = [];
      const foes = [];
      if (ui.stat.主角) allies.push(extractSparFromActor(ui.stat.主角, '主角'));
      getDedupedNpcEntries(ui.stat).forEach(([nm, obj]) => {
        if (!obj || typeof obj !== 'object' || !obj.在场 || obj.生死 === '已死') return;
        const px = makeMaskedSparProxy(nm, obj, ui.stat);
        const f = extractSparFromActor(px.actor, px.label);
        f.label = px.label;
        const fav = Number(obj.好感 || 0);
        if (fav < 0 && foes.length < 5) foes.push(f);
        else if (allies.length < 5) allies.push(f);
      });
      if (allies.length) ui.spar.teamA = allies;
      if (foes.length) ui.spar.teamB = foes;
      ui.spar.selIdx = { a: 0, b: 0 };
      render();
    });
    root.querySelectorAll('[data-spar-pick-npc]').forEach(selEl => {
      selEl.addEventListener('change', () => {
        const nm = selEl.value;
        const sideKey = selEl.dataset.sparPickNpc;
        if (!nm || !ui.stat || !ui.stat.人物 || !ui.stat.人物[nm]) return;
        const px = makeMaskedSparProxy(nm, ui.stat.人物[nm], ui.stat);
        const f = extractSparFromActor(px.actor, px.label);
        f.label = px.label;
        const arr = sideKey === 'a' ? ui.spar.teamA : ui.spar.teamB;
        if (ui.spar.mode === 'group') {
          if (arr.length < 5) {
            arr.push(f);
            ui.spar.selIdx = ui.spar.selIdx || { a: 0, b: 0 };
            ui.spar.selIdx[sideKey] = arr.length - 1;
          }
        } else {
          arr[0] = f;
          if (sideKey === 'b') ui.spar.pickNpc = nm;
        }
        render();
      });
    });
    const swapBtn = $id('djhSparSwap');
    if (swapBtn) swapBtn.addEventListener('click', () => {
      const tmp = ui.spar.teamA; ui.spar.teamA = ui.spar.teamB; ui.spar.teamB = tmp;
      ui.spar.selIdx = { a: 0, b: 0 };
      render();
    });
    const resetBtn = $id('djhSparReset');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      const curMode = ui.spar.mode || 'duel';
      ui.spar = {
        mode: curMode,
        terrain: 'open',
        posture: 'even',
        imperial: false,
        showMath: false,
        openAdv: { a: false, b: false },
        selIdx: { a: 0, b: 0 },
        pickNpc: '',
        teamA: [{ label: '己方主将', realm: 6, stage: '稳固', coreKind: '无', coreProf: '意', artLin: '脉传', artProf: '意', paired: false, weapon: '精良', armor: '寻常', beast: 0, cond: 'none' }],
        teamB: [{ label: '敌方主将', realm: 7, stage: '初入', coreKind: '运劲', coreProf: '灵', artLin: '脉传', artProf: '意', paired: false, weapon: '精良', armor: '寻常', beast: 0, cond: 'none' }]
      };
      render();
    });

    // 开宗立派工坊交互
    root.querySelectorAll('[data-sect-type]').forEach(btn => {
      btn.addEventListener('click', () => { ui.sectType = btn.dataset.sectType; render(); });
    });
    root.querySelectorAll('[data-sect-pay]').forEach(btn => {
      btn.addEventListener('click', () => { ui.sectPayMode = btn.dataset.sectPay; render(); });
    });
    const sName = $id('djhSectName');
    if (sName) sName.addEventListener('input', () => {
      ui.sectName = sName.value;
      const pq = $id('djhPlaqueLive');
      if (pq) pq.textContent = ui.sectName.trim() || '山门未定';
      const btn = $id('djhDoFoundSect');
      const silver = Number((ui.stat && ui.stat.主角 && ui.stat.主角.银两) || 0);
      const need = ui.sectPayMode === 'real' ? 50000 : 0;
      if (btn) {
        const ok = ui.sectName.trim().length >= 2 && silver >= need;
        btn.disabled = !ok;
        const stEl = btn.querySelector('strong');
        if (stEl) stEl.textContent = ui.sectName.trim().length < 2 ? '请先拟定宗门匾额' : (ui.sectPayMode === 'real' && silver < 50000 ? '盘缠尚缺（需 50 两）' : '悬匾落印 · 开宗立派');
      }
    });
    const sType = $id('djhSectType'); if (sType) sType.addEventListener('change', () => { ui.sectType = sType.value; });
    const sProv = $id('djhSectProv'); if (sProv) sProv.addEventListener('change', () => { ui.sectProv = sProv.value; });
    const sLoc = $id('djhSectLoc'); if (sLoc) sLoc.addEventListener('input', () => { ui.sectLoc = sLoc.value; });
    const sArt = $id('djhSectArt'); if (sArt) sArt.addEventListener('input', () => { ui.sectArt = sArt.value; });
    const sRule = $id('djhSectRule'); if (sRule) sRule.addEventListener('input', () => { ui.sectRule = sRule.value; });
    const sPay = $id('djhSectPayMode'); if (sPay) sPay.addEventListener('change', () => { ui.sectPayMode = sPay.value; render(); });

    const doFound = $id('djhDoFoundSect');
    if (doFound) {
      doFound.addEventListener('click', async () => {
        const cleanName = ui.sectName.trim();
        if (cleanName.length < 2) { ui.sectReceipt = '【立派未成】宗门名号须至少 2 个字。'; render(); return; }
        let msg = '';
        await mutateStat(sd => {
          const curSilver = Number((sd.主角 && sd.主角.银两) || 0);
          const cost = ui.sectPayMode === 'real' ? 50000 : 0;
          if (curSilver < cost) { msg = '【立派未成】个人盘缠不足 50 两，无法实扣置产。'; return; }
          if (cost > 0) sd.主角.银两 = curSilver - cost;
          const prov = ui.sectProv || (sd.所在 && sd.所在.州) || '襄州';
          const locName = ui.sectLoc.trim() || (sd.所在 && sd.所在.具体地点) || `${prov}山门正院`;
          const artName = ui.sectArt.trim() || (flattenArts(sd.主角.武学)[0] ? flattenArts(sd.主角.武学)[0].name : '入门武学');
          sd.主角.自建宗门 = {
            名称: cleanName,
            定位: ui.sectType || '江湖山门',
            驻地州: prov,
            驻地名: locName,
            规模: '草创',
            声望: 15,
            弟子数: 3,
            资金: cost > 0 ? 10000 : 0,
            门规: ui.sectRule.trim() || '重信守诺，护弱不欺',
            镇山武学: artName,
            核心堂主: [],
            设施: ['议事正堂']
          };
          sd.主角.势力 = cleanName;
          sd.主角.职阶 = '开山宗主';
          msg = `【开山立派落印】我于${prov}·${locName}正式立匾创立「${cleanName}」（${ui.sectType}｜镇山武学：${artName}｜门规：${sd.主角.自建宗门.门规}），已同步写入岁录变量。请于本轮正文展开开山揭匾场面，并输出 <notice_board> 开山门规令谕帖。`;
        });
        ui.sectReceipt = msg;
        if (msg.startsWith('【开山立派落印】')) recordHudAction(msg);
        render();
      });
    }

    const sendSectCmd = $id('djhSendSectCmd');
    if (sendSectCmd) {
      sendSectCmd.addEventListener('click', () => {
        sendToChat(ui.sectReceipt, false);
        $id('djhBackdrop').classList.remove('open');
      });
    }

    root.querySelectorAll('[data-sect-fund]').forEach(b => b.addEventListener('click', async () => {
      const amt = Number(b.dataset.sectFund || 0);
      let actionNote = '';
      await mutateStat(sd => {
        if (!sd.主角 || !sd.主角.自建宗门) return;
        const cur = Number(sd.主角.银两 || 0);
        if (cur < amt) { ui.sectReceipt = `个人盘缠不足 ${formatSilver(amt)}。`; return; }
        sd.主角.银两 = cur - amt;
        sd.主角.自建宗门.资金 = Number(sd.主角.自建宗门.资金 || 0) + amt;
        actionNote = `已从个人盘缠划拨 ${formatSilver(amt)} 注入「${sd.主角.自建宗门.名称}」公账，当前堂口资金 ${formatSilver(sd.主角.自建宗门.资金)}。`;
        ui.sectReceipt = actionNote;
      });
      if (actionNote) await recordHudAction(actionNote);
      render();
    }));

    root.querySelectorAll('[data-sect-build]').forEach(b => b.addEventListener('click', async () => {
      const fName = b.dataset.sectBuild;
      const fCost = Number(b.dataset.sectCost || 0);
      let actionNote = '';
      await mutateStat(sd => {
        if (!sd.主角 || !sd.主角.自建宗门) return;
        const funds = Number(sd.主角.自建宗门.资金 || 0);
        if (funds < fCost) { ui.sectReceipt = `堂口资金不足 ${formatSilver(fCost)}。`; return; }
        sd.主角.自建宗门.资金 = funds - fCost;
        const arr = Array.isArray(sd.主角.自建宗门.设施) ? sd.主角.自建宗门.设施 : ['议事正堂'];
        if (!arr.includes(fName)) arr.push(fName);
        sd.主角.自建宗门.设施 = arr;
        sd.主角.自建宗门.声望 = Number(sd.主角.自建宗门.声望 || 0) + 10;
        actionNote = `【宗门扩建】已动用堂口资金 ${formatSilver(fCost)} 修建成「${fName}」，宗门声望 +10。请于剧情中自然带出新堂口落成气象。`;
        ui.sectReceipt = actionNote;
      });
      if (actionNote) await recordHudAction(actionNote);
      render();
    }));

    const sUp = $id('djhSectUpgrade');
    if (sUp) sUp.addEventListener('click', async () => {
      let actionNote = '';
      await mutateStat(sd => {
        const sc = sd.主角 && sd.主角.自建宗门;
        if (!sc) return;
        const info = SECT_SCALE_UP[sc.规模 || '草创'];
        if (!info || Number(sc.资金 || 0) < info.cost) return;
        sc.资金 = Number(sc.资金 || 0) - info.cost;
        sc.规模 = info.next;
        sc.声望 = Number(sc.声望 || 0) + 30;
        actionNote = `【宗门晋升】「${sc.名称}」耗资 ${formatSilver(info.cost)} 正式晋升为「${info.next}」规模，名传本州！请续写宗门扩编与江湖各方反应。`;
        ui.sectReceipt = actionNote;
      });
      if (actionNote) await recordHudAction(actionNote);
      render();
    });

    const sRec = $id('djhSectRecruit');
    if (sRec) sRec.addEventListener('click', () => {
      const sc = ui.stat && ui.stat.主角 && ui.stat.主角.自建宗门;
      if (!sc) return;
      sendToChat(`【宗门招徒】我以「${sc.名称}」宗主之名在${sc.驻地州}广发招徒榜文，设考校收新弟子，请展开今日投师求学者群像并输出 <notice_board> 招徒告示帖。`, false);
      $id('djhBackdrop').classList.remove('open');
    });

    const sCou = $id('djhSectCouncil');
    if (sCou) sCou.addEventListener('click', () => {
      const sc = ui.stat && ui.stat.主角 && ui.stat.主角.自建宗门;
      if (!sc) return;
      sendToChat(`【堂口议事】我在「${sc.名称}」议事正堂召集门下弟子与管事核对月例账目、听取本州江湖动静并布置近期堂口事务。`, false);
      $id('djhBackdrop').classList.remove('open');
    });
  }

