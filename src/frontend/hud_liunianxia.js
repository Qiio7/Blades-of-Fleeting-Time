// 刀剑遣流年 · 悬浮状态面板「流年匣」v2（宋版书刻极简风 · 研武惜流年 · 全年岁时日历 · 十二州舆图 · 防口胡坊市）
(() => {
  'use strict';

  const SEAL_IMG = '__ART_SEAL_EMBLEM__';
  const MAP_IMG = '__ART_MAP_DAJING__';
  const SECT_IMG = '__ART_SECT_FOUNDING__';
  const BLADE_DOCK_IMG = '__ART_BLADE_DOCK__';
  const BLADE_COMBAT_IMG = '__ART_BLADE_COMBAT__';
  const FORGE_DARK_IMG = '__ART_FORGE_DARK__';
  const FORGE_XUAN_IMG = '__ART_FORGE_XUAN__';
  const PORTRAIT_BASE_CFG = __DATA_PORTRAITS_JSON__;
  const FW_LITE = /*__DJH_FW_LITE__*/null;
  const BLADE_SVG = '<svg viewBox="0 0 28 28" width="18" height="18" fill="none" aria-hidden="true" style="display:block;flex-shrink:0;"><path d="M5.5 22.5L21.5 6.5M18.5 5.2L22.8 9.5" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/><path d="M22.5 22.5L7.2 7.2" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/><circle cx="6.2" cy="6.2" r="2.1" stroke="currentColor" stroke-width="1.4"/><path d="M9.6 5.2L5.2 9.6" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><path d="M20.2 8.2C22.2 10.2 22.6 12.6 21.8 14.8" stroke="#a5342e" stroke-width="1.5" stroke-linecap="round"/><circle cx="14" cy="14" r="1.4" fill="#b8944f"/></svg>';

  // 十二州标准坐标与题诗（精准贴合淡墨宋画舆图与天刀/路网地理：西北燕云黄沙、北疆/东北徐海草原、关陇秦川白雪、中原汴京襄州、西南巴蜀云滇、荆州云梦大泽、皖南九华山、东南江南杭州东越）
  const MAP_NODES = {
    '燕云': { x: 22, y: 19, cap: '苍梧边城', macro: '西北', desc: '西北大漠黄沙，龙骧堡与边关长河', poem: '长河落日归瀚海，大漠霜气冽寒秋。斑驳碧血洗枯藤，万里黄沙葬吴钩。' },
    '徐海': { x: 68, y: 21, cap: '辽阳府', macro: '西北', desc: '北疆辽阳草原与赤草戈壁，昭武关与残剑轩', poem: '斜阳望断尽野草，穷山密林恶狼嚎。白骨嶙峋石滩乱，猎猎罡风吹狂刀。' },
    '秦川': { x: 18, y: 41, cap: '雍州府', macro: '中原', desc: '关陇白雪险峰，凌霄峰与白帝阁', poem: '一点剑意千川缈，两袖白云万仞遥。侠影迷踪知何处？琼宫玉阙空寂寥。' },
    '汴京': { x: 58, y: 44, cap: '开封皇城', macro: '中原', desc: '大景帝都，中原大河与武成监', poem: '天街柳色常入梦，汴水烟华动春风。梁园天光影落日，醉裹貂裘向开封。' },
    '襄州': { x: 45, y: 57, cap: '襄阳府', macro: '中原', desc: '汉水要冲，云海真武山与玉华集', poem: '茫茫高岭千云驻，巍巍秋风万木苏。玄冥何足画真武？以天为墨地为书。' },
    '巴蜀': { x: 16, y: 65, cap: '锦官城', macro: '西南', desc: '剑门翠竹峡谷，青城剑派与唐门', poem: '瞿塘白帝梦瑶女，巴山蜀道困朱颜。翠竹黄花犹似梦，情关不渡剑门关。' },
    '荆州': { x: 43, y: 80, cap: '江陵府', macro: '东南', desc: '洞庭烟波大泽，水陆州与聚贤围', poem: '楚地烟波蒸云梦，潇湘雁叫锁晴岚。何须渔樵送风月？一片江天绕远帆。' },
    '九华': { x: 65, y: 72, cap: '池州府', macro: '东南', desc: '皖南灵秀山岳，池州九华、石佛禅钟与幽谷剑影', poem: '水榭藏锋山得意，孔雀离魂燕归来。敢与云台争秀色，妙雨莲华九重开。' },
    '江南': { x: 78, y: 58, cap: '姑苏府', macro: '东南', desc: '太湖烟雨水乡，素月医庐与世家茶岭', poem: '淡淡炊烟窄窄桥，青青莲子熟菱角。点点流光醉浮灯，寸寸水墨怜芳草。' },
    '杭州': { x: 84, y: 71, cap: '杭州城', macro: '东南', desc: '钱塘江湾大潮，衍圣书院与金雀画舫', poem: '千风不解杨柳态，明月看尽长堤媚。迤逦花港锁绣户，白鹭惊得烟波碎。' },
    '东越': { x: 75, y: 86, cap: '福州府', macro: '东南', desc: '东南海疆群山，移花仙宫与宁海市舶', poem: '山青青，水盈盈，两岸翠袖绕闲云。寂寞芙蓉寻江岸，晚霞泼溅石榴裙。' },
    '云滇': { x: 18, y: 87, cap: '大理府', macro: '西南', desc: '南疆云雾苍山，茶马古驿与古蛊秘传', poem: '毒火瘴烟何鲜妍，花海流萤抵万劫。焚断夕阳空山尽，枯树如灰鸦如血。' }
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
      时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰', 刻: 1, 节气: '清明', 出生月: 3 },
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
      const id = hostWin.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      arr.push({ id, summary: clean });
      v.djqln_hud_pending_actions = arr;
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
      color-scheme: light;
      color-scheme: only light;
      forced-color-adjust: none;
    }
    *, *::before, *::after { box-sizing: border-box; }
    button, input, select { font-family: inherit; }
    #djqln-hud-root, #djqln-dock-root {
      /* 素宣 · 次世代（高定冷玉宣纸：底条/悬浮匣/八角栏全原生亮宣风，显式锁 only light 防手机浏览器深色反色） */
      color-scheme: light;
      color-scheme: only light;
      forced-color-adjust: none;
      --f-paper: #f7f4ec; --f-paper2: #efeadf; --f-panel: rgba(249,246,239,.96);
      --f-spine: #10161b; --f-spine2: #0a0f13;
      --f-ink: #162026; --f-soft: #38464e; --f-mute: #5d6a70;
      --f-cel: #2a5b60; --f-cel-bg: rgba(42,91,96,.08);
      --f-gold: #ad8a4b; --f-gold-l: rgba(173,138,75,.40); --f-gold-hi: #cfa962;
      --f-red: #a9322c; --f-red-bg: rgba(169,50,44,.09);
      --f-line: rgba(26,35,40,.11); --f-hair: rgba(173,138,75,.30);
      --f-dock-bg: linear-gradient(180deg, rgba(250,248,242,.95) 0%, rgba(242,237,225,.98) 100%);
      --f-dock-ink: #1a2328; --f-dock-soft: #4c5960; --f-dock-mute: #79848a;
      --f-dock-realm: #8f6b2d; --f-dock-border: rgba(173,138,75,.42);
      --f-dock-btn-bg: rgba(255,254,250,.72); --f-dock-btn-hover: rgba(173,138,75,.16);
      --f-dock-btn-pri-bg: rgba(42,91,96,.10); --f-dock-btn-pri-ink: #225156;
      --f-dock-seal-bg: rgba(169,50,44,.10); --f-dock-seal-ink: #a9322c;
      --f-dock-rail: rgba(26,35,40,.16);
      --f-dock-shadow: 0 -4px 18px rgba(22,32,38,.10), inset 0 1px 0 rgba(255,255,255,.92);
      --f-orb-bg: linear-gradient(155deg, rgba(251,249,243,.95) 0%, rgba(241,235,221,.97) 100%);
      --f-orb-ink: #1a2328; --f-orb-sub: #7f6434; --f-orb-badge: rgba(173,138,75,.14);
      --f-fan-tag-bg: rgba(250,247,240,.92); --f-fan-tag-ink: #1a2328; --f-fan-tag-bd: rgba(173,138,75,.45);
      --f-fan-oct-bg: linear-gradient(145deg, rgba(196,158,86,.92), rgba(154,126,76,.62) 55%, rgba(42,91,96,.72));
      --f-stage-bg: radial-gradient(ellipse at 54% 48%, #182128 0%, #0e1419 56%, #090d10 100%);
      --f-npc-stage-bg: radial-gradient(ellipse at 28% 44%, rgba(255,253,247,.98) 0%, #f7f4ec 58%, #efeadf 100%);
      --f-npc-glow: radial-gradient(circle at 34% 48%, rgba(42,91,96,.08) 0%, rgba(173,138,75,.07) 44%, transparent 74%);
      --f-serif: "Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif;
      font-family: var(--f-serif); color: var(--f-ink);
      line-height: 1.5; -webkit-font-smoothing: antialiased;
    }
    #djqln-hud-root {
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; z-index: 9998; pointer-events: none; overflow: visible;
    }
    #djqln-hud-root[data-tone="warm"], #djqln-dock-root[data-tone="warm"] {
      /* 暖笺 · 经典原味古宣（全套温润仿古暖宣手卷质感） */
      color-scheme: light;
      color-scheme: only light;
      forced-color-adjust: none;
      --f-paper: #f3e7cc; --f-paper2: #eadab7; --f-panel: rgba(244,232,205,.96);
      --f-ink: #22190f; --f-soft: #443523; --f-mute: #6b5a42;
      --f-cel: #2b575b; --f-cel-bg: rgba(43,87,91,.10);
      --f-gold: #9d7738; --f-gold-l: rgba(157,119,56,.48); --f-gold-hi: #bd944d;
      --f-red: #9b2f2a; --f-red-bg: rgba(155,47,42,.11);
      --f-line: rgba(38,29,18,.12); --f-hair: rgba(157,119,56,.36);
      --f-dock-bg: linear-gradient(180deg, rgba(244,232,205,.96) 0%, rgba(232,216,180,.98) 100%);
      --f-dock-ink: #261d12; --f-dock-soft: #594730; --f-dock-mute: #806c50;
      --f-dock-realm: #875d22; --f-dock-border: rgba(157,119,56,.52);
      --f-dock-btn-bg: rgba(252,244,224,.76); --f-dock-btn-hover: rgba(157,119,56,.20);
      --f-dock-btn-pri-bg: rgba(155,47,42,.10); --f-dock-btn-pri-ink: #8c2824;
      --f-dock-seal-bg: rgba(155,47,42,.12); --f-dock-seal-ink: #9b2f2a;
      --f-dock-rail: rgba(38,29,18,.18);
      --f-dock-shadow: 0 -4px 18px rgba(42,30,14,.14), inset 0 1px 0 rgba(255,248,230,.85);
      --f-orb-bg: linear-gradient(155deg, rgba(246,234,207,.96) 0%, rgba(233,216,179,.98) 100%);
      --f-orb-ink: #261d12; --f-orb-sub: #7a5822; --f-orb-badge: rgba(157,119,56,.16);
      --f-fan-tag-bg: rgba(244,232,204,.94); --f-fan-tag-ink: #261d12; --f-fan-tag-bd: rgba(157,119,56,.52);
      --f-fan-oct-bg: linear-gradient(145deg, rgba(186,142,68,.95), rgba(140,104,48,.68) 55%, rgba(43,87,91,.68));
      --f-npc-stage-bg: radial-gradient(ellipse at 28% 44%, rgba(249,240,219,.98) 0%, #f3e7cc 58%, #eadab7 100%);
      --f-npc-glow: radial-gradient(circle at 34% 48%, rgba(157,119,56,.12) 0%, rgba(155,47,42,.06) 44%, transparent 74%);
    }
    #djqln-hud-root[data-theme="dark"], #djqln-dock-root[data-theme="dark"],
    #djqln-hud-root[data-tone="night"], #djqln-dock-root[data-tone="night"] {
      /* 玄墨 · 3A 黑金沉浸（100% 复刻概念图深玄墨琉璃金锋） */
      color-scheme: dark;
      forced-color-adjust: none;
      --f-paper: #0d1216; --f-paper2: #131a20; --f-panel: rgba(13,18,22,.96);
      --f-spine: #090d10; --f-spine2: #06090c;
      --f-ink: #ede6d8; --f-soft: #b6b0a3; --f-mute: #7c878e;
      --f-cel: #7bc2c4; --f-cel-bg: rgba(123,194,196,.12);
      --f-gold: #d6b676; --f-gold-l: rgba(214,182,118,.34); --f-gold-hi: #f0d79e;
      --f-red: #d45850; --f-red-bg: rgba(212,88,80,.15);
      --f-line: rgba(237,230,216,.10); --f-hair: rgba(214,182,118,.26);
      --f-dock-bg: linear-gradient(180deg, rgba(16,22,27,.95) 0%, rgba(9,13,17,.98) 100%);
      --f-dock-ink: #efe8da; --f-dock-soft: #a6b0b5; --f-dock-mute: #727e85;
      --f-dock-realm: #e2cfa4; --f-dock-border: rgba(214,182,118,.36);
      --f-dock-btn-bg: rgba(255,255,255,.045); --f-dock-btn-hover: rgba(214,182,118,.18);
      --f-dock-btn-pri-bg: rgba(214,182,118,.10); --f-dock-btn-pri-ink: #f0d79e;
      --f-dock-seal-bg: rgba(120,26,22,.38); --f-dock-seal-ink: #de6f67;
      --f-dock-rail: rgba(255,255,255,.16);
      --f-dock-shadow: 0 -6px 24px rgba(0,0,0,.52), inset 0 1px 0 rgba(214,182,118,.26);
      --f-orb-bg: linear-gradient(155deg, rgba(16,23,29,.95) 0%, rgba(9,13,17,.98) 100%);
      --f-orb-ink: #f3ecde; --f-orb-sub: #d6b676; --f-orb-badge: rgba(214,182,118,.12);
      --f-fan-tag-bg: rgba(12,18,23,.82); --f-fan-tag-ink: #efe7d8; --f-fan-tag-bd: rgba(214,182,118,.32);
      --f-fan-oct-bg: linear-gradient(145deg, rgba(242,218,162,.90), rgba(140,115,72,.52) 55%, rgba(123,194,196,.68));
      --f-npc-stage-bg: radial-gradient(ellipse at 28% 44%, #172028 0%, #0d1216 56%, #080b0f 100%);
      --f-npc-glow: radial-gradient(circle at 34% 48%, rgba(214,182,118,.12) 0%, rgba(123,194,196,.06) 44%, transparent 74%);
    }

    /* 3A 悬墨菱形玉印挂坠（彻底告别胶囊条与纸箱图标：无底板双层冷金菱形玉印 + 竖排流年 + 青玉悬丝，三套皮肤原生适配） */
    .djh-orb {
      appearance: none; -webkit-appearance: none; margin: 0;
      position: fixed; right: 18px; bottom: 112px; z-index: 2147483001; pointer-events: auto;
      display: flex; flex-direction: column; align-items: center; gap: 0;
      padding: 4px; border: none; border-radius: 0 !important;
      background: transparent; color: var(--f-orb-ink);
      cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none;
      transition: transform .2s ease;
    }
    .djh-orb:hover { transform: translateY(-2px); }
    .djh-orb.dragging { cursor: grabbing; opacity: .92; }
    .djh-orb-seal {
      position: relative; width: 52px; height: 52px; display: flex; align-items: center; justify-content: center;
      pointer-events: none;
    }
    .djh-orb-diamond {
      position: absolute; inset: 4px; transform: rotate(45deg);
      border: 1px solid var(--f-gold); background: var(--f-orb-bg);
      backdrop-filter: blur(10px);
      box-shadow: 0 8px 24px rgba(8,14,20,.26), inset 0 0 0 1px rgba(255,255,255,.10);
      transition: border-color .22s, box-shadow .22s, background .25s;
    }
    .djh-orb-diamond-in {
      position: absolute; inset: 9px; transform: rotate(45deg);
      border: 1px solid var(--f-gold-l); pointer-events: none; opacity: .78;
    }
    .djh-orb:hover .djh-orb-diamond {
      border-color: var(--f-gold-hi);
      box-shadow: 0 10px 28px rgba(8,14,20,.34), 0 0 18px var(--f-gold-l);
    }
    .djh-orb-glyph {
      position: relative; z-index: 2; font-size: 12.5px; font-weight: 600;
      letter-spacing: .12em; text-indent: .12em; line-height: 1.15;
      color: var(--f-orb-ink); pointer-events: none;
      writing-mode: vertical-rl; text-orientation: upright;
    }
    .djh-orb-dot {
      position: absolute; top: 7px; right: 7px; z-index: 3;
      width: 5px; height: 5px; border-radius: 50%;
      background: var(--f-red); box-shadow: 0 0 7px var(--f-red); pointer-events: none;
    }
    .djh-orb-cord {
      position: relative; width: 1px; height: 15px; margin-top: -1px; pointer-events: none;
      background: linear-gradient(180deg, var(--f-gold) 0%, var(--f-cel) 100%); opacity: .82;
    }
    .djh-orb-cord::after {
      content: ""; position: absolute; left: 50%; bottom: -2px; width: 5px; height: 5px; border-radius: 50%;
      transform: translateX(-50%); background: var(--f-cel); border: 1px solid var(--f-gold-l);
    }
    .djh-orb-tip {
      position: absolute; right: calc(100% + 10px); top: 12px; transform: translateX(6px);
      padding: 4px 11px; border-radius: 2px; white-space: nowrap; pointer-events: none;
      background: var(--f-fan-tag-bg); color: var(--f-fan-tag-ink);
      border: 1px solid var(--f-fan-tag-bd); backdrop-filter: blur(8px);
      font-size: 11px; letter-spacing: .1em; opacity: 0;
      box-shadow: 0 6px 18px rgba(8,14,20,.20); transition: opacity .18s ease, transform .18s ease;
    }
    .djh-orb:hover .djh-orb-tip { opacity: 1; transform: translateX(0); }
    #djqln-hud-root.is-compact .djh-orb-seal { width: 44px; height: 44px; }
    #djqln-hud-root.is-compact .djh-orb-glyph { font-size: 11px; }
    #djqln-hud-root.is-compact .djh-orb-cord { height: 11px; }
    #djqln-hud-root.is-compact .djh-orb-tip { display: none; }

    /* ── 流年匣全画幅一体式画布（彻底去掉旧侧边书脊，1:1 对标 3A 水墨飞白全幅布局）── */
    .djh-back {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(5,9,13,.76);
      backdrop-filter: blur(10px); z-index: 2147483002; display: none;
      align-items: center; justify-content: center; padding: 16px;
      pointer-events: auto; overflow: hidden;
    }
    .djh-back.open { display: flex; }
    .djh-folio {
      position: relative;
      width: 1120px; max-width: 100%;
      height: 700px; max-height: 100%;
      background: var(--f-paper); border: 1px solid var(--f-gold-l);
      border-radius: 3px !important; overflow: hidden;
      display: flex; flex-direction: column;
      isolation: isolate;
      color-scheme: inherit;
      forced-color-adjust: none;
      box-shadow: 0 36px 96px rgba(2,6,10,.68), inset 0 0 0 1px rgba(214,182,118,.12);
      flex-shrink: 0; color: var(--f-ink);
    }
    .djh-folio::before, .djh-folio::after {
      content: ""; position: absolute; width: 14px; height: 14px; pointer-events: none; z-index: 12;
      border-color: var(--f-gold); border-style: solid; opacity: .72;
    }
    .djh-folio::before { top: 6px; left: 6px; border-width: 1px 0 0 1px; }
    .djh-folio::after { bottom: 6px; right: 6px; border-width: 0 1px 1px 0; }

    /* 全幅水墨飞白双主题底图（玄墨黑金 / 素宣青墨 / 暖笺柔古；亮宣以 multiply 融纸防反色白底白字） */
    .djh-folio-bg {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 54% 50%;
      pointer-events: none; z-index: 0; transition: opacity .3s ease, filter .3s ease;
    }
    .djh-folio-bg.is-dark { opacity: 0; mix-blend-mode: normal; }
    .djh-folio-bg.is-xuan { opacity: .76; mix-blend-mode: multiply; }
    #djqln-hud-root[data-tone="warm"] .djh-folio-bg.is-xuan { filter: sepia(.14) saturate(.94) brightness(.99); opacity: .74; mix-blend-mode: multiply; }
    #djqln-hud-root[data-theme="dark"] .djh-folio-bg.is-dark { opacity: .96; }
    #djqln-hud-root[data-theme="dark"] .djh-folio-bg.is-xuan { opacity: 0; }
    .djh-folio-veil {
      position: absolute; inset: 0; pointer-events: none; z-index: 1;
      background: radial-gradient(ellipse at 52% 48%, rgba(248,245,238,.12) 0%, rgba(247,244,236,.44) 72%, rgba(244,239,229,.72) 100%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-folio-veil {
      background: radial-gradient(ellipse at 52% 48%, rgba(243,231,204,.14) 0%, rgba(240,226,196,.48) 72%, rgba(234,218,183,.78) 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio-veil {
      background: radial-gradient(ellipse at 54% 48%, rgba(10,14,18,.04) 0%, rgba(8,12,16,.38) 70%, rgba(6,9,13,.76) 100%);
    }

    /* 极简单行顶栏（1:1 对标图 2 顶部） */
    .djh-f-top {
      position: relative; z-index: 6; flex-shrink: 0;
      display: flex; align-items: center; justify-content: space-between; gap: 14px;
      padding: 15px 28px 12px;
      background: rgba(247,244,236,.52); backdrop-filter: blur(4px);
      border-bottom: 1px solid var(--f-hair);
    }
    #djqln-hud-root[data-tone="warm"] .djh-f-top { background: rgba(243,231,204,.56); }
    #djqln-hud-root[data-theme="dark"] .djh-f-top { background: rgba(10,14,19,.46); }
    .djh-f-brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .djh-f-brand-title {
      font-size: 13.5px; letter-spacing: .24em; font-weight: 600; color: var(--f-ink);
      padding-bottom: 3px; border-bottom: 1.5px solid var(--f-gold);
    }
    .djh-f-brand-sep { width: 1px; height: 13px; background: var(--f-hair); }
    .djh-f-brand-sub { font-size: 13px; letter-spacing: .18em; color: var(--f-soft); white-space: nowrap; }
    .djh-f-brand-date { font-size: 11px; letter-spacing: .1em; color: var(--f-mute); margin-left: 4px; white-space: nowrap; }
    .djh-sp-foot {
      display: flex; align-items: center; gap: 6px; flex-wrap: nowrap;
    }
    .djh-sp-act {
      appearance: none; cursor: pointer; border: 1px solid var(--f-hair); background: transparent;
      color: var(--f-soft); font-family: var(--f-serif); border-radius: 2px;
      font-size: 11.5px; letter-spacing: .14em; padding: 4px 10px; transition: all .16s; white-space: nowrap;
    }
    .djh-sp-act:hover { color: var(--f-ink); border-color: var(--f-gold); background: rgba(214,182,118,.10); }

    /* 全幅舞台体：左侧透明悬浮竖轨 + 右侧无边界主画布 */
    .djh-f-stage {
      position: relative; z-index: 4; flex: 1; min-height: 0;
      display: grid; grid-template-columns: 112px minmax(0, 1fr); overflow: hidden;
    }
    .djh-spine {
      min-width: 0; background: transparent; display: flex; flex-direction: column;
      justify-content: center; padding: 20px 0 36px 26px; position: relative;
    }
    .djh-nav { display: flex; flex-direction: column; gap: 14px; position: relative; }
    .djh-nav::before {
      content: ""; position: absolute; left: 2px; top: -28px; bottom: -28px; width: 1px;
      background: linear-gradient(180deg, transparent 0%, var(--f-hair) 18%, var(--f-hair) 82%, transparent 100%);
      pointer-events: none;
    }
    .djh-nav-btn {
      position: relative; cursor: pointer; border: none; background: transparent; text-align: left;
      padding: 8px 10px 8px 18px; color: var(--f-mute); font-family: var(--f-serif);
      font-size: 14.5px; letter-spacing: .24em; display: flex; align-items: center; gap: 6px;
      transition: all .2s ease;
    }
    .djh-nav-btn::before {
      content: ""; position: absolute; left: -1px; top: 50%; width: 6px; height: 6px;
      transform: translateY(-50%) rotate(45deg);
      background: var(--f-paper); border: 1px solid var(--f-gold-l); transition: all .2s ease;
    }
    .djh-nav-btn:hover { color: var(--f-ink); }
    .djh-nav-btn.active {
      color: var(--f-ink); font-weight: 600;
      background: linear-gradient(90deg, rgba(214,182,118,.16) 0%, rgba(214,182,118,.02) 78%, transparent 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-nav-btn.active { color: #f6e3b6; }
    .djh-nav-btn.active::before {
      width: 8px; height: 8px; left: -2px;
      background: var(--f-gold); border-color: var(--f-gold-hi);
      box-shadow: 0 0 10px var(--f-gold-l);
    }
    .djh-nav-btn.active::after {
      content: ""; width: 5px; height: 5px; border-radius: 50%; margin-left: 1px;
      background: var(--f-red); box-shadow: 0 0 8px var(--f-red);
    }

    /* 主画布区域（完全透明承接水墨底图） */
    .djh-main {
      min-width: 0; max-width: 100%; height: 100%; overflow-y: auto; overflow-x: hidden;
      padding: 18px 34px 26px 14px; background: transparent;
      display: flex; flex-direction: column;
    }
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

    /* 3A Flowing Ink Vital Bars (Red Ink HP / Gold-Cyan Qi) & Breakthrough Triad Slips */
    .djh-vitals { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-bottom: 18px; }
    .djh-v-lbl { display: flex; justify-content: space-between; align-items: baseline; font-size: 12px; color: var(--f-soft); margin-bottom: 5px; letter-spacing: .14em; }
    .djh-v-lbl span:last-child { font-variant-numeric: tabular-nums; color: var(--f-ink); font-weight: 600; font-size: 11.5px; }
    .djh-v-track { position: relative; height: 8px; background: transparent; overflow: visible; display: flex; align-items: center; }
    .djh-v-track::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: var(--f-line); transform: translateY(-50%); }
    .djh-v-fill { position: relative; height: 3px; border-radius: 99px; transition: width .35s ease; }
    .djh-v-fill::after { content: ""; position: absolute; right: -2px; top: 50%; width: 6px; height: 6px; border-radius: 50%; transform: translateY(-50%); }
    .djh-v-fill.hp { background: linear-gradient(90deg, rgba(142,36,31,.42) 0%, #c8423a 68%, #ff7a6b 100%); box-shadow: 0 0 10px rgba(212,72,62,.52); }
    .djh-v-fill.hp::after { background: #ffb0a4; box-shadow: 0 0 8px #ff6d5e; }
    .djh-v-fill.qi { background: linear-gradient(90deg, rgba(214,182,118,.88) 0%, #7ec9cb 62%, #479ea3 100%); box-shadow: 0 0 10px rgba(123,194,196,.48); }
    .djh-v-fill.qi::after { background: #d6f5f6; box-shadow: 0 0 8px #7bc2c4; }
    .djh-v-fill.gold { background: linear-gradient(90deg, rgba(184,148,79,.45) 0%, #d6b676 75%, #f5dfb0 100%); box-shadow: 0 0 8px rgba(214,182,118,.45); }
    .djh-v-fill.gold::after { background: #f8e8c2; box-shadow: 0 0 8px #d6b676; }

    /* Breakthrough 3-Lock Slips (Aligned with v1.1.6 3-task substage progression) */
    .djh-bt-triad { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 10px 0 16px; }
    .djh-bt-slip {
      position: relative; padding: 13px 14px 12px; border: 1px solid var(--f-line);
      background: linear-gradient(180deg, rgba(214,182,118,.04) 0%, transparent 100%);
      display: flex; flex-direction: column; gap: 7px; transition: border-color .2s;
    }
    .djh-bt-slip.done { border-color: var(--f-gold-l); background: linear-gradient(180deg, rgba(214,182,118,.11) 0%, rgba(214,182,118,.02) 100%); }
    .djh-bt-slip-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    .djh-bt-type { font-size: 13px; font-weight: 600; letter-spacing: .2em; color: var(--f-ink); }
    .djh-bt-seal {
      font-size: 10.5px; letter-spacing: .16em; text-indent: .16em; padding: 1px 6px;
      border: 1px solid var(--f-line); color: var(--f-mute); border-radius: 2px;
    }
    .djh-bt-slip.done .djh-bt-seal { border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg); font-weight: 600; }
    .djh-bt-desc { font-size: 12px; color: var(--f-soft); line-height: 1.7; }
    #djqln-hud-root.is-compact .djh-bt-triad, #djqln-hud-root.is-narrow .djh-bt-triad { grid-template-columns: 1fr; }

    /* ── 流年匣 · 研武全画幅星轨舞台（透明铺在真实水墨飞白底图上，三套皮肤全适配）── */
    .djh-star-stage {
      position: relative; flex: 1; min-height: 520px; display: flex; flex-direction: column;
      justify-content: space-between; background: transparent; border: none; padding: 2px 0 4px;
    }
    .djh-star-bar {
      position: relative; z-index: 4; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 8px 14px; padding-bottom: 10px;
    }
    .djh-art-tabs { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
    .djh-art-pill {
      appearance: none; cursor: pointer; padding: 3px 2px 5px; border: none; border-bottom: 1.5px solid transparent;
      background: transparent; color: var(--f-mute); font-family: var(--f-serif);
      font-size: 13px; letter-spacing: .12em; transition: all .18s;
    }
    .djh-art-pill:hover { color: var(--f-ink); }
    .djh-art-pill.on {
      color: var(--f-ink); border-bottom-color: var(--f-gold); font-weight: 600;
    }
    #djqln-hud-root[data-theme="dark"] .djh-art-pill.on { color: #f6e1b2; }
    .djh-wuji-meter { display: inline-flex; align-items: center; gap: 14px; font-size: 12px; color: var(--f-soft); letter-spacing: .1em; }
    .djh-wuji-num { color: var(--f-gold); font-weight: 700; font-size: 15px; }
    #djqln-hud-root[data-theme="dark"] .djh-wuji-num { color: #f4d898; }
    .djh-pity-dots { display: inline-flex; align-items: center; gap: 4px; }
    .djh-pity-dot { width: 6px; height: 6px; border-radius: 50%; border: 1px solid var(--f-cel); background: transparent; opacity: .55; }
    .djh-pity-dot.on { background: var(--f-cel); opacity: 1; box-shadow: 0 0 6px var(--f-cel); }

    .djh-star-canvas {
      position: relative; flex: 1; min-height: 410px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .djh-star-meta {
      position: absolute; top: 14px; left: 8px; z-index: 4;
      border-left: 1.5px solid var(--f-gold-l); padding-left: 12px;
      font-size: 12px; line-height: 1.9; color: var(--f-soft); letter-spacing: .1em; pointer-events: none;
    }
    .djh-star-meta b { color: var(--f-ink); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-star-meta b { color: #f4e6c8; }
    .djh-star-svg { width: 100%; height: 340px; display: block; overflow: visible; margin: auto 0; }
    .djh-star-bottom {
      position: relative; z-index: 5; display: flex; align-items: flex-end; justify-content: space-between;
      gap: 16px; flex-wrap: wrap; margin-top: auto;
    }
    .djh-star-foot-note {
      display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--f-soft); letter-spacing: .08em;
    }
    .djh-star-card {
      width: min(350px, 100%); padding: 15px 18px 14px; border-radius: 2px;
      border: 1px solid var(--f-hair);
      background: rgba(248,245,238,.78); backdrop-filter: blur(10px);
      box-shadow: 0 12px 32px rgba(16,24,30,.12);
      display: flex; flex-direction: column; gap: 10px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-star-card { background: rgba(242,229,200,.82); }
    #djqln-hud-root[data-theme="dark"] .djh-star-card {
      background: rgba(12,17,22,.78); border-color: rgba(214,182,118,.26);
      box-shadow: 0 14px 36px rgba(0,0,0,.52);
    }
    .djh-star-card h4 { margin: 0; font-size: 15.5px; font-weight: 600; letter-spacing: .18em; color: var(--f-ink); }
    .djh-star-card p { margin: 0; font-size: 12px; line-height: 1.72; color: var(--f-soft); }
    .djh-star-card-acts { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    .djh-seal-action {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 10px;
      padding: 6px 14px 6px 8px; border: 1px solid rgba(186,62,56,.68);
      background: var(--f-red-bg); color: var(--f-ink); font-family: var(--f-serif);
      border-radius: 2px; transition: all .2s;
    }
    #djqln-hud-root[data-theme="dark"] .djh-seal-action {
      background: linear-gradient(135deg, rgba(169,50,44,.26) 0%, rgba(24,12,12,.86) 100%);
      color: #f6e9d5;
    }
    .djh-seal-action:hover:not(:disabled) { border-color: var(--f-red); box-shadow: 0 0 18px rgba(212,88,80,.32); transform: translateY(-1px); }
    .djh-seal-action:disabled { opacity: .44; cursor: not-allowed; border-color: var(--f-line); background: transparent; }
    .djh-seal-chop {
      display: inline-grid; grid-template-columns: 1fr 1fr; place-items: center;
      width: 32px; height: 32px; border: 1.3px solid var(--f-red); border-radius: 2px;
      color: var(--f-red); font-size: 10.5px; line-height: 1.02; font-weight: 700;
      box-shadow: inset 0 0 0 1px rgba(186,62,56,.22);
    }
    .djh-seal-action-txt { display: flex; flex-direction: column; text-align: left; gap: 1px; }
    .djh-seal-action-txt strong { font-size: 13px; letter-spacing: .16em; }
    .djh-seal-action-txt span { font-size: 10.5px; letter-spacing: .08em; color: var(--f-gold); }
    .djh-craft-panel {
      position: relative; z-index: 6; margin-top: 12px; padding: 14px 18px;
      border: 1px solid var(--f-hair); border-radius: 3px;
      background: rgba(248,245,238,.88); backdrop-filter: blur(10px);
    }
    #djqln-hud-root[data-tone="warm"] .djh-craft-panel { background: rgba(243,231,204,.90); }
    #djqln-hud-root[data-theme="dark"] .djh-craft-panel { background: rgba(13,18,24,.90); }
    #djqln-hud-root.is-compact .djh-star-meta { position: static; margin-bottom: 6px; }
    #djqln-hud-root.is-compact .djh-star-svg { height: 220px; }
    #djqln-hud-root.is-compact .djh-star-card { width: 100%; }

    .djh-row {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 11px 0; border-bottom: 1px solid var(--f-line); font-size: 13px;
    }
    .djh-row:last-child { border-bottom: none; }
    .djh-sched-main { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .djh-sched-sub { font-size: 11.5px; color: var(--f-mute); letter-spacing: .06em; }
    .djh-sched-tip { font-size: 11.5px; color: var(--f-mute); line-height: 1.7; margin: -4px 0 6px; }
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

    /* 题签式批注：无底色、无色块；行首一枚小印签 + 正文，行间以细线相隔 */
    .djh-note-bar {
      padding: 11px 0; border: none; border-bottom: 1px solid var(--f-line); background: none;
      font-size: 12.5px; line-height: 1.9; color: var(--f-soft); margin: 0;
    }
    .djh-note-bar > strong:first-child {
      display: inline-block; margin-right: 10px; padding: 0 7px; line-height: 1.55;
      font-size: 11px; font-weight: 600; letter-spacing: .2em; text-indent: .2em;
      color: var(--f-cel); border: 1px solid currentColor; border-radius: 2px; vertical-align: 1px;
    }
    .djh-note-bar.red > strong:first-child { color: var(--f-red); }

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
      padding: 9px 0; border-bottom: 1px solid var(--f-line); font-size: 12.5px; align-items: baseline;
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
    .djh-npc-acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .djh-npc-act { font: inherit; font-size: 11px; letter-spacing: .06em; padding: 3px 9px; min-height: 28px; cursor: pointer; color: var(--f-soft); background: transparent; border: 1px solid var(--f-gold-l); border-radius: 3px; }
    .djh-npc-act:hover:not(:disabled) { color: var(--f-ink); border-color: var(--f-cel); }
    .djh-npc-act:disabled { opacity: .35; cursor: default; }
    .djh-npc-act.danger { margin-left: auto; color: var(--f-red); }
    .djh-npc-act.danger.armed { background: var(--f-red); color: #fff; border-color: var(--f-red); }
    .djh-npc-detail {
      margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--f-line);
      display: flex; flex-direction: column; gap: 10px; font-size: 12.5px;
    }
    .djh-npc-meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px 16px; }
    .djh-npc-kv { display: flex; flex-direction: column; gap: 2px; padding: 7px 10px; border-left: 2px solid var(--f-gold-l); background: var(--f-paper); }
    .djh-npc-kv span { font-size: 10.5px; color: var(--f-mute); letter-spacing: .14em; }
    .djh-npc-kv b { font-size: 12.5px; font-weight: 600; color: var(--f-ink); line-height: 1.5; }
    .djh-thought-box { padding: 10px 0 0; border-top: 1px solid var(--f-line); }
    .djh-th-lbl { display: inline-flex; align-items: center; gap: 10px; }
    .djh-th-seal {
      font-style: normal; font-size: 10.5px; font-weight: 600; letter-spacing: .2em; text-indent: .2em;
      padding: 0 6px; line-height: 1.5; border: 1px solid var(--f-mute); border-radius: 2px; color: var(--f-mute);
      transition: color .18s, border-color .18s;
    }
    .djh-thought-btn:hover .djh-th-seal, .djh-thought-btn.open .djh-th-seal { color: var(--f-red); border-color: var(--f-red); }
    .djh-th-act { display: inline-flex; align-items: center; gap: 7px; letter-spacing: .2em; }
    .djh-th-act::after {
      content: ""; width: 5px; height: 5px; margin-top: -3px;
      border-right: 1.3px solid currentColor; border-bottom: 1.3px solid currentColor; transform: rotate(45deg);
      transition: transform .2s, margin .2s;
    }
    .djh-thought-btn.open .djh-th-act::after { transform: rotate(225deg); margin-top: 3px; }
    .djh-thought-btn {
      appearance: none; cursor: pointer; width: 100%; text-align: left; border: none;
      background: transparent; color: var(--f-mute); font-family: var(--f-serif);
      font-size: 12px; letter-spacing: .14em; display: flex; align-items: center; justify-content: space-between; padding: 2px 0;
      transition: color .18s;
    }
    .djh-thought-btn:hover { color: var(--f-cel); }
    .djh-thought-txt {
      margin-top: 6px; padding: 6px 2px 2px; letter-spacing: .04em;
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

    /* Map (flex-shrink:0 彻底杜绝被 flexbox 压扁；去框融合淡墨宋画 + 宣纸直书州名) */
    .djh-map-stage {
      position: relative; flex-shrink: 0; width: 100%; aspect-ratio: 16 / 9; min-height: 360px;
      overflow: hidden; border: none; border-radius: 6px;
      background: transparent; margin-bottom: 18px;
      box-shadow: none;
    }
    .djh-map-bg {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .95;
      transition: filter .25s ease;
      -webkit-mask-image: radial-gradient(ellipse 96% 94% at 50% 50%, #000 78%, rgba(0,0,0,.62) 92%, transparent 100%);
      mask-image: radial-gradient(ellipse 96% 94% at 50% 50%, #000 78%, rgba(0,0,0,.62) 92%, transparent 100%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-map-bg { filter: sepia(.22) contrast(1.03); }
    #djqln-hud-root[data-theme="dark"] .djh-map-bg { filter: invert(.90) hue-rotate(180deg) brightness(.84) contrast(1.08); }
    .djh-pin {
      position: absolute; transform: translate(-50%,-50%);
      display: inline-flex; align-items: center; gap: 6px;
      appearance: none; -webkit-appearance: none; cursor: pointer;
      background: transparent; border: none; border-radius: 0; box-shadow: none; outline: none;
      padding: 4px 6px; margin: 0; white-space: nowrap;
      font-family: "ZCOOL XiaoWei","LXGW WenKai Screen","STKaiti","KaiTi","Noto Serif SC",serif;
      font-size: 16px; font-weight: 600; letter-spacing: .24em; line-height: 1.25;
      color: #1c262c;
      text-shadow: 0 0 8px rgba(247,244,236,.96), 0 0 16px rgba(247,244,236,.88), 0 1px 2px rgba(247,244,236,.94);
      transition: color .18s ease, transform .18s ease, text-shadow .18s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-pin {
      color: #2b2013;
      text-shadow: 0 0 8px rgba(243,231,204,.96), 0 0 16px rgba(243,231,204,.88), 0 1px 2px rgba(243,231,204,.94);
    }
    #djqln-hud-root[data-theme="dark"] .djh-pin {
      color: #e8dec9;
      text-shadow: 0 0 9px rgba(10,14,18,.96), 0 0 18px rgba(10,14,18,.88), 0 1px 2px rgba(0,0,0,.95);
    }
    .djh-pin:hover { color: var(--f-cel); transform: translate(-50%,-55%) scale(1.06); }
    #djqln-hud-root[data-tone="warm"] .djh-pin:hover { color: #7a5620; }
    #djqln-hud-root[data-theme="dark"] .djh-pin:hover { color: #f0d79e; }
    .djh-pin.here,
    .djh-pin.here:hover {
      color: #a9322c; background: transparent; border: none; box-shadow: none;
    }
    #djqln-hud-root[data-theme="dark"] .djh-pin.here,
    #djqln-hud-root[data-theme="dark"] .djh-pin.here:hover { color: #e0635a; }
    .djh-pin-dot {
      display: inline-block; flex-shrink: 0;
      width: 6px; height: 6px;
      background: #a9322c;
      transform: rotate(45deg);
      box-shadow: 0 0 0 2.5px rgba(247,244,236,.78), 0 0 8px rgba(169,50,44,.42);
    }
    #djqln-hud-root[data-tone="warm"] .djh-pin-dot {
      box-shadow: 0 0 0 2.5px rgba(243,231,204,.82), 0 0 8px rgba(169,50,44,.42);
    }
    #djqln-hud-root[data-theme="dark"] .djh-pin-dot {
      background: #e0635a;
      box-shadow: 0 0 0 2.5px rgba(13,18,22,.82), 0 0 10px rgba(224,99,90,.55);
    }
    .djh-pin.sel,
    .djh-pin.sel:hover {
      color: #215358; background: transparent; border: none; box-shadow: none;
    }
    .djh-pin.sel::after {
      content: ""; position: absolute; left: 10%; right: 10%; bottom: 0; height: 1.5px; pointer-events: none;
      background: linear-gradient(90deg, transparent 0%, #215358 22%, var(--f-gold) 50%, #215358 78%, transparent 100%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-pin.sel,
    #djqln-hud-root[data-tone="warm"] .djh-pin.sel:hover { color: #215358; }
    #djqln-hud-root[data-theme="dark"] .djh-pin.sel,
    #djqln-hud-root[data-theme="dark"] .djh-pin.sel:hover { color: #8ad3d5; }
    #djqln-hud-root[data-theme="dark"] .djh-pin.sel::after {
      background: linear-gradient(90deg, transparent 0%, #8ad3d5 22%, #e6c684 50%, #8ad3d5 78%, transparent 100%);
    }
    .djh-pin-bdg { font-size: 10px; letter-spacing: .08em; color: var(--f-red); font-weight: 600; }

    /* ── 独立创招页（三途分仪：立招 / 束劲 / 证经 · 三主题全适配）── */
    .djh-craft-pillars {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 4px 0 18px;
    }
    .djh-pillar-btn {
      position: relative; appearance: none; cursor: pointer; text-align: left;
      padding: 13px 15px 12px; border-radius: 3px; border: 1px solid var(--f-line);
      background: rgba(248,245,238,.52); backdrop-filter: blur(8px);
      color: var(--f-ink); font-family: var(--f-serif);
      display: flex; align-items: flex-start; gap: 12px; transition: all .2s ease; overflow: hidden;
    }
    #djqln-hud-root[data-tone="warm"] .djh-pillar-btn { background: rgba(243,231,204,.58); }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-btn { background: rgba(14,19,25,.64); border-color: rgba(214,182,118,.18); }
    .djh-pillar-btn::after {
      content: ""; position: absolute; left: 0; right: 0; top: 0; height: 2px; opacity: 0; transition: opacity .2s;
      background: linear-gradient(90deg, transparent, var(--f-gold), transparent);
    }
    .djh-pillar-btn:hover { border-color: var(--f-gold-l); transform: translateY(-1px); }
    .djh-pillar-btn.on { border-color: var(--f-gold); background: rgba(214,182,118,.14); box-shadow: 0 8px 24px rgba(16,24,30,.08); }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-btn.on { background: linear-gradient(150deg, rgba(214,182,118,.18) 0%, rgba(14,19,25,.88) 100%); box-shadow: 0 10px 28px rgba(0,0,0,.42); }
    .djh-pillar-btn.on::after { opacity: 1; }
    .djh-pillar-btn.yj.on { border-color: var(--f-cel); }
    .djh-pillar-btn.yj.on::after { background: linear-gradient(90deg, transparent, var(--f-cel), transparent); }
    .djh-pillar-btn.xj.on { border-color: var(--f-red); }
    .djh-pillar-btn.xj.on::after { background: linear-gradient(90deg, transparent, var(--f-red), var(--f-gold), transparent); }
    .djh-pillar-seal {
      flex-shrink: 0; width: 34px; height: 34px; border-radius: 2px;
      border: 1px solid var(--f-gold-l); color: var(--f-gold);
      display: grid; place-items: center; font-size: 13px; font-weight: 700; letter-spacing: .04em;
      background: rgba(214,182,118,.08);
    }
    .djh-pillar-btn.yj .djh-pillar-seal { border-color: var(--f-cel); color: var(--f-cel); background: rgba(42,91,96,.08); }
    .djh-pillar-btn.xj .djh-pillar-seal { border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg); }
    .djh-pillar-copy { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
    .djh-pillar-copy strong { font-size: 14px; letter-spacing: .16em; color: var(--f-ink); }
    .djh-pillar-copy span { font-size: 11px; color: var(--f-soft); line-height: 1.5; }
    .djh-pillar-copy em { font-style: normal; font-size: 11px; color: var(--f-red); font-weight: 600; letter-spacing: .06em; }
    .djh-pillar-btn.yj .djh-pillar-copy em { color: var(--f-cel); }

    .djh-craft-tiers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 16px; }
    .djh-tier-card {
      position: relative; appearance: none; cursor: pointer; text-align: left; padding: 12px 14px; border-radius: 3px;
      border: 1px solid var(--f-line); background: rgba(248,245,238,.52); backdrop-filter: blur(6px);
      color: var(--f-ink); font-family: var(--f-serif); display: flex; flex-direction: column; gap: 4px; transition: all .18s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-tier-card { background: rgba(243,231,204,.55); }
    #djqln-hud-root[data-theme="dark"] .djh-tier-card { background: rgba(14,19,25,.62); }
    .djh-tier-card:hover { border-color: var(--f-gold-l); transform: translateY(-1px); }
    .djh-tier-card.on { border-color: var(--f-gold); background: rgba(214,182,118,.15); box-shadow: 0 6px 18px rgba(184,148,79,.16); }
    .djh-tier-card strong { font-size: 14.5px; letter-spacing: .18em; display: flex; align-items: center; justify-content: space-between; }
    .djh-tier-card span { font-size: 11px; color: var(--f-soft); letter-spacing: .06em; }
    .djh-tier-card em { font-style: normal; font-size: 11.5px; color: var(--f-red); font-weight: 600; margin-top: 2px; }

    .djh-craft-split { display: grid; grid-template-columns: minmax(0, 1.32fr) minmax(240px, .88fr); gap: 16px; align-items: stretch; }
    .djh-gate-strip {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 8px; margin-bottom: 14px;
    }
    .djh-gate-pill {
      display: flex; align-items: center; gap: 8px; padding: 8px 11px; border-radius: 3px;
      border: 1px solid var(--f-line); background: rgba(248,245,238,.48); font-size: 11.5px; color: var(--f-soft); line-height: 1.45;
    }
    #djqln-hud-root[data-tone="warm"] .djh-gate-pill { background: rgba(243,231,204,.54); }
    #djqln-hud-root[data-theme="dark"] .djh-gate-pill { background: rgba(14,19,25,.62); }
    .djh-gate-pill.ok { border-color: var(--f-cel); color: var(--f-ink); background: rgba(42,91,96,.09); }
    #djqln-hud-root[data-theme="dark"] .djh-gate-pill.ok { background: rgba(123,194,196,.12); }
    .djh-gate-mark {
      flex-shrink: 0; width: 16px; height: 16px; border-radius: 2px; display: grid; place-items: center;
      font-size: 10px; font-weight: 700; border: 1px solid var(--f-line); color: var(--f-mute);
    }
    .djh-gate-pill.ok .djh-gate-mark { border-color: var(--f-cel); background: var(--f-cel); color: #faf6ec; }

    .djh-chip-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
    .djh-chip {
      appearance: none; cursor: pointer; padding: 4px 10px; border-radius: 2px;
      border: 1px solid var(--f-line); background: transparent; color: var(--f-soft);
      font-family: var(--f-serif); font-size: 12px; letter-spacing: .1em; transition: all .15s;
    }
    .djh-chip:hover { border-color: var(--f-gold-l); color: var(--f-ink); }
    .djh-chip.on { border-color: var(--f-gold); background: rgba(214,182,118,.18); color: var(--f-ink); font-weight: 600; }
    .djh-chip.cel.on { border-color: var(--f-cel); background: rgba(42,91,96,.15); color: var(--f-cel); }
    .djh-chip.red.on { border-color: var(--f-red); background: var(--f-red-bg); color: var(--f-red); }
    #djqln-hud-root[data-theme="dark"] .djh-chip.on { color: #f6e1b2; }
    #djqln-hud-root[data-theme="dark"] .djh-chip.cel.on { color: #8ad3d5; }

    .djh-draft-scroll {
      position: relative; padding: 18px 18px 16px; border-radius: 3px;
      border: 1px solid var(--f-hair); background: rgba(248,245,238,.78); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; justify-content: space-between; gap: 12px; overflow: hidden;
    }
    #djqln-hud-root[data-tone="warm"] .djh-draft-scroll { background: rgba(242,229,200,.82); }
    #djqln-hud-root[data-theme="dark"] .djh-draft-scroll { background: rgba(12,17,23,.82); border-color: rgba(214,182,118,.26); }
    .djh-draft-scroll::before {
      content: ""; position: absolute; inset: 5px; border: 1px solid var(--f-line); pointer-events: none; opacity: .55;
    }
    .djh-draft-scroll.yj { border-color: rgba(42,91,96,.42); }
    #djqln-hud-root[data-theme="dark"] .djh-draft-scroll.yj { border-color: rgba(123,194,196,.36); }
    .djh-draft-scroll.xj { border-color: rgba(186,62,56,.46); box-shadow: inset 0 0 36px rgba(186,62,56,.06); }
    .djh-draft-top { position: relative; z-index: 1; display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
    .djh-draft-title { font-size: 19px; font-weight: 600; letter-spacing: .2em; color: var(--f-ink); line-height: 1.35; }
    .djh-draft-sub { font-size: 11.5px; color: var(--f-cel); letter-spacing: .12em; margin-top: 3px; }
    .djh-draft-body { position: relative; z-index: 1; font-size: 12px; color: var(--f-soft); line-height: 1.8; display: flex; flex-direction: column; gap: 8px; }
    .djh-draft-kv { padding: 7px 10px; border-left: 2px solid var(--f-gold-l); background: rgba(214,182,118,.06); }
    .djh-draft-kv.red { border-left-color: var(--f-red); background: var(--f-red-bg); }
    .djh-draft-kv.cel { border-left-color: var(--f-cel); background: rgba(42,91,96,.07); }
    .djh-draft-kv b { display: block; font-size: 10.5px; letter-spacing: .16em; color: var(--f-mute); margin-bottom: 2px; font-weight: 600; }
    .djh-emblem-svg { width: 100%; height: 86px; display: block; opacity: .92; }
    .djh-xj-flaw-box {
      padding: 11px 12px; border: 1px dashed rgba(186,62,56,.52); border-radius: 3px;
      background: var(--f-red-bg); margin-top: 10px;
    }

    /* ── 开宗立派 · 悬匾山门与堂口图谱 ── */
    .djh-plaque-stage {
      position: relative; border-radius: 4px; overflow: hidden; min-height: 146px;
      border: 1px solid var(--f-hair); margin-bottom: 16px;
      display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 18px 22px; flex-wrap: wrap;
      background: linear-gradient(135deg, rgba(24,34,40,.92) 0%, rgba(16,22,27,.86) 100%);
    }
    .djh-plaque-stage > img {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .48; pointer-events: none;
    }
    .djh-plaque-stage::after {
      content: ""; position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(90deg, rgba(12,17,22,.82) 0%, rgba(12,17,22,.46) 58%, rgba(12,17,22,.78) 100%);
    }
    .djh-plaque-board {
      position: relative; z-index: 2; padding: 12px 24px 11px; border-radius: 2px;
      border: 1.5px solid rgba(214,182,118,.78);
      background: linear-gradient(180deg, rgba(24,18,15,.92) 0%, rgba(14,11,10,.96) 100%);
      box-shadow: inset 0 0 0 3px rgba(24,18,15,.9), inset 0 0 0 4px rgba(214,182,118,.34), 0 10px 28px rgba(0,0,0,.45);
      display: flex; align-items: center; gap: 14px;
    }
    .djh-plaque-name {
      font-family: "ZCOOL XiaoWei","LXGW WenKai Screen","STKaiti","KaiTi","Noto Serif SC",serif;
      font-size: 24px; font-weight: 600; letter-spacing: .28em; color: #f6dfaa;
      text-shadow: 0 2px 10px rgba(214,182,118,.28);
    }
    .djh-plaque-seal {
      width: 24px; height: 24px; border: 1px solid #d45850; color: #e86c64; border-radius: 2px;
      display: grid; place-items: center; font-size: 10px; font-weight: 700; line-height: 1;
      background: rgba(169,50,44,.22); flex-shrink: 0;
    }
    .djh-plaque-meta { position: relative; z-index: 2; color: #e8dec9; max-width: 420px; }
    .djh-plaque-meta p { margin: 0; font-size: 12px; line-height: 1.75; color: rgba(232,222,201,.84); letter-spacing: .06em; }
    .djh-plaque-meta b { color: #f5dfb0; font-weight: 600; }

    .djh-cmd-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 16px; }
    .djh-cmd-card {
      appearance: none; cursor: pointer; text-align: left; padding: 12px 13px; border-radius: 3px;
      border: 1px solid var(--f-line); background: rgba(248,245,238,.54); backdrop-filter: blur(6px);
      color: var(--f-ink); font-family: var(--f-serif); display: flex; flex-direction: column; gap: 4px; transition: all .18s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-cmd-card { background: rgba(243,231,204,.58); }
    #djqln-hud-root[data-theme="dark"] .djh-cmd-card { background: rgba(14,19,25,.66); }
    .djh-cmd-card:hover:not(:disabled) { border-color: var(--f-gold); transform: translateY(-1px); }
    .djh-cmd-card.red { border-color: rgba(186,62,56,.58); background: var(--f-red-bg); }
    .djh-cmd-card:disabled { opacity: .42; cursor: not-allowed; }
    .djh-cmd-card strong { font-size: 13px; letter-spacing: .12em; color: var(--f-ink); }
    .djh-cmd-card span { font-size: 11px; color: var(--f-soft); line-height: 1.5; }
    .djh-fac-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .djh-fac-card {
      padding: 13px 14px; border-radius: 3px; border: 1px solid var(--f-line);
      background: rgba(248,245,238,.52); backdrop-filter: blur(6px);
      display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-fac-card { background: rgba(243,231,204,.56); }
    #djqln-hud-root[data-theme="dark"] .djh-fac-card { background: rgba(14,19,25,.64); }
    .djh-fac-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .djh-fac-top strong { font-size: 13.5px; letter-spacing: .14em; color: var(--f-ink); }
    .djh-fac-card p { margin: 0; font-size: 11.5px; color: var(--f-soft); line-height: 1.65; }

    /* ── 坊市与瓦市 · 宋版行市坊牌与演武沙盘 ── */
    .djh-bounty-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .djh-bounty-card {
      position: relative; padding: 14px 15px; border-radius: 3px; border: 1px solid var(--f-line);
      border-top: 2px solid var(--f-gold-l);
      background: rgba(248,245,238,.60); backdrop-filter: blur(6px);
      display: flex; flex-direction: column; justify-content: space-between; gap: 10px; transition: border-color .18s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-bounty-card { background: rgba(243,231,204,.64); }
    #djqln-hud-root[data-theme="dark"] .djh-bounty-card { background: rgba(14,19,25,.70); }
    .djh-bounty-card:hover { border-color: var(--f-gold); }
    .djh-bounty-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
    .djh-bounty-title { font-size: 14px; font-weight: 600; letter-spacing: .12em; color: var(--f-ink); line-height: 1.4; }
    .djh-bounty-desc { font-size: 12px; color: var(--f-soft); line-height: 1.7; }
    .djh-bounty-foot {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding-top: 9px; border-top: 1px solid var(--f-line);
    }
    .djh-goods-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }
    .djh-goods-card {
      padding: 12px 14px; border-radius: 3px; border: 1px solid var(--f-line);
      background: rgba(248,245,238,.56); backdrop-filter: blur(6px);
      display: flex; flex-direction: column; justify-content: space-between; gap: 8px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-goods-card { background: rgba(243,231,204,.60); }
    #djqln-hud-root[data-theme="dark"] .djh-goods-card { background: rgba(14,19,25,.66); }
    .djh-goods-card.owned { border-color: var(--f-cel); }
    .djh-goods-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .djh-goods-head strong { font-size: 13.5px; letter-spacing: .1em; color: var(--f-ink); }
    .djh-goods-price { font-size: 12.5px; font-weight: 600; color: var(--f-gold); font-variant-numeric: tabular-nums; }
    #djqln-hud-root[data-theme="dark"] .djh-goods-price { color: #f4d898; }
    .djh-goods-sub { font-size: 11.5px; color: var(--f-mute); line-height: 1.5; }
    .djh-goods-acts { display: flex; align-items: center; justify-content: flex-end; gap: 6px; padding-top: 6px; border-top: 1px dashed var(--f-line); }

    .djh-casino-tray {
      padding: 16px 18px; border-radius: 4px; border: 1px solid var(--f-hair);
      background: rgba(248,245,238,.66); backdrop-filter: blur(8px);
      display: flex; flex-direction: column; gap: 12px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-casino-tray { background: rgba(243,231,204,.72); }
    #djqln-hud-root[data-theme="dark"] .djh-casino-tray { background: rgba(13,18,24,.78); border-color: rgba(214,182,118,.24); }
    .djh-spar-meter {
      display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px;
      padding: 12px 14px; border-radius: 3px; border: 1px solid var(--f-line); background: rgba(214,182,118,.06);
    }
    .djh-spar-side { display: flex; flex-direction: column; gap: 4px; }
    .djh-spar-side.right { text-align: right; }
    .djh-spar-side b { font-size: 15px; letter-spacing: .12em; color: var(--f-ink); }
    .djh-spar-side span { font-size: 11px; color: var(--f-soft); }
    .djh-spar-vs {
      width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--f-gold-l);
      display: grid; place-items: center; font-size: 11px; font-weight: 700; color: var(--f-gold);
    }

    #djqln-hud-root.is-compact .djh-craft-pillars,
    #djqln-hud-root.is-compact .djh-craft-split,
    #djqln-hud-root.is-compact .djh-bounty-grid,
    #djqln-hud-root.is-compact .djh-goods-grid,
    #djqln-hud-root.is-compact .djh-fac-grid { grid-template-columns: minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-craft-tiers { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    #djqln-hud-root.is-compact .djh-map-stage { min-height: 220px; }
    #djqln-hud-root.is-compact .djh-pin { font-size: 13px; letter-spacing: .16em; padding: 3px 4px; gap: 4px; }
    #djqln-hud-root.is-compact .djh-pin-dot { width: 5px; height: 5px; }
    @media (max-width: 640px) {
      .djh-craft-pillars, .djh-craft-split, .djh-bounty-grid, .djh-goods-grid, .djh-fac-grid { grid-template-columns: minmax(0, 1fr); }
      .djh-craft-tiers { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .djh-map-stage { min-height: 220px; }
      .djh-pin { font-size: 13px; letter-spacing: .16em; padding: 3px 4px; gap: 4px; }
      .djh-pin-dot { width: 5px; height: 5px; }
    }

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
      display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
      padding: 0; gap: 2px; overflow: visible;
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
    #djqln-hud-root.is-compact .djh-orb-seal { width: 44px; height: 44px; }
    #djqln-hud-root.is-compact .djh-orb-glyph { font-size: 11px; }
    #djqln-hud-root.is-compact .djh-orb-cord { height: 11px; }
    #djqln-hud-root.is-compact .djh-orb-tip { display: none; }
    #djqln-hud-root.is-compact .djh-drawer-back { align-items: flex-end; justify-content: center; }
    #djqln-hud-root.is-compact .djh-drawer {
      border-radius: 14px 14px 0 0 !important; border-left: none; border-right: none; border-bottom: none;
    }
    #djqln-hud-root.is-compact .djh-dr-head { padding: 6px 10px 10px; gap: 8px; min-width: 0; max-width: 100%; }
    #djqln-hud-root.is-compact .djh-dr-tabs {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
      width: 100%; gap: 5px; overflow: visible;
    }
    #djqln-hud-root.is-compact .djh-dr-tab {
      width: 100%; text-align: center; padding: 7px 2px; font-size: 12px;
      letter-spacing: .04em; min-height: 36px; overflow: hidden; text-overflow: ellipsis;
    }
    #djqln-hud-root.is-compact .djh-dr-acts {
      display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
      width: 100%; gap: 4px; padding-bottom: 4px;
    }
    #djqln-hud-root.is-compact .djh-dr-acts .djh-sp-act,
    #djqln-hud-root.is-compact .djh-dr-acts .djh-btn {
      width: 100%; text-align: center; padding: 5px 2px; font-size: 11px; letter-spacing: .04em; min-height: 30px;
    }
    #djqln-hud-root.is-compact .djh-row { flex-wrap: wrap; gap: 8px 10px; }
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
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
        padding: 0; gap: 2px; overflow: visible;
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
      .djh-orb-seal { width: 44px; height: 44px; }
      .djh-orb-glyph { font-size: 11px; }
      .djh-orb-cord { height: 11px; }
      .djh-orb-tip { display: none; }
    }

    /* Bottom Status Dock (3A Obsidian Strip: Vermilion Seal + Flowing Red-Ink HP & Gold-Cyan Qi + Casket Trigger) */
    .djh-dock-wrap {
      position: fixed; left: 50%; bottom: max(10px, env(safe-area-inset-bottom, 0px)); transform: translateX(-50%);
      z-index: 2147483001; pointer-events: auto;
      width: min(96vw, 980px);
      display: flex; align-items: center; justify-content: center;
    }
    .djh-dock {
      position: relative;
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: nowrap;
      width: 100%; min-height: 44px;
      padding: 5px 14px 5px 14px;
      border-radius: 4px !important;
      background: var(--f-dock-bg);
      backdrop-filter: blur(10px);
      border: 1px solid var(--f-dock-border);
      box-shadow: var(--f-dock-shadow);
      color: var(--f-dock-ink); cursor: pointer; user-select: none; touch-action: manipulation;
      transition: background .25s ease, color .25s ease, border-color .2s ease;
      overflow: hidden;
    }
    .djh-dock::before {
      content: ""; position: absolute; left: 0; right: 0; top: 0; height: 1px; pointer-events: none; z-index: 3;
      background: linear-gradient(90deg, transparent 0%, rgba(214,182,118,.58) 18%, rgba(214,182,118,.58) 82%, transparent 100%);
    }
    .djh-dock-bg, .djh-dock-veil { display: none; }
    .djh-dock:hover { border-color: rgba(214,182,118,.62); }
    .djh-dock-left, .djh-dock-right { position: relative; z-index: 2; }
    .djh-dock-left { display: flex; align-items: center; gap: 11px; min-width: 0; flex: 1; overflow: hidden; }
    .djh-dock-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
    .djh-dock-seal {
      display: inline-grid; grid-template-columns: 1fr 1fr; place-items: center;
      width: 24px; height: 24px; flex-shrink: 0; border-radius: 2px;
      border: 1px solid var(--f-dock-seal-ink); background: var(--f-dock-seal-bg);
      color: var(--f-dock-seal-ink); font-size: 9px; line-height: 1; font-weight: 700;
      box-shadow: inset 0 0 0 1px rgba(196,74,66,.18);
    }
    .djh-dock-identity { display: inline-flex; align-items: baseline; gap: 5px; white-space: nowrap; }
    .djh-dock-name { font-size: 13.5px; font-weight: 600; letter-spacing: .12em; color: var(--f-dock-ink); }
    .djh-dock-dot { color: var(--f-gold); font-size: 11px; opacity: .75; }
    .djh-dock-realm { font-size: 12.5px; font-weight: 600; letter-spacing: .08em; color: var(--f-dock-realm); white-space: nowrap; }
    .djh-dock-sep { width: 1px; height: 15px; background: var(--f-dock-border); flex-shrink: 0; }
    .djh-dock-bars { display: inline-flex; align-items: center; gap: 14px; }
    .djh-dock-bar { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; letter-spacing: .1em; color: var(--f-dock-soft); white-space: nowrap; }
    .djh-dock-bar b { color: var(--f-dock-ink); font-weight: 500; font-size: 11px; font-variant-numeric: tabular-nums; opacity: .82; }
    .djh-dock-flow { position: relative; display: inline-block; width: 92px; height: 18px; vertical-align: middle; flex-shrink: 0; }
    .djh-dock-flow svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; overflow: visible; }
    .djh-dock-flow .djh-rail-line { stroke: var(--f-dock-rail); }
    .djh-dock-flow-clip { position: absolute; inset: 0; overflow: hidden; transition: width .35s ease; }
    .djh-dock-flow-clip svg { width: 92px; height: 18px; }
    .djh-dock-plot {
      font-size: 11px; padding: 1px 8px; border-radius: 2px; white-space: nowrap;
      border: 1px solid var(--f-cel); color: var(--f-cel); background: var(--f-cel-bg);
      max-width: 140px; overflow: hidden; text-overflow: ellipsis; letter-spacing: .08em;
    }
    .djh-dock-plot.active { border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg); font-weight: 600; }
    .djh-dock-loc { font-size: 11.5px; color: var(--f-dock-mute); white-space: nowrap; letter-spacing: .06em; }
    .djh-dock-btn {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
      border: 1px solid var(--f-dock-border);
      background: var(--f-dock-btn-bg); color: var(--f-dock-ink); border-radius: 3px;
      padding: 4px 10px; font-family: var(--f-serif); font-size: 11.5px; letter-spacing: .1em; white-space: nowrap;
      min-height: 28px; transition: all .16s;
    }
    .djh-dock-btn:hover { background: var(--f-dock-btn-hover); border-color: var(--f-gold); color: var(--f-dock-ink); }
    .djh-dock-btn.primary { border-color: var(--f-gold); color: var(--f-dock-btn-pri-ink); background: var(--f-dock-btn-pri-bg); font-weight: 600; }
    .djh-dock-btn.primary:hover { filter: brightness(1.06); }
    .djh-dock-btn svg { width: 14px; height: 14px; flex-shrink: 0; }
    .djh-dock-mini {
      display: none; appearance: none; cursor: pointer; width: 100%;
      padding: 5px 14px; border-radius: 0 !important;
      background: var(--f-dock-bg); border: none;
      border-top: 1px solid var(--f-dock-border); border-bottom: 1px solid var(--f-dock-border);
      color: var(--f-dock-ink); font-family: var(--f-serif); font-size: 11.5px; letter-spacing: .2em;
      justify-content: center; align-items: center; gap: 8px; min-height: 28px;
      box-shadow: var(--f-dock-shadow); transition: background .25s, color .25s, border-color .25s;
    }
    .djh-dock-mini:hover { color: var(--f-gold); }
    .djh-dock-wrap.collapsed .djh-dock { display: none; }
    .djh-dock-wrap.collapsed .djh-dock-mini { display: flex; }

    @keyframes djhDrawerRise {
      from { transform: translateY(28px); opacity: .76; }
      to { transform: translateY(0); opacity: 1; }
    }
    .djh-drawer-back {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 2147483004;
      background: rgba(5, 9, 13, 0.54); backdrop-filter: blur(5px);
      display: none; align-items: flex-end; justify-content: center; padding: 0;
      pointer-events: auto; overflow: hidden;
    }
    .djh-drawer-back.open { display: flex; }
    .djh-drawer-back.open .djh-drawer { animation: djhDrawerRise .22s cubic-bezier(.22,1,.36,1); }
    .djh-drawer {
      position: relative;
      width: min(1140px, 100%); max-width: 100%; height: min(84vh, 740px); max-height: 92vh;
      background: var(--f-paper); border: 1px solid var(--f-gold-l); border-bottom: none;
      border-radius: 12px 12px 0 0 !important; overflow: hidden;
      display: flex; flex-direction: column; min-width: 0; flex-shrink: 0;
      box-shadow: 0 -18px 56px rgba(2, 6, 10, 0.42), inset 0 1px 0 rgba(214,182,118,.28);
      color: var(--f-ink);
    }
    .djh-drawer::before, .djh-drawer::after {
      content: ""; position: absolute; width: 12px; height: 12px; pointer-events: none; z-index: 12;
      border-color: var(--f-gold); border-style: solid; opacity: .62;
    }
    .djh-drawer::before { top: 8px; left: 10px; border-width: 1px 0 0 1px; }
    .djh-drawer::after { top: 8px; right: 10px; border-width: 1px 1px 0 0; }
    .djh-dr-grab {
      display: flex; align-items: center; justify-content: center;
      padding: 8px 0 2px; cursor: pointer; flex-shrink: 0;
    }
    .djh-dr-grab i {
      display: block; width: 42px; height: 4px; border-radius: 99px;
      background: var(--f-gold-l); opacity: .65; transition: opacity .18s, width .18s;
    }
    .djh-dr-grab:hover i { opacity: 1; width: 56px; }
    .djh-dr-head {
      position: relative; overflow: hidden; flex-shrink: 0;
      display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px;
      padding: 6px 28px 0; background: transparent; border-bottom: 1px solid var(--f-hair);
    }
    .djh-dr-brand {
      font-size: 13.5px; letter-spacing: .24em; font-weight: 600; color: var(--f-soft);
      padding-bottom: 6px; white-space: nowrap;
    }
    .djh-dr-head-bg, .djh-dr-head-veil { display: none; }
    .djh-dr-tabs, .djh-dr-acts { position: relative; z-index: 2; }
    .djh-dr-tabs { display: flex; align-items: stretch; justify-content: center; gap: 6px; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
    .djh-dr-tabs::-webkit-scrollbar { display: none; }
    .djh-dr-tab {
      position: relative; appearance: none; cursor: pointer; border: none; background: transparent;
      color: var(--f-mute); font-family: var(--f-serif); font-size: 14px; letter-spacing: .18em;
      padding: 12px 16px 13px; min-height: 44px; white-space: nowrap; transition: color .18s;
    }
    .djh-dr-tab::before {
      content: ""; position: absolute; right: -3px; top: 34%; bottom: 34%; width: 1px; background: var(--f-line);
    }
    .djh-dr-tab:last-child::before { display: none; }
    .djh-dr-tab:hover { color: var(--f-ink); }
    .djh-dr-tab.active { color: var(--f-ink); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-dr-tab.active { color: #f4e1b6; }
    .djh-dr-tab.active::after {
      content: ""; position: absolute; left: 10px; right: 10px; bottom: 0; height: 2px;
      background: linear-gradient(90deg, transparent, var(--f-gold), transparent);
      box-shadow: 0 0 8px var(--f-gold-l);
    }
    .djh-dr-tab.active .djh-tab-dot { display: inline-block; }
    .djh-tab-dot {
      display: none; width: 5px; height: 5px; border-radius: 50%; margin-left: 5px; vertical-align: super;
      background: var(--f-red); box-shadow: 0 0 6px var(--f-red);
    }
    .djh-dr-acts { display: flex; align-items: center; justify-content: flex-end; gap: 6px; padding-bottom: 6px; }
    .djh-dr-body {
      flex: 1; min-width: 0; max-width: 100%; overflow-y: auto; overflow-x: hidden;
      padding: 20px 32px calc(26px + env(safe-area-inset-bottom, 0px));
      -webkit-overflow-scrolling: touch; display: flex; flex-direction: column;
    }
    .djh-dr-body.is-npc-stage { padding: 0; overflow: hidden; }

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
      display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
      padding: 0; gap: 2px; overflow: visible;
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
    #djqln-hud-root.is-compact .djh-orb-seal { width: 44px; height: 44px; }
    #djqln-hud-root.is-compact .djh-orb-glyph { font-size: 11px; }
    #djqln-hud-root.is-compact .djh-orb-cord { height: 11px; }
    #djqln-hud-root.is-compact .djh-orb-tip { display: none; }
    #djqln-hud-root.is-compact .djh-drawer-back { align-items: flex-end; justify-content: center; }
    #djqln-hud-root.is-compact .djh-drawer {
      border-radius: 14px 14px 0 0 !important; border-left: none; border-right: none; border-bottom: none;
    }
    #djqln-hud-root.is-compact .djh-dr-head { padding: 6px 10px 10px; gap: 8px; min-width: 0; max-width: 100%; }
    #djqln-hud-root.is-compact .djh-dr-tabs {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
      width: 100%; gap: 5px; overflow: visible;
    }
    #djqln-hud-root.is-compact .djh-dr-tab {
      width: 100%; text-align: center; padding: 7px 2px; font-size: 12px;
      letter-spacing: .04em; min-height: 36px; overflow: hidden; text-overflow: ellipsis;
    }
    #djqln-hud-root.is-compact .djh-dr-acts {
      display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
      width: 100%; gap: 4px; padding-bottom: 4px;
    }
    #djqln-hud-root.is-compact .djh-dr-acts .djh-sp-act,
    #djqln-hud-root.is-compact .djh-dr-acts .djh-btn {
      width: 100%; text-align: center; padding: 5px 2px; font-size: 11px; letter-spacing: .04em; min-height: 30px;
    }
    #djqln-hud-root.is-compact .djh-row { flex-wrap: wrap; gap: 8px 10px; }
    #djqln-hud-root.is-compact .djh-dr-body { padding: 14px 12px calc(28px + env(safe-area-inset-bottom, 0px)); }
    #djqln-hud-root.is-compact .djh-sect-copy { max-width: 100%; padding: 12px 14px; }
    #djqln-hud-root.is-compact .djh-form-grid { grid-template-columns: minmax(0, 1fr); }

    @media (max-width: 760px) {
      .djh-dock-wrap { bottom: 0; width: 100%; max-width: 100%; }
      .djh-dock { min-height: 44px; padding: 5px 8px 5px 10px !important; gap: 6px; }
      .djh-dock-left { gap: 7px; }
      .djh-dock-name { font-size: 13px; max-width: 74px; overflow: hidden; text-overflow: ellipsis; }
      .djh-dock-loc, .djh-dock-plot, .djh-dock-sep { display: none; }
      .djh-dock-bars { gap: 8px; }
      .djh-dock-flow { width: 42px; }
      .djh-dock-flow-clip svg { width: 42px; }
      .djh-dock-btn { padding: 4px 8px; font-size: 11.5px; min-height: 28px; touch-action: manipulation; }
      .djh-drawer-back { align-items: flex-end; justify-content: center; bottom: 0 !important; }
      .djh-drawer {
        width: 100%; max-width: 100%; height: 92vh; max-height: 94vh !important;
        border-radius: 14px 14px 0 0 !important; border-left: none; border-right: none; border-bottom: none;
      }
      .djh-dr-head { padding: 4px 10px 6px; gap: 6px; min-width: 0; max-width: 100%; }
      .djh-dr-tabs {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
        width: 100%; gap: 2px; overflow: visible;
      }
      .djh-dr-tab {
        width: 100%; text-align: center; padding: 8px 2px 9px; font-size: 12px;
        letter-spacing: .04em; min-height: 36px; overflow: hidden; text-overflow: ellipsis;
      }
      .djh-dr-acts {
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr));
        width: 100%; gap: 4px; padding-bottom: 4px;
      }
      .djh-dr-acts .djh-sp-act,
      .djh-dr-acts .djh-btn {
        width: 100%; text-align: center; padding: 5px 2px; font-size: 11px; letter-spacing: .04em; min-height: 30px;
      }
      .djh-row { flex-wrap: wrap; gap: 8px 10px; }
      .djh-dr-body { padding: 14px 12px calc(28px + env(safe-area-inset-bottom, 0px)); }
      .djh-sect-copy { max-width: 100%; padding: 12px 14px; }
      .djh-form-grid { grid-template-columns: minmax(0, 1fr); }
    }
    @media (max-width: 520px) {
      .djh-dock-seal, .djh-dock-flow, #djhDockToneBtn { display: none; }
      .djh-dock-bar { gap: 3px; font-size: 11px; }
      .djh-dock-bar:first-child b { color: #e8776e; opacity: 1; }
      .djh-dock-bar:last-child b { color: #8ad3d5; opacity: 1; }
      .djh-dock-btn { padding: 4px 8px; font-size: 11.5px; }
    }

    /* ── 3A 在场人物八角冷金浮窗（含极细青玉流苏与竖排雅名）── */
    .djh-fan-dock {
      position: fixed; left: 0; top: 0; right: auto; bottom: auto; transform: none;
      z-index: 2147483002; pointer-events: auto; touch-action: none; user-select: none; cursor: grab;
      display: none; flex-direction: column; align-items: center; gap: 10px;
      padding: 6px 4px; border-radius: 6px; box-sizing: border-box;
      background: transparent; border: 1px solid transparent;
      transition: background .2s, border-color .2s;
    }
    .djh-fan-dock.dragging {
      cursor: grabbing; background: rgba(12,17,22,.62); border-color: rgba(214,182,118,.38);
      backdrop-filter: blur(8px);
    }
    .djh-fan-dock.has-items { display: flex; }
    .djh-fan-dock.folded { padding: 2px; gap: 0; }
    .djh-fan-dock.folded .djh-fan-list { display: none; }
    .djh-fan-list { display: flex; flex-direction: column; align-items: center; gap: 12px; }
    .djh-fan-btn {
      appearance: none; background: transparent; border: none; padding: 0; margin: 0;
      cursor: pointer; display: flex; align-items: center; gap: 5px;
      color: #f0e8d8; font-family: var(--f-serif); transition: transform .2s ease;
    }
    .djh-fan-btn:hover { transform: translateX(-3px); }
    .djh-fan-frame { position: relative; display: flex; flex-direction: column; align-items: center; }
    .djh-fan-oct-outer {
      width: 54px; height: 54px; padding: 2px;
      clip-path: polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%);
      background: var(--f-fan-oct-bg);
      filter: drop-shadow(0 5px 12px rgba(10,16,22,.28));
      transition: filter .2s ease, background .25s ease;
    }
    .djh-fan-btn:hover .djh-fan-oct-outer {
      filter: drop-shadow(0 0 12px var(--f-gold-l));
    }
    .djh-fan-ring {
      width: 100%; height: 100%; overflow: hidden; display: block;
      clip-path: polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%);
      background: var(--f-paper2);
    }
    .djh-fan-ring img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .djh-fan-tassel {
      display: block; width: 10px; height: 18px; margin-top: -2px; pointer-events: none;
      opacity: .9; filter: drop-shadow(0 2px 3px rgba(0,0,0,.22));
    }
    .djh-fan-name {
      writing-mode: vertical-rl; text-orientation: upright;
      font-size: 11px; font-weight: 600; letter-spacing: .16em; line-height: 1.1;
      padding: 4px 3px; border-radius: 2px;
      background: var(--f-fan-tag-bg); color: var(--f-fan-tag-ink);
      border: 1px solid var(--f-fan-tag-bd); backdrop-filter: blur(6px);
      max-height: 62px; overflow: hidden; transition: background .25s, color .25s, border-color .25s;
    }
    .djh-fan-fold {
      appearance: none; cursor: pointer; min-width: 34px; height: 24px; padding: 0 8px; border-radius: 3px;
      border: 1px solid var(--f-fan-tag-bd); background: var(--f-fan-tag-bg); backdrop-filter: blur(8px);
      color: var(--f-fan-tag-ink); font-size: 10.5px; letter-spacing: .1em; font-family: var(--f-serif);
      display: inline-flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 12px rgba(10,16,22,.18); transition: all .2s;
    }
    .djh-fan-fold:hover { border-color: var(--f-gold); color: var(--f-red); }
    #djqln-hud-root.is-compact .djh-fan-oct-outer { width: 44px; height: 44px; }
    #djqln-hud-root.is-compact .djh-fan-tassel { height: 13px; }
    #djqln-hud-root.is-compact .djh-fan-name { font-size: 10px; padding: 3px 2px; }

    /* ── 3A 人物志：八角小像、2×2朱砂方印、纵轴时间线与「四向羽化+环境微光」立绘融合 ── */
    .djh-npc-head-row { display: flex; align-items: flex-start; gap: 12px; }
    .djh-npc-head-main { flex: 1; min-width: 0; }
    .djh-npc-ava-btn {
      appearance: none; padding: 1.5px; margin: 1px 0 0; cursor: pointer; flex-shrink: 0;
      width: 48px; height: 48px; border: none;
      clip-path: polygon(28% 0%, 72% 0%, 100% 28%, 100% 72%, 72% 100%, 28% 100%, 0% 72%, 0% 28%);
      background: linear-gradient(145deg, rgba(214,182,118,.82), rgba(123,194,196,.48));
      transition: transform .18s ease, filter .18s ease;
    }
    .djh-npc-ava-btn:hover { transform: scale(1.06); filter: drop-shadow(0 0 8px rgba(214,182,118,.45)); }
    .djh-npc-ava-btn img {
      width: 100%; height: 100%; object-fit: cover; display: block;
      clip-path: polygon(28% 0%, 72% 0%, 100% 28%, 100% 72%, 72% 100%, 28% 100%, 0% 72%, 0% 28%);
    }
    .djh-seal-stamp {
      flex-shrink: 0; width: 46px; height: 46px; margin-top: 2px; border-radius: 3px;
      border: 1.4px solid rgba(186,62,56,.72);
      background: linear-gradient(145deg, rgba(169,50,44,.12), rgba(184,148,79,.06));
      color: var(--f-red); display: inline-flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 1px;
      box-shadow: inset 0 0 0 2px rgba(169,50,44,.16);
      font-family: "ZCOOL XiaoWei","Noto Serif SC","STSong",serif;
      user-select: none; line-height: 1.05; box-sizing: border-box;
    }
    .djh-seal-stamp b { font-size: 16px; letter-spacing: .04em; font-weight: 700; }
    .djh-seal-stamp span { font-size: 9px; letter-spacing: .12em; opacity: .82; }
    .djh-seal-stamp.is-grid {
      display: inline-grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr);
      place-items: center; gap: 0; padding: 3px; line-height: 1;
    }
    .djh-seal-stamp.is-grid b { font-size: 14px; letter-spacing: 0; font-weight: 700; line-height: 1; }
    .djh-seal-stamp.is-grid i { font-style: normal; font-size: 11px; font-weight: 600; line-height: 1; opacity: .74; transform: scale(.94); }

    /* ── 全画幅 3A 人物志主展台（素宣 / 暖笺 / 玄墨 三套皮肤原生适配，告别手风琴黑盒！）── */
    .djh-npc-shell {
      position: relative; flex: 1; min-height: 0; height: 100%;
      display: flex; flex-direction: column; overflow: hidden;
      background: var(--f-paper); color: var(--f-ink);
    }
    .djh-npc-ambient {
      position: absolute; inset: -32px; width: calc(100% + 64px); height: calc(100% + 64px);
      object-fit: cover; pointer-events: none; z-index: 0;
      filter: blur(42px) saturate(.65) brightness(1.06); opacity: .16;
      transition: opacity .3s ease, filter .3s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-npc-ambient { filter: blur(42px) sepia(.28) brightness(1.02); opacity: .18; }
    #djqln-hud-root[data-theme="dark"] .djh-npc-ambient { filter: blur(40px) brightness(.24) saturate(.82); opacity: .82; }

    .djh-npc-topbar {
      position: relative; z-index: 5; flex-shrink: 0;
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      padding: 10px 28px; border-bottom: 1px solid var(--f-line);
    }
    .djh-npc-topbar-l { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 180px; }
    .djh-npc-topbar-r { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .djh-npc-search {
      width: 200px; max-width: 100%; padding: 4px 8px; border: none; border-bottom: 1px solid var(--f-hair);
      background: transparent; color: var(--f-ink); font-family: var(--f-serif); font-size: 12.5px; outline: none;
    }
    .djh-npc-search:focus { border-bottom-color: var(--f-gold); }
    .djh-npc-ftag {
      appearance: none; cursor: pointer; padding: 3px 9px; border: 1px solid transparent; background: transparent;
      color: var(--f-mute); font-family: var(--f-serif); font-size: 12px; letter-spacing: .1em; border-radius: 2px;
      transition: all .15s;
    }
    .djh-npc-ftag:hover { color: var(--f-ink); }
    .djh-npc-ftag.on { color: var(--f-ink); border-color: var(--f-gold-l); background: rgba(214,182,118,.10); font-weight: 600; }

    .djh-npc-dossier {
      position: relative; z-index: 3; flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden;
      display: grid; grid-template-columns: minmax(280px, 44%) minmax(0, 1fr); gap: 36px; align-items: center;
      padding: 12px 46px 14px 28px; background: transparent;
    }
    .djh-npc-dossier.no-art { grid-template-columns: minmax(220px, 34%) minmax(0, 1fr); }
    .djh-npc-cg-wrap {
      position: relative; width: 100%; height: 100%; max-height: 495px;
      display: flex; align-items: center; justify-content: center;
    }
    .djh-npc-cg-card {
      appearance: none; padding: 0; margin: 0; cursor: pointer; display: block;
      width: 100%; height: 100%; max-width: 390px; aspect-ratio: 832 / 1216;
      border: none; background: transparent; overflow: hidden; position: relative;
      -webkit-mask-image:
        linear-gradient(90deg, transparent 0%, #000 10%, #000 72%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 8%, #000 84%, transparent 100%);
      -webkit-mask-composite: source-in;
      mask-image:
        linear-gradient(90deg, transparent 0%, #000 10%, #000 72%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 8%, #000 84%, transparent 100%);
      mask-composite: intersect;
      transition: transform .25s ease;
    }
    .djh-npc-cg-card:hover { transform: scale(1.018); }
    .djh-npc-cg-card img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 18%; display: block; }
    .djh-npc-cg-swap {
      position: absolute; top: 10px; right: 16px; z-index: 5;
      appearance: none; cursor: pointer; padding: 3px 10px; border-radius: 2px;
      border: 1px solid var(--f-gold-l); background: var(--f-panel); color: var(--f-ink);
      font-size: 11px; letter-spacing: .08em; font-family: var(--f-serif);
      backdrop-filter: blur(6px); transition: all .16s ease;
    }
    .djh-npc-cg-swap:hover { border-color: var(--f-gold); }
    .djh-npc-cg-open-hint {
      position: absolute; left: 14px; bottom: 10px; z-index: 5; pointer-events: none;
      font-size: 11px; letter-spacing: .14em; color: var(--f-soft); opacity: .78;
    }
    #djqln-hud-root[data-theme="dark"] .djh-npc-cg-open-hint { color: rgba(242,229,200,.72); text-shadow: 0 1px 6px rgba(0,0,0,.9); }

    .djh-npc-seal-stage {
      position: relative; min-height: 300px; width: 100%;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
      background: radial-gradient(circle at 50% 48%, var(--f-red-bg) 0%, transparent 66%);
    }
    .djh-npc-seal-stage .djh-seal-stamp { width: 92px; height: 92px; border-width: 2px; }
    .djh-npc-seal-stage .djh-seal-stamp b { font-size: 28px; }
    .djh-npc-seal-stage .djh-seal-stamp.is-grid b { font-size: 26px; }
    .djh-npc-seal-stage .djh-seal-stamp.is-grid i { font-size: 18px; }
    .djh-npc-seal-wm { writing-mode: vertical-rl; font-size: 12px; letter-spacing: .28em; color: var(--f-mute); }

    /* Right Editorial Vertical Timeline (1:1 对标图 4，全三套皮肤原生色！) */
    .djh-npc-ed { position: relative; z-index: 2; display: flex; flex-direction: column; gap: 16px; min-width: 0; padding: 6px 0; }
    .djh-npc-ed-head { padding-bottom: 14px; border-bottom: 1px solid var(--f-hair); }
    .djh-npc-ed-name-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .djh-npc-ed-name { margin: 0; font-size: 34px; font-weight: 500; letter-spacing: .26em; color: var(--f-ink); line-height: 1.2; }
    #djqln-hud-root[data-theme="dark"] .djh-npc-ed-name { color: #f5ecdc; }
    .djh-npc-ed-badges { display: inline-flex; align-items: center; gap: 6px; }
    .djh-npc-ed-sub {
      margin-top: 10px; padding-left: 13px; border-left: 1.5px solid var(--f-gold);
      display: flex; flex-direction: column; gap: 4px;
    }
    .djh-npc-ed-realm { display: flex; align-items: center; gap: 9px; font-size: 15.5px; letter-spacing: .18em; color: var(--f-ink); }
    #djqln-hud-root[data-theme="dark"] .djh-npc-ed-realm { color: #ebe0ca; }
    .djh-mini-seal {
      display: inline-block; padding: 0 5px; font-size: 10.5px; line-height: 1.45;
      border: 1px solid var(--f-red); color: var(--f-red); border-radius: 2px; letter-spacing: .08em;
    }
    .djh-mini-seal.cel { border-color: var(--f-cel); color: var(--f-cel); }
    .djh-mini-seal.gold { border-color: var(--f-gold-l); color: var(--f-dock-realm); }
    #djqln-hud-root[data-theme="dark"] .djh-mini-seal.gold { border-color: rgba(214,182,118,.45); color: #d6b676; }
    .djh-npc-ed-id { font-size: 12.5px; color: var(--f-soft); letter-spacing: .1em; }
    .djh-npc-tl { position: relative; padding-left: 20px; display: flex; flex-direction: column; gap: 15px; }
    .djh-npc-tl::before {
      content: ""; position: absolute; left: 4px; top: 8px; bottom: 8px; width: 1px;
      background: linear-gradient(180deg, var(--f-gold-l) 0%, var(--f-line) 100%);
    }
    .djh-tl-node { position: relative; }
    .djh-tl-node::before {
      content: ""; position: absolute; left: -19px; top: 7px; width: 5px; height: 5px; border-radius: 50%;
      background: var(--f-gold); box-shadow: 0 0 6px var(--f-gold-l);
    }
    .djh-tl-k { font-size: 13px; letter-spacing: .2em; color: var(--f-cel); margin-bottom: 4px; font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-tl-k { color: #e6d1a4; font-weight: 500; }
    .djh-tl-v { font-size: 13px; line-height: 1.8; color: var(--f-soft); }
    #djqln-hud-root[data-theme="dark"] .djh-tl-v { color: rgba(238,231,217,.84); }
    .djh-bond-line { display: flex; align-items: center; gap: 14px; margin-top: 5px; }
    .djh-bond-rail { position: relative; flex: 1; height: 1px; background: var(--f-hair); }
    .djh-bond-dot {
      position: absolute; top: 50%; width: 7px; height: 7px; border-radius: 50%; transform: translate(-50%,-50%);
      background: var(--f-gold); box-shadow: 0 0 10px var(--f-gold-l);
    }
    #djqln-hud-root[data-theme="dark"] .djh-bond-dot { background: #f5dd9f; }
    .djh-bond-word { font-size: 13.5px; letter-spacing: .18em; color: var(--f-red); font-weight: 600; white-space: nowrap; }
    .djh-bond-num { font-size: 11.5px; color: var(--f-mute); font-variant-numeric: tabular-nums; font-weight: 400; }

    /* 底部极薄人物画廊切换条 */
    .djh-npc-strip {
      position: relative; z-index: 5; flex-shrink: 0;
      display: flex; align-items: center; gap: 8px; overflow-x: auto;
      padding: 10px 26px 12px; border-top: 1px solid var(--f-hair);
      background: linear-gradient(180deg, transparent 0%, rgba(173,138,75,.06) 100%);
      scrollbar-width: thin;
    }
    #djqln-hud-root[data-theme="dark"] .djh-npc-strip { background: rgba(7,11,15,.65); }
    .djh-npc-chip {
      appearance: none; cursor: pointer; flex-shrink: 0;
      display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px 5px 6px;
      border: 1px solid var(--f-line); border-radius: 2px; background: transparent;
      color: var(--f-soft); font-family: var(--f-serif); transition: all .18s;
    }
    .djh-npc-chip:hover { border-color: var(--f-gold-l); color: var(--f-ink); }
    .djh-npc-chip.on {
      border-color: var(--f-gold); color: var(--f-ink); font-weight: 600;
      background: linear-gradient(90deg, rgba(214,182,118,.16), rgba(214,182,118,.04));
    }
    #djqln-hud-root[data-theme="dark"] .djh-npc-chip.on { color: #f6e3b6; }
    .djh-npc-chip-ava {
      width: 28px; height: 28px; overflow: hidden; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center;
      clip-path: polygon(28% 0%, 72% 0%, 100% 28%, 100% 72%, 72% 100%, 28% 100%, 0% 72%, 0% 28%);
      background: var(--f-paper2); font-size: 11px; color: var(--f-red); font-weight: 700;
    }
    .djh-npc-chip-ava img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .djh-npc-chip-meta { display: flex; flex-direction: column; text-align: left; line-height: 1.25; }
    .djh-npc-chip-name { font-size: 12.5px; letter-spacing: .1em; white-space: nowrap; }
    .djh-npc-chip-sub { font-size: 10px; color: var(--f-mute); letter-spacing: .04em; white-space: nowrap; }
    .djh-npc-edit-bar {
      display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 4px;
      padding-top: 10px; border-top: 1px solid var(--f-line);
    }

    #djqln-hud-root.is-compact .djh-f-stage { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-spine { padding: 6px 12px; justify-content: flex-start; border-bottom: 1px solid var(--f-hair); }
    #djqln-hud-root.is-compact .djh-nav { flex-direction: row; justify-content: space-around; gap: 4px; }
    #djqln-hud-root.is-compact .djh-nav::before, #djqln-hud-root.is-compact .djh-nav-btn::before { display: none; }
    #djqln-hud-root.is-compact .djh-nav-btn { padding: 6px 2px; font-size: 12.5px; letter-spacing: .04em; justify-content: center; }
    #djqln-hud-root.is-compact .djh-f-top { padding: 10px 14px; flex-wrap: wrap; gap: 6px; }
    #djqln-hud-root.is-compact .djh-f-brand-date { display: none; }
    #djqln-hud-root.is-compact .djh-dr-head { grid-template-columns: minmax(0, 1fr); padding: 6px 12px 4px; }
    #djqln-hud-root.is-compact .djh-dr-brand { display: none; }
    #djqln-hud-root.is-compact .djh-npc-dossier,
    #djqln-hud-root.is-narrow .djh-npc-dossier {
      grid-template-columns: minmax(0, 1fr); padding: 12px 16px 18px; gap: 16px; align-items: start;
    }
    #djqln-hud-root.is-compact .djh-npc-cg-wrap,
    #djqln-hud-root.is-narrow .djh-npc-cg-wrap { max-height: 320px; }
    #djqln-hud-root.is-compact .djh-npc-cg-card,
    #djqln-hud-root.is-narrow .djh-npc-cg-card {
      max-width: 240px;
      -webkit-mask-image: linear-gradient(180deg, rgba(0,0,0,.95) 0%, #000 72%, transparent 100%);
      mask-image: linear-gradient(180deg, rgba(0,0,0,.95) 0%, #000 72%, transparent 100%);
    }
    #djqln-hud-root.is-compact .djh-npc-ed-name { font-size: 24px; }
    #djqln-hud-root.is-compact .djh-npc-seal-stage { min-height: 120px; }

    /* 全屏丹青鉴赏窗（素宣 / 暖笺 / 玄墨 三套皮肤原生适配 + 羽化融边） */
    .djh-cg-back {
      position: fixed; inset: 0; z-index: 2147483008;
      background: rgba(14,19,24,.56); backdrop-filter: blur(8px);
      display: none; align-items: center; justify-content: center;
      padding: 16px; box-sizing: border-box; pointer-events: auto;
    }
    #djqln-hud-root[data-tone="warm"] .djh-cg-back { background: rgba(24,18,12,.58); }
    #djqln-hud-root[data-theme="dark"] .djh-cg-back { background: rgba(5,9,13,.82); }
    .djh-cg-back.open { display: flex; }
    .djh-cg-modal {
      position: relative; width: min(920px, calc(100% - 8px)); max-height: 92%;
      background: var(--f-npc-stage-bg); color: var(--f-ink);
      border: 1px solid var(--f-gold-l); border-radius: 4px;
      box-shadow: 0 28px 72px rgba(10,16,22,.34), inset 0 0 0 1px var(--f-hair);
      display: grid; grid-template-columns: minmax(280px, 430px) minmax(0, 1fr);
      overflow: hidden; box-sizing: border-box;
    }
    #djqln-hud-root[data-theme="dark"] .djh-cg-modal {
      border-color: rgba(214,182,118,.42);
      box-shadow: 0 32px 84px rgba(0,0,0,.72), inset 0 0 0 1px rgba(214,182,118,.14);
    }
    .djh-cg-modal::before {
      content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none;
      background: var(--f-npc-glow);
    }
    .djh-cg-modal.pure {
      width: auto; max-width: min(560px, calc(100% - 16px));
      grid-template-columns: minmax(0, 1fr);
    }
    .djh-cg-modal.pure .djh-cg-side { display: none; }
    .djh-cg-art {
      position: relative; z-index: 2; background: transparent;
      aspect-ratio: 832 / 1216; max-height: 88vh; width: 100%;
      display: flex; align-items: center; justify-content: center; overflow: hidden;
    }
    .djh-cg-art.can-cycle { cursor: pointer; }
    .djh-cg-art img.djh-cg-main-img {
      position: relative; z-index: 2; width: 100%; height: 100%; object-fit: cover; display: block; transition: opacity .18s ease;
    }
    .djh-cg-modal:not(.pure) .djh-cg-art img.djh-cg-main-img {
      -webkit-mask-image:
        linear-gradient(90deg, transparent 0%, #000 8%, #000 72%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 6%, #000 86%, transparent 100%);
      -webkit-mask-composite: source-in;
      mask-image:
        linear-gradient(90deg, transparent 0%, #000 8%, #000 72%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 6%, #000 86%, transparent 100%);
      mask-composite: intersect;
    }
    .djh-cg-art-hint {
      position: absolute; left: 50%; bottom: 12px; transform: translateX(-50%); z-index: 4;
      padding: 3px 12px; border-radius: 2px; pointer-events: none;
      background: var(--f-panel); border: 1px solid var(--f-gold-l);
      color: var(--f-soft); font-size: 11px; letter-spacing: .1em; white-space: nowrap;
      backdrop-filter: blur(6px);
    }
    .djh-cg-art-tools {
      position: absolute; top: 10px; right: 12px; display: flex; gap: 6px; z-index: 4;
    }
    .djh-cg-pill {
      appearance: none; cursor: pointer; padding: 4px 10px; border-radius: 2px;
      border: 1px solid var(--f-gold-l); background: var(--f-panel);
      color: var(--f-ink); font-size: 11px; letter-spacing: .1em; font-family: var(--f-serif);
      backdrop-filter: blur(6px); transition: all .16s;
    }
    .djh-cg-pill:hover { border-color: var(--f-gold); color: var(--f-cel); }
    #djqln-hud-root[data-theme="dark"] .djh-cg-pill { color: #f3e6cc; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-pill:hover { border-color: #f0d79e; color: #fff; }
    .djh-cg-side {
      position: relative; z-index: 2; padding: 26px 26px 22px 22px; overflow-y: auto;
      display: flex; flex-direction: column; gap: 14px; min-width: 0; box-sizing: border-box;
    }
    .djh-cg-cap { font-size: 12.5px; color: var(--f-cel); line-height: 1.7; border-left: 1.5px solid var(--f-gold); padding-left: 10px; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-cap { color: #b7d7d8; border-left-color: rgba(214,182,118,.58); }
    .djh-cg-foot { margin-top: auto; font-size: 11px; color: var(--f-mute); letter-spacing: .1em; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-foot { color: rgba(214,182,118,.68); }
    #djqln-hud-root.is-compact .djh-cg-back { padding: 8px; }
    #djqln-hud-root.is-compact .djh-cg-modal {
      grid-template-columns: minmax(0, 1fr); overflow-y: auto; display: flex; flex-direction: column; max-height: 94%;
    }
    #djqln-hud-root.is-compact .djh-cg-art { max-height: 58vh; width: 100%; flex-shrink: 0; }
    #djqln-hud-root.is-compact .djh-cg-modal:not(.pure) .djh-cg-art img.djh-cg-main-img {
      -webkit-mask-image:
        linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 5%, #000 74%, transparent 100%);
      -webkit-mask-composite: source-in;
      mask-image:
        linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%),
        linear-gradient(180deg, transparent 0%, #000 5%, #000 74%, transparent 100%);
      mask-composite: intersect;
    }
    #djqln-hud-root.is-compact .djh-cg-modal.pure .djh-cg-art { max-height: 86vh; }
    #djqln-hud-root.is-compact .djh-cg-side { padding: 16px; overflow: visible; }

    /* 阅读设置里的立绘库配置微组件 */
    .djh-cg-cfg-box {
      border-top: 1px solid var(--f-line); padding-top: 12px; margin-top: 12px;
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

    /* ── 流年风物志（零常驻DOM懒加载 · 三套主题原生继承 · 移动端窄屏全适配）── */
    .djh-fw-back {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 2147483006;
      background: rgba(5,9,13,.66); backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center; padding: 14px;
      pointer-events: auto; overflow: hidden; box-sizing: border-box;
    }
    .djh-fw-modal {
      position: relative; width: 1140px; max-width: 100%; height: 780px; max-height: 100%;
      background: var(--f-paper); color: var(--f-ink);
      border: 1px solid var(--f-gold-l); border-radius: 4px !important;
      box-shadow: 0 32px 90px rgba(2,6,10,.55), inset 0 0 0 1px var(--f-hair);
      display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box;
    }
    .djh-fw-modal::before, .djh-fw-modal::after {
      content: ""; position: absolute; width: 12px; height: 12px; pointer-events: none; z-index: 12;
      border-color: var(--f-gold); border-style: solid; opacity: .68;
    }
    .djh-fw-modal::before { top: 6px; left: 6px; border-width: 1px 0 0 1px; }
    .djh-fw-modal::after { bottom: 6px; right: 6px; border-width: 0 1px 1px 0; }
    .djh-fw-head {
      position: relative; z-index: 6; flex-shrink: 0;
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      padding: 12px 22px 10px; border-bottom: 1px solid var(--f-hair); background: var(--f-panel);
    }
    .djh-fw-brand { display: flex; align-items: center; gap: 10px; min-width: 0; flex-wrap: wrap; }
    .djh-fw-seal {
      width: 28px; height: 28px; border: 1.4px solid var(--f-red); color: var(--f-red);
      background: var(--f-red-bg); display: grid; place-items: center;
      font-size: 9.5px; font-weight: 700; line-height: 1.02; border-radius: 2px; flex-shrink: 0;
    }
    .djh-fw-title { font-size: 16.5px; font-weight: 600; letter-spacing: .22em; color: var(--f-ink); white-space: nowrap; }
    .djh-fw-status { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .djh-fw-pill {
      font-size: 10.5px; padding: 1px 7px; border-radius: 2px; letter-spacing: .06em;
      border: 1px solid var(--f-hair); color: var(--f-soft); background: var(--f-paper2); white-space: nowrap;
    }
    .djh-fw-pill.cloud { border-color: var(--f-cel); color: var(--f-cel); background: var(--f-cel-bg); }
    .djh-fw-pill.warn { border-color: var(--f-gold); color: var(--f-gold); }
    .djh-fw-tools { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
    .djh-fw-search-wrap { position: relative; display: flex; align-items: center; }
    .djh-fw-search {
      width: 195px; max-width: 52vw; padding: 5px 24px 5px 9px;
      border: 1px solid var(--f-hair); background: var(--f-paper); color: var(--f-ink);
      border-radius: 2px; font-size: 12px; font-family: inherit; outline: none;
    }
    .djh-fw-search:focus { border-color: var(--f-gold); }
    .djh-fw-search-clr {
      position: absolute; right: 4px; top: 0; bottom: 0;
      display: flex; align-items: center; justify-content: center;
      appearance: none; border: none; background: transparent; color: var(--f-mute);
      cursor: pointer; font-size: 14px; line-height: 1; padding: 0 5px;
    }
    .djh-fw-nav {
      position: relative; z-index: 5; flex-shrink: 0;
      display: flex; align-items: stretch; gap: 4px; padding: 0 20px;
      border-bottom: 1px solid var(--f-line); background: var(--f-paper2);
      overflow-x: auto; scrollbar-width: none;
    }
    .djh-fw-nav::-webkit-scrollbar { display: none; }
    .djh-fw-tab {
      position: relative; appearance: none; cursor: pointer; border: none; background: transparent;
      color: var(--f-mute); font-family: var(--f-serif); font-size: 13px; letter-spacing: .14em;
      padding: 10px 14px; white-space: nowrap; display: inline-flex; align-items: center; gap: 5px;
      transition: color .16s;
    }
    .djh-fw-tab:hover { color: var(--f-ink); }
    .djh-fw-tab.on { color: var(--f-ink); font-weight: 600; }
    .djh-fw-tab.on::after {
      content: ""; position: absolute; left: 8px; right: 8px; bottom: 0; height: 2px;
      background: linear-gradient(90deg, transparent, var(--f-gold), transparent);
    }
    .djh-fw-hit {
      font-size: 10px; padding: 0 5px; border-radius: 99px;
      background: var(--f-red-bg); color: var(--f-red); font-weight: 600; letter-spacing: 0;
    }
    .djh-fw-body {
      position: relative; z-index: 3; flex: 1; min-height: 0;
      overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch;
      padding: 18px 24px calc(28px + env(safe-area-inset-bottom, 0px));
    }
    .djh-fw-sec-head {
      display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      padding-bottom: 8px; margin-bottom: 14px; border-bottom: 1px solid var(--f-hair);
    }
    .djh-fw-sec-head h3 { margin: 0; font-size: 17px; font-weight: 600; letter-spacing: .18em; }
    .djh-fw-sec-note { font-size: 12px; color: var(--f-mute); }
    .djh-fw-filter {
      display: flex; align-items: center; gap: 7px; flex-wrap: wrap; margin-bottom: 14px;
      padding: 10px 12px; border: 1px solid var(--f-hair); border-radius: 3px; background: var(--f-paper2);
    }
    .djh-fw-chip {
      appearance: none; cursor: pointer; padding: 4px 10px; border: 1px solid var(--f-hair);
      background: var(--f-paper); color: var(--f-soft); font-size: 11.5px; letter-spacing: .06em;
      border-radius: 2px; font-family: inherit; transition: all .15s;
    }
    .djh-fw-chip:hover { border-color: var(--f-gold); color: var(--f-ink); }
    .djh-fw-chip.on { border-color: var(--f-gold); background: rgba(173,138,75,.18); color: var(--f-ink); font-weight: 600; }
    .djh-fw-map-grid {
      display: grid; grid-template-columns: minmax(320px, 1.15fr) minmax(280px, 0.85fr);
      gap: 18px; margin-bottom: 16px; align-items: start;
    }
    .djh-fw-prov-card {
      border: 1px solid var(--f-hair); border-radius: 4px; padding: 15px 17px;
      background: var(--f-panel); display: flex; flex-direction: column; gap: 9px;
    }
    .djh-fw-poem {
      padding: 7px 11px; border-left: 2px solid var(--f-gold); font-size: 12.5px;
      color: var(--f-soft); background: rgba(173,138,75,.07); font-style: italic;
    }
    .djh-fw-cards-2 { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 14px; }
    .djh-fw-card {
      border: 1px solid var(--f-hair); border-radius: 4px; padding: 14px 16px;
      background: var(--f-panel); display: flex; flex-direction: column; gap: 8px;
      transition: border-color .16s;
    }
    .djh-fw-card:hover { border-color: var(--f-gold); }
    .djh-fw-card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .djh-fw-card-title { margin: 0; font-size: 15.5px; font-weight: 600; letter-spacing: .12em; }
    .djh-fw-badge {
      display: inline-block; padding: 1px 7px; font-size: 11px; border-radius: 2px;
      border: 1px solid var(--f-hair); color: var(--f-soft); letter-spacing: .06em;
    }
    .djh-fw-badge.red { border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg); }
    .djh-fw-badge.cel { border-color: var(--f-cel); color: var(--f-cel); background: var(--f-cel-bg); }
    .djh-fw-badge.gold { border-color: var(--f-gold); color: var(--f-gold); background: rgba(173,138,75,.12); }
    .djh-fw-dip-row { display: flex; align-items: baseline; gap: 7px; font-size: 12px; flex-wrap: wrap; }
    .djh-fw-dip { padding: 1px 6px; font-size: 10.5px; border-radius: 2px; font-weight: 600; white-space: nowrap; }
    .djh-fw-dip.ally { background: rgba(42,115,96,.13); color: #226654; border: 1px solid rgba(42,115,96,.4); }
    .djh-fw-dip.help { background: rgba(176,130,45,.15); color: #8c631c; border: 1px solid rgba(176,130,45,.45); }
    .djh-fw-dip.neutral { background: rgba(120,120,115,.12); color: var(--f-soft); border: 1px solid var(--f-line); }
    .djh-fw-dip.hostile { background: rgba(206,92,42,.14); color: #b44618; border: 1px solid rgba(206,92,42,.42); }
    .djh-fw-dip.blood { background: rgba(169,42,36,.16); color: #9e2a22; border: 1px solid rgba(169,42,36,.5); }
    #djqln-hud-root[data-theme="dark"] .djh-fw-dip.ally { color: #7cd4bd; }
    #djqln-hud-root[data-theme="dark"] .djh-fw-dip.help { color: #ecc478; }
    #djqln-hud-root[data-theme="dark"] .djh-fw-dip.hostile { color: #f19165; }
    #djqln-hud-root[data-theme="dark"] .djh-fw-dip.blood { color: #eb736b; }
    .djh-fw-subblock { border-top: 1px dashed var(--f-line); padding-top: 8px; display: flex; flex-direction: column; gap: 7px; font-size: 12.5px; color: var(--f-soft); }
    .djh-fw-subblock h4 { margin: 0; font-size: 12px; color: var(--f-cel); letter-spacing: .1em; }
    .djh-fw-ul { margin: 0; padding-left: 17px; display: flex; flex-direction: column; gap: 4px; }
    .djh-fw-cast-chip {
      appearance: none; cursor: pointer; padding: 2px 8px; border: 1px solid var(--f-gold-l);
      background: rgba(173,138,75,.09); color: var(--f-ink); font-size: 11.5px; border-radius: 2px;
      font-family: inherit; transition: all .14s;
    }
    .djh-fw-cast-chip:hover { border-color: var(--f-red); color: var(--f-red); }
    .djh-fw-char-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 14px; }
    .djh-fw-char-card {
      appearance: none; text-align: left; cursor: pointer; padding: 0;
      background: var(--f-panel); border: 1px solid var(--f-hair); border-radius: 4px;
      overflow: hidden; display: flex; flex-direction: column; color: var(--f-ink); font-family: inherit;
      transition: transform .18s, border-color .18s;
    }
    .djh-fw-char-card:hover { transform: translateY(-2px); border-color: var(--f-gold); }
    .djh-fw-char-art {
      position: relative; width: 100%; aspect-ratio: 832 / 1100; background: var(--f-paper2);
      overflow: hidden; display: flex; align-items: center; justify-content: center;
    }
    .djh-fw-char-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .djh-fw-char-cnt {
      position: absolute; top: 6px; right: 6px; padding: 1px 6px; font-size: 10px;
      background: rgba(15,16,18,.76); color: #f3e6cc; border: 1px solid rgba(214,182,118,.45); border-radius: 2px;
    }
    .djh-fw-char-body { padding: 10px 11px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
    .djh-fw-char-name { font-size: 15px; font-weight: 600; letter-spacing: .12em; color: var(--f-ink); }
    .djh-fw-char-meta { font-size: 11px; color: var(--f-gold); letter-spacing: .04em; }
    .djh-fw-char-id {
      font-size: 11.5px; color: var(--f-soft); line-height: 1.5;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
    }
    .djh-fw-rumor {
      padding: 9px 12px; border-left: 2px solid var(--f-red); background: var(--f-red-bg);
      font-size: 12.5px; color: var(--f-ink); line-height: 1.72; white-space: pre-line;
    }
    .djh-fw-ov-layout { display: grid; grid-template-columns: 225px minmax(0, 1fr); gap: 16px; align-items: start; }
    .djh-fw-ov-nav {
      background: var(--f-panel); border: 1px solid var(--f-hair); border-radius: 4px; padding: 7px;
      display: flex; flex-direction: column; gap: 3px;
    }
    .djh-fw-ov-btn {
      appearance: none; text-align: left; cursor: pointer; padding: 7px 9px; border: 1px solid transparent;
      background: transparent; color: var(--f-soft); font-size: 12px; border-radius: 2px; font-family: inherit;
      display: flex; align-items: center; justify-content: space-between; gap: 6px;
    }
    .djh-fw-ov-btn:hover { color: var(--f-ink); background: rgba(173,138,75,.08); }
    .djh-fw-ov-btn.on { border-color: var(--f-gold); background: rgba(173,138,75,.16); color: var(--f-ink); font-weight: 600; }
    .djh-fw-ov-body {
      background: var(--f-panel); border: 1px solid var(--f-hair); border-radius: 4px; padding: 18px 20px;
      display: flex; flex-direction: column; gap: 14px;
    }
    .djh-fw-ov-sec h4 {
      margin: 0 0 7px; font-size: 14.5px; letter-spacing: .12em; color: var(--f-cel);
      padding-bottom: 4px; border-bottom: 1px solid var(--f-line);
    }
    .djh-fw-detail-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      padding-bottom: 12px; margin-bottom: 14px; border-bottom: 1px solid var(--f-hair);
    }
    .djh-fw-detail {
      display: grid; grid-template-columns: minmax(240px, 360px) minmax(0, 1fr); gap: 22px; align-items: start;
    }
    .djh-fw-detail.pure { grid-template-columns: minmax(0, 1fr); justify-items: center; }
    .djh-fw-detail.pure .djh-fw-detail-side { display: none; }
    .djh-fw-detail.pure .djh-fw-detail-art { max-width: 480px; }
    .djh-fw-detail-art {
      position: relative; width: 100%; aspect-ratio: 832 / 1216; background: var(--f-npc-stage-bg);
      border-radius: 4px; overflow: hidden; display: flex; align-items: center; justify-content: center;
      border: 1px solid var(--f-hair);
    }
    .djh-fw-detail-art.can-cycle { cursor: pointer; }
    .djh-fw-detail-art img {
      width: 100%; height: 100%; object-fit: cover; display: block;
    }
    .djh-fw-detail-side { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .djh-fw-empty {
      text-align: center; padding: 36px 16px; color: var(--f-mute);
      border: 1px dashed var(--f-hair); border-radius: 4px; font-size: 13px; line-height: 1.8;
    }
    #djqln-hud-root.is-compact .djh-fw-back,
    #djqln-hud-root.is-narrow .djh-fw-back { padding: 0; align-items: stretch; justify-content: stretch; }
    #djqln-hud-root.is-compact .djh-fw-modal,
    #djqln-hud-root.is-narrow .djh-fw-modal { border-radius: 0 !important; border: none; }
    #djqln-hud-root.is-compact .djh-fw-head,
    #djqln-hud-root.is-narrow .djh-fw-head { padding: 10px 12px 8px; gap: 8px; }
    #djqln-hud-root.is-compact .djh-fw-tools,
    #djqln-hud-root.is-narrow .djh-fw-tools { width: 100%; justify-content: space-between; }
    #djqln-hud-root.is-compact .djh-fw-search-wrap,
    #djqln-hud-root.is-narrow .djh-fw-search-wrap { flex: 1; min-width: 120px; }
    #djqln-hud-root.is-compact .djh-fw-search,
    #djqln-hud-root.is-narrow .djh-fw-search { width: 100%; max-width: 100%; }
    #djqln-hud-root.is-compact .djh-fw-nav,
    #djqln-hud-root.is-narrow .djh-fw-nav { padding: 0 6px; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 2px; }
    #djqln-hud-root.is-compact .djh-fw-tab,
    #djqln-hud-root.is-narrow .djh-fw-tab { justify-content: center; padding: 9px 2px; font-size: 11.5px; letter-spacing: .03em; }
    #djqln-hud-root.is-compact .djh-fw-body,
    #djqln-hud-root.is-narrow .djh-fw-body { padding: 12px 12px calc(28px + env(safe-area-inset-bottom, 0px)); }
    #djqln-hud-root.is-compact .djh-fw-map-grid,
    #djqln-hud-root.is-narrow .djh-fw-map-grid,
    #djqln-hud-root.is-compact .djh-fw-cards-2,
    #djqln-hud-root.is-narrow .djh-fw-cards-2,
    #djqln-hud-root.is-compact .djh-fw-ov-layout,
    #djqln-hud-root.is-narrow .djh-fw-ov-layout,
    #djqln-hud-root.is-compact .djh-fw-detail,
    #djqln-hud-root.is-narrow .djh-fw-detail { grid-template-columns: minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-fw-ov-nav,
    #djqln-hud-root.is-narrow .djh-fw-ov-nav { flex-direction: row; flex-wrap: wrap; }
    #djqln-hud-root.is-compact .djh-fw-char-grid,
    #djqln-hud-root.is-narrow .djh-fw-char-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    #djqln-hud-root.is-compact .djh-fw-detail-art,
    #djqln-hud-root.is-narrow .djh-fw-detail-art { max-width: 260px; margin: 0 auto; }
  `;
  hudShadow.appendChild(styleEl);

  const root = hostDoc.createElement('div');
  root.id = 'djqln-hud-root';
  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('djqln_theme') || 'light'; } catch (e) {}
  root.setAttribute('data-theme', savedTheme);

  const CASKET_SVG = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"><path d="M10 2.4 17 6.2v7.6L10 17.6 3 13.8V6.2L10 2.4Z"/><path d="M3 6.2 10 10l7-3.8M10 10v7.6"/><path d="M7.8 8.8 10 10l2.2-1.2" stroke="#d6b676"/></svg>`;
  const HP_FLOW_SVG = `<svg viewBox="0 0 92 18" preserveAspectRatio="none"><defs><linearGradient id="djHpG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#6e1612" stop-opacity=".45"/><stop offset="55%" stop-color="#c93930"/><stop offset="100%" stop-color="#ff7a6b"/></linearGradient></defs><path d="M2 9 C18 3,34 15,52 9 C68 4,80 13,90 8" fill="none" stroke="url(#djHpG)" stroke-width="4.2" stroke-linecap="round" opacity=".32"/><path d="M2 9 C22 13,44 5,64 10 C76 12,84 8,90 9" fill="none" stroke="url(#djHpG)" stroke-width="2.4" stroke-linecap="round" opacity=".68"/><line x1="2" y1="9" x2="90" y2="9" stroke="url(#djHpG)" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  const QI_FLOW_SVG = `<svg viewBox="0 0 92 18" preserveAspectRatio="none"><defs><linearGradient id="djQiG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#f2d692"/><stop offset="48%" stop-color="#c4b986"/><stop offset="100%" stop-color="#5ec2c6"/></linearGradient></defs><path d="M2 9 C16 15,36 3,54 9 C70 14,80 5,90 9" fill="none" stroke="url(#djQiG)" stroke-width="4.2" stroke-linecap="round" opacity=".34"/><path d="M2 9 C20 5,42 13,62 8 C75 5,84 11,90 9" fill="none" stroke="url(#djQiG)" stroke-width="2.4" stroke-linecap="round" opacity=".72"/><line x1="2" y1="9" x2="90" y2="9" stroke="url(#djQiG)" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  const RAIL_BG_SVG = `<svg viewBox="0 0 92 18" preserveAspectRatio="none"><line class="djh-rail-line" x1="2" y1="9" x2="90" y2="9" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  const TASSEL_SVG = `<svg class="djh-fan-tassel" viewBox="0 0 10 18" fill="none"><line x1="5" y1="0" x2="5" y2="6" stroke="#d6b676" stroke-width="1"/><circle cx="5" cy="7.5" r="2.2" fill="#7bc2c4" stroke="#e8d3a0" stroke-width=".7"/><path d="M5 10 L3.4 17 M5 10 L5 17.5 M5 10 L6.6 17" stroke="#6aaeb0" stroke-width=".9" stroke-linecap="round" opacity=".88"/></svg>`;

  root.innerHTML = `
    <button class="djh-orb" id="djhOrb" type="button" title="展开流年匣 · 研武 / 创招 / 立派 / 舆图 / 坊市（可拖拽）">
      <span class="djh-orb-tip" id="djhOrbSub">研武 · 创招 · 立派 · 舆图</span>
      <span class="djh-orb-seal">
        <span class="djh-orb-diamond"></span>
        <span class="djh-orb-diamond-in"></span>
        <span class="djh-orb-glyph">流年</span>
        <i class="djh-orb-dot"></i>
      </span>
      <span class="djh-orb-cord"></span>
    </button>

    <div class="djh-dock-wrap" id="djhDockWrap">
      <div class="djh-dock" id="djhDockBar" title="点击自底部唤起大景岁录档案抽屉">
        <div class="djh-dock-left">
          <span class="djh-dock-seal" id="djhDockSeal" title="刀剑遣流年 · 岁录"><b>岁</b><b>录</b><b>刀</b><b>剑</b></span>
          <span class="djh-dock-identity">
            <span class="djh-dock-name" id="djhDockName">无名游侠</span>
            <span class="djh-dock-dot">·</span>
            <span class="djh-dock-realm" id="djhDockRealm">一生</span>
          </span>
          <span class="djh-dock-sep"></span>
          <span class="djh-dock-bars">
            <span class="djh-dock-bar">气血<span class="djh-dock-flow">${RAIL_BG_SVG}<span class="djh-dock-flow-clip" id="djhDockHpFill" style="width:100%">${HP_FLOW_SVG}</span></span><b id="djhDockHpNum">100</b></span>
            <span class="djh-dock-bar">真气<span class="djh-dock-flow">${RAIL_BG_SVG}<span class="djh-dock-flow-clip" id="djhDockQiFill" style="width:100%">${QI_FLOW_SVG}</span></span><b id="djhDockQiNum">100</b></span>
          </span>
          <span class="djh-dock-plot" id="djhDockPlot">自由游历</span>
          <span class="djh-dock-loc" id="djhDockLoc">襄州 · 2两500文</span>
        </div>
        <div class="djh-dock-right">
          <button type="button" class="djh-dock-btn" id="djhDockForgeBtn" title="打开流年匣（研武·立派·舆图·坊市）">${CASKET_SVG}<span>流年匣</span></button>
          <button type="button" class="djh-dock-btn" id="djhDockToneBtn" title="一键切换 素宣 / 暖笺 / 玄墨 三套主题">${savedTheme === 'dark' ? '玄墨' : '素宣'}</button>
          <button type="button" class="djh-dock-btn primary" id="djhDockOpenBtn">▴ 岁录</button>
          <button type="button" class="djh-dock-btn" id="djhDockFoldBtn" title="收起为细条">▾</button>
        </div>
      </div>
      <button type="button" class="djh-dock-mini" id="djhDockUnfoldBtn">${BLADE_SVG}<span>▴ 展开岁录 · 刀剑遣流年</span></button>
    </div>

    <div class="djh-drawer-back" id="djhDrawerBack">
      <div class="djh-drawer">
        <div class="djh-dr-grab" id="djhDrGrab" title="点击合起岁录"><i></i></div>
        <div class="djh-dr-head">
          <div class="djh-dr-brand">刀剑遣流年</div>
          <div class="djh-dr-tabs">
            <button type="button" class="djh-dr-tab active" data-drtab="self">主角岁录<i class="djh-tab-dot"></i></button>
            <button type="button" class="djh-dr-tab" data-drtab="npcs">人物志<i class="djh-tab-dot"></i></button>
            <button type="button" class="djh-dr-tab" data-drtab="story">剧情岁时<i class="djh-tab-dot"></i></button>
            <button type="button" class="djh-dr-tab" data-drtab="bag">行囊装备<i class="djh-tab-dot"></i></button>
          </div>
          <div class="djh-dr-acts">
            <button type="button" class="djh-sp-act" id="djhDrFw" title="打开流年风物志（十二州势力、人物、风声、榜谱与通识）">风物志</button>
            <button type="button" class="djh-sp-act" id="djhDrTone" title="切换 素宣 / 暖笺 / 玄墨">${savedTheme === 'dark' ? '玄墨' : '素宣'}</button>
            <button type="button" class="djh-sp-act" id="djhDrReader" title="调整正文字体、字号、行距与三套皮肤">阅读</button>
            <button type="button" class="djh-sp-act" id="djhDrToForge">流年匣</button>
            <button type="button" class="djh-sp-act" id="djhDrClose">收起</button>
          </div>
        </div>
        <div class="djh-dr-body" id="djhDrawerBody"></div>
      </div>
    </div>

    <div class="djh-back" id="djhBackdrop">
      <div class="djh-folio">
        ${FORGE_DARK_IMG && FORGE_DARK_IMG.startsWith('data:image/') ? `<img class="djh-folio-bg is-dark" src="${FORGE_DARK_IMG}" alt="" aria-hidden="true">` : ''}
        ${FORGE_XUAN_IMG && FORGE_XUAN_IMG.startsWith('data:image/') ? `<img class="djh-folio-bg is-xuan" src="${FORGE_XUAN_IMG}" alt="" aria-hidden="true">` : ''}
        <div class="djh-folio-veil"></div>
        <header class="djh-f-top">
          <div class="djh-f-brand">
            <span class="djh-f-brand-title">刀剑遣流年</span>
            <span class="djh-f-brand-sep"></span>
            <span class="djh-f-brand-sub" id="djhForgeTitle">流年匣 · 武学研习</span>
            <span class="djh-f-brand-date" id="djhSpineDate">元狩二年 · 三月</span>
          </div>
          <div class="djh-sp-foot">
            <button class="djh-sp-act" id="djhOpenDrawer" type="button">岁录</button>
            <button class="djh-sp-act" id="djhOpenFw" type="button" title="打开流年风物志（十二州势力、人物、风声、榜谱与通识）">风物志</button>
            <button class="djh-sp-act" id="djhOpenReader" type="button">阅读</button>
            <button class="djh-sp-act" id="djhTheme" type="button">${savedTheme === 'dark' ? '玄墨' : '素宣'}</button>
            <button class="djh-sp-act" id="djhClose" type="button">合匣</button>
          </div>
        </header>
        <div class="djh-f-stage">
          <aside class="djh-spine">
            <nav class="djh-nav">
              <button class="djh-nav-btn active" data-tab="train" type="button"><span>研武</span></button>
              <button class="djh-nav-btn" data-tab="craft" type="button"><span>创招</span></button>
              <button class="djh-nav-btn" data-tab="sect" type="button"><span>立派</span></button>
              <button class="djh-nav-btn" data-tab="map" type="button"><span>舆图</span></button>
              <button class="djh-nav-btn" data-tab="play" type="button"><span>坊市</span></button>
            </nav>
          </aside>
          <main class="djh-main" id="djhBody"></main>
        </div>
      </div>
    </div>
    <div class="djh-rd-back" id="djhReaderBack">
      <div class="djh-rd-sheet" id="djhReaderSheet"></div>
    </div>
    <aside class="djh-fan-dock" id="djhFanDock" aria-label="在场人物丹青浮窗栏">
      <div class="djh-fan-list" id="djhFanList"></div>
      <button type="button" class="djh-fan-fold" id="djhFanFold" title="收起或展开在场人物栏">收</button>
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

    // 2. 岁录底部向上展开抽屉
    const db = $id('djhDrawerBack');
    lockBackdrop(db, 0);
    const dr = db ? db.querySelector('.djh-drawer') : null;
    if (dr) {
      if (compact) {
        const dh = Math.max(360, Math.round(h * 0.92));
        dr.style.width = `${w}px`;
        dr.style.height = `${dh}px`;
        dr.style.maxHeight = `${h}px`;
      } else {
        const dh = Math.min(740, Math.max(380, Math.round(h * 0.84)));
        dr.style.width = `${Math.min(1140, w)}px`;
        dr.style.height = `${dh}px`;
        dr.style.maxHeight = `${Math.max(380, h - 20)}px`;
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

    // 5. 在场人物团扇角标栏（用真实 visualViewport 像素锁定位，彻底根治移动端 Shadow DOM 内 top:50%/translateY(-50%) 飞到屏幕顶部）
    positionFanDock();

    // 6. 流年风物志（仅在挂载时存在，关闭即销毁 DOM）
    const fwb = $id('djhFwBack');
    if (fwb) {
      lockBackdrop(fwb, 0);
      const fwm = $id('djhFwModal');
      if (fwm) {
        if (compact) {
          fwm.style.width = `${w}px`;
          fwm.style.height = `${h}px`;
        } else {
          fwm.style.width = `${Math.min(1140, Math.max(320, w - 28))}px`;
          fwm.style.height = `${Math.min(800, Math.max(360, h - 28))}px`;
        }
      }
    }
  }

  const FAN_POS_KEY = 'djqln_fan_pos_v1';
  let fanDragged = false;
  let lastFanActAt = 0;

  function applyFanPos(left, top, save) {
    if (destroyed) return;
    const dock = $id('djhFanDock');
    if (!dock || !dock.classList.contains('has-items')) return;
    const { x: vx, y: vy, w: vw, h: vh } = getViewportRect();
    const compact = vw <= 760;
    const rect = dock.getBoundingClientRect();
    const fw = Math.max(38, Math.round(rect.width || (compact ? 54 : 64)));
    const fh = Math.max(34, Math.round(rect.height || 92));
    const minY = vy + (compact ? 52 : 16);
    const maxX = Math.max(vx + 6, vx + vw - fw - 8);
    const maxY = Math.max(minY, vy + vh - fh - (compact ? 78 : 16));
    const cx = Math.max(vx + 8, Math.min(maxX, Math.round(left)));
    const cy = Math.max(minY, Math.min(maxY, Math.round(top)));
    dock.style.left = `${cx}px`;
    dock.style.top = `${cy}px`;
    dock.style.right = 'auto';
    dock.style.bottom = 'auto';
    dock.style.transform = 'none';
    if (save) {
      try { localStorage.setItem(FAN_POS_KEY, JSON.stringify({ x: cx - vx, y: cy - vy })); } catch (e) {}
    }
  }

  function positionFanDock() {
    if (destroyed) return;
    const dock = $id('djhFanDock');
    if (!dock || !dock.classList.contains('has-items')) return;
    const { x: vx, y: vy, w: vw, h: vh } = getViewportRect();
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(FAN_POS_KEY) || 'null'); } catch (e) {}
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      applyFanPos(vx + saved.x, vy + saved.y, false);
      return;
    }
    const compact = vw <= 760;
    const rect = dock.getBoundingClientRect();
    const fw = Math.max(38, Math.round(rect.width || (compact ? 54 : 64)));
    const fh = Math.max(34, Math.round(rect.height || 92));
    const marginR = compact ? 8 : 14;
    const defX = vx + vw - fw - marginR;
    const defY = compact ? (vy + Math.round(vh * 0.32)) : (vy + Math.round((vh - fh) / 2));
    applyFanPos(defX, defY, false);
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
    selNpcName: '',
    openNpcs: new Set(),
    npcDelPending: null,
    npcEdit: false,
    revealedThoughts: new Set(),
    selProv: null,
    selArtKey: '',
    forgetPendingKey: '',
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
    craftMode: 'art', // 'art' (自创武学) | 'yunjin' (自创运劲法门) | 'xuanjing' (自创玄经)
    cName: '',
    cCat: '招式',
    cStyle: '剑',
    cLineage: '脉传',
    cEssence: '',
    yjName: '',
    yjAspect: '凝寒',
    yjMethod: '',
    yjSetPrimary: true,
    xjName: '',
    xjAspect: '秋霜肃杀',
    xjPhenom: '',
    xjFlaw: '',
    xjSetPrimary: true,
    shelvePending: false,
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
    show24hTime: (() => { try { return localStorage.getItem('djqln_show_24h') !== '0'; } catch (e) { return true; } })(),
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
    const clean = String(name || '侠').trim().replace(/[（(].*?[)）]/g, '').replace(/[·•・\s]+/g, '');
    const chars = Array.from(clean || '侠');
    const title = `${esc(name)}（暂未绘入丹青立绘）`;
    if (chars.length >= 3) {
      const [c0, c1, c2] = chars.slice(0, 3);
      return `<span class="djh-seal-stamp is-grid" title="${title}"><b>${esc(c0)}</b><b>${esc(c1)}</b><b>${esc(c2)}</b><i>印</i></span>`;
    }
    return `<span class="djh-seal-stamp" title="${title}"><b>${esc(chars.join(''))}</b><span>岁录印</span></span>`;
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
            return;
          }
          const fwWrap = img.closest('[data-fw-seal-name]');
          if (fwWrap && fwWrap.dataset.fwSealName) {
            fwWrap.innerHTML = makeSealHtml(fwWrap.dataset.fwSealName);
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
    const zhenyi = (npc.境界 && npc.境界.武道真意) ? ` · ${npc.境界.武道真意}` : '';
    const fav = Number(npc.好感 || 0);
    const pct = Math.max(2, Math.min(98, ((fav + 200) / 400) * 100));
    const thought = (npc.心声 && String(npc.心声).trim()) || '';
    const showThought = ui.revealedThoughts.has(name);
    const hasNpc = Boolean(sd.人物 && sd.人物[name]);
    const wpn = npc.手持兵刃 ? (typeof npc.手持兵刃 === 'string' ? npc.手持兵刃 : npc.手持兵刃.名称) : '';
    const zhaoshi = typeof npc.常用招式 === 'string' ? npc.常用招式 : (npc.常用招式 && npc.常用招式.名称 ? npc.常用招式.名称 : '');
    const mainImgHtml = portraitImgTag(spec, name, 'object-position:50% 18%;').replace('<img ', '<img class="djh-cg-main-img" ');
    const ambImgHtml = portraitImgTag(spec, '', 'object-position:50% 25%;').replace('<img ', '<img class="djh-npc-ambient" aria-hidden="true" ');

    modal.innerHTML = `
      ${!ui.cgPure ? ambImgHtml : ''}
      <div class="djh-cg-art ${spec.total > 1 ? 'can-cycle' : ''}" id="djhCgArtArea" title="${spec.total > 1 ? '点击画卷切换下一幅立绘' : esc(name)}">
        ${mainImgHtml}
        <div class="djh-cg-art-tools">
          ${spec.total > 1 ? `<button type="button" class="djh-cg-pill" id="djhCgNextBtn">↻ 换画 ${spec.idx + 1}/${spec.total}</button>` : ''}
          <button type="button" class="djh-cg-pill" id="djhCgPureBtn">${ui.cgPure ? '展开卷宗' : '纯画赏鉴'}</button>
          <button type="button" class="djh-cg-pill" id="djhCgCloseBtn">× 合画</button>
        </div>
        ${spec.total > 1 ? `<div class="djh-cg-art-hint">点击画卷切换下一幅（${spec.idx + 1} / ${spec.total}）</div>` : ''}
      </div>
      <div class="djh-cg-side">
        <div class="djh-npc-ed-head">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
            <h3 class="djh-npc-ed-name">${esc(name)}</h3>
            <span class="djh-mini-seal gold">${spec.total > 1 ? `${spec.idx + 1}/${spec.total}` : '丹青'}</span>
          </div>
          <div class="djh-npc-ed-sub">
            <div class="djh-npc-ed-realm">
              <span>${esc((realmText || '深浅未明') + zhenyi)}</span>
              ${npc.在场 ? '<span class="djh-mini-seal cel">在场</span>' : ''}
              ${npc.生死 === '已死' ? '<span class="djh-mini-seal">已逝</span>' : ''}
            </div>
            <div class="djh-npc-ed-id">${esc([npc.势力 || '独行', npc.身份 || '', npc.年龄 ? npc.年龄 + '岁' : ''].filter(Boolean).join(' · '))}</div>
          </div>
        </div>
        ${spec.caption ? `<div class="djh-cg-cap">${esc(spec.caption)}</div>` : ''}
        ${hasNpc ? `
          <div class="djh-npc-tl">
            <div class="djh-tl-node">
              <div class="djh-tl-k">去处 · 关系</div>
              <div class="djh-tl-v">${esc(npc.位置 || '行踪未明')} ｜ ${esc(npc.客观关系 || '陌路相逢')}</div>
            </div>
            ${(wpn || zhaoshi) ? `<div class="djh-tl-node">
              <div class="djh-tl-k">武学 · 兵刃</div>
              <div class="djh-tl-v">${esc([wpn && wpn !== '无' ? wpn : '', zhaoshi && zhaoshi !== '无' ? zhaoshi : ''].filter(Boolean).join(' ｜ ') || '未显')}</div>
            </div>` : ''}
            <div class="djh-tl-node">
              <div class="djh-tl-k">情谊 · 好感 <span class="djh-bond-num">（${fav > 0 ? '+' + fav : fav}）</span></div>
              <div class="djh-bond-line">
                <span class="djh-bond-rail"><i class="djh-bond-dot" style="left:${pct}%;"></i></span>
                <span class="djh-bond-word">${esc(npc.情谊 && npc.情谊 !== '无' ? npc.情谊 : '素昧')}</span>
              </div>
            </div>
            <div class="djh-tl-node">
              <div class="djh-thought-box" style="border-top:none;padding-top:0;">
                <button type="button" class="djh-thought-btn ${showThought ? 'open' : ''}" id="djhCgThoughtBtn">
                  <span class="djh-th-lbl"><i class="djh-th-seal">心声</i><span>${showThought ? '此刻所思' : '笺封未启'}</span></span>
                  <span class="djh-th-act">${showThought ? '合笺' : '启笺'}</span>
                </button>
                ${showThought ? `<div class="djh-thought-txt">${thought ? `「${esc(thought)}」` : '暂未流露心绪，随相处渐明。'}</div>` : ''}
              </div>
            </div>
          </div>
        ` : `<div class="djh-tl-v">该人物尚未入本局岁录档案，已为你展开丹青立绘全卷。</div>`}
        <div class="djh-cg-foot">${spec.total > 1 ? '轻点画卷可换下一幅丹青；点画外暗处合画' : '点画外暗处或右上角「合画」即可返回正文'}</div>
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
    if (foldBtn) foldBtn.textContent = ui.fanFolded ? `在场·${present.length}` : '收';
    listEl.innerHTML = present.map(({ name, spec }) => `
      <button type="button" class="djh-fan-btn" data-fan-open="${esc(name)}" title="赏鉴「${esc(name)}」丹青立绘">
        <span class="djh-fan-frame">
          <span class="djh-fan-oct-outer"><span class="djh-fan-ring">${portraitImgTag(spec, name)}</span></span>
          ${TASSEL_SVG}
        </span>
        <span class="djh-fan-name">${esc(name)}</span>
      </button>
    `).join('');
    bindPortraitImgFallback(listEl);
    listEl.querySelectorAll('[data-fan-open]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (fanDragged || (Date.now() - lastFanActAt) < 420) return;
        openCgModal(btn.dataset.fanOpen);
      });
    });
    positionFanDock();
    try { hostWin.requestAnimationFrame(() => positionFanDock()); } catch (_) {}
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
            color-scheme: var(--dj-color-scheme, only light) !important;
            forced-color-adjust: none !important;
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
    de.setAttribute('data-dj-24h', ui.show24hTime ? '1' : '0');

    if (ui.storyTone === 'warm') {
      set('--dj-color-scheme', 'only light');
      set('--dj-sc-art-blend', 'multiply');
      set('--dj-sc-art-op', '.74');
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
      set('--dj-color-scheme', 'dark');
      set('--dj-sc-art-blend', 'normal');
      set('--dj-sc-art-op', '.56');
      set('--dj-story-bg', 'linear-gradient(180deg,#0f151a 0%,#0b1014 100%)');
      set('--dj-story-ink', '#e9e2d4');
      set('--dj-story-quote', '#9bd2d4');
      set('--dj-story-shadow', '0 16px 40px rgba(0,0,0,.56), inset 0 0 0 1px rgba(214,182,118,.12)');
      set('--dj-card-bg', 'linear-gradient(155deg,#121920 0%,#0d1318 100%)');
      set('--dj-sc-veil', 'linear-gradient(95deg,rgba(14,20,25,.95) 0%,rgba(14,20,25,.84) 56%,rgba(14,20,25,.38) 100%)');
      set('--dj-card-surface', 'rgba(18,25,31,.86)');
      set('--dj-card-gain-bg', 'rgba(46,22,22,.78)');
      set('--dj-card-code-bg', 'rgba(0,0,0,.38)');
      set('--dj-card-ink', '#efe8da');
      set('--dj-card-soft', '#cfc8ba');
      set('--dj-card-mute', '#849097');
      set('--dj-card-line', 'rgba(214,182,118,.30)');
      set('--dj-card-cel', '#7bc2c4');
      set('--dj-card-gold', '#d6b676');
      set('--dj-card-red', '#df7068');
      set('--dj-card-gz-bg', 'linear-gradient(155deg,#181713 0%,#12110e 62%,#0e0d0b 100%)');
      set('--dj-card-gz-ink', '#e8dfcc');
      set('--dj-card-gz-ring', 'rgba(34,31,24,.78)');
      set('--dj-card-gz-box', 'rgba(28,26,21,.78)');
      set('--dj-card-bt-bg', '#10161c');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(14,20,25,.58) 0%,rgba(12,17,22,.90) 100%)');
      set('--dj-card-bt-filter', 'brightness(.36) contrast(1.12)');
      set('--dj-cb-veil', 'linear-gradient(96deg,rgba(14,20,25,.95) 0%,rgba(14,20,25,.84) 48%,rgba(12,17,22,.36) 100%)');
      set('--dj-cb-img-filter', 'invert(.92) hue-rotate(180deg) brightness(.84) contrast(1.12)');
      set('--dj-dlg-bg', 'rgba(123,194,196,.08)');
      set('--dj-dlg-shadow', 'none');
      set('--dj-dlg-inline-bg', 'rgba(123,194,196,.11)');
    } else {
      set('--dj-color-scheme', 'only light');
      set('--dj-sc-art-blend', 'multiply');
      set('--dj-sc-art-op', '.76');
      set('--dj-story-bg', 'linear-gradient(180deg,#f9f7f1 0%,#f3eee3 100%)');
      set('--dj-story-ink', '#1b2429');
      set('--dj-story-quote', '#21484c');
      set('--dj-story-shadow', '0 12px 32px rgba(18,26,32,.10), inset 0 1px 0 rgba(255,254,250,.92)');
      set('--dj-card-bg', 'linear-gradient(155deg,#f8f5ec 0%,#efe8da 100%)');
      set('--dj-sc-veil', 'linear-gradient(95deg,rgba(249,246,238,.94) 0%,rgba(249,246,238,.80) 52%,rgba(249,246,238,.26) 100%)');
      set('--dj-card-surface', 'rgba(255,254,250,.84)');
      set('--dj-card-gain-bg', 'rgba(255,250,245,.90)');
      set('--dj-card-code-bg', 'rgba(26,35,40,.05)');
      set('--dj-card-ink', '#1a2328');
      set('--dj-card-soft', '#37444b');
      set('--dj-card-mute', '#778186');
      set('--dj-card-line', 'rgba(173,138,75,.34)');
      set('--dj-card-cel', '#2a5b60');
      set('--dj-card-gold', '#ad8a4b');
      set('--dj-card-red', '#a9322c');
      set('--dj-card-gz-bg', 'linear-gradient(155deg,#f5eedb 0%,#ebe0c3 62%,#e3d3ae 100%)');
      set('--dj-card-gz-ink', '#251e16');
      set('--dj-card-gz-ring', 'rgba(245,238,219,.78)');
      set('--dj-card-gz-box', 'rgba(255,252,243,.58)');
      set('--dj-card-bt-bg', '#f6f2e8');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(247,243,234,.54) 0%,rgba(247,243,234,.86) 55%,rgba(247,243,234,.96) 100%)');
      set('--dj-card-bt-filter', 'none');
      set('--dj-cb-veil', 'linear-gradient(96deg,rgba(249,245,236,.95) 0%,rgba(249,245,236,.82) 48%,rgba(249,245,236,.24) 100%)');
      set('--dj-cb-img-filter', 'none');
      set('--dj-dlg-bg', 'rgba(42,91,96,.065)');
      set('--dj-dlg-shadow', 'none');
      set('--dj-dlg-inline-bg', 'rgba(42,91,96,.07)');
    }

    const hudTheme = ui.storyTone === 'night' ? 'dark' : 'light';
    const toneName = ui.storyTone === 'night' ? '玄墨' : (ui.storyTone === 'warm' ? '暖笺' : '素宣');
    root.setAttribute('data-theme', hudTheme);
    root.setAttribute('data-tone', ui.storyTone);
    const applyScheme = (el) => {
      if (!el || !el.style) return;
      el.style.colorScheme = hudTheme === 'dark' ? 'dark' : 'light';
      if (hudTheme !== 'dark') {
        try { el.style.colorScheme = 'only light'; } catch (_) {}
      }
    };
    applyScheme(hudHost);
    applyScheme(root);
    if (dockRoot) {
      dockRoot.setAttribute('data-theme', hudTheme);
      dockRoot.setAttribute('data-tone', ui.storyTone);
      applyScheme(dockHostEl);
      applyScheme(dockRoot);
    }
    const tBtn = $id('djhTheme');
    if (tBtn) tBtn.textContent = toneName;
    const dToneBtn = $id('djhDockToneBtn');
    if (dToneBtn) dToneBtn.textContent = toneName;
    const drToneBtn = $id('djhDrTone');
    if (drToneBtn) drToneBtn.textContent = toneName;
    const fwToneBtn = $id('djhFwThemeBtn');
    if (fwToneBtn) fwToneBtn.textContent = toneName;

    try {
      localStorage.setItem('djqln_story_font', ui.storyFont);
      localStorage.setItem('djqln_story_fs', ui.storyFs);
      localStorage.setItem('djqln_story_lh', ui.storyLh);
      localStorage.setItem('djqln_story_tone', ui.storyTone);
      localStorage.setItem('djqln_theme', hudTheme);
      localStorage.setItem('djqln_show_24h', ui.show24hTime ? '1' : '0');
    } catch (e) {}
    if (typeof decorateSceneHeaders === 'function') decorateSceneHeaders();
  }

  const KE_CN = ['', '一', '二', '三', '四', '五', '六', '七', '八'];
  const SHICHEN_BASE_HOUR = { 子: 23, 丑: 1, 寅: 3, 卯: 5, 辰: 7, 巳: 9, 午: 11, 未: 13, 申: 15, 酉: 17, 戌: 19, 亥: 21 };
  const KE_VAL_MAP = { '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8 };

  function calcShichen24h(sc, keToken) {
    if (!(sc in SHICHEN_BASE_HOUR)) return '';
    const baseH = SHICHEN_BASE_HOUR[sc];
    const pad = (n) => String(n).padStart(2, '0');
    if (keToken == null || keToken === '') {
      return `${pad(baseH)}:00～${pad((baseH + 2) % 24)}:00`;
    }
    const tk = String(keToken).trim();
    if (tk === '初') return `${pad(baseH)}:00`;
    if (tk === '正') return `${pad((baseH + 1) % 24)}:00`;
    if (tk === '末') return `${pad((baseH + 1) % 24)}:45`;
    const k = KE_VAL_MAP[tk] || (Number.isFinite(Number(tk)) ? Math.max(1, Math.min(8, Math.round(Number(tk)))) : 0);
    if (!k) return `${pad(baseH)}:00～${pad((baseH + 2) % 24)}:00`;
    const mins = (baseH * 60 + k * 15) % 1440;
    return `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
  }

  function extractSceneDate24h(rawDateText) {
    const s = String(rawDateText || '').trim();
    if (!s || /\(\s*\d{1,2}:\d{2}/.test(s) || /（\s*\d{1,2}:\d{2}/.test(s)) return '';
    const m = s.match(/([子丑寅卯辰巳午未申酉戌亥])(?:时(?:([一二两三四五六七八1-8])刻|([初正末]))|([一二两三四五六七八1-8])刻|([初正末])|时)/);
    if (!m) return '';
    return calcShichen24h(m[1], m[2] || m[3] || m[4] || m[5] || '');
  }

  function formatShichenLabelWithKe(t) {
    const sc = (t && t.时辰) || '辰';
    const rawKe = t && t.刻 != null ? Number(t.刻) : 0;
    const ke = Number.isFinite(rawKe) && rawKe >= 1 && rawKe <= 8 ? Math.round(rawKe) : 0;
    const base = ke ? `${sc}时${KE_CN[ke]}刻` : `${sc}时`;
    if (!ui.show24hTime) return base;
    const h24 = calcShichen24h(sc, ke || '');
    return h24 ? `${base}（${h24}）` : base;
  }

  function decorateSceneHeaders() {
    try {
      const nodes = hostDoc.querySelectorAll('.dj-sc-card .dj-sc-date');
      nodes.forEach((el) => {
        const oldBadge = el.querySelector('.dj-sc-24h');
        if (!ui.show24hTime) {
          if (oldBadge) oldBadge.remove();
          return;
        }
        const clone = el.cloneNode(true);
        clone.querySelectorAll('.dj-sc-24h').forEach((n) => n.remove());
        const baseText = (clone.textContent || '').trim();
        const h24 = extractSceneDate24h(baseText);
        if (!h24) return;
        const label = `（${h24}）`;
        if (oldBadge) {
          if (oldBadge.textContent !== label) oldBadge.textContent = label;
          return;
        }
        const span = hostDoc.createElement('span');
        span.className = 'dj-sc-24h';
        span.textContent = label;
        el.appendChild(span);
      });
    } catch (_) {}
  }

  applyStoryPrefs();
  try {
    let scDecTimer = null;
    const chatEl = hostDoc.getElementById('chat');
    if (chatEl && typeof MutationObserver === 'function') {
      const scObs = new MutationObserver(() => {
        if (scDecTimer) clearTimeout(scDecTimer);
        scDecTimer = setTimeout(() => { scDecTimer = null; decorateSceneHeaders(); }, 120);
      });
      scObs.observe(chatEl, { childList: true, subtree: true });
      addDisposer(() => {
        try { scObs.disconnect(); } catch (_) {}
        if (scDecTimer) { clearTimeout(scDecTimer); scDecTimer = null; }
      });
    }
  } catch (_) {}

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
        <div class="djh-rd-lbl"><span>全卷三套主题皮肤（正文与界面同步）</span></div>
        <div class="djh-rd-row">
          ${[['paper', '素宣 · 次世代'], ['warm', '暖笺 · 经典'], ['night', '玄墨 · 黑金']].map(([v, l]) => `<button type="button" class="djh-rd-pill ${ui.storyTone === v ? 'on' : ''}" data-rd-tone="${v}">${l}</button>`).join('')}
        </div>
      </div>
      <div class="djh-rd-sec" style="margin-top:14px;margin-bottom:0;">
        <div class="djh-rd-lbl"><span>时空表头 24 小时制注记（仅显示于表头与面板，不改正文）</span></div>
        <div class="djh-rd-row">
          <button type="button" class="djh-rd-pill ${ui.show24hTime ? 'on' : ''}" data-rd-24h="1">表头注记：开启（如 16:30）</button>
          <button type="button" class="djh-rd-pill ${!ui.show24hTime ? 'on' : ''}" data-rd-24h="0">表头注记：隐藏（纯古风）</button>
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
    sheet.querySelectorAll('[data-rd-24h]').forEach(b => b.addEventListener('click', () => { ui.show24hTime = b.dataset.rd24h === '1'; applyStoryPrefs(); renderReaderSheet(); render(); }));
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

      ${injs.length ? `<div class="djh-note-bar red"><strong>当前伤势</strong>${injs.map(ij => `${esc(ij.名称 || ij)}（${esc(ij.严重度 || '伤')}）`).join('、')}</div>` : ''}
      ${p.出身 ? `<div class="djh-note-bar"><strong>身世来历</strong>${esc(p.出身)}</div>` : ''}

      ${(() => {
        const mStatus = getMeridianText(p.经脉);
        const rIdx = Number(b.境 || 0);
        const rStage = String(b.阶段 || '无');
        const growthMap = { '初入': '新枝初发 · 支脉尚嫩，宜实战磨合养实', '稳固': '枝干长实 · 真气圆转，渐蓄满溢之势', '圆满': '满溢待生 · 气满枝头，可叩下一大境' };
        const growthDesc = rIdx === 0 ? '尚未开脉 · 须正经筑基吐纳冲开首脉' : (growthMap[rStage] || '经脉气机流转如常');
        const damagedArr = (p.经脉 && Array.isArray(p.经脉.受损处)) ? p.经脉.受损处.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
        const isBrittle = mStatus !== '通畅';
        if (goals.length) {
          return `<div class="djh-sec-h">大境破关 · 下一目标：${esc(bt.下一目标 || '待定')}</div>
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
        return `<div class="djh-sec-h">经脉树长势 · 下一阶段：${esc(bt.下一目标 || '顺势养实')}</div>
          <div class="djh-note-bar ${isBrittle ? 'red' : ''}" style="margin-bottom:10px;">
            <strong>${isBrittle ? esc(mStatus) : '脉势扎实'}</strong>
            ${esc(growthDesc)}${isBrittle ? ` ｜ 新枝虚浮或脉损（${damagedArr.length ? damagedArr.map(esc).join('、') : '需先压实或洗脉'}），切忌带虚强冲下一大境。` : '（小阶不设待办任务，逢真险实战与江湖波折自然稳枝；唯遇秘境、奇珍、绝悟、灌顶方许乘势连破。）'}
          </div>`;
      })()}

      <div class="djh-sec-h">已习武学（${arts.length} 门）与江湖营生</div>
      ${arts.length ? arts.map(a => `<div class="djh-row"><span><strong>${esc(a.name)}</strong> <span style="font-size:11.5px;color:var(--f-mute);margin-left:6px;">${esc(a.displayCat || a.cat)} · ${esc(a.lineage)}</span></span><span class="djh-chop">${esc(a.prof)}</span></div>`).join('') : '<div style="font-size:12.5px;color:var(--f-mute);padding:6px 0;">暂未习得武学。</div>'}
      ${(() => {
        const forgotten = loadForgottenArts(p.姓名);
        return forgotten.length ? `<div style="font-size:11.5px;color:var(--f-mute);padding:6px 0 8px;border-bottom:1px solid var(--f-line);letter-spacing:.08em;">旧艺封存（已散去，不入当前武学）：${forgotten.map(esc).join('、')}</div>` : '';
      })()}
      <div class="djh-row"><span>江湖营生</span><span>${livs.length ? livs.map(([k, v]) => `${esc(k)}（${esc(v)}）`).join('、') : '尚未涉足'}</span></div>
      <div class="djh-row"><span>手持兵刃</span><span>${esc(wpn)}</span></div>
      ${sect ? `<div class="djh-note-bar" style="margin-top:12px;"><strong>自建宗门</strong>${esc(sect.名称)}（${esc(sect.规模 || '草创')} · ${esc(sect.定位 || '江湖山门')} · ${esc(sect.驻地州 || '')}${sect.驻地名 ? '·' + esc(sect.驻地名) : ''}）｜弟子 ${sect.弟子数 || 0} 人｜堂口资金 ${formatSilver(sect.资金 || 0)}｜镇山武学：${esc(sect.镇山武学 || '待定')}</div>` : ''}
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
    const ties = sd.牵挂与恩怨 || {};
    const curTies = Array.isArray(ties.当前牵挂) ? ties.当前牵挂.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
    const ws = hostWin.DJQLN_WORLD_SITUATION || window.DJQLN_WORLD_SITUATION;
    const digest = ws && typeof ws.getPublicDigest === 'function' ? ws.getPublicDigest(sd) : null;
    const activeScheds = Array.isArray(jh.日程) ? jh.日程.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
    const autoPlotPaused = Boolean(pl.暂停自动接入);

    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">剧情卷宗与大景岁时</h2>
        <span class="djh-page-sub">天下大势：<strong style="color:var(--f-red);">${esc((digest && digest.trend) || jh.天下大势 || '承平暗涌')}</strong></span>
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
            <span class="djh-chop ${autoPlotPaused ? 'mute' : 'cel'}">${autoPlotPaused ? '已暂停' : '已开启'}</span>
          </span>
          <span class="djh-sched-sub">${autoPlotPaused
            ? '已暂停自动起线：自由游历不再自动抽签起线或推送候选风声，也不会清空已接取与已完结卷宗；仅当你主动提及时推进。'
            : '开启中：空闲游历越过冷却轮次后，后台会自动按所在州、前置与境界门槛抽签起线并切入第一幕；若眼下不想打断日常，可随时暂搁或关闭。'}</span>
        </span>
        <span style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
          ${pl.当前 ? `<button type="button" class="djh-btn ${ui.shelvePending ? 'red' : ''}" id="djhShelvePlot">${ui.shelvePending ? '再点确认暂搁' : '暂搁当前线'}</button>` : ''}
          <button type="button" class="djh-btn ${autoPlotPaused ? 'on' : ''}" id="djhToggleAutoPlot">${autoPlotPaused ? '恢复自动接取' : '关闭自动接取'}</button>
        </span>
      </div>
      ${digest && digest.bulletin ? `<div class="djh-note-bar"><strong>近期边报</strong>${esc(digest.bulletin)}</div>` : ''}
      ${curTies.length ? `<div class="djh-sec-h">当前牵挂（${curTies.length}）</div>${curTies.map(t => `<div class="djh-row"><span>• ${esc(t)}</span></div>`).join('')}` : ''}
      ${recs.length ? `<div class="djh-sec-h">已结剧情线记录</div>${recs.map(([k, v]) => `<div class="djh-row"><strong>${esc(k)}</strong><span class="djh-chop cel">${esc(v)}</span></div>`).join('')}` : ''}
      ${activeScheds.length ? `<div class="djh-sec-h">近期日程提醒（共 ${activeScheds.length} 项）</div><div class="djh-sched-tip">以下是后台正在逐日追踪的近期大事，天数会随剧情推进自动扣减；下方岁时历只是全年参考，不会被追踪。</div>${activeScheds.map(s => { const w = splitSchedPlace(s); return `<div class="djh-row"><span class="djh-sched-main"><strong>${esc(s.名称 || '')}</strong><span class="djh-sched-sub">${esc(w.where)}${w.when ? ' · ' + esc(w.when) : ''}</span></span><span class="djh-chop ${s.状态 === '进行中' ? '' : 'cel'}">${esc(s.状态 || '未至')}${s.距今天数 != null ? ' · ' + s.距今天数 + '日' : ''}</span></div>`; }).join('')}` : ''}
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
    const sectTypes = ['江湖山门', '市井武馆', '走镖行会', '商号船帮', '杏林医庐', '暗堂情报阁'];

    if (!sect) {
      const selProv = ui.sectProv || curProv;
      const selArt = ui.sectArt || (arts[0] ? arts[0].name : '');
      const needWen = ui.sectPayMode === 'real' ? 50000 : 0;
      const canFound = ui.sectName.trim().length >= 2 && silver >= needWen;
      const previewName = ui.sectName.trim() || '山门未定';
      return `
        <div class="djh-star-stage">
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

          <div class="djh-stat-strip" style="margin-bottom:14px;">
            <div class="djh-stat-cell"><div class="djh-stat-k">个人盘缠</div><div class="djh-stat-v">${formatSilver(silver)}</div></div>
            <div class="djh-stat-cell"><div class="djh-stat-k">当前修为</div><div class="djh-stat-v cel">${esc(getRealmName(p.境界))}</div></div>
            <div class="djh-stat-cell"><div class="djh-stat-k">当下归属</div><div class="djh-stat-v">${esc(p.势力 || '江湖散人')}</div></div>
            <div class="djh-stat-cell"><div class="djh-stat-k">开山口径</div><div class="djh-stat-v red">${ui.sectPayMode === 'real' ? '实扣 50 两置产' : '剧情直立落印'}</div></div>
          </div>

          <div class="djh-craft-panel" style="margin-top:0;">
            <div class="djh-form-fld" style="margin-bottom:12px;">
              <label>壹 · 择定堂口定位</label>
              <div class="djh-chip-row">
                ${sectTypes.map(t => `<button type="button" class="djh-chip ${ui.sectType === t ? 'on' : ''}" data-sect-type="${esc(t)}">${esc(t)}</button>`).join('')}
              </div>
              <select class="djh-select" id="djhSectType" style="display:none;">
                ${sectTypes.map(t => `<option value="${t}" ${ui.sectType === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>

            <div class="djh-form-grid">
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
      <div class="djh-star-stage">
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
    if (r >= 9) return { label: '玄门通天', bonus: 0.22, pityLimit: 3, doubleChance: 0.30, maxChance: 0.95 };
    if (r >= 8) return { label: '八生满溢', bonus: 0.15, pityLimit: 4, doubleChance: 0.20, maxChance: 0.92 };
    if (r >= 6) return { label: '六七生出体', bonus: 0.08, pityLimit: 4, doubleChance: 0, maxChance: 0.90 };
    return { label: '凡躯筑基', bonus: 0, pityLimit: 5, doubleChance: 0, maxChance: 0.88 };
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
      ok: realmOk && profOk && wujiOk, realmOk, profOk, wujiOk, yiCount, haveWuji, cost: 18, initProf: '意',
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
    const pityLimit = wProf.pityLimit || 5;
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

    const STAGE_META = [
      { key: '拙', no: '01', sub: '平拙入微 · 根基初定', x: 92, y: 268 },
      { key: '灵', no: '02', sub: '通灵化境 · 瞬影瞬变', x: 242, y: 224 },
      { key: '意', no: '03', sub: '心意融剑 · 招势自生', x: 406, y: 162 },
      { key: '心', no: '04', sub: '物我皆忘 · 随心无形', x: 572, y: 112 },
      { key: '道', no: '05', sub: '天人合一 · 技近乎道', x: 726, y: 54 },
    ];
    const curIdx = activeArt ? Math.max(0, PROF_ORDER.indexOf(activeArt.prof)) : 0;
    const activeReq = activeArt ? PROF_NEXT_REQ[activeArt.prof] : null;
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
            <div class="djh-star-foot-note">破招耗费：拙→灵 3｜灵→意 8｜意→心 15｜心→道 30</div>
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
            <circle cx="408" cy="166" r="132" fill="none" stroke="${railBase}" stroke-width=".9"/>
            <circle cx="436" cy="156" r="96" fill="none" stroke="${railBase}" stroke-width=".75" stroke-dasharray="3 6"/>
            <polyline points="${STAGE_META.map(s => `${s.x},${s.y}`).join(' ')}" fill="none" stroke="${railBase}" stroke-width="1.15"/>
            ${curIdx > 0 ? `<polyline points="${STAGE_META.slice(0, curIdx + 1).map(s => `${s.x},${s.y}`).join(' ')}" fill="none" stroke="url(#djOrbitLine)" stroke-width="2.0"/>` : ''}
            ${STAGE_META.map((s, idx) => {
              const reached = idx <= curIdx;
              const isCur = idx === curIdx;
              const isNext = idx === curIdx + 1;
              const costBadge = idx > 0 ? [0, 3, 8, 15, 30][idx] : 0;
              return `<g>
                ${(isCur || isNext) ? `<circle cx="${s.x}" cy="${s.y}" r="${isCur ? 30 : 24}" fill="url(#djStarHalo)"/>` : ''}
                ${isNext ? `<circle cx="${s.x}" cy="${s.y}" r="16" fill="none" stroke="${canActiveBreak ? '#d45850' : railBase}" stroke-width="1.1" stroke-dasharray="3 3"/>` : ''}
                <circle cx="${s.x}" cy="${s.y}" r="${isCur ? 6.8 : (reached ? 5.2 : 4)}" fill="${reached ? nodeReach : (isNext ? '#c9a663' : railBase)}" stroke="${isCur ? nodeCore : nodeReach}" stroke-width="1.2"/>
                <text x="${s.x}" y="${s.y - 20}" text-anchor="middle" fill="${reached ? inkMain : (isNext ? inkMain : inkDim)}" font-size="${isCur ? 25 : 20}" font-family="Noto Serif SC,Songti SC,serif" letter-spacing="2">「${s.key}」</text>
                <text x="${s.x}" y="${s.y + 24}" text-anchor="middle" fill="${reached ? inkMain : inkDim}" font-size="11.5" font-family="Noto Serif SC,Songti SC,serif" letter-spacing="1">${s.no} · ${s.key}${isNext ? `（需${costBadge}悟机）` : ''}</text>
                <text x="${s.x}" y="${s.y + 42}" text-anchor="middle" fill="${reached ? inkSub : inkDim}" font-size="10.5" font-family="Noto Serif SC,Songti SC,serif">${s.sub}</text>
              </g>`;
            }).join('')}
          </svg>

          ${pending.length ? `<div class="djh-note-bar red" style="padding:6px 0;margin-bottom:6px;"><strong>待报破招演出</strong>${pending.map(esc).join('；')}</div>` : ''}
          ${ui.trainReceipt ? `<div class="djh-note-bar" style="padding:6px 0;margin-bottom:6px;"><span>${esc(ui.trainReceipt)}</span> <button type="button" class="djh-btn on" id="djhSendTrain" style="margin-left:8px;padding:3px 10px;font-size:11.5px;">带破招令入剧情演出</button></div>` : ''}

          <div class="djh-star-bottom">
            <div class="djh-star-foot-note">
              <span>• 【${esc(activeArt.name)}】· ${esc(activeArt.lineage)}</span>
              <span>• 破招消耗：拙→灵 3｜灵→意 8｜意→心 15｜心→道 30 悟机</span>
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
    const pityLimit = wProf.pityLimit || 5;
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
            <span>七八生由招意逆推 · 招经同源</span>
            <em>耗 18 悟机 · 初成「意」</em>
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
      const accent = isDark ? '#8ad3d5' : '#2a5b60';
      const gold = isDark ? '#f4d898' : '#ad8a4b';
      bodyHtml = `
        <div class="djh-gate-strip">
          ${yGate.items.map(it => `<div class="djh-gate-pill ${it.ok ? 'ok' : ''}"><span class="djh-gate-mark">${it.ok ? '✓' : '·'}</span><span>${esc(it.text)}</span></div>`).join('')}
        </div>
        <div class="djh-craft-split">
          <div class="djh-craft-panel" style="margin-top:0;">
            <div class="djh-form-fld" style="margin-bottom:12px;">
              <label>壹 · 运劲法门雅名（2～14 字）</label>
              <input class="djh-input" id="djhYjName" value="${esc(ui.yjName)}" maxlength="14" placeholder="如：听雪凝霜劲、寒江敛锋诀">
            </div>
            <div class="djh-form-fld" style="margin-bottom:12px;">
              <label>贰 · 择定主性相（点选或手写）</label>
              <div class="djh-chip-row" style="margin-bottom:8px;">
                ${yAspects.map(a => `<button type="button" class="djh-chip cel ${ui.yjAspect === a ? 'on' : ''}" data-yj-aspect="${esc(a)}">${esc(a)}</button>`).join('')}
              </div>
              <input class="djh-input" id="djhYjAspect" value="${esc(ui.yjAspect)}" maxlength="16" placeholder="自拟性相，如：清风化劲、沉雷蓄势">
            </div>
            <div class="djh-form-fld" style="margin-bottom:10px;">
              <label>叁 · 逆推束气法度（如何顺着本命招意收束离体真气）</label>
              <input class="djh-input" id="djhYjMethod" value="${esc(ui.yjMethod)}" maxlength="80" placeholder="如：借本命剑意将外放真气束于三寸剑脊，连斩不泄">
            </div>
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:12px;color:var(--f-soft);cursor:pointer;">
              <input type="checkbox" id="djhYjPrimary" ${ui.yjSetPrimary ? 'checked' : ''}>
              <span>落成后立即设为当前主修运劲法门</span>
            </label>
          </div>

          <div class="djh-draft-scroll yj">
            <div>
              <div class="djh-draft-top">
                <div>
                  <div class="djh-draft-title" id="djhYjPreviewName">${esc(ui.yjName.trim() || '未题运劲名')}</div>
                  <div class="djh-draft-sub">散修逆推 · 运劲法门 · 初成「意」</div>
                </div>
                <span class="djh-chop cel">同源平权</span>
              </div>
              <svg class="djh-emblem-svg" viewBox="0 0 280 86" aria-hidden="true">
                <circle cx="140" cy="43" r="34" fill="none" stroke="${accent}" stroke-opacity=".35" stroke-width="1"/>
                <circle cx="140" cy="43" r="24" fill="none" stroke="${gold}" stroke-opacity=".55" stroke-width="1" stroke-dasharray="3 4"/>
                <circle cx="140" cy="43" r="12" fill="none" stroke="${accent}" stroke-width="1.3"/>
                <line x1="36" y1="43" x2="104" y2="43" stroke="${accent}" stroke-opacity=".35" stroke-width="1"/>
                <line x1="176" y1="43" x2="244" y2="43" stroke="${accent}" stroke-opacity=".35" stroke-width="1"/>
                <circle cx="140" cy="43" r="3.5" fill="${gold}"/>
                <text x="58" y="36" fill="${accent}" font-size="10" font-family="Noto Serif SC,serif" opacity=".82">六十四脉</text>
                <text x="190" y="36" fill="${accent}" font-size="10" font-family="Noto Serif SC,serif" opacity=".82">招经同源</text>
              </svg>
              <div class="djh-draft-body">
                <div class="djh-draft-kv cel">
                  <b>主性相</b>
                  <span>${esc(ui.yjAspect.trim() || '凝寒')}</span>
                </div>
                <div class="djh-draft-kv">
                  <b>行气法度</b>
                  <span>${esc(ui.yjMethod.trim() || '顺本命招意收束离体真气，与自身武学百分之百招经同源、耗气减半。')}</span>
                </div>
              </div>
            </div>
            <div style="font-size:11px;color:var(--f-mute);line-height:1.6;position:relative;z-index:1;">
              与上五门拆经下放之运劲法门同档平权，无须跪拜大派即可稳渡七八生，亦是日后扩建百廿八脉自创《玄经》之骨架。
            </div>
          </div>
        </div>

        <div class="djh-star-bottom" style="margin-top:16px;">
          <div class="djh-star-foot-note">
            <span>• 运劲定位：七至八生散修逆推法门（初成「意」境 · 与自身招式同源）</span>
            <span>• 需消耗 <strong>18</strong> 份悟机（当前余 ${wujiCount} 份）</span>
          </div>
          <button type="button" class="djh-seal-action" id="djhDoCreateYunjin" ${canYj ? '' : 'disabled'}>
            <span class="djh-seal-chop"><b>逆</b><b>推</b><b>束</b><b>劲</b></span>
            <span class="djh-seal-action-txt">
              <strong>${!yGate.realmOk ? '未达六生圆满/七生' : (!yGate.profOk ? '尚缺一门「意」境招' : (!yGate.wujiOk ? `悟机尚缺（需 18）` : (ui.yjName.trim().length < 2 ? '请先拟定法门雅名' : '落印成法 · 写入岁录')))}</strong>
              <span>消耗 18 份悟机 · 初成即入「意」</span>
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
          <div class="djh-craft-panel" style="margin-top:0;">
            <div class="djh-form-fld" style="margin-bottom:12px;">
              <label>壹 · 《玄经》经名（2～14 字，天下玄经无品级、只论性相）</label>
              <input class="djh-input" id="djhXjName" value="${esc(ui.xjName)}" maxlength="14" placeholder="如：秋霜太素玄经、大江吞吐玄经">
            </div>
            <div class="djh-form-fld" style="margin-bottom:12px;">
              <label>贰 · 效法天地物候 / 主性相</label>
              <div class="djh-chip-row" style="margin-bottom:8px;">
                ${xAspects.map(a => `<button type="button" class="djh-chip ${ui.xjAspect === a ? 'on' : ''}" data-xj-aspect="${esc(a)}">${esc(a)}</button>`).join('')}
              </div>
              <input class="djh-input" id="djhXjAspect" value="${esc(ui.xjAspect)}" maxlength="20" placeholder="自拟天地性相">
            </div>
            <div class="djh-form-fld" style="margin-bottom:10px;">
              <label>叁 · 引玄异象（动用天地玄气时身周气象）</label>
              <input class="djh-input" id="djhXjPhenom" value="${esc(ui.xjPhenom)}" maxlength="70" placeholder="如：周身数丈秋风骤冷，草木结霜，剑锋嗡鸣与天风共振">
            </div>
            <div class="djh-xj-flaw-box">
              <div class="djh-form-fld">
                <label style="color:var(--f-red);font-weight:600;">肆 · 真实偏性 / 修习代价（必填，至少 4 字 · 杜绝全能神功）</label>
                <div class="djh-chip-row" style="margin-bottom:8px;">
                  ${xFlaws.map(fl => `<button type="button" class="djh-chip red ${ui.xjFlaw === fl ? 'on' : ''}" data-xj-flaw="${esc(fl)}">${esc(fl.split('：')[0])}</button>`).join('')}
                </div>
                <input class="djh-input" id="djhXjFlaw" value="${esc(ui.xjFlaw)}" maxlength="80" placeholder="必填：如「极寒损脉：连催三息以上须调息温脉，否则气血暗耗」">
              </div>
            </div>
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:12px;color:var(--f-soft);cursor:pointer;margin-top:10px;">
              <input type="checkbox" id="djhXjPrimary" ${ui.xjSetPrimary ? 'checked' : ''}>
              <span>证经落成后立即定为当前主修《玄经》</span>
            </label>
          </div>

          <div class="djh-draft-scroll xj">
            <div>
              <div class="djh-draft-top">
                <div>
                  <div class="djh-draft-title" id="djhXjPreviewName">${esc(ui.xjName.trim() ? `《${ui.xjName.trim().replace(/[《》]/g, '')}》` : '《未题玄经》')}</div>
                  <div class="djh-draft-sub" style="color:var(--f-red);">百廿八脉鼎炉 · 无品级 · 初成「意」</div>
                </div>
                <span class="djh-chop">开山证经</span>
              </div>
              <svg class="djh-emblem-svg" viewBox="0 0 280 86" aria-hidden="true">
                <circle cx="140" cy="43" r="36" fill="none" stroke="${gold}" stroke-opacity=".42" stroke-width="1"/>
                <polygon points="140,9 170,43 140,77 110,43" fill="none" stroke="${red}" stroke-opacity=".58" stroke-width="1"/>
                <circle cx="140" cy="43" r="18" fill="none" stroke="${gold}" stroke-width="1.2" stroke-dasharray="2 3"/>
                <circle cx="140" cy="43" r="4.5" fill="${red}"/>
                <text x="28" y="47" fill="${gold}" font-size="10" font-family="Noto Serif SC,serif" opacity=".88">百廿八脉</text>
                <text x="196" y="47" fill="${red}" font-size="10" font-family="Noto Serif SC,serif" opacity=".88">叩玄鼎炉</text>
              </svg>
              <div class="djh-draft-body">
                <div class="djh-draft-kv">
                  <b>天地性相与异象</b>
                  <span>${esc(ui.xjAspect.trim() || '秋霜肃杀')} — ${esc(ui.xjPhenom.trim() || '动念引玄，身周数丈气象相随')}</span>
                </div>
                <div class="djh-draft-kv red">
                  <b>偏性代价（铁律必载）</b>
                  <span>${esc(ui.xjFlaw.trim() || '尚未落笔：须写明真实偏性或修习代价，方可落印证经')}</span>
                </div>
              </div>
            </div>
            <div style="font-size:11px;color:var(--f-soft);line-height:1.65;position:relative;z-index:1;border-top:1px solid var(--f-line);padding-top:8px;">
              <strong style="color:var(--f-red);">天下回响：</strong>一旦显锋引动天地玄气，司玄阁必震动造册、武成监藏兵阁遣人品评入《玄经谱》、蛰龙会亦将暗中盯上你这条「破笼之路」。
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
      const canCraft = wujiCount >= tier.cost && ui.cName.trim().length >= 2;
      const styles = ui.cCat === '身法' ? ['贴身', '脱身', '长途'] : (ui.cCat === '秘艺' ? ['点穴', '暗器', '毒蛊', '音律', '易容'] : ['剑', '刀', '拳脚', '枪棍', '奇门']);
      bodyHtml = `
        <div class="djh-sec-h" style="margin-top:2px;">壹 · 择定传承品阶</div>
        <div class="djh-craft-tiers">
          ${Object.entries(CREATE_TIERS).map(([lin, t]) => `
            <button type="button" class="djh-tier-card ${ui.cLineage === lin ? 'on' : ''}" data-craft-lineage="${esc(lin)}">
              <strong><span>${esc(lin)}</span><span class="djh-chop ${lin === '心传' ? '' : 'cel'}" style="font-size:10px;">初成${esc(t.initProf)}</span></strong>
              <span>创成由本人天然领悟「${esc(t.initProf)}」境</span>
              <em>耗 ${t.cost} 份悟机</em>
            </button>
          `).join('')}
        </div>

        <div class="djh-sec-h" style="margin-top:4px;">贰 · 拟定招式名目与路数</div>
        <div class="djh-craft-split">
          <div class="djh-craft-panel" style="margin-top:0;">
            <div class="djh-form-fld" style="margin-bottom:12px;">
              <label>招式雅名（2～14 字）</label>
              <input class="djh-input" id="djhCreateName" value="${esc(ui.cName)}" maxlength="14" placeholder="如：听雨断流剑">
            </div>
            <div class="djh-form-fld" style="margin-bottom:12px;">
              <label>武学类别</label>
              <div class="djh-chip-row">
                ${['招式', '身法', '秘艺'].map(c => `<button type="button" class="djh-chip ${ui.cCat === c ? 'on' : ''}" data-craft-cat="${esc(c)}">${esc(c)}</button>`).join('')}
              </div>
              <select class="djh-select" id="djhCreateCat" style="display:none;">
                ${['招式', '身法', '秘艺'].map(c => `<option value="${c}" ${ui.cCat === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div class="djh-form-fld" style="margin-bottom:12px;">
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
              <input class="djh-input" id="djhCreateEssence" value="${esc(ui.cEssence)}" maxlength="50" placeholder="如：以静制动、斜掠听风破中门，收剑无声">
            </div>
          </div>

          <div class="djh-draft-scroll">
            <div>
              <div class="djh-draft-top">
                <div>
                  <div class="djh-draft-title" id="djhArtPreviewName">${esc(ui.cName.trim() || '未题招名')}</div>
                  <div class="djh-draft-sub">${esc(ui.cLineage)} · ${esc(ui.cCat)} · ${esc(ui.cStyle)}</div>
                </div>
                <span class="djh-chop">初成${esc(tier.initProf)}</span>
              </div>
              <div class="djh-draft-body" style="margin-top:14px;">
                <div class="djh-draft-kv">
                  <b>招意路数</b>
                  <span>${esc(ui.cEssence.trim() || '融百家之长自成一派，攻守转合自合己心。')}</span>
                </div>
                <div class="djh-draft-kv cel">
                  <b>耗费与同源</b>
                  <span>消耗 ${tier.cost} 份悟机 · 自创招式天然与己身真气相契</span>
                </div>
              </div>
            </div>
            <div style="font-size:11px;color:var(--f-mute);line-height:1.6;position:relative;z-index:1;">
              落印后即时入账并写入待报突破，可在下轮正文由 AI 自然演出顿悟创招经过并落下破招笺。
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
              <strong>${wujiCount < tier.cost ? `悟机尚缺（需 ${tier.cost}）` : (ui.cName.trim().length < 2 ? '请先拟定招式雅名' : '落印创招 · 写入岁录')}</strong>
              <span>消耗 ${tier.cost} 份悟机 · 初成即入「${esc(tier.initProf)}」</span>
            </span>
          </button>
        </div>
      `;
    }

    return `
      <div class="djh-star-stage">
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
        ${ui.trainReceipt ? `<div class="djh-note-bar" style="padding:7px 0;margin-bottom:8px;"><span>${esc(ui.trainReceipt)}</span> <button type="button" class="djh-btn on" id="djhSendTrain" style="margin-left:8px;padding:3px 10px;font-size:11.5px;">带破招令入剧情演出</button></div>` : ''}

        ${pillarsHtml}
        ${bodyHtml}
      </div>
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
        <strong>近期将至</strong>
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
    if (!list.length) {
      return '<div style="flex:1;display:flex;align-items:center;justify-content:center;font-size:13.5px;color:var(--f-mute);letter-spacing:.12em;">暂未录入符合条件的江湖人物。</div>';
    }
    let activeIdx = list.findIndex(([nm]) => nm === ui.selNpcName);
    if (activeIdx < 0) activeIdx = 0;
    const [name, n] = list[activeIdx];
    ui.selNpcName = name;

    const dead = n.生死 === '已死';
    const fav = Number(n.好感 || 0);
    const pctClamp = Math.max(2, Math.min(98, ((fav + 200) / 400) * 100));
    const showThought = ui.revealedThoughts.has(name);
    const realmText = n.境界 && typeof n.境界 === 'object' ? getRealmName(n.境界) : (typeof n.境界 === 'string' ? n.境界 : '深浅未明');
    const zhenyi = (n.境界 && n.境界.武道真意) ? ` · ${n.境界.武道真意}` : '';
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
    const ambImgHtml = cgSpec ? portraitImgTag(cgSpec, '', 'object-position:50% 22%;').replace('<img ', '<img class="djh-npc-ambient" aria-hidden="true" ') : '';

    return `
      ${ambImgHtml}
      <div class="djh-npc-dossier ${cgSpec ? '' : 'no-art'}" style="${dead ? 'opacity:.86;' : ''}">
        ${cgSpec ? `<div class="djh-npc-cg-wrap">
          <button type="button" class="djh-npc-cg-card" data-cg-open="${esc(name)}" title="点击赏鉴全卷丹青">
            ${portraitImgTag(cgSpec, name, 'object-position:50% 18%;')}
          </button>
          ${cgSpec.total > 1 ? `<button type="button" class="djh-npc-cg-swap" data-cg-cycle="${esc(name)}" title="切换「${esc(name)}」下一幅立绘">↻ ${cgSpec.idx + 1}/${cgSpec.total}</button>` : ''}
          <span class="djh-npc-cg-open-hint">轻点立绘 · 赏全卷</span>
        </div>` : `<div class="djh-npc-seal-stage">
          ${makeSealHtml(name)}
          <span class="djh-npc-seal-wm">${esc(realmText)}</span>
        </div>`}
        <div class="djh-npc-ed">
          <div class="djh-npc-ed-head">
            <div class="djh-npc-ed-name-row">
              <h3 class="djh-npc-ed-name">${esc(name)}</h3>
              <div class="djh-npc-ed-badges">
                ${n.在场 ? '<span class="djh-chop cel">在场</span>' : ''}
                ${dead ? '<span class="djh-chop">已逝</span>' : ''}
              </div>
            </div>
            <div class="djh-npc-ed-sub">
              <div class="djh-npc-ed-realm">
                <span>${esc(realmText + zhenyi)}</span>
                <span class="djh-mini-seal">${esc((realmText || '初').slice(0, 2))}</span>
              </div>
              <div class="djh-npc-ed-id">${esc([n.势力 || '独行', n.身份 || '身份未明', n.性别 || '', n.年龄 ? n.年龄 + '岁' : ''].filter(Boolean).join(' · '))}</div>
            </div>
          </div>
          <div class="djh-npc-tl">
            <div class="djh-tl-node">
              <div class="djh-tl-k">去处 · 气血真气</div>
              <div class="djh-tl-v" style="margin-bottom:7px;">${esc(n.位置 || '行踪未明')} ｜ ${esc(n.客观关系 || '陌路')}</div>
              <div class="djh-vitals" style="margin-bottom:4px;">
                <div>
                  <div class="djh-v-lbl"><span>气血</span><span>${hp} / 100</span></div>
                  <div class="djh-v-track"><div class="djh-v-fill hp" style="width:${Math.max(0, Math.min(100, hp))}%"></div></div>
                </div>
                <div>
                  <div class="djh-v-lbl"><span>真气</span><span>${qi} / 100</span></div>
                  <div class="djh-v-track"><div class="djh-v-fill qi" style="width:${Math.max(0, Math.min(100, qi))}%"></div></div>
                </div>
              </div>
              ${injs.length ? `<div class="djh-note-bar red" style="padding:6px 0;"><strong>当前伤势</strong>${injs.map(ij => `${esc(ij.名称 || ij)}（${esc(ij.严重度 || '伤')}）`).join('、')}</div>` : ''}
            </div>
            <div class="djh-tl-node">
              <div class="djh-tl-k">武学 · 兵刃 · 随身</div>
              <div class="djh-tl-v">${esc(wpn)} ｜ ${esc(zhaoshi)}${yunjin !== '无' ? ' ｜ ' + esc(yunjin) : ''}${itemText !== '无' ? '<br>随身：' + esc(itemText) : ''}</div>
            </div>
            <div class="djh-tl-node">
              <div class="djh-tl-k">情谊 · 好感 <span class="djh-bond-num">（${fav > 0 ? '+' + fav : fav}）</span></div>
              <div class="djh-bond-line">
                <span class="djh-bond-rail"><i class="djh-bond-dot" style="left:${pctClamp}%;"></i></span>
                <span class="djh-bond-word">${esc(n.情谊 && n.情谊 !== '无' ? n.情谊 : '素昧')}</span>
              </div>
            </div>
            <div class="djh-tl-node">
              <div class="djh-thought-box" style="border-top:none;padding-top:0;">
                <button type="button" class="djh-thought-btn ${showThought ? 'open' : ''}" data-npc-thought="${esc(name)}">
                  <span class="djh-th-lbl"><i class="djh-th-seal">心声</i><span>${showThought ? '此刻所思' : '笺封未启'}</span></span>
                  <span class="djh-th-act">${showThought ? '合笺' : '启笺'}</span>
                </button>
                ${showThought ? `<div class="djh-thought-txt">${thought ? `「${esc(thought)}」` : '暂未流露心绪，随相处渐明。'}</div>` : ''}
              </div>
            </div>
          </div>
          ${ui.npcEdit ? `<div class="djh-npc-edit-bar">
            <button type="button" class="djh-npc-act" data-npc-move="up" data-npc-name="${esc(name)}" title="前移一位" ${activeIdx === 0 ? 'disabled' : ''}>◀ 前移</button>
            <button type="button" class="djh-npc-act" data-npc-move="down" data-npc-name="${esc(name)}" title="后移一位" ${activeIdx === list.length - 1 ? 'disabled' : ''}>▶ 后移</button>
            <button type="button" class="djh-npc-act" data-npc-move="top" data-npc-name="${esc(name)}" title="移至最前" ${activeIdx === 0 ? 'disabled' : ''}>⤒ 置顶</button>
            <button type="button" class="djh-npc-act danger ${ui.npcDelPending === name ? 'armed' : ''}" data-npc-del="${esc(name)}" title="从人物志移除（再点一次确认）">${ui.npcDelPending === name ? '再点确认删除' : '✕ 删除此人'}</button>
          </div>` : ''}
        </div>
      </div>
      <div class="djh-npc-strip">
        ${list.map(([nm, item]) => {
          const sp = resolvePortraitSpec(nm);
          const isCur = nm === name;
          const rTxt = item.境界 && typeof item.境界 === 'object' ? getRealmName(item.境界) : (typeof item.境界 === 'string' ? item.境界 : '');
          return `<button type="button" class="djh-npc-chip ${isCur ? 'on' : ''}" data-npc-select="${esc(nm)}" data-npc-toggle="${esc(nm)}">
            <span class="djh-npc-chip-ava">${sp ? portraitImgTag(sp, nm) : esc(Array.from(nm)[0] || '印')}</span>
            <span class="djh-npc-chip-meta">
              <span class="djh-npc-chip-name">${esc(nm)}${item.在场 ? ' ·' : ''}</span>
              <span class="djh-npc-chip-sub">${esc(rTxt || item.势力 || '江湖')}</span>
            </span>
          </button>`;
        }).join('')}
      </div>
    `;
  }

  function renderNpcs(sd) {
    const npcs = sd.人物 && typeof sd.人物 === 'object' ? Object.entries(sd.人物).filter(([k]) => k !== '$meta') : [];
    return `
      <div class="djh-npc-shell">
        <div class="djh-npc-topbar">
          <div class="djh-npc-topbar-l">
            <input class="djh-npc-search" id="djhNpcSearch" value="${esc(ui.npcQuery)}" placeholder="检索姓名、势力或州府…">
            <span style="font-size:11.5px;color:var(--f-mute);letter-spacing:.08em;">已入志 ${npcs.length} 人</span>
          </div>
          <div class="djh-npc-topbar-r">
            <button type="button" class="djh-npc-ftag ${ui.npcFilter === 'all' ? 'on' : ''}" data-nf="all">全部</button>
            <button type="button" class="djh-npc-ftag ${ui.npcFilter === 'here' ? 'on' : ''}" data-nf="here">在场</button>
            <button type="button" class="djh-npc-ftag ${ui.npcFilter === 'alive' ? 'on' : ''}" data-nf="alive">在世</button>
            <button type="button" class="djh-npc-ftag ${ui.npcFilter === 'dead' ? 'on' : ''}" data-nf="dead">故人</button>
            <button type="button" class="djh-npc-ftag ${ui.npcEdit ? 'on' : ''}" id="djhNpcEditBtn" title="开启后可调整人物顺序或删除人物">${ui.npcEdit ? '完成编辑' : '编辑'}</button>
          </div>
        </div>
        <div id="djhNpcListWrap" style="position:relative;flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden;">${renderNpcListHtml(sd)}</div>
      </div>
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
      <div class="djh-note-bar" style="margin-bottom:12px;"><strong>朝野边报</strong>${esc(digest.bulletin)}</div>` : ''}

      <div class="djh-map-stage">
        ${MAP_IMG && MAP_IMG.startsWith('data:image/') ? `<img class="djh-map-bg" src="${MAP_IMG}" alt="大景十二州舆图">` : ''}
        ${Object.entries(MAP_NODES).map(([name, pt]) => {
          const cls = name === curProv ? 'here' : (name === sel ? 'sel' : '');
          const dot = name === curProv ? '<i class="djh-pin-dot" aria-hidden="true"></i>' : '';
          const bdg = pAlerts[name] && pAlerts[name].badge ? ` · ${pAlerts[name].badge}` : '';
          return `<button type="button" class="djh-pin ${cls}" data-prov="${esc(name)}" style="left:${pt.x}%;top:${pt.y}%;">${dot}${esc(name)}${bdg ? `<span class="djh-pin-bdg">${esc(bdg)}</span>` : ''}</button>`;
        }).join('')}
      </div>

      <div class="djh-2col">
        <div>
          <div class="djh-sec-h">${esc(sel)} · 治所${esc(node.cap)}${selAlert.badge ? ` <span class="djh-chop" style="margin-left:6px;">${esc(selAlert.badge)}</span>` : ''}</div>
          ${node.poem ? `<div class="djh-note-bar" style="font-style:italic;letter-spacing:.08em;line-height:1.85;margin-bottom:10px;">「${esc(node.poem)}」</div>` : ''}
          ${selAlert.note ? `<div class="djh-note-bar red" style="margin-bottom:10px;"><strong>本州态势</strong>${esc(selAlert.note)}</div>` : ''}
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
        <div class="djh-note-bar" style="margin-bottom:10px;">
          <strong>营生口碑</strong>${livs.length ? livs.map(([k, v]) => `${esc(k)}（${esc(v)}）`).join(' ｜ ') : '尚未涉足固定营生，揭榜履约即可记入岁录'}
        </div>
        ${gate.ok ? '' : `<div class="djh-note-bar red" style="margin-bottom:10px;"><strong>场景门控</strong>${esc(gate.reason)}（仅可翻阅随身账本，暂不可揭榜）。</div>`}
        <div class="djh-sec-h">${esc(curProv)} · 本州挂牌营生委托</div>
        ${jobs.length ? `<div class="djh-bounty-grid">${jobs.map(j => `
          <div class="djh-bounty-card">
            <div>
              <div class="djh-bounty-top">
                <div class="djh-bounty-title">${esc(j.title)}</div>
                <span class="djh-chop cel" style="flex-shrink:0;">${esc(j.kind)} · ${esc(j.rank)}</span>
              </div>
              <div class="djh-bounty-desc" style="margin-top:6px;">${esc(j.desc)}</div>
            </div>
            <div class="djh-bounty-foot">
              <span class="djh-goods-price">佣金 ${esc(j.payText)}</span>
              <button type="button" class="djh-btn ${gate.ok ? 'on' : ''}" ${gate.ok ? '' : 'disabled'} data-take-job="${esc(j.title)}" data-job-kind="${esc(j.kind)}">揭榜承接</button>
            </div>
          </div>
        `).join('')}</div>` : '<div style="font-size:12.5px;color:var(--f-mute);">营生引擎就绪后自动刷新本州委托。</div>'}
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
          ? `<div class="djh-note-bar" style="margin-bottom:10px;"><strong>${esc(curProv)}市肆</strong>实扣银两采买本地特产、常备药械或变卖他州货品，落账即回写岁录。</div>`
          : `<div class="djh-note-bar red" style="margin-bottom:10px;"><strong>场景门控锁定</strong>${esc(gate.reason)}（当前仅作随身《十二州行情录》只读翻阅）。</div>`}
        ${ui.marketMsg ? `<div class="djh-note-bar" style="margin-bottom:10px;"><strong>货栈回执</strong>${esc(ui.marketMsg)}</div>` : ''}

        <div class="djh-sec-h">壹 · ${esc(curProv)}本地特产与常备药械</div>
        <div class="djh-goods-grid">
          ${localGoods.map(g => {
            const own = bag[g.name] ? Number(bag[g.name].数量 || 0) : 0;
            return `<div class="djh-goods-card ${own > 0 ? 'owned' : ''}">
              <div>
                <div class="djh-goods-head">
                  <strong>${esc(g.name)}</strong>
                  <span class="djh-goods-price">${formatSilver(g.buyWen)}</span>
                </div>
                <div class="djh-goods-sub">本地原产 · ${esc(g.trendTag)}${own ? ` · 囊中余 ${own} 份` : ''}</div>
              </div>
              <div class="djh-goods-acts">
                ${own > 0 ? `<button type="button" class="djh-btn" ${gate.ok ? '' : 'disabled'} data-sell-name="${esc(g.name)}" data-sell-wen="${g.sellWen}">售(${formatSilver(g.sellWen)})</button>` : ''}
                <button type="button" class="djh-btn ${gate.ok ? 'on' : ''}" ${gate.ok ? '' : 'disabled'} data-buy-name="${esc(g.name)}" data-buy-wen="${g.buyWen}" data-buy-desc="${esc(curProv + '特产货品')}">买 1 份</button>
              </div>
            </div>`;
          }).join('')}
          ${mkt.supplies.map(s => `
            <div class="djh-goods-card">
              <div>
                <div class="djh-goods-head">
                  <strong>${esc(s.name)}</strong>
                  <span class="djh-goods-price">${formatSilver(s.buyWen)}</span>
                </div>
                <div class="djh-goods-sub">${esc(s.desc)}</div>
              </div>
              <div class="djh-goods-acts">
                <button type="button" class="djh-btn ${gate.ok ? 'on' : ''}" ${gate.ok ? '' : 'disabled'} data-buy-name="${esc(s.name)}" data-buy-wen="${s.buyWen}" data-buy-desc="${esc(s.desc)}">买 1 份</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="djh-sec-h">贰 · 他州货品在本州收购行情（跨州倒货价差）</div>
        <div class="djh-goods-grid">
          ${foreignGoods.map(g => {
            const own = bag[g.name] ? Number(bag[g.name].数量 || 0) : 0;
            return `<div class="djh-goods-card ${own > 0 ? 'owned' : ''}">
              <div>
                <div class="djh-goods-head">
                  <strong>${esc(g.name)}</strong>
                  <span class="djh-goods-price">收 ${formatSilver(g.sellWen)}</span>
                </div>
                <div class="djh-goods-sub">产自${esc(g.originProv)} · ${esc(g.trendTag)}${own ? ` · 囊中余 ${own} 份` : ''}</div>
              </div>
              <div class="djh-goods-acts">
                ${own > 0
                  ? `<button type="button" class="djh-btn on" ${gate.ok ? '' : 'disabled'} data-sell-name="${esc(g.name)}" data-sell-wen="${g.sellWen}">变现 1 份</button>`
                  : `<span style="font-size:11px;color:var(--f-mute);">囊中无此货</span>`}
              </div>
            </div>`;
          }).join('')}
        </div>
      `;
    } else {
      const wagers = [50, 200, 500, 1000, 5000];
      const kinds = [['big', '押大 1:1'], ['small', '押小 1:1'], ['odd', '押单 1:1'], ['even', '押双 1:1'], ['triple', '豹子 1:24']];
      const rA = REALM_INFO[ui.sparA] || REALM_INFO[0];
      const rB = REALM_INFO[ui.sparB] || REALM_INFO[0];
      const diff = ui.sparA - ui.sparB;
      let verdict = '势均力敌，全凭招式火候、兵器克制与临阵决断。';
      let verdictTone = 'cel';
      if (diff >= 3) { verdict = '己方高出三境以上【天堑碾压】：敌若无顶级奇珍暗算，难接三招。'; verdictTone = 'cel'; }
      else if (diff === 2) { verdict = '己方高出两境【境界压制】：真气厚重稳占先手。'; verdictTone = 'cel'; }
      else if (diff <= -3) { verdict = '敌方高出三境以上【天堑绝险】：正面无胜算，唯宜脱身周旋。'; verdictTone = 'red'; }
      else if (diff === -2) { verdict = '敌方高出两境【境界压制】：硬撼必创，须借地形奇谋破局。'; verdictTone = 'red'; }
      contentHtml = `
        <div class="djh-2col">
          <div class="djh-casino-tray">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong style="font-size:14.5px;letter-spacing:.18em;color:var(--f-ink);">瓦市骰宝台</strong>
              <span class="djh-chop ${gate.ok ? 'cel' : ''}">${gate.ok ? '真随机实算' : '荒野锁定'}</span>
            </div>
            ${gate.ok
              ? `<div style="font-size:12px;color:var(--f-soft);line-height:1.6;">身处城镇瓦市可亲手落注；在正文里直接打字押注亦会由后台无感真随机仲裁。</div>`
              : `<div class="djh-note-bar red"><strong>场景门控</strong>${esc(gate.reason)}。</div>`}
            <div>
              <div style="font-size:11px;color:var(--f-mute);letter-spacing:.14em;margin-bottom:6px;">筹码注额</div>
              <div class="djh-chip-row">
                ${wagers.map(w => `<button type="button" class="djh-chip ${ui.betWen === w ? 'on' : ''}" data-betw="${w}" ${gate.ok ? '' : 'disabled'}>${w >= 1000 ? (w / 1000) + '两' : w + '文'}</button>`).join('')}
              </div>
            </div>
            <div>
              <div style="font-size:11px;color:var(--f-mute);letter-spacing:.14em;margin-bottom:6px;">落注花色</div>
              <div class="djh-chip-row">
                ${kinds.map(([k, l]) => `<button type="button" class="djh-chip cel ${ui.betKind === k ? 'on' : ''}" data-betk="${k}" ${gate.ok ? '' : 'disabled'}>${l}</button>`).join('')}
              </div>
            </div>
            <div class="djh-dice-row" style="margin:6px 0;">
              ${ui.lastDice.map(d => `<div class="djh-die ${d === 1 || d === 4 ? 'red' : ''}">${DIE_FACE[d]}</div>`).join('')}
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <button type="button" class="djh-seal-action" id="djhRollBtn" ${gate.ok ? '' : 'disabled'}>
                <span class="djh-seal-chop"><b>落</b><b>注</b><b>开</b><b>盅</b></span>
                <span class="djh-seal-action-txt">
                  <strong>开盅实算</strong>
                  <span>当前注额 ${formatSilver(ui.betWen)}</span>
                </span>
              </button>
              ${ui.lastReceipt ? `<button type="button" class="djh-btn on" id="djhSendReceipt">带回执入剧情</button>` : ''}
            </div>
            ${ui.lastReceipt ? `<div class="djh-note-bar">${esc(ui.lastReceipt)}</div>` : ''}
          </div>

          <div class="djh-casino-tray">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong style="font-size:14.5px;letter-spacing:.18em;color:var(--f-ink);">十三境演武沙盘</strong>
              <span class="djh-chop ${verdictTone === 'red' ? '' : 'cel'}">境差 ${diff > 0 ? '+' + diff : diff}</span>
            </div>
            <div class="djh-spar-meter">
              <div class="djh-spar-side">
                <span>己方底盘</span>
                <b>${esc(rA[0])}</b>
                <span>战力基数 ${rA[1]}</span>
              </div>
              <div class="djh-spar-vs">较</div>
              <div class="djh-spar-side right">
                <span>敌方底盘</span>
                <b>${esc(rB[0])}</b>
                <span>战力基数 ${rB[1]}</span>
              </div>
            </div>
            <div style="display:grid;gap:10px;">
              <div class="djh-form-fld">
                <label>己方境界</label>
                <select class="djh-select" id="djhSparA">
                  ${REALM_INFO.map(([nm, base], i) => `<option value="${i}" ${ui.sparA === i ? 'selected' : ''}>境${i} · ${nm}（基数 ${base}）</option>`).join('')}
                </select>
              </div>
              <div class="djh-form-fld">
                <label>敌方境界</label>
                <select class="djh-select" id="djhSparB">
                  ${REALM_INFO.map(([nm, base], i) => `<option value="${i}" ${ui.sparB === i ? 'selected' : ''}>境${i} · ${nm}（基数 ${base}）</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="djh-draft-kv ${verdictTone === 'red' ? 'red' : 'cel'}">
              <b>态势评估</b>
              <span>${verdict}</span>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="djh-star-stage">
        <div class="djh-star-bar" style="border-bottom:1px solid var(--f-line);padding-bottom:12px;margin-bottom:14px;">
          <div class="djh-art-tabs">
            <button type="button" class="djh-art-pill ${ui.playSub === 'jobs' ? 'on' : ''}" data-psub="jobs">营生委托榜</button>
            <button type="button" class="djh-art-pill ${ui.playSub === 'market' ? 'on' : ''}" data-psub="market">十二州行市</button>
            <button type="button" class="djh-art-pill ${ui.playSub === 'casino' ? 'on' : ''}" data-psub="casino">瓦市骰宝与沙盘</button>
          </div>
          <div class="djh-wuji-meter">
            <span class="djh-chop ${gate.ok ? 'cel' : ''}" style="font-size:10.5px;">${esc(curProv)} · ${gate.ok ? '坊市开市' : '野外只读'}</span>
            <span>盘缠 <b class="djh-wuji-num">${formatSilver(silver)}</b></span>
          </div>
        </div>
        ${contentHtml}
      </div>
    `;
  }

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
      const fMap = { train: '流年匣 · 武学研习', craft: '流年匣 · 自创武学', sect: '流年匣 · 开宗立派', map: '流年匣 · 十二州舆图', play: '流年匣 · 瓦市坊市' };
      fTitle.textContent = fMap[ui.tab] || '流年匣 · 武学研习';
    }

    syncDockBar(sd);
    syncFanDock(sd);
    if (skipBodies) return;

    // 1. 渲染悬浮流年匣互动工坊（研武 / 创招 / 立派 / 舆图 / 坊市）
    const body = $id('djhBody');
    if (body) {
      if (ui.tab === 'train') body.innerHTML = renderTrain(sd);
      else if (ui.tab === 'craft') body.innerHTML = renderCraft(sd);
      else if (ui.tab === 'sect') body.innerHTML = renderSectWorkshop(sd);
      else if (ui.tab === 'map') body.innerHTML = renderMap(sd);
      else if (ui.tab === 'play') body.innerHTML = renderPlay(sd);
      else body.innerHTML = renderTrain(sd);
    }

    // 2. 渲染岁录全画幅档案（主角岁录 / 人物志 / 剧情岁时 / 行囊装备）
    const drBody = $id('djhDrawerBody');
    if (drBody) {
      drBody.classList.toggle('is-npc-stage', ui.drawerTab === 'npcs');
      if (ui.drawerTab === 'self') drBody.innerHTML = renderSelf(sd);
      else if (ui.drawerTab === 'npcs') drBody.innerHTML = renderNpcs(sd);
      else if (ui.drawerTab === 'story') drBody.innerHTML = renderStoryAndCal(sd);
      else if (ui.drawerTab === 'bag') drBody.innerHTML = renderBag(sd);
      else drBody.innerHTML = renderSelf(sd);
    }

    bindEvents();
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
    // 剧情岁时：自动接取剧情线开关（同步写入 stat_data.江湖.剧情线.暂停自动接入）
    const autoPlotBtn = $id('djhToggleAutoPlot');
    if (autoPlotBtn) {
      autoPlotBtn.addEventListener('click', async () => {
        let nextPaused = false;
        await mutateStat(sd => {
          sd.江湖 = sd.江湖 || {};
          sd.江湖.剧情线 = sd.江湖.剧情线 || { 当前: '', 暂停自动接入: false, 空闲计数: 0, 已触发: [], 已完成: [], 结局记录: {}, 节点状态: {} };
          nextPaused = !Boolean(sd.江湖.剧情线.暂停自动接入);
          sd.江湖.剧情线.暂停自动接入 = nextPaused;
        });
        recordHudAction(nextPaused
          ? '玩家在岁录「剧情岁时」关闭了自动接取剧情线（/江湖/剧情线/暂停自动接入 = true）：后续自由游历停止自动抽签起线或强拉进入新剧情线，保留当前已接取与已完成记录。'
          : '玩家在岁录「剧情岁时」恢复了自动接取剧情线（/江湖/剧情线/暂停自动接入 = false）：空闲游历越过冷却轮次后将按州属与前置自动抽签起线。');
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

    // 研武星轨切换当前参悟武学
    root.querySelectorAll('[data-select-art]').forEach(btn => {
      btn.addEventListener('click', () => {
        ui.selArtKey = btn.dataset.selectArt;
        ui.forgetPendingKey = '';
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
        ui.trainReceipt = `【旧艺封存】已主动散去「${name}」，此艺已自武学栏移除并同步告知后续剧情。`;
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
      const wuji = Number((ui.stat && ui.stat.主角 && ui.stat.主角.悟机 && ui.stat.主角.悟机.当前) || 0);
      if (btn) {
        const ok = wuji >= tier.cost && ui.cName.trim().length >= 2;
        btn.disabled = !ok;
        const stEl = btn.querySelector('strong');
        if (stEl) stEl.textContent = wuji < tier.cost ? `悟机尚缺（需 ${tier.cost}）` : (ui.cName.trim().length < 2 ? '请先拟定招式雅名' : '落印创招 · 写入岁录');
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
    if (yjAspEl) yjAspEl.addEventListener('input', () => { ui.yjAspect = yjAspEl.value; });
    const yjMetEl = $id('djhYjMethod');
    if (yjMetEl) yjMetEl.addEventListener('input', () => { ui.yjMethod = yjMetEl.value; });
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
            sd.主角.武学 = sd.主角.武学 || { 运劲与玄经: {}, 招式: {}, 身法: {}, 秘艺: {} };
            sd.主角.武学.运劲与玄经 = sd.主角.武学.运劲与玄经 || {};
            const asp = ui.yjAspect.trim() || '凝寒';
            const met = ui.yjMethod.trim() || '顺本命招意收束离体真气，导刃归脉';
            sd.主角.武学.运劲与玄经[clean] = { 类别: '运劲', 领悟度: '意', 特质: `【自创运劲·性相：${asp}】${met}（与自身武学招经同源，与大宗运劲同档平权）` };
            if (ui.yjSetPrimary || !(sd.主角.境界 && sd.主角.境界.运劲与玄经)) {
              sd.主角.境界 = sd.主角.境界 || {};
              sd.主角.境界.运劲与玄经 = clean;
            }
            const pend = Array.isArray(sd.主角.待报突破) ? sd.主角.待报突破.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
            const rec = `【自创运劲法门】〈${clean}〉（运劲·初成即入「意」｜消耗 18 份悟机｜主性相：${asp}｜法度：${met}｜与自身武学百分之百招经同源）`;
            pend.push(rec);
            sd.主角.待报突破 = pend;
            res = { ok: true, record: rec };
          }
        });
        if (res && res.ok) {
          ui.trainReceipt = res.record;
          recordHudAction(res.record);
          ui.yjName = ''; ui.yjMethod = '';
        } else if (res && res.reason) {
          ui.trainReceipt = '【创运劲未成】' + res.reason;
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
    const xjAspEl = $id('djhXjAspect');
    if (xjAspEl) xjAspEl.addEventListener('input', () => { ui.xjAspect = xjAspEl.value; });
    const xjPhEl = $id('djhXjPhenom');
    if (xjPhEl) xjPhEl.addEventListener('input', () => { ui.xjPhenom = xjPhEl.value; });
    const xjFlawEl = $id('djhXjFlaw');
    if (xjFlawEl) xjFlawEl.addEventListener('input', () => { ui.xjFlaw = xjFlawEl.value; syncXjBtn(); });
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
            sd.主角.武学 = sd.主角.武学 || { 运劲与玄经: {}, 招式: {}, 身法: {}, 秘艺: {} };
            sd.主角.武学.运劲与玄经 = sd.主角.武学.运劲与玄经 || {};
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
          ui.trainReceipt = res.record;
          recordHudAction(res.record);
          ui.xjName = ''; ui.xjPhenom = ''; ui.xjFlaw = '';
        } else if (res && res.reason) {
          ui.trainReceipt = '【证经未成】' + res.reason;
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
      scope.querySelectorAll('[data-npc-select], [data-npc-toggle]').forEach(el => el.addEventListener('click', () => {
        const k = el.dataset.npcSelect || el.dataset.npcToggle;
        if (!k) return;
        ui.selNpcName = k;
        ui.openNpcs.add(k);
        refreshNpcListOnly();
      }));
      scope.querySelectorAll('[data-npc-move]').forEach(el => el.addEventListener('click', async (e) => {
        e.stopPropagation();
        const name = el.dataset.npcName, dir = el.dataset.npcMove;
        ui.npcDelPending = null;
        await mutateStat(sd => {
          const all = sd.人物;
          if (!all || typeof all !== 'object' || !(name in all)) return;
          const keys = Object.keys(all);
          // 按当前筛选后看得见的相邻人物换位，不受搜索/筛选影响
          const q = String(ui.npcQuery || '').trim();
          const vis = keys.filter(k => {
            const n = all[k];
            if (k === '$meta' || !n || typeof n !== 'object') return false;
            if (ui.npcFilter === 'here' && !n.在场) return false;
            if (ui.npcFilter === 'dead' && n.生死 !== '已死') return false;
            if (ui.npcFilter === 'alive' && n.生死 === '已死') return false;
            if (q && !(`${k}${n.身份 || ''}${n.势力 || ''}${n.位置 || ''}`).includes(q)) return false;
            return true;
          });
          const vi = vis.indexOf(name);
          if (vi < 0) return;
          let order = keys.slice();
          if (dir === 'top') {
            if (vi === 0) return;
            order = order.filter(k => k !== name);
            const ref = order.indexOf(vis[0]);
            order.splice(ref, 0, name);
          } else {
            const other = vis[dir === 'up' ? vi - 1 : vi + 1];
            if (!other) return;
            const a = order.indexOf(name), b = order.indexOf(other);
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
          setTimeout(() => { if (ui.npcDelPending === name) { ui.npcDelPending = null; refreshNpcListOnly(); } }, 3000);
          return;
        }
        ui.npcDelPending = null;
        await mutateStat(sd => {
          if (sd.人物 && typeof sd.人物 === 'object') delete sd.人物[name];
        });
        ui.openNpcs.delete(name);
        ui.revealedThoughts.delete(name);
        ui.stat = await readStatData();
        refreshNpcListOnly();
        recordHudAction(`玩家在人物志中删除了人物「${name}」，其档案已不再保留。`);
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
    const sa = $id('djhSparA'), sb = $id('djhSparB');
    if (sa) sa.addEventListener('change', () => { ui.sparA = Number(sa.value); render(); });
    if (sb) sb.addEventListener('change', () => { ui.sparB = Number(sb.value); render(); });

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

  const cycleStoryTone = () => {
    const order = ['paper', 'warm', 'night'];
    const cur = order.indexOf(ui.storyTone);
    ui.storyTone = order[(cur + 1) % order.length];
    applyStoryPrefs();
    render();
  };

  $id('djhDockBar').addEventListener('click', (e) => {
    const rawT = e.target;
    const elT = (rawT && rawT.nodeType === 1) ? rawT : (rawT && rawT.parentElement);
    if (elT && elT.closest && elT.closest('#djhDockFoldBtn, #djhDockToneBtn, #djhDockForgeBtn')) return;
    openDrawer();
  });
  const dockForgeBtn = $id('djhDockForgeBtn');
  if (dockForgeBtn) {
    dockForgeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openForge();
    });
  }
  const dockToneBtn = $id('djhDockToneBtn');
  if (dockToneBtn) {
    dockToneBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      cycleStoryTone();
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
  const drToneEl = $id('djhDrTone');
  if (drToneEl) drToneEl.addEventListener('click', cycleStoryTone);
  $id('djhDrToForge').addEventListener('click', () => openForge());
  const drFwBtn = $id('djhDrFw');
  if (drFwBtn) drFwBtn.addEventListener('click', () => openFengwuzhi());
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
  const openFwBtn = $id('djhOpenFw');
  if (openFwBtn) openFwBtn.addEventListener('click', () => openFengwuzhi());
  $id('djhClose').addEventListener('click', () => $id('djhBackdrop').classList.remove('open'));
  $id('djhBackdrop').addEventListener('click', e => {
    if (e.target.id === 'djhBackdrop') $id('djhBackdrop').classList.remove('open');
  });
  const fanDockEl = $id('djhFanDock');
  if (fanDockEl) {
    (function bindFanDrag() {
      let active = false, startX = 0, startY = 0, baseX = 0, baseY = 0, pointerId = null, downTarget = null;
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
        const rect = fanDockEl.getBoundingClientRect();
        const rawT = e.target;
        const elT = (rawT && rawT.nodeType === 1) ? rawT : (rawT && rawT.parentElement);
        downTarget = elT && elT.closest ? elT.closest('[data-fan-open], #djhFanFold') : null;
        active = true;
        fanDragged = false;
        startX = pt.x; startY = pt.y;
        baseX = rect.left; baseY = rect.top;
        pointerId = e.pointerId != null ? e.pointerId : null;
        if (pointerId != null && fanDockEl.setPointerCapture) {
          try { fanDockEl.setPointerCapture(pointerId); } catch (_) {}
        }
        fanDockEl.classList.add('dragging');
      };

      const onMove = (e) => {
        if (!active) return;
        if (pointerId != null && e.pointerId != null && e.pointerId !== pointerId) return;
        const pt = getPt(e);
        const dx = pt.x - startX;
        const dy = pt.y - startY;
        if (!fanDragged && Math.hypot(dx, dy) >= DRAG_PX) fanDragged = true;
        if (fanDragged) {
          if (e.cancelable) e.preventDefault();
          applyFanPos(baseX + dx, baseY + dy, false);
        }
      };

      const onUp = (e) => {
        if (!active) return;
        if (pointerId != null && e && e.pointerId != null && e.pointerId !== pointerId) return;
        const wasCancel = e && (e.type === 'pointercancel' || e.type === 'touchcancel');
        const tapEl = downTarget;
        downTarget = null;
        active = false;
        fanDockEl.classList.remove('dragging');
        if (pointerId != null && fanDockEl.releasePointerCapture) {
          try { fanDockEl.releasePointerCapture(pointerId); } catch (_) {}
        }
        pointerId = null;
        if (fanDragged) {
          const rect = fanDockEl.getBoundingClientRect();
          applyFanPos(rect.left, rect.top, true);
          setTimeout(() => { fanDragged = false; }, 160);
        } else if (!wasCancel && tapEl) {
          lastFanActAt = Date.now();
          if (tapEl.id === 'djhFanFold') {
            ui.fanFolded = !ui.fanFolded;
            try { localStorage.setItem('djqln_fan_folded', ui.fanFolded ? '1' : '0'); } catch (_) {}
            syncFanDock(ui.stat || {});
          } else if (tapEl.dataset && tapEl.dataset.fanOpen) {
            openCgModal(tapEl.dataset.fanOpen);
          }
        }
      };

      if ('PointerEvent' in hostWin) {
        fanDockEl.addEventListener('pointerdown', onDown);
        onTarget(hostWin, 'pointermove', onMove, { passive: false });
        onTarget(hostWin, 'pointerup', onUp);
        onTarget(hostWin, 'pointercancel', onUp);
      } else {
        fanDockEl.addEventListener('mousedown', onDown);
        onTarget(hostWin, 'mousemove', onMove);
        onTarget(hostWin, 'mouseup', onUp);
        fanDockEl.addEventListener('touchstart', onDown, { passive: true });
        onTarget(hostWin, 'touchmove', onMove, { passive: false });
        onTarget(hostWin, 'touchend', onUp);
        onTarget(hostWin, 'touchcancel', onUp);
      }
      fanDockEl.addEventListener('dragstart', e => e.preventDefault());
    })();
  }
  const fanFoldBtn = $id('djhFanFold');
  if (fanFoldBtn) {
    fanFoldBtn.addEventListener('click', () => {
      if (fanDragged || (Date.now() - lastFanActAt) < 420) return;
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
  $id('djhTheme').addEventListener('click', () => {
    cycleStoryTone();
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
      // 自动刷新：事件只负责“叫醒”，合并成一次延迟刷新，并在稍后补读一次存储校准
      let autoTimers = [];
      const scheduleAuto = (delays) => {
        autoTimers.forEach(t => clearTimeout(t));
        autoTimers = (delays || [120, 900]).map(d => setTimeout(() => { renderCore(null, true); }, d));
      };
      addDisposer(() => { autoTimers.forEach(t => clearTimeout(t)); autoTimers = []; });
      for (const [k, fallback] of [
        ['MESSAGE_RECEIVED', 'message_received'], ['MESSAGE_SWIPED', 'message_swiped'],
        ['MESSAGE_DELETED', 'message_deleted'], ['MESSAGE_EDITED', 'message_edited'],
        ['MESSAGE_UPDATED', 'message_updated'], ['GENERATION_ENDED', 'generation_ended']
      ]) subEvent(te[k] || fallback, () => scheduleAuto([120, 900]));
      subEvent(te.CHAT_CHANGED || 'chat_changed', () => { lastRenderSig = ''; render(); scheduleAuto([300, 1000]); });
      subEvent('mag_variable_updated', () => scheduleAuto([150, 900]));
      // MVU 会先发“更新结束”事件、后写存储：先直接用事件带来的新变量上屏，再延迟补读校准
      const onMvuVars = (vars) => {
        try {
          const st = vars && vars.stat_data;
          if (st && typeof st === 'object' && Object.keys(st).length) renderCore(st, true);
        } catch (_) {}
        scheduleAuto([200, 900]);
      };
      let mvuBound = false;
      const bindMvu = () => {
        if (destroyed) return;
        const mvu = (typeof Mvu !== 'undefined' && Mvu) || window.Mvu || hostWin.Mvu;
        if (!mvuBound && mvu && mvu.events) {
          mvuBound = true;
          if (mvu.events.VARIABLE_UPDATE_ENDED) subEvent(mvu.events.VARIABLE_UPDATE_ENDED, onMvuVars);
          if (mvu.events.VARIABLE_INITIALIZED) subEvent(mvu.events.VARIABLE_INITIALIZED, onMvuVars);
        }
      };
      bindMvu();
      const waitInit = typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized : hostWin.waitGlobalInitialized;
      if (!mvuBound && typeof waitInit === 'function') {
        Promise.resolve(waitInit('Mvu')).then(bindMvu).catch(() => {});
      }
    }
  } catch (e) {}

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

  function fwTabHits(data, q) {
    if (!q) return null;
    const provHits = (data.provinces || []).filter(p => fwMatch(p, q)).length + (data.factions || []).filter(f => fwMatch(f, q)).length;
    const charHits = (data.characters || []).filter(c => fwMatch(c, q)).length;
    const storyHits = (data.storylines || []).filter(s => fwMatch(s, q)).length;
    const almHits = (data.rankings || []).filter(r => fwMatch(r, q)).length
      + (data.livelihoods || []).filter(l => fwMatch(l, q)).length
      + (data.festivals || []).filter(f => fwMatch(f, q)).length
      + (data.secret_realms || []).filter(sr => fwMatch(sr, q)).length;
    const ovHits = (data.overview || []).filter(o => fwMatch(o, q)).length;
    return { provinces: provHits, characters: charHits, storylines: storyHits, almanac: almHits, overview: ovHits };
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
    const chars = data.characters || [];
    let portraitTotal = 0;
    const withSpec = chars.map(ch => {
      const spec = resolvePortraitSpec(ch.name);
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

  function renderFwCharDetail(ch) {
    const spec = resolvePortraitSpec(ch.name);
    const hasArt = Boolean(spec);
    const pure = fwState.detailPure && hasArt;
    const artInner = hasArt
      ? `${portraitImgTag(spec, ch.name, '')}
         <div class="djh-cg-art-tools">
           ${spec.total > 1 ? `<button type="button" class="djh-cg-pill" id="djhFwSwapCg">↻ 换画 ${spec.idx + 1}/${spec.total}</button>` : ''}
           <button type="button" class="djh-cg-pill" id="djhFwPureBtn">${pure ? '显录卷宗' : '纯图赏鉴'}</button>
         </div>
         ${spec.total > 1 ? `<div class="djh-cg-art-hint">轻触画卷切换丹青（${spec.idx + 1}/${spec.total}）</div>` : ''}`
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
          <span class="djh-fw-sec-note">风云三榜、八门营生、十四岁时节令与八处秘境传闻</span>
        </div>
        ${fwCloudHint('四大榜单、八门营生、十四节令与八处秘境传闻')}
      `;
    }
    const subs = [
      ['rankings', `四大榜单 (${rankings.length})`],
      ['livelihoods', `八门营生 (${livelihoods.length})`],
      ['festivals', `十四节令 (${festivals.length})`],
      ['secret_realms', `八处秘境传闻 (${realms.length})`]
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
        <span class="djh-fw-sec-note">风云三榜、十大海捕恶人、八门营生、十四岁时节令与八处秘境传闻</span>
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
          <span class="djh-fw-sec-note">武道十三境、百年简史、官制武庠、世情物价与塞外风物</span>
        </div>
        ${fwCloudHint('12 篇无剧透大景通识百科')}
      `;
    }
    const current = list.find(o => o.id === fwState.overviewId) || list[0];
    if (!current) return '<div class="djh-fw-empty">未找到符合条件的江湖通识卷目。</div>';
    return `
      <div class="djh-fw-sec-head">
        <h3>江湖通识百卷</h3>
        <span class="djh-fw-sec-note">共 ${data.overview.length} 卷 · 武道十三境、百年简史、官制武庠与世情物价</span>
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
    const charMap = new Map((data.characters || []).map(c => [c.name, c]));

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
    body.querySelectorAll('[data-fw-fac]').forEach(b => b.addEventListener('click', () => {
      const nm = b.dataset.fwFac;
      if (fwState.factionExpanded.has(nm)) fwState.factionExpanded.delete(nm); else fwState.factionExpanded.add(nm);
      renderFwBody();
    }));
    body.querySelectorAll('[data-fw-char]').forEach(b => b.addEventListener('click', () => {
      fwState.detailChar = b.dataset.fwChar;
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
    const doSwap = () => {
      if (!fwState.detailChar) return;
      if (cyclePortraitVariant(fwState.detailChar, 1)) renderFwBody();
    };
    const swapBtn = $id('djhFwSwapCg');
    if (swapBtn) swapBtn.addEventListener('click', (e) => { e.stopPropagation(); doSwap(); });
    const swapTop = $id('djhFwSwapTop');
    if (swapTop) swapTop.addEventListener('click', (e) => { e.stopPropagation(); doSwap(); });
    const dArt = $id('djhFwDetailArt');
    if (dArt && dArt.classList.contains('can-cycle')) dArt.addEventListener('click', doSwap);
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
