// 绘绘遣流年 v3.0.0 — 原创脚本 2：断墨续笔（缺标签自动补全）与交稿匣（原生工具通道防截断）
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

  const isPromptOn = (ctx, id) => {
    try {
      const po = ctx?.chatCompletionSettings?.prompt_order;
      if (!Array.isArray(po) || !po.length) return false;
      const entry = po.find((x) => String(x?.character_id) === '100001') || po[po.length - 1];
      const item = (entry?.order || []).find((x) => x?.identifier === id);
      return item ? item.enabled === true : false;
    } catch (_) {
      return false;
    }
  };

  const toast = (type, msg) => {
    try {
      const t = host.toastr || window.toastr;
      if (t && typeof t[type] === 'function') t[type](msg, '绘绘遣流年');
    } catch (_) {}
  };

  const state = {
    genType: 'normal',
    userAborted: false,
    pendingManuscript: '',
    pendingAt: 0,
    continueCount: 0,
    continueChatIdx: -1,
    continueTimer: null,
    toolRegistered: false,
  };

  const clearContinueTimer = () => {
    if (state.continueTimer) {
      clearTimeout(state.continueTimer);
      state.continueTimer = null;
    }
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

  const stripFencedCode = (text) => String(text || '').replace(/```[\s\S]*?```/g, '');

  const detectTruncation = (rawText) => {
    const clean = stripFencedCode(rawText).trim();
    if (clean.length < 20) return null;

    const hasDraftOpen = /<erii_draft\b[^>]*>/i.test(clean);
    const hasDraftClose = /<\/erii_draft\s*>/i.test(clean);
    if (hasDraftOpen && !hasDraftClose) return '草稿未闭合';

    const hasContentOpen = /<content\b[^>]*>/i.test(clean);
    const hasContentClose = /<\/content\s*>/i.test(clean);
    const hasSealClose = /<\/disclaimer\s*>/i.test(clean);

    if (hasDraftClose && !hasContentOpen && !hasSealClose) return '仅输出草稿未出正文';
    if (hasContentOpen && !hasContentClose) return '正文未闭合';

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

  const triggerAutoContinue = (ctx, reason, msgIdx) => {
    if (state.continueChatIdx !== msgIdx) {
      state.continueChatIdx = msgIdx;
      state.continueCount = 0;
    }
    if (state.continueCount >= MAX_AUTO_CONTINUE) return;

    state.continueCount += 1;
    const round = state.continueCount;
    toast('info', `断墨续笔：检测到${reason}，正在自动续写（第 ${round}/${MAX_AUTO_CONTINUE} 次）。`);

    clearContinueTimer();
    state.continueTimer = setTimeout(async () => {
      state.continueTimer = null;
      if (state.userAborted) return;
      try {
        const liveCtx = getCtx();
        if (!liveCtx) return;
        if (typeof liveCtx.triggerSlash === 'function') {
          await liveCtx.triggerSlash('/continue');
        } else if (typeof liveCtx.Generate === 'function') {
          await liveCtx.Generate('continue');
        }
      } catch (err) {
        console.warn('[绘绘遣流年·断墨续笔] 自动续写触发失败：', err);
      }
    }, 450);
  };

  const onGenerationStarted = (type) => {
    clearContinueTimer();
    const norm = String(type || 'normal').toLowerCase();
    state.genType = norm;
    state.userAborted = false;
    if (norm !== 'continue') {
      state.continueCount = 0;
      state.continueChatIdx = -1;
      state.pendingManuscript = '';
    }
  };

  const onGenerationStopped = () => {
    clearContinueTimer();
    state.userAborted = true;
    state.pendingManuscript = '';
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

    // 2) 断墨续笔检查：仅在开启开关、未手动中止、且为常规/续写生成时生效
    if (state.userAborted) return;
    if (!isPromptOn(ctx, AUTOCONT_PROMPT_ID)) return;
    if (state.genType === 'quiet' || state.genType === 'impersonate') return;

    setTimeout(() => {
      if (state.userAborted) return;
      const liveCtx = getCtx();
      if (!liveCtx) return;
      const found = findLatestAssistantFloor(liveCtx);
      if (!found) return;
      const reason = detectTruncation(found.msg.mes);
      if (reason) {
        triggerAutoContinue(liveCtx, reason, found.idx);
      }
    }, 420);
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

  host[SLOT] = {
    version: '3.0.0',
    toolRegistered: state.toolRegistered,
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
