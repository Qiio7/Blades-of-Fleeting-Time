/**
 * 《刀剑遣流年》Engine 07 · 双轨无感赌坊、八大营生与十二州行市经济引擎
 *
 * 设计哲学（青出于蓝双轨架构）：
 *  - 主轨（剧情内无感自动仲裁，零弹窗零打断）：
 *      1. 赌坊防口胡：仅当身处城镇/瓦市且玩家本轮输入含明确押注动作+注码时，后台真随机摇骰、核验账面银两、
 *         实扣/实发银两并静默注入 <engine_economy_fact> 给 AI 丝滑演出；单纯进赌坊查案不押注时完全静默！
 *      2. 营生与行商锚定：玩家在正文接镖/行医/缉盗/跑商/润笔/献艺/打猎/出海时，自动注入合法工钱区间、
 *         当前州实时特产行情价与押镖/出海真随机风波签，彻底杜绝口胡暴富。
 *  - 副轨（流年匣场景门控主动交互）：
 *      1. 随时可查《十二州特产行情录》与营生口碑（只读随身账本，绝不穿帮）。
 *      2. 买卖货栈、买药置刃、揭榜接单、手摇骰宝全部受 checkSceneGate() 严格门控：荒野/雪洞/战斗中自动灰锁。
 */
(function (rootScope) {
  'use strict';

  function getTruth() {
    if (rootScope.DJQLN_TRUTH) return rootScope.DJQLN_TRUTH;
    try {
      if (rootScope.parent && rootScope.parent.DJQLN_TRUTH) return rootScope.parent.DJQLN_TRUTH;
    } catch (e) {}
    if (typeof require === 'function') return require('./static_truth');
    return null;
  }

  const LIVELIHOOD_PAY = Object.freeze({
    '镖师': { '初入行': [3000, 8000], '熟手': [15000, 45000], '名家': [60000, 120000] },
    '行商': { '初入行': [5000, 15000], '熟手': [30000, 90000], '名家': [100000, 300000] },
    '缉盗': { '初入行': [5000, 15000], '熟手': [25000, 60000], '名家': [80000, 200000] },
    '游医': { '初入行': [200, 500], '熟手': [1000, 8000], '名家': [30000, 100000] },
    '文士': { '初入行': [200, 600], '熟手': [5000, 20000], '名家': [40000, 100000] },
    '乐伶': { '初入行': [300, 800], '熟手': [5000, 25000], '名家': [50000, 120000] },
    '猎户': { '初入行': [2000, 6000], '熟手': [12000, 35000], '名家': [50000, 120000] },
    '海客': { '初入行': [4000, 10000], '熟手': [20000, 55000], '名家': [80000, 200000] },
  });

  const SHOP_SUPPLIES = Object.freeze([
    { name: '金疮药', kind: '药', baseWen: 350, desc: '外敷止血良药，疗外伤必备' },
    { name: '清瘴解毒丸', kind: '药', baseWen: 680, desc: '解寻常蛇毒与岭南瘴气' },
    { name: '行路干粮饼', kind: '粮', baseWen: 60, desc: '耐放粗麦饼，远行充饥' },
    { name: '精钢长剑', kind: '兵', baseWen: 4200, desc: '精良制式长剑，刃口锋利' },
    { name: '精钢雁翎刀', kind: '兵', baseWen: 4000, desc: '镖师与行伍常用精良单刀' },
    { name: '熟牛皮护心甲', kind: '甲', baseWen: 3600, desc: '精良轻甲，兼顾护身与轻便' },
  ]);

  const ROAD_OMENS = Object.freeze([
    { w: 42, tag: '风平浪静', desc: '沿途官道平安，驿站顺利打尖，如期抵埠。' },
    { w: 26, tag: '天候阻滞', desc: '途中遇急雨泥泞或渡口起雾，行程多耗一日兼添草料杂费。' },
    { w: 20, tag: '绿林试探', desc: '荒岭隘口遇三五剪径毛贼盘道讨买路钱，可交涉亦可用武震慑。' },
    { w: 12, tag: '险遇劫货', desc: '黑道悍匪盯上此趟重货，夜宿破庙或峡谷时必有一番硬仗。' },
  ]);
  const NEG_PREFIX_RE = /(?:没|没有|未|并未|绝不|不|别|勿|莫|无意|不想|不去|不愿|懒得|拒绝|并非|岂会|怎会|绝无|不可)[\u4e00-\u9fa5]{0,2}$/;

  function resolveTavernEvent(key, fallbackLower) {
    try {
      const te = (typeof tavern_events !== 'undefined' && tavern_events)
        || rootScope.tavern_events
        || (rootScope.parent && rootScope.parent.tavern_events);
      if (te && te[key]) return te[key];
    } catch (e) {}
    return fallbackLower;
  }

  function hasPositiveMatch(text, regex) {
    const s = String(text || '');
    const flags = regex.flags.includes('g') ? regex.flags : regex.flags + 'g';
    const re = new RegExp(regex.source, flags);
    let m;
    while ((m = re.exec(s)) !== null) {
      const before = s.slice(Math.max(0, m.index - 8), m.index);
      const clauseTail = before.split(/[，。！？；,\.!?\n]/).pop() || '';
      if (!NEG_PREFIX_RE.test(clauseTail)) return true;
      if (m.index === re.lastIndex) re.lastIndex++;
    }
    return false;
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

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967296;
  }

  function formatSilver(wen) {
    const n = Math.max(0, Math.floor(Number(wen) || 0));
    const l = Math.floor(n / 1000);
    const r = n % 1000;
    if (l > 0 && r > 0) return `${l} 两 ${r} 文`;
    if (l > 0) return `${l} 两银`;
    return `${r} 文`;
  }

  /**
   * 场景门控检测：确保战斗中或荒野绝境时，无法凭空在流年匣摇骰子或做集市买卖。
   */
  function checkSceneGate(statData, mode) {
    if (statData && statData.交锋 && statData.交锋.是否交锋) {
      return { ok: false, reason: '交锋激战未歇，无暇理账或落注' };
    }
    const loc = `${(statData && statData.所在 && statData.所在.具体地点) || ''} ${(statData && statData.所在 && statData.所在.环境) || ''}`;
    const isWild = /(?:荒山|深山|雪洞|古墓|荒野|山林|峡谷|绝壁|密林|荒漠|毒谷|官道行途|海面|海上)/.test(loc);
    const isTown = /(?:城|府|镇|集|坊|市|街|瓦市|赌坊|酒楼|客栈|茶肆|港口|码头|画舫|医庐|镖局|衙门)/.test(loc);
    if (isWild && !isTown) {
      return { ok: false, reason: mode === 'casino' ? '身不在城镇瓦市，无处落注' : '身处荒野险途，暂不可于货栈集市采买变现' };
    }
    return { ok: true, reason: '' };
  }

  /**
   * 计算当前州实时特产行情（受月令季节、天下大势与跨州稀缺度确定性波动，绝不乱跳）。
   */
  function getMarketQuotes(statData) {
    const truth = getTruth();
    const allGoods = (truth && truth.PROVINCE_GOODS) || {};
    const curProv = (statData && statData.所在 && statData.所在.州) || '襄州';
    const t = (statData && statData.时序) || { 年: 2, 月: 3, 日: 1 };
    const trend = (statData && statData.江湖 && statData.江湖.天下大势) || '承平暗涌';
    const ws = rootScope.DJQLN_WORLD_SITUATION || (rootScope.parent && rootScope.parent.DJQLN_WORLD_SITUATION);
    const warBoost = (ws && typeof ws.getProvincePriceFactor === 'function')
      ? ws.getProvincePriceFactor(statData, curProv)
      : ((trend === '北疆告急' || trend === '烽火南燃') ? 1.18 : 1.0);

    const localOrigin = allGoods[curProv] || [];
    const quotes = [];

    for (const [originProv, list] of Object.entries(allGoods)) {
      const isLocal = originProv === curProv;
      let distFactor = 1.0;
      if (!isLocal && truth && typeof truth.findShortestRoute === 'function') {
        const rt = truth.findShortestRoute(originProv, curProv, 'foot');
        distFactor = rt.reachable ? Math.min(1.65, 1.08 + rt.daysFoot * 0.028) : 1.35;
      }
      for (const g of list) {
        const wave = 0.90 + hashSeed(`${t.年}-${t.月}-${curProv}-${g.name}`) * 0.22; // 0.90 ~ 1.12
        const buyPrice = Math.round(g.baseWen * (isLocal ? 0.88 : distFactor) * wave * (g.name.includes('铁') || g.name.includes('药') ? warBoost : 1.0));
        const sellPrice = Math.round(buyPrice * (isLocal ? 0.82 : 0.94));
        quotes.push({
          name: g.name,
          originProv,
          isLocal,
          buyWen: Math.max(50, buyPrice),
          sellWen: Math.max(40, sellPrice),
          trendTag: wave > 1.06 ? '行市紧俏' : (wave < 0.95 ? '货多价平' : '平价稳走'),
        });
      }
    }

    const supplies = SHOP_SUPPLIES.map(s => ({
      ...s,
      buyWen: Math.round(s.baseWen * (s.kind === '药' || s.kind === '兵' ? warBoost : 1.0)),
    }));
    return { curProv, localNames: localOrigin.map(x => x.name), quotes, supplies };
  }

  function inferItemMeta(itemName, desc = '') {
    const sup = SHOP_SUPPLIES.find(s => s.name === itemName);
    let cat = '杂物';
    let grade = /精良/.test(desc) ? '精良' : '寻常';
    if (sup) {
      if (sup.kind === '药') cat = '丹药';
      else if (sup.kind === '兵') cat = '兵器';
      else if (sup.kind === '甲') cat = '护具';
      else cat = '杂物';
      if (/精良/.test(sup.desc)) grade = '精良';
    } else if (/药|丸|丹|散|膏/.test(itemName)) {
      cat = '丹药';
    } else if (/剑|刀|枪|棍|匕|弓|弩/.test(itemName)) {
      cat = '兵器';
    } else if (/甲|袍|衣|袄|裘/.test(itemName)) {
      cat = '护具';
    }
    return { cat, grade };
  }

  function buyMarketItem(statData, itemName, unitWen, qty = 1, desc = '') {
    const gate = checkSceneGate(statData, 'market');
    if (!gate.ok) return { ok: false, reason: gate.reason };
    const n = Math.max(1, Math.min(20, Math.floor(Number(qty) || 1)));
    const cost = Math.max(1, Math.floor(Number(unitWen) || 0)) * n;
    const have = Number((statData.主角 && statData.主角.银两) || 0);
    if (have < cost) return { ok: false, reason: `囊中仅余 ${formatSilver(have)}，不足支付 ${formatSilver(cost)}` };

    const meta = inferItemMeta(itemName, desc);
    statData.主角.银两 = have - cost;
    statData.行囊 = statData.行囊 || {};
    const ex = statData.行囊[itemName];
    if (ex && typeof ex === 'object') {
      ex.名称 = ex.名称 || itemName;
      if (!['兵器', '护具', '丹药', '秘籍', '信物', '杂物'].includes(ex.类别)) ex.类别 = meta.cat;
      ex.数量 = (Number(ex.数量) || 0) + n;
    } else {
      statData.行囊[itemName] = {
        名称: itemName,
        类别: meta.cat,
        品阶: meta.grade,
        数量: n,
        效用: desc || `市集购入（进价约 ${unitWen} 文/份）`,
      };
    }
    return { ok: true, itemName, qty: n, costWen: cost, remainWen: statData.主角.银两 };
  }

  function sellMarketItem(statData, itemName, unitWen, qty = 1) {
    const gate = checkSceneGate(statData, 'market');
    if (!gate.ok) return { ok: false, reason: gate.reason };
    const bag = (statData && statData.行囊) || {};
    const ex = bag[itemName];
    const haveQty = ex && typeof ex === 'object' ? (Number(ex.数量) || 0) : 0;
    const n = Math.max(1, Math.min(haveQty, Math.floor(Number(qty) || 1)));
    if (haveQty < 1) return { ok: false, reason: `行囊中并无「${itemName}」` };

    const income = Math.max(1, Math.floor(Number(unitWen) || 0)) * n;
    ex.数量 = haveQty - n;
    if (ex.数量 <= 0) delete bag[itemName];
    statData.主角.银两 = (Number(statData.主角.银两) || 0) + income;
    return { ok: true, itemName, qty: n, incomeWen: income, remainWen: statData.主角.银两 };
  }

  /**
   * 依所在州与营生口碑生成 3 条本州真实营生委托。
   */
  function generateJobBoard(statData) {
    const truth = getTruth();
    const curProv = (statData && statData.所在 && statData.所在.州) || '襄州';
    const livs = (statData && statData.主角 && statData.主角.营生) || {};
    const nbs = Object.keys((truth && truth.PROVINCES && truth.PROVINCES[curProv] && truth.PROVINCES[curProv].neighbors) || {});
    const targetProv = nbs[0] || '汴京';
    const payOf = (kind) => {
      const rank = livs[kind] || '初入行';
      const [lo, hi] = (LIVELIHOOD_PAY[kind] && LIVELIHOOD_PAY[kind][rank]) || [1500, 4000];
      return { rank, lo, hi };
    };

    const jobs = [
      (() => {
        const p = payOf('镖师');
        return {
          id: 'job_escort', kind: '镖师', rank: p.rank,
          title: `护镖押往${targetProv}`,
          payText: `${formatSilver(p.lo)} ～ ${formatSilver(p.hi)}`,
          desc: `本地老镖局急招护镖人手，押送一车干货药材前往${targetProv}交割，凭实绩涨镖师口碑。`,
        };
      })(),
      (() => {
        const p = payOf('缉盗');
        return {
          id: 'job_bounty', kind: '缉盗', rank: p.rank,
          title: `${curProv}州府花红缉凶`,
          payText: `${formatSilver(p.lo)} ～ ${formatSilver(p.hi)}`,
          desc: `州衙榜文悬赏近郊流窜惯匪，凭人头或生擒验明领赏，兼可积攒江湖声望。`,
        };
      })(),
      (() => {
        const coastal = curProv === '东越' || curProv === '杭州' || curProv === '江南';
        const kind = coastal ? '海客' : '游医';
        const p = payOf(kind);
        return {
          id: 'job_local', kind, rank: p.rank,
          title: coastal ? `${curProv}近海商船护航` : `${curProv}坊市药铺义诊`,
          payText: `${formatSilver(p.lo)} ～ ${formatSilver(p.hi)}`,
          desc: coastal
            ? `商舶南下装运海货，需通武艺识水性的护船海客压阵，风浪暗礁与海寇皆须提防。`
            : `城中老药铺掌柜人手紧缺，按诊次抽成结银，最宜听闻本地市井暗闻。`,
        };
      })(),
    ];
    return jobs;
  }

  /**
   * 主轨核心 1：无感解析玩家剧情中的押注动作（如「拍出二两银子押大」「下500文押小」）。
   * 若未提及明确押注与注码，返回 null（绝不打扰去赌坊查案的纯剧情玩家！）。
   */
  function parseNaturalBet(userText) {
    const txt = String(userText || '');
    if (/(?:不想|不打算|没有|并未|未曾|绝不|不准备|假如|如果|倘若|要是|设想|梦见|回忆).{0,16}(?:押大|押小|买大|买小|押单|押双|押豹子|下注|落注|压大|压小|赌一把|比大小)/.test(txt)) return null;
    // Guard: NEVER re-roll or double-deduct a pre-settled casino receipt sent from HUD!
    if (/(?:【瓦市赌坊实算回执】|【瓦市赌坊·|【账房驳回】|勿重复扣|已由前端实扣|已由后台实算|开盅\s*\d-\d-\d)/.test(txt)) {
      return null;
    }
    const amount = /(?:\d+(?:\.\d+)?|[一二两三四五六七八九十半])\s*两(?:银子?)?|\d+\s*文(?:钱)?/.source;
    const choice = /[押买压](?:大|小|单|双|豹子)|下注|落注/.source;
    const pattern = new RegExp(`^(?:(?:我|主角)\\s*)?(?:已|当即|当场)?\\s*(?:(${choice})\\s*(${amount})|(?:掏出|拍出|拿出|放下|押上|下)?\\s*(${amount})(?:拍在桌上|放在桌上)?[，,：:\\s]*(?:庄家[，,：:]\\s*)?(${choice}))[。！!\\s]*$`);
    const match = pattern.exec(txt.trim());
    if (!match) return null;
    const side = match[1] || match[4];
    const kind = ({ 小: 'small', 单: 'odd', 双: 'even', 子: 'triple' })[side.slice(-1)] || 'big';
    const cleanTxt = match[2] || match[3];
    const cnMap = { '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10, '半': 0.5 };
    let stakeWen = 0;
    const mLiang = cleanTxt.match(/([一二两三四五六七八九十半\d]+(?:\.\d+)?)\s*两/);
    const mWen = cleanTxt.match(/(\d+)\s*文/);
    if (mLiang) {
      const raw = mLiang[1];
      const num = /^\d/.test(raw) ? Number(raw) : (cnMap[raw] || 1);
      stakeWen = Math.round(num * 1000);
    } else if (mWen) {
      stakeWen = Number(mWen[1]);
    }
    if (stakeWen <= 0) return null;
    return { kind, stakeWen };
  }

  function rollCasinoBet(statData, { kind = 'big', stakeWen = 200, rng = defaultRng } = {}) {
    const have = Math.max(0, Number((statData && statData.主角 && statData.主角.银两) || 0));
    if (have < stakeWen) {
      return { ok: false, insufficient: true, haveWen: have, stakeWen };
    }
    const die = () => Math.floor(rng() * 6) + 1;
    const dice = [die(), die(), die()];
    const sum = dice[0] + dice[1] + dice[2];
    const isTriple = dice[0] === dice[1] && dice[1] === dice[2];
    let win = false;
    let mult = 1;
    if (kind === 'triple') { win = isTriple; mult = 24; }
    else if (!isTriple) {
      if (kind === 'big' && sum >= 11 && sum <= 17) win = true;
      if (kind === 'small' && sum >= 4 && sum <= 10) win = true;
      if (kind === 'odd' && sum % 2 === 1) win = true;
      if (kind === 'even' && sum % 2 === 0) win = true;
    }
    const delta = win ? stakeWen * mult : -stakeWen;
    statData.主角.银两 = Math.max(0, have + delta);
    return { ok: true, kind, stakeWen, dice, sum, isTriple, win, deltaWen: delta, afterWen: statData.主角.银两 };
  }

  function pickRoadOmen(rng = defaultRng) {
    const totalW = ROAD_OMENS.reduce((a, b) => a + b.w, 0);
    let r = rng() * totalW;
    for (const o of ROAD_OMENS) {
      r -= o.w;
      if (r <= 0) return o;
    }
    return ROAD_OMENS[0];
  }

  /**
   * 主轨无感自动仲裁总入口（GENERATION_AFTER_COMMANDS）：
   *  - 侦测自然押注 → 实算骰宝并实扣银两，输出 <engine_economy_fact>
   *  - 侦测营生/行商动作 → 注入合法报酬上限、实时行市与押镖暗骰风波签
   */
  function buildPreTurnEconomyFact(statData, userText, rng = defaultRng) {
    const lines = [];
    const txt = String(userText || '');

    // 1. Seamless casino arbitration (strictly gated & only on explicit bet)
    const bet = parseNaturalBet(txt);
    if (bet) {
      const gate = checkSceneGate(statData, 'casino');
      if (!gate.ok) {
        lines.push(`【赌局场景驳回】${gate.reason}，不可凭空开局赌银。`);
      } else {
        const res = rollCasinoBet(statData, { kind: bet.kind, stakeWen: bet.stakeWen, rng });
        if (!res.ok) {
          lines.push(`【瓦市赌坊·账面核验】玩家意图下注 ${formatSilver(bet.stakeWen)}，但囊中实余仅 ${formatSilver(res.haveWen)}，庄家须当场冷笑拒注，严禁赊欠暴富。`);
        } else {
          const kName = { big: '押大', small: '押小', odd: '押单', even: '押双', triple: '押豹子' }[res.kind];
          lines.push(
            `【瓦市赌坊·已执行下注实算（银两已由后台实算落账；此回执仅记录已发生的下注，不要求额外补写下注或开盅过程，勿重复扣银）】下注 ${formatSilver(res.stakeWen)}（${kName}）｜开盅点数：${res.dice.join('-')}（总 ${res.sum} 点${res.isTriple ? '·豹子通杀' : ''}）｜结果：${res.win ? '赢取 +' + formatSilver(res.deltaWen) : '输去 -' + formatSilver(res.stakeWen)}｜实余盘缠：${formatSilver(res.afterWen)}。`
          );
        }
      }
    }

    // 2. Seamless livelihood & market grounding (honor explicit HUD job-board kind first; never hijack 游医/海客 via generic "揭榜"!)
    const actionText = txt.replace(/「[^」]*(?:」|$)|『[^』]*(?:』|$)|“[^”]*(?:”|$)|"[^"\n]*(?:"|$)/g, ' ')
      .split(/[。！？!?；;\n]/).map(sentence => sentence.replace(/(?:我对[^，,：:]{1,12}(?:说|道|讲|提到)|我(?:告诉|告知)[^，,：:]{1,12}|说道|说[：:])[^\n]*/, '')).join('。');
    const explicitJob = actionText.match(/【揭榜承接营生】[\s\S]*?[（(](镖师|行商|缉盗|游医|文士|乐伶|猎户|海客)[）)]/);
    const livMatch = explicitJob
      ? [explicitJob[1]]
      : [
          ['游医', /(?:我(?:为|替|给).{0,8}(?:看诊|诊治|开方|行针|义诊)|(?:看诊|诊治|行医|义诊)后(?:收|结)(?:取)?诊金)/g],
          ['海客', /(?:我(?:已)?(?:出海|跑船|护航)|(?:出海|护航)后(?:交货|结算|领工钱))/g],
          ['镖师', /(?:我(?:已)?(?:接下|接过|押送|护送|走镖|押镖|护镖)|(?:押镖|护镖)后(?:交镖|交割|领镖银))/g],
          ['行商', /(?:我(?:已)?(?:买入|卖出|购入|售出|倒卖|贩运|运货)|(?:货物|货品)交割)/g],
          ['文士', /(?:我(?:已)?(?:代书|抄书|讲学|写成|完成策论)|(?:文章|策论)交稿)/g],
          ['乐伶', /(?:我(?:已)?(?:登台献艺|登台弹琴|说书|献艺|卖艺)|(?:演出|献艺)后(?:收|结)(?:取)?赏钱)/g],
          ['猎户', /(?:我(?:已)?(?:猎得|打到|捕获|采得).{0,8}(?:猎物|药材|山货)|(?:猎物|山货)已(?:售出|交货))/g],
          ['缉盗', /(?:我(?:已)?(?:擒获|抓获|缉拿|押送)通缉犯|(?:通缉犯|人犯)已(?:交官|验明|领赏))/g],
        ].find(([, re]) => hasPositiveMatch(actionText, re));

    if (livMatch) {
      const [kind] = livMatch;
      const livs = (statData && statData.主角 && statData.主角.营生) || {};
      const rank = livs[kind] || '初入行';
      const [lo, hi] = (LIVELIHOOD_PAY[kind] && LIVELIHOOD_PAY[kind][rank]) || [1000, 3000];
      lines.push(`【营生行情锚定】当前「${kind}」口碑为【${rank}】，单次合规收益上限区间：${formatSilver(lo)} 至 ${formatSilver(hi)}（严禁超出物价凭空暴富）。`);
      if (kind === '镖师' || kind === '行商' || kind === '海客') {
        const omen = pickRoadOmen(rng);
        lines.push(`【路途风波参考】${omen.tag}：${omen.desc}（仅为可选候选，不代表途中事件已发生；AI 不得据此强制启程、遭劫或开战。）`);
      }
      if (kind === '行商') {
        const q = getMarketQuotes(statData);
        const locals = q.quotes.filter(x => x.isLocal).map(x => `${x.name}（本地买约 ${x.buyWen} 文·${x.trendTag}）`).join('、');
        if (locals) lines.push(`【${q.curProv}本地特产行情】${locals}`);
      }
    }

    if (!lines.length) return '';
    return `<engine_economy_fact>\n${lines.join('\n')}\n</engine_economy_fact>`;
  }

  function bindTavernHelper() {
    const on = typeof eventOn === 'function' ? eventOn : (rootScope.eventOn || (rootScope.parent && rootScope.parent.eventOn));
    const off = typeof eventRemoveListener === 'function' ? eventRemoveListener : (rootScope.eventRemoveListener || (rootScope.parent && rootScope.parent.eventRemoveListener));
    const inject = typeof injectPrompts === 'function' ? injectPrompts : (rootScope.injectPrompts || (rootScope.parent && rootScope.parent.injectPrompts));
    const uninject = typeof uninjectPrompts === 'function' ? uninjectPrompts : (rootScope.uninjectPrompts || (rootScope.parent && rootScope.parent.uninjectPrompts));
    const gv = typeof getVariables === 'function' ? getVariables : (rootScope.getVariables || (rootScope.parent && rootScope.parent.getVariables));
    const rv = typeof replaceVariables === 'function' ? replaceVariables : (rootScope.replaceVariables || (rootScope.parent && rootScope.parent.replaceVariables));
    const getMsgs = typeof getChatMessages === 'function' ? getChatMessages : (rootScope.getChatMessages || (rootScope.parent && rootScope.parent.getChatMessages));
    if (typeof on !== 'function' || typeof gv !== 'function') return;

    const disposers = [];
    const subEvent = (evName, fn) => {
      if (!evName) return;
      on(evName, fn);
      if (typeof off === 'function') disposers.push(() => { try { off(evName, fn); } catch (_) {} });
    };

    const chatOpt = { type: 'chat' };
    const readSlot = async (floorId) => {
      const mvu = (typeof Mvu !== 'undefined' && Mvu) || rootScope.Mvu || (rootScope.parent && rootScope.parent.Mvu);
      const messageOpt = { type: 'message', message_id: floorId };
      const sources = Number.isInteger(floorId) && floorId >= 0 ? [
        [mvu?.getMvuData?.bind(mvu), mvu?.replaceMvuData?.bind(mvu), messageOpt],
        [gv, rv, messageOpt],
      ] : [];
      sources.push([gv, rv, chatOpt]);
      for (const [get, replace, opt] of sources) {
        if (typeof get !== 'function') continue;
        try {
          const read = () => get(opt);
          const vars = await read();
          if (vars?.stat_data) return { vars, read, save: typeof replace === 'function' ? next => replace(next, opt) : null };
        } catch (_) {}
      }
      return null;
    };
    const latestRow = async () => {
      const rows = typeof getMsgs === 'function' ? await getMsgs(-1) : [];
      return Array.isArray(rows) ? rows[rows.length - 1] : null;
    };
    const rowText = row => String(row?.message || row?.mes || '').trim();
    const rowKey = row => JSON.stringify([row?.message_id, row?.send_date ?? null, rowText(row)]);
    const floorKey = row => JSON.stringify([rowKey(row), row?.swipe_id ?? 0]);
    const findReceipt = (vars, key) => (Array.isArray(vars?.djqln_casino_receipts)
      ? vars.djqln_casino_receipts.find(r => r?.key === key) : null)
      || (vars?.djqln_casino_receipt?.key === key ? vars.djqln_casino_receipt : null);

    const evBeforeGen = resolveTavernEvent('GENERATION_AFTER_COMMANDS', 'generation_after_commands');
    const evMsgRecv = resolveTavernEvent('MESSAGE_RECEIVED', 'message_received');
    let generationQueue = Promise.resolve();
    let chatEpoch = 0;
    let sentHud = null;
    subEvent(resolveTavernEvent('CHAT_CHANGED', 'chat_changed'), () => { chatEpoch++; sentHud = null; });
    const prepareGeneration = async (epoch, capturedRow) => {
      try {
        const msg = await capturedRow;
        const floor = floorKey(msg);
        const stillCurrent = async () => epoch === chatEpoch && floorKey(await latestRow()) === floor && epoch === chatEpoch;
        if (!await stillCurrent() || typeof inject !== 'function') return;
        if (typeof uninject === 'function') await uninject(['djqln_economy_fact', 'djqln_hud_action_receipt']);
        sentHud = null;
        const slot = await readSlot(msg?.message_id);
        const userText = msg && !msg.is_system && msg.is_user !== false && (!msg.role || msg.role === 'user') ? rowText(msg) : '';
        const bet = parseNaturalBet(userText);
        const key = bet && Number.isInteger(msg?.message_id) && msg.message_id >= 0 ? rowKey(msg) : null;
        let fact = '';
        if (slot && !bet) {
          fact = buildPreTurnEconomyFact(slot.vars.stat_data, userText);
        } else if (slot && key) {
          const existing = findReceipt(slot.vars, key);
          if (existing) {
            fact = existing.fact;
          } else if (slot.save && await stillCurrent()) {
            try {
              const next = JSON.parse(JSON.stringify(slot.vars));
              const settled = buildPreTurnEconomyFact(next.stat_data, userText);
              if (settled) {
                const ledger = Array.isArray(next.djqln_casino_receipts) ? next.djqln_casino_receipts : [];
                const legacy = next.djqln_casino_receipt;
                if (legacy?.key && !ledger.some(r => r?.key === legacy.key)) ledger.push(legacy);
                next.djqln_casino_receipts = [...ledger, { key, fact: settled }];
                delete next.djqln_casino_receipt;
                const result = await slot.save(next);
                if (result !== false && epoch === chatEpoch) {
                  const stored = await slot.read();
                  if (findReceipt(stored, key)?.fact === settled && stored.stat_data?.主角?.银两 === next.stat_data.主角?.银两) fact = settled;
                }
              }
            } catch (_) {}
          }
        }
        const toInject = [];
        let hudBatch = [];
        if (fact) {
          toInject.push({ id: 'djqln_economy_fact', position: 'in_chat', depth: 1, role: 'system', content: fact });
        }
        // 读取玩家在流年匣中完成的实算操作（采买/变卖/瓦市赌坊/开宗立派等），无感喂给本轮正文自然演绎
        try {
          const chatV = await gv({ type: 'chat' });
          const pending = Array.isArray(chatV?.djqln_hud_pending_actions) ? chatV.djqln_hud_pending_actions : [];
          hudBatch = pending.filter(x => typeof x === 'string' ? x : x?.id && x?.summary).slice(0, 5);
          if (hudBatch.length && Number.isInteger(msg?.message_id)) {
            const receipt = [
              '<engine_hud_action_receipt>',
              '【流年匣实算回执】玩家在上一间隙已于流年匣亲手完成以下操作（对应银两与物件/宗门均已实账更新，严禁在 JSONPatch 中重复扣款），请在本轮正文中自然带过并承接旁人反应：',
              ...hudBatch.map(x => `- ${typeof x === 'string' ? x : x.summary}`),
              '</engine_hud_action_receipt>',
            ].join('\n');
            toInject.push({ id: 'djqln_hud_action_receipt', position: 'in_chat', depth: 1, role: 'system', content: receipt });
          }
        } catch (_) {}
        if (toInject.length && await stillCurrent()) {
          const result = await inject(toInject);
          if (result !== false && epoch === chatEpoch && toInject.some(x => x.id === 'djqln_hud_action_receipt')) {
            sentHud = { epoch, floorId: msg.message_id, userTurn: Boolean(userText), batch: hudBatch };
          }
        }
      } catch (e) {}
    };
    subEvent(evBeforeGen, (type, options, dryRun) => {
      if (dryRun === true || options?.dryRun === true) return;
      const epoch = chatEpoch;
      const capturedRow = latestRow().then(row => row && { ...row }, () => null);
      generationQueue = generationQueue.then(() => prepareGeneration(epoch, capturedRow));
      return generationQueue;
    });

    subEvent(evMsgRecv, (messageId) => {
      const epoch = chatEpoch;
      const reply = latestRow().then(row => row && { ...row }, () => null);
      generationQueue = generationQueue.then(async () => {
        try {
          const row = await reply;
          const sent = sentHud;
          if (!sent || sent.epoch !== epoch || epoch !== chatEpoch || typeof rv !== 'function') return;
          if (!row || row.is_system || row.is_user === true || (row.role && row.role !== 'assistant')) return;
          if (Number.isInteger(messageId) && messageId !== row.message_id) return;
          if (row.message_id !== sent.floorId + 1 && (sent.userTurn || row.message_id !== sent.floorId)) return;
          const chatV = await gv(chatOpt);
          if (epoch !== chatEpoch || !Array.isArray(chatV?.djqln_hud_pending_actions)) return;
          const remaining = [...chatV.djqln_hud_pending_actions];
          for (const item of sent.batch) {
            const index = remaining.findIndex(x => typeof item === 'string' ? x === item : x?.id === item.id);
            if (index >= 0) remaining.splice(index, 1);
          }
          if (remaining.length !== chatV.djqln_hud_pending_actions.length) {
            const result = await rv({ ...chatV, djqln_hud_pending_actions: remaining }, chatOpt);
            if (result === false) return;
          }
          if (sentHud === sent) sentHud = null;
        } catch (_) {}
      });
      return generationQueue;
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
    VERSION: '0.9.0',
    LIVELIHOOD_PAY,
    SHOP_SUPPLIES,
    checkSceneGate,
    getMarketQuotes,
    buyMarketItem,
    sellMarketItem,
    generateJobBoard,
    parseNaturalBet,
    rollCasinoBet,
    buildPreTurnEconomyFact,
    bindTavernHelper,
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  try {
    rootScope.DJQLN_ECONOMY = API;
    if (rootScope.parent && rootScope.parent !== rootScope) rootScope.parent.DJQLN_ECONOMY = API;
  } catch (e) {}

  bindTavernHelper();
})(typeof globalThis !== 'undefined' ? globalThis : window);
