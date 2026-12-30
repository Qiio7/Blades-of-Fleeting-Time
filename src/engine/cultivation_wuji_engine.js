/**
 * 《刀剑遣流年》Engine 05 · 纯悟机研武、高境悟机提速与自创武学/运劲/玄经结算引擎（Pure Wuji & Custom Art Engine）
 * 核心铁律（修为管真气底盘，领悟度管招式悟性，两者各自精进）：
 *  - 纯悟机破招（按传承前辈写到哪一层分阶，无道传故入道一律 36）：
 *    拙→灵 3｜灵→意 8(蕴意/心传)/12(馆/山/脉/朝)｜意→心 15(心传)/20(蕴意)/24(馆/山/脉/朝)｜心→道 统一 36。
 *  - 自创常规武学（悟机消耗不变，按传承设境界与武学底子门槛，高阶初成降一档不一步送满，耗气回归写实 5~8）：
 *    馆/山 5 悟机→灵（二生+1灵）｜脉/朝 12 悟机→灵（五生+1灵）｜蕴意 20 悟机→灵（七生+2意）｜心传 36 悟机→意（八生圆满/玄门+2意1心）。
 *  - 自创运劲法门（无品级）：耗 18 份悟机 → 初成入「灵」（门槛：六生圆满或七生以上 + 至少 1 门武学达「意」）。
 *  - 自创《玄经》：耗 42 份悟机 → 初成即入「意」（门槛：八生圆满或玄门以上 + 至少 3 门达「意」且 1 门达「心」 + 已有运劲法门底子 + 必填真实偏性/修习代价）。
 *  - 悟机契机与高境提速：仅认 AI 显式输出的 <悟机契机> 标签，基础概率（全档 +3%）：25% / 35% / 48% / 68%；
 *    随主角境界提升阶梯提速：六~七生 +8%（保底 4）、八生 +15%（保底 4，高档 20% 双倍）、玄一~天楼 +22%（保底 3，高档 30% 双倍）。
 *  - 待报突破：玩家在流年匣落印破招或自创后，发送前注入 <engine_pending_proficiency>，AI 演出 <proficiency_panel> 后自动清空。
 */
