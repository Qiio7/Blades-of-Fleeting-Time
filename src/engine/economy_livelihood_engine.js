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
    { name: '金疮药', kind: '药', grade: '寻常', baseWen: 350, desc: '外敷止血良药，服之可回气血 20 点' },
    { name: '清瘴解毒丸', kind: '药', grade: '寻常', baseWen: 680, desc: '解寻常蛇毒与岭南瘴气，可缓毒蛊减益' },
    { name: '行路干粮饼', kind: '粮', grade: '寻常', baseWen: 60, desc: '耐放粗麦饼，远行充饥' },
    { name: '精钢长剑', kind: '兵', grade: '精良', baseWen: 4200, wpnCat: '剑', desc: '精良制式长剑，刃口锋利，导气顺畅' },
    { name: '精钢雁翎刀', kind: '兵', grade: '精良', baseWen: 4000, wpnCat: '刀', desc: '镖师与行伍常用精良单刀，锋韧耐用' },
    { name: '熟牛皮护心甲', kind: '甲', grade: '精良', baseWen: 3600, desc: '精良轻甲，兼顾护身与轻便' },
  ]);

  // 良驹车马目录（购入直接入 /主角/坐骑与伴兽，Engine 04 跨州赶路实时减免天数）
  const SHOP_MOUNTS = Object.freeze([
    { id: 'mt_qingcong', name: '青骢代步马', cat: '良驹', grade: '寻常', baseWen: 12000, speedPct: 15, realmEq: 0, desc: '州府马市常见脚力良驹，日行百五十里，跨州脚力减免 15%', trait: '耐粗料、行官道稳健' },
    { id: 'mt_guanzhong', name: '关中骏马', cat: '良驹', grade: '骏马', baseWen: 38000, speedPct: 30, realmEq: 0, desc: '秦川与官驿精选高头骏马，耐力出众，跨州脚力减免 30%', trait: '日行三百里，山道疾驰不喘' },
    { id: 'mt_saiwai', name: '塞外名驹', cat: '良驹', grade: '名驹', baseWen: 120000, speedPct: 45, realmEq: 0, desc: '燕云与大漠罕见良种名驹，神骏非常，跨州脚力减免 45% 且利战阵脱身', trait: '日行五百里，险途极速脱身' },
  ]);

  // 中高阶名铺硬货（名器兵甲、上等疗伤/稳脉秘药、坊间山传/脉传秘籍）
  const SHOP_HIGH_GOODS = Object.freeze([
    { name: '大还疗伤散', kind: '药', grade: '精良', baseWen: 12000, desc: '名药堂秘配膏散，服之回气血 45 点并稳住中轻外伤' },
    { name: '清脉稳气丸', kind: '药', grade: '珍品', baseWen: 35000, desc: '温养经脉良药，可化去「虚浮岔脉」并回真气 50 点' },
    { name: '雪参续命丹', kind: '药', grade: '奇珍', baseWen: 180000, desc: '百年雪参与古方合炼之保命奇药，气血真气全满并大幅拔愈重伤' },
    { name: '名器·青霜长剑', kind: '兵', grade: '名器', baseWen: 260000, wpnCat: '剑', desc: '百炼寒铁叠锻名剑，吹毛断发' },
    { name: '名器·雁翎宝刀', kind: '兵', grade: '名器', baseWen: 250000, wpnCat: '刀', desc: '名匠淬火长刀，沉锋破甲' },
    { name: '名器·金丝软甲', kind: '甲', grade: '名器', baseWen: 280000, desc: '贴身细织金丝软甲，寻常刀箭难入' },
    { name: '《青萍剑谱》', kind: '籍', grade: '精良', baseWen: 24000, skillBucket: '招式', skillName: '青萍剑', skillStyle: '剑', skillTier: '山传', qiCost: 7, desc: '江湖名传剑谱，行囊研习可习得山传剑法《青萍剑》' },
    { name: '《踏雪无痕图谱》', kind: '籍', grade: '珍品', baseWen: 78000, skillBucket: '身法', skillName: '踏雪无痕', skillTier: '脉传', qiCost: 11, specialty: '脱身', desc: '上乘轻功图谱，行囊研习可习得脉传身法《踏雪无痕》' },
    { name: '《金汤运劲抄本》', kind: '籍', grade: '珍品', baseWen: 135000, skillBucket: '运劲与玄经', skillName: '金汤', skillCat: '运劲', desc: '六破七必备正统运劲抄本，行囊研习可入门《金汤》' },
    { name: '《梅花袖箭图谱》', kind: '籍', grade: '精良', baseWen: 32000, skillBucket: '秘艺', skillName: '梅花袖箭', skillCat: '暗器', skillTier: '山传', qiCost: 6, desc: '江湖暗器图谱，行囊研习可习得山传秘艺《梅花袖箭》' },
  ]);

  // 暗市珍阁限量池（每半月×所在州确定性轮换 4 件：蕴意残卷、保命奇药、异兽珍料、暗楼密图）
  const BLACK_MARKET_POOL = Object.freeze([
    { id: 'bm_taibai', name: '《天峰五云剑》残卷', kind: '籍', grade: '奇珍', baseWen: 460000, skillBucket: '招式', skillName: '天峰五云剑', skillStyle: '剑', skillTier: '蕴意', qiCost: 22, desc: '流落暗市的白帝阁剑道残章，行囊研习可入门蕴意剑法《天峰五云剑》' },
    { id: 'bm_cangming', name: '《沧溟剑》残卷', kind: '籍', grade: '奇珍', baseWen: 440000, skillBucket: '招式', skillName: '沧溟剑', skillStyle: '剑', skillTier: '蕴意', qiCost: 23, desc: '暗市秘拍剑道古卷，行囊研习可入门蕴意剑法《沧溟剑》' },
    { id: 'bm_dahuandan', name: '百年赤雪参', kind: '药', grade: '奇珍', baseWen: 320000, desc: '长白与秦川绝壁百年老参，可救急续命、洗去岔脉并回满气血真气' },
    { id: 'bm_yuluwan', name: '洗脉玉露丸', kind: '药', grade: '珍品', baseWen: 95000, desc: '秘方洗脉奇丹，专化「虚浮岔脉」与经脉暗伤' },
    { id: 'bm_xuanyu', name: '寒潭玄鱼干', kind: '料', grade: '珍品', baseWen: 22000, desc: '异兽与名驹极爱之灵料，喂食立复「充盈」体况并涨亲近 +12' },
    { id: 'bm_zhuguo', name: '赤雪朱果', kind: '料', grade: '奇珍', baseWen: 38000, desc: '偏荒奇果，滋养山海异兽极品珍材，喂食复体况并涨亲近 +20' },
    { id: 'bm_beastarmor', name: '玄铁鞍甲', kind: '鞍', grade: '珍品', baseWen: 85000, desc: '百炼玄铁护鞍与兽甲，装予坐骑或伴兽可护身避刃' },
    { id: 'bm_secretmap', name: '暗楼秘境残图', kind: '信', grade: '珍品', baseWen: 65000, desc: '暗楼密售之古秘境与山海异兽出没手记，携入剧情可触发线索追查' },
    { id: 'bm_yuchang', name: '名器·寒芒鱼肠匕', kind: '兵', grade: '名器', baseWen: 240000, wpnCat: '短刃', desc: '暗市流转之贴身名匕，利破贴身护劲' },
  ]);

  // 十全《山海异兽录》静态图鉴真源（预留 R2 丹青槽 beasts/{slug}.webp，无图自动显示宋版朱砂兽印）
  const SHANHAI_BEAST_CODEX = Object.freeze([
    { id: 'chiwen', slug: 'chiwen', name: '螭吻', seal: '螭', owner: '野生无主（秦川冻蛟冰渊 / 洞庭东海深水）', prov: '秦川', realmEq: '玄二圆满（深水可抗玄三）', role: '镇渊奇兽', dailyForm: '墨黑小猫（琥珀金瞳、尾尖沾半星白霜，爱揣手讨河鲜、嫌火盆热茶，入水或护主方显镇渊真身）', brief: '无角古螭寒种，盘踞冰渊深水，掀涛起霜雾；离水战力折半，寒鳞精血乃绝世锻材。' },
    { id: 'zouwu', slug: 'zouwu', name: '驺吾', seal: '驺', owner: '大景皇室（琼华禁苑镇国·不归个人）', prov: '汴京', realmEq: '玄二稳固（护国可匹玄三初入）', role: '镇国仁兽', brief: '大若虎、五采毕具、尾长于身、日行千里而不践生草；景太祖所得瑞兽，非国难大典不出。' },
    { id: 'bo', slug: 'bo', name: '驳', seal: '驳', owner: '岑清昼（秦川·白帝阁）', prov: '秦川', realmEq: '玄一圆满～玄二初入', role: '伴兽兼坐骑', brief: '白身黑尾、独角虎牙、音如战鼓、食虎豹御兵；独认白衡与岑清昼，踏雪下山威压群伦。' },
    { id: 'xuangui', slug: 'xuangui', name: '旋龟', seal: '旋', owner: '真武宗门（襄州·紫霄古潭·不归个人）', prov: '襄州', realmEq: '玄一稳固（防极高）', role: '镇山古兽', brief: '鸟首虺尾、声如判木，玄甲沉潭数百年暗合玄武道统，唯宗门大劫或掌教焚香方浮水。' },
    { id: 'fuzhu', slug: 'fuzhu', name: '夫诸', seal: '夫', owner: '纪流徽（东越·移花仙宫）', prov: '东越', realmEq: '八生圆满', role: '引雾灵鹿', dailyForm: '雪白幼鹿 / 白獐（偶随出谷入市时微敛四角灵光，步态轻盈不惊世俗）', brief: '四角雪白神鹿，现则大水烟雾弥漫；栖万花溪琼殿雾海，独听玉笛《玉露》声唤。' },
    { id: 'tiangou', slug: 'tiangou', name: '天狗', seal: '狗', owner: '丐帮总舵（荆州·常随鲁川）', prov: '荆州', realmEq: '八生稳固～玄一初入', role: '御凶伴兽', brief: '状如狸而白首、音如榴榴、可以御凶；平日装邋遢老犬蜷破袄边，实能嗅百里凶煞暗蛊。' },
    { id: 'qinyuan', slug: 'qinyuan', name: '钦原', seal: '钦', owner: '白云裳（云滇·五毒教）', prov: '云滇', realmEq: '七生圆满（剧毒可胁玄一）', role: '毒蜂异种', dailyForm: '金纹玄壳大胡蜂（缩形静伏于发簪或药囊阴处，难辨异种，发难方化巨蜂）', brief: '状如蜂、大如鸳鸯，螫鸟兽则死、螫木则枯；栖五毒圣坛毒樟树巅，脆甲畏火。' },
    { id: 'bifang', slug: 'bifang', name: '毕方', seal: '毕', owner: '野生无主（巴蜀/南荒炎谷秘境）', prov: '巴蜀', realmEq: '八生圆满', role: '衔火奇禽', dailyForm: '单足朱红小雀（巴掌大小栖肩头打盹，打喷嚏偶迸细星，真战展翼化丈余赤鹤）', brief: '青身赤斑、一足白喙、衔火而行；不食五谷，炎羽火髓为百年一遇铸兵奇材。' },
    { id: 'zheng', slug: 'zheng', name: '狰', seal: '狰', owner: '野生无主（燕云/秦川北境荒原）', prov: '燕云', realmEq: '八生初入', role: '塞外猎兽', brief: '状如赤豹、五尾一角、音如击石；疾如赤电，五尾抽击如铁鞭，独行孤傲。' },
    { id: 'chenghuang', slug: 'chenghuang', name: '乘黄', seal: '乘', owner: '野生无主（徐海赤草北原 / 昭武关外机缘）', prov: '徐海', realmEq: '七生稳固（极速甩玄一）', role: '终极神骏坐骑', brief: '体大如骏马而修长似雪狐、背生玉角，跨州脚力减免 60%，极难强捕，唯重机缘可得。' },
  ]);

  function getBeastBondTier(aff) {
    const n = Math.max(0, Math.min(100, Number(aff || 0)));
    if (n >= 80) return { tier: '心意相通', desc: '心念微动即默契合击，闲时亦可于心海冷淡传念拌嘴（不口吐人言）' };
    if (n >= 41) return { tier: '灵犀熟稔', desc: '可于心海传递简短词句与危难预警（外人不闻，不口吐人言）' };
    return { tier: '灵犀初结', desc: '初通喜怒好恶与本能炸毛示警（尚难传清晰词句）' };
  }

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
    const highGoods = SHOP_HIGH_GOODS.map(s => ({
      ...s,
      buyWen: Math.round(s.baseWen * (s.kind === '药' || s.kind === '兵' ? warBoost : 1.0)),
    }));
    const horseDiscount = (curProv === '燕云' || curProv === '秦川' || curProv === '徐海') ? 0.92 : 1.0;
    const mounts = SHOP_MOUNTS.map(m => ({
      ...m,
      buyWen: Math.round(m.baseWen * horseDiscount),
    }));
    const blackMarket = getBlackMarketOffers(statData, warBoost);
    return { curProv, localNames: localOrigin.map(x => x.name), quotes, supplies, highGoods, mounts, blackMarket };
  }

  function getBlackMarketOffers(statData, warBoost = 1.0) {
    const curProv = (statData && statData.所在 && statData.所在.州) || '襄州';
    const t = (statData && statData.时序) || { 年: 2, 月: 3, 日: 1 };
    const halfMonth = (Number(t.日) || 1) <= 15 ? 1 : 2;
    const scored = BLACK_MARKET_POOL.map(item => ({
      item,
      score: hashSeed(`bm-${t.年}-${t.月}-${halfMonth}-${curProv}-${item.id}`),
    })).sort((a, b) => a.score - b.score);
    return scored.slice(0, 4).map(({ item }) => {
      const wave = 0.92 + hashSeed(`bmp-${t.年}-${t.月}-${halfMonth}-${curProv}-${item.id}`) * 0.18;
      return {
        ...item,
        buyWen: Math.round(item.baseWen * wave * (item.kind === '药' || item.kind === '兵' ? warBoost : 1.0)),
      };
    });
  }

  function findCatalogItem(itemName) {
    return SHOP_SUPPLIES.find(x => x.name === itemName)
      || SHOP_HIGH_GOODS.find(x => x.name === itemName)
      || BLACK_MARKET_POOL.find(x => x.name === itemName)
      || null;
  }

  function inferItemMeta(itemName, desc = '') {
    const sup = findCatalogItem(itemName);
    let cat = '杂物';
    let grade = /神兵/.test(desc) ? '神兵' : (/奇珍|百年|赤雪/.test(desc + itemName) ? '奇珍' : (/名器|珍品/.test(desc + itemName) ? '珍品' : (/精良/.test(desc) ? '精良' : '寻常')));
    if (sup) {
      if (sup.kind === '药') cat = '丹药';
      else if (sup.kind === '兵') cat = '兵器';
      else if (sup.kind === '甲') cat = '护具';
      else if (sup.kind === '籍') cat = '秘籍';
      else if (sup.kind === '信') cat = '信物';
      else cat = '杂物';
      if (sup.grade && ['寻常', '精良', '珍品', '奇珍', '神兵'].includes(sup.grade)) grade = sup.grade;
      else if (sup.grade === '名器') grade = '珍品';
    } else if (/药|丸|丹|散|膏|参/.test(itemName)) {
      cat = '丹药';
    } else if (/谱|卷|抄本|秘籍/.test(itemName)) {
      cat = '秘籍';
    } else if (/剑|刀|枪|棍|匕|弓|弩/.test(itemName)) {
      cat = '兵器';
    } else if (/甲|袍|衣|袄|裘/.test(itemName)) {
      cat = '护具';
    } else if (/图|令|牌|符/.test(itemName)) {
      cat = '信物';
    }
    return { cat, grade };
  }

  function getHeroEconTraitMod(statData) {
    let shopDiscount = 1.0;
    let beastCareDiscount = 1.0;
    let livelihoodPayMult = 1.0;
    const truth = getTruth();
    const list = truth && typeof truth.resolveHeroTraits === 'function'
      ? truth.resolveHeroTraits(statData && statData.主角)
      : [];
    for (const t of list) {
      const fx = t.fx || {};
      if (typeof fx.shopDiscount === 'number' && fx.shopDiscount > 0 && fx.shopDiscount < shopDiscount) {
        shopDiscount = fx.shopDiscount;
      }
      if (typeof fx.beastCareDiscount === 'number' && fx.beastCareDiscount > 0 && fx.beastCareDiscount < beastCareDiscount) {
        beastCareDiscount = fx.beastCareDiscount;
      }
      if (typeof fx.livelihoodPayMult === 'number' && fx.livelihoodPayMult > livelihoodPayMult) {
        livelihoodPayMult = fx.livelihoodPayMult;
      }
    }
    return { shopDiscount, beastCareDiscount, livelihoodPayMult };
  }

  function buyMarketItem(statData, itemName, unitWen, qty = 1, desc = '') {
    const gate = checkSceneGate(statData, 'market');
    if (!gate.ok) return { ok: false, reason: gate.reason };
    const n = Math.max(1, Math.min(20, Math.floor(Number(qty) || 1)));
    const tMod = getHeroEconTraitMod(statData);
    const effUnit = Math.max(1, Math.round(Math.max(1, Math.floor(Number(unitWen) || 0)) * tMod.shopDiscount));
    const cost = effUnit * n;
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

  function buyMount(statData, mountId) {
    const gate = checkSceneGate(statData, 'market');
    if (!gate.ok) return { ok: false, reason: gate.reason };
    const quotes = getMarketQuotes(statData);
    const mt = (quotes.mounts || []).find(x => x.id === mountId || x.name === mountId);
    if (!mt) return { ok: false, reason: '马市未见此良驹' };
    const cur = statData.主角 && statData.主角.坐骑与伴兽;
    if (cur && cur.类别 === '异兽') {
      return { ok: false, reason: `身畔已有山海异兽「${cur.名称}」，无须另购寻常马匹覆盖` };
    }
    let tradeIn = 0;
    if (cur && cur.名称) {
      const oldDef = SHOP_MOUNTS.find(x => x.name === cur.名称);
      tradeIn = oldDef ? Math.round(oldDef.baseWen * 0.4) : 4000;
    }
    const netCost = Math.max(0, mt.buyWen - tradeIn);
    const have = Number((statData.主角 && statData.主角.银两) || 0);
    if (have < netCost) {
      return { ok: false, reason: `囊中仅余 ${formatSilver(have)}，折抵后仍需 ${formatSilver(netCost)}` };
    }
    statData.主角.银两 = have - netCost;
    statData.主角.坐骑与伴兽 = {
      名称: mt.name,
      类别: '良驹',
      品阶: mt.grade,
      折合境界: 0,
      脚力减免: mt.speedPct,
      亲近: 55,
      体况: '充盈',
      鞍甲: (cur && cur.鞍甲) ? cur.鞍甲 : '',
      特质: mt.trait,
    };
    return { ok: true, mountName: mt.name, netCostWen: netCost, tradeInWen: tradeIn, remainWen: statData.主角.银两 };
  }

  function getCareCosts(mount, statData) {
    const disc = statData ? getHeroEconTraitMod(statData).beastCareDiscount : 1.0;
    const scale = (c) => ({
      feed: Math.max(100, Math.round(c.feed * disc)),
      feast: Math.max(200, Math.round(c.feast * disc)),
      heal: Math.max(200, Math.round(c.heal * disc)),
      armor: c.armor,
    });
    if (!mount || typeof mount !== 'object') return scale({ feed: 500, feast: 2000, heal: 2000, armor: 35000 });
    if (mount.类别 === '异兽' || mount.品阶 === '山海异兽') {
      return scale({ feed: 15000, feast: 28000, heal: 35000, armor: 85000 });
    }
    if (mount.品阶 === '名驹') return scale({ feed: 3000, feast: 8000, heal: 12000, armor: 48000 });
    if (mount.品阶 === '骏马') return scale({ feed: 1500, feast: 4500, heal: 6000, armor: 36000 });
    return scale({ feed: 500, feast: 1800, heal: 3000, armor: 24000 });
  }

  function careMountOrBeast(statData, actionType) {
    if (statData && statData.交锋 && statData.交锋.是否交锋) {
      return { ok: false, reason: '交锋激战未歇，无暇照料坐骑伴兽' };
    }
    const mt = statData && statData.主角 && statData.主角.坐骑与伴兽;
    if (!mt || typeof mt !== 'object' || !mt.名称) {
      return { ok: false, reason: '尚未购置良驹或结缘伴兽' };
    }
    const costs = getCareCosts(mt, statData);
    const have = Number((statData.主角 && statData.主角.银两) || 0);
    if (actionType === 'feed' || actionType === 'feast') {
      const cost = actionType === 'feast' ? costs.feast : costs.feed;
      if (have < cost) return { ok: false, reason: `囊中仅余 ${formatSilver(have)}，不足支付 ${formatSilver(cost)}` };
      statData.主角.银两 = have - cost;
      const gain = actionType === 'feast' ? 12 : 6;
      mt.亲近 = Math.min(100, (Number(mt.亲近) || 50) + gain);
      if (mt.体况 !== '受伤') mt.体况 = '充盈';
      const label = actionType === 'feast' ? (mt.类别 === '异兽' ? '珍材滋养' : '精料加餐') : (mt.类别 === '异兽' ? '灵料喂养' : '草料照料');
      return { ok: true, label, mountName: mt.名称, costWen: cost, affinity: mt.亲近, condition: mt.体况, remainWen: statData.主角.银两 };
    }
    if (actionType === 'heal') {
      if (mt.体况 !== '受伤' && mt.体况 !== '疲惫') return { ok: false, reason: `「${mt.名称}」此刻体况${mt.体况}，无须延医调理` };
      const cost = costs.heal;
      if (have < cost) return { ok: false, reason: `囊中仅余 ${formatSilver(have)}，不足支付诊药费 ${formatSilver(cost)}` };
      statData.主角.银两 = have - cost;
      mt.体况 = '充盈';
      mt.亲近 = Math.min(100, (Number(mt.亲近) || 50) + 5);
      return { ok: true, label: '延医调理', mountName: mt.名称, costWen: cost, affinity: mt.亲近, condition: mt.体况, remainWen: statData.主角.银两 };
    }
    if (actionType === 'armor') {
      const armorName = mt.类别 === '异兽' ? '玄铁护兽甲' : '精钢护马铠';
      if (mt.鞍甲 === armorName) return { ok: false, reason: `「${mt.名称}」已配妥「${armorName}」` };
      const cost = costs.armor;
      if (have < cost) return { ok: false, reason: `囊中仅余 ${formatSilver(have)}，不足购置「${armorName}」（需 ${formatSilver(cost)}）` };
      statData.主角.银两 = have - cost;
      mt.鞍甲 = armorName;
      return { ok: true, label: `配妥${armorName}`, mountName: mt.名称, costWen: cost, affinity: mt.亲近, condition: mt.体况, remainWen: statData.主角.银两 };
    }
    return { ok: false, reason: '未知养护方式' };
  }

  function resolveGearGrade(itemName, it, catDef) {
    const bagGrade = String((it && it.品阶) || '');
    const catGrade = String((catDef && catDef.grade) || '');
    if (bagGrade === '神兵' || catGrade === '神兵') return '神兵';
    if (['名器', '奇珍', '珍品'].includes(bagGrade) || ['名器', '奇珍', '珍品'].includes(catGrade)) return '名器';
    if (bagGrade === '精良' || catGrade === '精良') return '精良';
    const nameTxt = String(itemName || '');
    if (/神兵/.test(nameTxt)) return '神兵';
    if (/名器/.test(nameTxt)) return '名器';
    return '寻常';
  }

  function discardBagItem(statData, itemName, qty = 1) {
    const bag = (statData && statData.行囊) || {};
    const it = bag[itemName];
    if (!it || typeof it !== 'object' || (Number(it.数量) || 0) < 1) {
      return { ok: false, reason: `行囊中并无「${itemName}」` };
    }
    const curQty = Math.max(1, Math.floor(Number(it.数量) || 1));
    const dropN = qty === 'all' ? curQty : Math.max(1, Math.min(curQty, Math.floor(Number(qty) || 1)));
    const remain = curQty - dropN;
    if (remain <= 0) delete bag[itemName];
    else it.数量 = remain;
    return { ok: true, itemName, removed: dropN, remain };
  }

  function useBagItem(statData, itemName) {
    if (statData && statData.交锋 && statData.交锋.是否交锋) {
      return { ok: false, reason: '交锋未歇，请在正文中出手施用' };
    }
    const bag = (statData && statData.行囊) || {};
    const it = bag[itemName];
    if (!it || typeof it !== 'object' || (Number(it.数量) || 0) < 1) {
      return { ok: false, reason: `行囊中并无「${itemName}」` };
    }
    const catDef = findCatalogItem(itemName);
    const consumeOne = () => {
      it.数量 = (Number(it.数量) || 1) - 1;
      if (it.数量 <= 0) delete bag[itemName];
    };

    // 1. 兵器装备
    if (it.类别 === '兵器' || (catDef && catDef.kind === '兵')) {
      const grade = resolveGearGrade(itemName, it, catDef);
      const wCat = (catDef && catDef.wpnCat) || (/刀/.test(itemName) ? '刀' : (/枪|棍/.test(itemName) ? '枪棍' : (/匕/.test(itemName) ? '短刃' : '剑')));
      const oldWpn = statData.主角.手持兵刃;
      statData.主角.手持兵刃 = { ID: 'wpn_' + Date.now().toString(36), 名称: itemName, 品阶: grade, 类别: wCat, 耐久: 100 };
      consumeOne();
      if (oldWpn && oldWpn.名称 && oldWpn.名称 !== itemName) {
        const prev = bag[oldWpn.名称];
        if (prev && typeof prev === 'object') prev.数量 = (Number(prev.数量) || 0) + 1;
        else bag[oldWpn.名称] = { 名称: oldWpn.名称, 类别: '兵器', 品阶: oldWpn.品阶 === '名器' ? '珍品' : (oldWpn.品阶 || '寻常'), 数量: 1, 效用: `换下之旧兵刃（${oldWpn.品阶 || '寻常'}）` };
      }
      return { ok: true, summary: `已改执「${itemName}」（${grade}）` };
    }

    // 2. 护具穿戴
    if (it.类别 === '护具' || (catDef && catDef.kind === '甲')) {
      const grade = resolveGearGrade(itemName, it, catDef);
      const oldArm = statData.主角.护具衣物;
      statData.主角.护具衣物 = { ID: 'arm_' + Date.now().toString(36), 名称: itemName, 品阶: grade, 特征: it.效用 || '' };
      consumeOne();
      if (oldArm && oldArm.名称 && oldArm.名称 !== itemName) {
        const prev = bag[oldArm.名称];
        if (prev && typeof prev === 'object') prev.数量 = (Number(prev.数量) || 0) + 1;
        else bag[oldArm.名称] = { 名称: oldArm.名称, 类别: '护具', 品阶: oldArm.品阶 === '名器' ? '珍品' : (oldArm.品阶 || '寻常'), 数量: 1, 效用: `换下之旧护具（${oldArm.品阶 || '寻常'}）` };
      }
      return { ok: true, summary: `已穿妥「${itemName}」（${grade}）` };
    }

    // 3. 秘籍研习入门
    if (it.类别 === '秘籍' && catDef && catDef.skillBucket && catDef.skillName) {
      statData.主角.武学 = statData.主角.武学 || {};
      const bName = catDef.skillBucket;
      if (!statData.主角.武学[bName] || typeof statData.主角.武学[bName] !== 'object') {
        statData.主角.武学[bName] = { $meta: { extensible: true } };
      }
      const bucket = statData.主角.武学[bName];
      if (!bucket.$meta) bucket.$meta = { extensible: true };
      if (bucket[catDef.skillName]) {
        return { ok: false, reason: `已习得《${catDef.skillName}》，无须重复研习此谱` };
      }
      if (bName === '运劲与玄经') {
        bucket[catDef.skillName] = { 类别: catDef.skillCat || '运劲', 领悟度: '拙', 特质: '坊间抄本入门，凝气行脉' };
      } else if (bName === '身法') {
        bucket[catDef.skillName] = { 传承: catDef.skillTier || '山传', 领悟度: '拙', 耗气: catDef.qiCost || 6, 专长: catDef.specialty || '脱身' };
      } else if (bName === '秘艺') {
        bucket[catDef.skillName] = { 类别: catDef.skillCat || '暗器', 传承: catDef.skillTier || '山传', 领悟度: '拙', 耗气: catDef.qiCost || 6, 消耗物: '' };
      } else {
        bucket[catDef.skillName] = { 流派: catDef.skillStyle || '剑', 传承: catDef.skillTier || '山传', 领悟度: '拙', 耗气: catDef.qiCost || 7, 路数: '稳健', 配套同源: false };
      }
      consumeOne();
      return { ok: true, summary: `已研读「${itemName}」，初入门《${catDef.skillName}》（拙）` };
    }

    // 4. 异兽珍料 / 鞍甲
    if (catDef && (catDef.kind === '料' || catDef.kind === '鞍')) {
      const mt = statData.主角 && statData.主角.坐骑与伴兽;
      if (!mt || !mt.名称) return { ok: false, reason: '尚未购置良驹或结缘伴兽，暂无法施用此物' };
      if (catDef.kind === '鞍') {
        mt.鞍甲 = itemName;
        consumeOne();
        return { ok: true, summary: `已为「${mt.名称}」配妥「${itemName}」` };
      }
      const gain = /赤雪朱果/.test(itemName) ? 20 : 12;
      mt.亲近 = Math.min(100, (Number(mt.亲近) || 50) + gain);
      mt.体况 = '充盈';
      consumeOne();
      return { ok: true, summary: `已以「${itemName}」滋养「${mt.名称}」，体况充盈，亲近升至 ${mt.亲近}` };
    }

    // 5. 丹药服用（回气血/真气/稳虚浮岔脉）
    if (it.类别 === '丹药') {
      const hp = statData.主角.气血 || { 当前: 100, 上限: 100 };
      const qi = statData.主角.真气 || { 当前: 100, 上限: 100 };
      const notes = [];
      if (/续命|百年赤雪参/.test(itemName)) {
        hp.当前 = hp.上限 || 100;
        qi.当前 = qi.上限 || 100;
        if (statData.主角.经脉 && statData.主角.经脉.状态 === '虚浮岔脉') {
          statData.主角.经脉.状态 = '通畅';
          statData.主角.经脉.受损处 = [];
          notes.push('经脉归于通畅');
        }
        notes.push('气血真气尽复');
      } else if (/清脉|洗脉/.test(itemName)) {
        qi.当前 = Math.min(qi.上限 || 100, (Number(qi.当前) || 0) + 50);
        if (statData.主角.经脉 && (statData.主角.经脉.状态 === '虚浮岔脉' || statData.主角.经脉.状态 === '受损')) {
          statData.主角.经脉.状态 = '通畅';
          statData.主角.经脉.受损处 = [];
          notes.push('化去虚浮岔脉、经脉通畅');
        } else {
          notes.push('真气回升 50 点');
        }
      } else if (/大还疗伤/.test(itemName)) {
        hp.当前 = Math.min(hp.上限 || 100, (Number(hp.当前) || 0) + 45);
        notes.push('气血回升 45 点');
      } else if (/金疮/.test(itemName)) {
        hp.当前 = Math.min(hp.上限 || 100, (Number(hp.当前) || 0) + 20);
        notes.push('气血回升 20 点');
      } else if (/解毒|清瘴/.test(itemName)) {
        hp.当前 = Math.min(hp.上限 || 100, (Number(hp.当前) || 0) + 12);
        notes.push('瘴毒渐解');
      } else {
        hp.当前 = Math.min(hp.上限 || 100, (Number(hp.当前) || 0) + 25);
        notes.push('气血略复');
      }
      if (Array.isArray(statData.主角.伤势)) {
        if (/解毒|清瘴/.test(itemName)) {
          for (const inj of statData.主角.伤势) {
            if (inj && typeof inj === 'object' && (inj.类别 === '毒蛊' || /毒|瘴|蛊/.test(String(inj.名称 || '')))) {
              inj.已处理 = true;
            }
          }
        } else if (/续命|大还疗伤|金疮|百年赤雪参/.test(itemName)) {
          for (const inj of statData.主角.伤势) {
            if (inj && typeof inj === 'object' && inj.已处理 === false && (inj.类别 === '外伤' || inj.类别 === '内伤' || /续命|大还|百年/.test(itemName))) {
              inj.已处理 = true;
            }
          }
        }
      }
      if (statData.主角.生死 === '重伤垂危' && Number(hp.当前) >= 25) {
        statData.主角.生死 = '存活';
        notes.push('脱险苏醒');
      }
      statData.主角.气血 = hp;
      statData.主角.真气 = qi;
      consumeOne();
      return { ok: true, summary: `已服下「${itemName}」（${notes.join('，')}）` };
    }

    return { ok: false, reason: `「${itemName}」宜于正文中相机使用，无须在此消耗` };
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
    const tMod = getHeroEconTraitMod(statData);
    const payOf = (kind) => {
      const rank = livs[kind] || '初入行';
      const [rawLo, rawHi] = (LIVELIHOOD_PAY[kind] && LIVELIHOOD_PAY[kind][rank]) || [1500, 4000];
      return {
        rank,
        lo: Math.round(rawLo * tMod.livelihoodPayMult),
        hi: Math.round(rawHi * tMod.livelihoodPayMult),
      };
    };

    const jobs = [
      (() => {
        const p = payOf('镖师');
        const title = p.rank === '名家'
          ? `总镖押运重货赴${targetProv}`
          : (p.rank === '熟手' ? `护送贵重商镖往${targetProv}` : `护镖押往${targetProv}`);
        const desc = p.rank === '名家'
          ? `大镖局高薪延请名家总护朝贡珍货或世家秘匣直赴${targetProv}，沿途黑道觊觎，重酬厚赏。`
          : (p.rank === '熟手'
            ? `本地老镖局托付贵重药材丝茶商车前往${targetProv}交割，须提防绿林剪径，酬银丰厚。`
            : `本地老镖局急招护镖人手，押送一车干货药材前往${targetProv}交割，凭实绩涨镖师口碑。`);
        return {
          id: 'job_escort', kind: '镖师', rank: p.rank,
          title,
          payText: `${formatSilver(p.lo)} ～ ${formatSilver(p.hi)}`,
          desc,
        };
      })(),
      (() => {
        const p = payOf('缉盗');
        const title = p.rank === '名家'
          ? `${curProv}州衙重金海捕巨枭`
          : (p.rank === '熟手' ? `${curProv}州府花红缉拿悍匪` : `${curProv}州府花红缉凶`);
        const desc = p.rank === '名家'
          ? `按察司与州衙联合重金悬赏积年江洋巨盗，须硬手孤身或领队追缉验明正身，立功领重赏。`
          : (p.rank === '熟手'
            ? `州衙榜文悬赏盘踞山道的亡命惯匪头目，凭活口或首级验明领赏，兼涨江湖清望。`
            : `州衙榜文悬赏近郊流窜小匪窃贼，凭人头或生擒验明领赏，兼可积攒江湖声望。`);
        return {
          id: 'job_bounty', kind: '缉盗', rank: p.rank,
          title,
          payText: `${formatSilver(p.lo)} ～ ${formatSilver(p.hi)}`,
          desc,
        };
      })(),
      (() => {
        const coastal = curProv === '东越' || curProv === '杭州' || curProv === '江南';
        const kind = coastal ? '海客' : '游医';
        const p = payOf(kind);
        let title, desc;
        if (coastal) {
          title = p.rank === '名家'
            ? `${curProv}远洋重舶压阵护航`
            : (p.rank === '熟手' ? `${curProv}海贸商船押舱护航` : `${curProv}近海商船护航`);
          desc = p.rank === '名家'
            ? `大商帮远航重船重金延请海客名家坐镇压阵，抗衡风浪暗礁与凶悍海寇，成船按股厚酬。`
            : (p.rank === '熟手'
              ? `商舶装运紧俏海货出港，需老练海客压阵掌舵防贼，成船分红颇丰。`
              : `商舶近海装运海货，需通武艺识水性的护船海客压阵，风浪暗礁与海寇皆须提防。`);
        } else {
          title = p.rank === '名家'
            ? `${curProv}大户高人重金延请会诊`
            : (p.rank === '熟手' ? `${curProv}医庐诊治内伤寒毒` : `${curProv}坊市药铺坐堂助诊`);
          desc = p.rank === '名家'
            ? `州府豪门或高境武人重金下帖延请杏林圣手过府会诊陈年暗疾、奇蛊与经脉旧伤，诊礼极厚。`
            : (p.rank === '熟手'
              ? `坊间医庐与过路江湖客登门求医，专治跌打内伤、拔箭正骨与寒毒，按症候结诊金。`
              : `城中老药铺掌柜人手紧缺，坐堂助诊寻常伤寒跌打并按诊次抽成，最宜听闻本地市井暗闻。`);
        }
        return {
          id: 'job_local', kind, rank: p.rank,
          title,
          payText: `${formatSilver(p.lo)} ～ ${formatSilver(p.hi)}`,
          desc,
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
    const stake = Math.floor(Number(stakeWen));
    if (!Number.isFinite(stake) || stake <= 0) {
      return { ok: false, invalid: true, haveWen: Math.max(0, Number((statData && statData.主角 && statData.主角.银两) || 0)), stakeWen: 0 };
    }
    const have = Math.max(0, Number((statData && statData.主角 && statData.主角.银两) || 0));
    if (have < stake) {
      return { ok: false, insufficient: true, haveWen: have, stakeWen: stake };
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
    const delta = win ? stake * mult : -stake;
    statData.主角.银两 = Math.max(0, have + delta);
    return { ok: true, kind, stakeWen: stake, dice, sum, isTriple, win, deltaWen: delta, afterWen: statData.主角.银两 };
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
      const [rawLo, rawHi] = (LIVELIHOOD_PAY[kind] && LIVELIHOOD_PAY[kind][rank]) || [1000, 3000];
      const payMult = getHeroEconTraitMod(statData).livelihoodPayMult || 1.0;
      const lo = Math.round(rawLo * payMult);
      const hi = Math.round(rawHi * payMult);
      const charityNote = (kind === '游医' && rank !== '初入行' && /义诊/.test(actionText))
        ? '（注：本次为面向寻常街坊的民间义诊，仅收乡邻随喜薄礼或数百文茶水钱，绝非大户高人重金延请会诊，不可照名家/熟手厚礼硬塞数十两。）'
        : '';
      lines.push(`【营生行情锚定】当前「${kind}」口碑为【${rank}】，单次合规收益上限区间：${formatSilver(lo)} 至 ${formatSilver(hi)}（严禁超出物价凭空暴富）。${charityNote}`);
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
    const patchChatVars = async (updater) => {
      const uv = typeof updateVariablesWith === 'function'
        ? updateVariablesWith
        : (rootScope.updateVariablesWith || (rootScope.parent && rootScope.parent.updateVariablesWith));
      if (typeof uv === 'function') {
        try {
          await uv((v) => {
            const o = (v && typeof v === 'object') ? v : {};
            updater(o);
            return o;
          }, chatOpt);
          return true;
        } catch (_) {}
      }
      if (typeof gv === 'function' && typeof rv === 'function') {
        const cur = await gv(chatOpt);
        const next = (cur && typeof cur === 'object') ? { ...cur } : {};
        updater(next);
        const res = await rv(next, chatOpt);
        return res !== false;
      }
      return false;
    };
    const readSlot = async (floorId) => {
      const mvu = (typeof Mvu !== 'undefined' && Mvu) || rootScope.Mvu || (rootScope.parent && rootScope.parent.Mvu);
      const sources = [];
      if (Number.isInteger(floorId) && floorId >= 0) {
        const messageOpt = { type: 'message', message_id: floorId };
        sources.push(
          [mvu?.getMvuData?.bind(mvu), mvu?.replaceMvuData?.bind(mvu), messageOpt],
          [gv, rv, messageOpt],
        );
      }
      const latestOpt = { type: 'message', message_id: 'latest' };
      sources.push(
        [mvu?.getMvuData?.bind(mvu), mvu?.replaceMvuData?.bind(mvu), latestOpt],
        [gv, rv, latestOpt],
        [gv, rv, chatOpt],
      );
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
    const evGenStopped = resolveTavernEvent('GENERATION_STOPPED', 'generation_stopped');
    let generationQueue = Promise.resolve();
    let chatEpoch = 0;
    let sentHud = null;
    let lastSentHudBackup = null;
    const clearEconInjects = async () => {
      try {
        if (typeof uninject === 'function') await uninject(['djqln_economy_fact', 'djqln_hud_action_receipt']);
      } catch (_) {}
    };
    subEvent(resolveTavernEvent('CHAT_CHANGED', 'chat_changed'), () => {
      chatEpoch++;
      sentHud = null;
      lastSentHudBackup = null;
      clearEconInjects();
    });
    subEvent(evGenStopped, () => {
      sentHud = null;
      clearEconInjects();
    });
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
          const rawPending = Array.isArray(chatV?.djqln_hud_pending_actions) ? chatV.djqln_hud_pending_actions : [];
          const curFloor = Number.isInteger(msg?.message_id) ? msg.message_id : null;
          const freshPending = rawPending.filter((x) => {
            if (typeof x === 'string') return Boolean(x.trim());
            if (!x || !x.id || !x.summary) return false;
            if (curFloor !== null && Number.isInteger(x.floor) && curFloor > x.floor + 1) return false;
            return true;
          });
          if (freshPending.length > 5 && curFloor !== null) {
            for (let i = 5; i < freshPending.length; i++) {
              if (freshPending[i] && typeof freshPending[i] === 'object') {
                freshPending[i] = { ...freshPending[i], floor: curFloor };
              }
            }
          }
          if (freshPending.length !== rawPending.length || (freshPending.length > 5 && curFloor !== null)) {
            await patchChatVars((o) => { o.djqln_hud_pending_actions = freshPending; });
          }
          hudBatch = freshPending.slice(0, 5);
          const isSwipeReplay = !hudBatch.length && !userText && lastSentHudBackup
            && lastSentHudBackup.epoch === epoch && curFloor !== null && lastSentHudBackup.replyFloor === curFloor;
          const effectiveBatch = isSwipeReplay ? lastSentHudBackup.batch : hudBatch;
          if (effectiveBatch.length && Number.isInteger(msg?.message_id)) {
            const receipt = [
              '<engine_hud_action_receipt>',
              '【流年匣实算回执】玩家在上一间隙已于流年匣亲手完成以下操作（对应银两与物件/宗门均已实账更新，严禁在 JSONPatch 中重复扣款），请在本轮正文中自然带过并承接旁人反应：',
              ...effectiveBatch.map(x => `- ${typeof x === 'string' ? x : x.summary}`),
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
    const isExtraAnalysis = () => {
      try {
        const mvu = (typeof Mvu !== 'undefined' && Mvu) || rootScope.Mvu || (rootScope.parent && rootScope.parent.Mvu);
        return Boolean(mvu && typeof mvu.isDuringExtraAnalysis === 'function' && mvu.isDuringExtraAnalysis() === true);
      } catch (_) { return false; }
    };
    subEvent(evBeforeGen, (type, options, dryRun) => {
      if (dryRun === true || options?.dryRun === true || isExtraAnalysis()) {
        if (isExtraAnalysis()) clearEconInjects();
        return;
      }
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
          await clearEconInjects();
          if (!sent || sent.epoch !== epoch || epoch !== chatEpoch || (typeof rv !== 'function' && typeof updateVariablesWith !== 'function')) return;
          if (!row || row.is_system || row.is_user === true || (row.role && row.role !== 'assistant')) return;
          const recvId = Number(messageId);
          if (Number.isInteger(recvId) && recvId !== row.message_id) return;
          if (row.message_id < sent.floorId || (sent.userTurn && row.message_id === sent.floorId)) return;
          let removedAny = false;
          const ok = await patchChatVars((o) => {
            if (!Array.isArray(o.djqln_hud_pending_actions)) return;
            const remaining = [...o.djqln_hud_pending_actions];
            for (const item of sent.batch) {
              const index = remaining.findIndex(x => typeof item === 'string' ? x === item : x?.id === item.id);
              if (index >= 0) remaining.splice(index, 1);
            }
            if (remaining.length !== o.djqln_hud_pending_actions.length) {
              o.djqln_hud_pending_actions = remaining;
              removedAny = true;
            }
          });
          if (removedAny && !ok) return;
          lastSentHudBackup = { epoch, replyFloor: row.message_id, batch: sent.batch };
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
    VERSION: '1.0.0',
    LIVELIHOOD_PAY,
    SHOP_SUPPLIES,
    SHOP_MOUNTS,
    SHOP_HIGH_GOODS,
    BLACK_MARKET_POOL,
    SHANHAI_BEAST_CODEX,
    getBeastBondTier,
    checkSceneGate,
    getMarketQuotes,
    getBlackMarketOffers,
    buyMarketItem,
    sellMarketItem,
    buyMount,
    getCareCosts,
    careMountOrBeast,
    useBagItem,
    discardBagItem,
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
