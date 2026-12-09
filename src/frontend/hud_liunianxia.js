// 刀剑遣流年 · 悬浮状态面板「流年匣」v2（宋版书刻极简风 · 研武惜流年 · 全年岁时日历 · 十二州舆图 · 防口胡坊市）
(() => {
  'use strict';

  const SEAL_IMG = '__ART_SEAL_EMBLEM__';
  const MAP_IMG = '__ART_MAP_DAJING__';
  const SECT_IMG = '__ART_SECT_FOUNDING__';
  const BLADE_DOCK_IMG = '__ART_BLADE_DOCK__';
  const BLADE_COMBAT_IMG = '__ART_BLADE_COMBAT__';
  const PORTRAIT_BASE_CFG = __DATA_PORTRAITS_JSON__;
  const BLADE_SVG = '<svg viewBox="0 0 28 28" width="18" height="18" fill="none" aria-hidden="true" style="display:block;flex-shrink:0;"><path d="M5.5 22.5L21.5 6.5M18.5 5.2L22.8 9.5" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/><path d="M22.5 22.5L7.2 7.2" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/><circle cx="6.2" cy="6.2" r="2.1" stroke="currentColor" stroke-width="1.4"/><path d="M9.6 5.2L5.2 9.6" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><path d="M20.2 8.2C22.2 10.2 22.6 12.6 21.8 14.8" stroke="#a5342e" stroke-width="1.5" stroke-linecap="round"/><circle cx="14" cy="14" r="1.4" fill="#b8944f"/></svg>';

  // 十二州标准坐标与题诗（徐海居西北西域戈壁、九华居齐鲁山东一带，诗句悉出《景国区域概览》）
  const MAP_NODES = {
    '徐海': { x: 16, y: 22, cap: '辽阳府', macro: '西北', desc: '西域边风，赤草滩、昭武关与残剑轩', poem: '斜阳望断尽野草，穷山密林恶狼嚎。白骨嶙峋石滩乱，猎猎罡风吹狂刀。' },
    '燕云': { x: 40, y: 20, cap: '苍梧边城', macro: '西北', desc: '北疆铁骑，龙骧堡与大漠孤烟', poem: '长河落日归瀚海，大漠霜气冽寒秋。斑驳碧血洗枯藤，万里黄沙葬吴钩。' },
    '秦川': { x: 35, y: 44, cap: '雍州府', macro: '中原', desc: '关陇剑风，凌霄峰与白帝阁', poem: '一点剑意千川缈，两袖白云万仞遥。侠影迷踪知何处？琼宫玉阙空寂寥。' },
    '汴京': { x: 58, y: 40, cap: '开封皇城', macro: '中原', desc: '大景帝都，三省六部与武成监', poem: '天街柳色常入梦，汴水烟华动春风。梁园天光影落日，醉裹貂裘向开封。' },
    '九华': { x: 79, y: 42, cap: '池州府', macro: '东海', desc: '齐鲁望岳，石佛禅钟、栖凤集与幽谷剑影', poem: '水榭藏锋山得意，孔雀离魂燕归来。敢与云台争秀色，妙雨莲华九重开。' },
    '襄州': { x: 52, y: 56, cap: '襄阳府', macro: '中原', desc: '汉水要冲，真武山与玉华集', poem: '茫茫高岭千云驻，巍巍秋风万木苏。玄冥何足画真武？以天为墨地为书。' },
    '巴蜀': { x: 25, y: 62, cap: '锦官城', macro: '西南', desc: '剑门天险，青城剑派与唐门', poem: '瞿塘白帝梦瑶女，巴山蜀道困朱颜。翠竹黄花犹似梦，情关不渡剑门关。' },
    '荆州': { x: 48, y: 71, cap: '江陵府', macro: '东南', desc: '洞庭烟波，水陆州与聚贤围', poem: '楚地烟波蒸云梦，潇湘雁叫锁晴岚。何须渔樵送风月？一片江天绕远帆。' },
    '江南': { x: 76, y: 59, cap: '姑苏府', macro: '东南', desc: '太湖烟雨，素月医庐与世家茶岭', poem: '淡淡炊烟窄窄桥，青青莲子熟菱角。点点流光醉浮灯，寸寸水墨怜芳草。' },
    '杭州': { x: 79, y: 71, cap: '杭州城', macro: '东南', desc: '钱塘大潮，衍圣书院与金雀画舫', poem: '千风不解杨柳态，明月看尽长堤媚。迤逦花港锁绣户，白鹭惊得烟波碎。' },
    '东越': { x: 72, y: 84, cap: '福州府', macro: '东南', desc: '移花仙宫，宁海市舶与海疆暗潮', poem: '山青青，水盈盈，两岸翠袖绕闲云。寂寞芙蓉寻江岸，晚霞泼溅石榴裙。' },
    '云滇': { x: 26, y: 84, cap: '大理府', macro: '西南', desc: '茶马古驿，劫花瘴海与古蛊秘传', poem: '毒火瘴烟何鲜妍，花海流萤抵万劫。焚断夕阳空山尽，枯树如灰鸦如血。' }
  };

  const ROAD_NETWORK = {
    '汴京': { '徐海': [8, 4, '北出官道入关东'], '秦川': [10, 5, '西行驰道经潼关'], '襄州': [7, 4, '南下汉水官道'] },
    '杭州': { '九华': [5, 3, '西南沿江官道'], '江南': [3, 2, '北循运河水路'], '襄州': [9, 5, '西北溯江转官道'] },
    '江南': { '杭州': [3, 2, '南循运河水路'], '九华': [5, 3, '沿江官道西上'], '襄州': [9, 5, '溯大江转汉水'], '东越': [7, 4, '南穿丘陵入闽越'] },
    '东越': { '江南': [7, 4, '北越丘陵官道'], '襄州': [12, 6, '西北跨山越江'], '云滇': [16, 9, '西穿南岭瘴疠山道'] },
    '九华': { '杭州': [5, 3, '东北往钱塘官道'], '江南': [5, 3, '顺江东下'] },
    '襄州': { '汴京': [7, 4, '北上中原官道'], '杭州': [9, 5, '顺江东下入浙'], '江南': [9, 5, '顺江东下入吴'], '东越': [12, 6, '东南穿山越泽'], '荆州': [5, 3, '南下汉水入江陵'] },
    '荆州': { '襄州': [5, 3, '北循汉水官道'], '秦川': [11, 6, '西北翻秦岭险道'], '巴蜀': [8, 5, '西溯三峡水路'], '云滇': [14, 8, '西南穿武陵入云滇'] },
    '巴蜀': { '秦川': [9, 5, '北出剑门古栈道'], '燕云': [15, 8, '北穿陇右抵边沙'], '荆州': [8, 5, '顺江东出夔门'] },
    '云滇': { '东越': [16, 9, '东穿百越深山'], '荆州': [14, 8, '东北出山入楚地'] },
    '秦川': { '汴京': [10, 5, '东出潼关官道'], '荆州': [11, 6, '南越秦岭商道'], '巴蜀': [9, 5, '南入剑门栈道'], '燕云': [10, 5, '北出边关入大漠'] },
    '徐海': { '燕云': [7, 4, '西越长城草原线'], '汴京': [8, 4, '南入中原官道'] },
    '燕云': { '徐海': [7, 4, '东入辽阳草原'], '秦川': [10, 5, '南入关陇边关'], '巴蜀': [15, 8, '西南经陇右栈道'] }
  };

  // 全年岁时江湖历（14 大传统与特色节庆 + 21 项固定江湖盛会与日程，按月排布）
  const ALMANAC = [
    { m: 1, d: 1, span: '正月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（春）', desc: '西湖深水孤坞三层挂三盏红灯，验资百两入场蒙面暗拍奇珍。' },
    { m: 1, d: 15, span: '正月十三至十七', kind: '节庆', prov: '十二州', name: '上元灯会', desc: '汴京御道鳌山灯棚、西湖画舫灯船与姑苏水巷花灯，连宵弛禁猜灯谜。' },
    { m: 2, d: 1, span: '二月初', kind: '日程', prov: '杭州·江南', name: '衍圣与四照书院春季入院考', desc: '考经世策论与山长面试，招录寄读学子与清流客卿。' },
    { m: 2, d: 12, span: '二月十二花朝', kind: '日程', prov: '东越', name: '移花仙宫花朝选徒', desc: '万花溪秘谷考「盲嗅辨十草」与「听笛定心神」，择清雅女徒或药阁客卿。' },
    { m: 2, d: 15, span: '二月中旬（逢科年）', kind: '日程', prov: '汴京', name: '大景文科春闱会试', desc: '礼部贡院开考、三月杏榜发榜暨金殿传胪，书院举子赴京角逐。' },
    { m: 2, d: 15, span: '二月中旬', kind: '节庆', prov: '十二州', name: '花朝赏红', desc: '百花初绽枝头系红绸，东越万花溪与姑苏园林游赏最盛。' },
    { m: 2, d: 19, span: '二月十七至廿一', kind: '节庆', prov: '东越·杭州', name: '祭海神节', desc: '宁海大埠海神庙祈福请镇浪平安符，千帆祭浪、海市开箱与踏浪比试。' },
    { m: 2, d: 19, span: '二月十九', kind: '日程', prov: '东越', name: '祭海大典', desc: '闽海潮生帮与宁海市舶司共主开海大祭、踏浪抢红旗与远洋红货开标。' },
    { m: 3, d: 1, span: '三月初一', kind: '日程', prov: '十二州', name: '大景风云榜春季放榜', desc: '司玄阁外司与两大书院合议重排潜龙、名宿、玄门三榜，传遍茶楼。' },
    { m: 3, d: 3, span: '三月初三上巳', kind: '日程', prov: '襄州', name: '真武与玉真观开山招生', desc: '登三千六百级紫霄阶、验骨辨脉、持木剑迎风立道心。' },
    { m: 3, d: 5, span: '三月初一至初七', kind: '节庆', prov: '十二州', name: '清明大节', desc: '寒食青团、细雨踏青扫墓、放纸鸢与品头茬明前春茶。' },
    { m: 3, d: 18, span: '三月十八至廿二', kind: '日程', prov: '江南·杭州', name: '春水诗剑会', desc: '四照与衍圣书院轮办，画舫青衿文席斗诗、水上浮台寒水试剑。' },
    { m: 4, d: 1, span: '四月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（夏）', desc: '季初密阁暗拍，常现古兵刃、秘药与失传残卷。' },
    { m: 4, d: 8, span: '四月初六至初十', kind: '节庆', prov: '九华·汴京', name: '浴佛法会', desc: '九华石佛禅寺与汴京相国寺香汤浴佛、施斋辩经、罗汉坪以武会友。' },
    { m: 4, d: 18, span: '四月十六至二十', kind: '节庆', prov: '汴京·十二州', name: '万寿节', desc: '元狩天子寿诞普天同庆，宣德门彩楼赐酒、特赦轻囚与御街万灯。' },
    { m: 4, d: 18, span: '四月十八', kind: '日程', prov: '汴京', name: '万寿大典', desc: '武成监校场献艺、琼华诗宴与御前恩赏，太后党阉党与暗潮齐聚京师。' },
    { m: 5, d: 1, span: '五月初一至初十', kind: '日程', prov: '云滇', name: '云滇端午百毒药市', desc: '漱玉集外盘虬岭灯火三里，交易解瘴丹、续筋膏与南疆奇毒珍草。' },
    { m: 5, d: 5, span: '五月初二至初八', kind: '节庆', prov: '十二州', name: '端午与道醮', desc: '悬艾饮雄黄，洞庭锦江百舸竞渡，真武山设端午祈福清醮。' },
    { m: 5, d: 5, span: '五月初五端午', kind: '日程', prov: '荆州', name: '丐帮端午聚贤收徒', desc: '洞庭青螺泽摆百桌雄黄酒，扛住同境弟子十招不退即领一袋麻布入门。' },
    { m: 6, d: 6, span: '六月初六至初九', kind: '日程', prov: '巴蜀·江南', name: '百工机巧会', desc: '唐门外堂与名匠坊联办，设铸兵试锋、机括暗器与辨药解毒三大斗巧场。' },
    { m: 7, d: 1, span: '七月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（秋）', desc: '盛夏暗拍会，各地豪商与江湖暗客云集西湖。' },
    { m: 7, d: 7, span: '七月初五至初九', kind: '节庆', prov: '十二州', name: '七夕乞巧', desc: '乞巧市集、湖畔曲会与屋脊观星，最宜知己吐露真心或定情。' },
    { m: 7, d: 7, span: '七月初七至十二', kind: '日程', prov: '荆州', name: '少年潜龙会', desc: '聚贤围八角青石大擂，三十岁以下三至七生俊杰论武，直通秋季潜龙榜。' },
    { m: 7, d: 15, span: '七月十三至十七', kind: '节庆', prov: '十二州', name: '中元大祭', desc: '百里河灯水陆道场，城郊偶开夜雾暗市淘宝，旧仇秘闻皆易现踪。' },
    { m: 7, d: 25, span: '七月下旬截止投帖', kind: '日程', prov: '十二州', name: '大景州武举乡试（八月开考）', desc: '年满十六、身家清白且二生以上武生与江湖散人皆可赴州武庠应试。' },
    { m: 8, d: 1, span: '八月初', kind: '日程', prov: '杭州·江南', name: '衍圣与四照书院秋季入院考', desc: '秋日开榜纳士，亦为武举与科举前清流聚议之期。' },
    { m: 8, d: 15, span: '八月十二至十八', kind: '节庆', prov: '十二州', name: '中秋佳节', desc: '钱塘看大潮、丹桂秋蟹桂花酿，最宜与故人知己瓦脊月下夜谈。' },
    { m: 8, d: 28, span: '八月底至九月中旬', kind: '日程', prov: '汴京', name: '汴京武成监秋闱会试', desc: '武举人与宗室边军青年同台角逐，沈掌院与岳总教习联袂主考。' },
    { m: 9, d: 1, span: '九月初一', kind: '日程', prov: '十二州', name: '大景风云榜秋季放榜', desc: '秋日重排天下三榜，名动一州者可入潜龙榜或名宿榜。' },
    { m: 9, d: 9, span: '九月初七至十二', kind: '节庆', prov: '十二州', name: '重阳登高', desc: '登高佩茱萸、饮菊花酒，武林素爱重阳约战论剑敬老求指点。' },
    { m: 9, d: 9, span: '九月初九重阳', kind: '日程', prov: '秦川', name: '白帝阁重阳试剑招生', desc: '凌霄峰雪剑坪执木剑撑过执事三十招不折剑意，方许入白帝阁外门。' },
    { m: 9, d: 15, span: '九月十五至十九', kind: '日程', prov: '燕云·徐海', name: '边军秋猎', desc: '玄甲军与镇西军联合秋猎大阅，特许猎户镖师入义勇猎队搏良驹重赏。' },
    { m: 10, d: 1, span: '十月初一至初四', kind: '节庆', prov: '北方诸州', name: '寒衣节', desc: '焚彩纸冥衣、换冬装夹袄，边关祭阵亡将士与封关前最后大集。' },
    { m: 10, d: 1, span: '十月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（冬）', desc: '岁末最后一轮孤坞暗拍，押轴重器多在此夜现世。' },
    { m: 10, d: 23, span: '十月霜降前后', kind: '日程', prov: '巴蜀', name: '蜀中唐门霜降外堂招匠', desc: '外姓大师兄祝南星主考盲拆机簧与辨毒避瘴，广招外堂巧匠。' },
    { m: 11, d: 10, span: '冬月至腊月中旬', kind: '日程', prov: '秦川', name: '秦川暮霜雪市', desc: '暮霜雪刀会霍狼坐镇，交易塞北良驹、陨铁锻材与关外奇货。' },
    { m: 11, d: 20, span: '冬月至腊月初', kind: '日程', prov: '所入宗门', name: '宗门年终排位大比', desc: '已入宗门或自立堂口者同境车轮论武，争年终赏银与长老指点。' },
    { m: 11, d: 21, span: '冬月十八至廿五', kind: '节庆', prov: '十二州', name: '冬至祭典', desc: '南郊祭天、望族祠堂冬祭，南汤圆北饺子，长夜围炉养脉论武。' },
    { m: 12, d: 8, span: '腊月初六至廿五', kind: '节庆', prov: '十二州', name: '腊八封剑', desc: '佛寺道观施腊八粥、腊月廿四洗剑封炉与商行镖局年关清账分红。' },
    { m: 12, d: 26, span: '腊月廿六至廿八', kind: '日程', prov: '襄州·中原', name: '群侠论剑会', desc: '各派掌门、名宿与新立宗主岁末议事论剑，观战极易触发武道悟机。' },
    { m: 12, d: 28, span: '腊月廿七至正月初六', kind: '节庆', prov: '十二州', name: '除夕与春节', desc: '换桃符饮屠苏守岁迎新，除夕封刀、初五开市，年前急镖佣金涨五成。' }
  ];

  const MONTH_CN = ['', '正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
  const REALM_INFO = [
    ['未开脉', 0], ['一生', 2], ['二生', 4], ['三生', 6], ['四生', 9],
    ['五生', 12], ['六生', 16], ['七生', 21], ['八生', 26],
    ['玄一', 33], ['玄二', 41], ['玄三', 50], ['天楼', 62]
  ];
  const PROF_ORDER = ['拙', '灵', '意', '心', '道'];
  const PROF_NEXT_REQ = {
    '拙': { next: '灵', cost: 3, label: '消耗 3 份悟机' },
    '灵': { next: '意', cost: 8, label: '消耗 8 份悟机' },
    '意': { next: '心', cost: 15, label: '消耗 15 份悟机' },
    '心': { next: '道', cost: 30, label: '消耗 30 份悟机' },
    '道': null
  };

  function resolveHostWindow() {
    try {
      if (window.parent && window.parent !== window && window.parent.document && window.parent.document.body) {
        return window.parent;
      }
    } catch (e) {}
    return window;
  }

  const hostWin = resolveHostWindow();
  const hostDoc = hostWin.document;
  const LIFECYCLE_KEY = '__DJQLN_HUD_LIFECYCLE__';
  try {
    if (hostWin[LIFECYCLE_KEY] && typeof hostWin[LIFECYCLE_KEY].destroy === 'function') {
      hostWin[LIFECYCLE_KEY].destroy();
    }
  } catch (_) {}
  const oldHost = hostDoc.getElementById('djqln-hud-host');
  if (oldHost) oldHost.remove();
  const oldDockHost = hostDoc.getElementById('djqln-dock-host');
  if (oldDockHost) oldDockHost.remove();
  const oldRoot = hostDoc.getElementById('djqln-hud-root');
  if (oldRoot) oldRoot.remove();
  const oldStyle = hostDoc.getElementById('djqln-hud-style');
  if (oldStyle) oldStyle.remove();

  let destroyed = false;
  const disposers = [];
  function addDisposer(fn) {
    if (typeof fn === 'function') disposers.push(fn);
  }
  function onTarget(target, type, fn, opts) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(type, fn, opts);
    addDisposer(() => {
      try { target.removeEventListener(type, fn, opts); } catch (_) {}
    });
  }

  // 效仿《龙族小手机》：挂在 <html> (documentElement) 下彻底避开 <body> 变换/缩放裁切，Shadow DOM 内由 visualViewport 显式锁定像素几何（绝不依赖易塌缩的 % / vw / dvh）
  const hudHost = hostDoc.createElement('div');
  hudHost.id = 'djqln-hud-host';
  hudHost.style.cssText = 'display:block;position:fixed;top:0;left:0;width:0;height:0;z-index:2147483000;pointer-events:none;border:none;background:transparent;margin:0;padding:0;overflow:visible;';
  const hudShadow = hudHost.attachShadow({ mode: 'open' });
  let dockShadow = null;
  let dockRoot = null;
  let formSheldEl = null;
  const $id = (id) => hudShadow.getElementById(id) || (dockShadow ? dockShadow.getElementById(id) : null);

  function formatSilver(wen) {
    const n = Math.max(0, Math.floor(Number(wen) || 0));
    const l = Math.floor(n / 1000);
    const r = n % 1000;
    if (l > 0 && r > 0) return `${l} 两 ${r} 文`;
    if (l > 0) return `${l} 两银`;
    return `${r} 文`;
  }

  function esc(s) {
    const AMP = String.fromCharCode(38);
    return String(s == null ? '' : s)
      .replace(/&/g, AMP + 'amp;')
      .replace(/</g, AMP + 'lt;')
      .replace(/>/g, AMP + 'gt;')
      .replace(/"/g, AMP + 'quot;')
      .replace(/'/g, AMP + '#39;');
  }

  function getRealmName(b) {
    if (!b) return '未开脉';
    const idx = Math.max(0, Math.min(12, Number(b.境) || 0));
    const base = b.名称 || REALM_INFO[idx][0];
    return (b.阶段 && b.阶段 !== '无') ? `${base} · ${b.阶段}` : base;
  }

  function getMeridianText(m) {
    if (!m) return '通畅';
    if (typeof m === 'string') return m;
    return m.状态 || '通畅';
  }

  function flattenArts(wuxue) {
    const out = [];
    if (!wuxue || typeof wuxue !== 'object') return out;
    const buckets = ['招式', '运劲与玄经', '身法', '秘艺'];
    const hasBucket = buckets.some(k => wuxue[k] && typeof wuxue[k] === 'object');
    if (hasBucket) {
      buckets.forEach(cat => {
        const obj = wuxue[cat];
        if (!obj || typeof obj !== 'object') return;
        Object.entries(obj).forEach(([name, info]) => {
          if (name === '$meta' || !info || typeof info !== 'object') return;
          out.push({
            cat,
            displayCat: cat === '运劲与玄经' ? (info.类别 || '运劲') : cat,
            name,
            lineage: info.传承 || info.阶位 || info.类别 || '馆传',
            prof: info.领悟度 || '拙',
            raw: info
          });
        });
      });
    } else {
      Object.entries(wuxue).forEach(([name, info]) => {
        if (name === '$meta' || !info || typeof info !== 'object') return;
        out.push({
          cat: '招式', name,
          lineage: info.传承 || info.阶位 || '馆传',
          prof: info.领悟度 || '拙',
          raw: info
        });
      });
    }
    return out;
  }

  function resolveMvuApi() {
    try {
      if (typeof Mvu !== 'undefined' && Mvu) return Mvu;
    } catch (_) {}
    try {
      if (window.Mvu) return window.Mvu;
    } catch (_) {}
    try {
      if (hostWin && hostWin.Mvu) return hostWin.Mvu;
    } catch (_) {}
    return null;
  }

  function resolveVarApis() {
    const th = (() => {
      try { if (typeof TavernHelper !== 'undefined' && TavernHelper) return TavernHelper; } catch (_) {}
      try { if (hostWin && hostWin.TavernHelper) return hostWin.TavernHelper; } catch (_) {}
      return {};
    })();
    return {
      mvu: resolveMvuApi(),
      gv: typeof getVariables === 'function' ? getVariables : (th.getVariables || hostWin.getVariables || null),
      rv: typeof replaceVariables === 'function' ? replaceVariables : (th.replaceVariables || hostWin.replaceVariables || null)
    };
  }

  async function readStatData() {
    const { mvu, gv } = resolveVarApis();
    // 1. 首选 MVU 最新楼层变量（对齐龙卡：MVU 每次随 AI 楼层落账到 message:latest）
    if (mvu && typeof mvu.getMvuData === 'function') {
      for (const opt of [{ type: 'message', message_id: 'latest' }, { type: 'message' }]) {
        try {
          const data = await mvu.getMvuData(opt);
          if (data && data.stat_data) return data.stat_data;
        } catch (_) {}
      }
    }
    // 2. 其次用 TavernHelper 读取最新楼层变量，再兜底 chat 作用域
    if (typeof gv === 'function') {
      for (const opt of [{ type: 'message', message_id: 'latest' }, { type: 'message' }, { type: 'chat' }]) {
        try {
          const v = await gv(opt);
          if (v && v.stat_data) return v.stat_data;
        } catch (_) {}
      }
    }
    return hostWin.__DJQLN_DEMO_STATE__ || window.__DJQLN_DEMO_STATE__ || {
      时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰', 节气: '清明', 出生月: 3 },
      所在: { 州: '襄州', 具体地点: '襄阳府·玉华集', 环境: '晨雾微凉' },
      主角: {
        姓名: '未录名姓', 性别: '男', 年龄: 18, 生死: '存活', 势力: '真武',
        境界: { 境: 1, 阶段: '无' }, 气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
        经脉: { 状态: '通畅', 受损处: [] }, 伤势: [], 银两: 2500, 营生: {},
        武学: { 招式: { '起手十式剑': { 流派: '剑', 传承: '馆传', 领悟度: '拙' } }, 运劲与玄经: {}, 身法: {}, 秘艺: {} },
        悟机: { 当前: 3, 保底计数: 0 },
        待报突破: [],
        破境: { 下一目标: '二生', 目标条件: [], 已完成里程碑: [] }
      },
      行囊: {}, 人物: {},
      江湖: { 天下大势: '承平暗涌', 日程: [], 剧情线: { 当前: '', 已触发: [], 已完成: [], 结局记录: {} } },
      牵挂与恩怨: { 当前牵挂: [], 恩怨: {} }
    };
  }

  async function mutateStat(mutator) {
    const { mvu, gv, rv } = resolveVarApis();
    // 1. 优先读写 MVU 最新楼层变量（研武 / 立派 / 坊市实扣立即反映在当前楼层与下次提示词）
    if (mvu && typeof mvu.getMvuData === 'function' && typeof mvu.replaceMvuData === 'function') {
      try {
        const opt = { type: 'message', message_id: 'latest' };
        const data = await mvu.getMvuData(opt);
        if (data && data.stat_data) {
          const res = mutator(data.stat_data);
          await mvu.replaceMvuData(data, opt);
          return res;
        }
      } catch (_) {}
    }
    // 2. 其次走 TavernHelper message:latest -> chat 作用域
    if (typeof gv === 'function' && typeof rv === 'function') {
      for (const opt of [{ type: 'message', message_id: 'latest' }, { type: 'chat' }]) {
        try {
          const v = await gv(opt);
          if (v && v.stat_data) {
            const res = mutator(v.stat_data);
            await rv(v, opt);
            return res;
          }
        } catch (_) {}
      }
    }
    const demo = hostWin.__DJQLN_DEMO_STATE__ || window.__DJQLN_DEMO_STATE__;
    if (demo) return mutator(demo);
    return null;
  }

  async function recordHudAction(summary) {
    const clean = String(summary || '').trim();
    if (!clean) return;
    try {
      const { gv, rv } = resolveVarApis();
      if (typeof gv !== 'function' || typeof rv !== 'function') return;
      const v = (await gv({ type: 'chat' })) || {};
      const arr = Array.isArray(v.djqln_hud_pending_actions) ? v.djqln_hud_pending_actions.filter(Boolean) : [];
      arr.push(clean);
      v.djqln_hud_pending_actions = arr.slice(-5);
      await rv(v, { type: 'chat' });
    } catch (_) {}
  }

  function sendToChat(text, trigger) {
    try {
      const slash = typeof triggerSlash === 'function' ? triggerSlash : hostWin.triggerSlash;
      if (typeof slash === 'function') {
        slash(trigger ? `/send ${text} | /trigger` : `/setinput ${text}`);
        return true;
      }
    } catch (e) {}
    const ta = hostDoc.getElementById('send_textarea');
    if (ta) {
      ta.value = (ta.value ? ta.value + '\n' : '') + text;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    }
    return false;
  }

  function secureDie() {
    const a = new Uint32Array(1);
    (hostWin.crypto || window.crypto).getRandomValues(a);
    return (a[0] % 6) + 1;
  }

  const styleEl = hostDoc.createElement('style');
  styleEl.id = 'djqln-hud-style';
  styleEl.textContent = `
    :host {
      all: initial;
      display: block;
      position: fixed;
      top: 0;
      left: 0;
      width: 0;
      height: 0;
      overflow: visible;
      z-index: 2147483000;
      pointer-events: none;
    }
    *, *::before, *::after { box-sizing: border-box; }
    button, input, select { font-family: inherit; }
    #djqln-hud-root, #djqln-dock-root {
      --f-paper: #f6f2e8; --f-paper2: #eee7d7; --f-spine: #121d24; --f-spine2: #0d161c;
      --f-ink: #1a242b; --f-soft: #4c5860; --f-mute: #7c858a;
      --f-cel: #2f5e62; --f-cel-bg: rgba(47,94,98,.09);
      --f-gold: #b8944f; --f-gold-l: rgba(184,148,79,.46);
      --f-red: #a5342e; --f-red-bg: rgba(165,52,46,.10);
      --f-line: rgba(26,36,43,.11);
      --f-dock-bg: linear-gradient(180deg, #faf6ec 0%, #f1e9d8 100%);
      --f-dock-veil: linear-gradient(90deg, rgba(250,246,236,.97) 0%, rgba(250,246,236,.90) 48%, rgba(246,239,224,.30) 76%, rgba(246,239,224,.10) 100%);
      --f-dock-img-filter: none;
      --f-dock-img-op: .82;
      --f-dock-btn-bg: rgba(255,253,248,.82);
      --f-dock-btn-hover: rgba(184,148,79,.22);
      --f-dock-track: rgba(26,36,43,.12);
      --f-dock-shadow: inset 0 1px 0 rgba(255,253,248,.92), inset 0 -1px 0 rgba(184,148,79,.22);
      --f-orb-bg: linear-gradient(180deg, #faf6ec 0%, #efe6d4 100%);
      --f-orb-ink: #1c262d;
      --f-orb-sub: #7a6437;
      --f-serif: "Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif;
      font-family: var(--f-serif); color: var(--f-ink);
      line-height: 1.5; -webkit-font-smoothing: antialiased;
    }
    #djqln-hud-root {
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; z-index: 9998; pointer-events: none; overflow: visible;
    }
    #djqln-hud-root[data-tone="warm"], #djqln-dock-root[data-tone="warm"] {
      --f-paper: #f3e7cc; --f-paper2: #eadab7;
      --f-ink: #261d12; --f-soft: #4e3f2b; --f-mute: #7a6950;
      --f-cel: #2b575b; --f-cel-bg: rgba(43,87,91,.10);
      --f-gold: #9d7738; --f-gold-l: rgba(157,119,56,.48);
      --f-red: #9b2f2a; --f-red-bg: rgba(155,47,42,.11);
      --f-line: rgba(38,29,18,.12);
      --f-dock-bg: linear-gradient(180deg, #f4e8cd 0%, #e8d7b2 100%);
      --f-dock-veil: linear-gradient(90deg, rgba(244,232,205,.97) 0%, rgba(244,232,205,.90) 48%, rgba(236,220,186,.32) 76%, rgba(236,220,186,.12) 100%);
      --f-dock-img-filter: sepia(.24) contrast(1.03);
      --f-dock-img-op: .80;
      --f-dock-btn-bg: rgba(252,244,225,.84);
      --f-dock-btn-hover: rgba(157,119,56,.22);
      --f-dock-track: rgba(38,29,18,.13);
      --f-dock-shadow: inset 0 1px 0 rgba(255,248,232,.84), inset 0 -1px 0 rgba(157,119,56,.24);
      --f-orb-bg: linear-gradient(180deg, #f4e8cd 0%, #e7d5af 100%);
      --f-orb-ink: #261d12;
      --f-orb-sub: #7a5c28;
    }
    #djqln-hud-root[data-theme="dark"], #djqln-dock-root[data-theme="dark"],
    #djqln-hud-root[data-tone="night"], #djqln-dock-root[data-tone="night"] {
      --f-paper: #151c22; --f-paper2: #1b242c; --f-spine: #0c1217; --f-spine2: #090e12;
      --f-ink: #ebe4d6; --f-soft: #b8b2a6; --f-mute: #828d94;
      --f-cel: #72b4b6; --f-cel-bg: rgba(114,180,182,.14);
      --f-gold: #d2ae69; --f-gold-l: rgba(210,174,105,.38);
      --f-red: #da6b63; --f-red-bg: rgba(218,107,99,.16);
      --f-line: rgba(235,228,214,.11);
      --f-dock-bg: linear-gradient(180deg, #182128 0%, #11181e 100%);
      --f-dock-veil: linear-gradient(90deg, rgba(20,28,34,.96) 0%, rgba(20,28,34,.88) 48%, rgba(17,24,30,.42) 76%, rgba(17,24,30,.22) 100%);
      --f-dock-img-filter: invert(.92) hue-rotate(180deg) brightness(.84) contrast(1.12);
      --f-dock-img-op: .48;
      --f-dock-btn-bg: rgba(255,255,255,.07);
      --f-dock-btn-hover: rgba(210,174,105,.24);
      --f-dock-track: rgba(255,255,255,.14);
      --f-dock-shadow: inset 0 1px 0 rgba(210,174,105,.18), inset 0 -1px 0 rgba(0,0,0,.4);
      --f-orb-bg: linear-gradient(180deg, #162028 0%, #0f171d 100%);
      --f-orb-ink: #f4eddf;
      --f-orb-sub: #c7ad78;
    }

    /* Floating Orb (Desktop & Mobile Draggable, synced with Xuan/Warm/Night theme) */
    .djh-orb {
      appearance: none; -webkit-appearance: none; margin: 0;
      position: fixed; right: 16px; bottom: 108px; z-index: 2147483001; pointer-events: auto;
      display: flex; align-items: center; gap: 9px;
      padding: 4px 14px 4px 4px; border-radius: 999px !important;
      background: var(--f-orb-bg); color: var(--f-orb-ink);
      border: 1px solid var(--f-gold-l);
      box-shadow: 0 8px 24px rgba(16,24,30,.22);
      cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none;
      transition: border-color .2s, box-shadow .2s, background .25s, color .25s;
    }
    .djh-orb:hover { border-color: var(--f-gold); }
    .djh-orb.dragging { cursor: grabbing; opacity: .92; box-shadow: 0 14px 34px rgba(10,16,22,.42); }
    .djh-orb img { display: block; width: 36px; height: 36px; border-radius: 50% !important; object-fit: cover; border: 1px solid var(--f-gold-l); pointer-events: none; }
    .djh-orb-txt { display: flex; flex-direction: column; text-align: left; line-height: 1.25; pointer-events: none; }
    .djh-orb-t { font-size: 12.5px; letter-spacing: .18em; font-weight: 700; color: var(--f-orb-ink); }
    .djh-orb-s { font-size: 10.5px; letter-spacing: .06em; color: var(--f-orb-sub); }

    /* Folio Shell (Dragon-Raja pixel-locked geometry via visualViewport; zero %/vw collapse) */
    .djh-back {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(10,16,22,.56);
      backdrop-filter: blur(4px); z-index: 2147483002; display: none;
      align-items: center; justify-content: center; padding: 14px;
      pointer-events: auto; overflow: hidden;
    }
    .djh-back.open { display: flex; }
    .djh-folio {
      width: 960px; max-width: 100%;
      height: 700px; max-height: 100%;
      background: var(--f-paper); border: 1px solid var(--f-gold-l);
      border-radius: 10px !important; overflow: hidden;
      display: grid; grid-template-columns: 168px minmax(0, 1fr);
      box-shadow: 0 28px 72px rgba(6,12,18,.48);
      flex-shrink: 0;
    }

    /* Left Book Spine */
    .djh-spine {
      min-width: 0; max-width: 100%;
      background: linear-gradient(180deg, var(--f-spine) 0%, var(--f-spine2) 100%);
      color: #e9e2d4; display: flex; flex-direction: column; justify-content: space-between;
      border-right: 1px solid rgba(184,148,79,.22); padding: 22px 0 16px;
    }
    .djh-sp-top { padding: 0 18px 18px; border-bottom: 1px solid rgba(255,255,255,.07); text-align: center; }
    .djh-sp-top img { display: inline-block; width: 44px; height: 44px; border-radius: 50% !important; object-fit: cover; border: 1px solid rgba(194,158,89,.55); margin-bottom: 8px; }
    .djh-sp-name { font-size: 16px; letter-spacing: .24em; font-weight: 600; color: #f4eddf; padding-left: .24em; }
    .djh-sp-date { font-size: 11px; letter-spacing: .08em; color: rgba(214,182,118,.82); margin-top: 5px; line-height: 1.5; }

    .djh-nav { display: flex; flex-direction: column; padding: 12px 0; gap: 2px; flex: 1; }
    .djh-nav-btn {
      cursor: pointer; border: none; background: transparent; text-align: left;
      padding: 11px 20px; color: rgba(233,226,212,.58); font-family: var(--f-serif);
      font-size: 13px; letter-spacing: .16em; display: flex; align-items: center; gap: 10px;
      border-left: 2.5px solid transparent; transition: all .18s;
    }
    .djh-nav-btn i { font-style: normal; font-size: 11px; color: rgba(194,158,89,.65); }
    .djh-nav-btn:hover { color: #f4eddf; background: rgba(255,255,255,.03); }
    .djh-nav-btn.active {
      color: #faf5ea; border-left-color: #c94e47;
      background: rgba(201,78,71,.12); font-weight: 600;
    }
    .djh-nav-btn.active i { color: #e2827a; }

    .djh-sp-foot {
      padding: 12px 16px 0; border-top: 1px solid rgba(255,255,255,.07);
      display: flex; justify-content: space-between; gap: 6px;
    }
    .djh-sp-act {
      cursor: pointer; border: none; background: transparent;
      color: rgba(233,226,212,.55); font-family: var(--f-serif);
      font-size: 11.5px; letter-spacing: .1em; padding: 4px 6px;
    }
    .djh-sp-act:hover { color: #f2d59b; }

    /* Right Spacious Paper Canvas */
    .djh-main { min-width: 0; max-width: 100%; overflow-y: auto; overflow-x: hidden; padding: 28px 34px 32px; background: var(--f-paper); }
    .djh-page-head {
      display: flex; align-items: baseline; justify-content: space-between; gap: 14px;
      padding-bottom: 14px; border-bottom: 1px solid var(--f-line); margin-bottom: 22px;
      flex-wrap: wrap;
    }
    .djh-page-title { margin: 0; font-size: 22px; font-weight: 600; letter-spacing: .2em; }
    .djh-page-sub { font-size: 12.5px; color: var(--f-mute); letter-spacing: .08em; }

    .djh-sec-h {
      font-size: 12.5px; font-weight: 600; letter-spacing: .2em; color: var(--f-cel);
      margin: 22px 0 12px; display: flex; align-items: center; gap: 10px;
    }
    .djh-sec-h:first-of-type { margin-top: 4px; }
    .djh-sec-h::after { content: ""; flex: 1; height: 1px; background: var(--f-line); }

    /* Clean Hairline Stats & Strokes */
    .djh-stat-strip {
      display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 16px;
      padding: 14px 0; border-bottom: 1px solid var(--f-line); margin-bottom: 18px;
    }
    .djh-stat-cell { border-left: 1px solid var(--f-line); padding-left: 14px; }
    .djh-stat-cell:first-child { border-left: none; padding-left: 0; }
    .djh-stat-k { font-size: 11px; letter-spacing: .16em; color: var(--f-mute); margin-bottom: 5px; }
    .djh-stat-v { font-size: 15px; font-weight: 600; letter-spacing: .06em; color: var(--f-ink); }
    .djh-stat-v.red { color: var(--f-red); }
    .djh-stat-v.cel { color: var(--f-cel); }

    .djh-vitals { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-bottom: 18px; }
    .djh-v-lbl { display: flex; justify-content: space-between; font-size: 12px; color: var(--f-soft); margin-bottom: 6px; letter-spacing: .1em; }
    .djh-v-track { height: 5px; background: var(--f-line); overflow: hidden; }
    .djh-v-fill { height: 100%; transition: width .35s ease; }
    .djh-v-fill.hp { background: linear-gradient(90deg, #8e241f, #c44c44); }
    .djh-v-fill.qi { background: linear-gradient(90deg, #275357, #599ea0); }
    .djh-v-fill.gold { background: linear-gradient(90deg, #9d7937, #d2ae69); }

    .djh-row {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 11px 0; border-bottom: 1px solid var(--f-line); font-size: 13px;
    }
    .djh-row:last-child { border-bottom: none; }
    .djh-chop {
      display: inline-block; font-size: 11px; padding: 1px 7px;
      border: 1px solid var(--f-red); color: var(--f-red); border-radius: 2px;
      letter-spacing: .12em; font-weight: 600;
    }
    .djh-chop.cel { border-color: var(--f-cel); color: var(--f-cel); }
    .djh-chop.mute { border-color: var(--f-line); color: var(--f-mute); font-weight: 400; }

    .djh-btn {
      cursor: pointer; padding: 5px 12px; border: 1px solid var(--f-gold-l);
      background: transparent; color: var(--f-ink); font-family: var(--f-serif);
      font-size: 12px; letter-spacing: .1em; transition: all .18s;
    }
    .djh-btn:hover { border-color: var(--f-cel); color: var(--f-cel); }
    .djh-btn.on { background: var(--f-cel); border-color: var(--f-cel); color: #f6f3eb; }
    .djh-btn.red { background: var(--f-red); border-color: var(--f-red); color: #faf5ea; }
    .djh-btn.red:hover { filter: brightness(1.08); }
    .djh-btn:disabled { opacity: .4; cursor: not-allowed; }

    .djh-note-bar {
      padding: 11px 15px; border-left: 2.5px solid var(--f-cel);
      background: var(--f-cel-bg); font-size: 12.5px; line-height: 1.75;
      color: var(--f-soft); margin: 12px 0;
    }
    .djh-note-bar.red { border-left-color: var(--f-red); background: var(--f-red-bg); }

    /* Almanac */
    .djh-filter-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; align-items: center; }
    .djh-month-block { margin-bottom: 18px; }
    .djh-month-head {
      display: flex; align-items: baseline; justify-content: space-between;
      padding: 6px 0; border-bottom: 1px solid var(--f-gold-l); margin-bottom: 6px;
    }
    .djh-month-head b { font-size: 14.5px; letter-spacing: .18em; color: var(--f-ink); }
    .djh-month-head.now b { color: var(--f-red); }
    .djh-cal-item {
      display: grid; grid-template-columns: 118px 1fr auto; gap: 12px;
      padding: 9px 0; border-bottom: 1px dashed var(--f-line); font-size: 12.5px; align-items: baseline;
    }
    .djh-cal-date { color: var(--f-cel); font-size: 12px; letter-spacing: .04em; }
    .djh-cal-desc { color: var(--f-soft); font-size: 12px; margin-top: 3px; line-height: 1.6; }

    /* NPC two-column expandable ledger */
    .djh-npc-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 14px 20px; }
    .djh-npc-item {
      padding: 13px 14px; border: 1px solid var(--f-line); border-radius: 6px;
      background: rgba(255,255,255,.18); transition: border-color .18s, background .18s;
    }
    #djqln-hud-root[data-theme="dark"] .djh-npc-item { background: rgba(255,255,255,.025); }
    .djh-npc-item.open { grid-column: 1 / -1; border-color: var(--f-gold-l); background: var(--f-paper2); }
    .djh-npc-head { cursor: pointer; user-select: none; }
    .djh-npc-toggle { font-size: 11px; color: var(--f-cel); letter-spacing: .1em; margin-left: 8px; }
    .djh-npc-detail {
      margin-top: 12px; padding-top: 12px; border-top: 1px dashed var(--f-gold-l);
      display: flex; flex-direction: column; gap: 10px; font-size: 12.5px;
    }
    .djh-npc-meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px 16px; }
    .djh-npc-kv { display: flex; flex-direction: column; gap: 2px; padding: 7px 10px; border-left: 2px solid var(--f-gold-l); background: var(--f-paper); }
    .djh-npc-kv span { font-size: 10.5px; color: var(--f-mute); letter-spacing: .14em; }
    .djh-npc-kv b { font-size: 12.5px; font-weight: 600; color: var(--f-ink); line-height: 1.5; }
    .djh-thought-box {
      padding: 10px 13px; border-radius: 5px; border: 1px dashed var(--f-cel);
      background: var(--f-cel-bg);
    }
    .djh-thought-btn {
      appearance: none; cursor: pointer; width: 100%; text-align: left; border: none;
      background: transparent; color: var(--f-cel); font-family: var(--f-serif);
      font-size: 12px; letter-spacing: .14em; display: flex; align-items: center; justify-content: space-between; padding: 2px 0;
    }
    .djh-thought-txt {
      margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--f-line);
      font-family: "LXGW WenKai Screen","LXGW WenKai","STKaiti","KaiTi",serif;
      font-size: 13px; line-height: 1.75; color: var(--f-ink);
    }

    /* Mobile-friendly Reading Settings Modal (Shadow DOM, pixel-locked via visualViewport) */
    .djh-rd-back {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(10,16,22,.56);
      backdrop-filter: blur(4px); z-index: 2147483005; display: none;
      align-items: center; justify-content: center; padding: 14px; pointer-events: auto; overflow: hidden;
    }
    .djh-rd-back.open { display: flex; }
    .djh-rd-sheet {
      width: 460px; max-width: 100%; max-height: 88%; overflow-y: auto; -webkit-overflow-scrolling: touch;
      background: var(--f-paper); border: 1px solid var(--f-gold-l);
      border-radius: 10px !important; padding: 20px 22px 22px;
      box-shadow: 0 24px 64px rgba(6,12,18,.5); color: var(--f-ink); flex-shrink: 0;
    }
    .djh-rd-head {
      display: flex; align-items: center; justify-content: space-between;
      padding-bottom: 12px; border-bottom: 1px solid var(--f-line); margin-bottom: 14px;
    }
    .djh-rd-head h3 { margin: 0; font-size: 16px; letter-spacing: .18em; font-weight: 600; }
    .djh-rd-preview {
      padding: 13px 15px; border-radius: 6px; border: 1px solid var(--f-gold-l);
      margin-bottom: 16px; text-indent: 2em; transition: all .18s;
    }
    .djh-rd-sec { margin-bottom: 14px; }
    .djh-rd-lbl { font-size: 11.5px; color: var(--f-mute); letter-spacing: .16em; margin-bottom: 8px; display: flex; justify-content: space-between; }
    .djh-rd-fonts { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px; }
    .djh-rd-fbtn {
      appearance: none; cursor: pointer; padding: 10px 12px; border-radius: 5px; text-align: left;
      border: 1px solid var(--f-line); background: var(--f-paper2); color: var(--f-ink);
      display: flex; flex-direction: column; gap: 2px; transition: all .16s;
    }
    .djh-rd-fbtn b { font-size: 14px; font-weight: 600; }
    .djh-rd-fbtn span { font-size: 10.5px; color: var(--f-mute); font-family: var(--f-serif); }
    .djh-rd-fbtn.on { border-color: var(--f-cel); background: var(--f-cel); color: #faf6ec; }
    .djh-rd-fbtn.on span { color: rgba(250,246,236,.82); }
    .djh-rd-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .djh-rd-pill {
      appearance: none; cursor: pointer; flex: 1; min-width: 64px; min-height: 38px;
      padding: 7px 10px; border-radius: 5px; border: 1px solid var(--f-line);
      background: var(--f-paper2); color: var(--f-ink); font-family: var(--f-serif);
      font-size: 13px; letter-spacing: .08em; transition: all .15s;
    }
    .djh-rd-pill.on { background: var(--f-cel); border-color: var(--f-cel); color: #faf6ec; font-weight: 600; }
    #djqln-hud-root.is-narrow .djh-rd-back { align-items: flex-end; padding: 0; }
    #djqln-hud-root.is-narrow .djh-rd-sheet { border-radius: 14px 14px 0 0 !important; padding: 18px 16px calc(24px + env(safe-area-inset-bottom, 0px)); border-left: none; border-right: none; border-bottom: none; }
    #djqln-hud-root.is-narrow .djh-npc-meta-grid { grid-template-columns: 1fr; }
    @media (max-width: 640px) {
      .djh-rd-back { align-items: flex-end; padding: 0; }
      .djh-rd-sheet { border-radius: 14px 14px 0 0 !important; padding: 18px 16px calc(24px + env(safe-area-inset-bottom, 0px)); }
      .djh-npc-meta-grid { grid-template-columns: 1fr; }
    }

    /* Map */
    .djh-map-stage {
      position: relative; width: 100%; aspect-ratio: 16 / 9;
      overflow: hidden; border: 1px solid var(--f-gold-l);
      background: #ece1c6; margin-bottom: 16px;
    }
    .djh-map-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .94; }
    #djqln-hud-root[data-theme="dark"] .djh-map-bg { filter: brightness(.5) contrast(1.08); }
    .djh-map-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
    .djh-pin {
      position: absolute; transform: translate(-50%,-50%);
      cursor: pointer; border: 1px solid var(--f-gold);
      background: rgba(248,244,234,.92); color: #1a242b;
      padding: 2px 8px; border-radius: 2px; font-family: var(--f-serif);
      font-size: 11.5px; font-weight: 600; letter-spacing: .1em;
      box-shadow: 0 3px 10px rgba(0,0,0,.16); transition: all .16s; white-space: nowrap;
    }
    .djh-pin:hover { border-color: #2f5e62; transform: translate(-50%,-54%); }
    .djh-pin.here { background: #a5342e; color: #fff8ef; border-color: #ecd095; box-shadow: 0 0 0 4px rgba(165,52,46,.28); }
    .djh-pin.sel { background: #2f5e62; color: #f6f3eb; border-color: #2f5e62; }

    /* Casino */
    .djh-2col { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 26px; }
    .djh-dice-row { display: flex; justify-content: center; gap: 14px; margin: 16px 0; }
    .djh-die {
      width: 48px; height: 48px; border-radius: 6px;
      background: linear-gradient(145deg,#fffdf8,#eae0ca);
      border: 1px solid var(--f-gold); color: #1a242b;
      display: flex; align-items: center; justify-content: center;
      font-size: 28px; box-shadow: 0 4px 12px rgba(20,28,34,.12);
    }
    .djh-die.red { color: #a5342e; }
    .djh-input, .djh-select {
      padding: 6px 10px; border: none; border-bottom: 1px solid var(--f-line);
      background: var(--f-paper2); color: var(--f-ink); font-family: var(--f-serif); font-size: 12.5px; outline: none;
    }

    #djqln-hud-root.is-compact .djh-back { padding: 0; align-items: stretch; justify-content: stretch; }
    #djqln-hud-root.is-compact .djh-folio {
      border-radius: 0 !important; border: none;
      grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr);
    }
    #djqln-hud-root.is-compact .djh-spine {
      padding: calc(8px + env(safe-area-inset-top, 0px)) 10px 8px;
      border-right: none; border-bottom: 1px solid rgba(184,148,79,.22);
    }
    #djqln-hud-root.is-compact .djh-sp-top { display: none; }
    #djqln-hud-root.is-compact .djh-nav {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
      padding: 0; gap: 4px; overflow: visible;
    }
    #djqln-hud-root.is-compact .djh-nav-btn {
      justify-content: center; padding: 8px 4px; border-left: none;
      border-bottom: 2px solid transparent; white-space: nowrap;
      font-size: 12.5px; letter-spacing: .06em; gap: 4px;
    }
    #djqln-hud-root.is-compact .djh-nav-btn.active { border-bottom-color: #c94e47; border-left-color: transparent; }
    #djqln-hud-root.is-compact .djh-sp-foot {
      padding: 8px 0 0; gap: 4px; flex-wrap: wrap; justify-content: space-between;
    }
    #djqln-hud-root.is-compact .djh-sp-act { padding: 5px 8px; font-size: 12px; letter-spacing: .06em; }
    #djqln-hud-root.is-compact .djh-main {
      padding: 14px 14px calc(26px + env(safe-area-inset-bottom, 0px));
      -webkit-overflow-scrolling: touch; overflow-x: hidden;
    }
    #djqln-hud-root.is-compact .djh-stat-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    #djqln-hud-root.is-compact .djh-vitals,
    #djqln-hud-root.is-compact .djh-npc-grid,
    #djqln-hud-root.is-compact .djh-2col { grid-template-columns: minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-cal-item { grid-template-columns: minmax(0, 1fr); gap: 4px; }
    #djqln-hud-root.is-compact .djh-orb { padding: 3px 10px 3px 3px; gap: 6px; }
    #djqln-hud-root.is-compact .djh-orb img { width: 32px; height: 32px; }
    #djqln-hud-root.is-compact .djh-orb-t { font-size: 11.5px; letter-spacing: .12em; }
    #djqln-hud-root.is-compact .djh-orb-s { display: none; }
    #djqln-hud-root.is-compact .djh-drawer-back { align-items: stretch; justify-content: stretch; }
    #djqln-hud-root.is-compact .djh-drawer {
      border-radius: 0 !important; border: none;
      padding-top: env(safe-area-inset-top, 0px);
    }
    #djqln-hud-root.is-compact .djh-dr-head { padding: 6px 10px 10px; gap: 8px; min-width: 0; max-width: 100%; }
    #djqln-hud-root.is-compact .djh-dr-tabs {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
      width: 100%; gap: 5px; overflow: visible;
    }
    #djqln-hud-root.is-compact .djh-dr-tab {
      width: 100%; text-align: center; padding: 7px 4px; font-size: 12px;
      letter-spacing: .04em; min-height: 36px; overflow: hidden; text-overflow: ellipsis;
    }
    #djqln-hud-root.is-compact .djh-dr-acts { width: 100%; flex-wrap: wrap; justify-content: space-between; gap: 6px; }
    #djqln-hud-root.is-compact .djh-dr-acts .djh-btn { padding: 5px 9px; font-size: 11.5px; min-height: 32px; }
    #djqln-hud-root.is-compact .djh-dr-body { padding: 14px 12px calc(28px + env(safe-area-inset-bottom, 0px)); }
    #djqln-hud-root.is-compact .djh-sect-copy { max-width: 100%; padding: 12px 14px; }
    #djqln-hud-root.is-compact .djh-form-grid { grid-template-columns: minmax(0, 1fr); }

    @media (max-width: 760px) {
      .djh-back { padding: 0; align-items: stretch; justify-content: stretch; }
      .djh-folio {
        width: 100%; max-width: 100%; height: 100%; max-height: 100%;
        border-radius: 0 !important; border: none;
        grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr);
      }
      .djh-spine {
        padding: calc(8px + env(safe-area-inset-top, 0px)) 10px 8px;
        border-right: none; border-bottom: 1px solid rgba(184,148,79,.22);
      }
      .djh-sp-top { display: none; }
      .djh-nav {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
        padding: 0; gap: 4px; overflow: visible;
      }
      .djh-nav-btn {
        justify-content: center; padding: 8px 4px; border-left: none;
        border-bottom: 2px solid transparent; white-space: nowrap;
        font-size: 12.5px; letter-spacing: .06em; gap: 4px;
      }
      .djh-nav-btn.active { border-bottom-color: #c94e47; border-left-color: transparent; }
      .djh-sp-foot {
        padding: 8px 0 0; gap: 4px; flex-wrap: wrap; justify-content: space-between;
      }
      .djh-sp-act { padding: 5px 8px; font-size: 12px; letter-spacing: .06em; }
      .djh-main {
        padding: 14px 14px calc(26px + env(safe-area-inset-bottom, 0px));
        -webkit-overflow-scrolling: touch; overflow-x: hidden;
      }
      .djh-stat-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .djh-vitals, .djh-npc-grid, .djh-2col { grid-template-columns: minmax(0, 1fr); }
      .djh-cal-item { grid-template-columns: minmax(0, 1fr); gap: 4px; }
      .djh-orb { padding: 3px 10px 3px 3px; gap: 6px; }
      .djh-orb img { width: 32px; height: 32px; }
      .djh-orb-t { font-size: 11.5px; letter-spacing: .12em; }
      .djh-orb-s { display: none; }
    }

    /* Bottom Status Dock (Seamless Song-Dynasty Xuan/Warm/Night strip with Dao-Jian art) & Slide-up Archive Drawer */
    .djh-dock-wrap {
      position: fixed; left: 50%; bottom: max(10px, env(safe-area-inset-bottom, 0px)); transform: translateX(-50%);
      z-index: 2147483001; pointer-events: auto;
      width: min(96vw, 960px);
      display: flex; align-items: center; justify-content: center;
    }
    .djh-dock {
      position: relative;
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: nowrap;
      width: 100%; min-height: 48px;
      padding: 6px 14px 6px 16px;
      border-radius: 8px !important;
      background: var(--f-dock-bg);
      border: 1px solid var(--f-gold-l);
      box-shadow: var(--f-dock-shadow);
      color: var(--f-ink); cursor: pointer; user-select: none; touch-action: manipulation;
      transition: background .25s ease, color .25s ease, border-color .2s ease;
      overflow: hidden;
    }
    .djh-dock::before, .djh-dock::after {
      content: ""; position: absolute; width: 10px; height: 10px; pointer-events: none; z-index: 3;
      border-color: var(--f-gold); border-style: solid; opacity: .72;
    }
    .djh-dock::before { top: 4px; left: 5px; border-width: 1.5px 0 0 1.5px; }
    .djh-dock::after { bottom: 4px; right: 5px; border-width: 0 1.5px 1.5px 0; }
    .djh-dock-bg {
      position: absolute; top: 0; bottom: 0; right: 0; width: 420px; max-width: 62%; height: 100%;
      object-fit: cover; object-position: right 64%;
      opacity: var(--f-dock-img-op); filter: var(--f-dock-img-filter);
      pointer-events: none; z-index: 0; transition: filter .25s, opacity .25s;
    }
    .djh-dock-veil {
      position: absolute; inset: 0; background: var(--f-dock-veil);
      pointer-events: none; z-index: 1; transition: background .25s;
    }
    .djh-dock:hover { border-color: var(--f-gold); }
    .djh-dock-left, .djh-dock-right { position: relative; z-index: 2; }
    .djh-dock-left { display: flex; align-items: center; gap: 9px; min-width: 0; flex: 1; overflow: hidden; }
    .djh-dock-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .djh-dock-crest {
      display: inline-flex; align-items: center; justify-content: center;
      width: 26px; height: 26px; border-radius: 5px; flex-shrink: 0;
      border: 1px solid var(--f-gold-l); background: var(--f-dock-btn-bg);
      color: var(--f-cel);
    }
    .djh-dock-name { font-size: 14px; font-weight: 700; letter-spacing: .12em; white-space: nowrap; color: var(--f-ink); }
    .djh-dock-realm {
      font-size: 11px; padding: 1.5px 8px; border-radius: 3px; white-space: nowrap;
      border: 1px solid var(--f-red); background: var(--f-red); color: #fffaf2; letter-spacing: .1em; font-weight: 600;
    }
    .djh-dock-bars { display: inline-flex; align-items: center; gap: 10px; }
    .djh-dock-bar { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--f-soft); white-space: nowrap; }
    .djh-dock-bar b { color: var(--f-ink); font-weight: 600; }
    .djh-dock-track { display: inline-block; width: 52px; height: 6px; border-radius: 99px; background: var(--f-dock-track); overflow: hidden; vertical-align: middle; }
    .djh-dock-fill { display: block; height: 100%; border-radius: 99px; transition: width .35s ease; }
    .djh-dock-fill.hp { background: linear-gradient(90deg, #982822, #d45850); }
    .djh-dock-fill.qi { background: linear-gradient(90deg, #27565a, #5ca5a8); }
    .djh-dock-plot {
      font-size: 11px; padding: 1.5px 9px; border-radius: 4px; white-space: nowrap;
      border: 1px solid var(--f-cel); color: var(--f-cel); background: var(--f-cel-bg);
      max-width: 165px; overflow: hidden; text-overflow: ellipsis; letter-spacing: .06em;
    }
    .djh-dock-plot.active { border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg); font-weight: 600; }
    .djh-dock-loc { font-size: 12px; color: var(--f-soft); white-space: nowrap; letter-spacing: .04em; }
    .djh-dock-btn {
      appearance: none; cursor: pointer; border: 1px solid var(--f-gold-l);
      background: var(--f-dock-btn-bg); color: var(--f-ink); border-radius: 5px;
      padding: 4px 10px; font-family: var(--f-serif); font-size: 12px; letter-spacing: .08em; white-space: nowrap;
      min-height: 30px; transition: all .16s;
    }
    .djh-dock-btn:hover { background: var(--f-dock-btn-hover); border-color: var(--f-gold); color: var(--f-ink); }
    .djh-dock-btn.primary { border-color: var(--f-cel); color: var(--f-cel); font-weight: 600; }
    .djh-dock-btn.primary:hover { background: var(--f-cel); color: #faf6ee; }
    .djh-dock-mini {
      display: none; appearance: none; cursor: pointer; width: 100%;
      padding: 4px 14px; border-radius: 0 !important;
      background: var(--f-dock-bg); border: none;
      border-top: 1px solid var(--f-gold-l); border-bottom: 1px solid var(--f-gold-l);
      color: var(--f-soft); font-family: var(--f-serif); font-size: 11.5px; letter-spacing: .16em;
      justify-content: center; align-items: center; gap: 8px; min-height: 26px;
      transition: background .2s, color .2s;
    }
    .djh-dock-mini:hover { color: var(--f-ink); }
    .djh-dock-wrap.collapsed .djh-dock { display: none; }
    .djh-dock-wrap.collapsed .djh-dock-mini { display: flex; }

    .djh-drawer-back {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 2147483004;
      background: rgba(12, 18, 23, 0.54); backdrop-filter: blur(5px);
      display: none; align-items: flex-end; justify-content: center;
      pointer-events: auto; overflow: hidden;
    }
    .djh-drawer-back.open { display: flex; }
    .djh-drawer {
      width: 960px; max-width: 100%; height: 640px; max-height: 100%;
      background: var(--f-paper); border: 1px solid var(--f-gold-l); border-bottom: none;
      border-radius: 14px 14px 0 0 !important; overflow: hidden;
      display: flex; flex-direction: column; min-width: 0; flex-shrink: 0;
      box-shadow: 0 -22px 64px rgba(10, 16, 22, 0.40);
      color: var(--f-ink);
    }
    .djh-dr-grab {
      display: flex; justify-content: center; padding: 7px 0 2px;
      background: var(--f-paper2); cursor: pointer;
    }
    .djh-dr-grab i {
      display: block; width: 42px; height: 3.5px; border-radius: 99px;
      background: var(--f-gold-l);
    }
    .djh-dr-head {
      position: relative; overflow: hidden;
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      padding: 8px 24px 12px; background: var(--f-paper2); border-bottom: 1px solid var(--f-gold-l);
    }
    .djh-dr-head-bg {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: right center;
      opacity: calc(var(--f-dock-img-op) * 0.55); filter: var(--f-dock-img-filter); pointer-events: none; z-index: 0;
    }
    .djh-dr-head-veil {
      position: absolute; inset: 0; background: var(--f-dock-veil); pointer-events: none; z-index: 1;
    }
    .djh-dr-tabs, .djh-dr-acts { position: relative; z-index: 2; }
    .djh-dr-tabs { display: flex; align-items: center; gap: 8px; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
    .djh-dr-tabs::-webkit-scrollbar { display: none; }
    .djh-dr-tab {
      appearance: none; cursor: pointer; border: 1px solid var(--f-line); background: var(--f-paper);
      color: var(--f-soft); font-family: var(--f-serif); font-size: 14px; letter-spacing: .12em;
      padding: 8px 18px; min-height: 38px; border-radius: 6px; white-space: nowrap; transition: all .16s;
    }
    .djh-dr-tab:hover { color: var(--f-ink); border-color: var(--f-cel); }
    .djh-dr-tab.active {
      background: var(--f-cel); color: #faf6ee; font-weight: 600; border-color: var(--f-cel);
    }
    .djh-dr-acts { display: flex; align-items: center; gap: 8px; }
    .djh-dr-body {
      flex: 1; min-width: 0; max-width: 100%; overflow-y: auto; overflow-x: hidden;
      padding: 24px 32px calc(32px + env(safe-area-inset-bottom, 0px));
      -webkit-overflow-scrolling: touch;
    }

    /* Sect & Martial Training Hero Banners (Dao-Jian + Mountain Gate) */
    .djh-sect-hero, .djh-train-hero {
      position: relative; overflow: hidden; border-radius: 7px; min-height: 124px;
      border: 1px solid var(--f-gold-l); margin-bottom: 16px; background: var(--f-paper2);
    }
    .djh-sect-hero img, .djh-train-hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: right center; opacity: .92; pointer-events: none; transition: filter .25s, opacity .25s; }
    #djqln-hud-root[data-theme="dark"] .djh-sect-hero img { filter: brightness(.42) contrast(1.08); }
    #djqln-hud-root[data-theme="dark"] .djh-train-hero img { filter: invert(.92) hue-rotate(180deg) brightness(.84) contrast(1.1); opacity: .52; }
    #djqln-hud-root[data-tone="warm"] .djh-train-hero img { filter: sepia(.24) contrast(1.03); }
    .djh-sect-veil, .djh-train-veil {
      position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(96deg, rgba(246,242,232,.96) 0%, rgba(246,242,232,.86) 50%, rgba(246,242,232,.14) 100%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-sect-veil,
    #djqln-hud-root[data-tone="warm"] .djh-train-veil {
      background: linear-gradient(96deg, rgba(243,231,204,.96) 0%, rgba(243,231,204,.86) 50%, rgba(243,231,204,.16) 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-sect-veil,
    #djqln-hud-root[data-theme="dark"] .djh-train-veil {
      background: linear-gradient(96deg, rgba(20,26,31,.96) 0%, rgba(20,26,31,.84) 52%, rgba(20,26,31,.22) 100%);
    }
    .djh-sect-copy { position: relative; z-index: 2; padding: 16px 20px; max-width: 66%; }
    .djh-sect-copy h3 { margin: 0 0 5px; font-size: 18px; letter-spacing: .18em; display: flex; align-items: center; gap: 8px; }
    .djh-sect-copy p { margin: 0; font-size: 12.5px; color: var(--f-soft); line-height: 1.65; }
    .djh-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 14px; margin-bottom: 12px; }
    .djh-form-fld { display: flex; flex-direction: column; gap: 4px; }
    .djh-form-fld.full { grid-column: 1 / -1; }
    .djh-form-fld label { font-size: 11.5px; color: var(--f-soft); letter-spacing: .08em; }
    #djqln-hud-root.is-compact .djh-back { padding: 0; align-items: stretch; justify-content: stretch; }
    #djqln-hud-root.is-compact .djh-folio {
      border-radius: 0 !important; border: none;
      grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr);
    }
    #djqln-hud-root.is-compact .djh-spine {
      padding: calc(8px + env(safe-area-inset-top, 0px)) 10px 8px;
      border-right: none; border-bottom: 1px solid rgba(184,148,79,.22);
    }
    #djqln-hud-root.is-compact .djh-sp-top { display: none; }
    #djqln-hud-root.is-compact .djh-nav {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
      padding: 0; gap: 4px; overflow: visible;
    }
    #djqln-hud-root.is-compact .djh-nav-btn {
      justify-content: center; padding: 8px 4px; border-left: none;
      border-bottom: 2px solid transparent; white-space: nowrap;
      font-size: 12.5px; letter-spacing: .06em; gap: 4px;
    }
    #djqln-hud-root.is-compact .djh-nav-btn.active { border-bottom-color: #c94e47; border-left-color: transparent; }
    #djqln-hud-root.is-compact .djh-sp-foot {
      padding: 8px 0 0; gap: 4px; flex-wrap: wrap; justify-content: space-between;
    }
    #djqln-hud-root.is-compact .djh-sp-act { padding: 5px 8px; font-size: 12px; letter-spacing: .06em; }
    #djqln-hud-root.is-compact .djh-main {
      padding: 14px 14px calc(26px + env(safe-area-inset-bottom, 0px));
      -webkit-overflow-scrolling: touch; overflow-x: hidden;
    }
    #djqln-hud-root.is-compact .djh-stat-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    #djqln-hud-root.is-compact .djh-vitals,
    #djqln-hud-root.is-compact .djh-npc-grid,
    #djqln-hud-root.is-compact .djh-2col { grid-template-columns: minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-cal-item { grid-template-columns: minmax(0, 1fr); gap: 4px; }
    #djqln-hud-root.is-compact .djh-orb { padding: 3px 10px 3px 3px; gap: 6px; }
    #djqln-hud-root.is-compact .djh-orb img { width: 32px; height: 32px; }
    #djqln-hud-root.is-compact .djh-orb-t { font-size: 11.5px; letter-spacing: .12em; }
    #djqln-hud-root.is-compact .djh-orb-s { display: none; }
    #djqln-hud-root.is-compact .djh-drawer-back { align-items: stretch; justify-content: stretch; }
    #djqln-hud-root.is-compact .djh-drawer {
      border-radius: 0 !important; border: none;
      padding-top: env(safe-area-inset-top, 0px);
    }
    #djqln-hud-root.is-compact .djh-dr-head { padding: 6px 10px 10px; gap: 8px; min-width: 0; max-width: 100%; }
    #djqln-hud-root.is-compact .djh-dr-tabs {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
      width: 100%; gap: 5px; overflow: visible;
    }
    #djqln-hud-root.is-compact .djh-dr-tab {
      width: 100%; text-align: center; padding: 7px 4px; font-size: 12px;
      letter-spacing: .04em; min-height: 36px; overflow: hidden; text-overflow: ellipsis;
    }
    #djqln-hud-root.is-compact .djh-dr-acts { width: 100%; flex-wrap: wrap; justify-content: space-between; gap: 6px; }
    #djqln-hud-root.is-compact .djh-dr-acts .djh-btn { padding: 5px 9px; font-size: 11.5px; min-height: 32px; }
    #djqln-hud-root.is-compact .djh-dr-body { padding: 14px 12px calc(28px + env(safe-area-inset-bottom, 0px)); }
    #djqln-hud-root.is-compact .djh-sect-copy { max-width: 100%; padding: 12px 14px; }
    #djqln-hud-root.is-compact .djh-form-grid { grid-template-columns: minmax(0, 1fr); }

    @media (max-width: 760px) {
      .djh-dock-wrap { bottom: 0; width: 100%; max-width: 100%; }
      .djh-dock { min-height: 44px; padding: 5px 8px 5px 10px !important; gap: 6px; }
      .djh-dock-left { gap: 6px; }
      .djh-dock-name { font-size: 13px; max-width: 78px; overflow: hidden; text-overflow: ellipsis; }
      .djh-dock-loc, .djh-dock-plot { display: none; }
      .djh-dock-bars { gap: 6px; }
      .djh-dock-track { width: 24px; }
      .djh-dock-btn { padding: 4px 8px; font-size: 11.5px; min-height: 30px; touch-action: manipulation; }
      .djh-drawer-back { align-items: stretch; justify-content: stretch; bottom: 0 !important; }
      .djh-drawer {
        width: 100%; max-width: 100%; height: 100%; max-height: 100% !important;
        border-radius: 0 !important; border: none;
        padding-top: env(safe-area-inset-top, 0px);
      }
      .djh-dr-head { padding: 6px 10px 10px; gap: 8px; min-width: 0; max-width: 100%; }
      .djh-dr-tabs {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
        width: 100%; gap: 5px; overflow: visible;
      }
      .djh-dr-tab {
        width: 100%; text-align: center; padding: 7px 4px; font-size: 12px;
        letter-spacing: .04em; min-height: 36px; overflow: hidden; text-overflow: ellipsis;
      }
      .djh-dr-acts { width: 100%; flex-wrap: wrap; justify-content: space-between; gap: 6px; }
      .djh-dr-acts .djh-btn { padding: 5px 9px; font-size: 11.5px; min-height: 32px; }
      .djh-dr-body { padding: 14px 12px calc(28px + env(safe-area-inset-bottom, 0px)); }
      .djh-sect-copy { max-width: 100%; padding: 12px 14px; }
      .djh-form-grid { grid-template-columns: minmax(0, 1fr); }
    }
    @media (max-width: 520px) {
      .djh-dock-crest { display: none; }
      .djh-dock-track { display: none; }
      .djh-dock-bar { gap: 2px; font-size: 11px; }
      .djh-dock-bar:first-child b { color: var(--f-red); }
      .djh-dock-bar:last-child b { color: var(--f-cel); }
      #djhDockToneBtn { display: none; }
      .djh-dock-btn { padding: 4px 9px; font-size: 12px; }
    }

    /* ── 丹青人物立绘体系（832×1216 竖幅 · GitHub 多镜像）── */
    .djh-fan-dock {
      position: fixed; right: 14px; top: 50%; transform: translateY(-50%);
      z-index: 2147483002; pointer-events: auto;
      display: none; flex-direction: column; align-items: center; gap: 8px;
      padding: 8px 6px; border-radius: 999px;
      background: rgba(251,248,240,.88); backdrop-filter: blur(8px);
      border: 1px solid rgba(184,148,79,.46);
      box-shadow: 0 10px 26px rgba(24,42,46,.16), inset 0 1px 0 rgba(255,253,248,.85);
    }
    [data-theme="dark"] .djh-fan-dock {
      background: rgba(22,29,35,.88); border-color: rgba(184,148,79,.36);
      box-shadow: 0 10px 28px rgba(0,0,0,.44);
    }
    .djh-fan-dock.has-items { display: flex; }
    .djh-fan-dock.folded { padding: 4px; gap: 0; }
    .djh-fan-dock.folded .djh-fan-list { display: none; }
    .djh-fan-list { display: flex; flex-direction: column; align-items: center; gap: 8px; }
    .djh-fan-btn {
      appearance: none; background: transparent; border: none; padding: 0; margin: 0;
      cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 3px;
      color: var(--f-ink); font-family: inherit; transition: transform .18s ease;
    }
    .djh-fan-btn:hover { transform: translateY(-2px) scale(1.04); }
    .djh-fan-ring {
      width: 48px; height: 48px; border-radius: 999px; overflow: hidden;
      border: 2px solid #b8944f; box-shadow: 0 3px 10px rgba(24,42,46,.22);
      background: linear-gradient(145deg,#efe6d2,#e2d3b5); position: relative;
    }
    [data-theme="dark"] .djh-fan-ring { background: linear-gradient(145deg,#25303a,#1b232a); border-color: #c8a45c; }
    .djh-fan-ring img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .djh-fan-name {
      font-size: 10.5px; font-weight: 600; letter-spacing: .06em; line-height: 1.2;
      padding: 1px 6px; border-radius: 999px;
      background: rgba(248,243,231,.94); color: var(--f-ink);
      border: 1px solid rgba(184,148,79,.38); max-width: 60px;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    [data-theme="dark"] .djh-fan-name { background: rgba(26,34,40,.94); color: #e8e1d4; }
    .djh-fan-fold {
      appearance: none; cursor: pointer; width: 28px; height: 22px; border-radius: 999px;
      border: 1px solid rgba(184,148,79,.45); background: transparent;
      color: var(--f-soft); font-size: 10.5px; font-family: inherit;
      display: inline-flex; align-items: center; justify-content: center;
    }
    .djh-fan-fold:hover { border-color: var(--f-red); color: var(--f-red); }
    #djqln-hud-root.is-compact .djh-fan-dock { right: 8px; padding: 6px 4px; gap: 6px; }
    #djqln-hud-root.is-compact .djh-fan-ring { width: 42px; height: 42px; }

    /* 人物志头像圆窗 & 朱砂篆印回退 & 832×1216 展开立轴卡 */
    .djh-npc-head-row { display: flex; align-items: flex-start; gap: 11px; }
    .djh-npc-head-main { flex: 1; min-width: 0; }
    .djh-npc-ava-btn {
      appearance: none; padding: 0; margin: 2px 0 0; cursor: pointer; flex-shrink: 0;
      width: 48px; height: 48px; border-radius: 999px; overflow: hidden;
      border: 1.8px solid rgba(184,148,79,.75);
      background: linear-gradient(145deg,#efe6d2,#e4d5b7);
      box-shadow: 0 3px 10px rgba(24,42,46,.16); position: relative;
      transition: transform .16s ease, border-color .16s ease;
    }
    .djh-npc-ava-btn:hover { transform: scale(1.06); border-color: var(--f-red); }
    .djh-npc-ava-btn img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .djh-seal-stamp {
      flex-shrink: 0; width: 44px; height: 44px; margin-top: 2px; border-radius: 5px;
      border: 1.5px solid rgba(165,52,46,.62);
      background: linear-gradient(145deg, rgba(165,52,46,.11), rgba(184,148,79,.08));
      color: var(--f-red); display: inline-flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 1px;
      box-shadow: inset 0 0 0 2px rgba(165,52,46,.16);
      font-family: "ZCOOL XiaoWei","Noto Serif SC","STSong",serif;
      user-select: none; line-height: 1.05;
    }
    .djh-seal-stamp b { font-size: 16px; letter-spacing: .04em; font-weight: 700; }
    .djh-seal-stamp span { font-size: 9px; letter-spacing: .12em; opacity: .82; }
    .djh-npc-cg-split {
      display: grid; grid-template-columns: 186px minmax(0, 1fr); gap: 14px; align-items: start;
    }
    .djh-npc-cg-card {
      appearance: none; padding: 0; margin: 0; cursor: pointer; display: block; width: 100%;
      aspect-ratio: 832 / 1216; border-radius: 6px; overflow: hidden; position: relative;
      border: 1px solid rgba(184,148,79,.58);
      background: linear-gradient(160deg,#ede3cd,#ddd0b3);
      box-shadow: 0 8px 22px rgba(24,42,46,.18);
      transition: transform .18s ease, box-shadow .18s ease;
    }
    [data-theme="dark"] .djh-npc-cg-card { background: linear-gradient(160deg,#232d36,#182027); }
    .djh-npc-cg-card:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(24,42,46,.24); }
    .djh-npc-cg-wrap { position: relative; width: 100%; }
    .djh-npc-cg-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .djh-npc-cg-swap {
      position: absolute; top: 7px; right: 7px; z-index: 3;
      appearance: none; cursor: pointer; padding: 3px 8px; border-radius: 999px;
      border: 1px solid rgba(244,235,212,.52); background: rgba(18,25,30,.72);
      color: #f6efe2; font-size: 10.5px; letter-spacing: .06em; font-family: inherit;
      backdrop-filter: blur(4px); transition: border-color .16s ease, transform .16s ease;
    }
    .djh-npc-cg-swap:hover { border-color: #d6b267; transform: scale(1.04); }
    .djh-npc-cg-bar {
      position: absolute; left: 0; right: 0; bottom: 0; padding: 18px 9px 7px;
      background: linear-gradient(180deg, rgba(16,22,26,0) 0%, rgba(16,22,26,.78) 100%);
      color: #f6efe2; display: flex; justify-content: space-between; align-items: flex-end; gap: 6px;
      font-size: 11px; letter-spacing: .08em; text-align: left;
    }
    .djh-npc-cg-bar em { font-style: normal; opacity: .9; font-size: 10.5px; white-space: nowrap; }
    .djh-npc-cg-info { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
    #djqln-hud-root.is-compact .djh-npc-cg-split,
    #djqln-hud-root.is-narrow .djh-npc-cg-split {
      grid-template-columns: minmax(0, 1fr);
    }
    #djqln-hud-root.is-compact .djh-npc-cg-wrap { max-width: 240px; margin: 0 auto; }

    /* 全屏丹青鉴赏窗（832×1216 立绘大图） */
    .djh-cg-back {
      position: fixed; inset: 0; z-index: 2147483008;
      background: rgba(12,18,22,.74); backdrop-filter: blur(5px);
      display: none; align-items: center; justify-content: center;
      padding: 16px; box-sizing: border-box; pointer-events: auto;
    }
    .djh-cg-back.open { display: flex; }
    .djh-cg-modal {
      width: min(860px, calc(100% - 8px)); max-height: 92%;
      background: var(--f-paper); color: var(--f-ink);
      border: 1px solid rgba(184,148,79,.56); border-radius: 8px;
      box-shadow: 0 24px 64px rgba(0,0,0,.48);
      display: grid; grid-template-columns: minmax(260px, 416px) minmax(0, 1fr);
      overflow: hidden; box-sizing: border-box;
    }
    .djh-cg-modal.pure {
      width: auto; max-width: min(560px, calc(100% - 16px));
      grid-template-columns: minmax(0, 1fr);
    }
    .djh-cg-modal.pure .djh-cg-side { display: none; }
    .djh-cg-art {
      position: relative; background: #141b21;
      aspect-ratio: 832 / 1216; max-height: 88vh; width: 100%;
      display: flex; align-items: center; justify-content: center; overflow: hidden;
    }
    .djh-cg-art.can-cycle { cursor: pointer; }
    .djh-cg-art img { width: 100%; height: 100%; object-fit: contain; display: block; transition: opacity .18s ease; }
    .djh-cg-art-hint {
      position: absolute; left: 50%; bottom: 10px; transform: translateX(-50%); z-index: 2;
      padding: 3px 11px; border-radius: 999px; pointer-events: none;
      background: rgba(18,25,30,.66); border: 1px solid rgba(244,235,212,.32);
      color: rgba(246,239,226,.92); font-size: 11px; letter-spacing: .08em; white-space: nowrap;
      backdrop-filter: blur(4px);
    }
    .djh-cg-art-tools {
      position: absolute; top: 10px; right: 10px; display: flex; gap: 6px; z-index: 2;
    }
    .djh-cg-pill {
      appearance: none; cursor: pointer; padding: 4px 10px; border-radius: 999px;
      border: 1px solid rgba(244,235,212,.45); background: rgba(18,25,30,.72);
      color: #f6efe2; font-size: 11.5px; letter-spacing: .08em; font-family: inherit;
      backdrop-filter: blur(4px);
    }
    .djh-cg-pill:hover { border-color: #d6b267; color: #fff; }
    .djh-cg-side {
      padding: 18px 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px;
      min-width: 0; box-sizing: border-box;
    }
    .djh-cg-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; border-bottom: 1px solid var(--f-line); padding-bottom: 10px; }
    .djh-cg-title { margin: 0; font-size: 20px; letter-spacing: .16em; font-weight: 700; }
    .djh-cg-cap { font-size: 12.5px; color: var(--f-cel); line-height: 1.65; border-left: 2.5px solid var(--f-gold); padding-left: 10px; }
    #djqln-hud-root.is-compact .djh-cg-back { padding: 8px; }
    #djqln-hud-root.is-compact .djh-cg-modal {
      grid-template-columns: minmax(0, 1fr); overflow-y: auto; display: flex; flex-direction: column;
      max-height: 94%;
    }
    #djqln-hud-root.is-compact .djh-cg-art { max-height: 62vh; width: 100%; flex-shrink: 0; }
    #djqln-hud-root.is-compact .djh-cg-modal.pure .djh-cg-art { max-height: 86vh; }
    #djqln-hud-root.is-compact .djh-cg-side { padding: 14px; overflow: visible; }

    /* 阅读设置里的立绘库配置微组件 */
    .djh-cg-cfg-box {
      border-top: 1px dashed var(--f-line); padding-top: 12px; margin-top: 12px;
      display: flex; flex-direction: column; gap: 8px;
    }
    .djh-cg-cfg-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .djh-cg-cfg-inp {
      width: 100%; box-sizing: border-box; padding: 6px 8px; border-radius: 4px;
      border: 1px solid var(--f-line); background: var(--f-paper); color: var(--f-ink);
      font-size: 12px; font-family: inherit; outline: none;
    }
    .djh-cg-cfg-inp:focus { border-color: var(--f-cel); }
    .djh-cg-cfg-msg { font-size: 11.5px; color: var(--f-cel); line-height: 1.5; }
  `;
  hudShadow.appendChild(styleEl);

  const root = hostDoc.createElement('div');
  root.id = 'djqln-hud-root';
  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('djqln_theme') || 'light'; } catch (e) {}
  root.setAttribute('data-theme', savedTheme);

  root.innerHTML = `
    <button class="djh-orb" id="djhOrb" type="button" title="展开流年匣 · 江湖工坊（可拖拽）">
      <img src="${SEAL_IMG}" alt="流年印">
      <span class="djh-orb-txt">
        <span class="djh-orb-t">流年匣</span>
        <span class="djh-orb-s" id="djhOrbSub">研武 · 立派 · 舆图 · 坊市</span>
      </span>
    </button>

    <div class="djh-dock-wrap" id="djhDockWrap">
      <div class="djh-dock" id="djhDockBar" title="点击自底部唤起大景岁录档案抽屉">
        ${BLADE_DOCK_IMG && BLADE_DOCK_IMG.startsWith('data:image/') ? `<img class="djh-dock-bg" src="${BLADE_DOCK_IMG}" alt="">` : ''}
        <div class="djh-dock-veil"></div>
        <div class="djh-dock-left">
          <span class="djh-dock-crest" title="刀剑遣流年 · 岁录">${BLADE_SVG}</span>
          <span class="djh-dock-name" id="djhDockName">无名游侠</span>
          <span class="djh-dock-realm" id="djhDockRealm">一生</span>
          <span class="djh-dock-bars">
            <span class="djh-dock-bar">血<span class="djh-dock-track"><span class="djh-dock-fill hp" id="djhDockHpFill" style="width:100%"></span></span><b id="djhDockHpNum">100</b></span>
            <span class="djh-dock-bar">气<span class="djh-dock-track"><span class="djh-dock-fill qi" id="djhDockQiFill" style="width:100%"></span></span><b id="djhDockQiNum">100</b></span>
          </span>
          <span class="djh-dock-plot" id="djhDockPlot">自由游历</span>
          <span class="djh-dock-loc" id="djhDockLoc">襄州 · 2两500文</span>
        </div>
        <div class="djh-dock-right">
          <button type="button" class="djh-dock-btn" id="djhDockToneBtn" title="一键切换宣纸 / 夜墨主题（与正文同步）">${savedTheme === 'dark' ? '日宣' : '夜墨'}</button>
          <button type="button" class="djh-dock-btn primary" id="djhDockOpenBtn">▴ 档案</button>
          <button type="button" class="djh-dock-btn" id="djhDockFoldBtn" title="收起为细条">▾</button>
        </div>
      </div>
      <button type="button" class="djh-dock-mini" id="djhDockUnfoldBtn">${BLADE_SVG}<span>▴ 展开岁录 · 刀剑遣流年</span></button>
    </div>

    <div class="djh-drawer-back" id="djhDrawerBack">
      <div class="djh-drawer">
        <div class="djh-dr-grab" id="djhDrGrab" title="点击合起抽屉"><i></i></div>
        <div class="djh-dr-head">
          ${BLADE_DOCK_IMG && BLADE_DOCK_IMG.startsWith('data:image/') ? `<img class="djh-dr-head-bg" src="${BLADE_DOCK_IMG}" alt="">` : ''}
          <div class="djh-dr-head-veil"></div>
          <div class="djh-dr-tabs">
            <button type="button" class="djh-dr-tab active" data-drtab="self">人物详情</button>
            <button type="button" class="djh-dr-tab" data-drtab="npcs">人物志</button>
            <button type="button" class="djh-dr-tab" data-drtab="story">剧情与岁时</button>
            <button type="button" class="djh-dr-tab" data-drtab="bag">行囊装备</button>
          </div>
          <div class="djh-dr-acts">
            <button type="button" class="djh-btn" id="djhDrReader" title="调整正文字体、字号、行距与纸色">⚙ 字体与日夜</button>
            <button type="button" class="djh-btn on" id="djhDrToForge">✦ 江湖工坊</button>
            <button type="button" class="djh-btn" id="djhDrRefresh">刷新</button>
            <button type="button" class="djh-btn" id="djhDrClose">合屉</button>
          </div>
        </div>
        <div class="djh-dr-body" id="djhDrawerBody"></div>
      </div>
    </div>

    <div class="djh-back" id="djhBackdrop">
      <div class="djh-folio">
        <aside class="djh-spine">
          <div class="djh-sp-top">
            <img src="${SEAL_IMG}" alt="流年印">
            <div class="djh-sp-name">流年匣</div>
            <div class="djh-sp-date" id="djhSpineDate">元狩二年 · 三月</div>
          </div>
          <nav class="djh-nav">
            <button class="djh-nav-btn active" data-tab="train" type="button"><i>壹</i><span>研武</span></button>
            <button class="djh-nav-btn" data-tab="sect" type="button"><i>贰</i><span>立派</span></button>
            <button class="djh-nav-btn" data-tab="map" type="button"><i>叁</i><span>舆图</span></button>
            <button class="djh-nav-btn" data-tab="play" type="button"><i>肆</i><span>坊市</span></button>
          </nav>
          <div class="djh-sp-foot">
            <button class="djh-sp-act" id="djhOpenDrawer" type="button">档案</button>
            <button class="djh-sp-act" id="djhOpenReader" type="button">阅读</button>
            <button class="djh-sp-act" id="djhTheme" type="button">${savedTheme === 'dark' ? '日宣' : '夜墨'}</button>
            <button class="djh-sp-act" id="djhRefresh" type="button">刷新</button>
            <button class="djh-sp-act" id="djhClose" type="button">合卷</button>
          </div>
        </aside>
        <main class="djh-main" id="djhBody"></main>
      </div>
    </div>
    <div class="djh-rd-back" id="djhReaderBack">
      <div class="djh-rd-sheet" id="djhReaderSheet"></div>
    </div>
    <aside class="djh-fan-dock" id="djhFanDock" aria-label="在场人物团扇立绘栏">
      <div class="djh-fan-list" id="djhFanList"></div>
      <button type="button" class="djh-fan-fold" id="djhFanFold" title="收起或展开在场人物团扇栏">扇</button>
    </aside>
    <div class="djh-cg-back" id="djhCgBack">
      <div class="djh-cg-modal" id="djhCgModal"></div>
    </div>
  `;
  hudShadow.appendChild(root);
  (hostDoc.documentElement || hostDoc.body).appendChild(hudHost);

  // 严丝合缝贴合酒馆 #chat 与 #form_sheld：同宽、零缝隙、无透明割裂，且随窗口/主题自适应
  let dockHostEl = null;
  (function mountDockAboveInput() {
    try {
      const sheld = hostDoc.getElementById('sheld');
      const formSheld = hostDoc.getElementById('form_sheld');
      const dockWrapEl = hudShadow.getElementById('djhDockWrap');
      if (sheld && formSheld && formSheld.parentElement === sheld && dockWrapEl) {
        formSheldEl = formSheld;
        const dockHost = hostDoc.createElement('div');
        dockHost.id = 'djqln-dock-host';
        dockHost.style.cssText = 'display:block;width:100%;flex-shrink:0;position:relative;z-index:25;box-sizing:border-box;margin:0;padding:0;border:none;background:transparent;';
        dockHostEl = dockHost;
        dockShadow = dockHost.attachShadow({ mode: 'open' });
        dockShadow.appendChild(styleEl.cloneNode(true));
        const inlineCss = hostDoc.createElement('style');
        inlineCss.textContent = `
          :host {
            all: initial;
            display: block !important;
            position: relative !important;
            top: auto !important;
            left: auto !important;
            width: 100% !important;
            height: auto !important;
            z-index: 25 !important;
            pointer-events: auto !important;
            overflow: visible !important;
          }
          #djqln-dock-root { display: block; width: 100%; margin: 0; padding: 0; }
          .djh-dock-wrap {
            position: relative !important; left: auto !important; bottom: auto !important;
            transform: none !important; width: 100% !important; max-width: 100% !important;
            padding: 0 !important; margin: 0 !important; box-sizing: border-box !important;
            display: block !important;
          }
          .djh-dock {
            width: 100% !important; max-width: none !important;
            border-radius: 0 !important; border-left: none !important; border-right: none !important;
            min-height: 44px !important; padding: 5px 14px;
          }
          @media (max-width: 760px) {
            .djh-dock { padding: 5px 8px 5px 10px !important; }
          }
          .djh-dock-wrap.collapsed { width: 100% !important; padding: 0 !important; margin: 0 !important; }
          .djh-dock-mini { width: 100% !important; border-radius: 0 !important; }
        `;
        dockShadow.appendChild(inlineCss);
        dockRoot = hostDoc.createElement('div');
        dockRoot.id = 'djqln-dock-root';
        dockRoot.setAttribute('data-theme', savedTheme);
        dockRoot.appendChild(dockWrapEl);
        dockShadow.appendChild(dockRoot);
        sheld.insertBefore(dockHost, formSheld);
      }
    } catch (_) {}
  })();

  function getViewportRect() {
    const vv = hostWin.visualViewport;
    const widths = [
      vv && vv.width,
      hostWin.innerWidth,
      hostDoc.documentElement && hostDoc.documentElement.clientWidth
    ].filter(n => Number.isFinite(n) && n > 0);
    const heights = [
      vv && vv.height,
      hostWin.innerHeight,
      hostDoc.documentElement && hostDoc.documentElement.clientHeight
    ].filter(n => Number.isFinite(n) && n > 0);
    const w = Math.max(260, Math.round(widths.length ? Math.min(...widths) : 390));
    const h = Math.max(360, Math.round(heights.length ? Math.min(...heights) : 720));
    const x = Math.round((vv && Number.isFinite(vv.offsetLeft)) ? vv.offsetLeft : 0);
    const y = Math.round((vv && Number.isFinite(vv.offsetTop)) ? vv.offsetTop : 0);
    return { x, y, w, h };
  }

  function isCompactMobile() {
    return getViewportRect().w <= 760;
  }

  // 效仿《龙族小手机》applyPhone：用真实 visualViewport 像素显式锁死三层弹层与内窗尺寸，彻底根治手机/平板 Shadow DOM 内 %/vw 塌缩或偏移半截
  function syncOverlaysViewport() {
    if (destroyed) return;
    const { x, y, w, h } = getViewportRect();
    const compact = w <= 760;
    const narrow = w <= 640;
    root.classList.toggle('is-compact', compact);
    root.classList.toggle('is-narrow', narrow);
    root.style.left = `${x}px`;
    root.style.top = `${y}px`;
    root.style.width = `${w}px`;
    root.style.height = `${h}px`;

    const lockBackdrop = (el, extraBottom) => {
      if (!el) return;
      const eb = Math.max(0, Math.round(extraBottom || 0));
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.right = 'auto';
      el.style.bottom = 'auto';
      el.style.width = `${w}px`;
      el.style.height = `${Math.max(200, h - eb)}px`;
    };

    // 1. 流年匣工坊弹窗
    const bp = $id('djhBackdrop');
    lockBackdrop(bp, 0);
    const folio = bp ? bp.querySelector('.djh-folio') : null;
    if (folio) {
      if (compact) {
        folio.style.width = `${w}px`;
        folio.style.height = `${h}px`;
      } else {
        folio.style.width = `${Math.min(1080, Math.max(320, w - 28))}px`;
        folio.style.height = `${Math.min(780, Math.max(340, h - 28))}px`;
      }
    }

    // 2. 岁录档案抽屉
    const db = $id('djhDrawerBack');
    const formH = (!compact && formSheldEl && hostDoc.contains(formSheldEl))
      ? Math.max(0, Math.min(Math.round(h * 0.35), Math.round(formSheldEl.getBoundingClientRect().height)))
      : 0;
    lockBackdrop(db, formH);
    const dr = db ? db.querySelector('.djh-drawer') : null;
    if (dr) {
      const availH = Math.max(240, h - formH);
      if (compact) {
        dr.style.width = `${w}px`;
        dr.style.height = `${h}px`;
        dr.style.maxHeight = `${h}px`;
      } else {
        dr.style.width = `${Math.min(1160, Math.max(320, w - 16))}px`;
        dr.style.height = `${Math.min(840, Math.round(availH * 0.86))}px`;
        dr.style.maxHeight = `${Math.max(240, availH - 10)}px`;
      }
    }

    // 3. 阅读设置弹窗
    const rb = $id('djhReaderBack');
    lockBackdrop(rb, 0);
    const rs = $id('djhReaderSheet');
    if (rs) {
      if (narrow) {
        rs.style.width = `${w}px`;
        rs.style.maxWidth = `${w}px`;
        rs.style.maxHeight = `${Math.round(h * 0.86)}px`;
      } else {
        const rw = Math.min(480, Math.max(300, w - 32));
        rs.style.width = `${rw}px`;
        rs.style.maxWidth = `${rw}px`;
        rs.style.maxHeight = `${Math.round(h * 0.88)}px`;
      }
    }

    // 4. 丹青人物鉴赏窗（832×1216 竖幅全屏像素锁）
    const cb = $id('djhCgBack');
    lockBackdrop(cb, 0);
    const cm = $id('djhCgModal');
    if (cm) {
      if (compact) {
        cm.style.width = `${Math.max(260, w - 16)}px`;
        cm.style.maxHeight = `${Math.max(300, h - 18)}px`;
      } else {
        cm.style.width = cm.classList.contains('pure')
          ? `${Math.min(540, Math.max(320, Math.round((h - 48) * 832 / 1216)))}px`
          : `${Math.min(860, Math.max(540, w - 40))}px`;
        cm.style.maxHeight = `${Math.min(820, Math.max(380, h - 32))}px`;
      }
    }
  }

  function syncDockGeometry() {
    if (destroyed || !dockHostEl || !formSheldEl || !hostDoc.contains(formSheldEl)) return;
    try {
      const chatEl = hostDoc.getElementById('chat');
      const refEl = (chatEl && chatEl.getBoundingClientRect().width > 80) ? chatEl : formSheldEl;
      const csForm = hostWin.getComputedStyle(formSheldEl);
      const sheld = hostDoc.getElementById('sheld');
      const sheldW = sheld ? sheld.getBoundingClientRect().width : 0;
      const refW = refEl.getBoundingClientRect().width;
      if (refW > 80 && sheldW > 0 && Math.abs(sheldW - refW) > 2) {
        dockHostEl.style.width = Math.round(refW) + 'px';
        dockHostEl.style.marginLeft = 'auto';
        dockHostEl.style.marginRight = 'auto';
      } else {
        dockHostEl.style.width = '100%';
        dockHostEl.style.marginLeft = '0';
        dockHostEl.style.marginRight = '0';
      }
      // 若主题给 #sheld 加了 row-gap、或给 #chat/#form_sheld 加了外边距，用负边距抵消确保上下严丝合缝贴合
      const sheldGap = sheld ? Math.min(24, Math.max(0, parseFloat(hostWin.getComputedStyle(sheld).rowGap) || 0)) : 0;
      const chatMb = chatEl ? Math.min(24, Math.max(0, parseFloat(hostWin.getComputedStyle(chatEl).marginBottom) || 0)) : 0;
      const formMt = Math.min(24, Math.max(0, parseFloat(csForm.marginTop) || 0));
      const topPull = Math.min(28, sheldGap + chatMb);
      const botPull = Math.min(28, sheldGap + formMt);
      dockHostEl.style.marginTop = topPull > 0 ? (-topPull + 'px') : '0px';
      dockHostEl.style.marginBottom = botPull > 0 ? (-botPull + 'px') : '0px';
    } catch (_) {}
  }

  function syncDrawerAboveInput() {
    if (destroyed) return;
    syncDockGeometry();
    syncOverlaysViewport();
  }
  syncDockGeometry();
  syncOverlaysViewport();
  try {
    if (formSheldEl && typeof hostWin.ResizeObserver === 'function') {
      const ro = new hostWin.ResizeObserver(() => syncDrawerAboveInput());
      ro.observe(formSheldEl);
      const chatEl = hostDoc.getElementById('chat');
      if (chatEl) ro.observe(chatEl);
      addDisposer(() => { try { ro.disconnect(); } catch (_) {} });
    }
    onTarget(hostWin, 'resize', syncDrawerAboveInput);
    onTarget(hostWin, 'orientationchange', () => setTimeout(syncDrawerAboveInput, 120));
    if (hostWin.visualViewport) {
      onTarget(hostWin.visualViewport, 'resize', syncOverlaysViewport);
      onTarget(hostWin.visualViewport, 'scroll', syncOverlaysViewport);
    }
  } catch (_) {}

  const ui = {
    tab: 'train', // 流年匣互动工坊：'train' | 'sect' | 'map' | 'play'
    drawerTab: 'self', // 底部抽屉只读档案：'self' | 'npcs' | 'story' | 'bag'
    dockCollapsed: (() => { try { return localStorage.getItem('djqln_dock_collapsed') === '1'; } catch (e) { return false; } })(),
    playSub: 'jobs', // 'jobs' | 'market' | 'casino'
    calFilter: 'all',
    npcFilter: 'all',
    npcQuery: '',
    openNpcs: new Set(),
    revealedThoughts: new Set(),
    selProv: null,
    trainReceipt: '',
    sectReceipt: '',
    sectName: '',
    sectType: '江湖山门',
    sectProv: '',
    sectLoc: '',
    sectArt: '',
    sectRule: '重信守诺，护弱不欺',
    sectPayMode: 'real', // 'real' (50两置产) | 'free' (自由落印)
    createOpen: false,
    cName: '',
    cCat: '招式',
    cStyle: '剑',
    cLineage: '脉传',
    cEssence: '',
    marketMsg: '',
    betWen: 200,
    betKind: 'big',
    lastDice: [3, 4, 5],
    lastReceipt: '',
    sparA: 3,
    sparB: 5,
    storyFont: (() => { try { return localStorage.getItem('djqln_story_font') || 'serif'; } catch (e) { return 'serif'; } })(),
    storyFs: (() => { try { return localStorage.getItem('djqln_story_fs') || '16px'; } catch (e) { return '16px'; } })(),
    storyLh: (() => { try { return localStorage.getItem('djqln_story_lh') || '1.95'; } catch (e) { return '1.95'; } })(),
    storyTone: (() => { try { return localStorage.getItem('djqln_story_tone') || 'paper'; } catch (e) { return 'paper'; } })(),
    fanFolded: (() => { try { return localStorage.getItem('djqln_fan_folded') === '1'; } catch (e) { return false; } })(),
    fanEnabled: (() => { try { return localStorage.getItem('djqln_fan_enabled') !== '0'; } catch (e) { return true; } })(),
    cgPure: false,
    cgOpenName: '',
    cgStatusMsg: '',
    stat: null
  };

  // ── 丹青人物立绘解析器（GitHub 4 镜像自动容灾 + manifest.json 热更 + 832×1216 竖幅）──
  const CG_CFG_KEY = 'djqln_cg_cfg_v1';
  const DEFAULT_MIRRORS = [
    'https://fastly.jsdelivr.net/gh/{owner}/{repo}@{branch}/{basePath}/{file}',
    'https://testingcf.jsdelivr.net/gh/{owner}/{repo}@{branch}/{basePath}/{file}',
    'https://cdn.jsdelivr.net/gh/{owner}/{repo}@{branch}/{basePath}/{file}',
    'https://raw.githubusercontent.com/{owner}/{repo}/{branch}/{basePath}/{file}'
  ];
  const cgState = {
    manifest: null,
    manifestLoading: false,
    manifestLoadedKey: '',
    variantIdx: new Map()
  };

  function extractPortraitFiles(entry, key) {
    if (!entry) return [];
    if (typeof entry === 'string') return [entry];
    if (Array.isArray(entry)) return entry.filter(x => typeof x === 'string' && x.trim());
    if (typeof entry === 'object') {
      if (Array.isArray(entry.urls) && entry.urls.length) return entry.urls.filter(x => typeof x === 'string' && x.trim());
      if (Array.isArray(entry.files) && entry.files.length) return entry.files.filter(x => typeof x === 'string' && x.trim());
      const single = entry.url || entry.file || (entry.ext ? `${key}.${entry.ext}` : '');
      return single ? [single] : [];
    }
    return [];
  }

  function countPortraitStats(cfg) {
    const chars = (cfg && cfg.characters && typeof cfg.characters === 'object') ? cfg.characters : {};
    const names = Object.keys(chars);
    let imgCount = 0;
    names.forEach(k => { imgCount += extractPortraitFiles(chars[k], k).length; });
    return { charCount: names.length, imgCount };
  }

  function getPortraitRuntimeCfg() {
    const base = (PORTRAIT_BASE_CFG && typeof PORTRAIT_BASE_CFG === 'object') ? PORTRAIT_BASE_CFG : {};
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(CG_CFG_KEY) || '{}') || {}; } catch (_) {}
    const owner = String(saved.owner != null ? saved.owner : (base.githubOwner || '')).trim();
    const repo = String(saved.repo != null ? saved.repo : (base.githubRepo || '')).trim();
    const branch = String(saved.branch != null ? saved.branch : (base.branch || 'main')).trim() || 'main';
    const basePath = String(saved.basePath != null ? saved.basePath : (base.basePath || 'portraits')).trim().replace(/^\/+|\/+$/g, '');
    const mirrors = Array.isArray(base.mirrors) && base.mirrors.length ? base.mirrors : DEFAULT_MIRRORS;
    const defaultFocusY = Number.isFinite(Number(base.defaultFocusY)) ? Number(base.defaultFocusY) : 20;
    const demoMap = (hostWin && hostWin.__DJQLN_DEMO_PORTRAITS__ && typeof hostWin.__DJQLN_DEMO_PORTRAITS__ === 'object')
      ? hostWin.__DJQLN_DEMO_PORTRAITS__
      : ((typeof window !== 'undefined' && window.__DJQLN_DEMO_PORTRAITS__) || null);
    const mergedChars = Object.assign(
      {},
      base.characters && typeof base.characters === 'object' ? base.characters : {},
      cgState.manifest && cgState.manifest.characters && typeof cgState.manifest.characters === 'object' ? cgState.manifest.characters : {},
      demoMap && typeof demoMap === 'object' ? demoMap : {}
    );
    const mergedAliases = Object.assign(
      {},
      base.aliases && typeof base.aliases === 'object' ? base.aliases : {},
      cgState.manifest && cgState.manifest.aliases && typeof cgState.manifest.aliases === 'object' ? cgState.manifest.aliases : {}
    );
    return {
      owner, repo, branch, basePath, mirrors, defaultFocusY,
      autoFetchManifest: base.autoFetchManifest !== false,
      characters: mergedChars,
      aliases: mergedAliases
    };
  }

  function buildMirrorUrls(cfg, fileOrUrl) {
    const raw = String(fileOrUrl || '').trim();
    if (!raw) return [];
    if (/^(?:https?:|data:image\/|blob:)/i.test(raw)) return [raw];
    if (!cfg.owner || !cfg.repo) return [];
    const safeFile = raw.replace(/^\/+/, '').split('/').map(seg => encodeURIComponent(seg)).join('/');
    const bp = cfg.basePath ? cfg.basePath.split('/').map(seg => encodeURIComponent(seg)).join('/') : '';
    return cfg.mirrors.map(tpl => tpl
      .replace(/\{owner\}/g, encodeURIComponent(cfg.owner))
      .replace(/\{repo\}/g, encodeURIComponent(cfg.repo))
      .replace(/\{branch\}/g, encodeURIComponent(cfg.branch))
      .replace(/\{basePath\}\//g, bp ? (bp + '/') : '')
      .replace(/\{basePath\}/g, bp)
      .replace(/\{file\}/g, safeFile)
    );
  }

  function resolvePortraitSpec(rawName) {
    const name = String(rawName || '').trim();
    if (!name) return null;
    const cfg = getPortraitRuntimeCfg();
    const key = cfg.aliases[name] || name;
    const entry = cfg.characters[key] || cfg.characters[name];
    if (!entry) return null;
    const files = extractPortraitFiles(entry, key);
    if (!files.length) return null;
    let focusY = cfg.defaultFocusY;
    let caption = '';
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      if (Number.isFinite(Number(entry.focusY))) focusY = Number(entry.focusY);
      if (entry.caption) caption = String(entry.caption);
    }
    const total = files.length;
    let idx = cgState.variantIdx.get(key);
    if (idx == null || !Number.isInteger(idx) || idx < 0 || idx >= total) {
      idx = total > 1 ? Math.floor(Math.random() * total) : 0;
      cgState.variantIdx.set(key, idx);
    }
    const urls = buildMirrorUrls(cfg, files[idx]);
    if (!urls.length) return null;
    return { name, key, urls, idx, total, focusY: Math.max(0, Math.min(100, focusY)), caption };
  }

  function refreshBondMedallions(targetName) {
    try {
      const sel = targetName
        ? `[data-dj-cg-open="${String(targetName).replace(/"/g, '\\"')}"]`
        : '[data-dj-cg-open]';
      hostDoc.querySelectorAll(sel).forEach(btn => {
        const nm = btn.getAttribute('data-dj-cg-open');
        const spec = resolvePortraitSpec(nm);
        if (!spec) return;
        btn.innerHTML = portraitImgTag(spec, nm, 'object-position:50% ' + spec.focusY + '%;');
        bindPortraitImgFallback(btn);
      });
    } catch (_) {}
  }

  function cyclePortraitVariant(rawName, delta) {
    const name = String(rawName || '').trim();
    if (!name) return false;
    const cfg = getPortraitRuntimeCfg();
    const key = cfg.aliases[name] || name;
    const entry = cfg.characters[key] || cfg.characters[name];
    const files = extractPortraitFiles(entry, key);
    if (files.length <= 1) return false;
    const cur = cgState.variantIdx.has(key) ? cgState.variantIdx.get(key) : 0;
    const step = Number.isFinite(Number(delta)) ? Number(delta) : 1;
    const next = ((cur + step) % files.length + files.length) % files.length;
    cgState.variantIdx.set(key, next);
    if (ui.cgOpenName === name && $id('djhCgBack') && $id('djhCgBack').classList.contains('open')) {
      renderCgModal();
    }
    syncFanDock(ui.stat || {});
    if (ui.drawerTab === 'npcs' && $id('djhNpcListWrap')) {
      render();
    }
    refreshBondMedallions(name);
    return true;
  }

  function randomizeAllPortraits() {
    cgState.variantIdx.clear();
    syncFanDock(ui.stat || {});
    if ($id('djhCgBack') && $id('djhCgBack').classList.contains('open') && ui.cgOpenName) {
      renderCgModal();
    }
    if (ui.drawerTab === 'npcs' && $id('djhNpcListWrap')) {
      render();
    }
    refreshBondMedallions('');
  }

  function makeSealHtml(name) {
    const clean = String(name || '侠').trim().replace(/[（(].*?[)）]/g, '');
    const ch = clean.length >= 2 ? clean.slice(0, 2) : (clean || '侠');
    return `<span class="djh-seal-stamp" title="${esc(name)}（暂未绘入丹青立绘）"><b>${esc(ch)}</b><span>岁录印</span></span>`;
  }

  function bindPortraitImgFallback(scope) {
    if (!scope) return;
    scope.querySelectorAll('img[data-cg-urls]').forEach(img => {
      if (img.dataset.cgBound === '1') return;
      img.dataset.cgBound = '1';
      img.addEventListener('error', () => {
        let urls = [];
        try { urls = JSON.parse(img.dataset.cgUrls || '[]'); } catch (_) {}
        const nextIdx = (Number(img.dataset.cgIdx) || 0) + 1;
        if (nextIdx < urls.length) {
          img.dataset.cgIdx = String(nextIdx);
          img.src = urls[nextIdx];
        } else {
          img.style.opacity = '0';
          const btn = img.closest('.djh-npc-ava-btn');
          if (btn && btn.dataset.cgOpen) {
            btn.outerHTML = makeSealHtml(btn.dataset.cgOpen);
          }
        }
      });
    });
  }

  function portraitImgTag(spec, alt, extraStyle) {
    const urlsJson = esc(JSON.stringify(spec.urls));
    const pos = `object-position:50% ${spec.focusY}%;`;
    return `<img src="${esc(spec.urls[0])}" data-cg-urls="${urlsJson}" data-cg-idx="0" alt="${esc(alt || spec.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="${pos}${extraStyle || ''}">`;
  }

  async function loadRemotePortraitManifest(force) {
    const cfg = getPortraitRuntimeCfg();
    if (!cfg.owner || !cfg.repo) {
      if (force) ui.cgStatusMsg = '未填写 GitHub 用户名与仓库名（已静默回退朱砂篆印）。';
      return false;
    }
    const repoKey = `${cfg.owner}/${cfg.repo}@${cfg.branch}/${cfg.basePath}`;
    if (!force && (cgState.manifestLoading || cgState.manifestLoadedKey === repoKey)) return false;
    if (typeof fetch !== 'function') return false;
    cgState.manifestLoading = true;
    const urls = buildMirrorUrls(cfg, 'manifest.json');
    let loaded = null;
    for (const u of urls) {
      try {
        const res = await fetch(u + (force ? `?t=${Date.now()}` : ''), { cache: force ? 'no-cache' : 'default' });
        if (res && res.ok) {
          const json = await res.json();
          if (json && typeof json === 'object') { loaded = json; break; }
        }
      } catch (_) {}
    }
    cgState.manifestLoading = false;
    if (loaded) {
      cgState.manifest = loaded;
      cgState.manifestLoadedKey = repoKey;
      const stats = countPortraitStats(loaded);
      ui.cgStatusMsg = `已连通 ${cfg.owner}/${cfg.repo}，同步 ${stats.charCount} 位人物 · 共 ${stats.imgCount} 幅立绘。`;
      if (!destroyed) {
        render();
        enhanceBondScrollPortraits();
        if ($id('djhReaderBack') && $id('djhReaderBack').classList.contains('open')) renderReaderSheet();
      }
      return true;
    }
    if (force) {
      ui.cgStatusMsg = `未能拉取 ${cfg.owner}/${cfg.repo}/${cfg.basePath ? cfg.basePath + '/' : ''}manifest.json，请确认仓库为公开且已上传清单。`;
      if ($id('djhReaderBack') && $id('djhReaderBack').classList.contains('open')) renderReaderSheet();
    }
    return false;
  }

  function renderCgModal() {
    const modal = $id('djhCgModal');
    const back = $id('djhCgBack');
    if (!modal || !back) return;
    const name = ui.cgOpenName;
    const spec = resolvePortraitSpec(name);
    if (!spec) {
      back.classList.remove('open');
      return;
    }
    modal.classList.toggle('pure', !!ui.cgPure);
    const sd = ui.stat || {};
    const npc = (sd.人物 && sd.人物[name]) || {};
    const realmText = npc.境界 && typeof npc.境界 === 'object' ? getRealmName(npc.境界) : (typeof npc.境界 === 'string' ? npc.境界 : '');
    const fav = Number(npc.好感 || 0);
    const pct = Math.max(0, Math.min(100, ((fav + 200) / 400) * 100));
    const thought = (npc.心声 && String(npc.心声).trim()) || '';
    const showThought = ui.revealedThoughts.has(name);
    const hasNpc = Boolean(sd.人物 && sd.人物[name]);

    modal.innerHTML = `
      <div class="djh-cg-art ${spec.total > 1 ? 'can-cycle' : ''}" id="djhCgArtArea" title="${spec.total > 1 ? '点击画卷切换下一幅立绘' : esc(name)}">
        ${portraitImgTag(spec, name, 'object-position:50% 50%;')}
        <div class="djh-cg-art-tools">
          ${spec.total > 1 ? `<button type="button" class="djh-cg-pill" id="djhCgNextBtn">↻ 换一幅 ${spec.idx + 1}/${spec.total}</button>` : ''}
          <button type="button" class="djh-cg-pill" id="djhCgPureBtn">${ui.cgPure ? '展开卷宗' : '纯画赏鉴'}</button>
          <button type="button" class="djh-cg-pill" id="djhCgCloseBtn">× 合画</button>
        </div>
        ${spec.total > 1 ? `<div class="djh-cg-art-hint">点击画卷切换下一幅（${spec.idx + 1} / ${spec.total}）</div>` : ''}
      </div>
      <div class="djh-cg-side">
        <div class="djh-cg-head">
          <div>
            <h3 class="djh-cg-title">${esc(name)}</h3>
            <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:5px;">
              ${realmText ? `<span class="djh-chop mute">${esc(realmText)}</span>` : ''}
              ${npc.在场 ? '<span class="djh-chop cel">在场</span>' : ''}
              ${npc.生死 === '已死' ? '<span class="djh-chop">已逝</span>' : ''}
              ${npc.情谊 && npc.情谊 !== '无' ? `<span class="djh-chop">${esc(npc.情谊)}</span>` : ''}
            </div>
          </div>
          <span class="djh-chop mute" style="white-space:nowrap;">${spec.total > 1 ? `丹青 ${spec.idx + 1}/${spec.total}` : '832×1216 丹青'}</span>
        </div>
        ${spec.caption ? `<div class="djh-cg-cap">${esc(spec.caption)}</div>` : ''}
        ${hasNpc ? `
          <div style="font-size:12.5px;color:var(--f-soft);line-height:1.7;">
            ${esc(npc.性别 || '')}${npc.年龄 ? ' · ' + esc(npc.年龄) + '岁' : ''}${npc.身份 ? ' ｜ ' + esc(npc.身份) : ''}<br>
            ${esc(npc.势力 || '独行')}${npc.位置 ? ' · ' + esc(npc.位置) : ''}${npc.客观关系 ? ' ｜ ' + esc(npc.客观关系) : ''}
          </div>
          <div>
            <div class="djh-v-lbl"><span>情谊好感（${esc(npc.情谊 || '无')}）</span><span>${fav > 0 ? '+' + fav : fav}</span></div>
            <div class="djh-v-track"><div class="djh-v-fill ${fav >= 0 ? 'qi' : 'hp'}" style="width:${pct}%"></div></div>
          </div>
          <div class="djh-thought-box">
            <button type="button" class="djh-thought-btn" id="djhCgThoughtBtn">
              <span>${showThought ? '🔓 此刻人物心声 · 点击合笺' : '🔒 人物心声已掩 · 点击轻启'}</span>
              <span>${showThought ? '合笺 ▴' : '启笺 ▾'}</span>
            </button>
            ${showThought ? `<div class="djh-thought-txt">${thought ? `「${esc(thought)}」` : '暂未流露心绪，随相处渐明。'}</div>` : ''}
          </div>
        ` : `<div style="font-size:12.5px;color:var(--f-soft);line-height:1.7;">该人物尚未入本局岁录档案，已为你展开丹青立绘全卷。</div>`}
        <div style="margin-top:auto;font-size:11px;color:var(--f-mute);letter-spacing:.08em;">${spec.total > 1 ? '点击画卷或「换一幅」切换不同立绘；点暗处合画' : '点击画外暗处或右上角「合画」即可退回正文'}</div>
      </div>
    `;
    bindPortraitImgFallback(modal);
    const artArea = $id('djhCgArtArea');
    if (artArea && spec.total > 1) {
      artArea.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('.djh-cg-art-tools')) return;
        cyclePortraitVariant(name, 1);
      });
    }
    const nBtn = $id('djhCgNextBtn');
    if (nBtn) nBtn.addEventListener('click', (e) => { e.stopPropagation(); cyclePortraitVariant(name, 1); });
    const pBtn = $id('djhCgPureBtn');
    if (pBtn) pBtn.addEventListener('click', () => { ui.cgPure = !ui.cgPure; renderCgModal(); syncOverlaysViewport(); });
    const cBtn = $id('djhCgCloseBtn');
    if (cBtn) cBtn.addEventListener('click', () => { back.classList.remove('open'); });
    const tBtn = $id('djhCgThoughtBtn');
    if (tBtn) tBtn.addEventListener('click', () => {
      if (ui.revealedThoughts.has(name)) ui.revealedThoughts.delete(name); else ui.revealedThoughts.add(name);
      renderCgModal();
    });
  }

  function openCgModal(name) {
    if (destroyed) return;
    if (!resolvePortraitSpec(name)) return;
    ui.cgOpenName = name;
    ui.cgPure = false;
    renderCgModal();
    syncOverlaysViewport();
    const back = $id('djhCgBack');
    if (back) back.classList.add('open');
  }

  function syncFanDock(sd) {
    const dock = $id('djhFanDock');
    const listEl = $id('djhFanList');
    const foldBtn = $id('djhFanFold');
    if (!dock || !listEl) return;
    if (!ui.fanEnabled) {
      dock.classList.remove('has-items');
      return;
    }
    const npcs = sd && sd.人物 && typeof sd.人物 === 'object' ? Object.entries(sd.人物).filter(([k]) => k !== '$meta') : [];
    const present = [];
    for (const [name, n] of npcs) {
      if (!n || typeof n !== 'object' || !n.在场 || n.生死 === '已死') continue;
      const spec = resolvePortraitSpec(name);
      if (spec) present.push({ name, spec });
      if (present.length >= 4) break;
    }
    if (!present.length) {
      dock.classList.remove('has-items');
      listEl.innerHTML = '';
      return;
    }
    dock.classList.add('has-items');
    dock.classList.toggle('folded', !!ui.fanFolded);
    if (foldBtn) foldBtn.textContent = ui.fanFolded ? `扇${present.length}` : '收';
    listEl.innerHTML = present.map(({ name, spec }) => `
      <button type="button" class="djh-fan-btn" data-fan-open="${esc(name)}" title="赏鉴「${esc(name)}」832×1216 丹青立绘">
        <span class="djh-fan-ring">${portraitImgTag(spec, name)}</span>
        <span class="djh-fan-name">${esc(name)}</span>
      </button>
    `).join('');
    bindPortraitImgFallback(listEl);
    listEl.querySelectorAll('[data-fan-open]').forEach(btn => {
      btn.addEventListener('click', () => openCgModal(btn.dataset.fanOpen));
    });
  }

  function enhanceBondScrollPortraits() {
    if (destroyed) return;
    try {
      const cfg = getPortraitRuntimeCfg();
      const knownNames = Object.keys(cfg.characters || {});
      if (!knownNames.length) return;
      const cards = hostDoc.querySelectorAll('#chat .dj-bd-card, #chat .custom-dj-bd-card, .dj-bd-card, .custom-dj-bd-card');
      cards.forEach(card => {
        if (card.querySelector('.dj-bd-cg-medallion')) return;
        const titleEl = card.querySelector('.dj-bd-title, .custom-dj-bd-title');
        const searchTxt = (titleEl ? titleEl.textContent : '') + ' ' + (card.textContent || '').slice(0, 120);
        let matched = '';
        for (const nm of knownNames) {
          if (nm && searchTxt.includes(nm)) { matched = nm; break; }
        }
        if (!matched) return;
        const spec = resolvePortraitSpec(matched);
        if (!spec) return;
        const btn = hostDoc.createElement('button');
        btn.type = 'button';
        btn.className = 'dj-bd-cg-medallion';
        btn.setAttribute('data-dj-cg-open', matched);
        btn.title = `点击赏鉴「${matched}」丹青立绘`;
        btn.innerHTML = portraitImgTag(spec, matched, 'object-position:50% ' + spec.focusY + '%;');
        card.classList.add('dj-bd-has-cg');
        card.appendChild(btn);
        bindPortraitImgFallback(btn);
      });
    } catch (_) {}
  }

  // 加载龙族同源中文网页字体（霞鹜文楷 / 思源宋体 / 思源黑体 / 站酷小薇；国内镜像异步非阻塞加载，离线自动回退本机字体）
  (function injectWebFonts() {
    const FONT_LINKS = [
      ['djqln-wf-lxgw', 'https://testingcf.jsdelivr.net/npm/lxgw-wenkai-screen-webfont@1.7.0/style.min.css'],
      ['djqln-wf-gfonts', 'https://fonts.loli.net/css2?family=Noto+Serif+SC:wght@400;600;700&family=Noto+Sans+SC:wght@400;600&family=ZCOOL+XiaoWei&display=swap']
    ];
    FONT_LINKS.forEach(([id, href]) => {
      try {
        if (hostDoc.head && !hostDoc.getElementById(id)) {
          const lk = hostDoc.createElement('link');
          lk.id = id; lk.rel = 'stylesheet'; lk.href = href;
          hostDoc.head.appendChild(lk);
        }
        if (!hudShadow.getElementById(id + '-sh')) {
          const lk2 = hostDoc.createElement('link');
          lk2.id = id + '-sh'; lk2.rel = 'stylesheet'; lk2.href = href;
          hudShadow.appendChild(lk2);
        }
      } catch (e) {}
    });

    // 注入高权重宿主防护样式：对抗酒馆 .custom- 类名前缀与第三方主题对正文宣纸卷 / <q> 引号灰底 / 14 张美化卡的样式覆盖
    try {
      const SHIELD_ID = 'djqln-cards-theme-shield';
      let sh = hostDoc.getElementById(SHIELD_ID);
      if (!sh && hostDoc.head) {
        sh = hostDoc.createElement('style');
        sh.id = SHIELD_ID;
        hostDoc.head.appendChild(sh);
      }
      if (sh) {
        sh.textContent = `
          #chat .mes .mes_text .custom-dj-story-frame,
          #chat .mes .mes_text .dj-story-frame,
          .custom-dj-story-frame,
          .dj-story-frame {
            position: relative !important;
            width: auto !important;
            margin: 8px 6px 16px !important;
            background: var(--dj-story-bg, linear-gradient(180deg,#faf6ec 0%,#f5efe1 100%)) !important;
            color: var(--dj-story-ink, #1f282e) !important;
            border: 1px solid var(--dj-card-line, rgba(184,148,79,.42)) !important;
            border-radius: 6px !important;
            box-shadow: var(--dj-story-shadow, 0 10px 28px rgba(20,30,36,.14), 0 2px 8px rgba(20,30,36,.07)) !important;
            padding: 14px 24px 18px !important;
            font-family: var(--dj-story-font, "Noto Serif SC","Source Han Serif SC","Songti SC","STSong","FangSong","SimSun",serif) !important;
            font-size: var(--dj-story-fs, 16px) !important;
            line-height: var(--dj-story-lh, 1.95) !important;
            letter-spacing: .03em !important;
            box-sizing: border-box !important;
          }
          #chat .mes .mes_text .custom-dj-story-frame::before,
          #chat .mes .mes_text .custom-dj-story-frame::after,
          #chat .mes .mes_text .dj-story-frame::before,
          #chat .mes .mes_text .dj-story-frame::after {
            content: "" !important;
            position: absolute !important;
            width: 13px !important;
            height: 13px !important;
            border-color: var(--dj-card-gold, rgba(184,148,79,.58)) !important;
            border-style: solid !important;
            pointer-events: none !important;
            opacity: .78 !important;
          }
          #chat .mes .mes_text .custom-dj-story-frame::before,
          #chat .mes .mes_text .dj-story-frame::before {
            top: 7px !important; left: 7px !important; border-width: 1.5px 0 0 1.5px !important; border-radius: 2px 0 0 0 !important;
          }
          #chat .mes .mes_text .custom-dj-story-frame::after,
          #chat .mes .mes_text .dj-story-frame::after {
            bottom: 7px !important; right: 7px !important; border-width: 0 1.5px 1.5px 0 !important; border-radius: 0 0 2px 0 !important;
          }
          #chat .mes .mes_text .custom-dj-story-body,
          #chat .mes .mes_text .dj-story-body,
          #chat .mes .mes_text .custom-dj-story-body p,
          #chat .mes .mes_text .dj-story-body p {
            font-family: var(--dj-story-font, "Noto Serif SC","Source Han Serif SC","Songti SC","STSong","FangSong","SimSun",serif) !important;
            font-size: var(--dj-story-fs, 16px) !important;
            line-height: var(--dj-story-lh, 1.95) !important;
            color: var(--dj-story-ink, #1f282e) !important;
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
          }
          #chat .mes .mes_text .custom-dj-story-body p,
          #chat .mes .mes_text .dj-story-body p {
            text-indent: 2em !important;
            margin: 0 0 1.05em !important;
            padding: 0 !important;
          }
          #chat .mes .mes_text .custom-dj-story-body p:last-child,
          #chat .mes .mes_text .dj-story-body p:last-child {
            margin-bottom: 0 !important;
          }
          #chat .mes .mes_text .custom-dj-story-body p.dj-dlg-block,
          #chat .mes .mes_text .dj-story-body p.dj-dlg-block,
          #chat .mes .mes_text .custom-dj-story-body .dj-dlg-block,
          #chat .mes .mes_text .dj-story-body .dj-dlg-block,
          #chat .mes .mes_text .custom-dj-story-body blockquote,
          #chat .mes .mes_text .dj-story-body blockquote {
            display: block !important;
            margin: 12px 0 !important;
            padding: 10px 16px !important;
            border: none !important;
            border-left: 3px solid var(--dj-card-cel, #2f5e62) !important;
            background: var(--dj-dlg-bg, rgba(47,94,98,.085)) !important;
            border-radius: 0 6px 6px 0 !important;
            box-shadow: var(--dj-dlg-shadow, 0 3px 12px rgba(24,42,46,.08), inset 0 1px 0 rgba(255,253,248,.65)) !important;
            font-family: "LXGW WenKai Screen","LXGW WenKai","STKaiti","KaiTi",serif !important;
            color: var(--dj-story-quote, #22484c) !important;
            text-indent: 0 !important;
          }
          #chat .mes .mes_text .custom-dj-story-body p:not(.dj-dlg-block) q,
          #chat .mes .mes_text .dj-story-body p:not(.dj-dlg-block) q,
          #chat .mes .mes_text .custom-dj-story-body p:not(.dj-dlg-block) .dj-dlg-inline,
          #chat .mes .mes_text .dj-story-body p:not(.dj-dlg-block) .dj-dlg-inline,
          #chat .mes .mes_text .custom-dj-story-body > q,
          #chat .mes .mes_text .dj-story-body > q,
          #chat .mes .mes_text .custom-dj-story-body > .dj-dlg-inline,
          #chat .mes .mes_text .dj-story-body > .dj-dlg-inline {
            display: inline !important;
            background: var(--dj-dlg-inline-bg, rgba(47,94,98,.075)) !important;
            border: none !important;
            border-radius: 3px !important;
            padding: 1px 4px !important;
            margin: 0 !important;
            box-shadow: 0 1px 4px rgba(24,42,46,.07) !important;
            box-decoration-break: clone !important;
            -webkit-box-decoration-break: clone !important;
            color: var(--dj-story-quote, #22484c) !important;
            font-family: "LXGW WenKai Screen","LXGW WenKai","STKaiti","KaiTi",serif !important;
            font-size: inherit !important;
            line-height: inherit !important;
            font-style: normal !important;
          }
          #chat .mes .mes_text .custom-dj-story-body .dj-dlg-block q,
          #chat .mes .mes_text .dj-story-body .dj-dlg-block q,
          #chat .mes .mes_text .custom-dj-story-body blockquote q,
          #chat .mes .mes_text .dj-story-body blockquote q {
            display: inline !important;
            background: transparent !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            color: inherit !important;
            font-family: inherit !important;
            font-style: normal !important;
          }
          #chat .mes .mes_text .custom-dj-story-body q::before,
          #chat .mes .mes_text .custom-dj-story-body q::after,
          #chat .mes .mes_text .dj-story-body q::before,
          #chat .mes .mes_text .dj-story-body q::after {
            content: none !important;
          }
          #chat .mes .mes_text .custom-dj-story-body blockquote p,
          #chat .mes .mes_text .dj-story-body blockquote p {
            text-indent: 0 !important;
            margin: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
          }
          #chat .mes .mes_text .custom-dj-story-bar,
          #chat .mes .mes_text .dj-story-bar,
          .custom-dj-story-bar,
          .dj-story-bar {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            padding: 0 0 8px !important;
            margin: 0 0 12px !important;
            border-bottom: 1px dashed var(--dj-card-line, rgba(184,148,79,.32)) !important;
            font-size: 11.5px !important;
            letter-spacing: .2em !important;
            color: var(--dj-card-mute, #80898d) !important;
          }
          #chat .mes .mes_text .custom-dj-story-foot,
          #chat .mes .mes_text .dj-story-foot,
          .custom-dj-story-foot,
          .dj-story-foot {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            margin: 16px 0 0 !important;
            padding: 9px 0 0 !important;
            border-top: 1px dashed var(--dj-card-line, rgba(184,148,79,.32)) !important;
            font-size: 11.5px !important;
            letter-spacing: .18em !important;
            color: var(--dj-card-mute, #8a8e8d) !important;
          }
          #chat .mes .mes_text .custom-dj-story-seal,
          #chat .mes .mes_text .dj-story-seal,
          .custom-dj-story-seal,
          .dj-story-seal {
            color: var(--dj-card-red, #a5342e) !important;
            border: 1px solid var(--dj-card-red, rgba(165,52,46,.46)) !important;
            padding: 1px 7px !important;
            border-radius: 2px !important;
            font-weight: 700 !important;
            letter-spacing: .14em !important;
            line-height: 1.4 !important;
          }
          #chat .mes .mes_text .custom-dj-gear-trigger,
          #chat .mes .mes_text .dj-gear-trigger {
            appearance: none !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 4px !important;
            padding: 4px 11px !important;
            border-radius: 4px !important;
            border: 1px solid var(--dj-card-line, rgba(184,148,79,.42)) !important;
            background: var(--dj-card-surface, rgba(255,253,248,.86)) !important;
            color: var(--dj-card-soft, #4c5860) !important;
            font-family: var(--dj-story-font, "Noto Serif SC","Songti SC",serif) !important;
            font-size: 11.5px !important;
            line-height: 1.25 !important;
            min-height: 26px !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.custom-dj-vu-done,.custom-dj-vu-root,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-vu-done,.dj-vu-root) {
            font-family: var(--dj-story-font, "Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif) !important;
            box-sizing: border-box !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap) q {
            background: transparent !important;
            border: none !important;
            padding: 0 !important;
            color: inherit !important;
            font-family: inherit !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap) p {
            text-indent: 0 !important;
            font-family: inherit !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap) img {
            max-width: none !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }
          #chat .mes .mes_text :is(.dj-bd-card.dj-bd-has-cg,.custom-dj-bd-card.dj-bd-has-cg),
          .dj-bd-card.dj-bd-has-cg {
            position: relative !important;
            padding-right: 112px !important;
            min-height: 148px !important;
          }
          #chat .mes .mes_text .dj-bd-cg-medallion,
          .dj-bd-cg-medallion {
            appearance: none !important;
            cursor: pointer !important;
            position: absolute !important;
            top: 14px !important;
            right: 14px !important;
            width: 82px !important;
            aspect-ratio: 832 / 1216 !important;
            padding: 0 !important;
            margin: 0 !important;
            border-radius: 5px !important;
            overflow: hidden !important;
            border: 1.5px solid var(--dj-card-gold, #b08a47) !important;
            box-shadow: 0 6px 16px rgba(24,42,46,.22) !important;
            background: var(--dj-card-surface, #f5efe2) !important;
            z-index: 3 !important;
            transition: transform .18s ease !important;
          }
          #chat .mes .mes_text .dj-bd-cg-medallion:hover,
          .dj-bd-cg-medallion:hover {
            transform: translateY(-2px) scale(1.03) !important;
          }
          #chat .mes .mes_text .dj-bd-cg-medallion img,
          .dj-bd-cg-medallion img {
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
            display: block !important;
          }
          @media (max-width: 640px) {
            #chat .mes .mes_text .custom-dj-story-frame,
            #chat .mes .mes_text .dj-story-frame {
              padding: 12px 15px 16px !important;
            }
            #chat .mes .mes_text :is(.dj-bd-card.dj-bd-has-cg,.custom-dj-bd-card.dj-bd-has-cg),
            .dj-bd-card.dj-bd-has-cg {
              padding-right: 88px !important;
              min-height: 120px !important;
            }
            #chat .mes .mes_text .dj-bd-cg-medallion,
            .dj-bd-cg-medallion {
              width: 64px !important;
              top: 12px !important;
              right: 10px !important;
            }
          }
        `;
      }
    } catch (e) {}
  })();

  const STORY_FONTS = {
    serif: '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif',
    kai: '"LXGW WenKai Screen","LXGW WenKai","Kaiti SC","STKaiti","KaiTi","BiauKai",serif',
    xiaowei: '"ZCOOL XiaoWei","FangSong","STFangsong","Noto Serif SC",serif',
    sans: '"Noto Sans SC","Source Han Sans SC","PingFang SC","Microsoft YaHei",sans-serif',
    sys: 'system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'
  };
  const FONT_META = [
    ['serif', '思源宋体', '宋版古籍 · 经典耐读'],
    ['kai', '霞鹜文楷', '龙卡同款 · 书卷护眼'],
    ['xiaowei', '小薇仿宋', '纤雅刻本 · 偏古韵'],
    ['sans', '思源黑体', '现代清晰 · 手机利落'],
    ['sys', '系统默认', '跟随本机原生字体']
  ];

  function applyStoryPrefs() {
    const de = hostDoc.documentElement;
    if (!de) return;
    const set = (k, v) => de.style.setProperty(k, v);
    set('--dj-story-font', STORY_FONTS[ui.storyFont] || STORY_FONTS.serif);
    set('--dj-story-fs', ui.storyFs);
    set('--dj-story-lh', ui.storyLh);
    de.setAttribute('data-dj-font', ui.storyFont);
    de.setAttribute('data-dj-fs', ui.storyFs);
    de.setAttribute('data-dj-lh', ui.storyLh);
    de.setAttribute('data-dj-tone', ui.storyTone);

    if (ui.storyTone === 'warm') {
      set('--dj-story-bg', 'linear-gradient(180deg,#f3e7cc 0%,#e9dab7 100%)');
      set('--dj-story-ink', '#2a2116');
      set('--dj-story-quote', '#5c3818');
      set('--dj-story-shadow', '0 10px 28px rgba(42,33,22,.16), 0 2px 8px rgba(42,33,22,.08)');
      set('--dj-card-bg', 'linear-gradient(155deg,#f0e3c6 0%,#e4d3ae 100%)');
      set('--dj-sc-veil', 'linear-gradient(95deg,rgba(240,227,198,.94) 0%,rgba(240,227,198,.80) 54%,rgba(240,227,198,.26) 100%)');
      set('--dj-card-surface', 'rgba(249,240,220,.78)');
      set('--dj-card-gain-bg', 'rgba(246,232,208,.86)');
      set('--dj-card-code-bg', 'rgba(42,33,22,.07)');
      set('--dj-card-ink', '#261d12');
      set('--dj-card-soft', '#433524');
      set('--dj-card-mute', '#77664e');
      set('--dj-card-line', 'rgba(154,119,58,.42)');
      set('--dj-card-cel', '#2b575b');
      set('--dj-card-gold', '#9a7436');
      set('--dj-card-red', '#9b2f2a');
      set('--dj-card-gz-bg', 'linear-gradient(155deg,#eddcb8 0%,#e2cc9f 62%,#d9be8b 100%)');
      set('--dj-card-gz-ink', '#261c12');
      set('--dj-card-gz-ring', 'rgba(240,226,196,.72)');
      set('--dj-card-gz-box', 'rgba(250,242,222,.56)');
      set('--dj-card-bt-bg', '#ece0c2');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(238,225,196,.55) 0%,rgba(238,225,196,.86) 55%,rgba(238,225,196,.95) 100%)');
      set('--dj-card-bt-filter', 'sepia(.16)');
      set('--dj-cb-veil', 'linear-gradient(96deg,rgba(240,227,198,.95) 0%,rgba(240,227,198,.82) 48%,rgba(240,227,198,.26) 100%)');
      set('--dj-cb-img-filter', 'sepia(.24) contrast(1.03)');
      set('--dj-dlg-bg', 'rgba(138,101,42,.10)');
      set('--dj-dlg-shadow', '0 3px 12px rgba(42,30,14,.09), inset 0 1px 0 rgba(255,248,232,.55)');
      set('--dj-dlg-inline-bg', 'rgba(138,101,42,.09)');
    } else if (ui.storyTone === 'night') {
      set('--dj-story-bg', 'linear-gradient(180deg,#171e24 0%,#13181d 100%)');
      set('--dj-story-ink', '#e4ddd0');
      set('--dj-story-quote', '#a7d7d9');
      set('--dj-story-shadow', '0 12px 32px rgba(0,0,0,.46), 0 2px 10px rgba(0,0,0,.28)');
      set('--dj-card-bg', 'linear-gradient(155deg,#182026 0%,#13191e 100%)');
      set('--dj-sc-veil', 'linear-gradient(95deg,rgba(21,28,34,.95) 0%,rgba(21,28,34,.84) 56%,rgba(21,28,34,.42) 100%)');
      set('--dj-card-surface', 'rgba(25,34,41,.84)');
      set('--dj-card-gain-bg', 'rgba(46,24,24,.76)');
      set('--dj-card-code-bg', 'rgba(0,0,0,.32)');
      set('--dj-card-ink', '#ece4d6');
      set('--dj-card-soft', '#cdc6b9');
      set('--dj-card-mute', '#8a9499');
      set('--dj-card-line', 'rgba(210,174,105,.28)');
      set('--dj-card-cel', '#7bc0c2');
      set('--dj-card-gold', '#d2ae69');
      set('--dj-card-red', '#e07870');
      set('--dj-card-gz-bg', 'linear-gradient(155deg,#1d1c18 0%,#171612 62%,#13120f 100%)');
      set('--dj-card-gz-ink', '#e5dcc9');
      set('--dj-card-gz-ring', 'rgba(38,35,28,.75)');
      set('--dj-card-gz-box', 'rgba(34,32,26,.76)');
      set('--dj-card-bt-bg', '#151c22');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(20,27,33,.56) 0%,rgba(17,22,27,.88) 100%)');
      set('--dj-card-bt-filter', 'brightness(.36) contrast(1.1)');
      set('--dj-cb-veil', 'linear-gradient(96deg,rgba(20,28,34,.95) 0%,rgba(20,28,34,.84) 48%,rgba(18,24,30,.36) 100%)');
      set('--dj-cb-img-filter', 'invert(.92) hue-rotate(180deg) brightness(.84) contrast(1.12)');
      set('--dj-dlg-bg', 'rgba(114,180,182,.11)');
      set('--dj-dlg-shadow', '0 4px 14px rgba(0,0,0,.34), inset 0 1px 0 rgba(123,192,194,.14)');
      set('--dj-dlg-inline-bg', 'rgba(114,180,182,.12)');
    } else {
      set('--dj-story-bg', 'linear-gradient(180deg,#faf6ec 0%,#f5efe1 100%)');
      set('--dj-story-ink', '#1f282e');
      set('--dj-story-quote', '#22484c');
      set('--dj-story-shadow', '0 10px 28px rgba(20,30,36,.14), 0 2px 8px rgba(20,30,36,.07)');
      set('--dj-card-bg', 'linear-gradient(155deg,#f7f2e6 0%,#ede4d2 100%)');
      set('--dj-sc-veil', 'linear-gradient(95deg,rgba(250,246,236,.92) 0%,rgba(250,246,236,.78) 52%,rgba(250,246,236,.24) 100%)');
      set('--dj-card-surface', 'rgba(255,253,248,.8)');
      set('--dj-card-gain-bg', 'rgba(255,250,245,.88)');
      set('--dj-card-code-bg', 'rgba(29,38,45,.06)');
      set('--dj-card-ink', '#1d262d');
      set('--dj-card-soft', '#333f47');
      set('--dj-card-mute', '#757e82');
      set('--dj-card-line', 'rgba(176,138,71,.38)');
      set('--dj-card-cel', '#2f5e62');
      set('--dj-card-gold', '#b08a47');
      set('--dj-card-red', '#a5342e');
      set('--dj-card-gz-bg', 'linear-gradient(155deg,#f4ebd4 0%,#e9dab6 62%,#e2cfa4 100%)');
      set('--dj-card-gz-ink', '#271f16');
      set('--dj-card-gz-ring', 'rgba(244,235,212,.75)');
      set('--dj-card-gz-box', 'rgba(255,250,238,.52)');
      set('--dj-card-bt-bg', '#f5f0e4');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(246,241,229,.52) 0%,rgba(246,241,229,.84) 55%,rgba(246,241,229,.94) 100%)');
      set('--dj-card-bt-filter', 'none');
      set('--dj-cb-veil', 'linear-gradient(96deg,rgba(248,243,231,.94) 0%,rgba(248,243,231,.80) 48%,rgba(248,243,231,.24) 100%)');
      set('--dj-cb-img-filter', 'none');
      set('--dj-dlg-bg', 'rgba(47,94,98,.085)');
      set('--dj-dlg-shadow', '0 3px 12px rgba(24,42,46,.08), inset 0 1px 0 rgba(255,253,248,.65)');
      set('--dj-dlg-inline-bg', 'rgba(47,94,98,.075)');
    }

    const hudTheme = ui.storyTone === 'night' ? 'dark' : 'light';
    root.setAttribute('data-theme', hudTheme);
    root.setAttribute('data-tone', ui.storyTone);
    if (dockRoot) {
      dockRoot.setAttribute('data-theme', hudTheme);
      dockRoot.setAttribute('data-tone', ui.storyTone);
    }
    const tBtn = $id('djhTheme');
    if (tBtn) tBtn.textContent = hudTheme === 'dark' ? '日宣' : '夜墨';
    const dToneBtn = $id('djhDockToneBtn');
    if (dToneBtn) dToneBtn.textContent = hudTheme === 'dark' ? '日宣' : '夜墨';

    try {
      localStorage.setItem('djqln_story_font', ui.storyFont);
      localStorage.setItem('djqln_story_fs', ui.storyFs);
      localStorage.setItem('djqln_story_lh', ui.storyLh);
      localStorage.setItem('djqln_story_tone', ui.storyTone);
      localStorage.setItem('djqln_theme', hudTheme);
    } catch (e) {}
  }
  applyStoryPrefs();

  function renderReaderSheet() {
    const sheet = $id('djhReaderSheet');
    if (!sheet) return;
    const curFsNum = Math.max(13, Math.min(22, Math.round((parseFloat(ui.storyFs) || 16) * 2) / 2));
    const pvBg = ui.storyTone === 'night' ? '#171e24' : (ui.storyTone === 'warm' ? '#f3e7cc' : '#faf6ec');
    const pvInk = ui.storyTone === 'night' ? '#e4ddd0' : (ui.storyTone === 'warm' ? '#2a2116' : '#1f282e');
    const pvFont = STORY_FONTS[ui.storyFont] || STORY_FONTS.serif;
    sheet.innerHTML = `
      <div class="djh-rd-head">
        <h3>正文阅读调校</h3>
        <button type="button" class="djh-btn" id="djhReaderClose">完成</button>
      </div>
      <div class="djh-rd-preview" style="background:${pvBg};color:${pvInk};font-family:${pvFont};font-size:${curFsNum}px;line-height:${ui.storyLh};">
        暮雨顺着乌瓦檐角连成细线，滴在青石阶上溅起淡淡水烟。刀剑收鞘，案头一盏热茶正冒着微白清气。
      </div>
      <div class="djh-rd-sec">
        <div class="djh-rd-lbl"><span>正文字体（云端字体自动加载，离线回退本机）</span></div>
        <div class="djh-rd-fonts">
          ${FONT_META.map(([k, lbl, sub]) => `<button type="button" class="djh-rd-fbtn ${ui.storyFont === k ? 'on' : ''}" data-rd-font="${k}" style="font-family:${STORY_FONTS[k]};"><b>${lbl}</b><span>${sub}</span></button>`).join('')}
        </div>
      </div>
      <div class="djh-rd-sec">
        <div class="djh-rd-lbl"><span>字号大小</span><strong style="color:var(--f-cel);">${curFsNum} px</strong></div>
        <div class="djh-rd-row">
          <button type="button" class="djh-rd-pill" data-rd-fs-delta="-1" style="flex:0 0 48px;">A-</button>
          ${[['14.5px', '小'], ['16px', '中'], ['17.5px', '大'], ['19.5px', '特大']].map(([v, l]) => `<button type="button" class="djh-rd-pill ${ui.storyFs === v ? 'on' : ''}" data-rd-fs="${v}">${l}</button>`).join('')}
          <button type="button" class="djh-rd-pill" data-rd-fs-delta="1" style="flex:0 0 48px;">A+</button>
        </div>
      </div>
      <div class="djh-rd-sec">
        <div class="djh-rd-lbl"><span>行距疏密</span></div>
        <div class="djh-rd-row">
          ${[['1.75', '紧凑'], ['1.95', '舒展'], ['2.2', '宽松']].map(([v, l]) => `<button type="button" class="djh-rd-pill ${ui.storyLh === v ? 'on' : ''}" data-rd-lh="${v}">${l}</button>`).join('')}
        </div>
      </div>
      <div class="djh-rd-sec" style="margin-bottom:0;">
        <div class="djh-rd-lbl"><span>全卷纸色与明暗</span></div>
        <div class="djh-rd-row">
          ${[['paper', '宣纸'], ['warm', '暖笺'], ['night', '夜墨']].map(([v, l]) => `<button type="button" class="djh-rd-pill ${ui.storyTone === v ? 'on' : ''}" data-rd-tone="${v}">${l}</button>`).join('')}
        </div>
      </div>
      ${(() => {
        const cfg = getPortraitRuntimeCfg();
        const stats = countPortraitStats(cfg);
        const repoVal = (cfg.owner && cfg.repo) ? `${cfg.owner}/${cfg.repo}` : '';
        return `<div class="djh-cg-cfg-box">
          <div class="djh-rd-lbl"><span>丹青人物立绘库（GitHub · 832×1216）</span><strong style="color:var(--f-cel);">已入画 ${stats.charCount} 位 · ${stats.imgCount} 幅</strong></div>
          <div class="djh-rd-row">
            <button type="button" class="djh-rd-pill ${ui.fanEnabled ? 'on' : ''}" data-rd-fan="1">在场团扇：开启</button>
            <button type="button" class="djh-rd-pill ${!ui.fanEnabled ? 'on' : ''}" data-rd-fan="0">在场团扇：隐藏</button>
          </div>
          <input type="text" class="djh-cg-cfg-inp" id="djhCgRepoInp" value="${esc(repoVal)}" placeholder="GitHub 仓库（例：Qiio7/Blades-of-Fleeting-Time）">
          <div class="djh-cg-cfg-grid">
            <input type="text" class="djh-cg-cfg-inp" id="djhCgBranchInp" value="${esc(cfg.branch)}" placeholder="分支（默认 main）">
            <input type="text" class="djh-cg-cfg-inp" id="djhCgPathInp" value="${esc(cfg.basePath)}" placeholder="目录（默认 portraits）">
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="djh-cg-cfg-msg">${esc(ui.cgStatusMsg || '多图自动随机展示，点击画卷可切换下一幅（四重 CDN 容灾）')}</span>
            <div style="display:flex;gap:6px;">
              <button type="button" class="djh-btn" id="djhCgShuffleBtn" style="padding:5px 10px;font-size:12px;">↻ 随机换画</button>
              <button type="button" class="djh-btn on" id="djhCgSaveBtn" style="padding:5px 11px;font-size:12px;">保存并同步</button>
            </div>
          </div>
        </div>`;
      })()}
    `;
    const cls = $id('djhReaderClose');
    if (cls) cls.addEventListener('click', () => $id('djhReaderBack').classList.remove('open'));
    sheet.querySelectorAll('[data-rd-font]').forEach(b => b.addEventListener('click', () => { ui.storyFont = b.dataset.rdFont; applyStoryPrefs(); renderReaderSheet(); }));
    sheet.querySelectorAll('[data-rd-fs]').forEach(b => b.addEventListener('click', () => { ui.storyFs = b.dataset.rdFs; applyStoryPrefs(); renderReaderSheet(); }));
    sheet.querySelectorAll('[data-rd-fs-delta]').forEach(b => b.addEventListener('click', () => {
      const next = Math.max(13, Math.min(22, (parseFloat(ui.storyFs) || 16) + Number(b.dataset.rdFsDelta)));
      ui.storyFs = `${next}px`;
      applyStoryPrefs();
      renderReaderSheet();
    }));
    sheet.querySelectorAll('[data-rd-lh]').forEach(b => b.addEventListener('click', () => { ui.storyLh = b.dataset.rdLh; applyStoryPrefs(); renderReaderSheet(); }));
    sheet.querySelectorAll('[data-rd-tone]').forEach(b => b.addEventListener('click', () => { ui.storyTone = b.dataset.rdTone; applyStoryPrefs(); renderReaderSheet(); }));
    sheet.querySelectorAll('[data-rd-fan]').forEach(b => b.addEventListener('click', () => {
      ui.fanEnabled = b.dataset.rdFan === '1';
      try { localStorage.setItem('djqln_fan_enabled', ui.fanEnabled ? '1' : '0'); } catch (_) {}
      syncFanDock(ui.stat || {});
      renderReaderSheet();
    }));
    const cgShuffle = $id('djhCgShuffleBtn');
    if (cgShuffle) {
      cgShuffle.addEventListener('click', () => {
        randomizeAllPortraits();
        ui.cgStatusMsg = '已为全员随机切换新一轮丹青立绘。';
        renderReaderSheet();
      });
    }
    const cgSave = $id('djhCgSaveBtn');
    if (cgSave) {
      cgSave.addEventListener('click', async () => {
        const repoRaw = ($id('djhCgRepoInp') ? $id('djhCgRepoInp').value : '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
        const parts = repoRaw.split('/').filter(Boolean);
        const owner = parts[0] || '';
        const repo = parts[1] || '';
        const branch = ($id('djhCgBranchInp') ? $id('djhCgBranchInp').value : '').trim() || 'main';
        const basePath = ($id('djhCgPathInp') ? $id('djhCgPathInp').value : '').trim().replace(/^\/+|\/+$/g, '');
        try {
          localStorage.setItem(CG_CFG_KEY, JSON.stringify({ owner, repo, branch, basePath }));
        } catch (_) {}
        cgState.manifest = null;
        cgState.manifestLoadedKey = '';
        ui.cgStatusMsg = owner && repo ? '正在同步 GitHub 立绘清单…' : '已清空自定义仓库配置。';
        renderReaderSheet();
        if (owner && repo) {
          await loadRemotePortraitManifest(true);
        } else {
          render();
        }
      });
    }
  }

  function openReaderModal() {
    if (destroyed) return;
    syncOverlaysViewport();
    renderReaderSheet();
    const rb = $id('djhReaderBack');
    if (rb) rb.classList.add('open');
  }

  $id('djhReaderBack').addEventListener('click', (e) => {
    if (e.target.id === 'djhReaderBack') $id('djhReaderBack').classList.remove('open');
  });
  const openRdSpine = $id('djhOpenReader');
  if (openRdSpine) openRdSpine.addEventListener('click', openReaderModal);
  const openRdDrawer = $id('djhDrReader');
  if (openRdDrawer) openRdDrawer.addEventListener('click', openReaderModal);

  // 正文右上角「⚙ 阅读设置」防酒馆 .custom- 前缀改名与 DOMPurify 净化委托（兼容移动端文本节点点击）
  if (hostWin.__DJQLN_GEAR_HANDLER__) {
    try { hostDoc.removeEventListener('click', hostWin.__DJQLN_GEAR_HANDLER__, true); } catch (e) {}
    try { hostDoc.removeEventListener('click', hostWin.__DJQLN_GEAR_HANDLER__, false); } catch (e) {}
  }
  hostWin.__DJQLN_GEAR_HANDLER__ = (ev) => {
    if (destroyed) return;
    const rawT = ev.target;
    const elT = (rawT && rawT.nodeType === 1) ? rawT : (rawT && rawT.parentElement);
    const trigger = elT && elT.closest ? elT.closest('.dj-gear-trigger, .custom-dj-gear-trigger, [data-dj-reader-trigger]') : null;
    if (trigger) {
      ev.preventDefault();
      ev.stopPropagation();
      openReaderModal();
      return;
    }
    const cgTrigger = elT && elT.closest ? elT.closest('[data-dj-cg-open]') : null;
    if (cgTrigger) {
      ev.preventDefault();
      ev.stopPropagation();
      const nm = cgTrigger.getAttribute('data-dj-cg-open');
      if (nm) openCgModal(nm);
    }
  };
  onTarget(hostDoc, 'click', hostWin.__DJQLN_GEAR_HANDLER__, true);

  // 正文对白智能增强：独立对白段自动升级为预览图同款青瓷竖栏阴影卡；混排段落里的中文对白自动套用柔和楷体对白底纹
  function isStandaloneDialogue(text) {
    const s = String(text || '').trim();
    if (s.length < 3) return false;
    const pairs = { '「': '」', '『': '』', '“': '”' };
    const closeCh = pairs[s[0]];
    if (!closeCh || s[s.length - 1] !== closeCh) return false;
    let depth = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === s[0]) depth++;
      else if (ch === closeCh) {
        depth--;
        if (depth === 0 && i < s.length - 1) return false;
      }
    }
    return depth === 0;
  }

  function wrapInlineChineseQuotes(el) {
    if (!el || el.dataset.djDlgDone === '1') return;
    el.dataset.djDlgDone = '1';
    const quoteRe = /(「[^」\n]{1,420}」|『[^』\n]{1,420}』|“[^”\n]{1,420}”)/g;
    const walker = hostDoc.createTreeWalker(el, 4, null);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      const tag = parent.tagName;
      if (tag === 'Q' || tag === 'SCRIPT' || tag === 'STYLE' || parent.classList.contains('dj-dlg-inline')) continue;
      if (/[「『“]/.test(node.nodeValue || '')) textNodes.push(node);
    }
    textNodes.forEach((tn) => {
      const raw = tn.nodeValue || '';
      quoteRe.lastIndex = 0;
      let match;
      let lastIdx = 0;
      let changed = false;
      const frag = hostDoc.createDocumentFragment();
      while ((match = quoteRe.exec(raw)) !== null) {
        const seg = match[0];
        const inner = seg.slice(1, -1);
        const isSpoken = /[，。！？…；：、]/.test(inner) || inner.length >= 8;
        if (!isSpoken) continue;
        changed = true;
        if (match.index > lastIdx) frag.appendChild(hostDoc.createTextNode(raw.slice(lastIdx, match.index)));
        const sp = hostDoc.createElement('span');
        sp.className = 'dj-dlg-inline';
        sp.textContent = seg;
        frag.appendChild(sp);
        lastIdx = match.index + seg.length;
      }
      if (changed) {
        if (lastIdx < raw.length) frag.appendChild(hostDoc.createTextNode(raw.slice(lastIdx)));
        if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
      }
    });
  }

  function enhanceStoryDialogues() {
    if (destroyed) return;
    try {
      const bodies = hostDoc.querySelectorAll('#chat .dj-story-body, #chat .custom-dj-story-body, .dj-story-body, .custom-dj-story-body');
      bodies.forEach((body) => {
        const ps = body.querySelectorAll('p');
        ps.forEach((p) => {
          if (p.closest('blockquote')) return;
          if (isStandaloneDialogue(p.textContent)) {
            if (!p.classList.contains('dj-dlg-block')) p.classList.add('dj-dlg-block');
          } else {
            wrapInlineChineseQuotes(p);
          }
        });
      });
    } catch (_) {}
    enhanceBondScrollPortraits();
  }

  if (hostWin.__DJQLN_DLG_OBSERVER__) {
    try { hostWin.__DJQLN_DLG_OBSERVER__.disconnect(); } catch (_) {}
  }
  try {
    let dlgTimer = null;
    const scheduleEnhance = () => {
      if (dlgTimer) return;
      dlgTimer = setTimeout(() => { dlgTimer = null; enhanceStoryDialogues(); }, 60);
    };
    const chatNode = hostDoc.getElementById('chat') || hostDoc.body;
    if (chatNode && typeof hostWin.MutationObserver === 'function') {
      const mo = new hostWin.MutationObserver(scheduleEnhance);
      mo.observe(chatNode, { childList: true, subtree: true });
      hostWin.__DJQLN_DLG_OBSERVER__ = mo;
      addDisposer(() => {
        if (dlgTimer) { clearTimeout(dlgTimer); dlgTimer = null; }
        try { mo.disconnect(); } catch (_) {}
      });
    }
    enhanceStoryDialogues();
  } catch (_) {}
  const CREATE_TIERS = {
    '馆传': { cost: 5, initProf: '灵' },
    '山传': { cost: 5, initProf: '灵' },
    '脉传': { cost: 12, initProf: '灵' },
    '朝传': { cost: 12, initProf: '灵' },
    '蕴意': { cost: 20, initProf: '意' },
    '心传': { cost: 36, initProf: '心' }
  };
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

      ${injs.length ? `<div class="djh-note-bar red"><strong>当前伤势：</strong>${injs.map(ij => `${esc(ij.名称 || ij)}（${esc(ij.严重度 || '伤')}）`).join('、')}</div>` : ''}
      ${p.出身 ? `<div class="djh-note-bar"><strong>身世来历：</strong>${esc(p.出身)}</div>` : ''}

      <div class="djh-sec-h">破境契机 · 下一目标：${esc(bt.下一目标 || '待定')}</div>
      ${goals.length ? goals.map(g => {
        const done = g.状态 === '已完成';
        const txt = g.内容 || g.项 || g;
        return `<div class="djh-row"><span>${done ? '✓' : '○'} ${g.类型 ? `【${esc(g.类型)}】` : ''}${esc(txt)}</span><span class="djh-chop ${done ? 'cel' : 'mute'}">${esc(g.状态 || '未完成')}</span></div>`;
      }).join('') : '<div style="font-size:12.5px;color:var(--f-mute);">暂无待办破境目标</div>'}

      <div class="djh-sec-h">已习武学（${arts.length} 门）与江湖营生</div>
      ${arts.length ? arts.map(a => `<div class="djh-row"><span><strong>${esc(a.name)}</strong> <span style="font-size:11.5px;color:var(--f-mute);margin-left:6px;">${esc(a.displayCat || a.cat)} · ${esc(a.lineage)}</span></span><span class="djh-chop">${esc(a.prof)}</span></div>`).join('') : '<div style="font-size:12.5px;color:var(--f-mute);padding:6px 0;">暂未习得武学。</div>'}
      <div class="djh-row"><span>江湖营生</span><span>${livs.length ? livs.map(([k, v]) => `${esc(k)}（${esc(v)}）`).join('、') : '尚未涉足'}</span></div>
      <div class="djh-row"><span>手持兵刃</span><span>${esc(wpn)}</span></div>
      ${sect ? `<div class="djh-note-bar" style="margin-top:12px;"><strong>自建宗门：</strong>${esc(sect.名称)}（${esc(sect.规模 || '草创')} · ${esc(sect.定位 || '江湖山门')} · ${esc(sect.驻地州 || '')}${sect.驻地名 ? '·' + esc(sect.驻地名) : ''}）｜弟子 ${sect.弟子数 || 0} 人｜堂口资金 ${formatSilver(sect.资金 || 0)}｜镇山武学：${esc(sect.镇山武学 || '待定')}</div>` : ''}
    `;
  }

  function renderBag(sd) {
    const p = sd.主角 || {};
    const bag = sd.行囊 && typeof sd.行囊 === 'object' ? Object.entries(sd.行囊).filter(([k]) => k !== '$meta') : [];
    const wpn = p.手持兵刃 ? (typeof p.手持兵刃 === 'string' ? { 名称: p.手持兵刃, 品阶: '寻常', 类别: '兵刃' } : p.手持兵刃) : null;
    const arm = p.护具衣物 ? (typeof p.护具衣物 === 'string' ? { 名称: p.护具衣物, 品阶: '寻常' } : p.护具衣物) : null;
    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">行囊与兵装</h2>
        <span class="djh-page-sub">盘缠：${formatSilver(p.银两)} ｜ 囊中物件：${bag.length} 种</span>
      </div>
      <div class="djh-stat-strip">
        <div class="djh-stat-cell"><div class="djh-stat-k">随身银两</div><div class="djh-stat-v">${formatSilver(p.银两)}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">手持兵刃</div><div class="djh-stat-v cel">${wpn ? esc(wpn.名称) : '赤手空拳'}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">护具衣物</div><div class="djh-stat-v">${arm ? esc(arm.名称) : '寻常衣衫'}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">当前悟机</div><div class="djh-stat-v red">${Number((p.悟机 && p.悟机.当前) || 0)} 份</div></div>
      </div>
      <div class="djh-sec-h">贴身装备详录</div>
      <div class="djh-row"><span><strong>兵刃：</strong>${wpn ? `${esc(wpn.名称)}（${esc(wpn.品阶 || '寻常')} · ${esc(wpn.类别 || '兵刃')}）` : '赤手空拳'}</span><span style="font-size:12px;color:var(--f-mute);">${wpn && wpn.耐久 != null ? '耐久 ' + wpn.耐久 + '/100' : ''}</span></div>
      <div class="djh-row"><span><strong>护具：</strong>${arm ? `${esc(arm.名称)}（${esc(arm.品阶 || '寻常')}）` : '寻常布衣'}</span><span style="font-size:12px;color:var(--f-mute);">${arm && arm.减伤 != null ? '减伤 ' + arm.减伤 : ''}</span></div>
      <div class="djh-sec-h">随身行囊（${bag.length} 种）</div>
      ${bag.length ? bag.map(([k, v]) => {
        const qty = v && typeof v === 'object' ? (v.数量 ?? 1) : v;
        const cat = v && typeof v === 'object' && v.类别 ? v.类别 : '杂物';
        const grade = v && typeof v === 'object' && v.品阶 ? v.品阶 : '寻常';
        const desc = v && typeof v === 'object' ? (v.效用 || v.描述 || '') : '';
        return `<div class="djh-row" style="align-items:flex-start;">
          <div><strong>${esc(k)}</strong> <span class="djh-chop mute" style="margin-left:6px;">${esc(cat)} · ${esc(grade)}</span>${desc ? `<div style="font-size:12px;color:var(--f-soft);margin-top:3px;">${esc(desc)}</div>` : ''}</div>
          <span style="font-weight:600;color:var(--f-cel);white-space:nowrap;">× ${esc(qty)}</span>
        </div>`;
      }).join('') : '<div style="font-size:13px;color:var(--f-mute);padding:16px 0;text-align:center;">行囊暂空。</div>'}
    `;
  }

  function renderStoryAndCal(sd) {
    const jh = sd.江湖 || {};
    const pl = jh.剧情线 || {};
    const recs = pl.结局记录 && typeof pl.结局记录 === 'object' ? Object.entries(pl.结局记录).filter(([k]) => k !== '$meta') : [];
    const ties = sd.牵挂与恩怨 || {};
    const curTies = Array.isArray(ties.当前牵挂) ? ties.当前牵挂.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
    const ws = hostWin.DJQLN_WORLD_SITUATION || window.DJQLN_WORLD_SITUATION;
    const digest = ws && typeof ws.getPublicDigest === 'function' ? ws.getPublicDigest(sd) : null;
    const activeScheds = Array.isArray(jh.日程) ? jh.日程.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];

    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">剧情卷宗与大景岁时</h2>
        <span class="djh-page-sub">天下大势：<strong style="color:var(--f-red);">${esc((digest && digest.trend) || jh.天下大势 || '承平暗涌')}</strong></span>
      </div>
      <div class="djh-stat-strip">
        <div class="djh-stat-cell"><div class="djh-stat-k">当前剧情线</div><div class="djh-stat-v ${pl.当前 ? 'red' : 'cel'}">${esc(pl.当前 || '空闲 · 自由游历')}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">已结卷宗</div><div class="djh-stat-v">${recs.length} 卷</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">北疆边情</div><div class="djh-stat-v cel">${esc((digest && digest.northLabel) || '边风平稳')}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">汴京朝野</div><div class="djh-stat-v">${esc((digest && digest.courtLabel) || '暗流平衡')}</div></div>
      </div>
      ${digest && digest.bulletin ? `<div class="djh-note-bar"><strong>近期边报：</strong>${esc(digest.bulletin)}</div>` : ''}
      ${curTies.length ? `<div class="djh-sec-h">当前牵挂（${curTies.length}）</div>${curTies.map(t => `<div class="djh-row"><span>• ${esc(t)}</span></div>`).join('')}` : ''}
      ${recs.length ? `<div class="djh-sec-h">已结剧情线记录</div>${recs.map(([k, v]) => `<div class="djh-row"><strong>${esc(k)}</strong><span class="djh-chop cel">${esc(v)}</span></div>`).join('')}` : ''}
      ${activeScheds.length ? `<div class="djh-sec-h">当前在册日程提醒</div>${activeScheds.map(s => `<div class="djh-row"><span><strong>${esc(s.名称 || '')}</strong>（${esc(s.州 || '')}·${esc(s.地点 || '')}）</span><span class="djh-chop ${s.状态 === '进行中' ? '' : 'cel'}">${esc(s.状态 || '未至')}${s.距今天数 != null ? ' · ' + s.距今天数 + '日' : ''}</span></div>`).join('')}` : ''}
      <div style="margin-top:18px;">${renderCal(sd)}</div>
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

  function renderSectWorkshop(sd) {
    const p = sd.主角 || {};
    const curProv = (sd.所在 && sd.所在.州) || '襄州';
    const curLoc = (sd.所在 && sd.所在.具体地点) || `${curProv}城外清幽山院`;
    const silver = Number(p.银两 || 0);
    const arts = flattenArts(p.武学);
    const sect = p.自建宗门 && typeof p.自建宗门 === 'object' ? p.自建宗门 : null;

    if (!sect) {
      const selProv = ui.sectProv || curProv;
      const selArt = ui.sectArt || (arts[0] ? arts[0].name : '');
      const needWen = ui.sectPayMode === 'real' ? 50000 : 0;
      const canFound = ui.sectName.trim().length >= 2 && silver >= needWen;
      return `
        <div class="djh-sect-hero">
          ${SECT_IMG && SECT_IMG.startsWith('data:image/') ? `<img src="${SECT_IMG}" alt="开山立派">` : ''}
          <div class="djh-sect-veil"></div>
          <div class="djh-sect-copy">
            <h3>开宗立派 · 悬匾立山门</h3>
            <p>拟定宗门名号、驻地州府、门规与镇山武学，落印后直接写入本局岁录变量并可一键派发开山大典剧情。</p>
          </div>
        </div>

        ${ui.sectReceipt ? `<div class="djh-note-bar">${esc(ui.sectReceipt)}</div>` : ''}

        <div class="djh-stat-strip">
          <div class="djh-stat-cell"><div class="djh-stat-k">个人盘缠</div><div class="djh-stat-v">${formatSilver(silver)}</div></div>
          <div class="djh-stat-cell"><div class="djh-stat-k">当前修为</div><div class="djh-stat-v cel">${esc(getRealmName(p.境界))}</div></div>
          <div class="djh-stat-cell"><div class="djh-stat-k">当前归属</div><div class="djh-stat-v">${esc(p.势力 || '江湖散人')}</div></div>
          <div class="djh-stat-cell"><div class="djh-stat-k">落印方式</div><div class="djh-stat-v red">${ui.sectPayMode === 'real' ? '实扣 50 两置产' : '自由落印立匾'}</div></div>
        </div>

        <div class="djh-form-grid">
          <div class="djh-form-fld">
            <label>宗门名号（2～10字）</label>
            <input class="djh-input" id="djhSectName" value="${esc(ui.sectName)}" maxlength="10" placeholder="如：听雪剑庐、青松武馆、沧溟镖行">
          </div>
          <div class="djh-form-fld">
            <label>堂口定位</label>
            <select class="djh-select" id="djhSectType">
              ${['江湖山门', '市井武馆', '走镖行会', '商号船帮', '杏林医庐', '暗堂情报阁'].map(t => `<option value="${t}" ${ui.sectType === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="djh-form-fld">
            <label>驻地州府</label>
            <select class="djh-select" id="djhSectProv">
              ${Object.keys(MAP_NODES).map(pr => `<option value="${pr}" ${selProv === pr ? 'selected' : ''}>${pr}</option>`).join('')}
            </select>
          </div>
          <div class="djh-form-fld">
            <label>山门 / 堂口具体地名</label>
            <input class="djh-input" id="djhSectLoc" value="${esc(ui.sectLoc)}" maxlength="20" placeholder="留空默认：${esc(curLoc)}">
          </div>
          <div class="djh-form-fld">
            <label>镇山武学</label>
            <input class="djh-input" id="djhSectArt" value="${esc(selArt)}" maxlength="20" placeholder="如：自创绝艺或拿手招式">
          </div>
          <div class="djh-form-fld">
            <label>开山扣费口径</label>
            <select class="djh-select" id="djhSectPayMode">
              <option value="real" ${ui.sectPayMode === 'real' ? 'selected' : ''}>江湖写实（实扣 50 两银置产立匾）</option>
              <option value="free" ${ui.sectPayMode === 'free' ? 'selected' : ''}>剧情直立（不扣银两，直接落印入卷）</option>
            </select>
          </div>
          <div class="djh-form-fld full">
            <label>立宗门规与宗旨</label>
            <input class="djh-input" id="djhSectRule" value="${esc(ui.sectRule)}" maxlength="60" placeholder="如：重信守诺，护弱不欺，凡入本门者须守江湖道义">
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px;">
          <span style="font-size:12px;color:var(--f-soft);">${ui.sectPayMode === 'real' && silver < 50000 ? '当前盘缠不足 50 两，可攒银后再建，或切至「剧情直立」直接落印。' : '落印后将立即写入 /主角/自建宗门，并同步更改势力与宗主职阶。'}</span>
          <button type="button" class="djh-btn ${canFound ? 'red' : ''}" id="djhDoFoundSect" ${canFound ? '' : 'disabled'}>落印 · 开山立派</button>
        </div>
      `;
    }

    const ownedFac = Array.isArray(sect.设施) ? sect.设施 : ['议事正堂'];
    const up = SECT_SCALE_UP[sect.规模 || '草创'];
    const sectFunds = Number(sect.资金 || 0);
    return `
      <div class="djh-sect-hero">
        ${SECT_IMG && SECT_IMG.startsWith('data:image/') ? `<img src="${SECT_IMG}" alt="宗门山门">` : ''}
        <div class="djh-sect-veil"></div>
        <div class="djh-sect-copy">
          <h3>${esc(sect.名称)} <span class="djh-chop" style="vertical-align:middle;margin-left:6px;">${esc(sect.规模 || '草创')}</span></h3>
          <p>${esc(sect.定位 || '江湖山门')} ｜ 驻地：${esc(sect.驻地州 || curProv)}·${esc(sect.驻地名 || '山门正院')} ｜ 镇山武学：${esc(sect.镇山武学 || '待立')}</p>
        </div>
      </div>

      ${ui.sectReceipt ? `<div class="djh-note-bar"><div>${esc(ui.sectReceipt)}</div><button type="button" class="djh-btn on" id="djhSendSectCmd" style="margin-top:8px;">派发至剧情演出</button></div>` : ''}

      <div class="djh-stat-strip">
        <div class="djh-stat-cell"><div class="djh-stat-k">宗门规模</div><div class="djh-stat-v red">${esc(sect.规模 || '草创')}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">在册弟子</div><div class="djh-stat-v cel">${Number(sect.弟子数 || 0)} 人</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">堂口资金</div><div class="djh-stat-v">${formatSilver(sectFunds)}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">宗门声望</div><div class="djh-stat-v">${Number(sect.声望 || 0)}</div></div>
      </div>

      ${sect.门规 ? `<div class="djh-note-bar"><strong>门规宗旨：</strong>${esc(sect.门规)}</div>` : ''}

      <div class="djh-sec-h">堂口政务与资金调度</div>
      <div class="djh-filter-row">
        <button type="button" class="djh-btn on" data-sect-fund="10000" ${silver < 10000 ? 'disabled' : ''}>个人注资 10 两</button>
        <button type="button" class="djh-btn on" data-sect-fund="50000" ${silver < 50000 ? 'disabled' : ''}>个人注资 50 两</button>
        <button type="button" class="djh-btn" id="djhSectRecruit">广发招徒令谕</button>
        <button type="button" class="djh-btn" id="djhSectCouncil">召开堂口议事</button>
        ${up ? `<button type="button" class="djh-btn ${sectFunds >= up.cost ? 'red' : ''}" id="djhSectUpgrade" ${sectFunds >= up.cost ? '' : 'disabled'}>晋升「${up.next}」（耗 ${formatSilver(up.cost)}）</button>` : '<span class="djh-chop cel">已跻身天下名宗</span>'}
      </div>

      <div class="djh-sec-h">已建堂口设施（${ownedFac.length} 处）</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
        ${ownedFac.map(f => `<span class="djh-chop cel">${esc(f)}</span>`).join('')}
      </div>

      <div class="djh-sec-h">修缮与扩建</div>
      ${SECT_FACILITIES.filter(f => !ownedFac.includes(f.name)).map(f => `
        <div class="djh-row">
          <div><strong>${esc(f.name)}</strong><div style="font-size:12px;color:var(--f-soft);margin-top:2px;">${esc(f.desc)}</div></div>
          <button type="button" class="djh-btn ${sectFunds >= f.cost ? 'on' : ''}" ${sectFunds >= f.cost ? '' : 'disabled'} data-sect-build="${esc(f.name)}" data-sect-cost="${f.cost}">耗 ${formatSilver(f.cost)} 修建</button>
        </div>
      `).join('') || '<div style="font-size:12.5px;color:var(--f-cel);padding:6px 0;">核心堂口设施已全部修缮齐备。</div>'}
    `;
  }

  function renderTrain(sd) {
    const p = sd.主角 || {};
    const wuji = p.悟机 || { 当前: 0, 保底计数: 0 };
    const wujiCount = Math.max(0, Number(wuji.当前) || 0);
    const pity = Math.max(0, Number(wuji.保底计数) || 0);
    const arts = flattenArts(p.武学);
    const pending = Array.isArray(p.待报突破) ? p.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];

    return `
      <div class="djh-train-hero">
        ${BLADE_COMBAT_IMG && BLADE_COMBAT_IMG.startsWith('data:image/') ? `<img src="${BLADE_COMBAT_IMG}" alt="刀剑研武">` : ''}
        <div class="djh-train-veil"></div>
        <div class="djh-sect-copy">
          <h3>${BLADE_SVG}<span>研武 · 惜流年</span></h3>
          <p>刀光剑影见真章——实战切磋、名师指点与观澜有得皆可攒悟机，落印破招或自创本门独艺。</p>
        </div>
      </div>

      <div class="djh-stat-strip">
        <div class="djh-stat-cell"><div class="djh-stat-k">当前悟机</div><div class="djh-stat-v red">${wujiCount} 份</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">契机积累</div><div class="djh-stat-v cel">${pity} / 5</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">破招耗费</div><div class="djh-stat-v">3 · 8 · 15 · 30</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">已习武学</div><div class="djh-stat-v">${arts.length} 门</div></div>
      </div>

      <div class="djh-note-bar">
        <strong>研武之道：</strong>境界定真气厚薄，领悟见招式精微，低境奇才亦可借悟性以精克拙。凡实战交锋、名师点拨或观澜有得攒下悟机，即可落印破招：<strong>拙→灵（3悟机）· 灵→意（8悟机）· 意→心（15悟机）· 心→道（30悟机）</strong>。
      </div>

      ${pending.length ? `<div class="djh-note-bar red"><strong>待报破招演出：</strong>${pending.map(esc).join('；')}</div>` : ''}
      ${ui.trainReceipt ? `<div class="djh-note-bar"><div>${esc(ui.trainReceipt)}</div><button type="button" class="djh-btn on" id="djhSendTrain" style="margin-top:8px;">带破招令入剧情演出</button></div>` : ''}

      <div class="djh-sec-h">已习武学研习录（${arts.length} 门）</div>
      ${arts.length ? arts.map(a => {
        const req = PROF_NEXT_REQ[a.prof];
        const canBreak = Boolean(req && wujiCount >= req.cost);
        const curIdx = Math.max(0, PROF_ORDER.indexOf(a.prof));
        let btnTxt = '已臻至道';
        if (req) {
          btnTxt = wujiCount < req.cost ? `需 ${req.cost} 悟机` : `耗 ${req.cost} 悟机破「${req.next}」`;
        }
        return `<div class="djh-row" style="flex-direction:column;align-items:stretch;gap:8px;padding:13px 0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <strong style="font-size:14.5px;letter-spacing:.06em;">${esc(a.name)}</strong>
              <span style="font-size:11.5px;color:var(--f-mute);margin-left:8px;">${esc(a.cat)} · ${esc(a.lineage)}</span>
              <span class="djh-chop" style="margin-left:8px;">${esc(a.prof)}</span>
            </div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <button type="button" class="djh-btn ${canBreak ? 'red' : ''}" ${canBreak ? '' : 'disabled'} data-bk-cat="${esc(a.cat)}" data-bk-name="${esc(a.name)}">${esc(btnTxt)}</button>
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div style="display:flex;gap:6px;align-items:center;">
              ${PROF_ORDER.map((lv, idx) => `<span style="font-size:11px;padding:1px 7px;border:1px solid ${idx <= curIdx ? 'var(--f-cel)' : 'var(--f-line)'};color:${idx === curIdx ? '#fff' : (idx < curIdx ? 'var(--f-cel)' : 'var(--f-mute)')};background:${idx === curIdx ? 'var(--f-cel)' : 'transparent'};">${lv}</span>`).join('')}
            </div>
            <span style="font-size:11.5px;color:var(--f-mute);">${req ? '下一境「' + req.next + '」· ' + esc(req.label) : '已登技近乎道之境'}</span>
          </div>
        </div>`;
      }).join('') : '<div style="font-size:13px;color:var(--f-mute);padding:12px 0;">尚未习得武学。</div>'}

      <div class="djh-sec-h">自创武学 · 开宗立招 <button type="button" class="djh-btn ${ui.createOpen ? 'on' : ''}" id="djhToggleCreate" style="margin-left:auto;">${ui.createOpen ? '收起创招台' : '展卷自创武学'}</button></div>
      ${ui.createOpen ? (() => {
        const tier = CREATE_TIERS[ui.cLineage] || CREATE_TIERS['脉传'];
        const canCraft = wujiCount >= tier.cost && ui.cName.trim().length >= 2;
        const styles = ui.cCat === '身法' ? ['贴身', '脱身', '长途'] : (ui.cCat === '秘艺' ? ['点穴', '暗器', '毒蛊', '音律', '易容'] : ['剑', '刀', '拳脚', '枪棍', '奇门']);
        return `<div class="djh-note-bar" style="background:var(--f-paper2);">
          <div style="font-size:12px;color:var(--f-soft);margin-bottom:10px;">
            自创阶位开放至本界最高「心传」（无道传）：<strong>馆/山 5 悟机→灵｜脉/朝 12 悟机→灵｜蕴意 20 悟机→意｜心传 36 悟机→心</strong>。创成即由本人天然习得对应领悟度。
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:10px;">
            <input class="djh-input" id="djhCreateName" value="${esc(ui.cName)}" maxlength="14" placeholder="招式雅名（2～14字，如：听雨断流剑）">
            <select class="djh-select" id="djhCreateLineage">
              ${Object.entries(CREATE_TIERS).map(([lin, t]) => `<option value="${lin}" ${ui.cLineage === lin ? 'selected' : ''}>${lin}（耗 ${t.cost} 悟机 · 创成即「${t.initProf}」）</option>`).join('')}
            </select>
            <select class="djh-select" id="djhCreateCat">
              ${['招式', '身法', '秘艺'].map(c => `<option value="${c}" ${ui.cCat === c ? 'selected' : ''}>类别：${c}</option>`).join('')}
            </select>
            <select class="djh-select" id="djhCreateStyle">
              ${styles.map(s => `<option value="${s}" ${ui.cStyle === s ? 'selected' : ''}>路数：${s}</option>`).join('')}
            </select>
          </div>
          <input class="djh-input" id="djhCreateEssence" value="${esc(ui.cEssence)}" maxlength="50" placeholder="招意简述（选填，如：以静制动、斜掠听风破中门）" style="width:100%;margin-bottom:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <span style="font-size:12px;color:var(--f-cel);">将耗 <strong>${tier.cost}</strong> 份悟机（当前余 ${wujiCount} 份）· 初成领悟度：<strong>${tier.initProf}</strong></span>
            <button type="button" class="djh-btn ${canCraft ? 'red' : ''}" id="djhDoCreate" ${canCraft ? '' : 'disabled'}>落印创招</button>
          </div>
        </div>`;
      })() : '<div style="font-size:12px;color:var(--f-mute);padding:4px 0;">可消耗 5 / 12 / 20 / 36 份悟机自创馆传至心传独门武学，创成后本人即自带对应领悟度。</div>'}
    `;
  }

  function renderCal(sd) {
    const t = sd.时序 || {};
    const curM = Number(t.月) || 3;
    const curD = Number(t.日) || 1;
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

    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">岁时 · 大景江湖历</h2>
        <span class="djh-page-sub">当前：元狩${t.年 || 2}年${MONTH_CN[curM] || curM + '月'}${curD}日 · ${esc(t.节气 || '')} ｜ 所在：${esc(curProv)}</span>
      </div>

      <div class="djh-note-bar">
        <strong>近期将至：</strong>
        ${upcoming.map(u => `${esc(u.name)}（${u.delta === 0 ? '就在今日' : '约 ' + u.delta + ' 日后'} · ${esc(u.prov)}）`).join(' ｜ ')}
      </div>

      <div class="djh-filter-row">
        <button type="button" class="djh-btn ${ui.calFilter === 'all' ? 'on' : ''}" data-cf="all">全年总览（${ALMANAC.length}）</button>
        <button type="button" class="djh-btn ${ui.calFilter === 'sched' ? 'on' : ''}" data-cf="sched">江湖盛会与招生</button>
        <button type="button" class="djh-btn ${ui.calFilter === 'fest' ? 'on' : ''}" data-cf="fest">传统节庆</button>
        <button type="button" class="djh-btn ${ui.calFilter === 'local' ? 'on' : ''}" data-cf="local">与${esc(curProv)}相关</button>
      </div>

      ${Object.keys(byMonth).map(Number).sort((a, b) => a - b).map(m => `
        <div class="djh-month-block">
          <div class="djh-month-head ${m === curM ? 'now' : ''}">
            <b>${MONTH_CN[m]}${m === curM ? ' · 当令' : ''}</b>
            <span style="font-size:11.5px;color:var(--f-mute);">${byMonth[m].length} 项</span>
          </div>
          ${byMonth[m].map(ev => `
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
          `).join('')}
        </div>
      `).join('')}
    `;
  }

  function renderNpcListHtml(sd) {
    const npcs = sd.人物 && typeof sd.人物 === 'object' ? Object.entries(sd.人物).filter(([k]) => k !== '$meta') : [];
    const q = String(ui.npcQuery || '').trim();
    const list = npcs.filter(([name, n]) => {
      if (!n || typeof n !== 'object') return false;
      if (ui.npcFilter === 'here' && !n.在场) return false;
      if (ui.npcFilter === 'dead' && n.生死 !== '已死') return false;
      if (ui.npcFilter === 'alive' && n.生死 === '已死') return false;
      if (q && !(`${name}${n.身份 || ''}${n.势力 || ''}${n.位置 || ''}`).includes(q)) return false;
      return true;
    });
    if (!list.length) return '<div style="font-size:13px;color:var(--f-mute);padding:24px 0;text-align:center;">暂未录入符合条件的江湖人物。</div>';
    return `<div class="djh-npc-grid">${list.map(([name, n]) => {
      const dead = n.生死 === '已死';
      const fav = Number(n.好感 || 0);
      const pct = Math.max(0, Math.min(100, ((fav + 200) / 400) * 100));
      const isOpen = ui.openNpcs.has(name);
      const showThought = ui.revealedThoughts.has(name);
      const realmText = n.境界 && typeof n.境界 === 'object' ? getRealmName(n.境界) : (typeof n.境界 === 'string' ? n.境界 : '深浅未明');
      const zhenyi = (n.境界 && n.境界.武道真意) ? `（${n.境界.武道真意}）` : '';
      const hp = (n.气血 && n.气血.当前 != null) ? n.气血.当前 : 100;
      const qi = (n.真气 && n.真气.当前 != null) ? n.真气.当前 : 100;
      const rawYunjin = n.运劲与玄经;
      const yunjin = typeof rawYunjin === 'string'
        ? (rawYunjin.trim() && rawYunjin.trim() !== '无' ? rawYunjin.trim() : '无')
        : (rawYunjin && rawYunjin.名称 && rawYunjin.名称 !== '无' ? `${rawYunjin.名称}（${rawYunjin.类别 || '运劲'}·${rawYunjin.领悟度 || '拙'}）` : '无');
      const zhaoshi = typeof n.常用招式 === 'string'
        ? (n.常用招式.trim() && n.常用招式.trim() !== '无' ? n.常用招式.trim() : '无')
        : (n.常用招式 && n.常用招式.名称 && n.常用招式.名称 !== '无' ? `${n.常用招式.名称}（${n.常用招式.传承 || '馆传'}·${n.常用招式.流派 || '拳脚'}·${n.常用招式.领悟度 || '拙'}）` : '无');
      const wpn = n.手持兵刃 ? (typeof n.手持兵刃 === 'string' ? (n.手持兵刃 === '无' ? '无' : n.手持兵刃) : `${n.手持兵刃.名称}（${n.手持兵刃.品阶 || '寻常'}）`) : '无';
      const items = n.随身物 && typeof n.随身物 === 'object' && !Array.isArray(n.随身物) ? Object.entries(n.随身物).filter(([k]) => k !== '$meta') : [];
      const itemText = typeof n.随身物 === 'string'
        ? (n.随身物.trim() && n.随身物.trim() !== '无' ? n.随身物.trim() : '无')
        : (items.length ? items.map(([k, v]) => `${(v && v.名称) || k}${(v && Number(v.数量) > 1) ? '×' + v.数量 : ''}`).join('、') : '无');
      const injs = Array.isArray(n.伤势) ? n.伤势.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
      const thought = (n.心声 && String(n.心声).trim()) || '';
      const cgSpec = resolvePortraitSpec(name);
      const avatarHtml = cgSpec
        ? `<button type="button" class="djh-npc-ava-btn" data-cg-open="${esc(name)}" title="赏鉴「${esc(name)}」832×1216 丹青立绘">${portraitImgTag(cgSpec, name)}</button>`
        : makeSealHtml(name);
      const detailInner = `
          <div class="djh-vitals" style="margin-bottom:2px;">
            <div>
              <div class="djh-v-lbl"><span>气血</span><span>${hp} / 100</span></div>
              <div class="djh-v-track"><div class="djh-v-fill hp" style="width:${Math.max(0, Math.min(100, hp))}%"></div></div>
            </div>
            <div>
              <div class="djh-v-lbl"><span>真气</span><span>${qi} / 100</span></div>
              <div class="djh-v-track"><div class="djh-v-fill qi" style="width:${Math.max(0, Math.min(100, qi))}%"></div></div>
            </div>
          </div>
          ${injs.length ? `<div class="djh-note-bar red" style="margin:0;"><strong>当前伤势：</strong>${injs.map(ij => `${esc(ij.名称 || ij)}（${esc(ij.严重度 || '伤')}）`).join('、')}</div>` : ''}
          <div class="djh-npc-meta-grid">
            <div class="djh-npc-kv"><span>境界与真意</span><b>${esc(realmText + zhenyi)}</b></div>
            <div class="djh-npc-kv"><span>手持兵刃</span><b>${esc(wpn)}</b></div>
            <div class="djh-npc-kv"><span>运劲 / 玄经</span><b>${esc(yunjin)}</b></div>
            <div class="djh-npc-kv"><span>常用招式</span><b>${esc(zhaoshi)}</b></div>
            <div class="djh-npc-kv" style="grid-column:1/-1;"><span>随身物品</span><b>${esc(itemText)}</b></div>
          </div>
          <div class="djh-thought-box">
            <button type="button" class="djh-thought-btn" data-npc-thought="${esc(name)}">
              <span>${showThought ? '🔓 此刻人物心声 · 点击重新合笺' : '🔒 人物心声已掩 · 点击轻启窥心'}</span>
              <span>${showThought ? '合笺 ▴' : '启笺 ▾'}</span>
            </button>
            ${showThought ? `<div class="djh-thought-txt">${thought ? `「${esc(thought)}」` : '暂未流露心绪，随相处渐明。'}</div>` : ''}
          </div>
      `;

      return `<div class="djh-npc-item ${isOpen ? 'open' : ''}" style="${dead ? 'opacity:.72;' : ''}">
        <div class="djh-npc-head" data-npc-toggle="${esc(name)}">
          <div class="djh-npc-head-row">
            ${avatarHtml}
            <div class="djh-npc-head-main">
              <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:5px;flex-wrap:wrap;">
                <div>
                  <strong style="font-size:15px;letter-spacing:.1em;">${esc(name)}</strong>
                  <span class="djh-chop mute" style="margin-left:5px;">${esc(realmText)}</span>
                  ${n.在场 ? '<span class="djh-chop cel" style="margin-left:4px;">在场</span>' : ''}
                  ${cgSpec ? '<span class="djh-chop" style="margin-left:4px;">丹青</span>' : ''}
                  ${dead ? '<span class="djh-chop" style="margin-left:4px;">已逝</span>' : ''}
                </div>
                <span style="font-size:11.5px;color:var(--f-cel);">${esc(n.情谊 || '无')} · ${esc(n.客观关系 || '陌路')}<span class="djh-npc-toggle">${isOpen ? '▴ 收起' : '▾ 详情'}</span></span>
              </div>
              <div style="font-size:12px;color:var(--f-soft);margin-bottom:8px;">${esc(n.性别 || '')}${n.年龄 ? '·' + esc(n.年龄) + '岁 ｜ ' : ' ｜ '}${esc(n.身份 || '身份未明')} ｜ ${esc(n.势力 || '独行')} ｜ ${esc(n.位置 || '')}</div>
              <div class="djh-v-lbl"><span>好感</span><span>${fav > 0 ? '+' + fav : fav}</span></div>
              <div class="djh-v-track"><div class="djh-v-fill ${fav >= 0 ? 'qi' : 'hp'}" style="width:${pct}%"></div></div>
            </div>
          </div>
        </div>
        ${isOpen ? `<div class="djh-npc-detail">
          ${cgSpec ? `<div class="djh-npc-cg-split">
            <div class="djh-npc-cg-wrap">
              <button type="button" class="djh-npc-cg-card" data-cg-open="${esc(name)}" title="点击展开 832×1216 全卷丹青">
                ${portraitImgTag(cgSpec, name, 'object-position:50% 50%;')}
                <span class="djh-npc-cg-bar"><span>${esc(cgSpec.caption || name)}</span><em>${cgSpec.total > 1 ? `${cgSpec.idx + 1}/${cgSpec.total} · ` : ''}全卷 ↗</em></span>
              </button>
              ${cgSpec.total > 1 ? `<button type="button" class="djh-npc-cg-swap" data-cg-cycle="${esc(name)}" title="切换「${esc(name)}」下一幅立绘">↻ ${cgSpec.idx + 1}/${cgSpec.total}</button>` : ''}
            </div>
            <div class="djh-npc-cg-info">${detailInner}</div>
          </div>` : detailInner}
        </div>` : ''}
      </div>`;
    }).join('')}</div>`;
  }

  function renderNpcs(sd) {
    const npcs = sd.人物 && typeof sd.人物 === 'object' ? Object.entries(sd.人物).filter(([k]) => k !== '$meta') : [];
    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">人物志</h2>
        <span class="djh-page-sub">已入志 ${npcs.length} 人 · 点击任一人物展开武学、随身与隐藏心声</span>
      </div>
      <div class="djh-filter-row">
        <input class="djh-input" id="djhNpcSearch" value="${esc(ui.npcQuery)}" placeholder="检索姓名、势力或州府…" style="flex:1;min-width:160px;">
        <button type="button" class="djh-btn ${ui.npcFilter === 'all' ? 'on' : ''}" data-nf="all">全部</button>
        <button type="button" class="djh-btn ${ui.npcFilter === 'here' ? 'on' : ''}" data-nf="here">在场</button>
        <button type="button" class="djh-btn ${ui.npcFilter === 'alive' ? 'on' : ''}" data-nf="alive">在世</button>
        <button type="button" class="djh-btn ${ui.npcFilter === 'dead' ? 'on' : ''}" data-nf="dead">故人</button>
      </div>
      <div id="djhNpcListWrap">${renderNpcListHtml(sd)}</div>
    `;
  }

  function renderMap(sd) {
    const curProv = (sd.所在 && sd.所在.州) || '襄州';
    const sel = ui.selProv || curProv;
    const jh = sd.江湖 || {};
    const pl = jh.剧情线 || {};
    const recs = pl.结局记录 && typeof pl.结局记录 === 'object' ? Object.entries(pl.结局记录).filter(([k]) => k !== '$meta') : [];
    const ties = sd.牵挂与恩怨 || {};
    const curTies = Array.isArray(ties.当前牵挂) ? ties.当前牵挂.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];

    const edges = [];
    const seen = new Set();
    Object.entries(ROAD_NETWORK).forEach(([a, nb]) => {
      Object.keys(nb).forEach(b => {
        const key = [a, b].sort().join('-');
        if (seen.has(key) || !MAP_NODES[a] || !MAP_NODES[b]) return;
        seen.add(key);
        const hi = a === sel || b === sel;
        edges.push(`<line x1="${MAP_NODES[a].x}%" y1="${MAP_NODES[a].y}%" x2="${MAP_NODES[b].x}%" y2="${MAP_NODES[b].y}%" stroke="${hi ? '#a5342e' : 'rgba(47,94,98,0.45)'}" stroke-width="${hi ? 2 : 1.2}" stroke-dasharray="4 4"/>`);
      });
    });

    const node = MAP_NODES[sel] || MAP_NODES['襄州'];
    const nbs = ROAD_NETWORK[sel] || {};
    const ws = hostWin.DJQLN_WORLD_SITUATION || window.DJQLN_WORLD_SITUATION;
    const digest = ws && typeof ws.getPublicDigest === 'function' ? ws.getPublicDigest(sd) : null;
    const pAlerts = (digest && digest.provinceAlerts) || {};
    const selAlert = pAlerts[sel] || { badge: '', note: '' };

    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">十二州舆图</h2>
        <span class="djh-page-sub">天下大势：<strong style="color:var(--f-red);">${esc((digest && digest.trend) || jh.天下大势 || '承平暗涌')}</strong></span>
      </div>

      ${digest ? `<div class="djh-stat-strip" style="margin-bottom:12px;">
        <div class="djh-stat-cell"><div class="djh-stat-k">天下大势</div><div class="djh-stat-v red">${esc(digest.trend)}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">北疆边情</div><div class="djh-stat-v cel">${esc(digest.northLabel)}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">汴京朝野</div><div class="djh-stat-v">${esc(digest.courtLabel)}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">江湖暗风</div><div class="djh-stat-v">${esc(digest.shadowLabel)}</div></div>
      </div>
      <div class="djh-note-bar" style="margin-bottom:12px;"><strong>朝野边报：</strong>${esc(digest.bulletin)}</div>` : ''}

      <div class="djh-map-stage">
        ${MAP_IMG && MAP_IMG.startsWith('data:image/') ? `<img class="djh-map-bg" src="${MAP_IMG}" alt="大景十二州舆图">` : ''}
        <svg class="djh-map-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.join('')}</svg>
        ${Object.entries(MAP_NODES).map(([name, pt]) => {
          const cls = name === curProv ? 'here' : (name === sel ? 'sel' : '');
          const bdg = pAlerts[name] && pAlerts[name].badge ? ` · ${pAlerts[name].badge}` : '';
          return `<button type="button" class="djh-pin ${cls}" data-prov="${esc(name)}" style="left:${pt.x}%;top:${pt.y}%;">${name === curProv ? '● ' : ''}${esc(name)}${bdg ? `<span style="color:#d9534f;font-size:10px;">${esc(bdg)}</span>` : ''}</button>`;
        }).join('')}
      </div>

      <div class="djh-2col">
        <div>
          <div class="djh-sec-h">${esc(sel)} · 治所${esc(node.cap)}${selAlert.badge ? ` <span class="djh-chop" style="margin-left:6px;">${esc(selAlert.badge)}</span>` : ''}</div>
          ${node.poem ? `<div class="djh-note-bar" style="font-style:italic;letter-spacing:.08em;line-height:1.85;margin-bottom:10px;">「${esc(node.poem)}」</div>` : ''}
          ${selAlert.note ? `<div class="djh-note-bar red" style="margin-bottom:10px;"><strong>本州态势：</strong>${esc(selAlert.note)}</div>` : ''}
          <div style="font-size:12.5px;color:var(--f-soft);margin-bottom:10px;">${esc(node.desc)}</div>
          ${Object.entries(nbs).map(([to, [f, h, r]]) =>
            `<div class="djh-row"><span><strong>往 ${esc(to)}</strong>（${esc(r)}）</span><span style="color:var(--f-cel);font-size:12px;">步 ${f} 日 / 马 ${h} 日</span></div>`
          ).join('')}
          ${sel !== curProv ? `<button type="button" class="djh-btn on" id="djhTravelBtn" style="margin-top:10px;">启程前往${esc(sel)}</button>` : ''}
        </div>
        <div>
          <div class="djh-sec-h">剧情线与江湖牵挂</div>
          <div class="djh-row"><span>当前激活线</span><span class="djh-chop ${pl.当前 ? '' : 'cel'}">${esc(pl.当前 || '空闲 · 自由游历')}</span></div>
          ${recs.length ? `<div class="djh-row"><span>已结卷宗</span><span style="font-size:12px;color:var(--f-soft);">${recs.map(([k, v]) => `${esc(k)}（${esc(v)}）`).join('、')}</span></div>` : ''}
          ${curTies.length ? `<div class="djh-row" style="flex-direction:column;align-items:flex-start;"><span>当前牵挂</span><span style="font-size:12px;color:var(--f-soft);">${curTies.map(esc).join('；')}</span></div>` : ''}
          ${(() => {
            const rg = hostWin.DJQLN_RUMOR_GUARD || window.DJQLN_RUMOR_GUARD;
            const list = rg && typeof rg.getRecentRumors === 'function' ? rg.getRecentRumors() : [];
            if (!list.length) return '';
            return `<div class="djh-sec-h">近日听风录</div>` + list.slice(0, 4).map(r =>
              `<div class="djh-row" style="flex-direction:column;align-items:flex-start;gap:3px;"><div><span class="djh-chop">${esc(r.kind)}</span> <strong style="margin-left:6px;font-size:12.5px;">${esc(r.place)}</strong></div><span style="font-size:12px;color:var(--f-soft);line-height:1.6;">${esc(r.text)}</span></div>`
            ).join('');
          })()}
        </div>
      </div>
    `;
  }

  function getEconEngine() {
    return hostWin.DJQLN_ECONOMY || window.DJQLN_ECONOMY || null;
  }

  function checkSceneGate(sd, mode) {
    const econ = getEconEngine();
    if (econ && typeof econ.checkSceneGate === 'function') return econ.checkSceneGate(sd, mode);
    const inCombat = Boolean(sd.交锋 && sd.交锋.是否交锋);
    if (inCombat) return { ok: false, reason: '交锋激战未歇，无暇理账或落注' };
    const loc = `${(sd.所在 && sd.所在.具体地点) || ''} ${(sd.所在 && sd.所在.环境) || ''}`;
    const isWild = /(?:荒山|深山|雪洞|古墓|荒野|山林|峡谷|绝壁|密林|荒漠|毒谷|官道行途)/.test(loc);
    const isTown = /(?:城|府|镇|集|坊|市|街|瓦市|赌坊|酒楼|客栈|茶肆|港口|码头|画舫|医庐)/.test(loc);
    if (isWild && !isTown) return { ok: false, reason: '身处荒野险途，暂不可于坊市落注采买' };
    return { ok: true, reason: '' };
  }

  function renderPlay(sd) {
    const silver = Number((sd.主角 && sd.主角.银两) || 0);
    const econ = getEconEngine();
    const gate = checkSceneGate(sd, ui.playSub === 'casino' ? 'casino' : 'market');
    const curProv = (sd.所在 && sd.所在.州) || '襄州';

    let contentHtml = '';
    if (ui.playSub === 'jobs') {
      const jobs = econ ? econ.generateJobBoard(sd) : [];
      const livs = (sd.主角 && sd.主角.营生 && typeof sd.主角.营生 === 'object')
        ? Object.entries(sd.主角.营生).filter(([k]) => k !== '$meta') : [];
      contentHtml = `
        <div class="djh-note-bar">
          <strong>当前营生口碑：</strong>${livs.length ? livs.map(([k, v]) => `${esc(k)}（${esc(v)}）`).join(' ｜ ') : '尚未涉足固定营生'}
        </div>
        ${gate.ok ? '' : `<div class="djh-note-bar red"><strong>场景门控：</strong>${esc(gate.reason)}（仅可翻阅随身账本，暂不可揭榜）。</div>`}
        <div class="djh-sec-h">${esc(curProv)} · 本州挂牌营生委托</div>
        ${jobs.length ? jobs.map(j => `
          <div class="djh-row" style="align-items:flex-start;gap:14px;">
            <div style="flex:1;">
              <div><strong>${esc(j.title)}</strong> <span class="djh-chop cel" style="margin-left:6px;">${esc(j.kind)} · ${esc(j.rank)}</span></div>
              <div style="font-size:12px;color:var(--f-soft);margin-top:4px;line-height:1.65;">${esc(j.desc)}</div>
              <div style="font-size:11.5px;color:var(--f-cel);margin-top:4px;">合规佣金区间：${esc(j.payText)}</div>
            </div>
            <button type="button" class="djh-btn ${gate.ok ? 'on' : ''}" ${gate.ok ? '' : 'disabled'} data-take-job="${esc(j.title)}" data-job-kind="${esc(j.kind)}">揭榜承接</button>
          </div>
        `).join('') : '<div style="font-size:12.5px;color:var(--f-mute);">营生引擎就绪后自动刷新本州委托。</div>'}
      `;
    } else if (ui.playSub === 'market') {
      const mkt = econ ? econ.getMarketQuotes(sd) : { curProv, quotes: [], supplies: [] };
      const bag = (sd.行囊 && typeof sd.行囊 === 'object') ? sd.行囊 : {};
      const localGoods = mkt.quotes.filter(q => q.isLocal);
      const ownedForeign = mkt.quotes.filter(q => !q.isLocal && bag[q.name] && Number(bag[q.name].数量 || 0) > 0);
      const otherForeign = mkt.quotes.filter(q => !q.isLocal && !(bag[q.name] && Number(bag[q.name].数量 || 0) > 0));
      const foreignGoods = [...ownedForeign, ...otherForeign.slice(0, Math.max(0, 8 - ownedForeign.length))];
      contentHtml = `
        ${gate.ok
          ? `<div style="font-size:12px;color:var(--f-soft);margin-bottom:10px;">身处${esc(curProv)}城镇集市，可实扣银两采买本地特产、常备药械或变卖他州货品。</div>`
          : `<div class="djh-note-bar red"><strong>场景门控锁定：</strong>${esc(gate.reason)}（当前仅作随身《十二州行情录》只读翻阅）。</div>`}
        ${ui.marketMsg ? `<div class="djh-note-bar">${esc(ui.marketMsg)}</div>` : ''}

        <div class="djh-sec-h">${esc(curProv)} · 本地特产进货与常备药械</div>
        ${localGoods.map(g => {
          const own = bag[g.name] ? Number(bag[g.name].数量 || 0) : 0;
          return `<div class="djh-row">
            <span><strong>${esc(g.name)}</strong> <span style="font-size:11.5px;color:var(--f-mute);">（本地原产 · ${esc(g.trendTag)}${own ? ' · 囊中有 ' + own : ''}）</span></span>
            <span style="display:flex;align-items:center;gap:8px;">
              <span style="font-size:12px;color:var(--f-cel);">${formatSilver(g.buyWen)}</span>
              <button type="button" class="djh-btn" ${gate.ok ? '' : 'disabled'} data-buy-name="${esc(g.name)}" data-buy-wen="${g.buyWen}" data-buy-desc="${esc(curProv + '特产货品')}">买 1 份</button>
              ${own > 0 ? `<button type="button" class="djh-btn" ${gate.ok ? '' : 'disabled'} data-sell-name="${esc(g.name)}" data-sell-wen="${g.sellWen}">卖(${g.sellWen}文)</button>` : ''}
            </span>
          </div>`;
        }).join('')}
        ${mkt.supplies.map(s => `
          <div class="djh-row">
            <span><strong>${esc(s.name)}</strong> <span style="font-size:11.5px;color:var(--f-mute);">（${esc(s.desc)}）</span></span>
            <span style="display:flex;align-items:center;gap:8px;">
              <span style="font-size:12px;color:var(--f-cel);">${formatSilver(s.buyWen)}</span>
              <button type="button" class="djh-btn" ${gate.ok ? '' : 'disabled'} data-buy-name="${esc(s.name)}" data-buy-wen="${s.buyWen}" data-buy-desc="${esc(s.desc)}">买 1 份</button>
            </span>
          </div>
        `).join('')}

        <div class="djh-sec-h">他州特产在本州收购行情（跨州倒货价差参考）</div>
        ${foreignGoods.map(g => {
          const own = bag[g.name] ? Number(bag[g.name].数量 || 0) : 0;
          return `<div class="djh-row">
            <span><strong>${esc(g.name)}</strong> <span style="font-size:11.5px;color:var(--f-mute);">（产自${esc(g.originProv)} · ${esc(g.trendTag)}）</span></span>
            <span style="display:flex;align-items:center;gap:8px;">
              <span style="font-size:12px;color:var(--f-soft);">本州收价 ${formatSilver(g.sellWen)}</span>
              ${own > 0 ? `<button type="button" class="djh-btn on" ${gate.ok ? '' : 'disabled'} data-sell-name="${esc(g.name)}" data-sell-wen="${g.sellWen}">变现 1 份(余${own})</button>` : ''}
            </span>
          </div>`;
        }).join('')}
      `;
    } else {
      const wagers = [50, 200, 500, 1000, 5000];
      const kinds = [['big', '押大 1:1'], ['small', '押小 1:1'], ['odd', '押单 1:1'], ['even', '押双 1:1'], ['triple', '豹子 1:24']];
      const rA = REALM_INFO[ui.sparA] || REALM_INFO[0];
      const rB = REALM_INFO[ui.sparB] || REALM_INFO[0];
      const diff = ui.sparA - ui.sparB;
      let verdict = '势均力敌，全凭招式火候、兵器克制与临阵决断。';
      if (diff >= 3) verdict = '己方高出三境以上【天堑碾压】：敌若无顶级奇珍暗算，难接三招。';
      else if (diff === 2) verdict = '己方高出两境【境界压制】：真气厚重稳占先手。';
      else if (diff <= -3) verdict = '敌方高出三境以上【天堑绝险】：正面无胜算，唯宜脱身周旋。';
      else if (diff === -2) verdict = '敌方高出两境【境界压制】：硬撼必创，须借地形奇谋破局。';
      contentHtml = `
        <div class="djh-2col">
          <div>
            <div class="djh-sec-h">瓦市骰宝 · 场景门控实算</div>
            ${gate.ok
              ? `<div style="font-size:12px;color:var(--f-soft);margin-bottom:10px;">身处城镇瓦市，可亲手落注；在正文里直接打字押注亦会由后台无感真随机仲裁。</div>`
              : `<div class="djh-note-bar red"><strong>场景门控锁定：</strong>${esc(gate.reason)}。</div>`}
            <div style="margin-bottom:10px;">
              ${wagers.map(w => `<button type="button" class="djh-btn ${ui.betWen === w ? 'on' : ''}" data-betw="${w}" ${gate.ok ? '' : 'disabled'} style="margin:2px 4px 2px 0;">${w >= 1000 ? (w / 1000) + '两' : w + '文'}</button>`).join('')}
            </div>
            <div>
              ${kinds.map(([k, l]) => `<button type="button" class="djh-btn ${ui.betKind === k ? 'on' : ''}" data-betk="${k}" ${gate.ok ? '' : 'disabled'} style="margin:2px 4px 2px 0;">${l}</button>`).join('')}
            </div>
            <div class="djh-dice-row">
              ${ui.lastDice.map(d => `<div class="djh-die ${d === 1 || d === 4 ? 'red' : ''}">${DIE_FACE[d]}</div>`).join('')}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="djh-btn red" id="djhRollBtn" ${gate.ok ? '' : 'disabled'}>落注开盅</button>
              ${ui.lastReceipt ? `<button type="button" class="djh-btn on" id="djhSendReceipt">填入输入框</button>` : ''}
            </div>
            ${ui.lastReceipt ? `<div class="djh-note-bar">${esc(ui.lastReceipt)}</div>` : ''}
          </div>
          <div>
            <div class="djh-sec-h">十三境演武沙盘</div>
            <div style="display:grid;gap:10px;margin-bottom:14px;">
              <label style="font-size:12.5px;">己方境界：
                <select class="djh-select" id="djhSparA">
                  ${REALM_INFO.map(([nm, base], i) => `<option value="${i}" ${ui.sparA === i ? 'selected' : ''}>境${i} · ${nm}（基数 ${base}）</option>`).join('')}
                </select>
              </label>
              <label style="font-size:12.5px;">敌方境界：
                <select class="djh-select" id="djhSparB">
                  ${REALM_INFO.map(([nm, base], i) => `<option value="${i}" ${ui.sparB === i ? 'selected' : ''}>境${i} · ${nm}（基数 ${base}）</option>`).join('')}
                </select>
              </label>
            </div>
            <div class="djh-note-bar">
              <strong>基数对比：</strong>${rA[0]}（${rA[1]}）对 ${rB[0]}（${rB[1]}）｜境差 ${diff > 0 ? '+' + diff : diff}<br>
              <strong>态势评估：</strong>${verdict}
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">坊市与营生</h2>
        <span class="djh-page-sub">账面盘缠：${formatSilver(silver)} ｜ ${esc(curProv)}</span>
      </div>
      <div class="djh-filter-row">
        <button type="button" class="djh-btn ${ui.playSub === 'jobs' ? 'on' : ''}" data-psub="jobs">营生委托榜</button>
        <button type="button" class="djh-btn ${ui.playSub === 'market' ? 'on' : ''}" data-psub="market">十二州行市与货栈</button>
        <button type="button" class="djh-btn ${ui.playSub === 'casino' ? 'on' : ''}" data-psub="casino">瓦市骰宝与沙盘</button>
      </div>
      ${contentHtml}
    `;
  }

  function syncDockBar(sd) {
    const p = sd.主角 || {};
    const b = p.境界 || {};
    const loc = sd.所在 || {};
    const pl = (sd.江湖 && sd.江湖.剧情线) || {};
    const hp = Math.max(0, Math.min(100, (p.气血 && p.气血.当前 != null) ? Number(p.气血.当前) : 100));
    const qi = Math.max(0, Math.min(100, (p.真气 && p.真气.当前 != null) ? Number(p.真气.当前) : 100));
    const nm = $id('djhDockName'); if (nm) nm.textContent = p.姓名 && p.姓名 !== '未定' ? p.姓名 : '无名游侠';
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

  async function render() {
    if (destroyed) return;
    const sd = await readStatData();
    if (destroyed) return;
    ui.stat = sd;
    const t = sd.时序 || {};
    const p = sd.主角 || {};
    const b = p.境界 || {};
    const orbSub = $id('djhOrbSub');
    if (orbSub) orbSub.textContent = `${getRealmName(b)} · ${formatSilver(p.银两)}`;
    const spDate = $id('djhSpineDate');
    if (spDate) spDate.textContent = `元狩${t.年 || 2}年${MONTH_CN[Number(t.月) || 3] || (t.月 + '月')}${t.日 || 1}日\n${t.时辰 || '辰'}时 · ${t.节气 || ''}`;

    syncDockBar(sd);
    syncFanDock(sd);

    // 1. 渲染悬浮流年匣互动工坊（研武 / 立派 / 舆图 / 坊市）
    const body = $id('djhBody');
    if (body) {
      if (ui.tab === 'train') body.innerHTML = renderTrain(sd);
      else if (ui.tab === 'sect') body.innerHTML = renderSectWorkshop(sd);
      else if (ui.tab === 'map') body.innerHTML = renderMap(sd);
      else if (ui.tab === 'play') body.innerHTML = renderPlay(sd);
      else body.innerHTML = renderTrain(sd);
    }

    // 2. 渲染底部档案抽屉（人物详情 / 人物志 / 剧情与岁时 / 行囊装备）
    const drBody = $id('djhDrawerBody');
    if (drBody) {
      if (ui.drawerTab === 'self') drBody.innerHTML = renderSelf(sd);
      else if (ui.drawerTab === 'npcs') drBody.innerHTML = renderNpcs(sd);
      else if (ui.drawerTab === 'story') drBody.innerHTML = renderStoryAndCal(sd);
      else if (ui.drawerTab === 'bag') drBody.innerHTML = renderBag(sd);
      else drBody.innerHTML = renderSelf(sd);
    }

    bindEvents();
  }

  function bindEvents() {
    // 研武落印破招（凭 3/8/15/30 份悟机结算）
    root.querySelectorAll('[data-bk-name]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const cat = btn.dataset.bkCat;
        const name = btn.dataset.bkName;
        let receipt = '';
        const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
        await mutateStat(sd => {
          if (cult && typeof cult.attemptBreakthrough === 'function') {
            const res = cult.attemptBreakthrough(sd, cat, name);
            receipt = res && res.ok ? `【研武落印破招】${res.record}，已入账并写入待报突破。` : (res && res.reason ? `【破招未成】${res.reason}` : '');
            return;
          }
          const all = flattenArts(sd.主角 && sd.主角.武学);
          const item = all.find(x => x.cat === cat && x.name === name);
          if (!item) return;
          const req = PROF_NEXT_REQ[item.prof];
          if (!req) return;
          sd.主角.悟机 = sd.主角.悟机 || { 当前: 0, 保底计数: 0 };
          const curWuji = Math.max(0, Number(sd.主角.悟机.当前) || 0);
          if (curWuji < req.cost) return;
          sd.主角.悟机.当前 = curWuji - req.cost;
          const oldP = item.prof;
          item.raw.领悟度 = req.next;
          sd.主角.待报突破 = Array.isArray(sd.主角.待报突破) ? sd.主角.待报突破.filter(x => x !== '$__META_EXTENSIBLE__$') : [];
          const rec = `〈${name}〉${oldP} → ${req.next}（消耗 ${req.cost} 份悟机）`;
          sd.主角.待报突破.push(rec);
          receipt = `【研武落印破招】${rec}，已入账并写入待报突破。`;
        });
        if (receipt) ui.trainReceipt = receipt;
        render();
      });
    });

    const sendTrain = $id('djhSendTrain');
    if (sendTrain) {
      sendTrain.addEventListener('click', () => {
        sendToChat(ui.trainReceipt + ' 请于本轮正文中自然演出此次破招或创招顿悟并输出 <proficiency_panel> 破招笺。', false);
        $id('djhBackdrop').classList.remove('open');
      });
    }

    // 自创武学交互
    const tgCr = $id('djhToggleCreate');
    if (tgCr) tgCr.addEventListener('click', () => { ui.createOpen = !ui.createOpen; render(); });
    const cNameEl = $id('djhCreateName');
    if (cNameEl) cNameEl.addEventListener('input', () => {
      ui.cName = cNameEl.value;
      const btn = $id('djhDoCreate');
      const tier = CREATE_TIERS[ui.cLineage] || CREATE_TIERS['脉传'];
      const wuji = Number((ui.stat && ui.stat.主角 && ui.stat.主角.悟机 && ui.stat.主角.悟机.当前) || 0);
      if (btn) {
        const ok = wuji >= tier.cost && ui.cName.trim().length >= 2;
        btn.disabled = !ok;
        btn.classList.toggle('red', ok);
      }
    });
    const cLinEl = $id('djhCreateLineage');
    if (cLinEl) cLinEl.addEventListener('change', () => { ui.cLineage = cLinEl.value; render(); });
    const cCatEl = $id('djhCreateCat');
    if (cCatEl) cCatEl.addEventListener('change', () => { ui.cCat = cCatEl.value; ui.cStyle = ui.cCat === '身法' ? '脱身' : (ui.cCat === '秘艺' ? '暗器' : '剑'); render(); });
    const cStyEl = $id('djhCreateStyle');
    if (cStyEl) cStyEl.addEventListener('change', () => { ui.cStyle = cStyEl.value; });
    const cEssEl = $id('djhCreateEssence');
    if (cEssEl) cEssEl.addEventListener('input', () => { ui.cEssence = cEssEl.value; });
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
            const clean = ui.cName.trim().replace(/[<>《》〈〉]/g, '');
            if (!clean || clean.length < 2) { res = { ok: false, reason: '招式名须至少 2 字' }; return; }
            sd.主角.悟机 = sd.主角.悟机 || { 当前: 0, 保底计数: 0 };
            if ((Number(sd.主角.悟机.当前) || 0) < tier.cost) { res = { ok: false, reason: '悟机不足' }; return; }
            sd.主角.悟机.当前 -= tier.cost;
            const validCat = ['招式', '身法', '秘艺'].includes(ui.cCat) ? ui.cCat : '招式';
            const cleanEss = String(ui.cEssence || '自创独门路数').trim().slice(0, 60);
            sd.主角.武学 = sd.主角.武学 || { 运劲与玄经: {}, 招式: {}, 身法: {}, 秘艺: {} };
            sd.主角.武学[validCat] = sd.主角.武学[validCat] || {};
            if (validCat === '身法') {
              sd.主角.武学.身法[clean] = { 传承: ui.cLineage, 领悟度: tier.initProf, 耗气: 6, 专长: ui.cStyle || '脱身' };
            } else if (validCat === '秘艺') {
              sd.主角.武学.秘艺[clean] = { 类别: ui.cStyle || '暗器', 传承: ui.cLineage, 领悟度: tier.initProf, 耗气: 6, 消耗物: '' };
            } else {
              sd.主角.武学.招式[clean] = { 流派: ui.cStyle || '剑', 传承: ui.cLineage, 领悟度: tier.initProf, 耗气: 7, 路数: cleanEss, 配套同源: true };
            }
            const pend = Array.isArray(sd.主角.待报突破) ? sd.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
            const rec = `【自创武学】〈${clean}〉（${ui.cLineage}·${validCat}｜初成即入「${tier.initProf}」｜消耗 ${tier.cost} 份悟机｜路数：${cleanEss}）`;
            pend.push(rec);
            sd.主角.待报突破 = pend;
            res = { ok: true, record: rec };
          }
        });
        if (res && res.ok) {
          ui.trainReceipt = res.record;
          ui.cName = ''; ui.cEssence = ''; ui.createOpen = false;
        } else if (res && res.reason) {
          ui.trainReceipt = '【创招未成】' + res.reason;
        }
        render();
      });
    }

    // 坊市与营生子页
    root.querySelectorAll('[data-psub]').forEach(b => b.addEventListener('click', () => { ui.playSub = b.dataset.psub; render(); }));
    root.querySelectorAll('[data-take-job]').forEach(b => b.addEventListener('click', async () => {
      const title = b.dataset.takeJob, kind = b.dataset.jobKind;
      await mutateStat(sd => {
        sd.牵挂与恩怨 = sd.牵挂与恩怨 || { 当前牵挂: [], 恩怨: {} };
        const arr = Array.isArray(sd.牵挂与恩怨.当前牵挂) ? sd.牵挂与恩怨.当前牵挂.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
        if (!arr.includes(title) && arr.length < 5) arr.push(title);
        sd.牵挂与恩怨.当前牵挂 = arr;
        sd.主角.营生 = sd.主角.营生 || {};
        if (!sd.主角.营生[kind]) sd.主角.营生[kind] = '初入行';
      });
      sendToChat(`【揭榜承接营生】我上前揭下「${title}」的榜文（${kind}），准备向掌柜/主事问明细情并启程办事。`, false);
      $id('djhBackdrop').classList.remove('open');
    }));
    root.querySelectorAll('[data-buy-name]').forEach(b => b.addEventListener('click', async () => {
      const econ = getEconEngine();
      if (!econ) return;
      let res = null;
      await mutateStat(sd => { res = econ.buyMarketItem(sd, b.dataset.buyName, Number(b.dataset.buyWen), 1, b.dataset.buyDesc); });
      if (res && res.ok) {
        const prov = (ui.stat && ui.stat.所在 && ui.stat.所在.州) || '本州';
        ui.marketMsg = `已购入「${res.itemName}」×1，实扣 ${formatSilver(res.costWen)}，余银 ${formatSilver(res.remainWen)}（下轮正文将自动知晓）。`;
        recordHudAction(`在${prov}坊市购入「${res.itemName}」×1（已实扣 ${formatSilver(res.costWen)}，余银 ${formatSilver(res.remainWen)}）`);
      } else {
        ui.marketMsg = `【交易未成】${(res && res.reason) || ''}`;
      }
      render();
    }));
    root.querySelectorAll('[data-sell-name]').forEach(b => b.addEventListener('click', async () => {
      const econ = getEconEngine();
      if (!econ) return;
      let res = null;
      await mutateStat(sd => { res = econ.sellMarketItem(sd, b.dataset.sellName, Number(b.dataset.sellWen), 1); });
      if (res && res.ok) {
        const prov = (ui.stat && ui.stat.所在 && ui.stat.所在.州) || '本州';
        ui.marketMsg = `已售出「${res.itemName}」×1，实收 ${formatSilver(res.incomeWen)}，余银 ${formatSilver(res.remainWen)}（下轮正文将自动知晓）。`;
        recordHudAction(`在${prov}坊市售出「${res.itemName}」×1（已实收 ${formatSilver(res.incomeWen)}，余银 ${formatSilver(res.remainWen)}）`);
      } else {
        ui.marketMsg = `【交易未成】${(res && res.reason) || ''}`;
      }
      render();
    }));

    root.querySelectorAll('[data-sfs]').forEach(b => b.addEventListener('click', () => { ui.storyFs = b.dataset.sfs; applyStoryPrefs(); render(); }));
    root.querySelectorAll('[data-slh]').forEach(b => b.addEventListener('click', () => { ui.storyLh = b.dataset.slh; applyStoryPrefs(); render(); }));
    root.querySelectorAll('[data-stone]').forEach(b => b.addEventListener('click', () => { ui.storyTone = b.dataset.stone; applyStoryPrefs(); render(); }));
    root.querySelectorAll('[data-cf]').forEach(b => b.addEventListener('click', () => { ui.calFilter = b.dataset.cf; render(); }));
    const refreshNpcListOnly = () => {
      const wrap = $id('djhNpcListWrap');
      if (!wrap) return;
      wrap.innerHTML = renderNpcListHtml(ui.stat || {});
      bindNpcListEvents(wrap);
    };
    const bindNpcListEvents = (scope) => {
      if (!scope) return;
      scope.querySelectorAll('[data-npc-toggle]').forEach(el => el.addEventListener('click', () => {
        const k = el.dataset.npcToggle;
        if (ui.openNpcs.has(k)) ui.openNpcs.delete(k); else ui.openNpcs.add(k);
        refreshNpcListOnly();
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
    const sa = $id('djhSparA'), sb = $id('djhSparB');
    if (sa) sa.addEventListener('change', () => { ui.sparA = Number(sa.value); render(); });
    if (sb) sb.addEventListener('change', () => { ui.sparB = Number(sb.value); render(); });

    // 开宗立派工坊交互
    const sName = $id('djhSectName');
    if (sName) sName.addEventListener('input', () => {
      ui.sectName = sName.value;
      const btn = $id('djhDoFoundSect');
      const silver = Number((ui.stat && ui.stat.主角 && ui.stat.主角.银两) || 0);
      const need = ui.sectPayMode === 'real' ? 50000 : 0;
      if (btn) {
        const ok = ui.sectName.trim().length >= 2 && silver >= need;
        btn.disabled = !ok;
        btn.classList.toggle('red', ok);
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
      await mutateStat(sd => {
        if (!sd.主角 || !sd.主角.自建宗门) return;
        const cur = Number(sd.主角.银两 || 0);
        if (cur < amt) { ui.sectReceipt = `个人盘缠不足 ${formatSilver(amt)}。`; return; }
        sd.主角.银两 = cur - amt;
        sd.主角.自建宗门.资金 = Number(sd.主角.自建宗门.资金 || 0) + amt;
        ui.sectReceipt = `已从个人盘缠划拨 ${formatSilver(amt)} 注入「${sd.主角.自建宗门.名称}」公账，当前堂口资金 ${formatSilver(sd.主角.自建宗门.资金)}。`;
        recordHudAction(ui.sectReceipt);
      });
      render();
    }));

    root.querySelectorAll('[data-sect-build]').forEach(b => b.addEventListener('click', async () => {
      const fName = b.dataset.sectBuild;
      const fCost = Number(b.dataset.sectCost || 0);
      await mutateStat(sd => {
        if (!sd.主角 || !sd.主角.自建宗门) return;
        const funds = Number(sd.主角.自建宗门.资金 || 0);
        if (funds < fCost) { ui.sectReceipt = `堂口资金不足 ${formatSilver(fCost)}。`; return; }
        sd.主角.自建宗门.资金 = funds - fCost;
        const arr = Array.isArray(sd.主角.自建宗门.设施) ? sd.主角.自建宗门.设施 : ['议事正堂'];
        if (!arr.includes(fName)) arr.push(fName);
        sd.主角.自建宗门.设施 = arr;
        sd.主角.自建宗门.声望 = Number(sd.主角.自建宗门.声望 || 0) + 10;
        ui.sectReceipt = `【宗门扩建】已动用堂口资金 ${formatSilver(fCost)} 修建成「${fName}」，宗门声望 +10。请于剧情中自然带出新堂口落成气象。`;
        recordHudAction(ui.sectReceipt);
      });
      render();
    }));

    const sUp = $id('djhSectUpgrade');
    if (sUp) sUp.addEventListener('click', async () => {
      await mutateStat(sd => {
        const sc = sd.主角 && sd.主角.自建宗门;
        if (!sc) return;
        const info = SECT_SCALE_UP[sc.规模 || '草创'];
        if (!info || Number(sc.资金 || 0) < info.cost) return;
        sc.资金 = Number(sc.资金 || 0) - info.cost;
        sc.规模 = info.next;
        sc.声望 = Number(sc.声望 || 0) + 30;
        ui.sectReceipt = `【宗门晋升】「${sc.名称}」耗资 ${formatSilver(info.cost)} 正式晋升为「${info.next}」规模，名传本州！请续写宗门扩编与江湖各方反应。`;
        recordHudAction(ui.sectReceipt);
      });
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

  // 悬浮丸自由拖拽 + 触屏直开（效仿《龙族小手机》onPointerUp 判定轻点，彻底避免移动浏览器 setPointerCapture 吞掉 click）
  const orbEl = $id('djhOrb');
  const ORB_POS_KEY = 'djqln_orb_pos_v2';
  let orbDragged = false;
  let lastOrbOpenAt = 0;

  function getViewportSize() {
    const r = getViewportRect();
    return { vw: r.w, vh: r.h };
  }

  function applyOrbPos(left, top, save) {
    const { x: vx, y: vy, w: vw, h: vh } = getViewportRect();
    const rect = orbEl.getBoundingClientRect();
    const ow = Math.max(44, Math.round(rect.width || (vw <= 760 ? 92 : 148)));
    const oh = Math.max(38, Math.round(rect.height || 44));
    const minY = vy + (vw <= 760 ? 52 : 16);
    const maxX = Math.max(vx + 6, vx + vw - ow - 8);
    const maxY = Math.max(minY, vy + vh - oh - (vw <= 760 ? 78 : 16));
    const cx = Math.max(vx + 8, Math.min(maxX, Math.round(left)));
    const cy = Math.max(minY, Math.min(maxY, Math.round(top)));
    orbEl.style.left = `${cx}px`;
    orbEl.style.top = `${cy}px`;
    orbEl.style.right = 'auto';
    orbEl.style.bottom = 'auto';
    if (save) {
      try { localStorage.setItem(ORB_POS_KEY, JSON.stringify({ x: cx - vx, y: cy - vy })); } catch (e) {}
    }
  }

  function initOrbPos() {
    const { x: vx, y: vy, w: vw, h: vh } = getViewportRect();
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(ORB_POS_KEY) || 'null'); } catch (e) {}
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      applyOrbPos(vx + saved.x, vy + saved.y, false);
      return;
    }
    const isNarrow = vw <= 760 || vh > vw;
    const defX = vx + (isNarrow ? (vw - 102) : (vw - 176));
    const defY = vy + (isNarrow ? Math.round(vh * 0.52) : (vh - 150));
    applyOrbPos(defX, defY, false);
  }

  (function bindOrbDrag() {
    let active = false, startX = 0, startY = 0, baseX = 0, baseY = 0, pointerId = null;
    const DRAG_PX = 12;
    const getPt = (e) => {
      if (e.touches && e.touches[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      if (e.changedTouches && e.changedTouches[0]) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
      return { x: e.clientX, y: e.clientY };
    };

    const onDown = (e) => {
      if (e.type === 'mousedown' && e.button !== 0) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const pt = getPt(e);
      const rect = orbEl.getBoundingClientRect();
      active = true;
      orbDragged = false;
      startX = pt.x; startY = pt.y;
      baseX = rect.left; baseY = rect.top;
      pointerId = e.pointerId != null ? e.pointerId : null;
      if (pointerId != null && orbEl.setPointerCapture) {
        try { orbEl.setPointerCapture(pointerId); } catch (_) {}
      }
      orbEl.classList.add('dragging');
    };

    const onMove = (e) => {
      if (!active) return;
      if (pointerId != null && e.pointerId != null && e.pointerId !== pointerId) return;
      const pt = getPt(e);
      const dx = pt.x - startX;
      const dy = pt.y - startY;
      if (!orbDragged && Math.hypot(dx, dy) >= DRAG_PX) orbDragged = true;
      if (orbDragged) {
        if (e.cancelable) e.preventDefault();
        applyOrbPos(baseX + dx, baseY + dy, false);
      }
    };

    const onUp = (e) => {
      if (!active) return;
      if (pointerId != null && e && e.pointerId != null && e.pointerId !== pointerId) return;
      const wasCancel = e && (e.type === 'pointercancel' || e.type === 'touchcancel');
      active = false;
      orbEl.classList.remove('dragging');
      if (pointerId != null && orbEl.releasePointerCapture) {
        try { orbEl.releasePointerCapture(pointerId); } catch (_) {}
      }
      pointerId = null;
      if (orbDragged) {
        const rect = orbEl.getBoundingClientRect();
        applyOrbPos(rect.left, rect.top, true);
        setTimeout(() => { orbDragged = false; }, 120);
      } else if (!wasCancel) {
        lastOrbOpenAt = Date.now();
        openForge();
      }
    };

    if ('PointerEvent' in hostWin) {
      orbEl.addEventListener('pointerdown', onDown);
      onTarget(hostWin, 'pointermove', onMove, { passive: false });
      onTarget(hostWin, 'pointerup', onUp);
      onTarget(hostWin, 'pointercancel', onUp);
    } else {
      orbEl.addEventListener('mousedown', onDown);
      onTarget(hostWin, 'mousemove', onMove);
      onTarget(hostWin, 'mouseup', onUp);
      orbEl.addEventListener('touchstart', onDown, { passive: true });
      onTarget(hostWin, 'touchmove', onMove, { passive: false });
      onTarget(hostWin, 'touchend', onUp);
      onTarget(hostWin, 'touchcancel', onUp);
    }
    orbEl.addEventListener('dragstart', e => e.preventDefault());
  })();

  initOrbPos();
  const onOrbViewportResize = () => {
    if (destroyed) return;
    const rect = orbEl.getBoundingClientRect();
    applyOrbPos(rect.left, rect.top, false);
  };
  onTarget(hostWin, 'resize', onOrbViewportResize);
  onTarget(hostWin, 'orientationchange', () => setTimeout(() => { if (!destroyed) initOrbPos(); }, 120));
  if (hostWin.visualViewport) {
    onTarget(hostWin.visualViewport, 'resize', onOrbViewportResize);
  }

  function openDrawer(tabName) {
    if (destroyed) return;
    if (tabName) ui.drawerTab = tabName;
    root.querySelectorAll('.djh-dr-tab').forEach(b => b.classList.toggle('active', b.dataset.drtab === ui.drawerTab));
    const bp = $id('djhBackdrop');
    if (bp) bp.classList.remove('open');
    syncDrawerAboveInput();
    const db = $id('djhDrawerBack');
    if (db) db.classList.add('open');
    render();
  }
  function closeDrawer() {
    const db = $id('djhDrawerBack');
    if (db) db.classList.remove('open');
  }

  function openForge(tabName) {
    if (destroyed) return;
    if (tabName) ui.tab = tabName;
    root.querySelectorAll('.djh-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === ui.tab));
    closeDrawer();
    syncOverlaysViewport();
    const bp = $id('djhBackdrop');
    if (bp) bp.classList.add('open');
    render();
  }

  $id('djhDockBar').addEventListener('click', (e) => {
    const rawT = e.target;
    const elT = (rawT && rawT.nodeType === 1) ? rawT : (rawT && rawT.parentElement);
    if (elT && elT.closest && elT.closest('#djhDockFoldBtn, #djhDockToneBtn')) return;
    openDrawer();
  });
  const dockToneBtn = $id('djhDockToneBtn');
  if (dockToneBtn) {
    dockToneBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      ui.storyTone = ui.storyTone === 'night' ? 'paper' : 'night';
      applyStoryPrefs();
      render();
    });
  }
  $id('djhDockOpenBtn').addEventListener('click', (e) => { e.stopPropagation(); openDrawer(); });
  $id('djhDockFoldBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    ui.dockCollapsed = true;
    try { localStorage.setItem('djqln_dock_collapsed', '1'); } catch (_) {}
    $id('djhDockWrap').classList.add('collapsed');
  });
  $id('djhDockUnfoldBtn').addEventListener('click', () => {
    ui.dockCollapsed = false;
    try { localStorage.setItem('djqln_dock_collapsed', '0'); } catch (_) {}
    $id('djhDockWrap').classList.remove('collapsed');
  });
  $id('djhDrClose').addEventListener('click', closeDrawer);
  const drGrab = $id('djhDrGrab');
  if (drGrab) drGrab.addEventListener('click', closeDrawer);
  $id('djhDrawerBack').addEventListener('click', e => { if (e.target.id === 'djhDrawerBack') closeDrawer(); });
  $id('djhDrRefresh').addEventListener('click', render);
  $id('djhDrToForge').addEventListener('click', () => openForge());
  root.querySelectorAll('.djh-dr-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      ui.drawerTab = btn.dataset.drtab;
      root.querySelectorAll('.djh-dr-tab').forEach(b => b.classList.toggle('active', b === btn));
      render();
    });
  });

  orbEl.addEventListener('click', () => {
    if (orbDragged || (Date.now() - lastOrbOpenAt) < 420) return;
    openForge();
  });
  $id('djhOpenDrawer').addEventListener('click', () => openDrawer());
  $id('djhClose').addEventListener('click', () => $id('djhBackdrop').classList.remove('open'));
  $id('djhBackdrop').addEventListener('click', e => {
    if (e.target.id === 'djhBackdrop') $id('djhBackdrop').classList.remove('open');
  });
  const fanFoldBtn = $id('djhFanFold');
  if (fanFoldBtn) {
    fanFoldBtn.addEventListener('click', () => {
      ui.fanFolded = !ui.fanFolded;
      try { localStorage.setItem('djqln_fan_folded', ui.fanFolded ? '1' : '0'); } catch (_) {}
      syncFanDock(ui.stat || {});
    });
  }
  const cgBackEl = $id('djhCgBack');
  if (cgBackEl) {
    cgBackEl.addEventListener('click', (e) => {
      if (e.target.id === 'djhCgBack') cgBackEl.classList.remove('open');
    });
  }
  $id('djhRefresh').addEventListener('click', render);
  $id('djhTheme').addEventListener('click', () => {
    ui.storyTone = ui.storyTone === 'night' ? 'paper' : 'night';
    applyStoryPrefs();
    render();
  });
  root.querySelectorAll('.djh-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      ui.tab = btn.dataset.tab;
      root.querySelectorAll('.djh-nav-btn').forEach(b => b.classList.toggle('active', b === btn));
      render();
    });
  });

  try {
    const on = typeof eventOn === 'function' ? eventOn : hostWin.eventOn;
    const off = typeof eventRemoveListener === 'function' ? eventRemoveListener : hostWin.eventRemoveListener;
    const te = (typeof tavern_events !== 'undefined' && tavern_events) || window.tavern_events || hostWin.tavern_events || {};
    const subEvent = (evName, fn) => {
      if (!evName || typeof on !== 'function') return;
      on(evName, fn);
      if (typeof off === 'function') {
        addDisposer(() => { try { off(evName, fn); } catch (_) {} });
      }
    };
    if (typeof on === 'function') {
      subEvent(te.MESSAGE_RECEIVED || 'message_received', render);
      subEvent(te.CHAT_CHANGED || 'chat_changed', render);
      subEvent(te.MESSAGE_SWIPED || 'message_swiped', render);
      subEvent(te.MESSAGE_DELETED || 'message_deleted', render);
      subEvent('mag_variable_updated', render);
      let mvuBound = false;
      const bindMvu = () => {
        if (destroyed) return;
        const mvu = (typeof Mvu !== 'undefined' && Mvu) || window.Mvu || hostWin.Mvu;
        if (!mvuBound && mvu && mvu.events) {
          mvuBound = true;
          if (mvu.events.VARIABLE_UPDATE_ENDED) subEvent(mvu.events.VARIABLE_UPDATE_ENDED, render);
          if (mvu.events.VARIABLE_INITIALIZED) subEvent(mvu.events.VARIABLE_INITIALIZED, render);
        }
      };
      bindMvu();
      const waitInit = typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized : hostWin.waitGlobalInitialized;
      if (!mvuBound && typeof waitInit === 'function') {
        Promise.resolve(waitInit('Mvu')).then(bindMvu).catch(() => {});
      }
    }
  } catch (e) {}

  // 对齐《龙族状态栏》《龙族小手机》原生生命周期卸载机制（零轮询）：
  // 切换角色卡或关闭当前卡时，TavernHelper 会卸载本脚本 iframe 并触发 pagehide / unload / script-unload，立即彻底拆除抽屉、状态条、流年匣与防护样式
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    while (disposers.length) {
      const fn = disposers.pop();
      try { fn(); } catch (_) {}
    }
    try { if (hudHost && hudHost.parentNode) hudHost.remove(); } catch (_) {}
    try { if (dockHostEl && dockHostEl.parentNode) dockHostEl.remove(); } catch (_) {}
    try {
      const sh = hostDoc.getElementById('djqln-cards-theme-shield');
      if (sh) sh.remove();
    } catch (_) {}
    try {
      if (hostWin[LIFECYCLE_KEY] && hostWin[LIFECYCLE_KEY].destroy === destroy) {
        delete hostWin[LIFECYCLE_KEY];
      }
    } catch (_) {}
    try {
      if (hostWin.__DJQLN_DLG_OBSERVER__) delete hostWin.__DJQLN_DLG_OBSERVER__;
      if (hostWin.__DJQLN_GEAR_HANDLER__) delete hostWin.__DJQLN_GEAR_HANDLER__;
    } catch (_) {}
  }

  const lifecycleHandle = { destroy };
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