(function (rootScope) {
  'use strict';

  const WUJI_COST = Object.freeze({ '拙': 3, '灵': 8, '意': 15, '心': 36 });
  const NEXT_PROF = Object.freeze({ '拙': '灵', '灵': '意', '意': '心', '心': '道' });
  const PROF_RANK = Object.freeze({ '拙': 0, '灵': 1, '意': 2, '心': 3, '道': 4 });
  const LINEAGE_BREAK_COST = Object.freeze({
    '拙': { '馆传': 3, '山传': 3, '脉传': 3, '朝传': 3, '蕴意': 3, '心传': 3, '运劲': 3, '玄经': 3 },
    '灵': { '馆传': 12, '山传': 12, '脉传': 12, '朝传': 12, '蕴意': 8, '心传': 8, '运劲': 8, '玄经': 8 },
    '意': { '馆传': 24, '山传': 24, '脉传': 24, '朝传': 24, '蕴意': 20, '心传': 15, '运劲': 15, '玄经': 15 },
    '心': { '馆传': 36, '山传': 36, '脉传': 36, '朝传': 36, '蕴意': 36, '心传': 36, '运劲': 36, '玄经': 36 },
  });
  function getBreakthroughWujiCost(curProf, lineage, cat) {
    const row = LINEAGE_BREAK_COST[curProf];
    if (!row) return WUJI_COST[curProf] || 0;
    if (cat === '运劲与玄经' || lineage === '运劲' || lineage === '玄经') return WUJI_COST[curProf] || 0;
    const key = String(lineage || '').trim();
    return row[key] != null ? row[key] : (WUJI_COST[curProf] || 0);
  }
  const CREATE_ART_TIERS = Object.freeze({
    '馆传': { cost: 5, initProf: '灵', qiCost: 14, minRealm: 2, needFull: false, needLing: 1, needYi: 0, needXin: 0 },
    '山传': { cost: 5, initProf: '灵', qiCost: 14, minRealm: 2, needFull: false, needLing: 1, needYi: 0, needXin: 0 },
    '脉传': { cost: 12, initProf: '灵', qiCost: 14, minRealm: 5, needFull: false, needLing: 1, needYi: 0, needXin: 0 },
    '朝传': { cost: 12, initProf: '灵', qiCost: 14, minRealm: 5, needFull: false, needLing: 1, needYi: 0, needXin: 0 },
    '蕴意': { cost: 20, initProf: '灵', qiCost: 14, minRealm: 7, needFull: false, needLing: 0, needYi: 2, needXin: 0 },
    '心传': { cost: 36, initProf: '意', qiCost: 14, minRealm: 8, needFull: true, needLing: 0, needYi: 2, needXin: 1 },
  });
  const CUSTOM_YUNJIN_COST = 18;
  const CUSTOM_XUANJING_COST = 42;
  const OPP_CHANCE = Object.freeze({
    '偶有所得': 0.25,
    '水到渠成': 0.35,
    '生死磨砺': 0.48,
    '玄境观澜': 0.68,
  });
  const PITY_LIMIT = 5;

  // ── 整桩实绩破境引擎配置（B 整桩打底 + C 小阶静默/大境立意叩关 + A 演武笺兜底与单日限桩）──
  const REALM_SHORT_NAMES = Object.freeze([
    '未开脉', '一生', '二生', '三生', '四生', '五生', '六生', '七生', '八生',
    '玄一', '玄二', '玄三', '天楼',
  ]);
  const MILESTONE_CFG = Object.freeze({
    stakesByRealm: Object.freeze({
      0: 2,
      1: 2, 2: 2, 3: 2,
      4: 3, 5: 3, 6: 3,
      7: 4, 8: 4,
      9: 2, 10: 2, 11: 2,
      12: 0,
    }),
    sameDayCombatCap: 1,
  });
  const HUOHOU_CFG = MILESTONE_CFG;

  function getNeededStakes(rIdx) {
    const r = Math.max(0, Math.min(12, Number(rIdx) || 0));
    return MILESTONE_CFG.stakesByRealm[r] != null ? MILESTONE_CFG.stakesByRealm[r] : 3;
  }

  function getDateKey(ts) {
    if (!ts || typeof ts !== 'object') return '';
    const yr = Math.max(1, Number(ts.年) || 1);
    const mo = Math.max(1, Math.min(12, Number(ts.月) || 1));
    const dy = Math.max(1, Math.min(30, Number(ts.日) || 1));
    return `${yr}-${mo}-${dy}`;
  }

  function parseChineseRealmIdx(text) {
    const s = String(text || '');
    if (!s) return null;
    const patterns = [
      [12, /天楼/],
      [11, /玄三|谒阙/],
      [10, /玄二|抟身/],
      [9, /玄一|缁衣/],
      [8, /八生/],
      [7, /七生/],
      [6, /六生/],
      [5, /五生/],
      [4, /四生/],
      [3, /三生/],
      [2, /二生/],
      [1, /一生/],
      [0, /未开脉|凡俗/],
    ];
    let best = null;
    for (const [idx, re] of patterns) {
      if (re.test(s)) {
        best = best === null ? idx : Math.max(best, idx);
      }
    }
    return best;
  }

  /**
   * 兜底解析正文 <combat_panel> 演武笺：即使模型单轮打完忘记切换 /交锋/是否交锋，
   * 仍可准确抓出本场实战与 [敌方|...] 中的敌方最高境界。
   */
  function parseCombatPanelFromText(aiText) {
    const txt = String(aiText || '');
    const m = txt.match(/<combat_panel\b[^>]*>([\s\S]*?)<\/combat_panel\s*>/i);
    if (!m) return { found: false, foeMaxRealm: null, isSpar: false };
    const body = m[1].replace(/［/g, '[').replace(/］/g, ']').replace(/｜/g, '|');
    let foeMaxRealm = null;
    const foeLineM = body.match(/\[\s*(?:敌方|对手|敌手)\s*\|([^\]]+)\]/);
    if (foeLineM) {
      foeMaxRealm = parseChineseRealmIdx(foeLineM[1]);
    } else {
      const bothM = body.match(/\[\s*(?:交锋双方|交战双方|参战双方|双方|对阵)\s*\|([^\]]+)\]/);
      if (bothM) {
        const sides = bothM[1].split(/\s*(?:×|✕|✖|vs\.?|VS\.?|对阵)\s*/);
        if (sides.length >= 2) foeMaxRealm = parseChineseRealmIdx(sides.slice(1).join(' '));
      }
    }
    const isSpar = /切磋|点到为止|演武比试|论道过招|切磋论道/.test(body);
    return { found: true, foeMaxRealm, isSpar };
  }

  function createCombatAcc() {
    return { active: false, foeMaxRealm: null, totalHpDrop: 0, totalQiDrop: 0, anyRealCombat: false };
  }

  function resetCombatAcc(acc) {
    if (!acc || typeof acc !== 'object') return;
    acc.active = false;
    acc.foeMaxRealm = null;
    acc.totalHpDrop = 0;
    acc.totalQiDrop = 0;
    acc.anyRealCombat = false;
  }

  function hasHeavyInjuryOrPoison(hero) {
    const injs = Array.isArray(hero && hero.伤势) ? hero.伤势.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
    return injs.some(ij => /重伤|危殆|内伤|经脉|毒|蛊/.test(String((ij && (ij.严重度 || ij.类型 || ij.名称)) || ij)));
  }

  function detectFoeMaxRealm(statData) {
    const npcs = (statData && statData.人物 && typeof statData.人物 === 'object') ? statData.人物 : {};
    const cf = (statData && statData.交锋) || {};
    const heroName = String((statData && statData.主角 && statData.主角.姓名) || '').trim();
    const parts = Array.isArray(cf.参战方) ? cf.参战方 : [];
    let best = null;
    for (const part of parts) {
      if (!part) continue;
      if (typeof part === 'object' && part.境界 && Number.isFinite(Number(part.境界.境))) {
        const pname = String(part.姓名 || '').trim();
        if (pname && pname === heroName) continue;
        best = best === null ? Number(part.境界.境) : Math.max(best, Number(part.境界.境));
        continue;
      }
      const nm = String(typeof part === 'string' ? part : (part.姓名 || '')).trim();
      if (!nm || nm === heroName) continue;
      const npc = npcs[nm];
      if (npc && npc.境界 && Number.isFinite(Number(npc.境界.境))) {
        best = best === null ? Number(npc.境界.境) : Math.max(best, Number(npc.境界.境));
      }
    }
    if (best !== null) return best;
    for (const [nm, npc] of Object.entries(npcs)) {
      if (nm === '$meta' || !npc || typeof npc !== 'object') continue;
      if (npc.在场 !== true || npc.生死 === '已死') continue;
      const rel = String(npc.客观关系 || '');
      if (/敌|仇|凶|匪|贼|杀|魔|对手/.test(rel) && npc.境界 && Number.isFinite(Number(npc.境界.境))) {
        best = best === null ? Number(npc.境界.境) : Math.max(best, Number(npc.境界.境));
      }
    }
    return best;
  }

  function ensureBreakthroughObj(statData) {
    statData.主角 = statData.主角 || {};
    statData.主角.破境 = statData.主角.破境 || { 下一目标: '', 目标条件: [] };
    const bt = statData.主角.破境;
    if (!Number.isFinite(Number(bt.气脉积淀))) bt.气脉积淀 = 0;
    if (!Number.isFinite(Number(bt.实绩计数))) bt.实绩计数 = 0;
    if (typeof bt.末次真战日 !== 'string') bt.末次真战日 = '';
    if (typeof bt.立意叩关 !== 'boolean') bt.立意叩关 = Boolean(bt.立意叩关);
    if (!Number.isFinite(Number(bt.虐菜累计))) bt.虐菜累计 = 0;
    if (!Number.isFinite(Number(bt.调息累计))) bt.调息累计 = 0;
    if (typeof bt.待演破境 !== 'string') bt.待演破境 = '';
    return bt;
  }

  function syncMilestoneVisual(bt, rIdx, merClean) {
    const need = getNeededStakes(rIdx);
    if (need <= 0) {
      bt.气脉积淀 = 100;
      return;
    }
    const cnt = Math.max(0, Number(bt.实绩计数) || 0);
    const pct = Math.round((cnt / need) * 100);
    bt.气脉积淀 = merClean ? Math.min(100, pct) : Math.min(99, pct);
  }

  /**
   * 老存档一次性温和折算：仅当从未写入过 实绩计数 且旧档已有气脉积淀或圆满已完成目标时按比例保留进度。
   */
  function migrateLegacyProgressIfNeeded(statData, prevSnap) {
    const p = statData && statData.主角;
    if (!p) return false;
    const b = p.境界 || {};
    const bt = ensureBreakthroughObj(statData);
    const rIdx = Math.max(0, Math.min(12, Number(b.境) || 0));
    const stage = String(b.阶段 || (rIdx === 0 ? '无' : '初入'));
    const need = getNeededStakes(rIdx);
    if (need <= 0 || Number(bt.实绩计数) > 0) return false;
    const missingField = prevSnap ? (prevSnap.hasMilestoneField === false) : !Object.prototype.hasOwnProperty.call(bt, '实绩计数');
    if (!missingField) return false;
    const oldPct = Math.max(0, Math.min(100, Number(bt.气脉积淀) || 0));
    const hasDoneGoal = stage === '圆满' && Array.isArray(bt.目标条件) && bt.目标条件.some(g => g && g.状态 === '已完成');
    if (hasDoneGoal || oldPct >= 95) {
      bt.实绩计数 = need;
      return true;
    }
    if (oldPct > 0) {
      const converted = Math.min(need, Math.max(1, Math.floor((oldPct / 100) * need)));
      bt.实绩计数 = converted;
      return true;
    }
    if (stage === '圆满' && prevSnap && prevSnap.hasHuohouField === false && rIdx >= 1 && rIdx <= 11) {
      bt.实绩计数 = Math.max(1, need - 1);
      return true;
    }
    return false;
  }

  /**
   * 捕获本轮发送前快照（纯只读），用于结算整桩实绩真实状态差。
   */
  function captureRealmTurnSnapshot(statData) {
    const p = (statData && statData.主角) || {};
    const b = p.境界 || {};
    const cf = (statData && statData.交锋) || {};
    const plot = (statData && statData.江湖 && statData.江湖.剧情线) || {};
    const donePlots = Array.isArray(plot.已完成)
      ? plot.已完成.filter(x => x && x !== '$__META_EXTENSIBLE__$').length
      : 0;
    const bt = p.破境 && typeof p.破境 === 'object' ? p.破境 : null;
    return {
      realmStep: realmStepOf(b),
      rIdx: Math.max(0, Math.min(12, Number(b.境) || 0)),
      stage: String(b.阶段 || '无'),
      hp: Number((p.气血 && p.气血.当前 != null) ? p.气血.当前 : 100),
      qi: Number((p.真气 && p.真气.当前 != null) ? p.真气.当前 : 100),
      inCombat: Boolean(cf.是否交锋),
      combatMode: String(cf.伤害口径 || '实战'),
      foeMaxRealm: detectFoeMaxRealm(statData),
      dateKey: getDateKey(statData && statData.时序),
      donePlotsCount: donePlots,
      hasHuohouField: Boolean(bt && Object.prototype.hasOwnProperty.call(bt, '气脉积淀') && bt.气脉积淀 != null),
      hasMilestoneField: Boolean(bt && Object.prototype.hasOwnProperty.call(bt, '实绩计数') && bt.实绩计数 != null),
    };
  }

  /**
   * 统一核验跨大境硬锁条件（与 buildMeridianGuardBlock 与前端脉境完全同口径）。
   */
  function checkMajorRealmGates(statData) {
    const p = (statData && statData.主角) || {};
    const b = p.境界 || {};
    const r = Math.max(0, Math.min(12, Number(b.境) || 0));
    const mer = p.经脉 || {};
    const mStatus = typeof mer === 'string' ? mer : String(mer.状态 || '通畅');
    const missing = [];
    const met = [];
    const nextRealmName = r < 12 ? REALM_SHORT_NAMES[r + 1] : '天楼';

    if (mStatus !== '通畅') {
      missing.push(`经脉当前为「${mStatus}」（须先压实或洗脉回「通畅」）`);
    } else {
      met.push('经脉通畅无虚浮');
    }

    if (r === 0) {
      const artsCount = listAllArts(statData).length;
      if (artsCount > 0) met.push(`已习筑基入门法门 ${artsCount} 门`);
      else missing.push('尚未习得正经入门吐纳或武馆筑基法门');
    } else if (r === 6) {
      const hasAnyYj = listYunjinEntries(statData).length > 0;
      const yiCount = countProfAtLeast(statData, '意');
      if (hasAnyYj) met.push('已习得运劲法门');
      else missing.push('尚未习得运劲法门');
      if (yiCount >= 1) met.push(`武学入「意」${yiCount}/1`);
      else missing.push(`核心武学入「意」不足（${yiCount}/1）`);
    } else if (r === 8) {
      const hasXuanjing = listYunjinEntries(statData).some(x => x.obj && x.obj.类别 === '玄经');
      const yiCount = countProfAtLeast(statData, '意');
      if (hasXuanjing) met.push('已修习完整《玄经》');
      else missing.push('尚未修习完整契合的《玄经》');
      if (yiCount >= 3) met.push(`武学入「意」${yiCount}/3`);
      else missing.push(`武学入「意」不足（${yiCount}/3）`);
    } else if (r === 9 || r === 10) {
      const xinCount = countProfAtLeast(statData, '心');
      if (xinCount >= 1) met.push(`核心武学入「心」${xinCount}/1`);
      else missing.push(`尚无核心武学达「心」（${xinCount}/1）`);
      if (!hasHeavyInjuryOrPoison(p)) met.push('无重内伤与毒蛊');
      else missing.push('身负重内伤或毒蛊未愈');
    } else if (r === 11) {
      const daoCount = countProfAtLeast(statData, '道');
      if (daoCount >= 1) met.push(`本命武学入「道」${daoCount}/1`);
      else missing.push(`尚无本命核心武学达「道」（${daoCount}/1）`);
    } else if (r < 12) {
      if (!hasHeavyInjuryOrPoison(p)) met.push('无未愈重内伤');
      else missing.push('身负重内伤未愈');
    }

    return {
      rIdx: r,
      nextRealmName,
      readyToUnlock: r < 12 && missing.length === 0,
      missing,
      met,
    };
  }

  /**
   * 判定单场战斗是否配得上当前境界的一桩硬实绩（凡躯与玄门彻底分轨）：
   * - 1~3 生（筑基）：非切磋真战，对手 >= rIdx - 1（或对手未知但确有真实耗血/耗气）；
   * - 4~6 生（中坚）：非切磋真战，对手 >= rIdx，或对手 == rIdx - 1 且构成苦战；
   * - 7~8 生（名宿）：非切磋真战，对手 >= rIdx（同境或越境名宿真战）；
   * - 9~11 境（玄门）：对手必须为同级或更高玄门（>= rIdx），允许玄门同阶切磋论道；凡躯恒 0 桩。
   */
  function isQualifiedCombatMilestone(rIdx, foeR, isSpar, totalHpDrop, totalQiDrop) {
    if (rIdx >= 12) return false;
    if (rIdx >= 9) {
      return foeR !== null && foeR >= rIdx;
    }
    if (isSpar) return false;
    if (rIdx >= 7) {
      return foeR !== null && foeR >= rIdx;
    }
    if (rIdx >= 4) {
      if (foeR === null) return false;
      if (foeR >= rIdx) return true;
      if (foeR === rIdx - 1 && (totalHpDrop >= 18 || totalQiDrop >= 25)) return true;
      return false;
    }
    // 0 ~ 3 生
    if (foeR !== null) return foeR >= Math.max(0, rIdx - 1);
    return totalHpDrop >= 8 || totalQiDrop >= 12;
  }

  /**
   * 判定流年匣研武破招/自创是否配得上当前境界的整桩实绩（堵死 3 悟机刷拙→灵漏洞）：
   * - 0~3 生：破入 灵/意/心/道 或任意自创 → +1 桩；
   * - 4~6 生：拙→灵 恒 0 桩；破入 意 / 自创脉传及以上 → +1 桩；破入 心/道 → +2 桩；
   * - 7~8 生：拙→灵 恒 0 桩；破入 意 / 自创蕴意或运劲 → +1 桩；破入 心/道 或自创心传/玄经 → +2 桩；
   * - 9~11 境（玄门）：仅认破入 心 (+1)、破入 道 (+2)、自创心传 (+1)、自创《玄经》 (+2)。
   */
  function evalMartialMilestoneDelta(rIdx, action = {}) {
    const r = Math.max(0, Math.min(12, Number(rIdx) || 0));
    if (r >= 12) return 0;
    const kind = String(action.kind || '');
    if (kind === 'prof') {
      const np = String(action.newProf || '');
      if (r <= 3) return ['灵', '意', '心', '道'].includes(np) ? 1 : 0;
      if (r <= 8) {
        if (np === '心' || np === '道') return 2;
        if (np === '意') return 1;
        return 0;
      }
      // 玄门 9~11
      if (np === '道') return 2;
      if (np === '心') return 1;
      return 0;
    }
    if (kind === 'custom_art') {
      const lin = String(action.lineage || '');
      if (r <= 3) return 1;
      if (r <= 6) return ['脉传', '朝传', '蕴意', '心传'].includes(lin) ? 1 : 0;
      if (r <= 8) {
        if (lin === '心传') return 2;
        return lin === '蕴意' ? 1 : 0;
      }
      return lin === '心传' ? 1 : 0;
    }
    if (kind === 'custom_yunjin') {
      return r <= 8 ? 1 : 0;
    }
    if (kind === 'custom_xuanjing') {
      return 2;
    }
    return 0;
  }

  /**
   * 累加整桩实绩并执行静默小阶晋升（表现层 C：小阶静默蔓延，不弹破境笺）。
   */
  function applyMilestoneStakes(statData, stakesDelta, reasons = []) {
    if (!statData || !statData.主角) return { changed: false, gained: 0, promoted: false };
    const p = statData.主角;
    const b = p.境界 || (p.境界 = { 境: 0, 阶段: '无' });
    const bt = ensureBreakthroughObj(statData);
    const rIdx = Math.max(0, Math.min(12, Number(b.境) || 0));
    const stage = String(b.阶段 || (rIdx === 0 ? '无' : '初入'));
    const need = getNeededStakes(rIdx);
    const mer = p.经脉 || {};
    const mStatus = typeof mer === 'string' ? mer : String(mer.状态 || '通畅');
    const merClean = mStatus === '通畅';

    if (rIdx >= 12 || need <= 0) {
      syncMilestoneVisual(bt, rIdx, merClean);
      return { changed: false, gained: 0, promoted: false };
    }

    const delta = Math.max(0, Math.floor(Number(stakesDelta) || 0));
    const prevCnt = Math.max(0, Number(bt.实绩计数) || 0);
    const nextRaw = prevCnt + delta;

    let promoted = false;
    let changed = delta > 0;

    if (!merClean) {
      // 虚浮岔脉或受损：实绩封顶于满桩前，绝不自动晋升
      bt.实绩计数 = Math.min(Math.max(0, need - 1), nextRaw);
      if (bt.实绩计数 !== prevCnt) changed = true;
    } else if (rIdx >= 1 && rIdx <= 11 && (stage === '初入' || stage === '稳固') && nextRaw >= need) {
      const nextStage = stage === '初入' ? '稳固' : '圆满';
      const rName = REALM_SHORT_NAMES[rIdx];
      b.阶段 = nextStage;
      bt.下一目标 = nextStage === '稳固'
        ? `${rName}·圆满`
        : `${REALM_SHORT_NAMES[rIdx + 1]}·初入`;
      bt.立意叩关 = false;
      bt.虐菜累计 = 0;
      bt.调息累计 = 0;
      bt.实绩计数 = nextStage === '稳固'
        ? Math.min(1, Math.max(0, nextRaw - need))
        : 0;
      const whyTxt = reasons.length ? reasons.join('、') : '水到渠成';
      bt.待演破境 = `${rName}·${stage} → ${rName}·${nextStage}（${whyTxt}）`;
      promoted = true;
      changed = true;
    } else {
      bt.实绩计数 = Math.min(need, nextRaw);
      if (bt.实绩计数 !== prevCnt) changed = true;
    }

    syncMilestoneVisual(bt, rIdx, merClean);
    return {
      changed,
      gained: delta,
      promoted,
      newStage: promoted ? b.阶段 : stage,
      stakes: bt.实绩计数,
      needStakes: need,
      huohou: bt.气脉积淀,
    };
  }

  function awardMartialMilestone(statData, action, label) {
    if (!statData || !statData.主角 || !statData.主角.境界) return { gained: 0, promoted: false };
    const rIdx = Math.max(0, Math.min(12, Number(statData.主角.境界.境) || 0));
    const delta = evalMartialMilestoneDelta(rIdx, action);
    if (delta <= 0) return { gained: 0, promoted: false };
    return applyMilestoneStakes(statData, delta, [label || '研武精进']);
  }

  /**
   * 玩家于脉境点击「立意叩关」/取消叩关（仅限圆满或未开脉且实绩满溢、硬关隘全备时可启用）。
   */
  function armMajorBreakthrough(statData, armed = true) {
    if (!statData || !statData.主角) return { ok: false, reason: '存档未就绪' };
    const p = statData.主角;
    const b = p.境界 || {};
    const bt = ensureBreakthroughObj(statData);
    const rIdx = Math.max(0, Math.min(12, Number(b.境) || 0));
    const stage = String(b.阶段 || (rIdx === 0 ? '无' : '初入'));
    if (!armed) {
      bt.立意叩关 = false;
      return { ok: true, armed: false };
    }
    if (rIdx >= 12) return { ok: false, reason: '已登天楼绝巅，无须再叩关' };
    if (rIdx >= 1 && stage !== '圆满') return { ok: false, reason: '须先养实至本境「圆满」，方可立意叩问下一大境' };
    const need = getNeededStakes(rIdx);
    const stakes = Math.max(0, Number(bt.实绩计数) || 0);
    if (stakes < need) return { ok: false, reason: '本境圆满气脉尚未蓄至满溢，尚须再历硬实绩' };
    const gate = checkMajorRealmGates(statData);
    if (!gate.readyToUnlock) {
      return { ok: false, reason: `大境关隘尚有未备：${gate.missing.join('；')}` };
    }
    bt.立意叩关 = true;
    return { ok: true, armed: true, nextRealmName: gate.nextRealmName };
  }

  /**
   * 结算本轮整桩实绩（彻底废除调息、虐菜刷分与碎分累积）：
   * - 来源 ① 够分量的真战（支持 是否交锋 true→false 收官 + <combat_panel> 演武笺双通道兜底；同一游戏日最多计 1 桩）；
   * - 来源 ② 完结官方江湖风波（硬变量 /江湖/剧情线/已完成 长度 +1 → +1 桩）；
   * - 来源 ③ 研武破招/自创武学（由 attemptBreakthrough / createCustom* 在落印瞬间实时入账，不受模型影响）；
   * - 小阶满桩且经脉通畅时静默晋升（不弹 <breakthrough_panel>）；
   * - 跨大境满桩且硬关隘全备时亮绿灯，玩家亦可点「立意叩关」强制下轮演大戏。
   */
  function settleTurnHuohou(prevSnap, statData, aiText = '', combatCtx = null) {
    if (!statData || !statData.主角 || typeof statData.主角 !== 'object') {
      return { changed: false, gained: 0, stakesGained: 0, promoted: false, clearedPending: false };
    }
    const p = statData.主角;
    const b = p.境界 || (p.境界 = { 境: 0, 阶段: '无' });
    const bt = ensureBreakthroughObj(statData);
    let changed = false;
    let clearedPending = false;

    // 1. 小阶静默提示仅透传一轮，下轮结束即自动清空（不再强等 <breakthrough_panel>）
    if (bt.待演破境) {
      bt.待演破境 = '';
      clearedPending = true;
      changed = true;
    }

    const rIdx = Math.max(0, Math.min(12, Number(b.境) || 0));
    const stage = String(b.阶段 || (rIdx === 0 ? '无' : '初入'));
    const curStep = realmStepOf(b);

    // 2. 老存档温和折算
    if (migrateLegacyProgressIfNeeded(statData, prevSnap)) {
      changed = true;
    }

    // 3. 若本轮已由 AI 完成跨大境或连破，清零实绩计数、叩关标记与战斗累计器
    if (prevSnap && curStep > prevSnap.realmStep) {
      bt.实绩计数 = 0;
      bt.气脉积淀 = 0;
      bt.立意叩关 = false;
      bt.虐菜累计 = 0;
      bt.调息累计 = 0;
      resetCombatAcc(combatCtx);
      return { changed: true, gained: 0, stakesGained: 0, promoted: false, aiAdvanced: true, clearedPending };
    }

    if (rIdx >= 12) {
      syncMilestoneVisual(bt, rIdx, true);
      return { changed, gained: 0, stakesGained: 0, promoted: false, clearedPending };
    }

    const snap = prevSnap || captureRealmTurnSnapshot(statData);
    const cf = (statData && statData.交锋) || {};
    const curHp = Number((p.气血 && p.气血.当前 != null) ? p.气血.当前 : 100);
    const curQi = Number((p.真气 && p.真气.当前 != null) ? p.真气.当前 : 100);
    const hpDrop = Math.max(0, snap.hp - curHp);
    const qiDrop = Math.max(0, snap.qi - curQi);
    const curInCombat = Boolean(cf.是否交锋);
    const wasInCombat = Boolean(snap.inCombat);
    const combatEnded = wasInCombat && !curInCombat;
    const curFoeR = detectFoeMaxRealm(statData);
    const isRoundSpar = (snap.combatMode === '切磋' || cf.伤害口径 === '切磋');
    const panelInfo = parseCombatPanelFromText(aiText);

    let stakesGained = 0;
    const reasons = [];
    const curDateKey = getDateKey(statData && statData.时序) || snap.dateKey || '';

    // 来源 ①：够分量的真战（多回合交锋仅在收官结算；单轮未开是否交锋时由 <combat_panel> 兜底；同一游戏日限 1 桩）
    if (curInCombat) {
      if (combatCtx && typeof combatCtx === 'object') {
        combatCtx.active = true;
        const roundFoe = curFoeR !== null ? curFoeR : (panelInfo.foeMaxRealm !== null ? panelInfo.foeMaxRealm : snap.foeMaxRealm);
        if (roundFoe !== null) {
          combatCtx.foeMaxRealm = combatCtx.foeMaxRealm === null ? roundFoe : Math.max(combatCtx.foeMaxRealm, roundFoe);
        }
        combatCtx.totalHpDrop = (Number(combatCtx.totalHpDrop) || 0) + hpDrop;
        combatCtx.totalQiDrop = (Number(combatCtx.totalQiDrop) || 0) + qiDrop;
        if (!isRoundSpar && !panelInfo.isSpar) combatCtx.anyRealCombat = true;
      }
    } else if (combatEnded || panelInfo.found) {
      const hasAcc = Boolean(combatCtx && combatCtx.active);
      const foeCandidates = [
        hasAcc ? combatCtx.foeMaxRealm : null,
        panelInfo.foeMaxRealm,
        curFoeR,
        snap.foeMaxRealm,
      ].filter(v => v !== null && v !== undefined);
      const foeR = foeCandidates.length ? Math.max(...foeCandidates) : null;
      const totalHpDrop = (hasAcc ? (Number(combatCtx.totalHpDrop) || 0) : 0) + hpDrop;
      const totalQiDrop = (hasAcc ? (Number(combatCtx.totalQiDrop) || 0) : 0) + qiDrop;
      const isSpar = combatEnded
        ? (hasAcc ? (!combatCtx.anyRealCombat && (isRoundSpar || panelInfo.isSpar)) : (isRoundSpar || panelInfo.isSpar))
        : (isRoundSpar || panelInfo.isSpar);

      if (isQualifiedCombatMilestone(rIdx, foeR, isSpar, totalHpDrop, totalQiDrop)) {
        const alreadyToday = Boolean(curDateKey && bt.末次真战日 === curDateKey);
        if (!alreadyToday) {
          stakesGained += 1;
          if (curDateKey) bt.末次真战日 = curDateKey;
          reasons.push(rIdx >= 9 ? (isSpar ? '玄门论道' : '宗师交锋') : (foeR !== null && foeR > rIdx ? '越境真战' : '同境砺锋'));
        }
      }
      resetCombatAcc(combatCtx);
    }

    // 来源 ②：官方江湖风波完结（铁硬变量 /江湖/剧情线/已完成 长度增加 → +1 桩）
    const plot = (statData && statData.江湖 && statData.江湖.剧情线) || {};
    const donePlots = Array.isArray(plot.已完成)
      ? plot.已完成.filter(x => x && x !== '$__META_EXTENSIBLE__$').length
      : 0;
    if (donePlots > snap.donePlotsCount) {
      const deltaPlots = donePlots - snap.donePlotsCount;
      stakesGained += deltaPlots;
      reasons.push('风波定鼎');
    }

    // 来源 ③（调息/虐菜已彻底废除）：此处不再按时间流逝或虐菜发桩

    const applyRes = applyMilestoneStakes(statData, stakesGained, reasons);
    if (applyRes.changed) changed = true;

    return {
      changed,
      gained: stakesGained,
      stakesGained,
      reasons,
      promoted: Boolean(applyRes.promoted),
      newStage: applyRes.promoted ? b.阶段 : stage,
      stakes: bt.实绩计数,
      needStakes: getNeededStakes(rIdx),
      huohou: bt.气脉积淀,
      clearedPending,
    };
  }

  function buildPendingRealmBlock(statData) {
    const bt = statData && statData.主角 && statData.主角.破境;
    const rec = bt && typeof bt.待演破境 === 'string' ? bt.待演破境.trim() : '';
    if (!rec) return '';
    return `<engine_pending_realm>\n【小阶静默稳实 · 后台已水到渠成】${rec}。请于本轮正文中以一两笔克制写实描写自然带过脉象更实或气满枝头之感即可；严禁为小阶输出 <breakthrough_panel> 破境笺（破境笺仅用于跨大境与连破），亦严禁在 <JSONPatch> 中重复修改 /主角/境界。\n</engine_pending_realm>`;
  }

  function buildBreakthroughReadyBlock(statData) {
    const p = statData && statData.主角;
    if (!p || !p.境界) return '';
    const b = p.境界;
    const bt = p.破境 || {};
    const r = Math.max(0, Math.min(12, Number(b.境) || 0));
    const st = String(b.阶段 || '无');
    const need = getNeededStakes(r);
    const stakes = Math.max(0, Number(bt.实绩计数) || 0);
    const acc = Math.max(0, Number(bt.气脉积淀) || 0);
    if (r >= 12) return '';
    if (r >= 1 && st !== '圆满') return '';
    if (stakes < need && acc < 100) return '';
    const gate = checkMajorRealmGates(statData);
    if (!gate.readyToUnlock) return '';
    const fromLabel = r === 0 ? '未开脉' : `${REALM_SHORT_NAMES[r]}·圆满`;
    if (bt.立意叩关 === true) {
      return `<engine_breakthrough_ready>\n【玩家已立意叩关 · 本轮必演破境大戏】主角当前「${fromLabel}」实绩已满、硬关隘全部既备（${gate.met.join('、')}），且玩家已在脉境亲手落印「立意叩关」。请务必于本轮正文中完整演出冲关破入「${gate.nextRealmName}·初入」的破境重头戏，独立成段输出 <breakthrough_panel> 破境笺，并在同轮 <JSONPatch> 同步更新 /主角/境界（境 +1、阶段 "初入"、回补气血真气、清空 /主角/破境/目标条件）。\n</engine_breakthrough_ready>`;
    }
    return `<engine_breakthrough_ready>\n【跨大境破关绿灯】主角当前「${fromLabel}」实绩已满且硬关隘全部既备（${gate.met.join('、')}）。若本轮正逢激战、调息或剧情高潮，可自然演出破入「${gate.nextRealmName}·初入」的完整破关经过、输出 <breakthrough_panel> 破境笺并同步更新 /主角/境界（境 +1、阶段 "初入"、回补气血真气）；若当下尚非破境氛围，亦可顺其自然留待玩家后续叩关。\n</engine_breakthrough_ready>`;
  }

  function getTruth() {
    if (rootScope.DJQLN_TRUTH) return rootScope.DJQLN_TRUTH;
    try {
      if (rootScope.parent && rootScope.parent.DJQLN_TRUTH) return rootScope.parent.DJQLN_TRUTH;
    } catch (e) {}
    if (typeof require === 'function') {
      try { return require('./static_truth'); } catch (e) {}
    }
    return null;
  }

  function resolveWujiTraitMod(hero, reason) {
    let bonus = 0;
    let pityCap = null;
    let pityDelta = 0;
    const truth = getTruth();
    const list = truth && typeof truth.resolveHeroTraits === 'function' ? truth.resolveHeroTraits(hero) : [];
    const rTxt = String(reason || '');
    const mainArt = String((hero && hero.境界 && hero.境界.主修招式) || '');
    for (const t of list) {
      const fx = t.fx || {};
      if (typeof fx.wujiPityCap === 'number') {
        pityCap = pityCap === null ? fx.wujiPityCap : Math.min(pityCap, fx.wujiPityCap);
      }
      if (typeof fx.wujiPityDelta === 'number') {
        pityDelta += fx.wujiPityDelta;
      }
      if (fx.wujiBonus) {
        if (!fx.wpnStyle) {
          bonus += Number(fx.wujiBonus);
        } else {
          const checkTxt = rTxt + ' ' + mainArt;
          const ok = (fx.wpnStyle === '剑' && /剑/.test(checkTxt))
            || (fx.wpnStyle === '刀' && /刀/.test(checkTxt))
            || (fx.wpnStyle === '枪棍' && /枪|棍|戟|杖/.test(checkTxt))
            || (fx.wpnStyle === '拳脚' && /拳|掌|指|腿|爪/.test(checkTxt))
            || (fx.wpnStyle === '奇门' && /奇门|暗器|针|镖|笛|琴|扇|匕/.test(checkTxt))
            || (fx.wpnStyle === '毒蛊' && /毒|蛊|药|瘴/.test(checkTxt));
          if (ok) bonus += Number(fx.wujiBonus);
        }
      }
    }
    return { bonus, pityCap, pityDelta };
  }

  function getRealmWujiProfile(realmIdx) {
    const r = Math.max(0, Math.min(12, Number(realmIdx) || 0));
    if (r >= 9) {
      return { label: '玄门通天', bonus: 0.22, pityLimit: 3, doubleChance: 0.30, maxChance: 0.95 };
    }
    if (r >= 8) {
      return { label: '八生满溢', bonus: 0.15, pityLimit: 4, doubleChance: 0.20, maxChance: 0.92 };
    }
    if (r >= 6) {
      return { label: '六七生出体', bonus: 0.08, pityLimit: 4, doubleChance: 0, maxChance: 0.90 };
    }
    return { label: '凡躯筑基', bonus: 0, pityLimit: PITY_LIMIT, doubleChance: 0, maxChance: 0.88 };
  }

  function resolveTavernEvent(key, fallbackLower) {
    try {
      const te = (typeof tavern_events !== 'undefined' && tavern_events)
        || rootScope.tavern_events
        || (rootScope.parent && rootScope.parent.tavern_events);
      if (te && te[key]) return te[key];
    } catch (e) {}
    return fallbackLower;
  }

  function defaultRng() {
    try {
      const c = (typeof crypto !== 'undefined' ? crypto : (rootScope.crypto || (rootScope.parent && rootScope.parent.crypto)));
      if (c && typeof c.getRandomValues === 'function') {
        const a = new Uint32Array(1);
        c.getRandomValues(a);
        return a[0] / 4294967296;
      }
    } catch (e) {}
    return Math.random();
  }

  function listAllArts(statData) {
    const out = [];
    const wx = statData && statData.主角 && statData.主角.武学;
    if (!wx || typeof wx !== 'object') return out;
    const buckets = ['招式', '运劲与玄经', '身法', '秘艺'];
    const hasBucket = buckets.some(k => wx[k] && typeof wx[k] === 'object');
    if (hasBucket) {
      for (const cat of buckets) {
        const grp = wx[cat];
        if (!grp || typeof grp !== 'object') continue;
        for (const [name, obj] of Object.entries(grp)) {
          if (name === '$meta' || !obj || typeof obj !== 'object') continue;
          out.push({ cat, name, obj });
        }
      }
    } else {
      for (const [name, obj] of Object.entries(wx)) {
        if (name === '$meta' || !obj || typeof obj !== 'object') continue;
        out.push({ cat: '招式', name, obj });
      }
    }
    return out;
  }

  function getProf(obj) {
    return obj.领悟度 || '拙';
  }

  function setProf(obj, val) {
    obj.领悟度 = val;
  }

  /**
   * 结算一次真实悟机契机（含境界阶梯提速、动态保底、剧情线完结免掷骰必得与八生/玄门高档双倍暴击）。
   */
  function evaluateWujiOpportunity(statData, { kind = '偶有所得', reason = '', rng = defaultRng, forceGuaranteed = false } = {}) {
    if (!statData || !statData.主角) return { granted: false, amount: 0, wujiTotal: 0, pity: 0, pityLimit: PITY_LIMIT };
    statData.主角.悟机 = statData.主角.悟机 || { 当前: 0, 保底计数: 0 };
    const w = statData.主角.悟机;
    const realmIdx = Number((statData.主角.境界 && statData.主角.境界.境) || 0);
    const prof = getRealmWujiProfile(realmIdx);
    const tMod = resolveWujiTraitMod(statData.主角, reason);
    let effPityLimit = Math.max(2, prof.pityLimit + (tMod.pityDelta || 0));
    if (tMod.pityCap !== null) effPityLimit = Math.min(effPityLimit, tMod.pityCap);
    const baseChance = OPP_CHANCE[kind] || 0.25;
    const chance = forceGuaranteed ? 1 : Math.min(prof.maxChance, Number((baseChance + prof.bonus + tMod.bonus).toFixed(4)));
    const pity = Math.max(0, Number(w.保底计数) || 0);
    const guaranteed = Boolean(forceGuaranteed) || (pity >= effPityLimit);
    const roll = guaranteed ? 0 : Number(rng());
    const hit = guaranteed || (roll < chance);

    if (hit) {
      let amount = 1;
      const isHighKind = kind === '生死磨砺' || kind === '玄境观澜';
      if (isHighKind && prof.doubleChance > 0) {
        const bonusRoll = Number(rng());
        if (bonusRoll < prof.doubleChance) amount = 2;
      }
      w.当前 = (Number(w.当前) || 0) + amount;
      // 剧情线结线免掷骰必得不清空日常保底计数，避免浪费玩家前面攒下的保底
      if (!forceGuaranteed) w.保底计数 = 0;
      return {
        granted: true,
        amount,
        guaranteed,
        storylineReward: Boolean(forceGuaranteed),
        kind,
        reason,
        chance,
        realmTier: prof.label,
        pityLimit: effPityLimit,
        wujiTotal: w.当前,
        pity: Number(w.保底计数) || 0,
      };
    }
    w.保底计数 = Math.min(effPityLimit, pity + 1);
    return {
      granted: false,
      amount: 0,
      guaranteed: false,
      storylineReward: false,
      kind,
      reason,
      chance,
      realmTier: prof.label,
      pityLimit: effPityLimit,
      wujiTotal: Number(w.当前) || 0,
      pity: w.保底计数,
    };
  }

  function countProfAtLeast(statData, minProf) {
    const minR = PROF_RANK[minProf] != null ? PROF_RANK[minProf] : 2;
    return listAllArts(statData).filter(a => a.cat !== '运劲与玄经' && (PROF_RANK[getProf(a.obj)] || 0) >= minR).length;
  }

  function listYunjinEntries(statData) {
    const grp = statData && statData.主角 && statData.主角.武学 && statData.主角.武学.运劲与玄经;
    if (!grp || typeof grp !== 'object') return [];
    return Object.entries(grp)
      .filter(([k, v]) => k !== '$meta' && v && typeof v === 'object')
      .map(([name, obj]) => ({ name, obj }));
  }

  /**
   * 校验自创运劲法门前置门槛：六生圆满或七生以上 + 至少 1 门常规武学达「意」+ 18 份悟机。
   */
  function checkCustomYunjinGate(statData) {
    const p = (statData && statData.主角) || {};
    const b = p.境界 || {};
    const realmIdx = Number(b.境 || 0);
    const stage = String(b.阶段 || '无');
    const realmOk = realmIdx >= 7 || (realmIdx === 6 && stage === '圆满');
    const yiCount = countProfAtLeast(statData, '意');
    const profOk = yiCount >= 1;
    const haveWuji = Math.max(0, Number((p.悟机 && p.悟机.当前) || 0));
    const wujiOk = haveWuji >= CUSTOM_YUNJIN_COST;
    return {
      ok: realmOk && profOk && wujiOk,
      realmOk,
      profOk,
      wujiOk,
      yiCount,
      haveWuji,
      cost: CUSTOM_YUNJIN_COST,
      initProf: '灵',
      items: [
        { ok: realmOk, text: `修为达六生圆满或七生以上（当前：境${realmIdx}·${stage}）` },
        { ok: profOk, text: `至少 1 门武学领悟度达「意」（当前：${yiCount}/1）` },
        { ok: wujiOk, text: `悟机满 ${CUSTOM_YUNJIN_COST} 份（当前：${haveWuji}/${CUSTOM_YUNJIN_COST}）` },
      ],
    };
  }

  /**
   * 校验自创《玄经》前置门槛：八生圆满或玄门以上 + 至少 3 门达「意」且 1 门达「心」+ 已修有运劲法门底子 + 42 份悟机。
   */
  function checkCustomXuanjingGate(statData) {
    const p = (statData && statData.主角) || {};
    const b = p.境界 || {};
    const realmIdx = Number(b.境 || 0);
    const stage = String(b.阶段 || '无');
    const realmOk = realmIdx >= 9 || (realmIdx === 8 && stage === '圆满');
    const yiCount = countProfAtLeast(statData, '意');
    const xinCount = countProfAtLeast(statData, '心');
    const profOk = yiCount >= 3 && xinCount >= 1;
    const yjEntries = listYunjinEntries(statData);
    const yunjinOk = yjEntries.length >= 1;
    const haveWuji = Math.max(0, Number((p.悟机 && p.悟机.当前) || 0));
    const wujiOk = haveWuji >= CUSTOM_XUANJING_COST;
    return {
      ok: realmOk && profOk && yunjinOk && wujiOk,
      realmOk,
      profOk,
      yunjinOk,
      wujiOk,
      yiCount,
      xinCount,
      yunjinNames: yjEntries.map(x => x.name),
      haveWuji,
      cost: CUSTOM_XUANJING_COST,
      initProf: '意',
      items: [
        { ok: realmOk, text: `修为达八生圆满或踏入玄门（当前：境${realmIdx}·${stage}）` },
        { ok: profOk, text: `至少 3 门武学达「意」且 1 门达「心」（当前：意 ${yiCount}/3，心 ${xinCount}/1）` },
        { ok: yunjinOk, text: `已有运劲法门为经脉骨架（当前：${yjEntries.length ? yjEntries.map(x => x.name).join('、') : '尚无'}）` },
        { ok: wujiOk, text: `悟机满 ${CUSTOM_XUANJING_COST} 份（当前：${haveWuji}/${CUSTOM_XUANJING_COST}）` },
      ],
    };
  }

  /**
   * 玩家自创「运劲法门」（无品级）：由本命招意逆推束气行脉法度，耗 18 份悟机 → 初成入「灵」。
   */
  function createCustomYunjin(statData, { name, aspect = '凝寒', method = '顺本命招意收束离体真气，导刃归脉', setPrimary = true } = {}) {
    if (!statData || !statData.主角) return { ok: false, reason: '存档未就绪' };
    const cleanName = String(name || '').trim().replace(/[<>《》〈〉]/g, '');
    if (!cleanName || cleanName.length < 2 || cleanName.length > 14) {
      return { ok: false, reason: '运劲法门名须为 2 至 14 字雅名' };
    }
    const gate = checkCustomYunjinGate(statData);
    if (!gate.realmOk) return { ok: false, reason: '修为须达六生圆满或七生以上，方可逆推束气运劲法门' };
    if (!gate.profOk) return { ok: false, reason: '须至少有 1 门武学领悟度达「意」，方有招意可循' };
    if (!gate.wujiOk) return { ok: false, reason: `自创运劲法门需 ${CUSTOM_YUNJIN_COST} 份悟机，当前仅余 ${gate.haveWuji} 份` };

    statData.主角.武学 = statData.主角.武学 || { 运劲与玄经: { $meta: { extensible: true } }, 招式: { $meta: { extensible: true } }, 身法: { $meta: { extensible: true } }, 秘艺: { $meta: { extensible: true } } };
    statData.主角.武学.运劲与玄经 = statData.主角.武学.运劲与玄经 || { $meta: { extensible: true } };
    if (statData.主角.武学.运劲与玄经[cleanName]) {
      return { ok: false, reason: `已修有同名法门〈${cleanName}〉` };
    }

    const cleanAspect = String(aspect || '凝寒').trim().slice(0, 16) || '凝寒';
    const cleanMethod = String(method || '顺本命招意收束离体真气，导刃归脉').trim().slice(0, 120);
    const trait = `【自创运劲·性相：${cleanAspect}】${cleanMethod}（与自身武学招经同源，与大宗运劲同档平权）`;

    statData.主角.悟机.当前 = gate.haveWuji - CUSTOM_YUNJIN_COST;
    statData.主角.武学.运劲与玄经[cleanName] = {
      类别: '运劲',
      领悟度: '灵',
      特质: trait,
    };
    statData.主角.境界 = statData.主角.境界 || {};
    if (setPrimary || !statData.主角.境界.运劲与玄经) {
      statData.主角.境界.运劲与玄经 = cleanName;
    }

    const pending = Array.isArray(statData.主角.待报突破)
      ? statData.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$')
      : [];
    const rec = `【自创运劲法门】〈${cleanName}〉（无品级运劲·初成入「灵」｜消耗 ${CUSTOM_YUNJIN_COST} 份悟机｜主性相：${cleanAspect}｜法度：${cleanMethod}｜与自身武学百分之百招经同源）`;
    pending.push(rec);
    statData.主角.待报突破 = pending;
    const mRes = awardMartialMilestone(statData, { kind: 'custom_yunjin' }, '自创运劲');

    return {
      ok: true,
      artName: cleanName,
      cat: '运劲与玄经',
      kind: '运劲',
      initProf: '灵',
      spentWuji: CUSTOM_YUNJIN_COST,
      remainWuji: statData.主角.悟机.当前,
      record: rec,
      milestoneGained: mRes.gained || 0,
      realmPromoted: Boolean(mRes.promoted),
    };
  }

  /**
   * 玩家自创「《玄经》」：以百廿八脉重铸叩玄鼎炉，无品级只分性相，必具真实偏性或修习代价，耗 42 份悟机 → 初成即入「意」。
   */
  function createCustomXuanjing(statData, { name, aspect = '秋霜肃杀', phenomenon = '周身数丈玄气凝作霜岚清鸣', flaw = '', setPrimary = true } = {}) {
    if (!statData || !statData.主角) return { ok: false, reason: '存档未就绪' };
    const cleanName = String(name || '').trim().replace(/[<>《》〈〉]/g, '');
    if (!cleanName || cleanName.length < 2 || cleanName.length > 14) {
      return { ok: false, reason: '玄经名须为 2 至 14 字雅名' };
    }
    const cleanFlaw = String(flaw || '').trim().slice(0, 120);
    if (cleanFlaw.length < 4) {
      return { ok: false, reason: '自创《玄经》必须写明一条真实偏性或修习代价（至少 4 字），严禁无代价全能神功' };
    }
    const gate = checkCustomXuanjingGate(statData);
    if (!gate.realmOk) return { ok: false, reason: '修为须达八生圆满叩玄前夕或已踏玄门，方可重编百廿八脉自创《玄经》' };
    if (!gate.profOk) return { ok: false, reason: '须至少 3 门武学达「意」且 1 门达「心」，方能撑起叩玄总纲' };
    if (!gate.yunjinOk) return { ok: false, reason: '须先有完整运劲法门作为骨架，方可扩建百廿八脉鼎炉' };
    if (!gate.wujiOk) return { ok: false, reason: `自创《玄经》需 ${CUSTOM_XUANJING_COST} 份悟机，当前仅余 ${gate.haveWuji} 份` };

    statData.主角.武学 = statData.主角.武学 || { 运劲与玄经: { $meta: { extensible: true } }, 招式: { $meta: { extensible: true } }, 身法: { $meta: { extensible: true } }, 秘艺: { $meta: { extensible: true } } };
    statData.主角.武学.运劲与玄经 = statData.主角.武学.运劲与玄经 || { $meta: { extensible: true } };
    if (statData.主角.武学.运劲与玄经[cleanName]) {
      return { ok: false, reason: `已修有同名玄经〈${cleanName}〉` };
    }

    const cleanAspect = String(aspect || '秋霜肃杀').trim().slice(0, 20) || '秋霜肃杀';
    const cleanPhenom = String(phenomenon || '周身玄气应天地物候而生').trim().slice(0, 120);
    const trait = `【自创玄经·性相：${cleanAspect}】异象：${cleanPhenom}｜偏性代价：${cleanFlaw}`;

    statData.主角.悟机.当前 = gate.haveWuji - CUSTOM_XUANJING_COST;
    statData.主角.武学.运劲与玄经[cleanName] = {
      类别: '玄经',
      领悟度: '意',
      特质: trait,
    };
    statData.主角.境界 = statData.主角.境界 || {};
    if (setPrimary) {
      statData.主角.境界.运劲与玄经 = cleanName;
    }

    const pending = Array.isArray(statData.主角.待报突破)
      ? statData.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$')
      : [];
    const rec = `【开山证经·自创《玄经》】〈${cleanName}〉（无品级玄经·初成即入「意」｜消耗 ${CUSTOM_XUANJING_COST} 份悟机｜天地性相：${cleanAspect}｜玄气异象：${cleanPhenom}｜真实偏性代价：${cleanFlaw}｜江湖震动联动：显锋后司玄阁造册、武成监藏兵阁品评入谱、蛰龙会暗中盯梢）`;
    pending.push(rec);
    statData.主角.待报突破 = pending;
    const mRes = awardMartialMilestone(statData, { kind: 'custom_xuanjing' }, '开山证经');

    return {
      ok: true,
      artName: cleanName,
      cat: '运劲与玄经',
      kind: '玄经',
      initProf: '意',
      spentWuji: CUSTOM_XUANJING_COST,
      remainWuji: statData.主角.悟机.当前,
      record: rec,
      milestoneGained: mRes.gained || 0,
      realmPromoted: Boolean(mRes.promoted),
    };
  }

  /**
   * 校验自创常规武学前置门槛（按传承阶位卡修为与既有武学底子，杜绝前期憋悟机越级造绝学）。
   */
  function checkCustomArtGate(statData, lineage = '脉传') {
    const tier = CREATE_ART_TIERS[lineage] || CREATE_ART_TIERS['脉传'];
    const hero = statData && statData.主角;
    if (!hero) return { ok: false, realmOk: false, profOk: false, wujiOk: false, cost: tier.cost, initProf: tier.initProf, items: [] };
    const b = hero.境界 || {};
    const r = Number(b.境 || 0);
    const st = String(b.阶段 || '无');
    const realmOk = tier.needFull ? (r > tier.minRealm || (r === tier.minRealm && st === '圆满')) : (r >= tier.minRealm);
    const arts = listAllArts(statData).filter(a => a.cat !== '运劲与玄经');
    const lingCount = arts.filter(a => (PROF_RANK[getProf(a.obj)] ?? 0) >= 1).length;
    const yiCount = arts.filter(a => (PROF_RANK[getProf(a.obj)] ?? 0) >= 2).length;
    const xinCount = arts.filter(a => (PROF_RANK[getProf(a.obj)] ?? 0) >= 3).length;
    const profOk = lingCount >= tier.needLing && yiCount >= tier.needYi && xinCount >= tier.needXin;
    const haveWuji = Math.max(0, Number(hero.悟机 && hero.悟机.当前) || 0);
    const wujiOk = haveWuji >= tier.cost;
    const rNames = ['未开脉', '一生', '二生', '三生', '四生', '五生', '六生', '七生', '八生', '玄一', '玄二', '玄三', '天楼'];
    const curRealmTxt = `${rNames[r] || r + '境'}${st && st !== '无' ? '·' + st : ''}`;
    const realmNeedTxt = tier.needFull
      ? `修为达${rNames[tier.minRealm]}圆满或玄门以上（当前：${curRealmTxt}）`
      : `修为达${rNames[tier.minRealm]}及以上（当前：${curRealmTxt}）`;
    const profNeedTxt = tier.needXin > 0
      ? `至少 ${tier.needYi} 门武学达「意」且 ${tier.needXin} 门达「心」（当前：意 ${yiCount}/${tier.needYi}，心 ${xinCount}/${tier.needXin}）`
      : (tier.needYi > 0
        ? `至少 ${tier.needYi} 门武学达「意」（当前：${yiCount}/${tier.needYi}）`
        : `至少 ${tier.needLing} 门武学达「灵」（当前：${lingCount}/${tier.needLing}）`);
    return {
      ok: realmOk && profOk && wujiOk,
      realmOk,
      profOk,
      wujiOk,
      lingCount,
      yiCount,
      xinCount,
      haveWuji,
      cost: tier.cost,
      initProf: tier.initProf,
      items: [
        { ok: realmOk, text: realmNeedTxt },
        { ok: profOk, text: profNeedTxt },
        { ok: wujiOk, text: `悟机满 ${tier.cost} 份（当前：${haveWuji}/${tier.cost}）` },
      ],
    };
  }

  /**
   * 纯悟机落印破关（按传承前辈所录深度分层计耗：前辈写到哪层按基础价，超纲自悟额外耗悟机）。
   */
  function attemptBreakthrough(statData, cat, artName) {
    const found = listAllArts(statData).find(a => a.cat === cat && a.name === artName);
    if (!found) return { ok: false, reason: '未找到该门武学' };
    const curProf = getProf(found.obj);
    const nextProf = NEXT_PROF[curProf];
    if (!nextProf) return { ok: false, reason: '此招已臻「道」境，无须再破' };

    const lineage = (found.obj && (found.obj.传承 || found.obj.类别)) || '';
    statData.主角.悟机 = statData.主角.悟机 || { 当前: 0, 保底计数: 0 };
    const cost = getBreakthroughWujiCost(curProf, lineage, cat);
    const have = Math.max(0, Number(statData.主角.悟机.当前) || 0);
    if (have < cost) return { ok: false, reason: `破入「${nextProf}」需 ${cost} 份悟机，当前仅余 ${have} 份` };

    statData.主角.悟机.当前 = have - cost;
    setProf(found.obj, nextProf);

    const cleanPending = Array.isArray(statData.主角.待报突破)
      ? statData.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$')
      : [];
    const rec = `〈${artName}〉${curProf} → ${nextProf}（消耗 ${cost} 份悟机）`;
    cleanPending.push(rec);
    statData.主角.待报突破 = cleanPending;
    const mRes = awardMartialMilestone(statData, { kind: 'prof', oldProf: curProf, newProf: nextProf, lineage, cat }, `研武破入「${nextProf}」`);

    return {
      ok: true,
      artName,
      oldProf: curProf,
      newProf: nextProf,
      spentWuji: cost,
      remainWuji: statData.主角.悟机.当前,
      record: rec,
      milestoneGained: mRes.gained || 0,
      realmPromoted: Boolean(mRes.promoted),
    };
  }

  /**
   * 玩家自创武功：悟机消耗不变，按传承阶位检验修为与武学底子门槛，高阶初成降一档（蕴意→灵、心传→意）。
   */
  function createCustomArt(statData, { name, cat = '招式', style = '剑', lineage = '脉传', essence = '自创独门路数' } = {}) {
    if (!statData || !statData.主角) return { ok: false, reason: '存档未就绪' };
    const cleanName = String(name || '').trim().replace(/[<>《》〈〉]/g, '');
    if (!cleanName || cleanName.length < 2 || cleanName.length > 14) {
      return { ok: false, reason: '招式名须为 2 至 14 字纯中文或雅名' };
    }
    const tier = CREATE_ART_TIERS[lineage];
    if (!tier) return { ok: false, reason: `不支持自创「${lineage}」（本界开放馆传/山传/脉传/朝传/蕴意/心传）` };

    const gate = checkCustomArtGate(statData, lineage);
    if (!gate.realmOk) return { ok: false, reason: `自创「${lineage}」武学未达修为门槛：${gate.items[0].text}` };
    if (!gate.profOk) return { ok: false, reason: `自创「${lineage}」武学底子尚浅：${gate.items[1].text}` };

    const validCat = ['招式', '身法', '秘艺'].includes(cat) ? cat : '招式';
    statData.主角.武学 = statData.主角.武学 || { 运劲与玄经: { $meta: { extensible: true } }, 招式: { $meta: { extensible: true } }, 身法: { $meta: { extensible: true } }, 秘艺: { $meta: { extensible: true } } };
    statData.主角.武学[validCat] = statData.主角.武学[validCat] || { $meta: { extensible: true } };
    if (statData.主角.武学[validCat][cleanName]) {
      return { ok: false, reason: `已习得同名武学〈${cleanName}〉` };
    }

    statData.主角.悟机 = statData.主角.悟机 || { 当前: 0, 保底计数: 0 };
    const have = Math.max(0, Number(statData.主角.悟机.当前) || 0);
    if (have < tier.cost) {
      return { ok: false, reason: `自创「${lineage}」武学需 ${tier.cost} 份悟机，当前仅余 ${have} 份` };
    }

    statData.主角.悟机.当前 = have - tier.cost;
    const cleanEssence = String(essence || '自创独门路数').trim().slice(0, 120);

    if (validCat === '身法') {
      const spec = ['贴身', '脱身', '长途'].includes(style) ? style : '脱身';
      statData.主角.武学.身法[cleanName] = {
        传承: lineage, 领悟度: tier.initProf, 耗气: tier.qiCost, 专长: spec, 路数: cleanEssence,
      };
    } else if (validCat === '秘艺') {
      const mKind = ['点穴', '暗器', '毒蛊', '音律', '易容'].includes(style) ? style : '暗器';
      statData.主角.武学.秘艺[cleanName] = {
        类别: mKind, 传承: lineage, 领悟度: tier.initProf, 耗气: tier.qiCost, 消耗物: '', 路数: cleanEssence,
      };
    } else {
      const wStyle = ['拳脚', '刀', '剑', '枪棍', '奇门'].includes(style) ? style : '剑';
      statData.主角.武学.招式[cleanName] = {
        流派: wStyle, 传承: lineage, 领悟度: tier.initProf, 耗气: tier.qiCost, 路数: cleanEssence, 配套同源: true,
      };
    }

    const pending = Array.isArray(statData.主角.待报突破)
      ? statData.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$')
      : [];
    const rec = `【自创武学】〈${cleanName}〉（${lineage}·${validCat}｜初成即入「${tier.initProf}」｜消耗 ${tier.cost} 份悟机｜路数：${cleanEssence}）`;
    pending.push(rec);
    statData.主角.待报突破 = pending;
    const mRes = awardMartialMilestone(statData, { kind: 'custom_art', lineage, cat: validCat }, `自创${lineage}`);

    return {
      ok: true,
      artName: cleanName,
      cat: validCat,
      lineage,
      initProf: tier.initProf,
      spentWuji: tier.cost,
      remainWuji: statData.主角.悟机.当前,
      record: rec,
      milestoneGained: mRes.gained || 0,
      realmPromoted: Boolean(mRes.promoted),
    };
  }

  /**
   * 检测 AI 本轮回复：仅处理显式 <悟机契机> 结算与已演出 <proficiency_panel> 的待报清理（绝不靠正文关键词盲增进度）。
   */
  function settleTurnCultivation(statData, aiText, opts = {}) {
    if (!statData || !statData.主角) return null;
    const text = String(aiText || '');

    let cleared = 0;
    const panelMatches = [...text.matchAll(/<proficiency_panel>([\s\S]*?)<\/proficiency_panel>/gi)];
    if (panelMatches.length && Array.isArray(statData.主角.待报突破) && statData.主角.待报突破.length) {
      // ONLY inspect text inside <proficiency_panel>...</proficiency_panel> so mentioning an un-performed art in prose NEVER accidentally clears its pending breakthrough!
      const panelText = panelMatches.map(m => m[1]).join('\n');
      const before = statData.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$');
      const remaining = before.filter(rec => {
        const m = rec.match(/〈([^〉]+)〉/);
        return !(m && panelText.includes(m[1]));
      });
      cleared = before.length - remaining.length;
      statData.主角.待报突破 = remaining;
    }

    let wujiRes = null;
    const om = text.match(/<悟机契机>\s*(偶有所得|水到渠成|生死磨砺|玄境观澜)(?:\s*[｜|:：]([^<]+))?\s*<\/悟机契机>/);
    if (om) {
      wujiRes = evaluateWujiOpportunity(statData, {
        kind: om[1],
        reason: (om[2] || '').trim(),
        rng: opts && typeof opts.rng === 'function' ? opts.rng : defaultRng,
        forceGuaranteed: Boolean(opts && opts.forceGuaranteed),
      });
    }

    return { wujiRes, cleared };
  }

  function realmStepOf(b) {
    if (!b || typeof b !== 'object') return 0;
    const r = Math.max(0, Math.min(12, Number(b.境) || 0));
    if (r === 0) return 0;
    const st = { '初入': 1, '稳固': 2, '圆满': 3 }[String(b.阶段 || '初入')] || 1;
    return (r - 1) * 3 + st;
  }

  /**
   * 方案丙轻量护栏 ①：根据当前实时变量核验经脉虚实与大境硬锁（绝不掷骰、绝不卡日历），
   * 仅在存在经脉虚浮/受损或身处关键分水岭圆满时产出 1 段简洁 <engine_meridian_guard>。
   */
  function buildMeridianGuardBlock(statData) {
    const p = statData && statData.主角;
    if (!p || typeof p !== 'object') return '';
    const b = p.境界 || {};
    const r = Math.max(0, Math.min(12, Number(b.境) || 0));
    const st = String(b.阶段 || '无');
    const mer = p.经脉 || {};
    const mStatus = typeof mer === 'string' ? mer : String(mer.状态 || '通畅');
    const notes = [];

    if (mStatus && mStatus !== '通畅') {
      notes.push(`经脉当前为「${mStatus}」（新枝虚浮或脉损），在未经真硬仗磨合、静心化气或名医洗脉压实回「通畅」前，严禁判定稳妥跨入下一大境；若强冲必触折枝反噬。`);
    }

    if (st === '圆满') {
      const yjEntries = listYunjinEntries(statData);
      const hasAnyYj = yjEntries.length > 0;
      const hasXuanjing = yjEntries.some(x => x.obj && x.obj.类别 === '玄经');
      const yiCount = countProfAtLeast(statData, '意');
      const xinCount = countProfAtLeast(statData, '心');
      const daoCount = countProfAtLeast(statData, '道');

      if (r === 6) {
        const miss = [];
        if (!hasAnyYj) miss.push('尚未习得运劲法门');
        if (yiCount < 1) miss.push(`核心武学入「意」不足（${yiCount}/1）`);
        if (miss.length) {
          notes.push(`六破七「离体束气关」硬锁未备：${miss.join('、')}；缺锁强冲必致离体真气四散倒卷伤脉。`);
        }
      } else if (r === 8) {
        const miss = [];
        if (!hasXuanjing) miss.push('尚未修习完整契合的《玄经》');
        if (yiCount < 3) miss.push(`武学入「意」不足（${yiCount}/3）`);
        if (miss.length) {
          notes.push(`八叩玄「百廿八脉叩玄关」硬锁未备：${miss.join('、')}；缺锁强冲必致玄气倒灌重创心脉。`);
        }
      } else if (r === 9 || r === 10) {
        if (xinCount < 1) {
          notes.push(`玄门登阶硬锁未备：尚无核心武学达「心」（${xinCount}/1），严禁判定晋升下一玄门玉阶。`);
        }
      } else if (r === 11) {
        if (daoCount < 1) {
          notes.push(`叩问天楼硬锁未备：尚无本命核心武学达「道」（${daoCount}/1），严禁判定登临天楼。`);
        }
      }
    }

    if (!notes.length) return '';
    return `<engine_meridian_guard>\n【经脉树实况护栏】${notes.join('｜')}\n</engine_meridian_guard>`;
  }

  /**
   * 方案丙轻量护栏 ②：侦测单轮跨阶连破（步进 >= 2），自动标记新枝「虚浮岔脉」，防连破无代价。
   */
  function enforceChainBreakthroughBrittle(prevStep, statData) {
    if (!statData || !statData.主角 || !statData.主角.境界) return false;
    const curStep = realmStepOf(statData.主角.境界);
    if (prevStep > 0 && curStep - prevStep >= 2) {
      statData.主角.经脉 = statData.主角.经脉 || { 状态: '通畅', 受损处: [] };
      if (statData.主角.经脉.状态 === '通畅') {
        statData.主角.经脉.状态 = '虚浮岔脉';
      }
      const arr = Array.isArray(statData.主角.经脉.受损处)
        ? statData.主角.经脉.受损处.filter(x => x && x !== '$__META_EXTENSIBLE__$')
        : [];
      const tag = '乘势连破新枝未老（须先压实）';
      if (!arr.includes(tag)) arr.push(tag);
      statData.主角.经脉.受损处 = arr;
      return true;
    }
    return false;
  }

  function buildPendingPromptBlock(statData) {
    const pending = Array.isArray(statData && statData.主角 && statData.主角.待报突破)
      ? statData.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$')
      : [];
    if (!pending.length) return '';
    return `<engine_pending_proficiency>\n【待报招式破关】以下招式已由玩家落印破关或自创，请于本轮正文中自然演出其顿悟经过并输出对应 <proficiency_panel> 破招笺，演完后清空 /主角/待报突破：\n- ${pending.join('\n- ')}\n</engine_pending_proficiency>`;
  }

  function bindTavernHelper() {
    const on = typeof eventOn === 'function' ? eventOn : (rootScope.eventOn || (rootScope.parent && rootScope.parent.eventOn));
    const off = typeof eventRemoveListener === 'function' ? eventRemoveListener : (rootScope.eventRemoveListener || (rootScope.parent && rootScope.parent.eventRemoveListener));
    const inject = typeof injectPrompts === 'function' ? injectPrompts : (rootScope.injectPrompts || (rootScope.parent && rootScope.parent.injectPrompts));
    const uninject = typeof uninjectPrompts === 'function' ? uninjectPrompts : (rootScope.uninjectPrompts || (rootScope.parent && rootScope.parent.uninjectPrompts));
    const gv = typeof getVariables === 'function' ? getVariables : (rootScope.getVariables || (rootScope.parent && rootScope.parent.getVariables));
    if (typeof on !== 'function' || typeof gv !== 'function') return;

    const disposers = [];
    const subEvent = (evName, fn) => {
      if (!evName) return;
      on(evName, fn);
      if (typeof off === 'function') disposers.push(() => { try { off(evName, fn); } catch (_) {} });
    };

    const readLatestVars = async () => {
      const mvu = (typeof Mvu !== 'undefined' && Mvu) || rootScope.Mvu || (rootScope.parent && rootScope.parent.Mvu);
      if (mvu && typeof mvu.getMvuData === 'function') {
        try {
          const d = await mvu.getMvuData({ type: 'message', message_id: 'latest' });
          if (d && d.stat_data) return d;
        } catch (_) {}
      }
      for (const opt of [{ type: 'message', message_id: 'latest' }, { type: 'chat' }]) {
        try {
          const v = await gv(opt);
          if (v && v.stat_data) return v;
        } catch (_) {}
      }
      return null;
    };

    const evBeforeGen = resolveTavernEvent('GENERATION_AFTER_COMMANDS', 'generation_after_commands');
    const evMsgRecv = resolveTavernEvent('MESSAGE_RECEIVED', 'message_received');
    const evChatChanged = resolveTavernEvent('CHAT_CHANGED', 'chat_changed');
    const mvuEvents = (typeof Mvu !== 'undefined' && Mvu && Mvu.events) || (rootScope.Mvu && rootScope.Mvu.events) || (rootScope.parent && rootScope.parent.Mvu && rootScope.parent.Mvu.events);
    const evMvuEnd = (mvuEvents && mvuEvents.VARIABLE_UPDATE_ENDED) || 'mag_variable_update_ended';
    const getMsgs = typeof getChatMessages === 'function' ? getChatMessages : (rootScope.getChatMessages || (rootScope.parent && rootScope.parent.getChatMessages));
    let lastKnownRealmStep = 0;
    let initExemptTurn = false;
    let pendingTurnActive = false;
    let settling = false;
    let lastSettledMsgKey = '';
    const combatAcc = createCombatAcc();

    const isInitOrOpeningChat = async (sd) => {
      const heroName = String((sd && sd.主角 && sd.主角.姓名) || '').trim();
      if (!heroName || heroName === '未定') return true;
      try {
        const st = (typeof SillyTavern !== 'undefined' && SillyTavern) || rootScope.SillyTavern || (rootScope.parent && rootScope.parent.SillyTavern);
        const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
        if (ctx && Array.isArray(ctx.chat) && ctx.chat.length <= 3) return true;
      } catch (_) {}
      try {
        if (typeof getMsgs === 'function') {
          const rows = await getMsgs(-1);
          const last = Array.isArray(rows) && rows.length ? rows[rows.length - 1] : null;
          if (last && typeof last.message_id === 'number' && last.message_id <= 2) return true;
        }
      } catch (_) {}
      return false;
    };

    subEvent(evChatChanged, async () => {
      lastKnownRealmStep = 0;
      lastTurnSnap = null;
      initExemptTurn = false;
      pendingTurnActive = false;
      settling = false;
      lastSettledMsgKey = '';
      resetCombatAcc(combatAcc);
      try {
        if (typeof uninject === 'function') {
          await uninject(['djqln_pending_prof', 'djqln_meridian_guard', 'djqln_pending_realm', 'djqln_breakthrough_ready']);
        }
      } catch (_) {}
    });

    const isExtraAnalysis = () => {
      try {
        const mvu = (typeof Mvu !== 'undefined' && Mvu) || rootScope.Mvu || (rootScope.parent && rootScope.parent.Mvu);
        return Boolean(mvu && typeof mvu.isDuringExtraAnalysis === 'function' && mvu.isDuringExtraAnalysis() === true);
      } catch (_) { return false; }
    };

    let lastTurnSnap = null;

    subEvent(evBeforeGen, async (type, options, dryRun) => {
      try {
        if (dryRun === true || (options && options.dryRun === true) || isExtraAnalysis()) return;
        if (typeof uninject === 'function') {
          await uninject(['djqln_pending_prof', 'djqln_meridian_guard', 'djqln_pending_realm', 'djqln_breakthrough_ready']);
        }
        const vars = await readLatestVars();
        if (!vars || !vars.stat_data) return;
        initExemptTurn = await isInitOrOpeningChat(vars.stat_data);
        pendingTurnActive = !initExemptTurn;
        lastKnownRealmStep = initExemptTurn ? 0 : realmStepOf(vars.stat_data.主角 && vars.stat_data.主角.境界);
        lastTurnSnap = initExemptTurn ? null : captureRealmTurnSnapshot(vars.stat_data);
        const toInject = [];
        const block = buildPendingPromptBlock(vars.stat_data);
        if (block) toInject.push({ id: 'djqln_pending_prof', position: 'in_chat', depth: 1, role: 'system', content: block });
        const mGuard = buildMeridianGuardBlock(vars.stat_data);
        if (mGuard) toInject.push({ id: 'djqln_meridian_guard', position: 'in_chat', depth: 1, role: 'system', content: mGuard });
        const rPend = buildPendingRealmBlock(vars.stat_data);
        if (rPend) toInject.push({ id: 'djqln_pending_realm', position: 'in_chat', depth: 1, role: 'system', content: rPend });
        const rReady = buildBreakthroughReadyBlock(vars.stat_data);
        if (rReady) toInject.push({ id: 'djqln_breakthrough_ready', position: 'in_chat', depth: 1, role: 'system', content: rReady });
        if (toInject.length && typeof inject === 'function') {
          await inject(toInject);
        }
      } catch (e) {}
    });

    const settleBrittleAfterUpdate = async (mvuVars) => {
      if (settling || isExtraAnalysis() || !pendingTurnActive) return;
      pendingTurnActive = false;
      settling = true;
      try {
        const mvu = (typeof Mvu !== 'undefined' && Mvu) || rootScope.Mvu || (rootScope.parent && rootScope.parent.Mvu);
        const rv = typeof replaceVariables === 'function' ? replaceVariables : (rootScope.replaceVariables || (rootScope.parent && rootScope.parent.replaceVariables));
        const vars = (mvuVars && mvuVars.stat_data) ? mvuVars : await readLatestVars();
        if (!vars || !vars.stat_data) return;
        let aiText = '';
        let msgKey = '';
        try {
          if (typeof getMsgs === 'function') {
            const rows = await getMsgs(-1);
            const last = Array.isArray(rows) && rows.length ? rows[rows.length - 1] : null;
            aiText = String(typeof last === 'string' ? last : (last && (last.message || last.mes) || ''));
            if (last && typeof last === 'object' && last.message_id != null) {
              msgKey = `${last.message_id}:${last.swipe_id ?? ''}`;
            }
          }
        } catch (_) {}
        if (msgKey && msgKey === lastSettledMsgKey) return;
        if (msgKey) lastSettledMsgKey = msgKey;
        const exempt = initExemptTurn || await isInitOrOpeningChat(vars.stat_data);
        initExemptTurn = false;
        let dirty = false;
        if (!exempt && lastKnownRealmStep > 0 && enforceChainBreakthroughBrittle(lastKnownRealmStep, vars.stat_data)) {
          dirty = true;
        }
        if (!exempt) {
          const hRes = settleTurnHuohou(lastTurnSnap, vars.stat_data, aiText, combatAcc);
          if (hRes && hRes.changed) dirty = true;
        }
        lastKnownRealmStep = realmStepOf(vars.stat_data.主角 && vars.stat_data.主角.境界);
        lastTurnSnap = captureRealmTurnSnapshot(vars.stat_data);
        if (dirty) {
          if (mvu && typeof mvu.replaceMvuData === 'function') {
            await mvu.replaceMvuData(vars, { type: 'message', message_id: 'latest' });
          } else if (typeof rv === 'function') {
            await rv(vars, { type: 'message', message_id: 'latest' });
          }
        }
      } catch (e) {
      } finally {
        settling = false;
      }
    };
    subEvent(evMvuEnd, settleBrittleAfterUpdate);
    subEvent(evMsgRecv, () => {
      const mvu = (typeof Mvu !== 'undefined' && Mvu) || rootScope.Mvu || (rootScope.parent && rootScope.parent.Mvu);
      if (mvu && mvu.events && mvu.events.VARIABLE_UPDATE_ENDED) return;
      return settleBrittleAfterUpdate(null);
    });

    const cleanup = () => {
      while (disposers.length) {
        const fn = disposers.pop();
        try { fn(); } catch (_) {}
      }
    };
    try {
      if (typeof rootScope.addEventListener === 'function') {
        rootScope.addEventListener('pagehide', cleanup, { once: true });
        rootScope.addEventListener('unload', cleanup, { once: true });
        rootScope.addEventListener('script-unload', cleanup, { once: true });
      }
    } catch (_) {}
  }

  const API = Object.freeze({
    VERSION: '3.0.0',
    WUJI_COST,
    LINEAGE_BREAK_COST,
    NEXT_PROF,
    CREATE_ART_TIERS,
    CUSTOM_YUNJIN_COST,
    CUSTOM_XUANJING_COST,
    OPP_CHANCE,
    PITY_LIMIT,
    MILESTONE_CFG,
    HUOHOU_CFG,
    getNeededStakes,
    parseCombatPanelFromText,
    isQualifiedCombatMilestone,
    evalMartialMilestoneDelta,
    armMajorBreakthrough,
    getRealmWujiProfile,
    getBreakthroughWujiCost,
    checkCustomArtGate,
    checkCustomYunjinGate,
    checkCustomXuanjingGate,
    evaluateWujiOpportunity,
    attemptBreakthrough,
    createCustomArt,
    createCustomYunjin,
    createCustomXuanjing,
    settleTurnCultivation,
    realmStepOf,
    createCombatAcc,
    captureRealmTurnSnapshot,
    checkMajorRealmGates,
    settleTurnHuohou,
    buildMeridianGuardBlock,
    buildPendingRealmBlock,
    buildBreakthroughReadyBlock,
    enforceChainBreakthroughBrittle,
    buildPendingPromptBlock,
    bindTavernHelper,
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  try {
    rootScope.DJQLN_CULTIVATION = API;
    if (rootScope.parent && rootScope.parent !== rootScope) rootScope.parent.DJQLN_CULTIVATION = API;
  } catch (e) {}

  bindTavernHelper();
})(typeof globalThis !== 'undefined' ? globalThis : window);
