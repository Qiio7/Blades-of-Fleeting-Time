// 绘绘遣流年 v3.1.1 — 原创脚本 2：断墨续笔（缺标签自动补全·抗 MVU 额外分析抢跑）与交稿匣（原生工具通道防截断）
// 使用 SillyTavern 官方事件与 registerFunctionTool（stealth: true）实现，不覆写 fetch，不与面板内置守卫冲突。
(() => {
  'use strict';

  const host = typeof window !== 'undefined' ? (window.parent || window) : null;
  if (!host) return;

  const SLOT = '__ERII_DJQLN_DELIVERY_V1__';
  if (typeof host[SLOT]?.dispose === 'function') {
    try { host[SLOT].dispose(); } catch (_) {}
  }

  const getST = () => (typeof SillyTavern !== 'undefined' ? SillyTavern : host.SillyTavern);
  const getCtx = () => {
    try { return getST()?.getContext?.() || null; } catch (_) { return null; }
  };

  const DELIVERY_PROMPT_ID = 'djqln_delivery_box';
  const AUTOCONT_PROMPT_ID = 'djqln_auto_continue';
  const TOOL_NAME = 'erii_submit_manuscript';
  const MAX_AUTO_CONTINUE = 2;
  const DEFAULT_CHECK_DELAY_MS = 900;
  const MVU_THROTTLE_DELAY_MS = 3100;
  const QUIET_RESUME_DELAY_MS = 650;
  const BUSY_POLL_INTERVAL_MS = 600;
  const BUSY_MAX_WAIT_MS = 60000;
  const MAIN_GEN_TYPES = new Set(['normal', 'regenerate', 'swipe', 'continue']);

  const checkOrderEnabled = (presetObj, id) => {
    const po = presetObj?.prompt_order;
    if (!Array.isArray(po) || !po.length) return undefined;
    const entry = po.find((x) => String(x?.character_id) === '100001') || po[po.length - 1] || po[0];
    if (!Array.isArray(entry?.order)) return undefined;
    const item = entry.order.find((x) => x?.identifier === id);
    return item ? item.enabled === true : undefined;
  };

  const checkPromptsEnabled = (presetObj, id) => {
    const prompts = presetObj?.prompts;
    if (!Array.isArray(prompts) || !prompts.length) return undefined;
    const item = prompts.find((p) => (p?.id ?? p?.identifier) === id);
    return item ? item.enabled === true : undefined;
  };

  // 三层兜底开关探测：getPreset('in_use') -> ctx.chatCompletionSettings / host.oai_settings 的 prompt_order -> prompts
  const isPromptOn = (ctx, id) => {
    try {
      const presetFns = [];
      if (typeof getPreset === 'function') presetFns.push(getPreset);
      if (typeof host.getPreset === 'function' && host.getPreset !== getPreset) presetFns.push(host.getPreset);
      for (const fn of presetFns) {
        try {
          const p = fn('in_use');
          if (!p) continue;
          const byOrder = checkOrderEnabled(p, id);
          if (byOrder !== undefined) return byOrder;
          const byPrompts = checkPromptsEnabled(p, id);
          if (byPrompts !== undefined) return byPrompts;
        } catch (_) {}
      }

      const settingsList = [ctx?.chatCompletionSettings, host?.oai_settings].filter(Boolean);
      for (const s of settingsList) {
        const byOrder = checkOrderEnabled(s, id);
        if (byOrder !== undefined) return byOrder;
      }
      for (const s of settingsList) {
        const byPrompts = checkPromptsEnabled(s, id);
        if (byPrompts !== undefined) return byPrompts;
      }
    } catch (_) {}
    return false;
  };

  const toast = (type, msg) => {
    try {
      const t = host.toastr || window.toastr;
      if (t && typeof t[type] === 'function') t[type](msg, '绘绘遣流年');
    } catch (_) {}
  };

  const state = {
    genType: 'normal',
    userStopped: false,
    quietBusy: false,
    quietStartedAt: 0,
    activeMain: null,
    pendingContinue: null,
    pendingManuscript: '',
    pendingAt: 0,
    chain: null,
    continueTimer: null,
    serial: 0,
    toolRegistered: false,
  };

  const clearContinueTimer = () => {
    if (state.continueTimer != null) {
      clearTimeout(state.continueTimer);
      state.continueTimer = null;
    }
  };

  const resetAllContinueState = () => {
    clearContinueTimer();
    state.serial += 1;
    state.quietBusy = false;
    state.quietStartedAt = 0;
    state.activeMain = null;
    state.pendingContinue = null;
    state.pendingManuscript = '';
    state.pendingAt = 0;
    state.chain = null;
    state.userStopped = false;
  };

  const isDeliveryBoxActive = () => {
    const ctx = getCtx();
    if (!ctx) return false;
    if (!isPromptOn(ctx, DELIVERY_PROMPT_ID)) return false;
    if (ctx.groupId != null) return false;
    if (state.genType === 'continue' || state.genType === 'quiet' || state.genType === 'impersonate') {
      return false;
    }
    return true;
  };

  const stripCode = (text) =>
    String(text || '')
      .replace(/```[\s\S]*?(?:```|$)/g, '')
      .replace(/`[^`\r\n]*`/g, '');

  const tagBalance = (text, tagName) => {
    const re = new RegExp(`<(\\/?)${tagName}\\b[^>]*>`, 'gi');
    const tags = [...String(text || '').matchAll(re)];
    if (!tags.length) return { matched: false, unclosed: false };
    let depth = 0;
    for (const tag of tags) {
      depth = tag[1] ? Math.max(0, depth - 1) : depth + 1;
    }
    return { matched: true, unclosed: depth > 0 };
  };

  const detectTruncation = (rawText) => {
    const clean = stripCode(rawText).trim();
    if (clean.length < 10) return null;
    if (/^\s*\{/.test(clean)) return null;

    // 1) 草稿块开了未闭合
    const draftState = tagBalance(clean, 'erii_draft');
    if (draftState.matched && draftState.unclosed) {
      return { reason: '草稿未闭合', mvuCut: false };
    }

    // 2) 剥离已闭合的 <erii_draft>...</erii_draft>，避免草稿内提及 <content> 造成误判
    const hadClosedDraft = draftState.matched && /<\/erii_draft\s*>/i.test(clean);
    let bodyText = clean.replace(/<erii_draft\b[^>]*>[\s\S]*?<\/erii_draft\s*>/gi, '');

    // 3) 时空页眉开了未闭合
    const sceneState = tagBalance(bodyText, 'scene_card');
    if (sceneState.matched && sceneState.unclosed) {
      return { reason: '时空页眉未闭合', mvuCut: false };
    }

    // 4) 剥离已闭合的 <scene_card>...</scene_card>
    const hadClosedScene = sceneState.matched && /<\/scene_card\s*>/i.test(bodyText);
    bodyText = bodyText.replace(/<scene_card\b[^>]*>[\s\S]*?<\/scene_card\s*>/gi, '');

    // 5) 正文 <content> 未闭合
    const contentState = tagBalance(bodyText, 'content');
    if (contentState.matched && contentState.unclosed) {
      return { reason: '正文未闭合', mvuCut: false };
    }

    // 6) 正文已闭合但 <UpdateVariable> 未闭合（避开 MagVarUpdate 3000ms 节流）
    if (contentState.matched && !contentState.unclosed) {
      const mvuState = tagBalance(bodyText, 'UpdateVariable');
      if (mvuState.matched && mvuState.unclosed) {
        return { reason: '变量更新块未闭合', mvuCut: true };
      }
      return null;
    }

    // 7) 仅有草稿或页眉但未输出 <content> 且未收尾完成印记
    if ((hadClosedDraft || hadClosedScene) && !/<\/disclaimer\s*>/i.test(bodyText)) {
      return { reason: '仅输出草稿或页眉未出正文', mvuCut: false };
    }

    return null;
  };

  const findLatestAssistantFloor = (ctx) => {
    const chat = ctx?.chat;
    if (!Array.isArray(chat) || !chat.length) return null;
    for (let i = chat.length - 1; i >= 0; i--) {
      const msg = chat[i];
      if (!msg || msg.is_system) continue;
      if (msg.is_user) return null;
      return { idx: i, msg };
    }
    return null;
  };

  const hasUserDraft = (liveCtx) => {
    try {
      if (typeof liveCtx?.substituteParams === 'function') {
        if (String(liveCtx.substituteParams('{{input}}') || '').trim()) return true;
      }
    } catch (_) {}
    try {
      const ta = host.document?.getElementById?.('send_textarea');
      if (ta && String(ta.value || '').trim()) return true;
    } catch (_) {}
    return false;
  };

  const isHostBusy = (liveCtx) => {
    if (state.quietBusy) return true;
    try {
      const sp = liveCtx?.streamingProcessor;
      if (sp && sp.isFinished === false && !sp.isStopped) return true;
    } catch (_) {}
    try {
      const stopEl = host.document?.getElementById?.('mes_stop');
      if (stopEl) {
        const cs = typeof host.getComputedStyle === 'function' ? host.getComputedStyle(stopEl) : null;
        if (cs) {
          if (cs.display !== 'none' && cs.visibility !== 'hidden') return true;
        } else if (stopEl.offsetParent !== null && stopEl.offsetParent !== undefined) {
          return true;
        }
      }
    } catch (_) {}
    return false;
  };

  const invokeContinue = async (liveCtx) => {
    if (typeof liveCtx?.generate === 'function') {
      await liveCtx.generate('continue', { automatic_trigger: true });
      return 'ctx.generate';
    }
    if (typeof triggerSlash === 'function') {
      await triggerSlash('/continue');
      return 'triggerSlash';
    }
    if (typeof host.triggerSlash === 'function') {
      await host.triggerSlash('/continue');
      return 'host.triggerSlash';
    }
    if (typeof liveCtx?.executeSlashCommandsWithOptions === 'function') {
      await liveCtx.executeSlashCommandsWithOptions('/continue');
      return 'executeSlashCommandsWithOptions';
    }
    const btn = host.document?.getElementById?.('option_continue');
    if (btn && typeof btn.click === 'function') {
      btn.click();
      return 'option_continue';
    }
    throw new Error('未找到可用的酒馆续写接口');
  };

  const applyPendingManuscript = async (ctx) => {
    if (!state.pendingManuscript) return false;
    const text = state.pendingManuscript;
    const age = Date.now() - state.pendingAt;
    if (age > 180000) {
      state.pendingManuscript = '';
      return false;
    }

    const found = findLatestAssistantFloor(ctx);
    if (!found) return false;

    const { idx, msg } = found;
    const cur = String(msg.mes || '').trim();
    // 仅在普通回复为空、占位符（如 ...）或明显未写入完整正文时由交稿匣回填，避免重复覆盖
    const isEmptyOrStub = !cur || cur === '...' || cur === '…' || (cur.length < 40 && !cur.includes('<content'));
    if (!isEmptyOrStub) {
      state.pendingManuscript = '';
      return false;
    }

    state.pendingManuscript = '';
    msg.mes = text;
    if (Array.isArray(msg.swipes) && typeof msg.swipe_id === 'number' && msg.swipe_id >= 0 && msg.swipe_id < msg.swipes.length) {
      msg.swipes[msg.swipe_id] = text;
    }

    try {
      if (typeof ctx.updateMessageBlock === 'function') {
        ctx.updateMessageBlock(idx, msg);
      }
    } catch (_) {}

    try {
      if (typeof ctx.saveChat === 'function') {
        await ctx.saveChat();
      }
    } catch (_) {}

    try {
      const updEv = ctx.eventTypes?.MESSAGE_UPDATED;
      if (updEv && typeof ctx.eventSource?.emit === 'function') {
        await ctx.eventSource.emit(updEv, idx);
      }
    } catch (_) {}

    toast('success', `交稿匣已无感收稿并写入正文（${text.length} 字）。`);
    return true;
  };

  const getChatId = (ctx) => {
    try {
      const st = getST();
      if (typeof st?.getCurrentChatId === 'function') return st.getCurrentChatId();
      if (typeof ctx?.getCurrentChatId === 'function') return ctx.getCurrentChatId();
      return ctx?.chatId ?? null;
    } catch (_) {
      return null;
    }
  };

  const scheduleDispatch = (delayMs) => {
    clearContinueTimer();
    state.continueTimer = setTimeout(() => {
      state.continueTimer = null;
      dispatchPendingContinue();
    }, Math.max(0, delayMs));
  };

  const dispatchPendingContinue = async () => {
    const pc = state.pendingContinue;
    if (!pc) return;
    if (state.userStopped || pc.serial !== state.serial) {
      state.pendingContinue = null;
      return;
    }

    const liveCtx = getCtx();
    if (!liveCtx || liveCtx.groupId != null || !isPromptOn(liveCtx, AUTOCONT_PROMPT_ID)) {
      state.pendingContinue = null;
      return;
    }

    if (liveCtx.chat !== pc.run.chat || getChatId(liveCtx) !== pc.run.chatId) {
      state.pendingContinue = null;
      state.chain = null;
      return;
    }

    // 仍在等待初始延迟（如 MVU 3100ms 节流窗口）
    const waitLeft = pc.notBefore - Date.now();
    if (waitLeft > 0) {
      scheduleDispatch(waitLeft);
      return;
    }

    // 若 MVU 额外分析（quiet）或宿主生成通道仍忙，排队等待释放后再补续
    if (isHostBusy(liveCtx)) {
      if (Date.now() - pc.queuedAt >= BUSY_MAX_WAIT_MS) {
        state.pendingContinue = null;
        state.chain = null;
        toast('warning', '断墨续笔：等待后台解析超时（60 秒），已停止自动续写，请手动点继续。');
        return;
      }
      if (!pc.notifiedWait) {
        pc.notifiedWait = true;
        toast('info', `断墨续笔：检测到${pc.reason}，等待后台解析结束后自动续写……`);
      }
      scheduleDispatch(BUSY_POLL_INTERVAL_MS);
      return;
    }

    const found = findLatestAssistantFloor(liveCtx);
    if (!found) {
      state.pendingContinue = null;
      state.chain = null;
      return;
    }
    const { msg } = found;
    // 确保本轮确有新增或变动（防止无进展死循环）
    if (msg === pc.run.prevMsg && msg.mes === pc.run.prevText && msg.swipe_id === pc.run.prevSwipe) {
      state.pendingContinue = null;
      return;
    }

    if (hasUserDraft(liveCtx)) {
      state.pendingContinue = null;
      state.chain = null;
      return;
    }

    const curCheck = detectTruncation(msg.mes);
    if (!curCheck) {
      state.pendingContinue = null;
      state.chain = null;
      return;
    }

    // 复核时若新发现为 mvuCut，补足 3100ms 节流避让
    if (curCheck.mvuCut && !pc.mvuCut) {
      pc.mvuCut = true;
      pc.reason = curCheck.reason;
      const target = pc.endedAt + MVU_THROTTLE_DELAY_MS;
      if (target > Date.now()) {
        pc.notBefore = target;
        scheduleDispatch(target - Date.now());
        return;
      }
    }

    if (!state.chain || state.chain.message !== msg || state.chain.swipe !== msg.swipe_id) {
      state.chain = { message: msg, swipe: msg.swipe_id, count: 0 };
    }
    if (state.chain.count >= MAX_AUTO_CONTINUE) {
      state.pendingContinue = null;
      state.chain = null;
      toast('warning', `断墨续笔：${curCheck.reason}，已达自动续写 ${MAX_AUTO_CONTINUE} 次上限，请手动检查该楼层。`);
      return;
    }

    state.chain.count += 1;
    const round = state.chain.count;
    state.pendingContinue = null;
    toast('info', `断墨续笔：检测到${curCheck.reason}，正在自动续写（第 ${round}/${MAX_AUTO_CONTINUE} 次）。`);

    try {
      await invokeContinue(liveCtx);
    } catch (err) {
      state.pendingContinue = null;
      state.chain = null;
      console.warn('[绘绘遣流年·断墨续笔] 自动续写触发失败：', err);
      toast('warning', `断墨续笔未能发出续写：${err?.message || err}`);
    }
  };

  const onGenerationStarted = (type, _options, dryRun) => {
    if (dryRun) return;
    const norm = String(type || 'normal').toLowerCase();

    // 彻底隔离 MVU 额外模型触发的 quiet 生成：只暂停倒计时，绝不清空待续写任务/serial/chain/activeMain
    if (norm === 'quiet') {
      state.quietBusy = true;
      state.quietStartedAt = Date.now();
      clearContinueTimer();
      return;
    }

    if (!MAIN_GEN_TYPES.has(norm)) {
      clearContinueTimer();
      state.pendingContinue = null;
      state.activeMain = null;
      state.chain = null;
      return;
    }

    clearContinueTimer();
    state.serial += 1;
    state.genType = norm;
    state.userStopped = false;
    state.pendingContinue = null;
    if (norm !== 'continue') {
      state.chain = null;
      state.pendingManuscript = '';
      state.pendingAt = 0;
    }

    const ctx = getCtx();
    const last = ctx?.chat?.at ? ctx.chat.at(-1) : (Array.isArray(ctx?.chat) ? ctx.chat[ctx.chat.length - 1] : null);
    state.activeMain = {
      serial: state.serial,
      type: norm,
      chat: ctx?.chat || null,
      chatId: getChatId(ctx),
      prevMsg: last || null,
      prevText: last?.mes,
      prevSwipe: last?.swipe_id,
    };
  };

  const onGenerationStopped = () => {
    // 若仅是后台 quiet（MVU 额外分析）被中止，不阻断主楼待续写任务
    if (state.quietBusy && !state.activeMain) {
      state.quietBusy = false;
      state.quietStartedAt = 0;
      if (state.pendingContinue) {
        scheduleDispatch(Math.max(QUIET_RESUME_DELAY_MS, state.pendingContinue.notBefore - Date.now()));
      }
      return;
    }

    clearContinueTimer();
    state.userStopped = true;
    state.activeMain = null;
    state.pendingContinue = null;
    state.pendingManuscript = '';
    state.pendingAt = 0;
    state.chain = null;
  };

  const onChatChanged = () => {
    resetAllContinueState();
  };

  const onGenerationEnded = async () => {
    const ctx = getCtx();
    if (!ctx) return;

    // 1) 若本轮通过交稿匣收到了整页手稿，先回填到消息气泡
    if (state.pendingManuscript) {
      const applied = await applyPendingManuscript(ctx);
      if (!applied && state.pendingManuscript) {
        setTimeout(() => {
          const laterCtx = getCtx();
          if (laterCtx) applyPendingManuscript(laterCtx);
        }, 260);
      }
    }

    // 2) 若结束的是 MVU 额外分析（quiet），释放忙标记并恢复此前排队的断墨续写
    if (state.quietBusy && !state.activeMain) {
      state.quietBusy = false;
      state.quietStartedAt = 0;
      if (state.pendingContinue && !state.userStopped) {
        scheduleDispatch(Math.max(QUIET_RESUME_DELAY_MS, state.pendingContinue.notBefore - Date.now()));
      }
      return;
    }

    // 3) 处理主生成结束后的断墨检测与排队
    const run = state.activeMain;
    state.activeMain = null;
    if (!run) return;
    if (state.userStopped) return;
    if (ctx.groupId != null) return;
    if (!isPromptOn(ctx, AUTOCONT_PROMPT_ID)) return;

    const stream = ctx?.streamingProcessor;
    if (stream && (stream.isStopped || stream.abortController?.signal?.aborted)) {
      state.chain = null;
      return;
    }

    const found = findLatestAssistantFloor(ctx);
    const endedAt = Date.now();
    const preCheck = found ? detectTruncation(found.msg.mes) : null;
    const delayMs = preCheck?.mvuCut ? MVU_THROTTLE_DELAY_MS : DEFAULT_CHECK_DELAY_MS;

    state.pendingContinue = {
      serial: run.serial,
      run,
      reason: preCheck?.reason || '回复未完整闭合',
      mvuCut: Boolean(preCheck?.mvuCut),
      endedAt,
      notBefore: endedAt + delayMs,
      queuedAt: endedAt,
      notifiedWait: false,
    };

    scheduleDispatch(delayMs);
  };

  const onMessageReceived = async () => {
    if (!state.pendingManuscript) return;
    const ctx = getCtx();
    if (!ctx) return;
    await applyPendingManuscript(ctx);
  };

  const initCtx = getCtx();
  const evSrc = initCtx?.eventSource;
  const evTypes = initCtx?.eventTypes;
  if (!evSrc || !evTypes) return;

  // 注册 SillyTavern 原生工具（stealth: true 避免触发冗余二轮生成；shouldRegister 按开关动态显隐）
  try {
    if (typeof initCtx.registerFunctionTool === 'function') {
      try { initCtx.unregisterFunctionTool?.(TOOL_NAME); } catch (_) {}
      initCtx.registerFunctionTool({
        name: TOOL_NAME,
        displayName: '绘梨衣交稿匣',
        description: '将本轮完整、带齐所有约定标签的整页手稿一次性交付至书斋交稿匣，提交后普通回复留空。',
        parameters: {
          $schema: 'http://json-schema.org/draft-04/schema#',
          type: 'object',
          properties: {
            manuscript: {
              type: 'string',
              description: '本轮完整带标签手稿（按本轮输出清单顺序，包含草稿、页眉、正文、必要变量更新及完成印记）。',
            },
          },
          required: ['manuscript'],
        },
        action: async ({ manuscript } = {}) => {
          if (typeof manuscript === 'string' && manuscript.trim()) {
            state.pendingManuscript = manuscript.trim();
            state.pendingAt = Date.now();
            return '已收稿。';
          }
          return '手稿为空，请直接输出完整正文。';
        },
        formatMessage: () => '绘梨衣正在将本页手稿放入交稿匣……',
        shouldRegister: isDeliveryBoxActive,
        stealth: true,
      });
      state.toolRegistered = true;
    }
  } catch (err) {
    console.warn('[绘绘遣流年·交稿匣] 注册原生工具失败，保留常规文本输出：', err);
  }

  const bound = [];
  const bind = (ev, fn) => {
    if (!ev) return;
    evSrc.on(ev, fn);
    bound.push([ev, fn]);
  };

  bind(evTypes.GENERATION_STARTED, onGenerationStarted);
  bind(evTypes.GENERATION_STOPPED, onGenerationStopped);
  bind(evTypes.GENERATION_ENDED, onGenerationEnded);
  bind(evTypes.MESSAGE_RECEIVED, onMessageReceived);
  bind(evTypes.CHAT_CHANGED, onChatChanged);

  host[SLOT] = {
    version: '3.1.1',
    toolRegistered: state.toolRegistered,
    detectTruncation,
    isPromptOn,
    invokeContinue,
    dispose() {
      clearContinueTimer();
      for (const [ev, fn] of bound) {
        try { evSrc.removeListener?.(ev, fn); } catch (_) {}
        try { evSrc.off?.(ev, fn); } catch (_) {}
      }
      if (state.toolRegistered) {
        try { getCtx()?.unregisterFunctionTool?.(TOOL_NAME); } catch (_) {}
      }
      try { delete host[SLOT]; } catch (_) {}
    },
  };
})();
