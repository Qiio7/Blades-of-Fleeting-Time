// 刀剑遣流年 · 悬浮状态面板「流年匣」v2（宋版书刻极简风 · 研武惜流年 · 全年岁时日历 · 十二州舆图 · 防口胡坊市）
(() => {
  'use strict';

  const SEAL_IMG = '__ART_SEAL_EMBLEM__';
  const MAP_IMG = '__ART_MAP_DAJING__';
  const SECT_IMG = '__ART_SECT_FOUNDING__';
  const TREND_IMG = '__ART_STORY_TREND__';
  const BLADE_DOCK_IMG = '__ART_BLADE_DOCK__';
  const BLADE_COMBAT_IMG = '__ART_BLADE_COMBAT__';
  const FORGE_DARK_IMG = '__ART_FORGE_DARK__';
  const FORGE_XUAN_IMG = '__ART_FORGE_XUAN__';
  const MERIDIAN_TREE_LIGHT_IMG = '__ART_MERIDIAN_TREE_LIGHT__';
  const MERIDIAN_TREE_DARK_IMG = '__ART_MERIDIAN_TREE_DARK__';
  const XUANMEN_LIGHT_IMG = '__ART_XUANMEN_LIGHT__';
  const XUANMEN_DARK_IMG = '__ART_XUANMEN_DARK__';
  const PORTRAIT_BASE_CFG = __DATA_PORTRAITS_JSON__;
  const LIVE_UPD_CFG = __DATA_LIVE_UPDATE_JSON__;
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
    { m: 3, d: 1, span: '三月初一', kind: '日程', prov: '十二州', name: '《流年鉴》春季放榜', desc: '司玄阁外司与两大书院合议重排虬、鸷、龑三榜，传遍茶楼。' },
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
    { m: 7, d: 7, span: '七月初七至十二', kind: '日程', prov: '荆州', name: '少年潜龙会', desc: '聚贤围八角青石大擂，廿五岁及以下青年俊杰论武，直通秋季《虬榜》。' },
    { m: 7, d: 15, span: '七月十三至十七', kind: '节庆', prov: '十二州', name: '中元大祭', desc: '百里河灯水陆道场，城郊偶开夜雾暗市淘宝，旧仇秘闻皆易现踪。' },
    { m: 7, d: 25, span: '七月下旬截止投帖', kind: '日程', prov: '十二州', name: '大景州武举乡试（八月开考）', desc: '年满十六、身家清白且二生以上武生与江湖散人皆可赴州武庠应试。' },
    { m: 8, d: 1, span: '八月初', kind: '日程', prov: '杭州·江南', name: '衍圣与四照书院秋季入院考', desc: '秋日开榜纳士，亦为武举与科举前清流聚议之期。' },
    { m: 8, d: 15, span: '八月十二至十八', kind: '节庆', prov: '十二州', name: '中秋佳节', desc: '钱塘看大潮、丹桂秋蟹桂花酿，最宜与故人知己瓦脊月下夜谈。' },
    { m: 8, d: 28, span: '八月底至九月中旬', kind: '日程', prov: '汴京', name: '汴京武成监秋闱会试', desc: '武举人与宗室边军青年同台角逐，沈掌院与岳总教习联袂主考。' },
    { m: 9, d: 1, span: '九月初一', kind: '日程', prov: '十二州', name: '《流年鉴》秋季放榜', desc: '秋日重排《流年鉴》三榜，名动一州者可入《虬榜》《鸷榜》或《龑榜》。' },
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
    ['未开脉', 100], ['一生', 180], ['二生', 240], ['三生', 310], ['四生', 410],
    ['五生', 530], ['六生', 680], ['七生', 960], ['八生', 1240],
    ['玄一', 1920], ['玄二', 2750], ['玄三', 3950], ['天楼', 6800]
  ];
  const PROF_ORDER = ['拙', '灵', '意', '心', '道'];
  const PROF_NEXT_REQ = {
    '拙': { next: '灵', cost: 3, label: '消耗 3 份悟机' },
    '灵': { next: '意', cost: 8, label: '消耗 8 份悟机' },
    '意': { next: '心', cost: 15, label: '消耗 15 份悟机' },
    '心': { next: '道', cost: 36, label: '消耗 36 份悟机' },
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
  const oldInlineCardStyle = hostDoc.getElementById('djqln-inline-cards-style');
  if (oldInlineCardStyle) oldInlineCardStyle.remove();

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

  function findLatestStatFloor() {
    try {
      const st = hostWin.SillyTavern || window.SillyTavern;
      const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
      const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : null;
      if (!chat || !chat.length) return null;
      for (let i = chat.length - 1; i >= 0; i--) {
        const m = chat[i];
        if (!m || m.is_system) continue;
        const sw = m.swipe_id != null ? m.swipe_id : 0;
        const v = m.variables && m.variables[sw];
        if (v && v.stat_data && typeof v.stat_data === 'object') {
          return { id: i, swipe: sw, msg: m, ctx };
        }
      }
    } catch (_) {}
    return null;
  }

  async function readChatPauseFlag() {
    try {
      const { gv } = resolveVarApis();
      if (typeof gv !== 'function') return null;
      const cv = await gv({ type: 'chat' });
      if (cv && (cv.djqln_pause_auto_plot === true || cv.djqln_pause_auto_plot === false)) {
        return cv.djqln_pause_auto_plot;
      }
    } catch (_) {}
    return null;
  }

  async function writeChatPauseFlag(paused) {
    try {
      const { gv, rv } = resolveVarApis();
      if (typeof gv !== 'function' || typeof rv !== 'function') return;
      const cv = (await gv({ type: 'chat' })) || {};
      cv.djqln_pause_auto_plot = Boolean(paused);
      if (cv.stat_data && typeof cv.stat_data === 'object') {
        cv.stat_data.江湖 = cv.stat_data.江湖 || {};
        cv.stat_data.江湖.剧情线 = cv.stat_data.江湖.剧情线 || {};
        cv.stat_data.江湖.剧情线.暂停自动接入 = Boolean(paused);
      }
      await rv(cv, { type: 'chat' });
    } catch (_) {}
  }

  function cleanTraitArr(arr) {
    return Array.isArray(arr)
      ? arr.map(x => String(x || '').trim()).filter(x => x && x !== '$__META_EXTENSIBLE__$').slice(0, 12)
      : [];
  }

  async function readChatTraitState() {
    try {
      const { gv } = resolveVarApis();
      if (typeof gv === 'function') {
        const cv = await gv({ type: 'chat' });
        if (cv && typeof cv === 'object') {
          return {
            locked: Boolean(cv.djqln_traits_locked),
            skipped: Boolean(cv.djqln_traits_skipped),
            traits: cleanTraitArr(cv.djqln_backfilled_traits),
          };
        }
        return { locked: false, skipped: false, traits: [] };
      }
    } catch (_) {}
    return {
      locked: Boolean(hostWin.__DJQLN_PREVIEW_TRAITS_LOCKED__ || window.__DJQLN_PREVIEW_TRAITS_LOCKED__),
      skipped: Boolean(hostWin.__DJQLN_PREVIEW_TRAITS_SKIPPED__ || window.__DJQLN_PREVIEW_TRAITS_SKIPPED__),
      traits: cleanTraitArr(hostWin.__DJQLN_PREVIEW_BACKFILLED_TRAITS__ || window.__DJQLN_PREVIEW_BACKFILLED_TRAITS__),
    };
  }

  async function writeChatTraitState({ locked, skipped, traits }) {
    const clean = cleanTraitArr(traits);
    try {
      hostWin.__DJQLN_PREVIEW_TRAITS_LOCKED__ = Boolean(locked);
      hostWin.__DJQLN_PREVIEW_TRAITS_SKIPPED__ = Boolean(skipped);
      hostWin.__DJQLN_PREVIEW_BACKFILLED_TRAITS__ = clean.slice();
    } catch (_) {}
    try {
      window.__DJQLN_PREVIEW_TRAITS_LOCKED__ = Boolean(locked);
      window.__DJQLN_PREVIEW_TRAITS_SKIPPED__ = Boolean(skipped);
      window.__DJQLN_PREVIEW_BACKFILLED_TRAITS__ = clean.slice();
    } catch (_) {}
    try {
      const { gv, rv } = resolveVarApis();
      if (typeof gv !== 'function' || typeof rv !== 'function') return;
      const cv = (await gv({ type: 'chat' })) || {};
      cv.djqln_traits_locked = Boolean(locked);
      cv.djqln_traits_skipped = Boolean(skipped);
      cv.djqln_backfilled_traits = clean;
      if (cv.stat_data && cv.stat_data.主角 && clean.length) {
        cv.stat_data.主角.先天特质 = clean.slice();
      }
      await rv(cv, { type: 'chat' });
    } catch (_) {}
  }

  function injectTraitsIntoArchiveText(content, names) {
    const clean = cleanTraitArr(names);
    if (!clean.length || !content) return content;
    const traitLine = `先天命格: ${clean.join('、')}`;
    const s = String(content);
    if (/^先天(?:命格|特质)[:：].*$/m.test(s)) {
      return s.replace(/^先天(?:命格|特质)[:：].*$/m, traitLine);
    }
    if (s.includes('</主角入世档案>')) {
      return s.replace('</主角入世档案>', `${traitLine}\n</主角入世档案>`);
    }
    return `${s.replace(/\s+$/, '')}\n${traitLine}`;
  }

  async function appendTraitsToProtagonistArchive(names) {
    const clean = cleanTraitArr(names);
    if (!clean.length) return;
    // 1) 同步更新聊天作用域兜底档案（若存在）
    try {
      const { gv, rv } = resolveVarApis();
      if (typeof gv === 'function' && typeof rv === 'function') {
        const cv = (await gv({ type: 'chat' })) || {};
        if (cv.djqln_protagonist_archive && typeof cv.djqln_protagonist_archive.content === 'string') {
          cv.djqln_protagonist_archive.content = injectTraitsIntoArchiveText(cv.djqln_protagonist_archive.content, clean);
          await rv(cv, { type: 'chat' });
        }
      }
    } catch (_) {}
    // 2) 同步写入角色卡主世界书当前启用的《主角入世档案·XXX》条目（供正文与独立额外模型常驻核对）
    try {
      const th = hostWin.TavernHelper || window.TavernHelper || {};
      const getWbNames = typeof getCharWorldbookNames === 'function' ? getCharWorldbookNames : (th.getCharWorldbookNames || hostWin.getCharWorldbookNames);
      const updateWb = typeof updateWorldbookWith === 'function' ? updateWorldbookWith : (th.updateWorldbookWith || hostWin.updateWorldbookWith);
      if (typeof getWbNames !== 'function' || typeof updateWb !== 'function') return;
      const wbNames = await getWbNames('current');
      const primary = wbNames && wbNames.primary;
      if (!primary) return;
      await updateWb(primary, (entries) => {
        if (!Array.isArray(entries)) return entries;
        const isArch = (e) => {
          const nm = String((e && (e.name || e.comment)) || '').trim();
          return nm === '主角入世档案' || nm.startsWith('主角入世档案·');
        };
        const target = entries.find(e => isArch(e) && e.enabled !== false && e.disable !== true)
          || entries.find(isArch);
        if (target && typeof target.content === 'string') {
          target.content = injectTraitsIntoArchiveText(target.content, clean);
        }
        return entries;
      });
    } catch (_) {}
  }

  function applyPauseFlagToStat(sd, chatPause) {
    if (sd && typeof sd === 'object' && (chatPause === true || chatPause === false)) {
      sd.江湖 = sd.江湖 || {};
      sd.江湖.剧情线 = sd.江湖.剧情线 || { 当前: '', 暂停自动接入: false, 空闲计数: 0, 上次结线日: -999, 已计冷却线: [], 已触发: [], 已完成: [], 结局记录: {}, 节点状态: {} };
      sd.江湖.剧情线.暂停自动接入 = chatPause;
    }
    return sd;
  }

  let traitAutoHealBusy = false;
  async function readStatData() {
    const { mvu, gv } = resolveVarApis();
    const chatPause = await readChatPauseFlag();
    const chatTraitState = await readChatTraitState();
    const syncTraitLock = (sd) => {
      const arr = cleanTraitArr(sd && sd.主角 && sd.主角.先天特质);
      if (!arr.length && chatTraitState.traits.length > 0 && sd && sd.主角) {
        // 自愈回填：若重摇或额外模型意外清空楼层先天特质，立即从 chat 作用域持久备份恢复并异步回写
        sd.主角.先天特质 = chatTraitState.traits.slice(0, 12);
        if (!traitAutoHealBusy) {
          traitAutoHealBusy = true;
          mutateStat((s) => {
            s.主角 = s.主角 || {};
            if (!cleanTraitArr(s.主角.先天特质).length) {
              s.主角.先天特质 = chatTraitState.traits.slice(0, 12);
            }
          }).catch(() => {}).finally(() => { traitAutoHealBusy = false; });
        }
        ui.traitsLocked = true;
      } else if (arr.length > 0) {
        ui.traitsLocked = true;
        if (!chatTraitState.traits.length && !traitAutoHealBusy) {
          traitAutoHealBusy = true;
          writeChatTraitState({ locked: true, skipped: false, traits: arr }).catch(() => {}).finally(() => { traitAutoHealBusy = false; });
        }
      } else if (chatTraitState.skipped) {
        ui.traitsLocked = true;
      } else {
        // 兼容老版曾锁死但特质已丢失的老档：楼层与备份均为空且未主动跳过时，自动解开一次补录入口
        ui.traitsLocked = false;
      }
      return applyPauseFlagToStat(sd, chatPause);
    };
    const floor = findLatestStatFloor();
    const msgOpts = floor
      ? [{ type: 'message', message_id: floor.id }, { type: 'message', message_id: 'latest' }, { type: 'message' }]
      : [{ type: 'message', message_id: 'latest' }, { type: 'message' }];
    // 1. 首选精准定位到的最新有效 MVU 楼层变量（跳过末尾纯用户消息或系统消息）
    if (mvu && typeof mvu.getMvuData === 'function') {
      for (const opt of msgOpts) {
        try {
          const data = await mvu.getMvuData(opt);
          if (data && data.stat_data) return syncTraitLock(data.stat_data);
        } catch (_) {}
      }
    }
    // 2. 其次用 TavernHelper 读取最新有效楼层变量，再兜底 chat 作用域
    if (typeof gv === 'function') {
      for (const opt of [...msgOpts, { type: 'chat' }]) {
        try {
          const v = await gv(opt);
          if (v && v.stat_data) return syncTraitLock(v.stat_data);
        } catch (_) {}
      }
    }
    return syncTraitLock(hostWin.__DJQLN_DEMO_STATE__ || window.__DJQLN_DEMO_STATE__ || {
      时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰', 刻: 1, 节气: '清明', 出生月: 3 },
      所在: { 州: '襄州', 具体地点: '襄阳府·玉华集', 环境: '晨雾微凉' },
      主角: {
        姓名: '未录名姓', 性别: '男', 年龄: 18, 生死: '存活', 势力: '真武',
        境界: { 境: 1, 阶段: '无' }, 气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
        经脉: { 状态: '通畅', 受损处: [] }, 伤势: [], 银两: 2500, 营生: {},
        武学: { 招式: { '十路剑': { 流派: '剑', 传承: '馆传', 领悟度: '拙' } }, 运劲与玄经: {}, 身法: {}, 秘艺: {} },
        悟机: { 当前: 3, 保底计数: 0 },
        待报突破: [],
        破境: { 下一目标: '二生', 目标条件: [] }
      },
      行囊: {}, 人物: {},
      江湖: { 天下大势: '承平暗涌', 日程: [], 剧情线: { 当前: '', 暂停自动接入: false, 空闲计数: 0, 上次结线日: -999, 已计冷却线: [], 已触发: [], 已完成: [], 结局记录: {} } }
    }, chatPause);
  }

  let _hudMutateQueue = Promise.resolve();
  let _hudChatQueue = Promise.resolve();

  function cancelTimeVerify() {
    try {
      const te = hostWin.DJQLN_TIME || window.DJQLN_TIME;
      if (te && typeof te.cancelPendingVerify === 'function') te.cancelPendingVerify();
    } catch (_) {}
  }

  async function patchChatVarsAtomic(updater) {
    const run = async () => {
      try {
        const uv = typeof updateVariablesWith === 'function' ? updateVariablesWith : hostWin.updateVariablesWith;
        if (typeof uv === 'function') {
          await uv((v) => {
            const o = (v && typeof v === 'object') ? v : {};
            updater(o);
            return o;
          }, { type: 'chat' });
          return true;
        }
        const { gv, rv } = resolveVarApis();
        if (typeof gv === 'function' && typeof rv === 'function') {
          const cv = (await gv({ type: 'chat' })) || {};
          updater(cv);
          await rv(cv, { type: 'chat' });
          return true;
        }
      } catch (_) {}
      return false;
    };
    const p = _hudChatQueue.then(run, run);
    _hudChatQueue = p.catch(() => {});
    return p;
  }

  async function mirrorStatToChat(updatedStat, gv, rv) {
    if (!updatedStat) return;
    await patchChatVarsAtomic((cv) => {
      cv.stat_data = JSON.parse(JSON.stringify(updatedStat));
      if (updatedStat.江湖 && updatedStat.江湖.剧情线 && typeof updatedStat.江湖.剧情线.暂停自动接入 === 'boolean') {
        cv.djqln_pause_auto_plot = updatedStat.江湖.剧情线.暂停自动接入;
      }
    });
  }

  function mutateStat(mutator) {
    const run = async () => {
      cancelTimeVerify();
      const { mvu, gv, rv } = resolveVarApis();
      const floor = findLatestStatFloor();
      const targetMsgOpt = floor ? { type: 'message', message_id: floor.id } : { type: 'message', message_id: 'latest' };
      // 1. 优先读写精准锚定的最新有效 MVU 楼层，并同步原子双写到 chat 作用域（防并发覆盖与 180ms verify 回滚）
      if (mvu && typeof mvu.getMvuData === 'function' && typeof mvu.replaceMvuData === 'function') {
        for (const opt of (floor ? [targetMsgOpt, { type: 'message', message_id: 'latest' }] : [targetMsgOpt])) {
          try {
            const data = await mvu.getMvuData(opt);
            if (data && data.stat_data) {
              const res = mutator(data.stat_data);
              cancelTimeVerify();
              await mvu.replaceMvuData(data, opt);
              await mirrorStatToChat(data.stat_data, gv, rv);
              return res;
            }
          } catch (_) {}
        }
      }
      // 2. 其次走 TavernHelper 精准楼层 -> message:latest -> chat 作用域，并补齐双写
      if (typeof gv === 'function' && typeof rv === 'function') {
        const tryOpts = floor
          ? [targetMsgOpt, { type: 'message', message_id: 'latest' }, { type: 'chat' }]
          : [{ type: 'message', message_id: 'latest' }, { type: 'chat' }];
        for (const opt of tryOpts) {
          try {
            const v = await gv(opt);
            if (v && v.stat_data) {
              const res = mutator(v.stat_data);
              cancelTimeVerify();
              await rv(v, opt);
              if (opt.type !== 'chat') await mirrorStatToChat(v.stat_data, gv, rv);
              return res;
            }
          } catch (_) {}
        }
      }
      const demo = hostWin.__DJQLN_DEMO_STATE__ || window.__DJQLN_DEMO_STATE__;
      if (demo) return mutator(demo);
      return null;
    };
    const p = _hudMutateQueue.then(run, run);
    _hudMutateQueue = p.catch(() => {});
    return p;
  }

  async function recordHudAction(summary) {
    const clean = String(summary || '').trim();
    if (!clean) return '';
    const id = hostWin.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const floor = Math.max(0, getCurrentChatLen() - 1);
    const ok = await patchChatVarsAtomic((v) => {
      const arr = Array.isArray(v.djqln_hud_pending_actions) ? v.djqln_hud_pending_actions.filter(Boolean) : [];
      arr.push({ id, summary: clean, floor });
      v.djqln_hud_pending_actions = arr;
    });
    return ok ? id : '';
  }

  async function removeHudAction(actionId) {
    if (!actionId) return;
    await patchChatVarsAtomic((v) => {
      if (!Array.isArray(v.djqln_hud_pending_actions)) return;
      const next = v.djqln_hud_pending_actions.filter(x => !(x && typeof x === 'object' && x.id === actionId));
      if (next.length !== v.djqln_hud_pending_actions.length) {
        v.djqln_hud_pending_actions = next;
      }
    });
  }

  function getCurrentChatLen() {
    try {
      const ctx = hostWin.SillyTavern && typeof hostWin.SillyTavern.getContext === 'function' ? hostWin.SillyTavern.getContext() : null;
      if (ctx && Array.isArray(ctx.chat)) return ctx.chat.length;
    } catch (_) {}
    try {
      return hostDoc.querySelectorAll('#chat .mes').length;
    } catch (_) { return 0; }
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

