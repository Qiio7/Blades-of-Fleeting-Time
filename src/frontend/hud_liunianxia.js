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
      text-shadow: none !important;
      font-weight: 400 !important;
      font-style: normal !important;
      -webkit-text-stroke: 0 transparent !important;
    }
    *, *::before, *::after { box-sizing: border-box; }
    button, input, select { font-family: inherit; text-shadow: inherit; }
    #djqln-hud-root, #djqln-dock-root {
      /* 素宣 · 次世代（高定冷玉宣纸：底条/悬浮匣/八角栏全原生亮宣风，显式锁 only light + 阻断宿主继承阴影与强加粗） */
      color-scheme: light;
      color-scheme: only light;
      forced-color-adjust: none;
      text-shadow: none;
      font-weight: 400;
      font-style: normal;
      font-variant: normal;
      letter-spacing: normal;
      word-spacing: normal;
      text-transform: none;
      text-indent: 0;
      -webkit-text-stroke: 0 transparent;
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

    /* ── 流年匣非「研武」五页（创招 / 立派 / 驭兽 / 舆图 / 坊市）专属降噪遮罩与暖金雅韵统一；研武星轨舞台保持 100% 原样 ── */
    .djh-folio:not([data-active-tab="train"]) .djh-folio-bg.is-xuan { opacity: .28; }
    #djqln-hud-root[data-tone="warm"] .djh-folio:not([data-active-tab="train"]) .djh-folio-bg.is-xuan { opacity: .26; }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-folio-bg.is-dark {
      opacity: .22; filter: brightness(.78) contrast(1.04);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-folio-veil {
      background: radial-gradient(ellipse at 52% 48%, rgba(247,244,236,.76) 0%, rgba(246,242,233,.84) 68%, rgba(241,235,222,.92) 100%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-folio:not([data-active-tab="train"]) .djh-folio-veil {
      background: radial-gradient(ellipse at 52% 48%, rgba(243,231,204,.78) 0%, rgba(239,224,192,.86) 68%, rgba(232,214,177,.94) 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-folio-veil {
      background: radial-gradient(ellipse at 54% 48%, rgba(12,16,21,.76) 0%, rgba(9,13,17,.85) 68%, rgba(6,9,13,.94) 100%);
    }
    /* 五页小节标题统一改为「菱形鎏金印 + 渐隐金线」，彻底消除冷青与暖金打架 */
    .djh-folio:not([data-active-tab="train"]) .djh-sec-h {
      color: #8b6729; letter-spacing: .22em; gap: 9px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-folio:not([data-active-tab="train"]) .djh-sec-h { color: #7e5920; }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-sec-h { color: #e2c484; }
    .djh-folio:not([data-active-tab="train"]) .djh-sec-h::before {
      content: ""; width: 5px; height: 5px; flex-shrink: 0; transform: rotate(45deg);
      background: var(--f-gold); box-shadow: 0 0 6px var(--f-gold-l);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-sec-h::after {
      background: linear-gradient(90deg, var(--f-hair) 0%, rgba(214,182,118,.04) 100%);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-pity-dot { border-color: var(--f-gold); }
    .djh-folio:not([data-active-tab="train"]) .djh-pity-dot.on {
      background: var(--f-gold); box-shadow: 0 0 6px var(--f-gold-l);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-input,
    .djh-folio:not([data-active-tab="train"]) .djh-select {
      border-bottom: 1px solid rgba(154,120,58,.24);
      padding: 7px 4px;
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-input,
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-select {
      border-bottom-color: rgba(214,182,118,.22);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-input:focus,
    .djh-folio:not([data-active-tab="train"]) .djh-select:focus {
      border-bottom-color: var(--f-gold);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-btn {
      border-color: rgba(154,120,58,.30); border-radius: 2px;
    }
    .djh-folio:not([data-active-tab="train"]) .djh-btn:hover:not(:disabled) {
      border-color: var(--f-gold); color: var(--f-gold); background: rgba(201,168,106,.08);
    }
    .djh-folio:not([data-active-tab="train"]) .djh-btn.on {
      background: rgba(168,129,60,.15); border-color: var(--f-gold); color: #6c4c16; font-weight: 600;
    }
    .djh-folio:not([data-active-tab="train"]) .djh-btn.on:hover:not(:disabled) {
      background: rgba(168,129,60,.24); color: #53390e;
    }
    #djqln-hud-root[data-tone="warm"] .djh-folio:not([data-active-tab="train"]) .djh-btn.on {
      background: rgba(150,111,44,.16); color: #5b3e11;
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-btn.on {
      background: rgba(214,182,118,.16); border-color: var(--f-gold); color: #f5dfb0;
      box-shadow: inset 0 0 14px rgba(214,182,118,.12);
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-btn.on:hover:not(:disabled) {
      background: rgba(214,182,118,.26); color: #fff0cd;
    }
    .djh-folio:not([data-active-tab="train"]) .djh-note-bar > strong:first-child { color: #8c6626; }
    #djqln-hud-root[data-theme="dark"] .djh-folio:not([data-active-tab="train"]) .djh-note-bar > strong:first-child { color: #e2c484; }
    .djh-folio:not([data-active-tab="train"]) .djh-note-bar.red > strong:first-child { color: var(--f-red); }
    .djh-folio-card {
      padding: 15px 17px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.15);
      background: rgba(251,248,241,.84); backdrop-filter: blur(10px);
    }
    #djqln-hud-root[data-tone="warm"] .djh-folio-card {
      background: rgba(246,236,214,.86); border-color: rgba(145,108,48,.18);
    }
    #djqln-hud-root[data-theme="dark"] .djh-folio-card {
      background: rgba(15,20,25,.84); border-color: rgba(214,182,118,.13);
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
    .djh-f-brand { display: flex; align-items: center; gap: 10px; flex: 1 1 auto; min-width: 0; overflow: hidden; }
    .djh-f-brand-title {
      font-size: 13.5px; letter-spacing: .24em; font-weight: 600; color: var(--f-ink);
      padding-bottom: 3px; border-bottom: 1.5px solid var(--f-gold); white-space: nowrap; flex-shrink: 0;
    }
    .djh-ver-pill {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;
      font-family: var(--f-serif); font-size: 10.5px; letter-spacing: .06em; line-height: 1.2;
      padding: 2px 8px; border-radius: 99px; white-space: nowrap; flex-shrink: 0;
      border: 1px solid var(--f-gold-l); color: var(--f-gold);
      background: rgba(201,168,106,.08); transition: all .16s ease;
    }
    .djh-ver-pill:hover {
      border-color: var(--f-gold); color: var(--f-ink); background: rgba(201,168,106,.18);
    }
    .djh-ver-pill.is-test {
      border-color: var(--f-cel); color: var(--f-cel); background: rgba(65,126,130,.10);
    }
    .djh-ver-pill.is-test:hover {
      background: rgba(65,126,130,.18); color: var(--f-ink);
    }
    #djqln-hud-root[data-theme="dark"] .djh-ver-pill {
      border-color: rgba(214,182,118,.34); color: #e2c484; background: rgba(214,182,118,.10);
    }
    #djqln-hud-root[data-theme="dark"] .djh-ver-pill:hover {
      border-color: #e2c484; color: #fff0cd; background: rgba(214,182,118,.20);
    }
    #djqln-hud-root[data-theme="dark"] .djh-ver-pill.is-test {
      border-color: rgba(126,201,203,.42); color: #8ad4d6; background: rgba(71,158,163,.16);
    }
    .djh-upd-ch-row {
      display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      padding: 8px 10px; border: 1px solid var(--f-line); border-radius: 2px;
      background: rgba(201,168,106,.05);
    }
    #djqln-hud-root[data-theme="dark"] .djh-upd-ch-row {
      background: rgba(214,182,118,.06);
    }
    .djh-upd-ch-lbl { font-size: 11.5px; color: var(--f-soft); letter-spacing: .08em; }
    .djh-upd-ch-seg { display: inline-flex; gap: 4px; }
    .djh-upd-ch-btn {
      appearance: none; cursor: pointer; font-family: var(--f-serif); font-size: 11px;
      letter-spacing: .08em; padding: 3px 10px; border-radius: 2px;
      border: 1px solid var(--f-line); background: transparent; color: var(--f-mute);
      transition: all .15s ease;
    }
    .djh-upd-ch-btn:hover:not(:disabled) { border-color: var(--f-gold); color: var(--f-ink); }
    .djh-upd-ch-btn.on {
      border-color: var(--f-gold); background: rgba(201,168,106,.16); color: var(--f-ink); font-weight: 600;
    }
    .djh-upd-ch-btn.on.is-test {
      border-color: var(--f-cel); background: rgba(65,126,130,.15); color: var(--f-cel);
    }
    #djqln-hud-root[data-theme="dark"] .djh-upd-ch-btn.on { color: #f5dfb0; }
    #djqln-hud-root[data-theme="dark"] .djh-upd-ch-btn.on.is-test { color: #8ad4d6; border-color: #7ec9cb; }
    .djh-upd-ch-btn:disabled { opacity: .45; cursor: not-allowed; }
    .djh-upd-prog {
      display: flex; flex-direction: column; gap: 10px;
      padding: 12px 13px; border: 1px solid var(--f-line); border-radius: 2px;
      background: rgba(201,168,106,.055);
    }
    #djqln-hud-root[data-theme="dark"] .djh-upd-prog { background: rgba(214,182,118,.06); }
    .djh-upd-prog-top {
      display: flex; align-items: baseline; justify-content: space-between; gap: 10px;
    }
    .djh-upd-prog-lbl { font-size: 12.5px; font-weight: 600; color: var(--f-ink); letter-spacing: .06em; }
    .djh-upd-prog-pct {
      font-family: var(--f-serif); font-size: 12px; font-weight: 600;
      color: var(--f-gold); letter-spacing: .06em; font-variant-numeric: tabular-nums;
    }
    .djh-upd-track {
      position: relative; width: 100%; height: 6px; border-radius: 99px; overflow: hidden;
      background: rgba(154,119,58,.18);
    }
    #djqln-hud-root[data-theme="dark"] .djh-upd-track { background: rgba(214,182,118,.18); }
    .djh-upd-fill {
      height: 100%; width: 0%; border-radius: 99px;
      background: linear-gradient(90deg, var(--f-gold), var(--f-cel));
      transition: width .24s ease;
    }
    .djh-upd-fill.indet {
      width: 38%;
      animation: djhUpdSlide 1.25s ease-in-out infinite;
    }
    @keyframes djhUpdSlide {
      0% { transform: translateX(-110%); }
      100% { transform: translateX(300%); }
    }
    .djh-upd-prog-detail {
      font-size: 11.5px; color: var(--f-soft); line-height: 1.55; letter-spacing: .04em;
      min-height: 18px;
    }
    .djh-upd-steps {
      display: flex; flex-direction: column; gap: 5px;
      padding-top: 6px; border-top: 1px dashed var(--f-hair);
    }
    .djh-upd-step {
      display: flex; align-items: center; gap: 8px;
      font-size: 11.5px; color: var(--f-mute); letter-spacing: .04em;
      transition: color .18s ease;
    }
    .djh-upd-step-dot {
      width: 15px; height: 15px; border-radius: 50%; flex-shrink: 0;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 9.5px; font-weight: 700;
      border: 1px solid var(--f-line); color: var(--f-mute); background: transparent;
    }
    .djh-upd-step.active { color: var(--f-ink); font-weight: 600; }
    .djh-upd-step.active .djh-upd-step-dot {
      border-color: var(--f-gold); color: var(--f-gold); background: rgba(201,168,106,.16);
    }
    .djh-upd-step.done { color: var(--f-cel); }
    .djh-upd-step.done .djh-upd-step-dot {
      border-color: var(--f-cel); color: #fff; background: var(--f-cel);
    }
    .djh-f-brand-sep { width: 1px; height: 13px; background: var(--f-hair); flex-shrink: 0; }
    .djh-f-brand-sub { font-size: 13px; letter-spacing: .18em; color: var(--f-soft); white-space: nowrap; flex-shrink: 0; }
    .djh-f-brand-date {
      font-size: 11px; letter-spacing: .1em; color: var(--f-mute); margin-left: 4px;
      white-space: nowrap; flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis;
    }
    .djh-sp-foot {
      display: flex; align-items: center; gap: 6px; flex-wrap: nowrap; flex-shrink: 0;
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
    .djh-folio-flow {
      position: relative; display: flex; flex-direction: column; gap: 14px;
      background: transparent; border: none; padding: 2px 0 10px;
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
      position: relative; z-index: 6; margin-top: 4px; padding: 4px 2px;
      border: none; border-radius: 0; background: transparent; backdrop-filter: none;
    }
    #djqln-hud-root[data-tone="warm"] .djh-craft-panel,
    #djqln-hud-root[data-theme="dark"] .djh-craft-panel { background: transparent; }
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
    .djh-bio-bar .djh-bio-text { white-space: pre-line; }
    .djh-bio-bar.is-open .djh-bio-text { animation: djhBioReveal .22s ease; }
    .djh-bio-toggle {
      display: inline-block; margin-left: 8px; padding: 1px 8px; line-height: 1.5;
      font-family: var(--f-serif); font-size: 11px; letter-spacing: .16em; text-indent: .16em;
      color: var(--f-cel); background: transparent; border: 1px solid var(--f-line); border-radius: 2px;
      cursor: pointer; vertical-align: 1px; transition: border-color .16s, background .16s, color .16s;
    }
    .djh-bio-toggle:hover { border-color: var(--f-cel); background: rgba(74, 108, 106, .08); }
    @keyframes djhBioReveal {
      from { opacity: .45; }
      to { opacity: 1; }
    }

    /* Almanac (现代十二月切签条 + 3列倒计时微笺，默认直达当月免长滚动) */
    .djh-cal-up-grid {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px;
    }
    .djh-cal-up-card {
      position: relative; padding: 10px 12px; border-radius: 3px;
      border: 1px solid var(--f-hair); border-left: 2.5px solid var(--f-gold);
      background: var(--f-panel); display: flex; flex-direction: column; gap: 3px;
      cursor: pointer; transition: border-color .16s, transform .16s; text-align: left; font-family: inherit;
    }
    .djh-cal-up-card:hover { border-color: var(--f-gold); transform: translateY(-1px); }
    .djh-cal-up-card.today { border-left-color: var(--f-red); background: var(--f-red-bg); }
    .djh-cal-up-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11px; color: var(--f-mute); }
    .djh-cal-up-days { font-weight: 600; color: var(--f-cel); letter-spacing: .06em; }
    .djh-cal-up-card.today .djh-cal-up-days { color: var(--f-red); }
    .djh-cal-up-name { font-size: 13.5px; font-weight: 600; color: var(--f-ink); letter-spacing: .08em; }
    .djh-cal-up-sub { font-size: 11px; color: var(--f-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .djh-cal-toolbar {
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .djh-filter-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 0; }
    .djh-cal-nav-acts { display: inline-flex; align-items: center; gap: 5px; }
    .djh-month-rail {
      display: grid; grid-template-columns: repeat(13, minmax(0, 1fr)); gap: 4px;
      padding: 6px; border: 1px solid var(--f-line); border-radius: 3px;
      background: var(--f-paper2); margin-bottom: 14px;
    }
    .djh-m-pill {
      position: relative; appearance: none; cursor: pointer; padding: 6px 2px; border-radius: 2px;
      border: 1px solid transparent; background: transparent; color: var(--f-soft);
      font-family: var(--f-serif); font-size: 12px; letter-spacing: .04em;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;
      transition: all .15s;
    }
    .djh-m-pill:hover { color: var(--f-ink); background: rgba(173,138,75,.10); }
    .djh-m-pill.on {
      border-color: var(--f-gold); background: var(--f-panel); color: var(--f-ink); font-weight: 600;
      box-shadow: 0 2px 8px rgba(16,24,30,.08);
    }
    .djh-m-pill.cur::after {
      content: ""; position: absolute; top: 3px; right: 3px; width: 5px; height: 5px; border-radius: 50%;
      background: var(--f-red); box-shadow: 0 0 5px var(--f-red);
    }
    .djh-m-cnt { font-size: 9.5px; color: var(--f-mute); line-height: 1; font-variant-numeric: tabular-nums; }
    .djh-m-pill.on .djh-m-cnt { color: var(--f-cel); }
    .djh-m-pill.empty { opacity: .45; }
    #djqln-hud-root.is-compact .djh-cal-up-grid { grid-template-columns: minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-month-rail { grid-template-columns: repeat(7, minmax(0, 1fr)); }
    @media (max-width: 640px) {
      .djh-cal-up-grid { grid-template-columns: minmax(0, 1fr); }
      .djh-month-rail { grid-template-columns: repeat(7, minmax(0, 1fr)); }
    }
    .djh-month-block { margin-bottom: 16px; }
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
      backdrop-filter: blur(5px); z-index: 2147483005; display: none;
      align-items: center; justify-content: center; padding: 14px; pointer-events: auto; overflow: hidden;
    }
    .djh-rd-back.open { display: flex; }
    .djh-rd-sheet {
      width: 448px; max-width: 100%; max-height: 88%; overflow-y: auto; -webkit-overflow-scrolling: touch;
      background: var(--f-paper); border: 1px solid var(--f-gold-l);
      border-radius: 10px !important; padding: 18px 20px 20px;
      box-shadow: 0 24px 64px rgba(6,12,18,.52); color: var(--f-ink); flex-shrink: 0;
    }
    .djh-rd-head {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 12px;
    }
    .djh-rd-head h3 { margin: 0; font-size: 15.5px; letter-spacing: .2em; font-weight: 600; }
    .djh-rd-tabs {
      display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px;
      padding: 3px; border-radius: 7px; background: var(--f-paper2);
      border: 1px solid var(--f-line); margin-bottom: 14px;
    }
    .djh-rd-tab {
      appearance: none; cursor: pointer; padding: 7px 10px; border-radius: 5px; border: none;
      background: transparent; color: var(--f-soft); font-family: var(--f-serif);
      font-size: 12.5px; letter-spacing: .16em; font-weight: 500; transition: all .16s;
    }
    .djh-rd-tab.on {
      background: var(--f-paper); color: var(--f-ink); font-weight: 600;
      box-shadow: 0 2px 8px rgba(12,20,26,.12); border: 1px solid var(--f-gold-l);
    }
    .djh-rd-preview {
      padding: 11px 14px; border-radius: 6px; border: 1px solid var(--f-gold-l);
      margin-bottom: 14px; text-indent: 2em; transition: all .18s;
    }
    .djh-rd-sec { margin-bottom: 14px; }
    .djh-rd-sec:last-child { margin-bottom: 0; }
    .djh-rd-lbl {
      font-size: 11px; color: var(--f-mute); letter-spacing: .18em; margin-bottom: 7px;
      display: flex; justify-content: space-between; align-items: center;
    }
    .djh-rd-tones { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    .djh-rd-tone {
      appearance: none; cursor: pointer; padding: 9px 10px; border-radius: 6px;
      border: 1px solid var(--f-line); background: var(--f-paper2); color: var(--f-ink);
      display: flex; align-items: center; justify-content: center; gap: 7px;
      font-family: var(--f-serif); font-size: 12.5px; letter-spacing: .1em; transition: all .16s;
    }
    .djh-rd-tone .sw {
      width: 14px; height: 14px; border-radius: 50%; flex-shrink: 0;
      border: 1px solid rgba(150,120,70,.55); box-shadow: inset 0 1px 2px rgba(0,0,0,.12);
    }
    .djh-rd-tone.on { border-color: var(--f-cel); background: var(--f-cel-bg); color: var(--f-cel); font-weight: 600; }
    .djh-rd-night-box {
      margin-top: 9px; padding: 10px 11px; border-radius: 7px;
      border: 1px solid var(--f-line); background: var(--f-paper2);
    }
    .djh-rd-night-top {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      margin-bottom: 8px; font-size: 11px; color: var(--f-mute); letter-spacing: .12em;
    }
    .djh-rd-night-acts { display: inline-flex; align-items: center; gap: 6px; }
    .djh-rd-mini-btn {
      appearance: none; cursor: pointer; padding: 2px 7px; border-radius: 4px;
      border: 1px solid var(--f-line); background: transparent; color: var(--f-soft);
      font-family: var(--f-serif); font-size: 10.5px; letter-spacing: .06em; transition: all .14s;
    }
    .djh-rd-mini-btn:hover { border-color: var(--f-cel); color: var(--f-cel); }
    .djh-rd-sliders {
      margin-top: 9px; padding-top: 8px; border-top: 1px dashed var(--f-line);
      display: grid; grid-template-columns: 1fr; gap: 7px;
    }
    .djh-rd-slrow {
      display: grid; grid-template-columns: 58px 1fr 38px; align-items: center; gap: 8px;
      font-size: 11.5px; color: var(--f-soft); letter-spacing: .06em;
    }
    .djh-rd-slrow input[type="range"] {
      width: 100%; margin: 0; accent-color: var(--f-cel); cursor: pointer; height: 4px;
    }
    .djh-rd-slrow .val {
      text-align: right; font-size: 11px; color: var(--f-gold);
      font-variant-numeric: tabular-nums; font-family: ui-monospace, Consolas, monospace;
    }
    .djh-rd-fonts-top { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-bottom: 7px; }
    .djh-rd-fonts-bot { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
    .djh-rd-fbtn {
      appearance: none; cursor: pointer; padding: 8px 10px; border-radius: 6px; text-align: left;
      border: 1px solid var(--f-line); background: var(--f-paper2); color: var(--f-ink);
      display: flex; flex-direction: column; gap: 2px; transition: all .15s;
    }
    .djh-rd-fbtn.compact { text-align: center; align-items: center; padding: 8px 6px; }
    .djh-rd-fbtn b { font-size: 13.5px; font-weight: 600; line-height: 1.25; }
    .djh-rd-fbtn span { font-size: 10px; color: var(--f-mute); font-family: var(--f-serif); }
    .djh-rd-fbtn.on { border-color: var(--f-cel); background: var(--f-cel); color: #faf6ec; }
    .djh-rd-fbtn.on span { color: rgba(250,246,236,.82); }
    .djh-rd-split { display: grid; grid-template-columns: 1fr 1.25fr; gap: 10px; }
    .djh-rd-stepper {
      display: grid; grid-template-columns: 36px 1fr 36px; align-items: center;
      border: 1px solid var(--f-line); border-radius: 6px; background: var(--f-paper2); overflow: hidden; height: 36px;
    }
    .djh-rd-stepper button {
      appearance: none; cursor: pointer; border: none; background: transparent; color: var(--f-ink);
      font-size: 15px; font-weight: 600; height: 100%; transition: background .14s;
    }
    .djh-rd-stepper button:hover { background: var(--f-cel-bg); color: var(--f-cel); }
    .djh-rd-stepper span { text-align: center; font-size: 12.5px; font-weight: 600; color: var(--f-cel); letter-spacing: .04em; }
    .djh-rd-seg {
      display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 3px;
      padding: 3px; border-radius: 6px; border: 1px solid var(--f-line); background: var(--f-paper2); height: 36px;
    }
    .djh-rd-seg button {
      appearance: none; cursor: pointer; border: none; border-radius: 4px; background: transparent;
      color: var(--f-soft); font-family: var(--f-serif); font-size: 12px; letter-spacing: .06em;
      padding: 0 6px; transition: all .15s; white-space: nowrap;
    }
    .djh-rd-seg button.on { background: var(--f-cel); color: #faf6ec; font-weight: 600; }
    .djh-rd-list {
      border: 1px solid var(--f-line); border-radius: 8px; background: var(--f-paper2); overflow: hidden;
    }
    .djh-rd-item {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding: 11px 13px; border-bottom: 1px solid var(--f-line);
    }
    .djh-rd-item:last-child { border-bottom: none; }
    .djh-rd-item-meta { min-width: 0; flex: 1; }
    .djh-rd-item-title { font-size: 13px; font-weight: 600; color: var(--f-ink); letter-spacing: .06em; line-height: 1.3; }
    .djh-rd-item-sub { font-size: 11px; color: var(--f-mute); margin-top: 2px; line-height: 1.45; }
    .djh-rd-switch {
      appearance: none; cursor: pointer; position: relative; flex-shrink: 0;
      width: 42px; height: 24px; border-radius: 999px; border: 1px solid var(--f-line);
      background: rgba(120,130,136,.28); padding: 0; transition: all .18s ease;
    }
    .djh-rd-switch::after {
      content: ""; position: absolute; top: 2px; left: 2px; width: 18px; height: 18px;
      border-radius: 50%; background: #fffdf8; box-shadow: 0 1px 4px rgba(0,0,0,.24);
      transition: transform .18s ease;
    }
    .djh-rd-switch.on { background: var(--f-cel); border-color: var(--f-cel); }
    .djh-rd-switch.on::after { transform: translateX(18px); }
    .djh-rd-switch.red.on { background: var(--f-red); border-color: var(--f-red); }
    .djh-rd-confirm {
      appearance: none; cursor: pointer; flex-shrink: 0;
      padding: 4px 10px; border-radius: 999px; border: 1px solid var(--f-red);
      background: var(--f-red); color: #fffdf8; font-family: var(--f-serif);
      font-size: 11.5px; letter-spacing: .06em; white-space: nowrap;
    }
    .djh-rd-tools {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 12px;
    }
    .djh-rd-tool {
      appearance: none; cursor: pointer; padding: 9px 10px; border-radius: 6px;
      border: 1px solid var(--f-line); background: var(--f-paper2); color: var(--f-ink);
      font-family: var(--f-serif); font-size: 12px; letter-spacing: .08em; transition: all .15s;
    }
    .djh-rd-tool:hover { border-color: var(--f-gold); color: var(--f-cel); }
    .djh-rd-tool.red { border-color: var(--f-red); background: var(--f-red); color: #fffdf8; }
    .djh-rd-note { font-size: 11px; color: var(--f-mute); margin-top: 8px; line-height: 1.5; text-align: center; }
    .djh-rd-ava-card {
      margin-bottom: 12px; padding: 11px 12px; border-radius: 7px;
      border: 1px solid var(--f-line); background: var(--f-paper2);
      display: flex; flex-direction: column; gap: 9px;
    }
    .djh-rd-ava-row { display: flex; align-items: center; gap: 11px; }
    .djh-rd-ava-thumb {
      width: 46px; height: 46px; flex-shrink: 0; border-radius: 6px; padding: 2px;
      border: 1px solid var(--f-gold-l); background: var(--f-paper);
      display: grid; place-items: center; overflow: hidden; box-sizing: border-box;
    }
    .djh-rd-ava-thumb img { width: 100%; height: 100%; object-fit: cover; border-radius: 4px; display: block; }
    .djh-rd-ava-thumb b { font-family: "ZCOOL XiaoWei", var(--f-serif); font-size: 20px; color: var(--f-cel); }
    .djh-rd-ava-info { flex: 1; min-width: 0; }
    .djh-rd-ava-info strong { display: block; font-size: 13px; color: var(--f-ink); letter-spacing: .06em; }
    .djh-rd-ava-info span { display: block; font-size: 11px; color: var(--f-mute); margin-top: 2px; line-height: 1.4; }
    .djh-rd-ava-chips { display: flex; flex-wrap: wrap; gap: 6px; padding-top: 8px; border-top: 1px dashed var(--f-line); }
    .djh-rd-ava-chip {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
      padding: 3px 8px 3px 4px; border-radius: 999px; border: 1px solid var(--f-line);
      background: var(--f-paper); color: var(--f-ink); font-family: var(--f-serif); font-size: 11.5px;
      transition: border-color .15s, color .15s;
    }
    .djh-rd-ava-chip:hover { border-color: var(--f-gold); color: var(--f-cel); }
    .djh-rd-ava-chip img { width: 20px; height: 20px; border-radius: 50%; object-fit: cover; display: block; }
    .djh-rd-ava-chip.add { padding: 3px 9px; border-style: dashed; color: var(--f-soft); }
    /* ── 自定义头像弹窗（素宣 / 暖笺 / 玄墨 全适配，层级高于阅读设置与丹青窗）── */
    .djh-ava-back {
      position: fixed; inset: 0; z-index: 2147483010;
      background: rgba(12,18,24,.52); backdrop-filter: blur(5px);
      display: none; align-items: center; justify-content: center;
      padding: 16px; box-sizing: border-box; pointer-events: auto;
    }
    .djh-ava-back.open { display: flex; }
    .djh-ava-sheet {
      width: min(440px, calc(100% - 8px)); max-height: 88vh; overflow-y: auto;
      background: var(--f-paper); color: var(--f-ink);
      border: 1px solid var(--f-gold-l); border-radius: 8px;
      box-shadow: 0 24px 60px rgba(8,14,18,.34);
      padding: 18px 20px 18px; box-sizing: border-box;
      display: flex; flex-direction: column; gap: 14px;
    }
    .djh-ava-head {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding-bottom: 10px; border-bottom: 1px solid var(--f-line);
    }
    .djh-ava-head h3 { margin: 0; font-size: 15.5px; letter-spacing: .16em; color: var(--f-ink); }
    .djh-ava-hero {
      display: flex; align-items: center; gap: 16px;
      padding: 12px 14px; border-radius: 7px; border: 1px solid var(--f-line); background: var(--f-paper2);
    }
    .djh-ava-prev {
      width: 96px; height: 96px; flex-shrink: 0; border-radius: 8px; padding: 3px;
      border: 1px solid var(--f-gold); background: var(--f-paper); box-sizing: border-box;
      display: grid; place-items: center; overflow: hidden;
      box-shadow: 0 6px 16px rgba(15,24,30,.12);
    }
    .djh-ava-prev img { width: 100%; height: 100%; object-fit: cover; border-radius: 5px; display: block; }
    .djh-ava-prev-glyph {
      width: 100%; height: 100%; border-radius: 5px; display: grid; place-items: center;
      border: 1px dashed var(--f-gold-l); font-family: "ZCOOL XiaoWei", var(--f-serif);
      font-size: 36px; font-weight: 700; color: var(--f-cel);
    }
    .djh-ava-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
    .djh-ava-meta strong { font-size: 16px; letter-spacing: .12em; color: var(--f-ink); }
    .djh-ava-badge {
      display: inline-flex; align-self: flex-start; padding: 2px 8px; border-radius: 999px;
      border: 1px solid var(--f-gold-l); font-size: 11px; color: var(--f-cel); letter-spacing: .06em;
    }
    .djh-ava-meta p { margin: 0; font-size: 11.5px; color: var(--f-mute); line-height: 1.55; }
    .djh-ava-sec { display: flex; flex-direction: column; gap: 7px; }
    .djh-ava-sec label { font-size: 11.5px; letter-spacing: .12em; color: var(--f-soft); font-weight: 600; }
    .djh-ava-upload-btn {
      appearance: none; cursor: pointer; width: 100%; padding: 12px 14px; border-radius: 6px;
      border: 1.5px dashed var(--f-gold); background: var(--f-paper2); color: var(--f-ink);
      font-family: var(--f-serif); font-size: 13px; letter-spacing: .08em;
      display: flex; flex-direction: column; align-items: center; gap: 3px; transition: all .16s;
    }
    .djh-ava-upload-btn:hover { border-color: var(--f-cel); background: rgba(42,91,96,.06); color: var(--f-cel); }
    .djh-ava-upload-btn span { font-size: 11px; color: var(--f-mute); letter-spacing: .03em; }
    .djh-ava-row { display: flex; gap: 8px; align-items: stretch; }
    .djh-ava-inp {
      flex: 1; min-width: 0; padding: 8px 10px; border-radius: 5px;
      border: 1px solid var(--f-line); background: var(--f-paper2); color: var(--f-ink);
      font-family: var(--f-serif); font-size: 12.5px; outline: none; box-sizing: border-box;
    }
    .djh-ava-inp:focus { border-color: var(--f-gold); }
    .djh-ava-foot {
      display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      padding-top: 10px; border-top: 1px solid var(--f-line);
    }
    .djh-ava-msg { font-size: 11.5px; color: var(--f-cel); line-height: 1.5; min-height: 17px; }
    .djh-ava-msg.err { color: var(--f-red); }
    #djqln-hud-root.is-narrow .djh-ava-back { align-items: flex-end; padding: 0; }
    #djqln-hud-root.is-narrow .djh-ava-sheet { border-radius: 14px 14px 0 0 !important; padding: 16px 15px calc(22px + env(safe-area-inset-bottom, 0px)); border-left: none; border-right: none; border-bottom: none; }
    @media (max-width: 640px) {
      .djh-ava-back { align-items: flex-end; padding: 0; }
      .djh-ava-sheet { border-radius: 14px 14px 0 0 !important; padding: 16px 15px calc(22px + env(safe-area-inset-bottom, 0px)); }
    }
    #djqln-hud-root.is-narrow .djh-rd-back { align-items: flex-end; padding: 0; }
    #djqln-hud-root.is-narrow .djh-rd-sheet { border-radius: 14px 14px 0 0 !important; padding: 16px 15px calc(22px + env(safe-area-inset-bottom, 0px)); border-left: none; border-right: none; border-bottom: none; }
    #djqln-hud-root.is-narrow .djh-npc-meta-grid { grid-template-columns: 1fr; }
    @media (max-width: 640px) {
      .djh-rd-back { align-items: flex-end; padding: 0; }
      .djh-rd-sheet { border-radius: 14px 14px 0 0 !important; padding: 16px 15px calc(22px + env(safe-area-inset-bottom, 0px)); }
      .djh-rd-split { grid-template-columns: 1fr; }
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
      color: #8c621b; background: transparent; border: none; box-shadow: none;
    }
    .djh-pin.sel::after {
      content: ""; position: absolute; left: 8%; right: 8%; bottom: 0; height: 1.5px; pointer-events: none;
      background: linear-gradient(90deg, transparent 0%, var(--f-gold) 24%, #d6b676 50%, var(--f-gold) 76%, transparent 100%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-pin.sel,
    #djqln-hud-root[data-tone="warm"] .djh-pin.sel:hover { color: #7a5214; }
    #djqln-hud-root[data-theme="dark"] .djh-pin.sel,
    #djqln-hud-root[data-theme="dark"] .djh-pin.sel:hover { color: #f2d694; }
    #djqln-hud-root[data-theme="dark"] .djh-pin.sel::after {
      background: linear-gradient(90deg, transparent 0%, rgba(214,182,118,.45) 18%, #f2d694 50%, rgba(214,182,118,.45) 82%, transparent 100%);
    }
    .djh-pin-bdg { font-size: 10px; letter-spacing: .08em; color: var(--f-red); font-weight: 600; }
    .djh-map-panel {
      padding: 15px 17px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.15);
      background: rgba(251,248,241,.84); backdrop-filter: blur(10px);
    }
    #djqln-hud-root[data-tone="warm"] .djh-map-panel {
      background: rgba(246,236,214,.86); border-color: rgba(145,108,48,.18);
    }
    #djqln-hud-root[data-theme="dark"] .djh-map-panel {
      background: rgba(15,20,25,.84); border-color: rgba(214,182,118,.13);
    }

    /* ── 独立创招页（方案A：玄墨/素宣/暖笺 + 鎏金/暗金 + 朱砂，克制小面积玉青点缀，彻底去 SaaS 表单框感）── */
    .djh-craft-pillars {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;
      margin: 0 0 14px; border: none;
    }
    .djh-pillar-btn {
      position: relative; appearance: none; cursor: pointer; text-align: left;
      padding: 12px 14px 11px; border: 1px solid rgba(154,120,58,.13); border-radius: 2px;
      background: rgba(251,248,241,.76); backdrop-filter: blur(10px);
      color: var(--f-ink); font-family: var(--f-serif);
      display: flex; align-items: center; gap: 11px; transition: all .18s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-pillar-btn {
      background: rgba(246,236,214,.78); border-color: rgba(145,108,48,.16);
    }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-btn {
      background: rgba(16,20,25,.80); border-color: rgba(255,255,255,.07);
    }
    .djh-pillar-btn::after {
      content: ""; position: absolute; left: 14px; right: 14px; bottom: 0; height: 2px; opacity: 0; transition: opacity .18s;
      background: linear-gradient(90deg, transparent, var(--f-gold), transparent);
    }
    .djh-pillar-btn:hover { border-color: rgba(176,138,68,.38); background: rgba(251,248,241,.90); }
    #djqln-hud-root[data-tone="warm"] .djh-pillar-btn:hover { background: rgba(246,236,214,.92); }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-btn:hover { border-color: rgba(214,182,118,.30); background: rgba(22,27,33,.88); }
    .djh-pillar-btn.on {
      border-color: var(--f-gold); background: rgba(251,248,241,.94);
      box-shadow: inset 0 0 18px rgba(196,158,84,.12);
    }
    #djqln-hud-root[data-tone="warm"] .djh-pillar-btn.on {
      background: rgba(247,238,216,.95); box-shadow: inset 0 0 18px rgba(175,134,58,.14);
    }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-btn.on {
      border-color: var(--f-gold); background: rgba(22,26,30,.90);
      box-shadow: inset 0 0 20px rgba(214,182,118,.13);
    }
    .djh-pillar-btn.xj.on { border-color: rgba(186,62,56,.68); }
    .djh-pillar-btn.xj.on::after { background: linear-gradient(90deg, transparent, var(--f-red), transparent); }
    .djh-pillar-btn.on::after { opacity: 1; }
    .djh-pillar-seal {
      flex-shrink: 0; width: 32px; height: 32px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.24); color: var(--f-mute);
      display: grid; place-items: center; font-size: 12px; font-weight: 600; letter-spacing: .04em;
      background: transparent; transition: all .18s;
    }
    .djh-pillar-btn.on .djh-pillar-seal {
      border-color: var(--f-gold); color: #8c6622; background: rgba(201,168,106,.12);
    }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-btn.on .djh-pillar-seal {
      color: #f4dc9e; background: rgba(214,182,118,.14);
    }
    .djh-pillar-btn.xj.on .djh-pillar-seal {
      border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg);
    }
    .djh-pillar-copy { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .djh-pillar-copy strong { font-size: 13.5px; letter-spacing: .16em; color: var(--f-ink); font-weight: 600; }
    .djh-pillar-copy span { font-size: 11px; color: var(--f-soft); line-height: 1.45; }
    .djh-pillar-copy em { font-style: normal; font-size: 11px; color: var(--f-gold); font-weight: 600; letter-spacing: .06em; }
    #djqln-hud-root[data-theme="dark"] .djh-pillar-copy em { color: #e8c987; }

    .djh-craft-tiers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; margin-bottom: 14px; }
    .djh-tier-card {
      position: relative; appearance: none; cursor: pointer; text-align: left; padding: 11px 14px 10px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.14);
      background: rgba(251,248,241,.82); backdrop-filter: blur(10px);
      color: var(--f-ink); font-family: var(--f-serif); display: flex; flex-direction: column; gap: 5px; transition: all .18s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-tier-card {
      background: rgba(246,236,214,.84); border-color: rgba(145,108,48,.16);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tier-card {
      background: rgba(16,20,25,.84); border-color: rgba(255,255,255,.07);
    }
    .djh-tier-card::before, .djh-tier-card::after {
      content: ""; position: absolute; width: 7px; height: 7px; pointer-events: none;
      border-color: var(--f-gold); border-style: solid; opacity: 0; transition: opacity .18s ease;
    }
    .djh-tier-card::before { top: 3px; left: 3px; border-width: 1px 0 0 1px; }
    .djh-tier-card::after { bottom: 3px; right: 3px; border-width: 0 1px 1px 0; }
    .djh-tier-card:hover {
      border-color: rgba(176,138,68,.40); background: rgba(251,248,241,.92); transform: translateY(-1px);
    }
    #djqln-hud-root[data-tone="warm"] .djh-tier-card:hover { background: rgba(247,238,217,.94); }
    #djqln-hud-root[data-theme="dark"] .djh-tier-card:hover {
      border-color: rgba(214,182,118,.32); background: rgba(22,27,33,.90);
    }
    .djh-tier-card.on {
      border-color: var(--f-gold); background: rgba(252,249,242,.95);
      box-shadow: inset 0 0 18px rgba(196,158,84,.14);
    }
    #djqln-hud-root[data-tone="warm"] .djh-tier-card.on {
      background: rgba(248,239,218,.96); box-shadow: inset 0 0 18px rgba(175,134,58,.16);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tier-card.on {
      border-color: var(--f-gold); background: rgba(23,26,30,.92);
      box-shadow: inset 0 0 20px rgba(214,182,118,.14);
    }
    .djh-tier-card.on::before, .djh-tier-card.on::after { opacity: .92; }
    .djh-tier-head { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; }
    .djh-tier-name { font-size: 16px; letter-spacing: .2em; font-weight: 600; color: var(--f-ink); }
    .djh-tier-card.on .djh-tier-name { color: #7a5514; }
    #djqln-hud-root[data-theme="dark"] .djh-tier-card.on .djh-tier-name { color: #f6e0aa; }
    .djh-tier-cost {
      font-size: 11px; color: var(--f-soft); font-variant-numeric: tabular-nums; letter-spacing: .04em;
      padding: 1px 6px; border-radius: 2px; background: rgba(154,120,58,.08);
    }
    .djh-tier-card.on .djh-tier-cost { color: #7e5918; background: rgba(186,144,68,.18); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-tier-cost { background: rgba(214,182,118,.08); color: #b8ae99; }
    #djqln-hud-root[data-theme="dark"] .djh-tier-card.on .djh-tier-cost { color: #f4d898; background: rgba(214,182,118,.18); }
    .djh-tier-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .djh-tier-sub { font-size: 11px; color: var(--f-soft); letter-spacing: .04em; line-height: 1.4; }
    .djh-tier-prof {
      flex-shrink: 0; font-size: 10px; padding: 1px 5px; border-radius: 2px; letter-spacing: .08em;
      border: 1px solid rgba(47,94,98,.32); color: var(--f-cel); background: rgba(47,94,98,.06);
    }
    .djh-tier-prof.is-yi { border-color: rgba(176,138,68,.46); color: #8c6622; background: rgba(186,144,68,.10); }
    #djqln-hud-root[data-theme="dark"] .djh-tier-prof.is-yi { color: #e8c987; background: rgba(214,182,118,.12); }
    .djh-tier-prof.is-xin { border-color: rgba(186,62,56,.46); color: var(--f-red); background: var(--f-red-bg); }

    .djh-craft-split { display: grid; grid-template-columns: minmax(0, 1.24fr) minmax(264px, .92fr); gap: 20px; align-items: stretch; }
    .djh-gate-strip {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 8px; margin-bottom: 12px;
    }
    .djh-gate-pill {
      display: flex; align-items: center; gap: 8px; padding: 8px 11px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.15); background: rgba(251,248,241,.80); backdrop-filter: blur(8px);
      font-size: 11.5px; color: var(--f-soft); line-height: 1.45;
    }
    #djqln-hud-root[data-tone="warm"] .djh-gate-pill { background: rgba(246,236,214,.82); }
    #djqln-hud-root[data-theme="dark"] .djh-gate-pill { background: rgba(16,20,25,.82); border-color: rgba(255,255,255,.07); }
    .djh-gate-pill.ok { border-color: rgba(176,138,68,.48); color: var(--f-ink); background: rgba(251,248,241,.92); }
    #djqln-hud-root[data-tone="warm"] .djh-gate-pill.ok { background: rgba(248,239,218,.94); }
    #djqln-hud-root[data-theme="dark"] .djh-gate-pill.ok { border-color: rgba(214,182,118,.42); background: rgba(24,27,28,.90); }
    .djh-gate-mark {
      flex-shrink: 0; width: 15px; height: 15px; border-radius: 2px; display: grid; place-items: center;
      font-size: 10px; font-weight: 700; border: 1px solid var(--f-line); color: var(--f-mute);
    }
    .djh-gate-pill.ok .djh-gate-mark { border-color: var(--f-gold); background: var(--f-gold); color: #161410; }

    .djh-chip-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
    .djh-chip {
      appearance: none; cursor: pointer; padding: 5px 12px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.14); background: rgba(251,248,241,.68); color: var(--f-soft);
      font-family: var(--f-serif); font-size: 12px; letter-spacing: .1em; transition: all .15s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-chip { background: rgba(246,236,214,.70); border-color: rgba(145,108,48,.16); }
    #djqln-hud-root[data-theme="dark"] .djh-chip { background: rgba(255,255,255,.035); border-color: rgba(255,255,255,.07); color: #b8b2a5; }
    .djh-chip:hover { border-color: rgba(176,138,68,.46); color: var(--f-ink); }
    .djh-chip.on, .djh-chip.cel.on {
      border-color: var(--f-gold); background: rgba(196,158,84,.16); color: #6e4e16; font-weight: 600;
      box-shadow: inset 0 0 12px rgba(196,158,84,.12);
    }
    .djh-chip.red.on { border-color: var(--f-red); background: var(--f-red-bg); color: var(--f-red); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-chip.on,
    #djqln-hud-root[data-theme="dark"] .djh-chip.cel.on {
      color: #f5dfb0; background: rgba(214,182,118,.16); border-color: var(--f-gold);
      box-shadow: inset 0 0 14px rgba(214,182,118,.14);
    }

    /* ── 宋版武学秘籍预览卡（竖排书签题名 + 乌丝双线框 + 斜落朱砂方印，三套皮肤原生纸韵）── */
    .djh-draft-scroll {
      position: relative; padding: 18px 18px 16px; border-radius: 2px;
      border: 1px solid rgba(160,126,64,.42);
      background:
        repeating-linear-gradient(90deg, rgba(160,126,64,.045) 0 1px, transparent 1px 28px),
        linear-gradient(155deg, #fcf9f2 0%, #f5efe0 100%);
      box-shadow: inset 0 0 0 4px transparent, inset 0 0 0 5px rgba(160,126,64,.16), 0 10px 26px rgba(24,20,14,.08);
      display: flex; flex-direction: column; justify-content: space-between; gap: 12px; overflow: hidden;
    }
    #djqln-hud-root[data-tone="warm"] .djh-draft-scroll {
      border-color: rgba(148,110,48,.48);
      background:
        repeating-linear-gradient(90deg, rgba(148,110,48,.055) 0 1px, transparent 1px 28px),
        linear-gradient(155deg, #f8ecd2 0%, #eedbb7 100%);
      box-shadow: inset 0 0 0 4px transparent, inset 0 0 0 5px rgba(148,110,48,.18), 0 10px 26px rgba(42,30,12,.10);
    }
    #djqln-hud-root[data-theme="dark"] .djh-draft-scroll {
      border-color: rgba(214,182,118,.34);
      background:
        repeating-linear-gradient(90deg, rgba(214,182,118,.035) 0 1px, transparent 1px 28px),
        linear-gradient(155deg, rgba(28,25,20,.95) 0%, rgba(18,16,14,.97) 100%);
      box-shadow: inset 0 0 0 4px transparent, inset 0 0 0 5px rgba(214,182,118,.12), 0 14px 32px rgba(0,0,0,.44);
    }
    .djh-draft-scroll.xj { border-color: rgba(180,62,56,.46); }
    #djqln-hud-root[data-theme="dark"] .djh-draft-scroll.xj { border-color: rgba(212,88,80,.42); }
    .djh-manual-layout {
      position: relative; z-index: 2; display: grid; grid-template-columns: 54px minmax(0, 1fr); gap: 16px; align-items: stretch;
    }
    .djh-manual-spine {
      display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 8px;
      padding: 10px 6px; border: 1px solid rgba(160,126,64,.36); border-radius: 1px;
      background: rgba(255,253,248,.62);
      box-shadow: inset 0 0 0 2px transparent, inset 0 0 0 3px rgba(160,126,64,.14);
    }
    #djqln-hud-root[data-tone="warm"] .djh-manual-spine { background: rgba(250,240,218,.68); }
    #djqln-hud-root[data-theme="dark"] .djh-manual-spine {
      background: rgba(14,12,10,.62); border-color: rgba(214,182,118,.30);
      box-shadow: inset 0 0 0 2px transparent, inset 0 0 0 3px rgba(214,182,118,.10);
    }
    .djh-manual-tag {
      font-size: 9.5px; letter-spacing: .12em; color: var(--f-gold); padding-bottom: 5px;
      border-bottom: 1px solid rgba(160,126,64,.32); writing-mode: horizontal-tb; white-space: nowrap;
    }
    .djh-draft-title {
      writing-mode: vertical-rl; text-orientation: upright;
      font-family: "ZCOOL XiaoWei","LXGW WenKai Screen","STKaiti","KaiTi","Noto Serif SC",serif;
      font-size: 20px; font-weight: 600; letter-spacing: .24em; color: var(--f-ink);
      line-height: 1.2; max-height: 210px; overflow: hidden;
    }
    #djqln-hud-root[data-theme="dark"] .djh-draft-title { color: #f5e2b8; }
    .djh-manual-info { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
    .djh-draft-top {
      position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding-bottom: 8px; border-bottom: 1px solid var(--f-line);
    }
    .djh-draft-sub { font-size: 11.5px; color: var(--f-gold); letter-spacing: .12em; font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-draft-sub { color: #e5c686; }
    .djh-draft-body { position: relative; z-index: 1; font-size: 12.5px; color: var(--f-soft); line-height: 1.75; display: flex; flex-direction: column; gap: 0; }
    .djh-draft-kv { padding: 8px 0; border-bottom: 1px dashed var(--f-line); background: transparent; border-left: none; }
    .djh-draft-kv:last-child { border-bottom: none; }
    .djh-draft-kv.red b { color: var(--f-red); }
    .djh-draft-kv.cel b { color: var(--f-gold); }
    #djqln-hud-root[data-theme="dark"] .djh-draft-kv.cel b { color: #e5c686; }
    .djh-draft-kv b { display: block; font-size: 11px; letter-spacing: .16em; color: var(--f-mute); margin-bottom: 3px; font-weight: 600; }
    .djh-manual-foot {
      position: relative; z-index: 2; display: flex; align-items: flex-end; justify-content: space-between; gap: 12px;
      padding-top: 8px; border-top: 1px solid var(--f-line);
    }
    .djh-manual-note { font-size: 11px; color: var(--f-mute); line-height: 1.6; flex: 1; }
    .djh-manual-stamp {
      flex-shrink: 0; width: 46px; height: 46px; border-radius: 2px;
      border: 1.6px solid var(--f-red); color: var(--f-red);
      box-shadow: inset 0 0 0 2px transparent, inset 0 0 0 3px rgba(180,55,48,.34);
      background: rgba(169,50,44,.06);
      display: grid; place-items: center; text-align: center;
      font-family: "ZCOOL XiaoWei","STKaiti","Noto Serif SC",serif;
      font-size: 12.5px; font-weight: 700; line-height: 1.1; letter-spacing: .1em;
      transform: rotate(-7deg); user-select: none;
    }
    #djqln-hud-root[data-theme="dark"] .djh-manual-stamp {
      background: rgba(212,88,80,.10); border-color: #df6960; color: #ef7c73;
      box-shadow: inset 0 0 0 2px transparent, inset 0 0 0 3px rgba(223,105,96,.28);
    }
    .djh-emblem-svg { width: 100%; height: 68px; display: block; opacity: .88; }
    .djh-xj-flaw-box {
      padding: 10px 0 4px; border-top: 1px dashed rgba(165,52,46,.38); border-radius: 0;
      background: transparent; margin-top: 10px;
    }
    /* 立派 · 堂口定位 3×2 宋韵卡片格 */
    .djh-sect-type-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 4px; }
    .djh-sect-type-card {
      position: relative; appearance: none; cursor: pointer; text-align: left;
      padding: 9px 12px; border-radius: 2px; border: 1px solid rgba(154,120,58,.14);
      background: rgba(251,248,241,.76); backdrop-filter: blur(8px);
      color: var(--f-ink); font-family: var(--f-serif); display: flex; flex-direction: column; gap: 2px; transition: all .16s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-sect-type-card { background: rgba(246,236,214,.78); border-color: rgba(145,108,48,.16); }
    #djqln-hud-root[data-theme="dark"] .djh-sect-type-card { background: rgba(16,20,25,.82); border-color: rgba(255,255,255,.07); }
    .djh-sect-type-card::before, .djh-sect-type-card::after {
      content: ""; position: absolute; width: 6px; height: 6px; pointer-events: none;
      border-color: var(--f-gold); border-style: solid; opacity: 0; transition: opacity .16s;
    }
    .djh-sect-type-card::before { top: 3px; left: 3px; border-width: 1px 0 0 1px; }
    .djh-sect-type-card::after { bottom: 3px; right: 3px; border-width: 0 1px 1px 0; }
    .djh-sect-type-card:hover { border-color: rgba(176,138,68,.42); }
    .djh-sect-type-card.on {
      border-color: var(--f-gold); background: rgba(252,249,242,.95);
      box-shadow: inset 0 0 16px rgba(196,158,84,.14);
    }
    #djqln-hud-root[data-tone="warm"] .djh-sect-type-card.on { background: rgba(248,239,218,.96); }
    #djqln-hud-root[data-theme="dark"] .djh-sect-type-card.on {
      border-color: var(--f-gold); background: rgba(23,26,30,.92); box-shadow: inset 0 0 18px rgba(214,182,118,.14);
    }
    .djh-sect-type-card.on::before, .djh-sect-type-card.on::after { opacity: .9; }
    .djh-sect-type-card strong { font-size: 13px; letter-spacing: .14em; color: var(--f-ink); font-weight: 600; }
    .djh-sect-type-card.on strong { color: #7a5514; }
    #djqln-hud-root[data-theme="dark"] .djh-sect-type-card.on strong { color: #f6e0aa; }
    .djh-sect-type-card span { font-size: 10.5px; color: var(--f-mute); line-height: 1.4; }

    /* ── 开宗立派 · 3A 三主题原生宋韵山门横幅（左字右景、零挡图磨砂盒，右半全幅清透露画）── */
    .djh-plaque-stage {
      position: relative; border-radius: 3px; overflow: hidden; min-height: 168px;
      border: 1px solid var(--f-hair); margin-bottom: 16px; isolation: isolate;
      display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 10px;
      padding: 20px 26px; background: var(--f-paper); color: var(--f-ink);
    }
    .djh-plaque-stage::before {
      content: ""; position: absolute; inset: 5px; border: 1px solid var(--f-line); pointer-events: none; z-index: 3; opacity: .55;
    }
    .djh-plaque-stage > img {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 62% 52%;
      opacity: .96; pointer-events: none; z-index: 0;
      transition: opacity .25s ease, filter .25s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-plaque-stage > img {
      filter: sepia(.18) saturate(.94) brightness(.98); opacity: .94;
    }
    #djqln-hud-root[data-theme="dark"] .djh-plaque-stage > img {
      opacity: .82; filter: brightness(.76) contrast(1.06);
    }
    .djh-plaque-stage::after {
      content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
      background: linear-gradient(96deg, rgba(247,244,236,.90) 0%, rgba(247,244,236,.68) 24%, rgba(247,244,236,.08) 44%, rgba(247,244,236,0) 62%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-plaque-stage::after {
      background: linear-gradient(96deg, rgba(243,231,204,.90) 0%, rgba(243,231,204,.68) 24%, rgba(243,231,204,.08) 44%, rgba(243,231,204,0) 62%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-plaque-stage::after {
      background: linear-gradient(96deg, rgba(11,16,21,.88) 0%, rgba(11,16,21,.62) 26%, rgba(11,16,21,.12) 48%, rgba(11,16,21,0) 66%);
    }
    .djh-plaque-board {
      position: relative; z-index: 4; padding: 2px 0 2px 15px;
      border-left: 2px solid var(--f-gold);
      background: transparent; box-shadow: none;
      display: flex; align-items: center; gap: 12px;
    }
    .djh-plaque-name {
      font-family: "ZCOOL XiaoWei","LXGW WenKai Screen","STKaiti","KaiTi","Noto Serif SC",serif;
      font-size: 28px; font-weight: 600; letter-spacing: .26em; color: var(--f-ink);
      line-height: 1.2; text-shadow: 0 1px 12px rgba(247,244,236,.95);
    }
    #djqln-hud-root[data-tone="warm"] .djh-plaque-name { text-shadow: 0 1px 12px rgba(243,231,204,.95); }
    #djqln-hud-root[data-theme="dark"] .djh-plaque-name {
      color: #f6dfaa; text-shadow: 0 2px 14px rgba(0,0,0,.85);
    }
    .djh-plaque-seal {
      width: 26px; height: 26px; border: 1.2px solid var(--f-red); color: var(--f-red); border-radius: 2px;
      display: grid; place-items: center; font-size: 10px; font-weight: 700; line-height: 1;
      background: var(--f-panel); flex-shrink: 0;
    }
    .djh-plaque-meta {
      position: relative; z-index: 4; color: var(--f-soft); max-width: 48%;
      padding: 0 0 0 17px; background: transparent; border: none;
    }
    .djh-plaque-meta p { margin: 0; font-size: 12px; line-height: 1.75; color: var(--f-soft); letter-spacing: .06em; text-shadow: 0 1px 8px rgba(247,244,236,.92); }
    #djqln-hud-root[data-tone="warm"] .djh-plaque-meta p { text-shadow: 0 1px 8px rgba(243,231,204,.92); }
    .djh-plaque-meta b { color: var(--f-ink); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-plaque-meta p { color: rgba(232,222,201,.90); text-shadow: 0 1px 8px rgba(0,0,0,.85); }
    #djqln-hud-root[data-theme="dark"] .djh-plaque-meta b { color: #f5dfb0; }

    /* ── 岁录 · 剧情岁时顶部「天下大势」宋韵边塞横幅（清透露图，三主题全适配）── */
    .djh-trend-hero {
      position: relative; border-radius: 3px; overflow: hidden; min-height: 128px;
      border: 1px solid var(--f-hair); margin-bottom: 16px; isolation: isolate;
      display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; flex-wrap: wrap;
      padding: 16px 22px 15px; background: var(--f-paper); color: var(--f-ink);
    }
    .djh-trend-hero > img {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 68%;
      opacity: .95; pointer-events: none; z-index: 0;
    }
    #djqln-hud-root[data-tone="warm"] .djh-trend-hero > img {
      filter: sepia(.18) saturate(.94) brightness(.98); opacity: .93;
    }
    #djqln-hud-root[data-theme="dark"] .djh-trend-hero > img {
      opacity: .76; filter: brightness(.74) contrast(1.08);
    }
    .djh-trend-hero::after {
      content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 1;
      background: linear-gradient(95deg, rgba(247,244,236,.90) 0%, rgba(247,244,236,.68) 26%, rgba(247,244,236,.10) 48%, rgba(247,244,236,0) 68%);
    }
    #djqln-hud-root[data-tone="warm"] .djh-trend-hero::after {
      background: linear-gradient(95deg, rgba(243,231,204,.90) 0%, rgba(243,231,204,.68) 26%, rgba(243,231,204,.10) 48%, rgba(243,231,204,0) 68%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-trend-hero::after {
      background: linear-gradient(95deg, rgba(11,16,21,.88) 0%, rgba(11,16,21,.64) 28%, rgba(11,16,21,.16) 52%, rgba(11,16,21,.04) 74%);
    }
    .djh-trend-copy { position: relative; z-index: 3; display: flex; flex-direction: column; gap: 4px; }
    .djh-trend-copy h2 { margin: 0; font-size: 21px; font-weight: 600; letter-spacing: .2em; color: var(--f-ink); text-shadow: 0 1px 10px rgba(247,244,236,.95); }
    .djh-trend-copy span { font-size: 12px; color: var(--f-soft); letter-spacing: .1em; text-shadow: 0 1px 8px rgba(247,244,236,.92); }
    #djqln-hud-root[data-tone="warm"] .djh-trend-copy h2,
    #djqln-hud-root[data-tone="warm"] .djh-trend-copy span { text-shadow: 0 1px 10px rgba(243,231,204,.95); }
    #djqln-hud-root[data-theme="dark"] .djh-trend-copy h2,
    #djqln-hud-root[data-theme="dark"] .djh-trend-copy span { text-shadow: 0 1px 10px rgba(0,0,0,.85); }
    .djh-trend-badge {
      position: relative; z-index: 3; padding: 3px 11px; border-radius: 2px;
      border: 1px solid var(--f-red); background: var(--f-panel); backdrop-filter: blur(5px);
      font-size: 12px; letter-spacing: .14em; color: var(--f-red); font-weight: 600;
    }
    #djqln-hud-root.is-compact .djh-plaque-stage { padding: 14px 16px; min-height: 132px; gap: 8px; }
    #djqln-hud-root.is-compact .djh-plaque-meta { max-width: 100%; padding-left: 12px; }
    #djqln-hud-root.is-compact .djh-plaque-name { font-size: 22px; letter-spacing: .18em; }
    #djqln-hud-root.is-compact .djh-trend-hero { padding: 12px 14px; min-height: 98px; }
    #djqln-hud-root.is-compact .djh-trend-copy h2 { font-size: 17px; letter-spacing: .12em; }

    .djh-cmd-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 16px; }
    .djh-cmd-card {
      appearance: none; cursor: pointer; text-align: left; padding: 12px 14px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.16); background: rgba(251,248,241,.84); backdrop-filter: blur(10px);
      color: var(--f-ink); font-family: var(--f-serif); display: flex; flex-direction: column; gap: 4px; transition: all .18s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-cmd-card { background: rgba(246,236,214,.86); border-color: rgba(145,108,48,.18); }
    #djqln-hud-root[data-theme="dark"] .djh-cmd-card { background: rgba(16,20,25,.84); border-color: rgba(255,255,255,.08); }
    .djh-cmd-card:hover:not(:disabled) { border-color: var(--f-gold); transform: translateY(-1px); box-shadow: inset 0 0 16px rgba(201,168,106,.10); }
    .djh-cmd-card.red { border-color: rgba(186,62,56,.58); background: var(--f-red-bg); }
    .djh-cmd-card:disabled { opacity: .42; cursor: not-allowed; }
    .djh-cmd-card strong { font-size: 13px; letter-spacing: .12em; color: var(--f-ink); }
    .djh-cmd-card span { font-size: 11px; color: var(--f-soft); line-height: 1.5; }
    .djh-fac-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .djh-fac-card {
      padding: 13px 15px; border-radius: 2px; border: 1px solid rgba(154,120,58,.15);
      background: rgba(251,248,241,.84); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; justify-content: space-between; gap: 10px; transition: border-color .18s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-fac-card { background: rgba(246,236,214,.86); border-color: rgba(145,108,48,.18); }
    #djqln-hud-root[data-theme="dark"] .djh-fac-card { background: rgba(16,20,25,.84); border-color: rgba(255,255,255,.08); }
    .djh-fac-card:hover { border-color: rgba(176,138,68,.42); }
    .djh-fac-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .djh-fac-top strong { font-size: 13.5px; letter-spacing: .14em; color: var(--f-ink); }
    .djh-fac-card p { margin: 0; font-size: 11.5px; color: var(--f-soft); line-height: 1.65; }

    /* ── 坊市与瓦市 · 宋版行市坊牌与演武沙盘（高可读磨砂底 + 暖金主色）── */
    .djh-bounty-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .djh-bounty-card {
      position: relative; padding: 14px 16px; border-radius: 2px; border: 1px solid rgba(154,120,58,.16);
      border-top: 2px solid var(--f-gold-l);
      background: rgba(251,248,241,.86); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; justify-content: space-between; gap: 10px; transition: all .18s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-bounty-card { background: rgba(246,236,214,.88); border-color: rgba(145,108,48,.18); border-top-color: var(--f-gold); }
    #djqln-hud-root[data-theme="dark"] .djh-bounty-card { background: rgba(16,20,25,.86); border-color: rgba(255,255,255,.08); border-top-color: rgba(214,182,118,.48); }
    .djh-bounty-card:hover { border-color: var(--f-gold); box-shadow: inset 0 0 16px rgba(201,168,106,.09); }
    .djh-bounty-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
    .djh-bounty-title { font-size: 14px; font-weight: 600; letter-spacing: .12em; color: var(--f-ink); line-height: 1.4; }
    .djh-bounty-desc { font-size: 12px; color: var(--f-soft); line-height: 1.7; }
    .djh-bounty-foot {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding-top: 9px; border-top: 1px solid var(--f-line);
    }
    .djh-goods-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 12px; }
    .djh-goods-card {
      padding: 13px 15px; border-radius: 2px; border: 1px solid rgba(154,120,58,.15);
      background: rgba(251,248,241,.86); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; justify-content: space-between; gap: 8px; transition: border-color .16s, box-shadow .16s;
    }
    #djqln-hud-root[data-tone="warm"] .djh-goods-card { background: rgba(246,236,214,.88); border-color: rgba(145,108,48,.18); }
    #djqln-hud-root[data-theme="dark"] .djh-goods-card { background: rgba(16,20,25,.86); border-color: rgba(255,255,255,.08); }
    .djh-goods-card:hover { border-color: rgba(176,138,68,.44); }
    .djh-goods-card.owned { border-color: var(--f-gold); box-shadow: inset 0 0 14px rgba(201,168,106,.10); }
    .djh-beast-calli {
      position: relative; flex: none; display: flex; align-items: center; justify-content: center;
      overflow: visible; background: transparent; border: none;
    }
    .djh-beast-calli-svg {
      position: absolute; inset: -6px; width: calc(100% + 12px); height: calc(100% + 12px);
      pointer-events: none; opacity: .88;
    }
    .djh-beast-calli-ch {
      position: relative; z-index: 1;
      font-family: "Liu Jian Mao Cao", "Long Cang", "Zhi Mang Xing", "STXingkai", "华文行楷", "FZShuTi", "方正舒体", "Ma Shan Zheng", cursive;
      font-weight: 400; line-height: .95; color: var(--f-red);
      transform: rotate(-8deg) skewX(-9deg) scale(1.06, 1.12);
      text-shadow: 0 3px 10px rgba(165,52,46,.22), 1px 1px 0 rgba(26,36,43,.10);
      user-select: none; letter-spacing: 0;
    }
    .djh-beast-calli.sm { width: 56px; height: 56px; }
    .djh-beast-calli.sm .djh-beast-calli-ch { font-size: 40px; }
    .djh-beast-calli.lg { width: 108px; height: 108px; }
    .djh-beast-calli.lg .djh-beast-calli-ch { font-size: 76px; }
    .djh-beast-layout { display: grid; grid-template-columns: 196px 1fr; gap: 16px; align-items: start; }
    @media (max-width: 680px) { .djh-beast-layout { grid-template-columns: 1fr; } }
    .djh-beast-list { display: flex; flex-direction: column; gap: 6px; }
    @media (max-width: 680px) { .djh-beast-list { flex-direction: row; flex-wrap: wrap; } }
    .djh-beast-item {
      display: flex; align-items: center; gap: 9px; padding: 7px 10px; text-align: left;
      border: 1px solid var(--f-line); border-radius: 2px; background: var(--f-paper2);
      color: var(--f-ink); cursor: pointer; transition: all .15s;
    }
    .djh-beast-item:hover { border-color: var(--f-gold); }
    .djh-beast-item.on { border-color: var(--f-red); background: rgba(165,52,46,.07); }
    .djh-beast-item-ch {
      font-family: "Liu Jian Mao Cao", "Long Cang", "Zhi Mang Xing", "STXingkai", "华文行楷", "FZShuTi", "方正舒体", "Ma Shan Zheng", cursive;
      font-size: 27px; line-height: 1; color: var(--f-red); width: 28px; text-align: center;
      transform: rotate(-7deg) skewX(-8deg); flex: none;
    }
    .djh-beast-showcase {
      position: relative; padding: 20px 22px; border: 1px solid rgba(154,120,58,.24); border-top: 2px solid var(--f-gold); border-radius: 2px;
      background: rgba(251,248,241,.86); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; gap: 15px;
    }
    .djh-beast-showcase::before, .djh-beast-showcase::after {
      content: ""; position: absolute; width: 9px; height: 9px; pointer-events: none;
      border-color: var(--f-gold); border-style: solid; opacity: .55;
    }
    .djh-beast-showcase::before { top: 4px; left: 4px; border-width: 1px 0 0 1px; }
    .djh-beast-showcase::after { bottom: 4px; right: 4px; border-width: 0 1px 1px 0; }
    #djqln-hud-root[data-tone="warm"] .djh-beast-showcase { background: rgba(246,236,214,.88); border-color: rgba(145,108,48,.28); border-top-color: var(--f-gold); }
    #djqln-hud-root[data-theme="dark"] .djh-beast-showcase { background: rgba(16,20,25,.86); border-color: rgba(214,182,118,.22); border-top-color: var(--f-gold); }
    .djh-beast-bars { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 10px; }
    .djh-beast-specs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 16px; padding-top: 12px; border-top: 1px dashed var(--f-line); }
    .djh-beast-spec { display: flex; flex-direction: column; gap: 2px; }
    .djh-beast-spec b { font-size: 10.5px; letter-spacing: .16em; color: var(--f-mute); font-weight: 600; }
    .djh-beast-spec span { font-size: 12.5px; color: var(--f-soft); line-height: 1.65; }
    .djh-goods-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .djh-goods-head strong { font-size: 13.5px; letter-spacing: .1em; color: var(--f-ink); }
    .djh-goods-price { font-size: 12.5px; font-weight: 600; color: var(--f-gold); font-variant-numeric: tabular-nums; }
    #djqln-hud-root[data-theme="dark"] .djh-goods-price { color: #f4d898; }
    .djh-goods-sub { font-size: 11.5px; color: var(--f-soft); line-height: 1.55; }
    .djh-goods-acts { display: flex; align-items: center; justify-content: flex-end; gap: 6px; padding-top: 7px; border-top: 1px dashed var(--f-line); }

    .djh-casino-tray {
      padding: 18px 20px; border-radius: 2px; border: 1px solid rgba(154,120,58,.22);
      background: rgba(251,248,241,.86); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; gap: 13px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-casino-tray { background: rgba(246,236,214,.88); border-color: rgba(145,108,48,.24); }
    #djqln-hud-root[data-theme="dark"] .djh-casino-tray { background: rgba(16,20,25,.86); border-color: rgba(214,182,118,.20); }
    .djh-spar-stage {
      position: relative; padding: 18px 20px 16px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.24); border-top: 2px solid var(--f-gold);
      background: rgba(251,248,241,.88); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; gap: 13px;
    }
    .djh-spar-stage::before, .djh-spar-stage::after {
      content: ""; position: absolute; width: 8px; height: 8px; pointer-events: none;
      border-color: var(--f-gold); border-style: solid; opacity: .55;
    }
    .djh-spar-stage::before { top: 4px; left: 4px; border-width: 1px 0 0 1px; }
    .djh-spar-stage::after { bottom: 4px; right: 4px; border-width: 0 1px 1px 0; }
    #djqln-hud-root[data-tone="warm"] .djh-spar-stage { background: rgba(246,236,214,.90); border-color: rgba(145,108,48,.26); }
    #djqln-hud-root[data-theme="dark"] .djh-spar-stage { background: rgba(16,20,25,.88); border-color: rgba(214,182,118,.20); border-top-color: var(--f-gold); }
    .djh-spar-meter {
      display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 14px;
    }
    .djh-spar-side { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .djh-spar-side.right { text-align: right; align-items: flex-end; }
    .djh-spar-side-lbl { font-size: 12.5px; font-weight: 600; letter-spacing: .12em; color: var(--f-ink); }
    .djh-spar-side .djh-spar-pwr { font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; color: #8c6622; line-height: 1.1; letter-spacing: .02em; }
    #djqln-hud-root[data-theme="dark"] .djh-spar-side .djh-spar-pwr { color: #f4d898; }
    .djh-spar-side.right .djh-spar-pwr { color: var(--f-red); }
    .djh-spar-side-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
    .djh-spar-side.right .djh-spar-side-tags { justify-content: flex-end; }
    .djh-spar-tag {
      font-size: 10.5px; padding: 1px 6px; border-radius: 2px;
      border: 1px solid rgba(154,120,58,.24); color: var(--f-soft); background: rgba(154,120,58,.06);
    }
    .djh-spar-tag.red { border-color: rgba(186,62,56,.36); color: var(--f-red); background: var(--f-red-bg); }
    .djh-spar-tag.gold { border-color: var(--f-gold); color: #7e5918; background: rgba(196,158,84,.14); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-spar-tag.gold { color: #f4d898; }
    .djh-spar-vs { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
    .djh-spar-delta {
      min-width: 82px; padding: 5px 12px; border-radius: 2px; border: 1px solid var(--f-gold);
      font-size: 13.5px; font-weight: 700; font-variant-numeric: tabular-nums; color: #7e5918;
      background: rgba(196,158,84,.12); letter-spacing: .06em;
    }
    #djqln-hud-root[data-theme="dark"] .djh-spar-delta { color: #f4d898; background: rgba(214,182,118,.14); }
    .djh-spar-delta.red { border-color: var(--f-red); color: var(--f-red); background: var(--f-red-bg); }
    .djh-spar-tug {
      position: relative; height: 7px; border-radius: 99px; overflow: hidden;
      display: flex; background: rgba(154,120,58,.12);
    }
    .djh-spar-tug-a {
      height: 100%; background: linear-gradient(90deg, rgba(168,129,60,.55), var(--f-gold));
      transition: width .28s ease;
    }
    .djh-spar-tug-b {
      height: 100%; flex: 1; background: linear-gradient(90deg, var(--f-red), rgba(165,52,46,.55));
    }
    .djh-spar-tug-mid {
      position: absolute; left: 50%; top: 50%; width: 7px; height: 7px;
      transform: translate(-50%,-50%) rotate(45deg);
      background: var(--f-paper); border: 1.5px solid var(--f-gold); z-index: 2;
    }
    .djh-spar-verdict {
      display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      padding: 9px 12px; border-left: 2.5px solid var(--f-gold); background: rgba(154,120,58,.05);
      font-size: 12.5px; line-height: 1.7; color: var(--f-ink);
    }
    #djqln-hud-root[data-theme="dark"] .djh-spar-verdict { background: rgba(255,255,255,.028); }
    .djh-spar-verdict.red { border-left-color: var(--f-red); }
    .djh-spar-math {
      padding: 10px 12px; border-top: 1px dashed var(--f-line);
      font-size: 11.5px; color: var(--f-soft); line-height: 1.75;
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 16px;
    }
    .djh-spar-ctrl-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 8px 12px; flex-wrap: wrap;
      padding: 10px 14px; border-radius: 2px; border: 1px solid rgba(154,120,58,.15);
      background: rgba(251,248,241,.80); backdrop-filter: blur(8px);
    }
    #djqln-hud-root[data-tone="warm"] .djh-spar-ctrl-bar { background: rgba(246,236,214,.82); }
    #djqln-hud-root[data-theme="dark"] .djh-spar-ctrl-bar { background: rgba(16,20,25,.82); border-color: rgba(255,255,255,.07); }
    .djh-spar-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    .djh-spar-box {
      padding: 14px 16px; border-radius: 2px; border: 1px solid rgba(154,120,58,.16);
      background: rgba(251,248,241,.86); backdrop-filter: blur(10px);
      display: flex; flex-direction: column; gap: 11px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-spar-box { background: rgba(246,236,214,.88); border-color: rgba(145,108,48,.18); }
    #djqln-hud-root[data-theme="dark"] .djh-spar-box { background: rgba(16,20,25,.86); border-color: rgba(255,255,255,.08); }
    .djh-spar-box-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      padding-bottom: 9px; border-bottom: 1px solid var(--f-line);
    }
    .djh-spar-roster { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .djh-spar-member {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
      padding: 4px 9px; border-radius: 2px; border: 1px solid rgba(154,120,58,.18);
      background: transparent; color: var(--f-soft); font-family: var(--f-serif); font-size: 11.5px;
      transition: all .15s;
    }
    .djh-spar-member:hover { border-color: var(--f-gold); color: var(--f-ink); }
    .djh-spar-member.on {
      border-color: var(--f-gold); background: rgba(196,158,84,.16); color: #6e4e16; font-weight: 600;
    }
    #djqln-hud-root[data-theme="dark"] .djh-spar-member.on { color: #f5dfb0; background: rgba(214,182,118,.16); }
    .djh-spar-member-rm {
      margin-left: 2px; font-style: normal; opacity: .65; padding: 0 2px; font-size: 12px;
    }
    .djh-spar-member-rm:hover { opacity: 1; color: var(--f-red); }
    .djh-spar-adv-toggle {
      appearance: none; cursor: pointer; width: 100%; text-align: left;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 7px 0 2px; margin-top: 2px; border: none; border-top: 1px dashed var(--f-line);
      background: transparent; color: var(--f-soft); font-family: var(--f-serif); font-size: 11.5px; letter-spacing: .08em;
      transition: color .15s;
    }
    .djh-spar-adv-toggle:hover { color: var(--f-gold); }
    .djh-spar-adv-sum { font-size: 11px; color: var(--f-mute); letter-spacing: .04em; }
    .djh-spar-adv-body { display: flex; flex-direction: column; gap: 9px; padding-top: 4px; }
    .djh-spar-row2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .djh-spar-check { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--f-soft); cursor: pointer; user-select: none; }
    .djh-spar-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    #djqln-hud-root.is-compact .djh-spar-grid,
    #djqln-hud-root.is-compact .djh-spar-math,
    #djqln-hud-root.is-compact .djh-beast-bars,
    #djqln-hud-root.is-compact .djh-beast-specs { grid-template-columns: minmax(0, 1fr); }
    #djqln-hud-root.is-compact .djh-sect-type-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    @media (max-width: 720px) {
      .djh-spar-grid, .djh-spar-math, .djh-beast-bars, .djh-beast-specs { grid-template-columns: minmax(0, 1fr); }
      .djh-spar-meter { grid-template-columns: 1fr; text-align: left; }
      .djh-spar-side.right { text-align: left; align-items: flex-start; }
      .djh-spar-side.right .djh-spar-side-tags { justify-content: flex-start; }
      .djh-sect-type-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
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
      padding: 7px 2px; border: none; border-bottom: 1px solid var(--f-hair); border-radius: 0;
      background: transparent; color: var(--f-ink); font-family: var(--f-serif); font-size: 13px; outline: none;
      transition: border-color .16s;
    }
    .djh-input:focus, .djh-select:focus { border-bottom-color: var(--f-cel); }
    .djh-select option { background: var(--f-paper); color: var(--f-ink); }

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
      display: grid; grid-template-columns: repeat(7, minmax(0, 1fr));
      padding: 0; gap: 2px; overflow: visible;
    }
    #djqln-hud-root.is-compact .djh-nav-btn {
      justify-content: center; padding: 8px 2px; border-left: none;
      border-bottom: 2px solid transparent; white-space: nowrap;
      font-size: 11.5px; letter-spacing: .04em; gap: 3px;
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
    .djh-dr-body.is-meridian-stage { padding: 0; overflow-y: auto; background: #f4efe4; }
    #djqln-hud-root[data-tone="warm"] .djh-dr-body.is-meridian-stage { background: #efe4ce; }
    #djqln-hud-root[data-theme="dark"] .djh-dr-body.is-meridian-stage { background: #161410; }

    /* ── 岁录 · 脉境双画卷（只读 · 宋画留白 + 精准 SVG 活脉）── */
    @keyframes djhMjPulse {
      0%, 100% { transform: scale(1); opacity: .72; }
      50% { transform: scale(1.26); opacity: .28; }
    }
    @keyframes djhMjBrittle {
      0%, 100% { opacity: .88; filter: drop-shadow(0 0 2px rgba(155,47,42,.36)); }
      50% { opacity: .52; filter: drop-shadow(0 0 7px rgba(155,47,42,.68)); }
    }
    @keyframes djhMjCurGlow {
      0%, 100% { filter: drop-shadow(0 0 4px rgba(154,46,40,.22)); }
      50% { filter: drop-shadow(0 0 10px rgba(154,46,40,.44)); }
    }
    @keyframes djhMjCurGlowDark {
      0%, 100% { filter: drop-shadow(0 0 5px rgba(226,129,118,.34)); }
      50% { filter: drop-shadow(0 0 12px rgba(226,129,118,.64)); }
    }
    @keyframes djhMjDawn {
      0%, 100% { opacity: .66; }
      50% { opacity: .94; }
    }
    @keyframes djhMjBreatheHalo {
      0%, 100% { opacity: .24; }
      50% { opacity: .66; }
    }
    @keyframes djhMjBreatheCore {
      0%, 100% { opacity: .72; }
      50% { opacity: .96; }
    }
    @keyframes djhMjBreatheSleeve {
      0%, 100% { opacity: .54; }
      50% { opacity: .92; }
    }
    .djh-mj-wrap {
      position: relative; width: 100%; min-height: 100%;
      display: flex; flex-direction: column; justify-content: center;
      background: #f4efe4; color: #2b2722;
      font-family: "Noto Serif SC", "Songti SC", "STSong", serif;
    }
    #djqln-hud-root[data-tone="warm"] .djh-mj-wrap { background: #efe4ce; color: #31281d; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-wrap { background: #161410; color: #ede5d4; }
    .djh-mj-stage {
      position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden;
      background: #f4efe4; flex-shrink: 0; isolation: isolate;
    }
    #djqln-hud-root[data-tone="warm"] .djh-mj-stage { background: #efe4ce; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-stage { background: #161410; }
    .djh-mj-bg {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
      pointer-events: none; user-select: none; transition: opacity .28s ease, filter .28s ease;
    }
    .djh-mj-bg.is-light { opacity: 1; }
    .djh-mj-bg.is-dark { opacity: 0; }
    #djqln-hud-root[data-tone="warm"] .djh-mj-bg.is-light { filter: sepia(.12) saturate(.94) brightness(.98); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-bg.is-light { opacity: 0; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-bg.is-dark { opacity: 1; }
    .djh-mj-svg {
      position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 2;
    }
    .djh-mj-sleeve-layer {
      position: absolute; inset: 0; width: 100%; height: 100%; display: block; z-index: 1;
      pointer-events: none; mix-blend-mode: soft-light;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-sleeve-layer { mix-blend-mode: screen; }
    .djh-mj-sleeve-wash { opacity: .36; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-sleeve-wash { opacity: .32; }
    .djh-mj-node { cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; }
    .djh-mj-node:focus, .djh-mj-node:focus-visible, .djh-mj-svg:focus, .djh-mj-svg *:focus { outline: none !important; }
    .djh-mj-node:hover .djh-mj-hit-ring { opacity: .75 !important; }
    .djh-mj-node:hover .djh-mj-lbl.is-xuan { opacity: 1 !important; }
    .djh-mj-xuan-glow { pointer-events: none; }
    .djh-mj-breathe-halo { animation: djhMjBreatheHalo 4.2s ease-in-out infinite; }
    .djh-mj-breathe-core { animation: djhMjBreatheCore 4.2s ease-in-out infinite; }
    .djh-mj-breathe-sleeve { animation: djhMjBreatheSleeve 4.4s ease-in-out infinite; }
    .djh-mj-pulse-ring {
      transform-box: fill-box; transform-origin: center;
      animation: djhMjPulse 2.8s ease-in-out infinite;
    }
    .djh-mj-brittle-ring {
      transform-box: fill-box; transform-origin: center;
      animation: djhMjBrittle 1.9s ease-in-out infinite;
    }
    .djh-mj-dawn { animation: djhMjDawn 4.8s ease-in-out infinite; pointer-events: none; }
    .djh-mj-lbl {
      font-family: "Zhi Mang Xing", "Long Cang", "STXingkai", "华文行楷", "Ma Shan Zheng", cursive;
      font-size: 25px; font-weight: 400; letter-spacing: .04em;
      fill: #302a22; user-select: none; pointer-events: none;
      paint-order: stroke; stroke: rgba(244,239,228,.58); stroke-width: 2.2px; stroke-linejoin: round;
      transition: fill .22s ease, opacity .22s ease;
    }
    .djh-mj-lbl .djh-mj-ch1 { font-size: 1.22em; }
    .djh-mj-lbl .djh-mj-ch2 { font-size: .82em; }
    .djh-mj-lbl.is-xuan { font-size: 29px; letter-spacing: .20em; }
    .djh-mj-lbl.is-xuan.is-future { fill: #7c7160; opacity: .38; }
    .djh-mj-lbl.is-xuan.is-lit { fill: #7c5316; font-size: 34px; opacity: 1; filter: drop-shadow(0 0 6px rgba(214,164,62,.42)); }
    .djh-mj-lbl.is-future { fill: #847a6c; opacity: .42; }
    .djh-mj-lbl.is-cur:not(.is-xuan) {
      fill: #962c26; font-size: 30px; opacity: 1;
      filter: drop-shadow(0 0 3px rgba(150,44,38,.18));
    }
    .djh-mj-lbl.is-cur.is-st-mid:not(.is-xuan) { filter: drop-shadow(0 0 6px rgba(150,44,38,.28)); }
    .djh-mj-lbl.is-cur.is-st-full:not(.is-xuan) { animation: djhMjCurGlow 3.6s ease-in-out infinite; }
    .djh-mj-lbl.is-brittle:not(.is-xuan) {
      fill: #6a564f; font-size: 29px;
      animation: djhMjBrittle 2.1s ease-in-out infinite;
    }
    .djh-mj-lbl.is-brittle.is-xuan { fill: #8b2824; }
    .djh-mj-node:hover .djh-mj-lbl:not(.is-cur):not(.is-lit) { opacity: .92; }
    #djqln-hud-root[data-tone="warm"] .djh-mj-lbl { stroke: rgba(239,228,206,.64); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl {
      fill: #d6cab4; stroke: rgba(22,20,16,.66);
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-future { fill: #867b6c; opacity: .34; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-xuan.is-future { fill: #8c806d; opacity: .36; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-xuan.is-lit {
      fill: #f7dfa2; stroke: rgba(22,20,16,.58);
      filter: drop-shadow(0 0 9px rgba(235,190,94,.62));
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-cur:not(.is-xuan) {
      fill: #e28176;
      filter: drop-shadow(0 0 6px rgba(226,129,118,.38));
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-cur.is-st-mid:not(.is-xuan) { filter: drop-shadow(0 0 8px rgba(226,129,118,.48)); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-cur.is-st-full:not(.is-xuan) { animation: djhMjCurGlowDark 3.6s ease-in-out infinite; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-brittle:not(.is-xuan) { fill: #a88f86; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-lbl.is-brittle.is-xuan { fill: #f08a80; }

    /* 左上三行印文 & 右下只读关隘小卡片 */
    .djh-mj-head {
      padding: 12px 16px 8px; display: flex; flex-direction: column; gap: 3px; z-index: 4;
    }
    .djh-mj-h-line1 {
      font-size: 15px; font-weight: 700; letter-spacing: .12em; color: #241f18;
      display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
    }
    .djh-mj-h-line2 { font-size: 12.5px; letter-spacing: .08em; color: #544b3e; }
    .djh-mj-h-line2.is-warn { color: #9b2f2a; font-weight: 600; }
    .djh-mj-h-line3 { font-size: 12px; letter-spacing: .08em; color: #7a6b52; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-h-line1 { color: #f2e8d2; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-h-line2 { color: #c9bca5; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-h-line2.is-warn { color: #f08a80; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-h-line3 { color: #bfa679; }
    .djh-mj-sw {
      appearance: none; cursor: pointer; align-self: flex-start; margin-top: 4px;
      padding: 2px 9px; border-radius: 3px; font-size: 11.5px; letter-spacing: .08em;
      font-family: inherit;
      border: 1px solid rgba(138,108,58,.42); background: rgba(249,245,236,.78); color: #5c4928;
      transition: background .16s ease, border-color .16s ease;
    }
    .djh-mj-sw:hover { border-color: #9e783c; background: rgba(249,245,236,.95); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-sw {
      border-color: rgba(214,182,118,.34); background: rgba(22,20,16,.72); color: #dec48e;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-sw:hover { background: rgba(34,30,24,.90); }

    .djh-mj-card {
      margin: 10px 14px 14px; padding: 10px 12px; z-index: 4;
      border: 1px solid rgba(154,126,76,.36); border-radius: 4px;
      background: rgba(249,245,236,.90); box-shadow: 0 4px 16px rgba(48,38,24,.08);
      display: flex; align-items: center; gap: 12px;
    }
    #djqln-hud-root[data-tone="warm"] .djh-mj-card { background: rgba(245,236,216,.92); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-card {
      border-color: rgba(214,182,118,.28); background: rgba(24,21,17,.86);
      box-shadow: 0 6px 20px rgba(0,0,0,.38);
    }
    .djh-mj-card-body { flex: 1; min-width: 0; }
    .djh-mj-card-title {
      font-size: 12.5px; font-weight: 700; letter-spacing: .10em; color: #2b241b;
      margin-bottom: 5px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-card-title { color: #f1e6cf; }
    .djh-mj-card-sub { font-size: 10.5px; font-weight: 400; color: #82735c; letter-spacing: .04em; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-card-sub { color: #a8997e; }
    .djh-mj-checks { display: flex; flex-direction: column; gap: 4px; }
    .djh-mj-chk { font-size: 11.5px; line-height: 1.45; color: #4f4639; display: flex; align-items: baseline; gap: 6px; }
    .djh-mj-chk > span:first-child { white-space: nowrap; flex-shrink: 0; }
    .djh-mj-chk > span:last-child { min-width: 0; }
    .djh-mj-chk.ok { color: #2e5d52; }
    .djh-mj-chk.miss { color: #7a6850; }
    .djh-mj-chk.is-danger { color: #8f302b; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-chk { color: #c9bca5; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-chk.ok { color: #d8c296; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-chk.miss { color: #9c907e; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-chk.is-danger { color: #c97b74; }
    .djh-mj-seal {
      width: 44px; height: 44px; flex-shrink: 0; border-radius: 3px;
      border: 1.5px solid #9b2f2a; color: #9b2f2a;
      background: rgba(155,47,42,.05);
      display: grid; grid-template-columns: 1fr 1fr; place-items: center;
      padding: 3px; font-size: 12.5px; font-weight: 700; line-height: 1;
      letter-spacing: 0; writing-mode: horizontal-tb; user-select: none;
    }
    .djh-mj-seal.is-gold { border-color: #9e783c; color: #8c672c; background: rgba(158,120,60,.08); }
    .djh-mj-seal.is-cel { border-color: #2e665c; color: #2e665c; background: rgba(46,102,92,.06); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-seal { border-color: #cf564f; color: #ef8f87; background: rgba(190,62,56,.12); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-seal.is-gold { border-color: #d6b676; color: #edd193; background: rgba(214,182,118,.12); }
    #djqln-hud-root[data-theme="dark"] .djh-mj-seal.is-cel { border-color: #77b7ab; color: #98d3c8; background: rgba(119,183,171,.12); }
    button.djh-mj-seal.is-action {
      cursor: pointer; font-family: inherit;
      border-color: #a6342e; color: #fff8ec;
      background: linear-gradient(145deg, #b23a32, #8c2620);
      box-shadow: 0 0 0 2px rgba(178,58,50,.18), 0 4px 14px rgba(155,47,42,.32);
      transition: transform .15s, box-shadow .18s, filter .18s;
    }
    button.djh-mj-seal.is-action:hover { transform: translateY(-1px); filter: brightness(1.06); box-shadow: 0 0 0 3px rgba(178,58,50,.26), 0 6px 18px rgba(155,47,42,.38); }
    button.djh-mj-seal.is-action.is-armed {
      border-color: #b89146; color: #fff9ec;
      background: linear-gradient(145deg, #2d6568, #1f4c4f);
      box-shadow: 0 0 0 2px rgba(196,158,86,.32), 0 4px 16px rgba(42,91,96,.38);
    }
    #djqln-hud-root[data-theme="dark"] button.djh-mj-seal.is-action {
      border-color: #d8a95d; color: #fff5e2;
      background: linear-gradient(145deg, #9f352e, #76221c);
      box-shadow: 0 0 0 2px rgba(216,169,93,.22), 0 4px 16px rgba(0,0,0,.45);
    }
    #djqln-hud-root[data-theme="dark"] button.djh-mj-seal.is-action.is-armed {
      border-color: #e2be74; color: #eef8f7;
      background: linear-gradient(145deg, #2c6266, #1d4447);
      box-shadow: 0 0 0 2px rgba(226,190,116,.34), 0 4px 18px rgba(0,0,0,.48);
    }
    .djh-mj-wayhint {
      margin-top: 6px; padding-top: 5px; border-top: 1px dashed rgba(154,126,76,.26);
      font-size: 10.8px; line-height: 1.5; color: #7b6e58; letter-spacing: .03em;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-wayhint { color: #a3957c; border-top-color: rgba(218,198,165,.14); }
    .djh-mj-jump-btn {
      appearance: none; cursor: pointer; padding: 1.5px 7px; border-radius: 3px;
      border: 1px solid rgba(158,120,60,.52); background: rgba(158,120,60,.10);
      color: #8c672c; font-family: inherit; font-size: 10.5px; letter-spacing: .06em;
      transition: background .15s, color .15s;
    }
    .djh-mj-jump-btn:hover { background: rgba(158,120,60,.20); color: #5f4216; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-jump-btn {
      border-color: rgba(214,182,118,.42); background: rgba(214,182,118,.12); color: #e2c588;
    }

    .djh-mj-poem {
      margin: 0 16px 12px; font-size: 11px; line-height: 1.65; letter-spacing: .08em;
      color: #827664; user-select: none; z-index: 3;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-poem { color: #8d806c; }

    /* 节点点击浮笺 */
    .djh-mj-pop {
      margin: 0 14px 10px; padding: 10px 12px; z-index: 6;
      border: 1px solid rgba(154,126,76,.48); border-radius: 4px;
      background: rgba(251,247,239,.95); box-shadow: 0 8px 24px rgba(32,25,16,.14);
      font-size: 12px; line-height: 1.55; color: #362e23;
    }
    #djqln-hud-root[data-theme="dark"] .djh-mj-pop {
      border-color: rgba(214,182,118,.38); background: rgba(26,23,18,.94); color: #e8decb;
      box-shadow: 0 10px 28px rgba(0,0,0,.52);
    }
    .djh-mj-pop-h {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      margin-bottom: 4px; padding-bottom: 4px; border-bottom: 1px solid rgba(154,126,76,.22);
    }
    .djh-mj-pop-t { font-size: 13.5px; font-weight: 700; letter-spacing: .10em; }
    .djh-mj-pop-x {
      appearance: none; cursor: pointer; border: none; background: transparent;
      color: inherit; opacity: .65; font-size: 13px; padding: 0 3px;
    }
    .djh-mj-pop-x:hover { opacity: 1; }
    .djh-mj-pop-meta { font-size: 11px; color: #86714d; margin-bottom: 4px; }
    #djqln-hud-root[data-theme="dark"] .djh-mj-pop-meta { color: #cbb280; }

    /* 桌面端：四要素轻悬浮在画卷干净留白四角，沉浸全幅宋画 */
    @media (min-width: 720px) {
      .djh-mj-wrap { position: relative; display: block; }
      .djh-mj-stage { position: relative; width: 100%; aspect-ratio: 16 / 9; }
      .djh-mj-head { position: absolute; top: 18px; left: 22px; padding: 0; max-width: 44%; pointer-events: none; }
      .djh-mj-head .djh-mj-sw { pointer-events: auto; }
      .djh-mj-poem { position: absolute; bottom: 18px; left: 22px; margin: 0; max-width: 34%; pointer-events: none; }
      .djh-mj-card { position: absolute; bottom: 16px; right: 20px; margin: 0; width: auto; min-width: 280px; max-width: min(460px, 50%); backdrop-filter: blur(4px); }
      .djh-mj-pop { position: absolute; top: 18px; right: 20px; margin: 0; width: min(296px, 34%); backdrop-filter: blur(4px); }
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
      display: grid; grid-template-columns: repeat(7, minmax(0, 1fr));
      padding: 0; gap: 2px; overflow: visible;
    }
    #djqln-hud-root.is-compact .djh-nav-btn {
      justify-content: center; padding: 8px 2px; border-left: none;
      border-bottom: 2px solid transparent; white-space: nowrap;
      font-size: 11.5px; letter-spacing: .04em; gap: 3px;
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
    .djh-fan-dock.folded .djh-fan-list,
    .djh-fan-dock.folded .djh-fan-cord { display: none; }
    .djh-fan-list { display: flex; flex-direction: column; align-items: center; gap: 10px; }
    .djh-fan-btn {
      appearance: none; background: transparent; border: none; padding: 0; margin: 0;
      cursor: pointer; display: flex; align-items: center; gap: 4px;
      color: var(--f-orb-ink); font-family: var(--f-serif); transition: transform .2s ease;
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
      font-family: "ZCOOL XiaoWei","LXGW WenKai Screen","STKaiti","Noto Serif SC",serif;
      font-size: 12px; font-weight: 600; letter-spacing: .16em; line-height: 1.05;
      padding: 2px 1px; border: none; background: transparent;
      color: #1c262c;
      text-shadow: 0 0 7px rgba(247,244,236,.96), 0 0 14px rgba(247,244,236,.88), 0 1px 2px rgba(247,244,236,.95);
      max-height: 66px; overflow: hidden; transition: color .2s ease;
    }
    #djqln-hud-root[data-tone="warm"] .djh-fan-name {
      color: #2b2013;
      text-shadow: 0 0 7px rgba(243,231,204,.96), 0 0 14px rgba(243,231,204,.88), 0 1px 2px rgba(243,231,204,.95);
    }
    #djqln-hud-root[data-theme="dark"] .djh-fan-name {
      color: #eee4d2;
      text-shadow: 0 0 8px rgba(8,12,16,.96), 0 0 16px rgba(8,12,16,.88), 0 1px 2px rgba(0,0,0,.95);
    }
    .djh-fan-btn:hover .djh-fan-name { color: var(--f-cel); }
    #djqln-hud-root[data-theme="dark"] .djh-fan-btn:hover .djh-fan-name { color: #f2d89c; }
    /* 与「流年」菱形玉印同源的极细金线 ∧ 菱形玉扣 */
    .djh-fan-clasp-wrap {
      display: flex; flex-direction: column; align-items: center; margin-top: -6px;
    }
    .djh-fan-dock.folded .djh-fan-clasp-wrap { margin-top: 0; }
    .djh-fan-cord {
      display: block; width: 1px; height: 9px; pointer-events: none;
      background: linear-gradient(180deg, rgba(184,148,79,.72), rgba(184,148,79,.28));
    }
    .djh-fan-clasp {
      appearance: none; cursor: pointer; position: relative; padding: 0; margin: 0;
      width: 28px; height: 28px; border: none; background: transparent;
      display: grid; place-items: center; color: var(--f-orb-ink);
      transition: transform .2s ease, width .2s ease, height .2s ease;
    }
    .djh-fan-dock.folded .djh-fan-clasp { width: 36px; height: 36px; }
    .djh-fan-clasp-d {
      position: absolute; inset: 4px; transform: rotate(45deg);
      border: 1px solid var(--f-gold); background: var(--f-orb-bg);
      backdrop-filter: blur(8px);
      box-shadow: 0 5px 16px rgba(8,14,20,.22), inset 0 0 0 1px rgba(255,255,255,.10);
      transition: border-color .2s, box-shadow .2s, background .25s;
    }
    .djh-fan-clasp-in {
      position: absolute; inset: 7.5px; transform: rotate(45deg);
      border: 1px solid var(--f-gold-l); pointer-events: none; opacity: .72;
    }
    .djh-fan-dock.folded .djh-fan-clasp-in { inset: 8.5px; }
    .djh-fan-clasp:hover .djh-fan-clasp-d {
      border-color: var(--f-gold-hi);
      box-shadow: 0 6px 18px rgba(8,14,20,.30), 0 0 12px var(--f-gold-l);
    }
    .djh-fan-clasp-ico {
      position: relative; z-index: 2; width: 11px; height: 11px; display: block;
      transition: transform .22s ease; pointer-events: none;
    }
    .djh-fan-dock.folded .djh-fan-clasp-ico { width: 12px; height: 12px; transform: rotate(180deg); }
    .djh-fan-clasp-cnt {
      display: none; position: absolute; top: 1px; right: 1px; z-index: 3;
      min-width: 14px; height: 14px; padding: 0 3px; border-radius: 99px; box-sizing: border-box;
      background: var(--f-red); color: #fbf5e8; border: 1px solid rgba(250,245,235,.75);
      font-family: var(--f-serif); font-size: 9px; font-weight: 700; line-height: 12px; text-align: center;
      box-shadow: 0 2px 6px rgba(165,46,42,.45); pointer-events: none;
    }
    .djh-fan-dock.folded .djh-fan-clasp-cnt { display: block; }
    #djqln-hud-root.is-compact .djh-fan-oct-outer { width: 44px; height: 44px; }
    #djqln-hud-root.is-compact .djh-fan-tassel { height: 13px; }
    #djqln-hud-root.is-compact .djh-fan-name { font-size: 11px; }
    #djqln-hud-root.is-compact .djh-fan-clasp { width: 25px; height: 25px; }
    #djqln-hud-root.is-compact .djh-fan-dock.folded .djh-fan-clasp { width: 32px; height: 32px; }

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
    #djqln-hud-root.is-tablet .djh-f-brand-date,
    #djqln-hud-root.is-compact .djh-f-brand-date { display: none; }
    #djqln-hud-root.is-tablet .djh-f-top { padding: 13px 20px 11px; gap: 10px; }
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
    .djh-cg-art-top {
      position: absolute; top: 10px; left: 10px; right: 10px;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      z-index: 4; pointer-events: none;
    }
    .djh-cg-art-top > * { pointer-events: auto; }
    .djh-cg-art-dock {
      position: absolute; left: 50%; bottom: 12px; transform: translateX(-50%); z-index: 4;
      display: inline-flex; align-items: center; gap: 2px; flex-wrap: nowrap;
      padding: 3px 6px; border-radius: 3px;
      background: var(--f-panel); border: 1px solid var(--f-gold-l);
      box-shadow: 0 6px 18px rgba(14,20,26,.14); backdrop-filter: blur(8px);
      white-space: nowrap; max-width: calc(100% - 20px);
    }
    #djqln-hud-root[data-theme="dark"] .djh-cg-art-dock {
      background: rgba(11,16,21,.76); border-color: rgba(214,182,118,.34);
    }
    .djh-cg-dock-btn {
      appearance: none; border: none; background: transparent; cursor: pointer;
      padding: 3px 7px; border-radius: 2px; color: var(--f-ink);
      font-family: var(--f-serif); font-size: 11.5px; letter-spacing: .08em;
      line-height: 1.25; white-space: nowrap; flex-shrink: 0; transition: all .15s;
    }
    .djh-cg-dock-btn:hover { background: rgba(169,138,79,.14); color: var(--f-cel); }
    .djh-cg-dock-btn.nav { padding: 2px 7px; font-size: 14px; font-weight: 600; letter-spacing: 0; }
    .djh-cg-dock-btn.on { color: var(--f-gold); font-weight: 600; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-dock-btn { color: #f3e6cc; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-dock-btn:hover { background: rgba(214,182,118,.16); color: #fff; }
    .djh-cg-dock-num {
      padding: 0 5px; font-size: 11px; color: var(--f-soft); letter-spacing: .06em;
      font-variant-numeric: tabular-nums; white-space: nowrap; user-select: none;
    }
    #djqln-hud-root[data-theme="dark"] .djh-cg-dock-num { color: rgba(214,182,118,.82); }
    .djh-cg-dock-sep {
      display: inline-block; width: 1px; height: 12px; margin: 0 3px;
      background: var(--f-hair); flex-shrink: 0;
    }
    .djh-cg-pill {
      appearance: none; cursor: pointer; padding: 4px 10px; border-radius: 2px;
      border: 1px solid var(--f-gold-l); background: var(--f-panel);
      color: var(--f-ink); font-size: 11.5px; letter-spacing: .08em; font-family: var(--f-serif);
      line-height: 1.25; white-space: nowrap; flex-shrink: 0;
      backdrop-filter: blur(6px); transition: all .16s;
    }
    .djh-cg-pill:hover { border-color: var(--f-gold); color: var(--f-cel); }
    .djh-cg-pill.subtle {
      background: transparent; border-color: var(--f-line); color: var(--f-soft); padding: 3px 9px; font-size: 11px;
    }
    .djh-cg-pill.subtle:hover { border-color: var(--f-gold); color: var(--f-ink); background: rgba(169,138,79,.08); }
    #djqln-hud-root[data-theme="dark"] .djh-cg-pill { color: #f3e6cc; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-pill:hover { border-color: #f0d79e; color: #fff; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-pill.subtle { border-color: rgba(214,182,118,.26); color: rgba(243,230,204,.82); }
    .djh-cg-side {
      position: relative; z-index: 2; padding: 24px 24px 18px 22px; overflow-y: auto;
      display: flex; flex-direction: column; gap: 14px; min-width: 0; box-sizing: border-box;
    }
    .djh-cg-cap { font-size: 12.5px; color: var(--f-cel); line-height: 1.7; border-left: 1.5px solid var(--f-gold); padding-left: 10px; }
    #djqln-hud-root[data-theme="dark"] .djh-cg-cap { color: #b7d7d8; border-left-color: rgba(214,182,118,.58); }
    .djh-cg-foot-bar {
      margin-top: auto; padding-top: 12px; border-top: 1px solid var(--f-line);
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
    }
    .djh-cg-foot { font-size: 11px; color: var(--f-mute); letter-spacing: .08em; line-height: 1.5; }
    .djh-cg-foot-acts { display: inline-flex; align-items: center; gap: 6px; flex-wrap: nowrap; flex-shrink: 0; }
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

    /* ── 先天命格：主角档案高定徽章 + 老档一次性补录弹窗 ── */
    @keyframes djhTraitShimmer {
      0% { transform: translateX(-140%) skewX(-22deg); }
      100% { transform: translateX(260%) skewX(-22deg); }
    }
    .djh-trait-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin: 8px 0 14px; }
    .djh-tbadge {
      position: relative; overflow: hidden; padding: 11px 13px; border-radius: 5px;
      border: 1px solid var(--f-line); background: var(--f-paper2);
      display: flex; flex-direction: column; gap: 5px;
    }
    .djh-tbadge.is-red {
      border: 1.4px solid #c28e3c;
      background: linear-gradient(145deg, #fff6f0 0%, #f8e5d8 54%, #efd1be 100%);
      box-shadow: inset 0 0 0 1px rgba(255,244,218,.62), 0 4px 14px rgba(162,48,38,.10);
    }
    .djh-tbadge.is-red::after, .djh-tcard.is-red::after {
      content: ""; position: absolute; inset: 0; width: 42%; pointer-events: none;
      background: linear-gradient(90deg, transparent, rgba(255,232,174,.40), transparent);
      animation: djhTraitShimmer 4.8s ease-in-out infinite;
    }
    .djh-tbadge.is-gold { border: 1.3px solid #c49642; background: linear-gradient(145deg, #fffdf4 0%, #f7ebd0 58%, #eedab1 100%); }
    .djh-tbadge.is-purple { border: 1.2px solid #8f6ca2; background: linear-gradient(145deg, #fbf8fe 0%, #f0e8f7 60%, #e6d9f1 100%); }
    .djh-tbadge.is-blue { border: 1.2px solid #4c7f8a; background: linear-gradient(145deg, #f4fbfc 0%, #e5f2f4 60%, #d8e9ec 100%); }
    .djh-tbadge.is-flaw { border: 1.2px dashed rgba(78,72,64,.52); background: linear-gradient(145deg, #f4f1ea 0%, #e8e3d8 100%); }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-red,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-red {
      border-color: rgba(226,188,114,.70);
      background: linear-gradient(145deg, #2d1516 0%, #1f1012 58%, #160c0e 100%);
      box-shadow: inset 0 0 0 1px rgba(226,188,114,.18), 0 8px 20px rgba(0,0,0,.40);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-red::after,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-red::after {
      background: linear-gradient(90deg, transparent, rgba(235,198,125,.16), transparent);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-gold,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-gold {
      border-color: rgba(214,179,108,.56);
      background: linear-gradient(145deg, #251e12 0%, #1a150d 62%, #13100b 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-purple,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-purple {
      border-color: rgba(176,144,198,.46);
      background: linear-gradient(145deg, #201828 0%, #17121e 62%, #120e17 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-blue,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-blue {
      border-color: rgba(132,178,186,.44);
      background: linear-gradient(145deg, #132025 0%, #0f181c 62%, #0c1316 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbadge.is-flaw,
    #djqln-hud-root[data-theme="dark"] .djh-tcard.is-flaw {
      border-color: rgba(168,162,152,.36);
      background: linear-gradient(145deg, #1b1b1d 0%, #131315 100%);
    }
    .djh-t-seal {
      display: inline-flex; align-items: center; justify-content: center; width: 21px; height: 21px;
      border-radius: 3px; font-size: 11px; font-weight: 700; flex-shrink: 0;
    }
    .is-red .djh-t-seal { background: linear-gradient(135deg, #9d241f, #c43f30); color: #fdecba; border: 1px solid #e5c070; }
    .is-gold .djh-t-seal { background: linear-gradient(135deg, #9c7228, #c49742); color: #fff8e6; }
    .is-purple .djh-t-seal { background: linear-gradient(135deg, #644579, #845e9c); color: #faf4ff; }
    .is-blue .djh-t-seal { background: linear-gradient(135deg, #2e5d66, #437b86); color: #f0fafb; }
    .is-flaw .djh-t-seal { background: #3b3834; color: #dcd6ca; border: 1px solid rgba(220,214,202,.32); }
    .djh-t-name { font-size: 14px; font-weight: 700; letter-spacing: .08em; color: var(--f-ink); }
    .is-red .djh-t-name { color: #8c201b; }
    #djqln-hud-root[data-theme="dark"] .is-red .djh-t-name { color: #f1ce8b; }
    #djqln-hud-root[data-theme="dark"] .is-gold .djh-t-name { color: #e2c58a; }
    #djqln-hud-root[data-theme="dark"] .is-purple .djh-t-name { color: #d3b8e4; }
    #djqln-hud-root[data-theme="dark"] .is-blue .djh-t-name { color: #a7d1d7; }
    .djh-t-mech { font-size: 11.8px; line-height: 1.6; color: var(--f-ink); font-weight: 600; position: relative; z-index: 2; }
    .djh-t-lore { font-size: 11.2px; line-height: 1.55; color: var(--f-soft); opacity: .9; position: relative; z-index: 2; }

    .djh-trait-back {
      position: fixed; inset: 0; z-index: 2147483012; display: none; align-items: center; justify-content: center;
      padding: 16px; box-sizing: border-box; pointer-events: auto; overflow: hidden;
      background: rgba(14,17,21,.64); backdrop-filter: blur(5px);
    }
    .djh-trait-back.open { display: flex; }
    .djh-trait-sheet {
      width: 100%; max-width: 820px; max-height: 88vh; overflow-y: auto; -webkit-overflow-scrolling: touch;
      background: var(--f-panel); color: var(--f-ink); border: 1px solid var(--f-gold-l);
      border-radius: 4px; padding: 18px 20px 18px; box-shadow: 0 22px 54px rgba(0,0,0,.42);
      display: flex; flex-direction: column; gap: 12px; box-sizing: border-box; pointer-events: auto;
    }
    .djh-trait-entry {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      margin: 10px 0 14px; padding: 10px 14px; border-radius: 3px;
      border: 1px solid rgba(173,138,75,.34);
      background: linear-gradient(90deg, rgba(201,168,106,.09) 0%, rgba(201,168,106,.02) 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-trait-entry {
      border-color: rgba(214,182,118,.26);
      background: linear-gradient(90deg, rgba(214,182,118,.08) 0%, rgba(18,17,15,.55) 100%);
    }
    .djh-trait-entry-lbl {
      display: inline-flex; align-items: center; gap: 8px;
      font-size: 13.5px; font-weight: 600; letter-spacing: .16em; color: var(--f-ink);
    }
    .djh-trait-entry-lbl::before {
      content: ""; width: 6px; height: 6px; transform: rotate(45deg);
      background: var(--f-gold); flex-shrink: 0;
    }
    /* 宋韵鎏金 / 朱砂按钮族（取代突兀荧光青色块） */
    .djh-tbtn {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      font-family: var(--f-serif); font-size: 12px; letter-spacing: .12em; line-height: 1.2;
      padding: 6px 13px; border-radius: 2px; white-space: nowrap; transition: all .16s ease;
      border: 1px solid var(--f-line); background: transparent; color: var(--f-soft);
    }
    .djh-tbtn:hover:not(:disabled) {
      border-color: var(--f-gold); color: var(--f-ink); background: rgba(201,168,106,.09);
    }
    .djh-tbtn.gold {
      border-color: #b48a42; color: #634614; font-weight: 600;
      background: linear-gradient(180deg, rgba(235,213,166,.46) 0%, rgba(214,182,118,.24) 100%);
      box-shadow: inset 0 1px 0 rgba(255,248,232,.55);
    }
    .djh-tbtn.gold:hover:not(:disabled) {
      border-color: #9b722b; color: #47300a;
      background: linear-gradient(180deg, rgba(235,213,166,.65) 0%, rgba(214,182,118,.38) 100%);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbtn.gold {
      border-color: rgba(214,182,118,.58); color: #f5dfb0;
      background: linear-gradient(180deg, rgba(214,182,118,.18) 0%, rgba(214,182,118,.08) 100%);
      box-shadow: inset 0 0 12px rgba(214,182,118,.10);
    }
    #djqln-hud-root[data-theme="dark"] .djh-tbtn.gold:hover:not(:disabled) {
      border-color: #e4c686; color: #fff2d2;
      background: linear-gradient(180deg, rgba(214,182,118,.28) 0%, rgba(214,182,118,.14) 100%);
    }
    .djh-tbtn.seal {
      border-color: #a53c32; color: #fbf2e3; font-weight: 600;
      background: linear-gradient(180deg, #9a3028 0%, #7d231d 100%);
      box-shadow: inset 0 1px 0 rgba(255,220,190,.24);
    }
    .djh-tbtn.seal:hover:not(:disabled) {
      border-color: #c24b40; background: linear-gradient(180deg, #ad372e 0%, #8c2821 100%);
    }
    .djh-tbtn:disabled { opacity: .42; cursor: not-allowed; }
    .djh-trait-pts {
      display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 2px;
      border: 1px solid rgba(173,138,75,.52); background: rgba(201,168,106,.10);
      font-size: 12px; letter-spacing: .06em; color: var(--f-ink); user-select: none;
    }
    .djh-trait-pts b { font-size: 14px; color: var(--f-red); font-variant-numeric: tabular-nums; }
    #djqln-hud-root[data-theme="dark"] .djh-trait-pts b { color: #e8776a; }
    .djh-tpicked-box {
      display: flex; flex-direction: column; gap: 7px; padding: 9px 11px; border-radius: 3px;
      border: 1px solid var(--f-line); background: rgba(201,168,106,.04);
    }
    .djh-tpicked-lbl {
      font-size: 11px; letter-spacing: .16em; color: var(--f-mute);
    }
    .djh-tpicked-chips {
      display: flex; flex-wrap: wrap; align-items: center; gap: 7px;
    }
    .djh-tpick-chip {
      appearance: none; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      height: 28px; padding: 0 9px 0 5px; border-radius: 3px; font-family: var(--f-serif);
      font-size: 12px; color: var(--f-ink); border: 1px solid var(--f-line); background: var(--f-paper2);
      transition: all .15s ease;
    }
    .djh-tpick-chip:hover { border-color: var(--f-gold); transform: translateY(-1px); }
    .djh-tpick-chip .djh-t-seal { width: 18px; height: 18px; font-size: 10px; }
    .djh-tpick-chip .djh-tpick-cost { font-size: 10.5px; color: var(--f-mute); }
    .djh-tpick-chip .djh-tpick-x { font-size: 12px; color: var(--f-mute); margin-left: 2px; line-height: 1; }
    .djh-tpick-chip:hover .djh-tpick-x { color: var(--f-red); }
    .djh-tpick-chip.is-red { border-color: rgba(194,142,60,.62); }
    .djh-tpick-chip.is-gold { border-color: rgba(196,150,66,.54); }
    .djh-tpick-chip.is-purple { border-color: rgba(154,116,176,.50); }
    .djh-tpick-chip.is-blue { border-color: rgba(84,136,148,.48); }
    .djh-tpick-chip.is-flaw { border-style: dashed; border-color: rgba(150,144,134,.48); }
    /* 宋韵首次入世须知弹窗 */
    .djh-ob-sheet {
      position: relative; padding: 20px 22px 18px; gap: 14px;
      border: 1px solid var(--f-gold-l); border-radius: 4px;
      background: var(--f-panel); color: var(--f-ink);
    }
    .djh-ob-head {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding-bottom: 12px; border-bottom: 1px solid var(--f-line);
    }
    .djh-ob-brand { display: flex; align-items: center; gap: 10px; }
    .djh-ob-chop {
      writing-mode: vertical-rl; font-size: 10px; letter-spacing: .16em; line-height: 1.15;
      padding: 4px 3px; border-radius: 2px; font-weight: 700;
      background: linear-gradient(180deg, #9a3028 0%, #7d231d 100%); color: #fbf0dc;
      border: 1px solid rgba(226,188,114,.45);
    }
    .djh-ob-title { font-size: 16px; font-weight: 600; letter-spacing: .2em; color: var(--f-ink); }
    .djh-ob-sub { font-size: 11px; letter-spacing: .1em; color: var(--f-mute); margin-top: 2px; }
    .djh-ob-steps { display: flex; flex-direction: column; gap: 10px; }
    .djh-ob-step {
      display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border-radius: 3px;
      border: 1px solid rgba(173,138,75,.24); background: rgba(201,168,106,.06);
      font-size: 12.5px; line-height: 1.75; color: var(--f-ink);
    }
    #djqln-hud-root[data-theme="dark"] .djh-ob-step {
      border-color: rgba(214,182,118,.18); background: rgba(214,182,118,.05);
    }
    .djh-ob-num {
      flex-shrink: 0; width: 20px; height: 20px; border-radius: 50%; margin-top: 2px;
      display: inline-flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 600; color: var(--f-gold);
      border: 1px solid var(--f-gold-l); background: rgba(201,168,106,.10);
    }
    .djh-ob-foot {
      display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap;
      padding-top: 12px; border-top: 1px solid var(--f-line);
    }
    .djh-trait-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 11px; }
    @media (max-width: 740px) { .djh-trait-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 500px) { .djh-trait-grid { grid-template-columns: 1fr; } }
    .djh-tcard {
      position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 6px;
      padding: 12px 13px; border-radius: 6px; cursor: pointer;
      border: 1px solid var(--f-line); background: var(--f-paper2);
      transition: transform .16s ease, box-shadow .16s ease;
    }
    .djh-tcard:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(18,22,26,.14); }
    .djh-tcard.sel { box-shadow: 0 0 0 2px var(--f-gold), 0 10px 22px rgba(173,138,75,.22); }
    .djh-tcard.is-red { border: 1.5px solid #c28e3c; background: linear-gradient(145deg, #fff6f0 0%, #f8e5d8 54%, #efd1be 100%); }
    .djh-tcard.is-gold { border: 1.3px solid #c49642; background: linear-gradient(145deg, #fffdf4 0%, #f7ebd0 58%, #eedab1 100%); }
    .djh-tcard.is-purple { border: 1.2px solid #8f6ca2; background: linear-gradient(145deg, #fbf8fe 0%, #f0e8f7 60%, #e6d9f1 100%); }
    .djh-tcard.is-blue { border: 1.2px solid #4c7f8a; background: linear-gradient(145deg, #f4fbfc 0%, #e5f2f4 60%, #d8e9ec 100%); }
    .djh-tcard.is-flaw { border: 1.2px dashed rgba(78,72,64,.52); background: linear-gradient(145deg, #f4f1ea 0%, #e8e3d8 100%); }
    .djh-tcard-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; position: relative; z-index: 2; }
    .djh-tcard-cost {
      font-size: 10.5px; font-weight: 700; padding: 1.5px 6px; border-radius: 3px;
      border: 1px solid var(--f-line); color: var(--f-soft); background: rgba(255,255,255,.45);
    }
    .is-flaw .djh-tcard-cost { color: #2b6859; border-color: rgba(43,104,89,.42); background: rgba(43,104,89,.08); }
    #djqln-hud-root[data-theme="dark"] .djh-tcard-cost { background: rgba(0,0,0,.32); color: #d1c9ba; }
    #djqln-hud-root[data-theme="dark"] .is-flaw .djh-tcard-cost { color: #95cbbd; border-color: rgba(149,203,189,.42); }
    .djh-tcard-lock {
      appearance: none; cursor: pointer; padding: 1.5px 6px; border-radius: 3px; font-size: 10.5px;
      border: 1px solid var(--f-line); background: transparent; color: var(--f-mute);
    }
    .djh-tcard-lock.on { border-color: var(--f-gold); color: var(--f-gold); background: rgba(173,138,75,.14); font-weight: 700; }
    .djh-tcard-foot { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; font-size: 10.5px; color: var(--f-mute); margin-top: auto; padding-top: 4px; border-top: 1px dashed rgba(173,138,75,.22); }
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
          <div class="djh-dr-brand" style="display:flex;align-items:center;gap:8px;">
            <span>刀剑遣流年</span>
            <button type="button" class="djh-ver-pill" id="djhDrCheckUpdateBtn" title="在线热更新中心（正式版 / Test 抢先通道）">v${esc((LIVE_UPD_CFG && LIVE_UPD_CFG.version) || '3.2.0')}</button>
          </div>
          <div class="djh-dr-tabs">
            <button type="button" class="djh-dr-tab active" data-drtab="self">主角岁录<i class="djh-tab-dot"></i></button>
            <button type="button" class="djh-dr-tab" data-drtab="meridian">脉境<i class="djh-tab-dot"></i></button>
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
      <div class="djh-folio" id="djhFolio" data-active-tab="train">
        ${FORGE_DARK_IMG && FORGE_DARK_IMG.startsWith('data:image/') ? `<img class="djh-folio-bg is-dark" src="${FORGE_DARK_IMG}" alt="" aria-hidden="true">` : ''}
        ${FORGE_XUAN_IMG && FORGE_XUAN_IMG.startsWith('data:image/') ? `<img class="djh-folio-bg is-xuan" src="${FORGE_XUAN_IMG}" alt="" aria-hidden="true">` : ''}
        <div class="djh-folio-veil"></div>
        <header class="djh-f-top">
          <div class="djh-f-brand">
            <span class="djh-f-brand-title">刀剑遣流年</span>
            <button type="button" class="djh-ver-pill" id="djhCheckUpdateBtn" title="在线热更新中心（正式版 / Test 抢先通道）">v${esc((LIVE_UPD_CFG && LIVE_UPD_CFG.version) || '3.2.0')}</button>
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
              <button class="djh-nav-btn" data-tab="spar" type="button"><span>演武</span></button>
              <button class="djh-nav-btn" data-tab="sect" type="button"><span>立派</span></button>
              <button class="djh-nav-btn" data-tab="beasts" type="button"><span>驭兽</span></button>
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
      <div class="djh-fan-clasp-wrap">
        <span class="djh-fan-cord" aria-hidden="true"></span>
        <button type="button" class="djh-fan-clasp" id="djhFanFold" title="收起在场人物">
          <span class="djh-fan-clasp-d"></span>
          <span class="djh-fan-clasp-in"></span>
          <svg class="djh-fan-clasp-ico" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.4 7.6 6 4 9.6 7.6"/></svg>
          <i class="djh-fan-clasp-cnt" id="djhFanCnt"></i>
        </button>
      </div>
    </aside>
    <div class="djh-cg-back" id="djhCgBack">
      <div class="djh-cg-modal" id="djhCgModal"></div>
    </div>
    <div class="djh-ava-back" id="djhAvaBack">
      <div class="djh-ava-sheet" id="djhAvaSheet"></div>
    </div>
    <div class="djh-trait-back" id="djhTraitBack">
      <div class="djh-trait-sheet" id="djhTraitSheet"></div>
    </div>
    <div class="djh-ava-back" id="djhUpdBack" style="z-index:2147483014;">
      <div class="djh-ava-sheet" id="djhUpdSheet" style="width:min(480px,calc(100% - 12px));"></div>
    </div>
    <div class="djh-ava-back" id="djhOnboardBack" style="z-index:2147483015;">
      <div class="djh-ava-sheet djh-ob-sheet" id="djhOnboardSheet" style="width:min(460px,calc(100% - 16px));"></div>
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
    const tablet = w <= 1020;
    const narrow = w <= 640;
    root.classList.toggle('is-compact', compact);
    root.classList.toggle('is-tablet', tablet);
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

    // 3b. 自定义头像弹窗
    const ab = $id('djhAvaBack');
    lockBackdrop(ab, 0);
    const as = $id('djhAvaSheet');
    if (as) {
      if (narrow) {
        as.style.width = `${w}px`;
        as.style.maxWidth = `${w}px`;
        as.style.maxHeight = `${Math.round(h * 0.86)}px`;
      } else {
        const aw = Math.min(440, Math.max(300, w - 32));
        as.style.width = `${aw}px`;
        as.style.maxWidth = `${aw}px`;
        as.style.maxHeight = `${Math.round(h * 0.88)}px`;
      }
    }

    // 3c. 老档一次性补录先天命格弹窗
    const tb = $id('djhTraitBack');
    lockBackdrop(tb, 0);
    const ts = $id('djhTraitSheet');
    if (ts) {
      const tw = narrow ? Math.max(280, w - 16) : Math.min(820, Math.max(320, w - 36));
      ts.style.width = `${tw}px`;
      ts.style.maxWidth = `${tw}px`;
      ts.style.maxHeight = `${Math.round(h * 0.88)}px`;
    }

    // 3d. 在线热更新弹窗
    const ub = $id('djhUpdBack');
    lockBackdrop(ub, 0);
    const us = $id('djhUpdSheet');
    if (us) {
      const uw = narrow ? Math.max(280, w - 16) : Math.min(480, Math.max(320, w - 32));
      us.style.width = `${uw}px`;
      us.style.maxWidth = `${uw}px`;
      us.style.maxHeight = `${Math.round(h * 0.86)}px`;
    }

    // 3e. 首次打开入世更新须知弹窗
    const ob = $id('djhOnboardBack');
    lockBackdrop(ob, 0);
    const os = $id('djhOnboardSheet');
    if (os) {
      const ow = narrow ? Math.max(280, w - 16) : Math.min(480, Math.max(320, w - 32));
      os.style.width = `${ow}px`;
      os.style.maxWidth = `${ow}px`;
      os.style.maxHeight = `${Math.round(h * 0.86)}px`;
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
      const formPos = csForm && csForm.position;
      if (formPos === 'absolute' || formPos === 'fixed') {
        // 兼容悬浮磨砂输入框主题（如双色盒子/视觉小说模式 #form_sheld { position: absolute; bottom: 0 }），自动抬升至输入框正上方免被遮挡
        const formH = Math.max(44, Math.round(formSheldEl.getBoundingClientRect().height || 0));
        dockHostEl.style.position = 'absolute';
        dockHostEl.style.left = '0';
        dockHostEl.style.right = '0';
        dockHostEl.style.bottom = `${formH + 2}px`;
        dockHostEl.style.width = (refW > 80 && sheldW > 0 && Math.abs(sheldW - refW) > 2) ? (Math.round(refW) + 'px') : '100%';
        dockHostEl.style.marginLeft = 'auto';
        dockHostEl.style.marginRight = 'auto';
        dockHostEl.style.marginTop = '0px';
        dockHostEl.style.marginBottom = '0px';
        return;
      }
      dockHostEl.style.position = 'relative';
      dockHostEl.style.left = 'auto';
      dockHostEl.style.right = 'auto';
      dockHostEl.style.bottom = 'auto';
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
    onTarget(hostWin, 'djqln:preview-refresh', (e) => {
      const d = (e && e.detail && typeof e.detail === 'object') ? e.detail : null;
      if (d && d.tone && ['paper', 'warm', 'night'].includes(d.tone)) {
        ui.storyTone = d.tone;
        if (typeof applyStoryPrefs === 'function') applyStoryPrefs();
      }
      if (d && d.openDrawerTab) {
        if (d.openDrawerTab === 'meridian') { ui.meridianView = null; ui.meridianPick = null; }
        openDrawer(d.openDrawerTab);
        return;
      }
      render();
    });
  } catch (_) {}

  const ui = {
    tab: 'train', // 流年匣互动工坊：'train' | 'sect' | 'map' | 'play'
    drawerTab: 'self', // 底部抽屉只读档案：'self' | 'meridian' | 'npcs' | 'story' | 'bag'
    meridianView: null, // null=按境界自动切换 | 'mortal' | 'xuanmen'
    meridianPick: null, // 点击查看详笺的境界序号 1..12
    dockCollapsed: (() => { try { return localStorage.getItem('djqln_dock_collapsed') === '1'; } catch (e) { return false; } })(),
    playSub: 'market', // 'jobs' | 'market' | 'blackmarket' | 'casino'
    beastSub: 'mine', // 'mine' | 'codex'
    selBeastId: 'chiwen',
    marketMsg: '',
    beastMsg: '',
    bagMsg: '',
    txUndoStack: [], // 未跑下一轮对话前允许撤回的实扣交易栈
    calFilter: 'all',
    calMonth: null, // null = 自动聚焦当前游戏月份；0 = 全年（从当月起顺排）；1~12 = 指定月份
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
    trainReceiptSendable: false,
    trainReceiptTimer: null,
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
    bioExpanded: false,
    traitsLocked: false,
    traitPool: [],
    traitPickedIds: [],
    traitLockedIds: [],
    traitRolls: 0,
    traitWarn: '',
    betWen: 200,
    betKind: 'big',
    lastDice: [3, 4, 5],
    lastReceipt: '',
    spar: {
      mode: 'duel',
      terrain: 'open',
      posture: 'even',
      imperial: false,
      showMath: false,
      openAdv: { a: false, b: false },
      selIdx: { a: 0, b: 0 },
      pickNpc: '',
      teamA: [
        { label: '己方主将', realm: 6, stage: '稳固', coreKind: '无', coreProf: '意', artLin: '脉传', artProf: '意', paired: false, weapon: '精良', armor: '寻常', beast: 0, cond: 'none' }
      ],
      teamB: [
        { label: '敌方主将', realm: 7, stage: '初入', coreKind: '运劲', coreProf: '灵', artLin: '脉传', artProf: '意', paired: false, weapon: '精良', armor: '寻常', beast: 0, cond: 'none' }
      ]
    },
    storyFont: (() => { try { return localStorage.getItem('djqln_story_font') || 'serif'; } catch (e) { return 'serif'; } })(),
    storyFs: (() => { try { return localStorage.getItem('djqln_story_fs') || '16px'; } catch (e) { return '16px'; } })(),
    storyLh: (() => { try { return localStorage.getItem('djqln_story_lh') || '1.95'; } catch (e) { return '1.95'; } })(),
    storyTone: (() => { try { return localStorage.getItem('djqln_story_tone') || 'paper'; } catch (e) { return 'paper'; } })(),
    nightArt: (() => {
      const def = { preset: 'candle', inv: 0, bri: 46, con: 116, sat: 72, sep: 26, op: 88 };
      try {
        const raw = localStorage.getItem('djqln_night_art_cfg');
        if (!raw) return def;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return def;
        return {
          preset: typeof parsed.preset === 'string' ? parsed.preset : 'custom',
          inv: Math.max(0, Math.min(100, Number.isFinite(Number(parsed.inv)) ? Number(parsed.inv) : def.inv)),
          bri: Math.max(25, Math.min(130, Number.isFinite(Number(parsed.bri)) ? Number(parsed.bri) : def.bri)),
          con: Math.max(80, Math.min(150, Number.isFinite(Number(parsed.con)) ? Number(parsed.con) : def.con)),
          sat: Math.max(0, Math.min(130, Number.isFinite(Number(parsed.sat)) ? Number(parsed.sat) : def.sat)),
          sep: Math.max(0, Math.min(60, Number.isFinite(Number(parsed.sep)) ? Number(parsed.sep) : def.sep)),
          op: Math.max(15, Math.min(100, Number.isFinite(Number(parsed.op)) ? Number(parsed.op) : def.op))
        };
      } catch (e) { return def; }
    })(),
    nightArtExpanded: false,
    fanFolded: (() => { try { return localStorage.getItem('djqln_fan_folded') === '1'; } catch (e) { return false; } })(),
    fanEnabled: (() => { try { return localStorage.getItem('djqln_fan_enabled') !== '0'; } catch (e) { return true; } })(),
    show24hTime: (() => { try { return localStorage.getItem('djqln_show_24h') !== '0'; } catch (e) { return true; } })(),
    storyArtMode: (() => { try { const v = localStorage.getItem('djqln_story_art_mode'); if (v === 'header') return 'off'; return ['full', 'compact', 'off'].includes(v) ? v : 'full'; } catch (e) { return 'full'; } })(),
    avatarLayout: (() => { try { const v = localStorage.getItem('djqln_avatar_layout'); return ['standard', 'compact', 'large'].includes(v) ? v : 'standard'; } catch (e) { return 'standard'; } })(),
    portraitPack: (() => { try { const v = localStorage.getItem('djqln_portrait_pack'); return v === 'legacy' ? 'legacy' : 'v2'; } catch (e) { return 'v2'; } })(),
    readerTab: 'typo',
    nsfwEnabled: (() => { try { return localStorage.getItem('djqln_nsfw_enabled') !== '0'; } catch (e) { return true; } })(),
    nsfwPending: false,
    cgPure: false,
    cgOpenName: '',
    cgStatusMsg: '',
    stat: null
  };

  // ── 丹青人物立绘解析器（Cloudflare R2 + GitHub 4 镜像容灾 + 分场景槽位 + 情缘/好感私密秘卷）──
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
    variantIdx: new Map(),
    nsfwVariantIdx: new Map(),
    nsfwMode: new Set()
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

  function extractPortraitNsfwFiles(entry) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return [];
    return Array.isArray(entry.nsfwFiles) ? entry.nsfwFiles.filter(x => typeof x === 'string' && x.trim()) : [];
  }

  function countPortraitStats(cfg) {
    const chars = (cfg && cfg.characters && typeof cfg.characters === 'object') ? cfg.characters : {};
    const names = Object.keys(chars);
    let imgCount = 0;
    let nsfwCount = 0;
    names.forEach(k => {
      imgCount += extractPortraitFiles(chars[k], k).length;
      nsfwCount += extractPortraitNsfwFiles(chars[k]).length;
    });
    return { charCount: names.length, imgCount, nsfwCount };
  }

  const LEGACY_GITHUB_REF = '5983de0';
  const BUILTIN_PORTRAIT_ALIASES = {
    '阴散人': '阴重华',
    '姜大侠': '姜无断',
    '血观音': '陆离',
    '崇宁太后': '李持盈',
    '太后娘娘': '李持盈',
    '元狩天子': '戚晏',
    '移花宫主': '纪流徽',
    '素月大夫': '李雾月',
    '白发女大夫': '李雾月',
    '老太君': '唐无漪',
    '唐老太君': '唐无漪',
    '鬼新娘': '苏绛雪',
    '八袋女龙头': '辛小满',
    '温瓷': '长夜欢',
    '绯夜玥': '七时',
    '公子阙': '李空厌',
    '沈知白': '戚梦洲',
  };
  const LEGACY_EXTRA_CHARS = {
    '唐无漪': { files: ['tangwy_01.webp', 'tangwy_02.webp', 'tangwy_03.webp'], focusY: 18, caption: '巴蜀 · 蜀中唐门镇堡老祖宗' },
    '明心': { files: ['mingx_01.webp', 'mingx_02.webp', 'mingx_03.webp'], focusY: 18, caption: '汴京 · 慈云别庵当代庵主' }
  };
  const LEGACY_FILE_COUNT_OVERRIDES = { '蓝彩蝶': 4, '陆离': 5 };

  function buildLegacyCharMap(srcChars) {
    const out = {};
    Object.entries(srcChars || {}).forEach(([nm, entry]) => {
      const files = extractPortraitFiles(entry, nm);
      if (!files.length) return;
      const m = String(files[0]).match(/^([a-z0-9]+)_\d+\.webp$/i);
      if (!m) return;
      const pref = m[1];
      const cnt = LEGACY_FILE_COUNT_OVERRIDES[nm] || 3;
      const legacyFiles = [];
      for (let i = 1; i <= cnt; i++) legacyFiles.push(`${pref}_${String(i).padStart(2, '0')}.webp`);
      out[nm] = {
        files: legacyFiles,
        slots: { main: 0, closeup: 0 },
        focusY: Number.isFinite(Number(entry && entry.focusY)) ? Number(entry.focusY) : 18,
        caption: (entry && entry.caption) ? String(entry.caption) : ''
      };
    });
    Object.entries(LEGACY_EXTRA_CHARS).forEach(([nm, entry]) => {
      if (!out[nm]) out[nm] = entry;
    });
    return out;
  }

  function getPortraitRuntimeCfg(opts) {
    const base = (PORTRAIT_BASE_CFG && typeof PORTRAIT_BASE_CFG === 'object') ? PORTRAIT_BASE_CFG : {};
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(CG_CFG_KEY) || '{}') || {}; } catch (_) {}
    const isLegacy = !(opts && opts.forceV2) && ui.portraitPack === 'legacy';
    const r2BaseUrl = isLegacy ? '' : String(
      saved.r2BaseUrl ? saved.r2BaseUrl : (cgState.manifest && cgState.manifest.r2BaseUrl ? cgState.manifest.r2BaseUrl : (base.r2BaseUrl || ''))
    ).trim().replace(/\/+$/, '');
    const owner = String(saved.owner != null ? saved.owner : (base.githubOwner || 'Qiio7')).trim() || 'Qiio7';
    const repo = String(saved.repo != null ? saved.repo : (base.githubRepo || 'Blades-of-Fleeting-Time')).trim() || 'Blades-of-Fleeting-Time';
    const branch = isLegacy ? LEGACY_GITHUB_REF : (String(saved.branch != null ? saved.branch : (base.branch || 'main')).trim() || 'main');
    const basePath = isLegacy ? 'portraits' : String(saved.basePath != null ? saved.basePath : (base.basePath || 'portraits')).trim().replace(/^\/+|\/+$/g, '');
    const mirrors = Array.isArray(base.mirrors) && base.mirrors.length ? base.mirrors : DEFAULT_MIRRORS;
    const defaultFocusY = Number.isFinite(Number(base.defaultFocusY)) ? Number(base.defaultFocusY) : 20;
    const demoMap = (hostWin && hostWin.__DJQLN_DEMO_PORTRAITS__ && typeof hostWin.__DJQLN_DEMO_PORTRAITS__ === 'object')
      ? hostWin.__DJQLN_DEMO_PORTRAITS__
      : ((typeof window !== 'undefined' && window.__DJQLN_DEMO_PORTRAITS__) || null);
    const mergedRawChars = Object.assign(
      {},
      base.characters && typeof base.characters === 'object' ? base.characters : {},
      cgState.manifest && cgState.manifest.characters && typeof cgState.manifest.characters === 'object' ? cgState.manifest.characters : {},
      demoMap && typeof demoMap === 'object' ? demoMap : {}
    );
    const mergedChars = isLegacy ? buildLegacyCharMap(mergedRawChars) : mergedRawChars;
    const mergedAliases = Object.assign(
      {},
      BUILTIN_PORTRAIT_ALIASES,
      base.aliases && typeof base.aliases === 'object' ? base.aliases : {},
      cgState.manifest && cgState.manifest.aliases && typeof cgState.manifest.aliases === 'object' ? cgState.manifest.aliases : {}
    );
    return {
      isLegacy,
      r2BaseUrl, owner, repo, branch, basePath, mirrors, defaultFocusY,
      autoFetchManifest: !isLegacy && base.autoFetchManifest !== false,
      characters: mergedChars,
      aliases: mergedAliases
    };
  }

  function buildMirrorUrls(cfg, fileOrUrl) {
    const raw = String(fileOrUrl || '').trim();
    if (!raw) return [];
    if (/^(?:https?:|data:image\/|blob:)/i.test(raw)) return [raw];
    const safeFile = raw.replace(/^\/+/, '').split('/').map(seg => encodeURIComponent(seg)).join('/');
    const bp = cfg.basePath ? cfg.basePath.split('/').map(seg => encodeURIComponent(seg)).join('/') : '';
    const out = [];
    try {
      if (!cfg.isLegacy && typeof window !== 'undefined' && window.location && window.location.protocol === 'file:' && !safeFile.endsWith('.json')) {
        out.push(`../portraits/${safeFile}`);
      }
    } catch (_) {}
    if (cfg.r2BaseUrl) {
      const r2 = cfg.r2BaseUrl.replace(/\/+$/, '');
      out.push(bp && !r2.endsWith('/' + bp) ? `${r2}/${bp}/${safeFile}` : `${r2}/${safeFile}`);
    }
    if (cfg.owner && cfg.repo) {
      cfg.mirrors.forEach(tpl => out.push(tpl
        .replace(/\{owner\}/g, encodeURIComponent(cfg.owner))
        .replace(/\{repo\}/g, encodeURIComponent(cfg.repo))
        .replace(/\{branch\}/g, encodeURIComponent(cfg.branch))
        .replace(/\{basePath\}\//g, bp ? (bp + '/') : '')
        .replace(/\{basePath\}/g, bp)
        .replace(/\{file\}/g, safeFile)
      ));
    }
    return out;
  }

  function getNpcNsfwMeta(rawName, sd) {
    const name = String(rawName || '').trim();
    if (!name) return { hasNsfw: false, count: 0, unlocked: false, active: false };
    const cfg = getPortraitRuntimeCfg();
    const key = cfg.aliases[name] || name;
    const entry = cfg.characters[key] || cfg.characters[name];
    const nsfwFiles = extractPortraitNsfwFiles(entry);
    const hasNsfw = nsfwFiles.length > 0;
    const stat = sd || ui.stat || {};
    let npc = (stat && stat.人物 && (stat.人物[name] || stat.人物[key])) || null;
    if (!npc && typeof getDedupedNpcEntries === 'function') {
      const hit = getDedupedNpcEntries(stat).find(([k]) => k === name || k === key);
      if (hit) npc = hit[1];
    }
    const bond = npc && typeof npc.情谊 === 'string' ? npc.情谊.trim() : '';
    const fav = npc ? Number(npc.好感 || 0) : 0;
    // 纯情缘 / 高好感解锁：定情、结发 或 好感 ≥ 150（且全局私密画卷总开关已开启）
    const qualified = Boolean(npc && (bond === '定情' || bond === '结发' || fav >= 150));
    const unlocked = Boolean(ui.nsfwEnabled && hasNsfw && qualified);
    const active = Boolean(unlocked && cgState.nsfwMode.has(key));
    return { hasNsfw, count: nsfwFiles.length, unlocked, active, key };
  }

  function resolvePortraitSpec(rawName, opts) {
    const name = String(rawName || '').trim();
    if (!name) return null;
    const opt = (opts && typeof opts === 'object') ? opts : {};
    const slot = opt.slot || '';
    const allowNsfw = Boolean(opt.allowNsfw);
    const cfg = getPortraitRuntimeCfg({ forceV2: Boolean(opt.forceV2) });
    const key = cfg.aliases[name] || name;
    const entry = cfg.characters[key] || cfg.characters[name];
    if (!entry) return null;
    const sfwFiles = extractPortraitFiles(entry, key);
    if (!sfwFiles.length) return null;
    let focusY = cfg.defaultFocusY;
    let caption = '';
    let slots = null;
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      if (Number.isFinite(Number(entry.focusY))) focusY = Number(entry.focusY);
      if (entry.caption) caption = String(entry.caption);
      if (entry.slots && typeof entry.slots === 'object') slots = entry.slots;
    }

    // 私密秘卷仅在人物志/全屏赏画且已通过纯情缘/高好感解锁并主动切换时生效
    const nsfwMeta = allowNsfw ? getNpcNsfwMeta(name, opt.sd) : { hasNsfw: false, count: 0, unlocked: false, active: false };
    if (allowNsfw && nsfwMeta.active) {
      const nsfwFiles = extractPortraitNsfwFiles(entry);
      if (nsfwFiles.length) {
        let nIdx = cgState.nsfwVariantIdx.get(key);
        if (!Number.isInteger(nIdx) || nIdx < 0 || nIdx >= nsfwFiles.length) {
          nIdx = 0;
          cgState.nsfwVariantIdx.set(key, 0);
        }
        const urls = buildMirrorUrls(cfg, nsfwFiles[nIdx]);
        if (urls.length) {
          return {
            name, key, urls, idx: nIdx, total: nsfwFiles.length,
            sfwTotal: sfwFiles.length, nsfwTotal: nsfwFiles.length,
            isNsfw: true, nsfwUnlocked: true,
            focusY: Math.max(0, Math.min(100, focusY)), caption
          };
        }
      }
    }

    const total = sfwFiles.length;
    let idx = 0;
    if (slot === 'avatar' && entry && typeof entry === 'object' && entry.avatar) {
      const avUrls = buildMirrorUrls(cfg, entry.avatar);
      const clIdx = (slots && Number.isInteger(slots.closeup) && slots.closeup >= 0 && slots.closeup < total)
        ? slots.closeup : Math.min(3, total - 1);
      const fbUrls = buildMirrorUrls(cfg, sfwFiles[clIdx]);
      const mergedUrls = [...avUrls, ...fbUrls];
      if (mergedUrls.length) {
        return {
          name, key, urls: mergedUrls, idx: clIdx, total,
          sfwTotal: total, nsfwTotal: nsfwMeta.count || 0,
          isNsfw: false, nsfwUnlocked: Boolean(nsfwMeta.unlocked),
          nsfwHasAny: Boolean(nsfwMeta.hasNsfw),
          isAvatar: true,
          focusY: 50, caption
        };
      }
    }
    if (slot === 'closeup' || slot === 'avatar') {
      idx = (slots && Number.isInteger(slots.closeup) && slots.closeup >= 0 && slots.closeup < total)
        ? slots.closeup : Math.min(3, total - 1);
    } else if (slot === 'scene') {
      idx = (slots && Number.isInteger(slots.scene) && slots.scene >= 0 && slots.scene < total)
        ? slots.scene : (total - 1);
    } else {
      const savedIdx = cgState.variantIdx.get(key);
      if (Number.isInteger(savedIdx) && savedIdx >= 0 && savedIdx < total) {
        idx = savedIdx;
      } else {
        idx = (slots && Number.isInteger(slots.card) && slots.card >= 0 && slots.card < total) ? slots.card : 0;
        cgState.variantIdx.set(key, idx);
      }
    }
    const urls = buildMirrorUrls(cfg, sfwFiles[idx]);
    if (!urls.length) return null;
    return {
      name, key, urls, idx, total,
      sfwTotal: total, nsfwTotal: nsfwMeta.count || 0,
      isNsfw: false, nsfwUnlocked: Boolean(nsfwMeta.unlocked),
      nsfwHasAny: Boolean(nsfwMeta.hasNsfw),
      focusY: Math.max(0, Math.min(100, focusY)), caption
    };
  }

  function togglePortraitNsfwMode(rawName) {
    const meta = getNpcNsfwMeta(rawName, ui.stat || {});
    if (!meta.unlocked) return false;
    if (cgState.nsfwMode.has(meta.key)) {
      cgState.nsfwMode.delete(meta.key);
    } else {
      cgState.nsfwMode.add(meta.key);
      if (!cgState.nsfwVariantIdx.has(meta.key)) cgState.nsfwVariantIdx.set(meta.key, 0);
    }
    if (ui.cgOpenName === rawName && $id('djhCgBack') && $id('djhCgBack').classList.contains('open')) {
      renderCgModal();
    }
    if (ui.drawerTab === 'npcs' && $id('djhNpcListWrap')) {
      render();
    }
    return true;
  }

  function refreshBondMedallions(targetName) {
    try {
      const sel = targetName
        ? `.dj-bd-cg-medallion[data-dj-cg-open="${String(targetName).replace(/"/g, '\\"')}"]`
        : '.dj-bd-cg-medallion[data-dj-cg-open]';
      hostDoc.querySelectorAll(sel).forEach(btn => {
        const nm = btn.getAttribute('data-dj-cg-open');
        const spec = resolvePortraitSpec(nm, { slot: 'closeup' });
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
    const step = Number.isFinite(Number(delta)) ? Number(delta) : 1;
    const nsfwMeta = getNpcNsfwMeta(name, ui.stat || {});
    if (nsfwMeta.active) {
      const nFiles = extractPortraitNsfwFiles(entry);
      if (nFiles.length <= 1) return false;
      const cur = cgState.nsfwVariantIdx.has(key) ? cgState.nsfwVariantIdx.get(key) : 0;
      const next = ((cur + step) % nFiles.length + nFiles.length) % nFiles.length;
      cgState.nsfwVariantIdx.set(key, next);
    } else {
      const files = extractPortraitFiles(entry, key);
      if (files.length <= 1) return false;
      const cur = cgState.variantIdx.has(key) ? cgState.variantIdx.get(key) : 0;
      const next = ((cur + step) % files.length + files.length) % files.length;
      cgState.variantIdx.set(key, next);
    }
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
    if (!cfg.r2BaseUrl && (!cfg.owner || !cfg.repo)) {
      if (force) ui.cgStatusMsg = '未填写 R2 图床域名或 GitHub 仓库（已静默回退朱砂篆印）。';
      return false;
    }
    const repoKey = `${cfg.r2BaseUrl}|${cfg.owner}/${cfg.repo}@${cfg.branch}/${cfg.basePath}`;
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
      const srcLabel = cfg.r2BaseUrl ? 'Cloudflare R2 图床' : `${cfg.owner}/${cfg.repo}`;
      ui.cgStatusMsg = `已连通 ${srcLabel}，同步 ${stats.charCount} 位人物 · 常卷 ${stats.imgCount} 幅${stats.nsfwCount ? ` / 秘卷 ${stats.nsfwCount} 幅` : ''}。`;
      if (!destroyed) {
        render();
        enhanceBondScrollPortraits();
        if ($id('djhReaderBack') && $id('djhReaderBack').classList.contains('open')) renderReaderSheet();
      }
      return true;
    }
    if (force) {
      ui.cgStatusMsg = `未能拉取 ${cfg.r2BaseUrl || (cfg.owner + '/' + cfg.repo)} 的 manifest.json，请确认图床可公开访问且已上传清单。`;
      if ($id('djhReaderBack') && $id('djhReaderBack').classList.contains('open')) renderReaderSheet();
    }
    return false;
  }

  function resolveUiNpcView(rawName, sd) {
    const nm = String(rawName || '').trim();
    const empty = { hasNpc: false, key: nm, npc: {}, mv: { dispName: nm, age: null, role: '', sect: '独行', realmObj: null, thought: '', masked: false, hideArts: false, secretRe: null } };
    if (!nm) return empty;
    const state = (sd && typeof sd === 'object') ? sd : {};
    const entries = (typeof getDedupedNpcEntries === 'function') ? getDedupedNpcEntries(state) : [];
    const safeMask = (k, o) => (typeof maskNpcForHud === 'function')
      ? maskNpcForHud(k, o, state)
      : { dispName: k, age: o && o.年龄, role: (o && o.身份) || '', sect: (o && o.势力) || '独行', realmObj: o && o.境界, thought: (o && o.心声) || '', masked: false, hideArts: false, secretRe: null };
    const hiddenMap = (typeof HUD_HIDDEN_ID_MAP === 'object' && HUD_HIDDEN_ID_MAP) ? HUD_HIDDEN_ID_MAP : {};
    const doneArr = (state.江湖 && state.江湖.剧情线 && Array.isArray(state.江湖.剧情线.已完成)) ? state.江湖.剧情线.已完成 : [];

    let matchedKey = '';
    let matchedObj = null;
    for (const [k, v] of entries) {
      if (k === nm) { matchedKey = k; matchedObj = v; break; }
    }
    if (!matchedObj) {
      for (const [k, v] of entries) {
        const mvTmp = safeMask(k, v);
        if (mvTmp.dispName === nm || (v && String(v.表层姓名 || '').trim() === nm)) {
          matchedKey = k; matchedObj = v; break;
        }
      }
    }
    if (!matchedObj) {
      const target = BUILTIN_PORTRAIT_ALIASES[nm];
      if (target) {
        for (const [k, v] of entries) {
          if (k === target) { matchedKey = k; matchedObj = v; break; }
        }
      }
    }
    if (!matchedObj && typeof HUD_DUAL_PAIRS !== 'undefined' && Array.isArray(HUD_DUAL_PAIRS)) {
      for (const pair of HUD_DUAL_PAIRS) {
        if (nm === pair.surface || nm === pair.truth) {
          const alt = nm === pair.surface ? pair.truth : pair.surface;
          for (const [k, v] of entries) {
            if (k === alt) { matchedKey = k; matchedObj = v; break; }
          }
          if (matchedObj) break;
        }
      }
    }
    if (matchedObj) {
      const rawRule = hiddenMap[nm];
      const matchedRule = hiddenMap[matchedKey];
      const revealed = Boolean(
        matchedObj.身份已揭晓 === true
        || (matchedRule && Array.isArray(matchedRule.revealPlots) && matchedRule.revealPlots.some(p => doneArr.includes(p)))
        || (rawRule && Array.isArray(rawRule.revealPlots) && rawRule.revealPlots.some(p => doneArr.includes(p)))
      );
      let mv;
      if (!revealed && nm !== matchedKey && rawRule) {
        mv = safeMask(nm, Object.assign({}, matchedObj, { 表层姓名: nm }));
      } else {
        mv = safeMask(matchedKey, matchedObj);
      }
      return { hasNpc: true, key: matchedKey, npc: matchedObj, mv };
    }
    const mv = safeMask(nm, {});
    return { hasNpc: false, key: nm, npc: {}, mv };
  }

  function renderCgModal() {
    const modal = $id('djhCgModal');
    const back = $id('djhCgBack');
    if (!modal || !back) return;
    const name = ui.cgOpenName;
    const sd = ui.stat || {};
    const uiView = resolveUiNpcView(name, sd);
    const npc = uiView.npc;
    const mv = uiView.mv;
    const hasNpc = uiView.hasNpc;
    const dispName = mv.dispName || name;
    const spec = resolvePortraitSpec(dispName, { allowNsfw: !mv.maskNsfw, sd })
      || resolvePortraitSpec(uiView.key, { allowNsfw: !mv.maskNsfw, sd })
      || resolvePortraitSpec(name, { allowNsfw: !mv.maskNsfw, sd });
    if (!spec) {
      back.classList.remove('open');
      return;
    }
    modal.classList.toggle('pure', !!ui.cgPure);
    const realmText = mv.realmObj && typeof mv.realmObj === 'object' ? getRealmName(mv.realmObj) : (typeof mv.realmObj === 'string' ? mv.realmObj : '');
    const fav = Number(npc.好感 || 0);
    const pct = Math.max(2, Math.min(98, ((fav + 200) / 400) * 100));
    const thought = mv.thought || '';
    const showThought = ui.revealedThoughts.has(dispName) || ui.revealedThoughts.has(name);
    const filterSecretKeys = (raw) => {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
      if (mv.hideArts) return {};
      if (!mv.secretRe) return raw;
      const out = {};
      Object.entries(raw).forEach(([k, v]) => { if (!mv.secretRe.test(String(k))) out[k] = v; });
      return out;
    };
    const formatNpcYunjin = (raw, brief) => {
      if (!raw) return '';
      if (typeof raw === 'string') {
        const s = raw.trim();
        if (!s || s === '无') return '';
        return (mv.hideArts || (mv.secretRe && mv.secretRe.test(s))) ? '' : s;
      }
      if (Array.isArray(raw)) {
        return raw.map(x => (typeof x === 'string' ? x.trim() : (x && x.名称) || ''))
          .filter(s => s && s !== '无' && !mv.hideArts && !(mv.secretRe && mv.secretRe.test(s))).join('、');
      }
      if (typeof raw === 'object') {
        if (typeof raw.名称 === 'string' && !Object.keys(raw).some(k => !['名称', '类别', '领悟度', '特质', '$meta'].includes(k))) {
          const nm = raw.名称.trim();
          if (!nm || nm === '无' || mv.hideArts || (mv.secretRe && mv.secretRe.test(nm))) return '';
          return brief ? nm : `${nm}（${raw.类别 || '运劲'}·${raw.领悟度 || '拙'}）`;
        }
        return Object.entries(filterSecretKeys(raw))
          .filter(([k, v]) => k !== '$meta' && k !== '$__META_EXTENSIBLE__$' && k && k !== '无' && v)
          .map(([k, v]) => brief ? k : (typeof v === 'object' ? `${k}（${v.类别 || '运劲'}·${v.领悟度 || '拙'}）` : k))
          .join('、');
      }
      return '';
    };
    const formatNpcSkills = (raw, brief) => {
      if (!raw) return '';
      if (typeof raw === 'string') {
        const s = raw.trim();
        if (!s || s === '无') return '';
        return (mv.hideArts || (mv.secretRe && mv.secretRe.test(s))) ? '' : s;
      }
      if (Array.isArray(raw)) {
        return raw.map(x => (typeof x === 'string' ? x.trim() : (x && x.名称) || ''))
          .filter(s => s && s !== '无' && !mv.hideArts && !(mv.secretRe && mv.secretRe.test(s))).join('、');
      }
      if (typeof raw === 'object') {
        if (typeof raw.名称 === 'string' && !Object.keys(raw).some(k => !['名称', '流派', '类别', '传承', '阶位', '领悟度', '耗气', '路数', '配套同源', '$meta'].includes(k))) {
          const nm = raw.名称.trim();
          if (!nm || nm === '无' || mv.hideArts || (mv.secretRe && mv.secretRe.test(nm))) return '';
          return brief ? nm : `${nm}（${raw.传承 || '馆传'}·${raw.流派 || '拳脚'}·${raw.领悟度 || '拙'}）`;
        }
        return Object.entries(filterSecretKeys(raw))
          .filter(([k, v]) => k !== '$meta' && k !== '$__META_EXTENSIBLE__$' && k && k !== '无' && v)
          .map(([k, v]) => brief ? k : (typeof v === 'object' ? `${k}（${v.传承 || '馆传'}·${v.流派 || '拳脚'}·${v.领悟度 || '拙'}）` : k))
          .join('、');
      }
      return '';
    };
    const rawWpn = npc.手持兵刃 ? (typeof npc.手持兵刃 === 'string' ? npc.手持兵刃 : npc.手持兵刃.名称) : '';
    const wpn = (mv.masked && (mv.hideArts || (mv.secretRe && mv.secretRe.test(String(rawWpn || ''))))) ? '' : rawWpn;
    const zhaoshi = formatNpcSkills(npc.常用招式, true);
    const yunjinBrief = formatNpcYunjin(npc.运劲与玄经, true);
    const safeCap = mv.masked
      ? (!hasNpc && (mv.sect || mv.role) ? [mv.sect, mv.role].filter(Boolean).join(' · ') : '')
      : (spec.caption || '');
    const mainImgHtml = portraitImgTag(spec, dispName, 'object-position:50% 18%;').replace('<img ', '<img class="djh-cg-main-img" ');
    const ambImgHtml = portraitImgTag(spec, '', 'object-position:50% 25%;').replace('<img ', '<img class="djh-npc-ambient" aria-hidden="true" ');

    modal.innerHTML = `
      ${!ui.cgPure ? ambImgHtml : ''}
      <div class="djh-cg-art ${spec.total > 1 ? 'can-cycle' : ''}" id="djhCgArtArea" title="${spec.total > 1 ? '点击画卷切换下一幅立绘' : esc(dispName)}">
        ${mainImgHtml}
        <div class="djh-cg-art-top">
          <div>${spec.nsfwUnlocked ? `<button type="button" class="djh-cg-pill" id="djhCgNsfwBtn" style="${spec.isNsfw ? 'border-color:var(--f-red);color:#fff;background:var(--f-red);' : 'border-color:var(--f-red);color:var(--f-red);'}">${spec.isNsfw ? `常卷 ${spec.sfwTotal}` : `秘卷 ${spec.nsfwTotal}`}</button>` : ''}</div>
          <div>${ui.cgPure ? `<button type="button" class="djh-cg-pill" id="djhCgCloseBtn">× 合画</button>` : ''}</div>
        </div>
        <div class="djh-cg-art-dock">
          ${spec.total > 1 ? `
            <button type="button" class="djh-cg-dock-btn nav" id="djhCgPrevBtn" title="上一幅丹青">‹</button>
            <span class="djh-cg-dock-num">${spec.isNsfw ? '秘卷 ' : ''}${spec.idx + 1} / ${spec.total}</span>
            <button type="button" class="djh-cg-dock-btn nav" id="djhCgNextBtn" title="下一幅丹青">›</button>
            <i class="djh-cg-dock-sep"></i>
          ` : ''}
          <button type="button" class="djh-cg-dock-btn" id="djhCgPureBtn">${ui.cgPure ? '展开卷宗' : '纯画'}</button>
          ${ui.cgPure ? `
            <i class="djh-cg-dock-sep"></i>
            <button type="button" class="djh-cg-dock-btn ${ui.portraitPack === 'legacy' ? 'on' : ''}" id="djhCgEraBtn" title="切换新版高清 R2 立绘或旧版 GitHub 经典立绘（不改正文方像）">${ui.portraitPack === 'legacy' ? '切新版' : '切旧画'}</button>
          ` : ''}
        </div>
      </div>
      <div class="djh-cg-side">
        <div class="djh-npc-ed-head">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <h3 class="djh-npc-ed-name">${esc(dispName)}</h3>
            ${!ui.cgPure ? `<button type="button" class="djh-cg-pill subtle" id="djhCgCloseBtn">× 合画</button>` : ''}
          </div>
          <div class="djh-npc-ed-sub">
            <div class="djh-npc-ed-realm">
              <span>${esc(realmText || '深浅未明')}</span>
              ${npc.在场 ? '<span class="djh-mini-seal cel">在场</span>' : ''}
              ${npc.生死 === '已死' ? '<span class="djh-mini-seal">已逝</span>' : ''}
            </div>
            <div class="djh-npc-ed-id">${esc([mv.sect || '独行', mv.role || '', mv.age ? mv.age + '岁' : ''].filter(Boolean).join(' · '))}</div>
          </div>
        </div>
        ${safeCap ? `<div class="djh-cg-cap">${esc(safeCap)}</div>` : ''}
        ${hasNpc ? `
          <div class="djh-npc-tl">
            <div class="djh-tl-node">
              <div class="djh-tl-k">去处 · 关系</div>
              <div class="djh-tl-v">${esc(npc.位置 || '行踪未明')} ｜ ${esc(npc.客观关系 || '陌路相逢')}</div>
            </div>
            ${(wpn || zhaoshi || yunjinBrief) ? `<div class="djh-tl-node">
              <div class="djh-tl-k">武学 · 兵刃</div>
              <div class="djh-tl-v">${esc([wpn && wpn !== '无' ? wpn : '', yunjinBrief, zhaoshi && zhaoshi !== '无' ? zhaoshi : ''].filter(Boolean).join(' ｜ ') || '未显')}</div>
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
        <div class="djh-cg-foot-bar">
          <div class="djh-cg-foot">${spec.total > 1 ? '轻点画卷翻页 · 点画外合画' : '点画外暗处或「合画」返回'}${ui.nsfwEnabled && spec.nsfwHasAny && !spec.nsfwUnlocked ? ' · 秘卷未启（需定情/结发或好感 ≥ 151）' : ''}</div>
          <div class="djh-cg-foot-acts">
            ${!ui.cgPure ? `<button type="button" class="djh-cg-pill subtle" id="djhCgEraBtn" style="${ui.portraitPack === 'legacy' ? 'border-color:var(--f-gold);color:var(--f-gold);' : ''}" title="切换新版高清 R2 立绘或旧版 GitHub 经典立绘（不改正文方像）">${ui.portraitPack === 'legacy' ? '切新版' : '切旧画'}</button>` : ''}
            <button type="button" class="djh-cg-pill subtle" id="djhCgAvaBtn" title="为该角色自定义正文对白头像（本地上传或图床链接）">换头像</button>
          </div>
        </div>
      </div>
    `;
    bindPortraitImgFallback(modal);
    const artArea = $id('djhCgArtArea');
    if (artArea && spec.total > 1) {
      artArea.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('.djh-cg-art-top, .djh-cg-art-dock')) return;
        cyclePortraitVariant(name, 1);
      });
    }
    const nsfwBtn = $id('djhCgNsfwBtn');
    if (nsfwBtn) nsfwBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePortraitNsfwMode(name); });
    const prevBtn = $id('djhCgPrevBtn');
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); cyclePortraitVariant(name, -1); });
    const nBtn = $id('djhCgNextBtn');
    if (nBtn) nBtn.addEventListener('click', (e) => { e.stopPropagation(); cyclePortraitVariant(name, 1); });
    const eraBtn = $id('djhCgEraBtn');
    if (eraBtn) eraBtn.addEventListener('click', (e) => { e.stopPropagation(); switchPortraitPack(); });
    const avaBtn = $id('djhCgAvaBtn');
    if (avaBtn) avaBtn.addEventListener('click', (e) => { e.stopPropagation(); openAvatarModal({ key: dispName, label: dispName, isPlayer: false }); });
    const pBtn = $id('djhCgPureBtn');
    if (pBtn) pBtn.addEventListener('click', () => { ui.cgPure = !ui.cgPure; renderCgModal(); syncOverlaysViewport(); });
    const cBtn = $id('djhCgCloseBtn');
    if (cBtn) cBtn.addEventListener('click', () => { back.classList.remove('open'); });
    const tBtn = $id('djhCgThoughtBtn');
    if (tBtn) tBtn.addEventListener('click', () => {
      if (ui.revealedThoughts.has(dispName)) ui.revealedThoughts.delete(dispName); else ui.revealedThoughts.add(dispName);
      renderCgModal();
    });
  }

  function openCgModal(name) {
    if (destroyed) return;
    const uiView = resolveUiNpcView(name, ui.stat || {});
    const dispName = (uiView && uiView.mv && uiView.mv.dispName) || name;
    if (!resolvePortraitSpec(dispName) && !resolvePortraitSpec(uiView.key) && !resolvePortraitSpec(name)) return;
    ui.cgOpenName = dispName;
    ui.cgPure = false;
    renderCgModal();
    syncOverlaysViewport();
    const back = $id('djhCgBack');
    if (back) back.classList.add('open');
  }

  function switchPortraitPack(nextPack) {
    const target = nextPack ? (nextPack === 'legacy' ? 'legacy' : 'v2') : (ui.portraitPack === 'legacy' ? 'v2' : 'legacy');
    ui.portraitPack = target;
    try { localStorage.setItem('djqln_portrait_pack', target); } catch (_) {}
    cgState.variantIdx.clear();
    if (target === 'legacy') cgState.nsfwMode.clear();
    ui.cgStatusMsg = target === 'legacy'
      ? '已切换为旧版经典立绘（团扇/人物志/赏画窗生效，正文方像保持新版高清）'
      : '已切换为新版高清丹青（Cloudflare R2 · 119 位）';
    syncFanDock(ui.stat || {});
    refreshBondMedallions();
    if ($id('djhCgBack') && $id('djhCgBack').classList.contains('open') && ui.cgOpenName) renderCgModal();
    if ($id('djhReaderBack') && $id('djhReaderBack').classList.contains('open')) renderReaderSheet();
    render();
  }

  function syncFanDock(sd) {
    const dock = $id('djhFanDock');
    const listEl = $id('djhFanList');
    const foldBtn = $id('djhFanFold');
    const cntEl = $id('djhFanCnt');
    if (!dock || !listEl) return;
    if (!ui.fanEnabled) {
      dock.classList.remove('has-items');
      return;
    }
    const npcs = (typeof getDedupedNpcEntries === 'function')
      ? getDedupedNpcEntries(sd)
      : (sd && sd.人物 && typeof sd.人物 === 'object' ? Object.entries(sd.人物).filter(([k]) => k !== '$meta') : []);
    const present = [];
    for (const [name, n] of npcs) {
      if (!n || typeof n !== 'object' || !n.在场 || n.生死 === '已死') continue;
      const mv = (typeof maskNpcForHud === 'function') ? maskNpcForHud(name, n, sd) : { dispName: name };
      const dispName = (mv && mv.dispName) || name;
      const spec = resolvePortraitSpec(dispName, { slot: 'avatar' }) || resolvePortraitSpec(name, { slot: 'avatar' });
      if (spec) present.push({ name: dispName, spec });
      if (present.length >= 4) break;
    }
    if (!present.length) {
      dock.classList.remove('has-items');
      listEl.innerHTML = '';
      return;
    }
    dock.classList.add('has-items');
    dock.classList.toggle('folded', !!ui.fanFolded);
    if (cntEl) cntEl.textContent = String(present.length);
    if (foldBtn) foldBtn.title = ui.fanFolded ? `展开在场人物（${present.length} 位）` : '收起在场人物';
    listEl.innerHTML = present.map(({ name, spec }) => `
      <button type="button" class="djh-fan-btn" data-fan-open="${esc(name)}" title="赏鉴「${esc(name)}」丹青立绘">
        <span class="djh-fan-frame">
          <span class="djh-fan-oct-outer"><span class="djh-fan-ring">${portraitImgTag(spec, name, 'object-position:50% ' + (spec.isAvatar ? 50 : 14) + '%;')}</span></span>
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

  function resolveCharTheme(name, caption) {
    const uiView = resolveUiNpcView(name, ui.stat || {});
    const mv = uiView.mv || {};
    const disp = mv.dispName || name || '';
    const text = `${disp} ${mv.sect || ''} ${mv.role || ''} ${caption || ''}`;
    if (/玉真|白帝|凌霄|寒|雪|霜|冰/.test(text)) {
      return { day: '#265c66', night: '#7ec8ce', sigil: /雪|白帝|凌霄/.test(text) ? '雪' : '玉' };
    }
    if (/皇室|太后|公主|慈宁|御前|朝廷|武成监|司玄/.test(text)) {
      return { day: '#883046', night: '#dfb876', sigil: /司玄/.test(text) ? '玄' : '御' };
    }
    if (/移花|素月|医庐|药|百草|杏林/.test(text)) {
      return { day: '#2a685c', night: '#77ccb9', sigil: /医|药/.test(text) ? '医' : '花' };
    }
    if (/五毒|魔|蛰龙|红尘|娑罗|蛊|黑旗|恶/.test(text)) {
      return { day: '#9c2c34', night: '#e2787e', sigil: /蛊|毒/.test(text) ? '蛊' : '绛' };
    }
    if (/真武|青城|书院|衍圣|四照|禅|佛|道/.test(text)) {
      return { day: '#344f62', night: '#8cb6cf', sigil: /书院|衍圣|四照/.test(text) ? '儒' : (/禅|佛/.test(text) ? '禅' : '道') };
    }
    if (/边军|龙骧|铁马|镖|昭武|军|营|刀/.test(text)) {
      return { day: '#8a4c26', night: '#dc9c66', sigil: '锋' };
    }
    if (/世家|商|潮生|画舫|温氏|钱塘|漕|帮|船/.test(text)) {
      return { day: '#8a6326', night: '#d9b46e', sigil: '商' };
    }
    return { day: '#44575e', night: '#9db4bc', sigil: (name && name[0]) || '侠' };
  }

  function matchExplicitDialogue(rawTxt) {
    const m = String(rawTxt || '').match(/^[\{｛]\s*([^\{｝\}\n\r]{1,16})\s*[\}｝]\s*[:：]?\s*([「『“])([\s\S]*)$/);
    if (!m) return null;
    const rawName = (m[1] || '').trim();
    const openCh = m[2];
    const closeCh = openCh === '「' ? '」' : (openCh === '『' ? '』' : '”');
    const rest = m[3];
    // 栈平衡扫描找到首段完整闭合引号，绝不贪婪吞吃动作旁白里的二次引号
    let depth = 1;
    let endIdx = -1;
    for (let i = 0; i < rest.length; i++) {
      const ch = rest[i];
      if (ch === openCh) depth += 1;
      else if (ch === closeCh) {
        depth -= 1;
        if (depth === 0) { endIdx = i; break; }
      }
    }
    if (endIdx < 0) return null;
    return [rawTxt, rawName, openCh + rest.slice(0, endIdx + 1), rest.slice(endIdx + 1)];
  }
  const EXPLICIT_DLG_RE = /^[\{｛]\s*([^\{｝\}\n\r]{1,16})\s*[\}｝]\s*[:：]?\s*([「『“][\s\S]*?[」』”])([\s\S]*)$/;
  const EXPLICIT_DLG_INLINE_RE = /[\{｛]\s*[^\{｝\}\n\r]{1,16}\s*[\}｝]\s*[:：]?\s*[「『“]/;
  const CUSTOM_AVATAR_KEY = 'djqln_custom_avatars_v1';
  const PLAYER_AVATAR_KEY = '__player__';
  const AVATAR_FILE_LIMIT = 8 * 1024 * 1024;
  let customAvatarRev = 0;
  let personaAvatarCache = null;

  function readCustomAvatars() {
    try {
      const raw = JSON.parse(localStorage.getItem(CUSTOM_AVATAR_KEY) || '{}');
      return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    } catch (_) {
      return {};
    }
  }

  function normalizeCustomAvatarUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(s)) return s;
    try {
      const u = new URL(s);
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
    } catch (_) {}
    return '';
  }

  function writeCustomAvatar(key, record) {
    const k = String(key || '').trim();
    if (!k) throw new Error('请先填写角色名称');
    const cur = readCustomAvatars();
    if (record && record.src) {
      cur[k] = { src: record.src, kind: record.kind || 'url', updatedAt: Date.now() };
    } else {
      delete cur[k];
    }
    try {
      localStorage.setItem(CUSTOM_AVATAR_KEY, JSON.stringify(cur));
    } catch (_) {
      throw new Error('浏览器本地存储空间不足，请删减旧自定义头像或改用图床链接');
    }
    customAvatarRev += 1;
    return cur;
  }

  function getPersonaAvatarUrl() {
    if (personaAvatarCache !== null) return personaAvatarCache;
    personaAvatarCache = '';
    const finders = [];
    try { if (typeof getPersonaAvatarPath === 'function') finders.push(getPersonaAvatarPath); } catch (_) {}
    try { if (typeof TavernHelper !== 'undefined' && TavernHelper && typeof TavernHelper.getPersonaAvatarPath === 'function') finders.push(TavernHelper.getPersonaAvatarPath); } catch (_) {}
    try { if (hostWin && typeof hostWin.getPersonaAvatarPath === 'function') finders.push(hostWin.getPersonaAvatarPath); } catch (_) {}
    try { if (hostWin && hostWin.TavernHelper && typeof hostWin.TavernHelper.getPersonaAvatarPath === 'function') finders.push(hostWin.TavernHelper.getPersonaAvatarPath); } catch (_) {}
    const baseHref = (() => {
      try { return (hostWin && hostWin.location && hostWin.location.href) || document.baseURI || 'http://localhost/'; } catch (_) { return 'http://localhost/'; }
    })();
    for (const fn of finders) {
      try {
        const p = fn('current');
        if (typeof p === 'string' && p.trim()) {
          personaAvatarCache = new URL(p.trim(), baseHref).href;
          break;
        }
      } catch (_) {}
    }
    return personaAvatarCache;
  }

  function getCurrentPlayerName() {
    let nm = String((ui.stat && ui.stat.主角 && ui.stat.主角.姓名) || '').trim();
    if (!nm) {
      try {
        const demo = hostWin.__DJQLN_DEMO_STATE__ || window.__DJQLN_DEMO_STATE__;
        if (demo && demo.主角 && demo.主角.姓名) nm = String(demo.主角.姓名).trim();
        if (!nm && typeof getVariables === 'function') {
          const gv = getVariables({ type: 'chat' });
          if (gv && !gv.then && gv.stat_data && gv.stat_data.主角 && gv.stat_data.主角.姓名) {
            nm = String(gv.stat_data.主角.姓名).trim();
          }
        }
      } catch (_) {}
    }
    return nm;
  }

  function resolveCustomAvatar(displayName, canonName, isPlayer) {
    const map = readCustomAvatars();
    const pick = (k) => {
      const r = k && map[k];
      if (!r || typeof r !== 'object') return null;
      const src = normalizeCustomAvatarUrl(r.src);
      return src ? { src, kind: r.kind || 'url', key: k } : null;
    };
    if (isPlayer) {
      const hit = pick(displayName) || pick(PLAYER_AVATAR_KEY);
      if (hit) return { ...hit, sourceLabel: hit.kind === 'upload' ? '本地上传头像' : '自定义图床头像', isOverride: true };
      const persona = getPersonaAvatarUrl();
      if (persona) return { src: persona, kind: 'persona', key: '', sourceLabel: '酒馆人设头像', isOverride: false };
      return { src: '', kind: 'glyph', key: '', sourceLabel: '默认宋韵篆印', isOverride: false };
    }
    const hit = pick(canonName) || pick(displayName);
    if (hit) return { ...hit, sourceLabel: hit.kind === 'upload' ? '本地上传头像' : '自定义图床头像', isOverride: true };
    return { src: '', kind: 'default', key: '', sourceLabel: '', isOverride: false };
  }

  function compressAvatarFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('未选择图片文件'));
      if (file.size > AVATAR_FILE_LIMIT) return reject(new Error('图片不能超过 8MB'));
      if (file.type && !/^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.type)) {
        return reject(new Error('仅支持 PNG / JPG / WebP / GIF 格式图片'));
      }
      const FR = (hostWin && hostWin.FileReader) || FileReader;
      const ImgCtor = (hostWin && hostWin.Image) || Image;
      const reader = new FR();
      reader.onerror = () => reject(new Error('读取本地图片失败'));
      reader.onload = () => {
        const img = new ImgCtor();
        img.onerror = () => reject(new Error('无法解码该图片，请更换文件'));
        img.onload = () => {
          try {
            const EDGE = 280;
            const w = img.naturalWidth || img.width || EDGE;
            const h = img.naturalHeight || img.height || EDGE;
            const side = Math.min(w, h);
            const sx = w > h ? Math.round((w - side) / 2) : 0;
            // 竖图优先偏上裁切（20% 处起裁），避免把人物头部裁掉
            const sy = h > w ? Math.round((h - side) * 0.20) : 0;
            const canvas = hostDoc.createElement('canvas');
            canvas.width = EDGE;
            canvas.height = EDGE;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('浏览器不支持画布压缩'));
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.fillStyle = '#f5efe2';
            ctx.fillRect(0, 0, EDGE, EDGE);
            ctx.drawImage(img, sx, sy, side, side, 0, 0, EDGE, EDGE);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
            if (!dataUrl || !dataUrl.startsWith('data:image/')) {
              return reject(new Error('生成头像数据失败'));
            }
            resolve(dataUrl);
          } catch (e) {
            reject(new Error((e && e.message) || '裁切压缩失败'));
          }
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  const avaModalState = {
    key: PLAYER_AVATAR_KEY,
    label: '',
    isPlayer: true,
    allowNameEdit: false,
    msg: '',
    isErr: false
  };

  function renderAvatarModal() {
    const sheet = $id('djhAvaSheet');
    if (!sheet) return;
    const isPlayer = !!avaModalState.isPlayer;
    const curPlayerName = getCurrentPlayerName() || '主角';
    const targetKey = isPlayer ? PLAYER_AVATAR_KEY : String(avaModalState.key || '').trim();
    const displayLabel = isPlayer ? curPlayerName : (avaModalState.label || targetKey || '未指定角色');
    const resolved = resolveCustomAvatar(displayLabel, targetKey, isPlayer);
    const builtInSp = (!isPlayer && targetKey) ? resolvePortraitSpec(targetKey, { slot: 'avatar' }) : null;
    const previewSrc = resolved.src || (builtInSp && builtInSp.urls && builtInSp.urls[0]) || '';
    const sourceBadge = resolved.isOverride
      ? resolved.sourceLabel
      : (isPlayer ? resolved.sourceLabel : (builtInSp ? '默认丹青立绘' : '默认宋韵篆印'));
    const glyph = extractFallbackGlyph(displayLabel);
    const existingUrl = (resolved.isOverride && resolved.kind === 'url') ? resolved.src : '';

    sheet.innerHTML = `
      <div class="djh-ava-head">
        <h3>${isPlayer ? '自定义主角头像' : (avaModalState.allowNameEdit ? '为任意角色自定义头像' : `自定义头像 · ${esc(displayLabel)}`)}</h3>
        <button type="button" class="djh-btn" id="djhAvaCloseBtn">关闭</button>
      </div>
      ${avaModalState.allowNameEdit ? `
        <div class="djh-ava-sec">
          <label for="djhAvaNameInp">角色名（须与正文 {角色名} 一致，如 阿木、店小二、冰清颐）</label>
          <input type="text" class="djh-ava-inp" id="djhAvaNameInp" placeholder="输入角色名或称谓" value="${esc(targetKey)}">
        </div>
      ` : ''}
      <div class="djh-ava-hero">
        <div class="djh-ava-prev">
          ${previewSrc
            ? `<img src="${esc(previewSrc)}" alt="${esc(displayLabel)}">`
            : `<span class="djh-ava-prev-glyph">${esc(glyph)}</span>`}
        </div>
        <div class="djh-ava-meta">
          <strong>${esc(displayLabel)}${isPlayer ? '（主角）' : ''}</strong>
          <span class="djh-ava-badge">${esc(sourceBadge)}</span>
          <p>${isPlayer
            ? '未上传时将优先读取酒馆当前人设头像，其次以宋韵篆印兜底。'
            : (builtInSp ? '自定义后仅替换正文对白方像，丹青全卷立绘不受影响。' : '为无专属立绘的配角或自创角色设定头像，正文对白将即时生效。')}</p>
        </div>
      </div>
      <div class="djh-ava-sec">
        <label>方式一 · 本地上传（自动居中偏上裁切为 280×280 高清方像）</label>
        <input type="file" id="djhAvaFileInp" accept="image/png,image/jpeg,image/webp,image/gif" style="display:none;">
        <button type="button" class="djh-ava-upload-btn" id="djhAvaUploadBtn">
          <b>选择本地图片上传</b>
          <span>支持 PNG / JPG / WebP / GIF · 单张 ≤ 8MB · 仅存本机浏览器</span>
        </button>
      </div>
      <div class="djh-ava-sec">
        <label for="djhAvaUrlInp">方式二 · 粘贴图床链接（https://...）</label>
        <div class="djh-ava-row">
          <input type="url" class="djh-ava-inp" id="djhAvaUrlInp" placeholder="https://example.com/avatar.webp" value="${esc(existingUrl)}">
          <button type="button" class="djh-btn primary" id="djhAvaUrlApplyBtn">应用链接</button>
        </div>
      </div>
      <div class="djh-ava-foot">
        <div class="djh-ava-msg ${avaModalState.isErr ? 'err' : ''}">${esc(avaModalState.msg || '仅保存在当前浏览器本地，不占用酒馆聊天存档体积')}</div>
        ${resolved.isOverride ? `<button type="button" class="djh-btn danger" id="djhAvaResetBtn">恢复默认</button>` : ''}
      </div>
    `;

    const closeBtn = $id('djhAvaCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => { const b = $id('djhAvaBack'); if (b) b.classList.remove('open'); });

    const resolveSaveKey = () => {
      if (isPlayer) return PLAYER_AVATAR_KEY;
      const nameInp = $id('djhAvaNameInp');
      const v = nameInp ? nameInp.value.trim() : targetKey;
      if (nameInp) { avaModalState.key = v; avaModalState.label = v; }
      return v;
    };

    const afterMutation = (msg, isErr) => {
      avaModalState.msg = msg;
      avaModalState.isErr = !!isErr;
      if (!isErr) {
        enhanceStoryScrollPortraits(true);
        if ($id('djhReaderBack') && $id('djhReaderBack').classList.contains('open')) renderReaderSheet();
      }
      renderAvatarModal();
    };

    const fileInp = $id('djhAvaFileInp');
    const uploadBtn = $id('djhAvaUploadBtn');
    if (uploadBtn && fileInp) {
      uploadBtn.addEventListener('click', () => {
        if (!isPlayer && !resolveSaveKey()) {
          afterMutation('请先输入要设定头像的角色名', true);
          return;
        }
        fileInp.click();
      });
      fileInp.addEventListener('change', async () => {
        const f = fileInp.files && fileInp.files[0];
        if (!f) return;
        const saveKey = resolveSaveKey();
        if (!saveKey) { afterMutation('请先输入要设定头像的角色名', true); return; }
        try {
          avaModalState.msg = '正在裁切并压缩为高清方像…';
          avaModalState.isErr = false;
          renderAvatarModal();
          const dataUrl = await compressAvatarFile(f);
          writeCustomAvatar(saveKey, { src: dataUrl, kind: 'upload' });
          if (isPlayer && curPlayerName && curPlayerName !== '主角') {
            try { writeCustomAvatar(curPlayerName, null); } catch (_) {}
          }
          afterMutation(`已保存本地头像（${Math.round(dataUrl.length / 1024)} KB），正文已即时生效`, false);
        } catch (err) {
          afterMutation((err && err.message) || '上传失败，请换一张图片重试', true);
        }
      });
    }

    const urlApplyBtn = $id('djhAvaUrlApplyBtn');
    const urlInp = $id('djhAvaUrlInp');
    if (urlApplyBtn && urlInp) {
      urlApplyBtn.addEventListener('click', () => {
        const saveKey = resolveSaveKey();
        if (!saveKey) { afterMutation('请先输入要设定头像的角色名', true); return; }
        const normalized = normalizeCustomAvatarUrl(urlInp.value);
        if (!normalized) {
          afterMutation('链接格式无效，请输入完整的 http:// 或 https:// 图片地址', true);
          return;
        }
        try {
          writeCustomAvatar(saveKey, { src: normalized, kind: 'url' });
          if (isPlayer && curPlayerName && curPlayerName !== '主角') {
            try { writeCustomAvatar(curPlayerName, null); } catch (_) {}
          }
          afterMutation('已应用图床头像链接，正文已即时生效', false);
        } catch (err) {
          afterMutation((err && err.message) || '保存失败', true);
        }
      });
    }

    const resetBtn = $id('djhAvaResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        try {
          if (isPlayer) {
            writeCustomAvatar(PLAYER_AVATAR_KEY, null);
            if (curPlayerName && curPlayerName !== '主角') writeCustomAvatar(curPlayerName, null);
          } else if (resolved.key) {
            writeCustomAvatar(resolved.key, null);
          } else if (targetKey) {
            writeCustomAvatar(targetKey, null);
          }
          afterMutation('已恢复默认头像', false);
        } catch (err) {
          afterMutation((err && err.message) || '恢复失败', true);
        }
      });
    }
  }

  function openAvatarModal(opts) {
    if (destroyed) return;
    const o = opts || {};
    avaModalState.isPlayer = Boolean(o.isPlayer || o.key === PLAYER_AVATAR_KEY);
    avaModalState.key = avaModalState.isPlayer ? PLAYER_AVATAR_KEY : String(o.key || '').trim();
    avaModalState.label = String(o.label || avaModalState.key || '').trim();
    avaModalState.allowNameEdit = Boolean(o.allowNameEdit);
    avaModalState.msg = '';
    avaModalState.isErr = false;
    renderAvatarModal();
    syncOverlaysViewport();
    const back = $id('djhAvaBack');
    if (back) back.classList.add('open');
  }

  function extractFallbackGlyph(name) {
    const raw = String(name || '').trim();
    if (!raw) return '客';
    if (raw.length === 2 && /^[阿小老]/.test(raw) && /[\u4e00-\u9fff]/.test(raw[1])) {
      return raw[1];
    }
    const m = raw.match(/[\u4e00-\u9fffA-Za-z0-9]/);
    return m ? m[0].toUpperCase() : raw.charAt(0);
  }

  function resolveUnportraitedTheme(name) {
    const palettes = [
      { day: '#485b64', night: '#94aeb9' },
      { day: '#765339', night: '#cfa47e' },
      { day: '#3d586e', night: '#8cb2cf' },
      { day: '#456154', night: '#8bb8a3' }
    ];
    let h = 0;
    const s = String(name || '');
    for (let i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
    return palettes[h % palettes.length];
  }

  function enhanceStoryScrollPortraits(force) {
    if (destroyed) return;
    try {
      renderInlineCards();
      const cfg = getPortraitRuntimeCfg({ forceV2: true });
      const rawNames = Object.keys(cfg.characters || {});
      const aliasEntries = Object.entries(cfg.aliases || {});
      const tokenMap = new Map();
      rawNames.forEach(nm => { if (nm && nm.length >= 2) tokenMap.set(nm, nm); });
      aliasEntries.forEach(([al, target]) => {
        if (al && al.length >= 2 && cfg.characters && cfg.characters[target]) tokenMap.set(al, target);
      });
      const sortedTokens = Array.from(tokenMap.keys()).sort((a, b) => b.length - a.length);
      const mode = ui.storyArtMode || 'full';
      const playerName = getCurrentPlayerName();

      const findMentioned = (txt, limit) => {
        if (!txt || !sortedTokens.length) return [];
        const hits = [];
        const seen = new Set();
        for (const tok of sortedTokens) {
          const pos = txt.indexOf(tok);
          if (pos >= 0) {
            const canon = tokenMap.get(tok);
            if (canon && !seen.has(canon)) {
              seen.add(canon);
              hits.push({ tok, canon, pos });
            }
          }
        }
        hits.sort((a, b) => a.pos - b.pos);
        return limit ? hits.slice(0, limit) : hits;
      };

      // 严格显式模式：仅解析 {角色名}「对白内容」（彻底杜绝关键词误判串台）
      const parseExplicitDialogue = (el) => {
        if (!el || (el.tagName !== 'P' && el.tagName !== 'BLOCKQUOTE')) return null;
        const rawTxt = (el.textContent || '').trim();
        if (!rawTxt) return null;
        const m = typeof matchExplicitDialogue === 'function' ? matchExplicitDialogue(rawTxt) : rawTxt.match(EXPLICIT_DLG_RE);
        if (!m) return null;
        const rawName = (m[1] || '').trim();
        const quote = (m[2] || '').trim();
        const tail = (m[3] || '').trim();
        if (!rawName || !quote) return null;
        const isPlayer = Boolean((playerName && rawName === playerName) || rawName === '我' || rawName === '主角');
        const canonName = isPlayer ? (playerName || rawName) : (tokenMap.get(rawName) || rawName);
        const displayName = isPlayer ? (playerName || rawName) : rawName;
        return {
          rawName,
          canonName,
          displayName,
          speakerKey: (isPlayer ? 'P:' : 'N:') + canonName,
          isPlayer,
          quote,
          tail
        };
      };

      const getCleanBodyText = (bodyEl) => {
        if (!bodyEl) return '';
        const clone = bodyEl.cloneNode(true);
        clone.querySelectorAll('.dj-dlg-stage, .dj-dlg-plain, .dj-dlg-ava-btn').forEach(n => n.remove());
        return (clone.textContent || '').trim();
      };

      const frames = Array.from(hostDoc.querySelectorAll('#chat .dj-story-frame, #chat .custom-dj-story-frame, .dj-story-frame, .custom-dj-story-frame'));

      frames.forEach(frame => {
        const body = frame.querySelector('.dj-story-body, .custom-dj-story-body');
        if (!body) return;
        normalizeStoryBodyParagraphs(body);
        const bodyTxt = getCleanBodyText(body);
        if (!bodyTxt) return;

        const revealSig = (() => {
          const sd = ui.stat || {};
          const npcs = (sd && sd.人物) || {};
          const done = (sd && sd.江湖 && sd.江湖.剧情线 && Array.isArray(sd.江湖.剧情线.已完成)) ? sd.江湖.剧情线.已完成.length : 0;
          let rev = 0;
          for (const k of Object.keys(npcs)) {
            if (npcs[k] && npcs[k].身份已揭晓 === true) rev += 1;
          }
          return `${rev}:${done}`;
        })();
        let h = 2166136261;
        for (let i = 0; i < bodyTxt.length; i++) {
          h ^= bodyTxt.charCodeAt(i);
          h = (h * 16777619) >>> 0;
        }
        const sig = `v8|${mode}|${playerName}|${customAvatarRev}|${bodyTxt.length}|${h.toString(36)}|${revealSig}|${cfg.r2BaseUrl || cfg.branch || ''}`;
        if (!force && frame.getAttribute('data-dj-art-sig') === sig) {
          return;
        }
        frame.setAttribute('data-dj-art-sig', sig);

        // 无损还原原始段落后再按当前模式重绘
        frame.querySelectorAll('.dj-cast-ribbon, .dj-story-cast-bar, .dj-story-debut-banner').forEach(el => el.remove());
        body.querySelectorAll('.dj-dlg-stage, .dj-dlg-plain, .dj-dlg-ava-btn').forEach(el => el.remove());
        body.querySelectorAll('[data-dj-dlg-orig="1"]').forEach(el => el.removeAttribute('data-dj-dlg-orig'));
        body.querySelectorAll('.dj-p-has-ava, .dj-narr-p').forEach(p => {
          p.classList.remove('dj-p-has-ava');
          p.classList.remove('dj-narr-p');
        });

        const mentioned = findMentioned(bodyTxt, 6);

        // 1. 卷首极简「本回出场」无框墨签栏（三档均保留；关闭档切为更大号卷首小像方便随时赏画；始终使用新版精裁方像，且严格防剧透）
        if (mentioned.length) {
          const ribbonItems = mentioned.map(hit => {
            const sp = resolvePortraitSpec(hit.tok, { slot: 'avatar', forceV2: true }) || resolvePortraitSpec(hit.canon, { slot: 'avatar', forceV2: true });
            if (!sp) return '';
            const uiView = (typeof resolveUiNpcView === 'function') ? resolveUiNpcView(hit.tok, ui.stat || {}) : null;
            const chipName = (uiView && uiView.mv && uiView.mv.dispName) ? uiView.mv.dispName : hit.tok;
            const pal = resolveCharTheme(chipName, (uiView && uiView.mv && uiView.mv.masked) ? (uiView.mv.role || '') : sp.caption);
            return `<button type="button" class="dj-rib-chip" data-dj-cg-open="${esc(chipName)}" style="--dj-ch-day:${pal.day};--dj-ch-night:${pal.night};" title="点击赏鉴「${esc(chipName)}」丹青立绘"><span class="dj-rib-ava">${portraitImgTag(sp, chipName, 'object-position:50% ' + (sp.isAvatar ? 50 : 12) + '%;')}</span><span class="dj-rib-nm">${esc(chipName)}</span></button>`;
          }).filter(Boolean);
          if (ribbonItems.length) {
            const ribbon = hostDoc.createElement('div');
            ribbon.className = `dj-cast-ribbon${mode === 'off' ? ' is-header-only' : ''}`;
            ribbon.innerHTML = `<span class="dj-rib-lbl">本回出场</span><div class="dj-rib-list">${ribbonItems.join('<i class="dj-rib-dot" aria-hidden="true">·</i>')}</div>`;
            frame.insertBefore(ribbon, body);
            bindPortraitImgFallback(ribbon);
          }
        }

        const children = Array.from(body.children);

        // 2. 关闭档（仅留卷首小像）：剥离 {角色名} 原始花括号，以清雅古籍对白行无损呈现
        if (mode === 'off') {
          children.forEach(ch => {
            const parsed = parseExplicitDialogue(ch);
            if (!parsed) return;
            const plain = hostDoc.createElement('p');
            plain.className = `dj-dlg-plain${parsed.isPlayer ? ' is-player' : ''}`;
            plain.innerHTML = `<span class="dj-dlg-plain-nm">${esc(parsed.displayName)}</span><span class="dj-dlg-plain-sep">：</span><span class="dj-dlg-plain-q">${esc(parsed.quote)}</span>${parsed.tail ? `<span class="dj-dlg-plain-tail"> ${esc(parsed.tail)}</span>` : ''}`;
            ch.setAttribute('data-dj-dlg-orig', '1');
            body.insertBefore(plain, ch.nextSibling);
          });
          return;
        }

        // 3. 完整档（每段独立对白卡均展头像） / 简约档（同楼隔段续言切为极简对齐续言笺）
        const shownInFloor = new Set();
        const groups = [];
        let curGroup = null;
        children.forEach(ch => {
          const parsed = parseExplicitDialogue(ch);
          if (!parsed) {
            curGroup = null;
            if (ch && ch.tagName === 'P' && !ch.classList.contains('dj-dlg-block')) {
              ch.classList.add('dj-narr-p');
            }
            return;
          }
          if (curGroup && curGroup.speakerKey === parsed.speakerKey) {
            curGroup.items.push({ el: ch, quote: parsed.quote, tail: parsed.tail });
          } else {
            curGroup = {
              speakerKey: parsed.speakerKey,
              canonName: parsed.canonName,
              displayName: parsed.displayName,
              isPlayer: parsed.isPlayer,
              items: [{ el: ch, quote: parsed.quote, tail: parsed.tail }]
            };
            groups.push(curGroup);
          }
        });

        groups.forEach(grp => {
          const isPlayer = grp.isPlayer;
          const sp = isPlayer ? null : resolvePortraitSpec(grp.canonName, { slot: 'avatar', forceV2: true });
          const hasPortrait = Boolean(sp);
          const uiView = (!isPlayer && typeof resolveUiNpcView === 'function') ? resolveUiNpcView(grp.displayName, ui.stat || {}) : null;
          const isMasked = Boolean(uiView && uiView.mv && uiView.mv.masked);
          const openName = (uiView && uiView.mv && uiView.mv.dispName) ? uiView.mv.dispName : grp.displayName;
          const customAva = resolveCustomAvatar(openName, grp.canonName, isPlayer);
          const customSrc = customAva.src || '';
          const isFirstInFloor = !shownInFloor.has(grp.speakerKey);
          const showAvatar = mode === 'full' || isFirstInFloor;
          shownInFloor.add(grp.speakerKey);

          const pal = isPlayer
            ? { day: '#2a5b60', night: '#d6b676', sigil: '己' }
            : (hasPortrait ? resolveCharTheme(openName, isMasked ? (uiView.mv.role || '') : sp.caption) : resolveUnportraitedTheme(grp.displayName));
          const shortCap = isMasked
            ? ((uiView && uiView.mv && uiView.mv.role) ? String(uiView.mv.role).replace(/^[^·]+·\s*/, '') : '')
            : ((hasPortrait && sp.caption) ? sp.caption.replace(/^[^·]+·\s*/, '') : '');
          const glyph = extractFallbackGlyph(grp.displayName);

          const stage = hostDoc.createElement('article');
          const cls = [
            'dj-dlg-stage',
            showAvatar ? 'is-hero' : 'is-repeat',
            isPlayer ? 'is-player' : (hasPortrait ? 'is-portraited' : 'is-unportraited')
          ].filter(Boolean).join(' ');
          stage.className = cls;
          stage.setAttribute('style', `--dj-ch-day:${pal.day};--dj-ch-night:${pal.night};`);

          let avaHtml = '';
          if (showAvatar) {
            if (isPlayer) {
              if (customSrc) {
                avaHtml = `
                  <button type="button" class="dj-dlg-stage-ava is-player-ava" data-dj-ava-edit="${PLAYER_AVATAR_KEY}" data-dj-ava-label="${esc(grp.displayName)}" title="点击更换主角头像（支持本地上传或图床链接）">
                    <span class="dj-dlg-ava-frame">
                      <img src="${esc(customSrc)}" alt="${esc(grp.displayName)}" loading="lazy" style="object-position:50% 25%;">
                    </span>
                  </button>
                `;
              } else {
                avaHtml = `
                  <button type="button" class="dj-dlg-stage-ava is-monogram is-player-seal" data-dj-ava-edit="${PLAYER_AVATAR_KEY}" data-dj-ava-label="${esc(grp.displayName)}" title="点击自定义主角头像（支持本地上传或图床链接）">
                    <span class="dj-dlg-ava-mono-in"><span class="dj-dlg-ava-glyph">${esc(glyph)}</span></span>
                  </button>
                `;
              }
            } else if (hasPortrait) {
              avaHtml = `
                <button type="button" class="dj-dlg-stage-ava" data-dj-cg-open="${esc(openName)}" title="赏鉴「${esc(openName)}」完整丹青（画窗内可自定义头像）">
                  <span class="dj-dlg-ava-frame">
                    ${customSrc
                      ? `<img src="${esc(customSrc)}" alt="${esc(openName)}" loading="lazy" style="object-position:50% 25%;">`
                      : portraitImgTag(sp, openName, 'object-position:50% ' + (sp.isAvatar ? 50 : 12) + '%;')}
                  </span>
                </button>
              `;
            } else if (customSrc) {
              avaHtml = `
                <button type="button" class="dj-dlg-stage-ava" data-dj-ava-edit="${esc(grp.displayName)}" data-dj-ava-label="${esc(grp.displayName)}" title="点击更换「${esc(grp.displayName)}」自定义头像">
                  <span class="dj-dlg-ava-frame">
                    <img src="${esc(customSrc)}" alt="${esc(grp.displayName)}" loading="lazy" style="object-position:50% 25%;">
                  </span>
                </button>
              `;
            } else {
              avaHtml = `
                <button type="button" class="dj-dlg-stage-ava is-monogram" data-dj-ava-edit="${esc(grp.displayName)}" data-dj-ava-label="${esc(grp.displayName)}" title="点击为「${esc(grp.displayName)}」自定义头像（支持本地上传或图床链接）">
                  <span class="dj-dlg-ava-mono-in"><span class="dj-dlg-ava-glyph">${esc(glyph)}</span></span>
                </button>
              `;
            }
          } else {
            avaHtml = `<div class="dj-dlg-repeat-rail" aria-hidden="true"><i class="dj-dlg-repeat-mark"></i></div>`;
          }

          const nameHtml = isPlayer
            ? `<button type="button" class="dj-dlg-stage-name" data-dj-ava-edit="${PLAYER_AVATAR_KEY}" data-dj-ava-label="${esc(grp.displayName)}" title="点击自定义主角头像">${esc(grp.displayName)}</button>`
            : (hasPortrait
              ? `<button type="button" class="dj-dlg-stage-name" data-dj-cg-open="${esc(openName)}" title="赏鉴「${esc(openName)}」丹青立绘">${esc(grp.displayName)}</button>`
              : `<button type="button" class="dj-dlg-stage-name" data-dj-ava-edit="${esc(grp.displayName)}" data-dj-ava-label="${esc(grp.displayName)}" title="点击为「${esc(grp.displayName)}」自定义头像">${esc(grp.displayName)}</button>`);

          const linesHtml = grp.items.map(it =>
            `<div class="dj-dlg-stage-txt">${esc(it.quote)}</div>${it.tail ? `<div class="dj-dlg-stage-inline-tail">${esc(it.tail)}</div>` : ''}`
          ).join('');

          const mainHtml = `
            <div class="dj-dlg-stage-main">
              <div class="dj-dlg-stage-head">
                ${nameHtml}
                ${(showAvatar && shortCap) ? `<span class="dj-dlg-stage-cap">${esc(shortCap)}</span>` : ''}
              </div>
              <div class="dj-dlg-stage-bubble">
                <div class="dj-dlg-stage-lines">${linesHtml}</div>
              </div>
            </div>
          `;

          stage.innerHTML = isPlayer ? `${mainHtml}${avaHtml}` : `${avaHtml}${mainHtml}`;

          grp.items.forEach(it => it.el.setAttribute('data-dj-dlg-orig', '1'));
          const anchor = grp.items[grp.items.length - 1].el;
          body.insertBefore(stage, anchor.nextSibling);
          if (hasPortrait) bindPortraitImgFallback(stage);
        });
      });

      // 演武笺：不插头像，但将「人名｜境界｜兵刃招式」智能分层为主将名号 + 战阶签 + 出招细述
      hostDoc.querySelectorAll('.dj-cb-cg-strip').forEach(el => el.remove());
      hostDoc.querySelectorAll('.dj-cb-has-cg').forEach(el => el.classList.remove('dj-cb-has-cg'));
      hostDoc.querySelectorAll('.dj-cb-val, .custom-dj-cb-val').forEach(valEl => {
        if (valEl.getAttribute('data-dj-cb-fmt') === '1') return;
        const raw = (valEl.textContent || '').trim();
        if (!raw || !/[｜|]/.test(raw)) return;
        const parts = raw.split(/\s*[｜|]\s*/).filter(Boolean);
        if (parts.length < 2) return;
        const namePart = parts[0];
        const realmPart = parts[1];
        const restPart = parts.slice(2).join(' · ');
        const isFoe = Boolean(valEl.closest('.foe, .custom-foe'));
        const headHtml = isFoe
          ? `<div class="dj-cb-who"><span class="dj-cb-realm">${esc(realmPart)}</span><strong class="dj-cb-name">${esc(namePart)}</strong></div>`
          : `<div class="dj-cb-who"><strong class="dj-cb-name">${esc(namePart)}</strong><span class="dj-cb-realm">${esc(realmPart)}</span></div>`;
        valEl.innerHTML = headHtml + (restPart ? `<div class="dj-cb-arts">${esc(restPart)}</div>` : '');
        valEl.setAttribute('data-dj-cb-fmt', '1');
      });
    } catch (_) {}
  }

  function enhanceBondScrollPortraits() {
    if (destroyed) return;
    try {
      renderInlineCards();
      const cfg = getPortraitRuntimeCfg({ forceV2: true });
      const tokenMap = new Map();
      Object.keys(cfg.characters || {}).forEach(nm => { if (nm && nm.length >= 2) tokenMap.set(nm, nm); });
      Object.entries(cfg.aliases || {}).forEach(([al, target]) => {
        if (al && al.length >= 2 && cfg.characters && cfg.characters[target]) tokenMap.set(al, target);
      });
      const sortedToks = Array.from(tokenMap.keys()).sort((a, b) => b.length - a.length);
      if (!sortedToks.length) return;
      const cards = hostDoc.querySelectorAll('#chat .dj-bd-card, #chat .custom-dj-bd-card, .dj-bd-card, .custom-dj-bd-card');
      cards.forEach(card => {
        if (card.querySelector('.dj-bd-cg-medallion')) return;
        const titleEl = card.querySelector('.dj-bd-names, .custom-dj-bd-names, .dj-bd-title, .custom-dj-bd-title');
        const searchTxt = (titleEl ? titleEl.textContent : '') + ' ' + (card.textContent || '').slice(0, 120);
        let matched = '';
        for (const tok of sortedToks) {
          if (tok && searchTxt.includes(tok)) { matched = tokenMap.get(tok) || tok; break; }
        }
        if (!matched) return;
        const uiView = resolveUiNpcView(matched, ui.stat || {});
        const disp = (uiView.mv && uiView.mv.dispName) || matched;
        const spec = resolvePortraitSpec(disp, { slot: 'closeup', allowNsfw: !(uiView.mv && uiView.mv.masked), sd: ui.stat || {} })
          || resolvePortraitSpec(matched, { slot: 'closeup', allowNsfw: !(uiView.mv && uiView.mv.masked), sd: ui.stat || {} });
        if (!spec) return;
        const btn = hostDoc.createElement('button');
        btn.type = 'button';
        btn.className = 'dj-bd-cg-medallion';
        btn.setAttribute('data-dj-cg-open', disp);
        btn.title = `点击赏鉴「${disp}」丹青立绘`;
        btn.innerHTML = portraitImgTag(spec, disp, 'object-position:50% ' + spec.focusY + '%;');
        card.classList.add('dj-bd-has-cg');
        card.appendChild(btn);
        bindPortraitImgFallback(btn);
      });
    } catch (_) {}
    enhanceStoryScrollPortraits(false);
  }

  // 加载龙族同源中文网页字体（霞鹜文楷 / 思源宋体 / 思源黑体 / 站酷小薇；国内镜像异步非阻塞加载，离线自动回退本机字体）
  (function injectWebFonts() {
    const FONT_LINKS = [
      ['djqln-wf-lxgw', 'https://testingcf.jsdelivr.net/npm/lxgw-wenkai-screen-webfont@1.7.0/style.min.css'],
      ['djqln-wf-gfonts', 'https://fonts.loli.net/css2?family=Noto+Serif+SC:wght@400;600;700&family=Noto+Sans+SC:wght@400;600&family=ZCOOL+XiaoWei&family=Liu+Jian+Mao+Cao&family=Long+Cang&family=Zhi+Mang+Xing&family=Ma+Shan+Zheng&display=swap']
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
            font-weight: 400 !important;
            line-height: var(--dj-story-lh, 1.95) !important;
            letter-spacing: .03em !important;
            text-shadow: none !important;
            -webkit-text-stroke: 0 transparent !important;
            box-sizing: border-box !important;
          }
          #chat .mes .mes_text .custom-dj-story-frame *,
          #chat .mes .mes_text .dj-story-frame *,
          .custom-dj-story-frame *,
          .dj-story-frame * {
            text-shadow: none !important;
            -webkit-text-stroke: 0 transparent !important;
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
            font-weight: 400 !important;
            line-height: var(--dj-story-lh, 1.95) !important;
            color: var(--dj-story-ink, #1f282e) !important;
            text-shadow: none !important;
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
            background: transparent !important;
            border: none !important;
            border-radius: 0 !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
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
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-sa-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.custom-dj-mg-wrap,.custom-dj-ac-wrap,.custom-dj-vu-done,.custom-dj-vu-root,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-sa-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap,.dj-vu-done,.dj-vu-root) {
            font-family: var(--dj-story-font, "Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif) !important;
            text-shadow: none !important;
            -webkit-text-stroke: 0 transparent !important;
            box-sizing: border-box !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-sa-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.custom-dj-mg-wrap,.custom-dj-ac-wrap,.custom-dj-vu-done,.custom-dj-vu-root,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-sa-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap,.dj-vu-done,.dj-vu-root) * {
            text-shadow: none !important;
            -webkit-text-stroke: 0 transparent !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-sa-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.custom-dj-mg-wrap,.custom-dj-ac-wrap,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-sa-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap) q {
            background: transparent !important;
            border: none !important;
            padding: 0 !important;
            color: inherit !important;
            font-family: inherit !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-sa-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.custom-dj-mg-wrap,.custom-dj-ac-wrap,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-sa-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap) p {
            text-indent: 0 !important;
            font-family: inherit !important;
          }
          #chat .mes .mes_text :is(.custom-dj-sc-wrap,.custom-dj-sl-wrap,.custom-dj-fs-wrap,.custom-dj-nb-wrap,.custom-dj-sa-wrap,.custom-dj-lv-wrap,.custom-dj-bd-wrap,.custom-dj-bt-card,.custom-dj-pf-card,.custom-dj-cb-card,.custom-dj-gz-wrap,.custom-dj-rm-wrap,.custom-dj-wuji-wrap,.custom-dj-mg-wrap,.custom-dj-ac-wrap,.dj-sc-wrap,.dj-sl-wrap,.dj-fs-wrap,.dj-nb-wrap,.dj-sa-wrap,.dj-lv-wrap,.dj-bd-wrap,.dj-bt-card,.dj-pf-card,.dj-cb-card,.dj-gz-wrap,.dj-rm-wrap,.dj-wuji-wrap,.dj-mg-wrap,.dj-ac-wrap) img {
            max-width: none !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
          }
          #chat .mes .mes_text :is(.dj-sc-24h, .custom-dj-sc-24h),
          .dj-sc-24h, .custom-dj-sc-24h {
            font-weight: 400 !important;
            font-size: 11px !important;
            color: var(--dj-card-soft, #4a565d) !important;
            opacity: .84 !important;
            margin-left: 4px !important;
            letter-spacing: .04em !important;
            font-variant-numeric: tabular-nums !important;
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
          /* ── 宋韵剧场 · 丹青入卷（极简无框眉批 + 108×108 半胸正方形玉框剧场对白卡 + 方案 A 续言对齐 + 八大宋画国色）── */
          #chat .mes .mes_text .custom-dj-story-body > [data-dj-dlg-orig="1"],
          #chat .mes .mes_text .dj-story-body > [data-dj-dlg-orig="1"],
          .custom-dj-story-body > [data-dj-dlg-orig="1"],
          .dj-story-body > [data-dj-dlg-orig="1"],
          [data-dj-dlg-orig="1"] {
            display: none !important;
          }
          #chat .mes .mes_text .dj-cast-ribbon,
          .dj-cast-ribbon {
            display: flex !important;
            align-items: center !important;
            gap: 10px !important;
            flex-wrap: wrap !important;
            margin: -6px 0 18px !important;
            padding: 0 0 10px !important;
            border-bottom: 1px solid var(--dj-card-line, rgba(173,138,75,.20)) !important;
          }
          .dj-rib-lbl {
            font-size: 10px !important;
            letter-spacing: .24em !important;
            color: var(--dj-card-mute, #7c878d) !important;
            flex-shrink: 0 !important;
          }
          .dj-rib-list {
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            flex-wrap: wrap !important;
          }
          .dj-rib-dot {
            font-style: normal !important;
            color: var(--dj-card-line, rgba(173,138,75,.55)) !important;
            font-size: 12px !important;
            user-select: none !important;
          }
          #chat .mes .mes_text .dj-rib-chip,
          .dj-rib-chip {
            --dj-ch-acc: var(--dj-ch-day, #2a5b60);
            appearance: none !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            padding: 2px 4px !important;
            border: none !important;
            background: transparent !important;
            color: var(--dj-card-soft, #3d4a52) !important;
            font-family: var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: 12px !important;
            letter-spacing: .1em !important;
            transition: color .16s ease, transform .16s ease !important;
          }
          html[data-dj-tone="night"] .dj-rib-chip { --dj-ch-acc: var(--dj-ch-night, #7ec8ce); }
          .dj-rib-chip:hover {
            color: var(--dj-ch-acc) !important;
            transform: translateY(-1px) !important;
          }
          .dj-rib-ava {
            width: 24px !important;
            height: 24px !important;
            border-radius: 50% !important;
            overflow: hidden !important;
            border: 1px solid color-mix(in srgb, var(--dj-ch-acc) 55%, var(--dj-card-gold, #ad8a4b)) !important;
            flex-shrink: 0 !important;
            display: block !important;
          }
          .dj-cast-ribbon.is-header-only .dj-rib-ava {
            width: 34px !important;
            height: 34px !important;
          }
          .dj-cast-ribbon.is-header-only .dj-rib-chip {
            font-size: 13px !important;
            font-weight: 600 !important;
            gap: 8px !important;
          }
          .dj-rib-ava img {
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
            object-position: 50% 12% !important;
            display: block !important;
          }
          #chat .mes .mes_text .custom-dj-story-body > p.dj-narr-p,
          #chat .mes .mes_text .dj-story-body > p.dj-narr-p,
          .custom-dj-story-body > p.dj-narr-p,
          .dj-story-body > p.dj-narr-p {
            position: relative !important;
            margin: 0 0 1.25em !important;
          }
          @media (min-width: 720px) {
            .custom-dj-story-body > p.dj-narr-p::before,
            .dj-story-body > p.dj-narr-p::before {
              content: "" !important;
              position: absolute !important;
              left: -14px !important;
              top: .78em !important;
              width: 5px !important;
              height: 5px !important;
              border: 1px solid var(--dj-card-gold, rgba(173,138,75,.55)) !important;
              transform: rotate(45deg) !important;
              opacity: .62 !important;
              pointer-events: none !important;
            }
          }
          #chat .mes .mes_text .dj-dlg-stage,
          .dj-dlg-stage {
            --dj-ch-acc: var(--dj-ch-day, #2a5b60);
            position: relative !important;
            display: grid !important;
            grid-template-columns: 108px minmax(0, 1fr) !important;
            gap: 18px !important;
            align-items: start !important;
            margin: 22px 0 !important;
            text-indent: 0 !important;
            white-space: normal !important;
            letter-spacing: normal !important;
          }
          html[data-dj-tone="night"] .dj-dlg-stage {
            --dj-ch-acc: var(--dj-ch-night, #7ec8ce);
          }
          #chat .mes .mes_text .dj-dlg-stage.is-repeat,
          .dj-dlg-stage.is-repeat {
            display: grid !important;
            grid-template-columns: 108px minmax(0, 1fr) !important;
            gap: 18px !important;
            align-items: stretch !important;
            margin: 14px 0 18px !important;
          }
          .dj-dlg-repeat-rail {
            position: relative !important;
            width: 108px !important;
            min-height: 24px !important;
            display: flex !important;
            justify-content: center !important;
            pointer-events: none !important;
          }
          .dj-dlg-repeat-rail::before {
            content: "" !important;
            position: absolute !important;
            top: 2px !important;
            bottom: 4px !important;
            left: 50% !important;
            width: 1px !important;
            background: linear-gradient(180deg, color-mix(in srgb, var(--dj-ch-acc) 40%, transparent) 0%, color-mix(in srgb, var(--dj-ch-acc) 14%, transparent) 100%) !important;
          }
          .dj-dlg-repeat-mark {
            position: relative !important;
            top: 8px !important;
            width: 7px !important;
            height: 7px !important;
            background: var(--dj-story-bg, #f7f3e8) !important;
            border: 1.5px solid color-mix(in srgb, var(--dj-ch-acc) 68%, var(--dj-card-gold, #ad8a4b)) !important;
            transform: rotate(45deg) !important;
            display: block !important;
          }
          #chat .mes .mes_text .dj-dlg-stage-ava,
          .dj-dlg-stage-ava {
            appearance: none !important;
            cursor: pointer !important;
            position: relative !important;
            display: block !important;
            box-sizing: border-box !important;
            width: 108px !important;
            height: 108px !important;
            padding: 3px !important;
            margin: 2px 0 0 !important;
            border-radius: 8px !important;
            border: 1px solid color-mix(in srgb, var(--dj-ch-acc) 48%, var(--dj-card-gold, #c6a463)) !important;
            background: var(--dj-card-surface, #faf6ed) !important;
            box-shadow: 0 6px 18px color-mix(in srgb, var(--dj-ch-acc) 14%, rgba(15,24,30,.14)) !important;
            transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease !important;
          }
          .dj-dlg-stage-ava:hover {
            transform: translateY(-2px) !important;
            border-color: var(--dj-ch-acc) !important;
            box-shadow: 0 10px 24px color-mix(in srgb, var(--dj-ch-acc) 24%, rgba(15,24,30,.20)) !important;
          }
          .dj-dlg-ava-frame {
            display: block !important;
            width: 100% !important;
            height: 100% !important;
            border-radius: 5px !important;
            overflow: hidden !important;
            background: var(--dj-card-bg, #f3ede0) !important;
          }
          .dj-dlg-ava-frame img {
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
            display: block !important;
            transition: transform .36s ease !important;
          }
          .dj-dlg-stage-ava:hover .dj-dlg-ava-frame img {
            transform: scale(1.035) !important;
          }
          .dj-dlg-debut-chop {
            position: absolute !important;
            top: 6px !important;
            left: 6px !important;
            z-index: 4 !important;
            padding: 1px 5px !important;
            border-radius: 2px !important;
            background: rgba(165,46,42,.90) !important;
            color: #fbf5e8 !important;
            border: 1px solid rgba(242,216,162,.62) !important;
            font-family: var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: 9.5px !important;
            font-weight: 600 !important;
            letter-spacing: .14em !important;
            line-height: 1.35 !important;
            box-shadow: 0 2px 6px rgba(0,0,0,.28) !important;
          }
          .dj-dlg-sigil {
            position: absolute !important;
            right: 4px !important;
            bottom: 4px !important;
            z-index: 4 !important;
            width: 22px !important;
            height: 22px !important;
            display: grid !important;
            place-items: center !important;
            background: var(--dj-card-surface, rgba(250,247,239,.94)) !important;
            border: 1px solid color-mix(in srgb, var(--dj-ch-acc) 62%, var(--dj-card-gold, #ad8a4b)) !important;
            color: var(--dj-ch-acc) !important;
            font-family: "ZCOOL XiaoWei", "Noto Serif SC", serif !important;
            font-size: 11px !important;
            font-weight: 700 !important;
            line-height: 1 !important;
            box-shadow: 0 2px 6px rgba(0,0,0,.18) !important;
          }
          .dj-dlg-stage-main {
            min-width: 0 !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 6px !important;
          }
          .dj-dlg-stage-head {
            display: flex !important;
            align-items: baseline !important;
            gap: 10px !important;
            flex-wrap: wrap !important;
          }
          #chat .mes .mes_text .dj-dlg-stage-name,
          .dj-dlg-stage-name {
            appearance: none !important;
            cursor: pointer !important;
            padding: 0 !important;
            margin: 0 !important;
            border: none !important;
            background: transparent !important;
            font-family: "ZCOOL XiaoWei", var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: 19px !important;
            font-weight: 700 !important;
            letter-spacing: .16em !important;
            line-height: 1.25 !important;
            color: var(--dj-ch-acc) !important;
            transition: opacity .15s ease !important;
          }
          .dj-dlg-stage.is-repeat .dj-dlg-stage-name {
            font-size: 14.5px !important;
            letter-spacing: .14em !important;
          }
          .dj-dlg-stage-name:hover { opacity: .78 !important; }
          .dj-dlg-stage-cap {
            font-size: 11px !important;
            letter-spacing: .12em !important;
            color: var(--dj-card-mute, #7b868c) !important;
          }
          .dj-dlg-stage-lead {
            font-family: var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: calc(var(--dj-story-fs, 16px) - 1.5px) !important;
            line-height: 1.72 !important;
            color: var(--dj-card-soft, #4b5860) !important;
            margin: -1px 0 2px !important;
          }
          .dj-dlg-stage-bubble {
            position: relative !important;
            overflow: hidden !important;
            padding: 12px 18px 13px 16px !important;
            border: 1px solid color-mix(in srgb, var(--dj-ch-acc) 26%, var(--dj-card-line, rgba(173,138,75,.32))) !important;
            border-left: 3px solid var(--dj-ch-acc) !important;
            border-radius: 2px 10px 10px 10px !important;
            background: linear-gradient(108deg, color-mix(in srgb, var(--dj-ch-acc) 6.5%, transparent) 0%, transparent 48%), var(--dj-card-surface, rgba(255,254,250,.88)) !important;
            box-shadow: 0 8px 22px rgba(20,32,38,.075) !important;
          }
          html[data-dj-tone="warm"] .dj-dlg-stage-bubble {
            border-radius: 1px 10px 1px 10px !important;
            outline: 1px solid color-mix(in srgb, var(--dj-ch-acc) 14%, transparent) !important;
            outline-offset: -5px !important;
            background: linear-gradient(108deg, color-mix(in srgb, var(--dj-ch-acc) 7%, transparent) 0%, transparent 48%), #fbf3e1 !important;
            box-shadow: 0 6px 18px rgba(64,42,16,.11) !important;
          }
          html[data-dj-tone="night"] .dj-dlg-stage-bubble {
            border-radius: 0 !important;
            clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px)) !important;
            background: linear-gradient(112deg, color-mix(in srgb, var(--dj-ch-acc) 10%, transparent) 0%, transparent 46%), #12181f !important;
            box-shadow: inset 0 0 24px color-mix(in srgb, var(--dj-ch-acc) 5%, transparent), 0 12px 28px rgba(0,0,0,.46) !important;
          }
          .dj-dlg-stage-bubble::after {
            content: "”" !important;
            position: absolute !important;
            right: 10px !important;
            bottom: -18px !important;
            font-family: Georgia, serif !important;
            font-size: 54px !important;
            line-height: 1 !important;
            color: var(--dj-ch-acc) !important;
            opacity: .11 !important;
            pointer-events: none !important;
          }
          #chat .mes .mes_text .dj-dlg-stage-txt,
          .dj-dlg-stage-txt {
            position: relative !important;
            z-index: 1 !important;
            margin: 0 !important;
            padding: 0 !important;
            text-indent: 0 !important;
            font-family: "LXGW WenKai Screen", "LXGW WenKai", "Kaiti SC", "STKaiti", serif !important;
            font-size: var(--dj-story-fs, 16px) !important;
            font-weight: 400 !important;
            line-height: 1.88 !important;
            letter-spacing: .03em !important;
            color: var(--dj-story-ink, #1b2429) !important;
            background: transparent !important;
            border: none !important;
          }
          .dj-dlg-stage-lines {
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
          }
          .dj-dlg-stage-inline-tail {
            font-family: var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: calc(var(--dj-story-fs, 16px) - 1.5px) !important;
            line-height: 1.72 !important;
            color: var(--dj-card-soft, #4b5860) !important;
          }
          .dj-dlg-stage-ava.is-monogram {
            cursor: pointer !important;
            display: block !important;
            pointer-events: auto !important;
          }
          .dj-dlg-ava-mono-in {
            width: 100% !important;
            height: 100% !important;
            border-radius: 5px !important;
            display: grid !important;
            place-items: center !important;
            background: radial-gradient(circle at 30% 24%, color-mix(in srgb, var(--dj-ch-acc) 16%, transparent) 0%, transparent 72%), var(--dj-card-bg, #f3ede0) !important;
            border: 1px dashed color-mix(in srgb, var(--dj-ch-acc) 36%, var(--dj-card-gold, #c6a463)) !important;
            box-sizing: border-box !important;
          }
          html[data-dj-tone="night"] .dj-dlg-ava-mono-in {
            background: radial-gradient(circle at 30% 24%, color-mix(in srgb, var(--dj-ch-acc) 20%, transparent) 0%, transparent 72%), #161d25 !important;
          }
          .dj-dlg-ava-glyph {
            font-family: "ZCOOL XiaoWei", "Noto Serif SC", "STKaiti", serif !important;
            font-size: 40px !important;
            font-weight: 700 !important;
            line-height: 1 !important;
            color: var(--dj-ch-acc) !important;
            user-select: none !important;
          }
          .dj-dlg-stage-name.is-static {
            cursor: default !important;
          }
          .dj-dlg-stage-name.is-static:hover {
            opacity: 1 !important;
          }
          /* 主角右对齐剧场对白卡（与左栏 108×108 严格等宽对称，绝不溢出正文框） */
          #chat .mes .mes_text .dj-dlg-stage.is-player,
          .dj-dlg-stage.is-player,
          #chat .mes .mes_text .dj-dlg-stage.is-player.is-repeat,
          .dj-dlg-stage.is-player.is-repeat {
            grid-template-columns: minmax(0, 1fr) 108px !important;
            gap: 18px !important;
            box-sizing: border-box !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          #chat .mes .mes_text .dj-dlg-stage.is-player .dj-dlg-stage-ava,
          .dj-dlg-stage.is-player .dj-dlg-stage-ava {
            width: 108px !important;
            height: 108px !important;
          }
          .dj-dlg-stage.is-player .dj-dlg-repeat-rail {
            width: 108px !important;
          }
          .dj-dlg-stage.is-player .dj-dlg-stage-head {
            justify-content: flex-end !important;
          }
          .dj-dlg-stage.is-player .dj-dlg-stage-bubble {
            border-left: 1px solid color-mix(in srgb, var(--dj-ch-acc) 26%, var(--dj-card-line, rgba(173,138,75,.32))) !important;
            border-right: 3px solid var(--dj-ch-acc) !important;
            border-radius: 10px 2px 10px 10px !important;
            background: linear-gradient(252deg, color-mix(in srgb, var(--dj-ch-acc) 8%, transparent) 0%, transparent 52%), var(--dj-card-surface, rgba(255,254,250,.90)) !important;
          }
          html[data-dj-tone="warm"] .dj-dlg-stage.is-player .dj-dlg-stage-bubble {
            border-radius: 10px 1px 10px 1px !important;
            background: linear-gradient(252deg, color-mix(in srgb, var(--dj-ch-acc) 8.5%, transparent) 0%, transparent 52%), #fbf3e1 !important;
          }
          html[data-dj-tone="night"] .dj-dlg-stage.is-player .dj-dlg-stage-bubble {
            border-radius: 0 !important;
            background: linear-gradient(248deg, color-mix(in srgb, var(--dj-ch-acc) 12%, transparent) 0%, transparent 50%), #131a22 !important;
          }
          .dj-dlg-stage.is-player .dj-dlg-stage-bubble::after {
            right: auto !important;
            left: 10px !important;
            content: "“" !important;
          }
          /* 仅卷首 / 纯文字模式：去花括号清雅古籍对白行 */
          #chat .mes .mes_text .custom-dj-story-body > p.dj-dlg-plain,
          #chat .mes .mes_text .dj-story-body > p.dj-dlg-plain,
          .custom-dj-story-body > p.dj-dlg-plain,
          .dj-story-body > p.dj-dlg-plain {
            text-indent: 2em !important;
            margin: 0 0 1.08em !important;
            padding: 0 !important;
            background: transparent !important;
            border: none !important;
          }
          .dj-dlg-plain-nm {
            font-weight: 600 !important;
            color: var(--dj-card-cel, #2a5b60) !important;
            letter-spacing: .06em !important;
          }
          html[data-dj-tone="night"] .dj-dlg-plain-nm {
            color: #d6b676 !important;
          }
          .dj-dlg-plain-sep {
            color: var(--dj-card-mute, #7c878d) !important;
          }
          .dj-dlg-plain-q {
            font-family: "LXGW WenKai Screen", "LXGW WenKai", "Kaiti SC", "STKaiti", serif !important;
            color: var(--dj-story-quote, #22484c) !important;
          }
          .dj-dlg-plain-tail {
            color: var(--dj-card-soft, #4b5860) !important;
          }
          .dj-dlg-stage-tail {
            font-family: var(--dj-story-font, "Noto Serif SC", serif) !important;
            font-size: calc(var(--dj-story-fs, 16px) - 1.5px) !important;
            line-height: 1.72 !important;
            color: var(--dj-card-soft, #4b5860) !important;
            margin-top: 2px !important;
          }
          /* ── 桌面端「紧凑」档：76×76 精致并排 ── */
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage,
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-repeat,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-repeat {
            grid-template-columns: 76px minmax(0, 1fr) !important;
            gap: 14px !important;
          }
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player,
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player.is-repeat,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player.is-repeat {
            grid-template-columns: minmax(0, 1fr) 76px !important;
            gap: 14px !important;
          }
          html[data-dj-ava-layout="compact"] .dj-dlg-repeat-rail,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player .dj-dlg-repeat-rail { width: 76px !important; }
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage-ava,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage-ava,
          html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player .dj-dlg-stage-ava,
          html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player .dj-dlg-stage-ava { width: 76px !important; height: 76px !important; }
          html[data-dj-ava-layout="compact"] .dj-dlg-ava-glyph { font-size: 28px !important; }
          html[data-dj-ava-layout="compact"] .dj-dlg-sigil { width: 18px !important; height: 18px !important; font-size: 9.5px !important; }
          html[data-dj-ava-layout="compact"] .dj-dlg-debut-chop { font-size: 8.5px !important; padding: 1px 4px !important; top: 4px !important; left: 4px !important; }

          @media (max-width: 640px) {
            /* 手机默认「标准」档：顶置 54×54 方像与名号同行，气泡独享 100% 全宽（每行 18+ 字，彻底解决挤字换行！） */
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-hero,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero {
              grid-template-columns: 54px minmax(0, 1fr) !important;
              grid-template-rows: auto auto !important;
              gap: 8px 10px !important;
              align-items: center !important;
              margin: 16px 0 !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-hero.is-player,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero.is-player {
              grid-template-columns: minmax(0, 1fr) 54px !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero .dj-dlg-stage-main {
              display: contents !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-hero .dj-dlg-stage-ava,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero .dj-dlg-stage-ava {
              grid-column: 1 !important;
              grid-row: 1 !important;
              width: 54px !important;
              height: 54px !important;
              margin: 0 !important;
              padding: 2px !important;
              border-radius: 7px !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-hero.is-player .dj-dlg-stage-ava,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero.is-player .dj-dlg-stage-ava {
              grid-column: 2 !important;
              grid-row: 1 !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero .dj-dlg-stage-head {
              grid-column: 2 !important;
              grid-row: 1 !important;
              align-self: center !important;
              gap: 6px !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero.is-player .dj-dlg-stage-head {
              grid-column: 1 !important;
              grid-row: 1 !important;
              justify-content: flex-end !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-hero .dj-dlg-stage-bubble {
              grid-column: 1 / -1 !important;
              grid-row: 2 !important;
              padding: 10px 13px !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-repeat,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-repeat,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) #chat .mes .mes_text .dj-dlg-stage.is-repeat.is-player,
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-repeat.is-player {
              grid-template-columns: minmax(0, 1fr) !important;
              gap: 0 !important;
              margin: 12px 0 14px !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-stage.is-repeat .dj-dlg-repeat-rail {
              display: none !important;
            }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-ava-glyph { font-size: 22px !important; }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-sigil { width: 15px !important; height: 15px !important; font-size: 8.5px !important; right: 2px !important; bottom: 2px !important; }
            html:not([data-dj-ava-layout="compact"]):not([data-dj-ava-layout="large"]) .dj-dlg-debut-chop { font-size: 8px !important; padding: 0 3px !important; top: 3px !important; left: 3px !important; }

            /* 手机「紧凑」档：52×52 精致左右并排 */
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage,
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-repeat,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-repeat {
              grid-template-columns: 52px minmax(0, 1fr) !important;
              gap: 10px !important;
              margin: 14px 0 !important;
            }
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player,
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player.is-repeat,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player.is-repeat {
              grid-template-columns: minmax(0, 1fr) 52px !important;
              gap: 10px !important;
            }
            html[data-dj-ava-layout="compact"] .dj-dlg-repeat-rail,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player .dj-dlg-repeat-rail { width: 52px !important; }
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage-ava,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage-ava,
            html[data-dj-ava-layout="compact"] #chat .mes .mes_text .dj-dlg-stage.is-player .dj-dlg-stage-ava,
            html[data-dj-ava-layout="compact"] .dj-dlg-stage.is-player .dj-dlg-stage-ava { width: 52px !important; height: 52px !important; padding: 2px !important; }
            html[data-dj-ava-layout="compact"] .dj-dlg-ava-glyph { font-size: 21px !important; }
            html[data-dj-ava-layout="compact"] .dj-dlg-sigil { width: 15px !important; height: 15px !important; font-size: 8.5px !important; right: 2px !important; bottom: 2px !important; }
            html[data-dj-ava-layout="compact"] .dj-dlg-debut-chop { font-size: 8px !important; padding: 0 3px !important; top: 3px !important; left: 3px !important; }

            /* 手机「大像」档：76×76 并排（适合平板/折叠屏） */
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage,
            html[data-dj-ava-layout="large"] .dj-dlg-stage,
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage.is-repeat,
            html[data-dj-ava-layout="large"] .dj-dlg-stage.is-repeat {
              grid-template-columns: 76px minmax(0, 1fr) !important;
              gap: 11px !important;
              margin: 16px 0 !important;
            }
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage.is-player,
            html[data-dj-ava-layout="large"] .dj-dlg-stage.is-player,
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage.is-player.is-repeat,
            html[data-dj-ava-layout="large"] .dj-dlg-stage.is-player.is-repeat {
              grid-template-columns: minmax(0, 1fr) 76px !important;
              gap: 11px !important;
            }
            html[data-dj-ava-layout="large"] .dj-dlg-repeat-rail,
            html[data-dj-ava-layout="large"] .dj-dlg-stage.is-player .dj-dlg-repeat-rail { width: 76px !important; }
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage-ava,
            html[data-dj-ava-layout="large"] .dj-dlg-stage-ava,
            html[data-dj-ava-layout="large"] #chat .mes .mes_text .dj-dlg-stage.is-player .dj-dlg-stage-ava,
            html[data-dj-ava-layout="large"] .dj-dlg-stage.is-player .dj-dlg-stage-ava { width: 76px !important; height: 76px !important; }
            html[data-dj-ava-layout="large"] .dj-dlg-ava-glyph { font-size: 28px !important; }

            .dj-dlg-stage-name { font-size: 16px !important; }
            .dj-dlg-stage-bubble { padding: 10px 12px !important; }
          }
          @media (max-width: 640px) {
            #chat .mes .mes_text .custom-dj-story-frame,
            #chat .mes .mes_text .dj-story-frame {
              padding: 12px 15px 16px !important;
            }
            #chat .mes .mes_text :is(.dj-sc-24h, .custom-dj-sc-24h),
          .dj-sc-24h, .custom-dj-sc-24h {
            font-weight: 400 !important;
            font-size: 11px !important;
            color: var(--dj-card-soft, #4a565d) !important;
            opacity: .84 !important;
            margin-left: 4px !important;
            letter-spacing: .04em !important;
            font-variant-numeric: tabular-nums !important;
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

  // ── 宽容内嵌演出卡片解析与原位渲染引擎（10 张 [字段|值] 卡片统一收口） ──
  const INLINE_CARD_CSS = '__DJ_INLINE_CARD_STYLES__';
  const XC_KIND_RE = /^(?:custom-)?dj-xc-(combat|breakthrough|proficiency|gazette|rumor|festival|notice|sect_affair|livelihood|bond)$/;
  const XC_ART = {
    combat: BLADE_COMBAT_IMG,
    proficiency: '__ART_PROFICIENCY_ART__',
    gazette: '__ART_GAZETTE_BANNER__',
    rumor: '__ART_RUMOR_SLIP__',
    festival: '__ART_FESTIVAL_SCROLL__',
    notice: '__ART_NOTICE_BOARD__',
    sect_affair: '__ART_SECT_AFFAIR__',
    livelihood: '__ART_LIVELIHOOD_BANNER__',
    bond: '__ART_BOND_SCROLL__'
  };
  const XC_CB_SLASH_SVG = '<svg class="dj-cb-slash" viewBox="0 0 1000 320" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="djCbG1" x1="0%" y1="0%" x2="90%" y2="85%"><stop offset="0%" stop-color="var(--dj-cb-me-bg,rgba(42,91,96,.13))"/><stop offset="78%" stop-color="var(--dj-cb-me-bg,rgba(42,91,96,.13))" stop-opacity=".18"/><stop offset="100%" stop-color="transparent"/></linearGradient><linearGradient id="djCbG2" x1="100%" y1="100%" x2="10%" y2="15%"><stop offset="0%" stop-color="var(--dj-cb-foe-bg,rgba(165,48,42,.12))"/><stop offset="78%" stop-color="var(--dj-cb-foe-bg,rgba(165,48,42,.12))" stop-opacity=".18"/><stop offset="100%" stop-color="transparent"/></linearGradient><linearGradient id="djCbBlade" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="var(--dj-cb-slash-ink,#222b31)" stop-opacity=".12"/><stop offset="32%" stop-color="var(--dj-cb-slash-ink,#222b31)" stop-opacity=".86"/><stop offset="50%" stop-color="var(--dj-card-gold,#ad8a4b)" stop-opacity="1"/><stop offset="68%" stop-color="var(--dj-cb-slash-ink,#222b31)" stop-opacity=".86"/><stop offset="100%" stop-color="var(--dj-cb-slash-ink,#222b31)" stop-opacity=".12"/></linearGradient><linearGradient id="djCbCross" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="transparent"/><stop offset="28%" stop-color="var(--dj-cb-cross-ink,rgba(34,43,49,.22))"/><stop offset="50%" stop-color="var(--dj-card-red,#a6342e)" stop-opacity=".52"/><stop offset="72%" stop-color="var(--dj-cb-cross-ink,rgba(34,43,49,.22))"/><stop offset="100%" stop-color="transparent"/></linearGradient></defs><polygon points="0,0 594,0 406,320 0,320" fill="url(#djCbG1)"/><polygon points="594,0 1000,0 1000,320 406,320" fill="url(#djCbG2)"/><polygon points="215,0 226,0 785,320 774,320" fill="url(#djCbCross)" opacity=".65"/><line x1="255" y1="0" x2="745" y2="320" stroke="var(--dj-cb-cross-ink,rgba(34,43,49,.22))" stroke-width="1.2" vector-effect="non-scaling-stroke"/><line x1="70" y1="176" x2="930" y2="144" stroke="var(--dj-card-gold,#ad8a4b)" stroke-width="1" stroke-opacity=".26" vector-effect="non-scaling-stroke"/><polygon points="592,0 597,0 408,320 403,320" fill="url(#djCbBlade)"/><line x1="607" y1="0" x2="419" y2="320" stroke="var(--dj-card-gold,#ad8a4b)" stroke-width="1.2" stroke-opacity=".46" vector-effect="non-scaling-stroke"/><line x1="581" y1="0" x2="393" y2="320" stroke="var(--dj-cb-slash-ink,#222b31)" stroke-width="1" stroke-opacity=".34" vector-effect="non-scaling-stroke"/><line x1="452" y1="108" x2="548" y2="212" stroke="var(--dj-card-red,#a6342e)" stroke-width="1.4" stroke-opacity=".42" vector-effect="non-scaling-stroke"/><circle cx="446" cy="118" r="2.6" fill="var(--dj-card-red,#a6342e)" opacity=".55"/><circle cx="556" cy="204" r="2.2" fill="var(--dj-card-gold,#ad8a4b)" opacity=".65"/><circle cx="534" cy="108" r="1.8" fill="var(--dj-cb-slash-ink,#222b31)" opacity=".45"/><circle cx="468" cy="214" r="2" fill="var(--dj-cb-slash-ink,#222b31)" opacity=".4"/></svg>';
  const XC_CB_MED_SVG = '<svg class="dj-cb-med-svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="39" fill="var(--dj-cb-med-bg,#f6f1e6)" fill-opacity=".94"/><path d="M 19,27 A 39,39 0 0,1 67,15" fill="none" stroke="var(--dj-cb-slash-ink,#222b31)" stroke-width="3.6" stroke-linecap="round" opacity=".78"/><path d="M 81,73 A 39,39 0 0,1 33,85" fill="none" stroke="var(--dj-cb-slash-ink,#222b31)" stroke-width="3.2" stroke-linecap="round" opacity=".72"/><path d="M 76,22 A 44,44 0 0,1 85,68" fill="none" stroke="var(--dj-card-gold,#ad8a4b)" stroke-width="1.5" stroke-linecap="round" opacity=".88"/><path d="M 24,78 A 44,44 0 0,1 15,32" fill="none" stroke="var(--dj-card-gold,#ad8a4b)" stroke-width="1.5" stroke-linecap="round" opacity=".88"/><circle cx="50" cy="50" r="33" fill="none" stroke="var(--dj-card-red,#a6342e)" stroke-width=".9" stroke-dasharray="18 6 4 6" opacity=".48"/><line x1="10" y1="88" x2="90" y2="12" stroke="var(--dj-card-gold,#ad8a4b)" stroke-width="1.1" opacity=".42"/><line x1="16" y1="22" x2="84" y2="78" stroke="var(--dj-card-red,#a6342e)" stroke-width=".9" opacity=".32"/></svg>';

  function isMessageCurrentlyGenerating(el) {
    try {
      const mes = el && el.closest ? el.closest('.mes') : null;
      if (mes && (mes.classList.contains('is_generating') || mes.classList.contains('streaming'))) return true;
      const stopBtn = hostDoc && hostDoc.getElementById ? hostDoc.getElementById('stop_but') : null;
      const isStoppingVisible = Boolean(stopBtn && stopBtn.style && stopBtn.style.display && stopBtn.style.display !== 'none');
      if (isStoppingVisible && mes) {
        const allMes = hostDoc.querySelectorAll('#chat .mes');
        if (allMes.length && allMes[allMes.length - 1] === mes) return true;
      }
    } catch (_) {}
    return false;
  }

  function ensureInlineCardStyles() {
    try {
      if (!hostDoc || !hostDoc.head) return;
      const STYLE_ID = 'djqln-inline-cards-style';
      const extraCss = [
        '.dj-xc-raw,.custom-dj-xc-raw{display:none!important}',
        '.dj-xc-extra-notes{margin-top:8px;padding-top:6px;border-top:1px dashed var(--dj-card-line,rgba(176,138,71,.34))}',
        '.dj-xc-extra-row{display:grid;grid-template-columns:76px minmax(0,1fr);gap:10px;align-items:baseline;padding:5px 0;font-size:12.6px;line-height:1.72;color:var(--dj-card-soft,#344149);border-bottom:1px dashed var(--dj-card-line,rgba(176,138,71,.22))}',
        '.dj-xc-extra-row:last-child{border-bottom:none;padding-bottom:0}',
        '.dj-xc-extra-row b{font-size:11.2px;letter-spacing:.12em;color:var(--dj-card-gold,#9a7436);font-weight:700;white-space:nowrap}',
        '.dj-xc-extra-row b::before{content:"◇ ";font-size:9px;opacity:.75}',
        '@media (max-width:640px){.dj-xc-extra-row{grid-template-columns:1fr;gap:2px}}'
      ].join('\n');
      const cardCss = (INLINE_CARD_CSS && !INLINE_CARD_CSS.startsWith('__DJ_INLINE_CARD')) ? INLINE_CARD_CSS : '';
      const fullCss = extraCss + (cardCss ? '\n' + cardCss : '');
      let st = hostDoc.getElementById(STYLE_ID);
      if (!st) {
        st = hostDoc.createElement('style');
        st.id = STYLE_ID;
        hostDoc.head.appendChild(st);
      }
      if (st.textContent !== fullCss) st.textContent = fullCss;
    } catch (_) {}
  }

  function parseInlineCardFields(raw) {
    let cleaned = String(raw || '').replace(/\r\n?/g, '\n').trim();
    if (!cleaned) return { items: [], fallbackText: '' };
    // 剥离模型偶发包在外层的 Markdown 代码围栏
    cleaned = cleaned.replace(/^```[^\n]*\n([\s\S]*?)\n```$/g, '$1').trim();
    if (!cleaned) return { items: [], fallbackText: '' };

    const cleanKey = (k) => String(k || '')
      .trim()
      .replace(/^(?:[-*•·◇◆]\s+|\d+[.、]\s*)+/, '')
      .replace(/^(?:\*\*|__)(.+?)(?:\*\*|__)$/, '$1')
      .trim();

    const items = [];
    // 模式 A（优先）：括号深度感知 + 行首未闭合恢复，保留值内嵌套 [..]/［..］ 及尾随附记
    const fieldHeadRe = /^[\[\［]\s*([^\]\］|｜:：\n]{1,20}?)\s*[|｜:：]/;
    const nextLineHeadRe = /^\s*[\[\［]\s*[^\]\］|｜:：\n]{1,20}?\s*[|｜:：]/;
    let outside = '';
    const flushOutside = () => {
      const t = outside.trim();
      outside = '';
      if (!t || !items.length) return;
      const prev = items[items.length - 1];
      prev.val = prev.val ? (prev.val + '\n' + t) : t;
    };
    let leadingOutside = '';

    let i = 0;
    while (i < cleaned.length) {
      const ch = cleaned[i];
      if (ch === '[' || ch === '［') {
        const hm = cleaned.slice(i).match(fieldHeadRe);
        if (hm) {
          if (items.length) {
            flushOutside();
          } else if (outside.trim()) {
            leadingOutside = outside.trim();
            outside = '';
          } else {
            outside = '';
          }
          const key = cleanKey(hm[1]);
          const valStart = i + hm[0].length;
          let j = valStart;
          let depth = 1;
          while (j < cleaned.length) {
            const c = cleaned[j];
            if (c === '[' || c === '［') {
              depth += 1;
            } else if (c === ']' || c === '］') {
              depth -= 1;
              if (depth === 0) break;
            } else if (c === '\n' && depth === 1 && nextLineHeadRe.test(cleaned.slice(j + 1))) {
              break;
            }
            j += 1;
          }
          const val = cleaned.slice(valStart, j).trim();
          if (key) {
            if (leadingOutside && !items.length) {
              items.push({ key: '附记', val: leadingOutside, used: false });
              leadingOutside = '';
            }
            items.push({ key, val, used: false });
          }
          i = (j < cleaned.length && (cleaned[j] === ']' || cleaned[j] === '］' || cleaned[j] === '\n'))
            ? (j + 1)
            : j;
          continue;
        }
      }
      outside += ch;
      i += 1;
    }
    if (items.length) flushOutside();

    // 模式 B（兜底）：无方括号的 键：值 / 键|值 行格式（自动剥离列表符与加粗星号）
    if (!items.length) {
      const lines = cleaned.split('\n');
      const lineRe = /^([^:：|｜,，。；;\n]{1,18}?)\s*[:：|｜]\s*(.*?)\s*$/;
      for (const ln of lines) {
        const stripped = ln.replace(/^\s*(?:[-*•·◇◆]\s+|\d+[.、]\s*)+/, '');
        const lm = stripped.match(lineRe);
        const key = lm ? cleanKey(lm[1]) : '';
        if (lm && key) {
          items.push({ key, val: String(lm[2] || '').trim(), used: false });
        } else if (items.length && ln.trim()) {
          const prev = items[items.length - 1];
          prev.val = prev.val ? (prev.val + '\n' + ln.trim()) : ln.trim();
        }
      }
    }

    const hasUsable = items.some(it => it.val);
    return {
      items: hasUsable ? items : [],
      fallbackText: hasUsable ? '' : cleaned
    };
  }

  function renderInlineCardHtml(kind, raw) {
    const parsed = parseInlineCardFields(raw);
    const items = parsed.items;
    const fb = parsed.fallbackText;
    if (!items.length && !fb) return '';

    const pick = (names) => {
      for (const name of names) {
        const exact = items.find(it => !it.used && it.key === name);
        if (exact) {
          exact.used = true;
          return { key: exact.key, val: exact.val };
        }
      }
      for (const name of names) {
        const compact = name.replace(/\s+/g, '');
        const fuzzy = items.find(it => !it.used && it.key.replace(/\s+/g, '') === compact);
        if (fuzzy) {
          fuzzy.used = true;
          return { key: fuzzy.key, val: fuzzy.val };
        }
      }
      return null;
    };

    const pickAll = (names) => {
      const matched = [];
      for (const it of items) {
        if (it.used || !it.val) continue;
        const compactKey = it.key.replace(/\s+/g, '');
        if (names.some(n => it.key === n || compactKey === n.replace(/\s+/g, ''))) {
          it.used = true;
          matched.push(it);
        }
      }
      if (!matched.length) return null;
      return { key: matched[0].key, val: matched.map(x => x.val).join('\n') };
    };

    const remaining = () => items.filter(it => !it.used && it.val);
    const fmtText = (txt) => esc(txt).replace(/\n/g, '<br>');
    const renderExtraBlock = (list) => {
      if (!list || !list.length) return '';
      return '<div class="dj-xc-extra-notes">' + list.map(it =>
        `<div class="dj-xc-extra-row"><b>${esc(it.key)}</b><div>${fmtText(it.val)}</div></div>`
      ).join('') + '</div>';
    };

    if (kind === 'combat') {
      const placeHit = pick(['战场', '交锋地点', '地点', '场域', '场景']);
      const roundHit = pick(['交手回合', '回合', '节拍']);
      let meHit = pickAll(['己方', '我方', '友方', '己方参战']);
      let foeHit = pickAll(['敌方', '对手', '敌手', '敌方参战']);
      let meVal = meHit ? meHit.val : '';
      let foeVal = foeHit ? foeHit.val : '';

      // 双方合写智能拆分：优先强分隔符，避免「一对双胞胎」「应对从容」误拆单字「对」
      if (!meVal || !foeVal) {
        const bothHit = pick(['交锋双方', '交战双方', '参战双方', '双方', '对阵']);
        if (bothHit && bothHit.val) {
          let splitParts = bothHit.val.split(/\s*(?:×|✕|✖|vs\.?|VS\.?|对阵|迎战)\s*/);
          if (splitParts.length < 2) {
            splitParts = bothHit.val.split(/\s+对\s+/);
          }
          if (splitParts.length >= 2) {
            if (!meVal) meVal = splitParts[0].trim();
            if (!foeVal) foeVal = splitParts.slice(1).join(' · ').trim();
          } else if (!meVal) {
            meVal = bothHit.val;
          }
        }
      }

      const fmtSingleSide = (line, isFoe) => {
        const txt = String(line || '').trim();
        if (!txt) return '';
        if (/[｜|]/.test(txt)) {
          const parts = txt.split(/\s*[｜|]\s*/).filter(Boolean);
          if (parts.length >= 2) {
            const namePart = parts[0];
            const realmPart = parts[1];
            const restPart = parts.slice(2).join(' · ');
            const headHtml = isFoe
              ? `<div class="dj-cb-who"><span class="dj-cb-realm">${esc(realmPart)}</span><strong class="dj-cb-name">${esc(namePart)}</strong></div>`
              : `<div class="dj-cb-who"><strong class="dj-cb-name">${esc(namePart)}</strong><span class="dj-cb-realm">${esc(realmPart)}</span></div>`;
            return headHtml + (restPart ? `<div class="dj-cb-arts">${esc(restPart)}</div>` : '');
          }
        }
        return esc(txt);
      };
      const fmtSide = (val, isFoe) => {
        const lines = String(val || '').split('\n').map(s => s.trim()).filter(Boolean);
        if (!lines.length) return '';
        return lines.map(ln => fmtSingleSide(ln, isFoe)).join('<div style="margin-top:4px"></div>');
      };

      const sitHit = pick(['境差态势', '阵型态势', '战局态势', '交锋态势', '态势']);
      const moveHit = pick(['关键一招', '拆招经过', '交手经过', '招式往来', '关键招式']);
      const resHit = pick(['战果消耗', '伤亡与耗气', '战果与消耗', '战果', '结果消耗', '结算']);
      const extras = remaining();

      const placeTxt = placeHit && roundHit
        ? `${placeHit.val} · ${roundHit.val}`
        : (placeHit ? placeHit.val : (roundHit ? roundHit.val : ''));

      const uniqueSlashSvg = (() => {
        renderInlineCardHtml._svgSeq = (renderInlineCardHtml._svgSeq || 0) + 1;
        const s = String(renderInlineCardHtml._svgSeq);
        return XC_CB_SLASH_SVG
          .replace(/id="(djCb(?:G1|G2|Blade|Cross))"/g, `id="$1_${s}"`)
          .replace(/url\(#(djCb(?:G1|G2|Blade|Cross))\)/g, `url(#$1_${s})`);
      })();
      const arenaHtml = (meVal || foeVal)
        ? `<div class="dj-cb-arena">${uniqueSlashSvg}<div class="dj-cb-side me"><div class="dj-cb-tag"><strong>己方</strong><small>出招</small></div><div class="dj-cb-val" data-dj-cb-fmt="1">${fmtSide(meVal, false)}</div></div><div class="dj-cb-msep" aria-hidden="true"><span class="dj-cb-msep-ball">交锋</span></div><div class="dj-cb-side foe"><div class="dj-cb-val" data-dj-cb-fmt="1">${fmtSide(foeVal, true)}</div><div class="dj-cb-tag"><small>迎锋</small><strong>敌方</strong></div></div><div class="dj-cb-med" aria-hidden="true">${XC_CB_MED_SVG}<span class="dj-cb-med-txt"><i>交</i><i>锋</i></span></div></div>`
        : '';

      const notes = [];
      if (sitHit && sitHit.val) notes.push(`<div class="dj-cb-note"><b>${esc(sitHit.key || '境差态势')}</b><div>${fmtText(sitHit.val)}</div></div>`);
      if (moveHit && moveHit.val) notes.push(`<div class="dj-cb-note"><b>${esc(moveHit.key || '关键一招')}</b><div>${fmtText(moveHit.val)}</div></div>`);
      for (const ex of extras) {
        notes.push(`<div class="dj-cb-note"><b>${esc(ex.key)}</b><div>${fmtText(ex.val)}</div></div>`);
      }
      if (resHit && resHit.val) notes.push(`<div class="dj-cb-note res"><b>${esc(resHit.key || '战果消耗')}</b><div>${fmtText(resHit.val)}</div></div>`);
      if (!notes.length && fb) notes.push(`<div class="dj-cb-note"><b>战报纪实</b><div>${fmtText(fb)}</div></div>`);

      return `<div class="dj-cb-card"><div class="dj-cb-top"><img class="dj-cb-bg" src="${XC_ART.combat}" alt="刀剑交锋"><div class="dj-cb-veil"></div><div class="dj-cb-head-l"><span class="dj-cb-crest">锋</span><span class="dj-cb-title">刀剑交锋演武笺</span></div>${placeTxt ? `<span class="dj-cb-place">${esc(placeTxt)}</span>` : ''}</div>${arenaHtml}${notes.length ? `<div class="dj-cb-notes">${notes.join('')}</div>` : ''}</div>`;
    }

    if (kind === 'breakthrough') {
      const spanHit = pick(['破境跨度', '突破跨度', '境界跨度', '跨度']);
      const procHit = pick(['破关经过', '突破经过', '破境经过', '过程']);
      const auraHit = pick(['天地余韵', '异象余韵', '余韵', '气象']);
      const gainHit = pick(['破境获益', '突破获益', '获益', '收获']);
      const extras = remaining();
      const rows = [];
      if (procHit && procHit.val) rows.push(`<div class="dj-bt-row"><div class="dj-bt-label">${esc(procHit.key || '破关经过')}</div><div class="dj-bt-val">${fmtText(procHit.val)}</div></div>`);
      if (auraHit && auraHit.val) rows.push(`<div class="dj-bt-row"><div class="dj-bt-label">${esc(auraHit.key || '天地余韵')}</div><div class="dj-bt-val">${fmtText(auraHit.val)}</div></div>`);
      for (const ex of extras) {
        rows.push(`<div class="dj-bt-row"><div class="dj-bt-label">${esc(ex.key)}</div><div class="dj-bt-val">${fmtText(ex.val)}</div></div>`);
      }
      if (gainHit && gainHit.val) rows.push(`<div class="dj-bt-row gain"><div class="dj-bt-label">${esc(gainHit.key || '破境获益')}</div><div class="dj-bt-val">${fmtText(gainHit.val)}</div></div>`);
      if (!rows.length && fb) rows.push(`<div class="dj-bt-row"><div class="dj-bt-label">破境纪实</div><div class="dj-bt-val">${fmtText(fb)}</div></div>`);
      return `<div class="dj-bt-card"><div class="dj-bt-bg"></div><div class="dj-bt-veil"></div><div class="dj-bt-inner"><div class="dj-bt-head"><div><div class="dj-bt-kicker">武道破境 · 经脉新成</div><div class="dj-bt-span">${esc(spanHit ? spanHit.val : '破境')}</div></div><span class="dj-bt-stamp">破境成</span></div><div class="dj-bt-rows">${rows.join('')}</div></div></div>`;
    }

    if (kind === 'proficiency') {
      const nameHit = pick(['招式', '武学', '武学名', '招式名']);
      const spanHit = pick(['领悟跨度', '熟练度跨度', '跨度', '境界跨度']);
      const oppHit = pick(['破招契机', '领悟契机', '契机']);
      const comHit = pick(['旁观评语', '评语', '见证评语', '旁评']);
      const gainHit = pick(['招式蜕变', '蜕变', '精进', '变化']);
      const extras = remaining();
      const rows = [];
      if (oppHit && oppHit.val) rows.push(`<div class="dj-pf-row"><b>${esc(oppHit.key || '破招契机')}</b><div>${fmtText(oppHit.val)}</div></div>`);
      if (comHit && comHit.val) rows.push(`<div class="dj-pf-row"><b>${esc(comHit.key || '旁观评语')}</b><div>${fmtText(comHit.val)}</div></div>`);
      for (const ex of extras) {
        rows.push(`<div class="dj-pf-row"><b>${esc(ex.key)}</b><div>${fmtText(ex.val)}</div></div>`);
      }
      if (gainHit && gainHit.val) rows.push(`<div class="dj-pf-row gain"><b>${esc(gainHit.key || '招式蜕变')}</b><div>${fmtText(gainHit.val)}</div></div>`);
      if (!rows.length && fb) rows.push(`<div class="dj-pf-row"><b>领悟纪实</b><div>${fmtText(fb)}</div></div>`);
      return `<div class="dj-pf-card"><img class="dj-pf-art" src="${XC_ART.proficiency}" alt=""><div class="dj-pf-veil"></div><div class="dj-pf-in"><div class="dj-pf-head"><div><div class="dj-pf-kicker">研武破招 · 领悟新境</div><div class="dj-pf-name">${esc(nameHit ? nameHit.val : '研武破招')}</div></div>${spanHit && spanHit.val ? `<span class="dj-pf-span">${esc(spanHit.val)}</span>` : ''}</div>${rows.join('')}</div></div>`;
    }

    if (kind === 'gazette') {
      const pubHit = pick(['刊名']);
      const dateHit = pick(['刊期', '日期', '期号']);
      const headHit = pick(['头版', '标题', '头条']);
      const bodyHit = pick(['纪事', '正文', '内容', '报道']);
      const comHit = pick(['名家短评', '短评', '评语']);
      const rumHit = pick(['江湖风声', '风声', '传闻', '余闻']);
      const extras = remaining();
      const cols = [];
      if (comHit && comHit.val) cols.push(`<div class="dj-gz-box"><h5>${esc(comHit.key || '名家短评')}</h5><p>${fmtText(comHit.val)}</p></div>`);
      if (rumHit && rumHit.val) cols.push(`<div class="dj-gz-box"><h5>${esc(rumHit.key || '江湖风声')}</h5><p>${fmtText(rumHit.val)}</p></div>`);
      const bodyTxt = bodyHit ? bodyHit.val : fb;
      return `<div class="dj-gz-wrap"><div class="dj-gz-hero"><img class="dj-gz-art" src="${XC_ART.gazette}" alt=""><div class="dj-gz-veil"></div><div class="dj-gz-mast"><div class="dj-gz-kicker"><span class="dj-gz-chop">雕版传钞</span>${dateHit && dateHit.val ? `<span class="dj-gz-date">${esc(dateHit.val)}</span>` : ''}</div><div class="dj-gz-name">${esc(pubHit && pubHit.val ? pubHit.val : '大景江湖录')}</div>${headHit && headHit.val ? `<h4 class="dj-gz-head">${esc(headHit.val)}</h4>` : ''}</div></div><div class="dj-gz-main">${bodyTxt ? `<p class="dj-gz-body">${fmtText(bodyTxt)}</p>` : ''}${cols.length ? `<div class="dj-gz-cols">${cols.join('')}</div>` : ''}${renderExtraBlock(extras)}</div></div>`;
    }

    if (kind === 'rumor') {
      const tagHit = pick(['类目', '类别', '类型']);
      const locHit = pick(['地点', '出处', '州郡', '时地']);
      const txtHit = pick(['风声', '传闻', '内容', '消息']);
      const extras = remaining();
      const mainTxt = txtHit ? txtHit.val : fb;
      return `<div class="dj-rm-wrap"><div class="dj-rm-slip"><img class="dj-rm-art" src="${XC_ART.rumor}" alt=""><div class="dj-rm-veil"></div><div class="dj-rm-in"><div class="dj-rm-head"><span class="dj-rm-kicker"><span>江湖听风笺</span><span class="dj-rm-tag">${esc(tagHit && tagHit.val ? tagHit.val : '风闻')}</span></span>${locHit && locHit.val ? `<span class="dj-rm-loc">✦ ${esc(locHit.val)}</span>` : ''}</div>${mainTxt ? `<p class="dj-rm-text">${fmtText(mainTxt)}</p>` : ''}${renderExtraBlock(extras)}<div class="dj-rm-foot">茶余偶闻 · 去留由心</div></div></div></div>`;
    }

    if (kind === 'festival') {
      const titleHit = pick(['节庆名', '节庆', '盛会', '名称']);
      const metaHit = pick(['时地', '时间地点', '地点', '时间']);
      const bodyHit = pick(['盛景白描', '盛景', '白描', '正文']);
      const noteHit = pick(['风物注记', '注记', '风物', '忌讳']);
      const extras = remaining();
      const bodyTxt = bodyHit ? bodyHit.val : fb;
      return `<div class="dj-fs-wrap"><div class="dj-fs-card"><img class="dj-fs-art" src="${XC_ART.festival}" alt=""><div class="dj-fs-veil"></div><div class="dj-fs-in"><div class="dj-fs-top"><span class="dj-fs-chop">岁时盛景</span><span class="dj-fs-title">${esc(titleHit && titleHit.val ? titleHit.val : '岁时节庆')}</span></div>${metaHit && metaHit.val ? `<div class="dj-fs-meta">${esc(metaHit.val)}</div>` : ''}${bodyTxt ? `<div class="dj-fs-body">${fmtText(bodyTxt)}</div>` : ''}${noteHit && noteHit.val ? `<div class="dj-fs-note">${fmtText(noteHit.val)}</div>` : ''}${extras.map(ex => `<div class="dj-fs-note">${esc(ex.key)}：${fmtText(ex.val)}</div>`).join('')}</div></div></div>`;
    }

    if (kind === 'notice') {
      const titleHit = pick(['匾题', '标题', '榜题', '令题']);
      const signHit = pick(['落款', '署名', '时地', '颁布方']);
      const bodyHit = pick(['正文', '内容', '告示']);
      const footHit = pick(['注记', '附注', '备注', '赏格']);
      const extras = remaining();
      const bodyTxt = bodyHit ? bodyHit.val : fb;
      return `<div class="dj-nb-wrap"><div class="dj-nb-card"><img class="dj-nb-art" src="${XC_ART.notice}" alt=""><div class="dj-nb-veil"></div><div class="dj-nb-in"><div class="dj-nb-head"><span class="dj-nb-title">${esc(titleHit && titleHit.val ? titleHit.val : '榜文令谕')}</span><span class="dj-nb-chop">榜文令谕</span></div>${signHit && signHit.val ? `<div class="dj-nb-sign">${esc(signHit.val)}</div>` : ''}${bodyTxt ? `<div class="dj-nb-body">${fmtText(bodyTxt)}</div>` : ''}${footHit && footHit.val ? `<div class="dj-nb-foot">${fmtText(footHit.val)}</div>` : ''}${renderExtraBlock(extras)}</div></div></div>`;
    }

    if (kind === 'sect_affair') {
      const catHit = pick(['事务类别', '类别', '类型']);
      const sectHit = pick(['门派名号', '门派', '宗门']);
      const titleHit = pick(['事务标题', '标题']);
      const bodyHit = pick(['事务正文', '正文', '经过']);
      const resHit = pick(['决议结果', '决议', '结果']);
      const quoteHit = pick(['门中议论', '议论', '众议']);
      const dateHit = pick(['落款日期', '落款', '日期']);
      const extras = remaining();
      const rawCat = catHit && catHit.val ? catHit.val.trim() : '事务';
      const chopTxt = rawCat.startsWith('门派') ? rawCat : ('门派' + rawCat);
      const bodyTxt = bodyHit ? bodyHit.val : fb;
      return `<div class="dj-sa-wrap"><div class="dj-sa-card"><img class="dj-sa-art" src="${XC_ART.sect_affair}" alt=""><div class="dj-sa-veil"></div><div class="dj-sa-in"><div class="dj-sa-top"><div class="dj-sa-left"><span class="dj-sa-chop">${esc(chopTxt)}</span>${sectHit && sectHit.val ? `<span class="dj-sa-sect">${esc(sectHit.val)}</span>` : ''}</div>${dateHit && dateHit.val ? `<span class="dj-sa-date">${esc(dateHit.val)}</span>` : ''}</div>${titleHit && titleHit.val ? `<div class="dj-sa-title">${esc(titleHit.val)}</div>` : ''}${bodyTxt ? `<div class="dj-sa-body">${fmtText(bodyTxt)}</div>` : ''}${resHit && resHit.val ? `<div class="dj-sa-res">决议：${fmtText(resHit.val)}</div>` : ''}${quoteHit && quoteHit.val ? `<div class="dj-sa-quote">${fmtText(quoteHit.val)}</div>` : ''}${renderExtraBlock(extras)}</div></div></div>`;
    }

    if (kind === 'livelihood') {
      const tradeHit = pick(['行当', '营生', '技艺', '类别']);
      const actHit = pick(['施展', '过程', '事项', '动作']);
      const bodyHit = pick(['成色', '经过', '品质', '详情']);
      const gainHit = pick(['收获', '收益', '实效', '报酬']);
      const extras = remaining();
      const bodyTxt = bodyHit ? bodyHit.val : fb;
      return `<div class="dj-lv-wrap"><div class="dj-lv-card"><img class="dj-lv-art" src="${XC_ART.livelihood}" alt=""><div class="dj-lv-veil"></div><div class="dj-lv-in"><div class="dj-lv-top"><span class="dj-lv-chop">${esc(tradeHit && tradeHit.val ? tradeHit.val : '江湖营生')}</span>${actHit && actHit.val ? `<span class="dj-lv-act">${esc(actHit.val)}</span>` : ''}</div>${bodyTxt ? `<div class="dj-lv-body">${fmtText(bodyTxt)}</div>` : ''}${gainHit && gainHit.val ? `<div class="dj-lv-gain">实效落账：${fmtText(gainHit.val)}</div>` : ''}${renderExtraBlock(extras)}</div></div></div>`;
    }

    if (kind === 'bond') {
      const titleHit = pick(['契名', '名目', '情契', '类别']);
      const namesHit = pick(['人物', '双方', '缔约人']);
      const vowHit = pick(['契语', '誓言', '誓词', '盟词']);
      const footHit = pick(['信物与印记', '信物', '印记', '见证']);
      const extras = remaining();
      const vowRaw = vowHit ? vowHit.val : fb;
      const vowTxt = String(vowRaw || '').replace(/^[「『]\s*([\s\S]*?)\s*[」』]$/, '$1');
      return `<div class="dj-bd-wrap"><div class="dj-bd-card"><img class="dj-bd-art" src="${XC_ART.bond}" alt=""><div class="dj-bd-veil"></div><div class="dj-bd-in"><div class="dj-bd-top"><span class="dj-bd-chop">${esc(titleHit && titleHit.val ? titleHit.val : '红笺缔契')}</span>${namesHit && namesHit.val ? `<span class="dj-bd-names">${esc(namesHit.val)}</span>` : ''}</div>${vowTxt ? `<div class="dj-bd-vow">「${fmtText(vowTxt)}」</div>` : ''}${footHit && footHit.val ? `<div class="dj-bd-foot">信物与印记：${fmtText(footHit.val)}</div>` : ''}${extras.map(ex => `<div class="dj-bd-foot">${esc(ex.key)}：${fmtText(ex.val)}</div>`).join('')}</div></div></div>`;
    }

    return '';
  }

  function renderInlineCards() {
    if (destroyed) return 0;
    let rendered = 0;
    try {
      ensureInlineCardStyles();
      const nodes = Array.from(hostDoc.querySelectorAll('.dj-xc-raw, .custom-dj-xc-raw'));
      for (const el of nodes) {
        if (!el || !el.parentNode) continue;
        // 流式输出期间暂缓消费，避免半截卡片被永久 replaceWith 销毁
        if (isMessageCurrentlyGenerating(el)) continue;
        let kind = '';
        for (const cls of Array.from(el.classList || [])) {
          const m = cls.match(XC_KIND_RE);
          if (m) { kind = m[1]; break; }
        }
        if (!kind) continue;
        const raw = el.textContent || '';
        const html = renderInlineCardHtml(kind, raw);
        if (!html) continue;
        const tmp = hostDoc.createElement('div');
        tmp.innerHTML = html;
        const cardNode = tmp.firstElementChild;
        if (!cardNode) continue;
        const parent = el.parentElement;
        if (parent && parent.tagName === 'P' && parent.childNodes.length === 1) {
          parent.replaceWith(cardNode);
        } else {
          el.replaceWith(cardNode);
        }
        rendered += 1;
      }
    } catch (_) {}
    return rendered;
  }
  const STORY_FONTS = {
    serif: '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif',
    kai: '"LXGW WenKai Screen","LXGW WenKai","Kaiti SC","STKaiti","KaiTi","BiauKai",serif',
    xiaowei: '"ZCOOL XiaoWei","FangSong","STFangsong","Noto Serif SC",serif',
    sans: '"Noto Sans SC","Source Han Sans SC","PingFang SC","Microsoft YaHei",sans-serif',
    sys: 'system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'
  };
  const FONT_META = [
    ['serif', '思源宋体', '宋版古籍 · 经典耐读'],
    ['kai', '霞鹜文楷', '温润楷韵 · 书卷护眼'],
    ['xiaowei', '小薇仿宋', '纤雅刻本 · 偏古韵'],
    ['sans', '思源黑体', '现代清晰 · 手机利落'],
    ['sys', '系统默认', '跟随本机原生字体']
  ];

  const NIGHT_ART_PRESETS = {
    candle: { label: '暗烛角窗', inv: 0, bri: 46, con: 116, sat: 72, sep: 26, op: 88 },
    silver: { label: '月下银墨', inv: 90, bri: 96, con: 106, sat: 78, sep: 8, op: 68 },
    mist: { label: '素月轻纹', inv: 92, bri: 90, con: 104, sat: 64, sep: 10, op: 44 }
  };

  function getNightArtCfg() {
    const def = NIGHT_ART_PRESETS.candle;
    const c = (ui && ui.nightArt && typeof ui.nightArt === 'object') ? ui.nightArt : def;
    return {
      preset: typeof c.preset === 'string' ? c.preset : 'candle',
      inv: Math.max(0, Math.min(100, Number.isFinite(Number(c.inv)) ? Number(c.inv) : def.inv)),
      bri: Math.max(25, Math.min(130, Number.isFinite(Number(c.bri)) ? Number(c.bri) : def.bri)),
      con: Math.max(80, Math.min(150, Number.isFinite(Number(c.con)) ? Number(c.con) : def.con)),
      sat: Math.max(0, Math.min(130, Number.isFinite(Number(c.sat)) ? Number(c.sat) : def.sat)),
      sep: Math.max(0, Math.min(60, Number.isFinite(Number(c.sep)) ? Number(c.sep) : def.sep)),
      op: Math.max(15, Math.min(100, Number.isFinite(Number(c.op)) ? Number(c.op) : def.op))
    };
  }

  function applyNightArtVars(de) {
    const el = de || hostDoc.documentElement;
    if (!el || ui.storyTone !== 'night') return;
    const set = (k, v) => el.style.setProperty(k, v);
    const cfg = getNightArtCfg();
    const parts = [];
    if (cfg.inv > 0) {
      parts.push(`invert(${(cfg.inv / 100).toFixed(2)})`);
      parts.push('hue-rotate(180deg)');
    }
    if (cfg.sep > 0) parts.push(`sepia(${(cfg.sep / 100).toFixed(2)})`);
    parts.push(`brightness(${(cfg.bri / 100).toFixed(2)})`);
    parts.push(`contrast(${(cfg.con / 100).toFixed(2)})`);
    parts.push(`saturate(${(cfg.sat / 100).toFixed(2)})`);
    const filterStr = parts.join(' ');
    const opStr = (cfg.op / 100).toFixed(2);
    const isInverted = cfg.inv >= 40;
    const blendStr = isInverted ? 'lighten' : 'normal';

    set('--dj-card-bt-filter', filterStr);
    set('--dj-cb-img-filter', filterStr);
    set('--dj-card-art-op', opStr);
    set('--dj-sc-art-op', opStr);
    set('--dj-card-art-blend', blendStr);
    set('--dj-sc-art-blend', blendStr);

    if (isInverted) {
      set('--dj-sc-veil', 'linear-gradient(92deg,#181715 0%,rgba(24,23,21,.92) 48%,rgba(24,23,21,.40) 78%,rgba(24,23,21,.08) 100%)');
      set('--dj-cb-veil', 'linear-gradient(92deg,#181715 0%,rgba(24,23,21,.90) 46%,rgba(24,23,21,.34) 78%,rgba(24,23,21,.06) 100%)');
      set('--dj-rm-veil', 'linear-gradient(90deg,#181715 0%,rgba(24,23,21,.84) 22%,rgba(24,23,21,.22) 60%,rgba(24,23,21,0) 100%)');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(24,23,21,.36) 0%,rgba(24,23,21,.76) 52%,rgba(24,23,21,.94) 100%)');
    } else {
      const candleVeil = 'radial-gradient(ellipse 46% 80% at 86% 62%, rgba(25,23,20,.12) 0%, rgba(24,23,21,.64) 48%, rgba(24,23,21,.96) 76%, #181715 100%)';
      set('--dj-sc-veil', candleVeil);
      set('--dj-cb-veil', candleVeil);
      set('--dj-rm-veil', 'linear-gradient(90deg,#181715 0%,rgba(24,23,21,.92) 22%,rgba(24,23,21,.42) 60%,rgba(24,23,21,.22) 100%)');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(24,23,21,.40) 0%,rgba(24,23,21,.78) 54%,rgba(24,23,21,.95) 100%)');
    }
    try { localStorage.setItem('djqln_night_art_cfg', JSON.stringify(cfg)); } catch (_) {}
  }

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
    de.setAttribute('data-dj-ava-layout', ui.avatarLayout || 'standard');

    if (ui.storyTone === 'warm') {
      set('--dj-color-scheme', 'only light');
      set('--dj-sc-art-blend', 'multiply');
      set('--dj-sc-art-op', '.74');
      set('--dj-card-art-blend', 'normal');
      set('--dj-card-art-op', '.92');
      set('--dj-card-shadow', '0 10px 26px rgba(42,33,22,.12)');
      set('--dj-sl-art-filter', 'sepia(.16)');
      set('--dj-sl-art-op', '.96');
      set('--dj-emblem-filter', 'none');
      set('--dj-story-bg', 'linear-gradient(180deg,#f3e7cc 0%,#e9dab7 100%)');
      set('--dj-story-ink', '#2a2116');
      set('--dj-story-quote', '#5c3818');
      set('--dj-story-shadow', '0 10px 28px rgba(42,33,22,.16), 0 2px 8px rgba(42,33,22,.08)');
      set('--dj-card-bg', 'linear-gradient(155deg,#f0e3c6 0%,#e4d3ae 100%)');
      set('--dj-card-bd', 'rgba(154,119,58,.46)');
      set('--dj-sc-veil', 'linear-gradient(95deg,rgba(240,227,198,.94) 0%,rgba(240,227,198,.80) 54%,rgba(240,227,198,.26) 100%)');
      set('--dj-rm-veil', 'linear-gradient(90deg,rgba(240,227,198,1) 0%,rgba(240,227,198,.86) 20%,rgba(240,227,198,.18) 56%,rgba(240,227,198,0) 100%)');
      set('--dj-sl-veil', 'linear-gradient(96deg,rgba(240,227,198,.90) 0%,rgba(240,227,198,.72) 26%,rgba(240,227,198,.18) 50%,rgba(240,227,198,0) 70%)');
      set('--dj-sl-txt-shadow', '0 1px 8px rgba(240,227,198,.85)');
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
      set('--dj-chop-red-bg', '#9b2f2a');
      set('--dj-chop-red-ink', '#faf5ea');
      set('--dj-chop-red-bd', 'rgba(255,245,230,.28)');
      set('--dj-chop-cel-bg', '#2b575b');
      set('--dj-chop-cel-ink', '#faf5ea');
      set('--dj-chop-cel-bd', 'rgba(255,245,230,.24)');
      set('--dj-stamp-bg', 'rgba(155,47,42,.08)');
      set('--dj-stamp-ink', '#9b2f2a');
      set('--dj-stamp-bd', 'rgba(155,47,42,.55)');
      set('--dj-stamp-cel-bg', 'rgba(43,87,91,.09)');
      set('--dj-stamp-cel-ink', '#2b575b');
      set('--dj-stamp-cel-bd', 'rgba(43,87,91,.50)');
      set('--dj-subtag-bg', 'rgba(155,47,42,.08)');
      set('--dj-subtag-ink', '#9b2f2a');
      set('--dj-subtag-bd', 'rgba(155,47,42,.45)');
      set('--dj-bar-cel', '#2b575b');
      set('--dj-bar-red', '#9b2f2a');
      set('--dj-bar-grad', 'linear-gradient(180deg,#2b575b,#9b2f2a)');
      set('--dj-bar-grad-rm', 'linear-gradient(180deg,#2b575b,#9a7436)');
      set('--dj-res-bg', 'rgba(155,47,42,.07)');
      set('--dj-res-ink', '#9b2f2a');
      set('--dj-card-gz-bg', 'linear-gradient(155deg,#eddcb8 0%,#e2cc9f 62%,#d9be8b 100%)');
      set('--dj-card-gz-ink', '#261c12');
      set('--dj-card-gz-ring', 'rgba(240,226,196,.72)');
      set('--dj-card-gz-box', 'rgba(250,242,222,.56)');
      set('--dj-card-bt-bg', '#ece0c2');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(238,225,196,.55) 0%,rgba(238,225,196,.86) 55%,rgba(238,225,196,.95) 100%)');
      set('--dj-card-bt-filter', 'sepia(.16)');
      set('--dj-cb-veil', 'linear-gradient(96deg,rgba(240,227,198,.95) 0%,rgba(240,227,198,.82) 48%,rgba(240,227,198,.26) 100%)');
      set('--dj-cb-img-filter', 'sepia(.24) contrast(1.03)');
      set('--dj-cb-me-bg', 'rgba(43,87,91,.13)');
      set('--dj-cb-foe-bg', 'rgba(155,47,42,.13)');
      set('--dj-cb-med-bg', '#efe2c5');
      set('--dj-cb-slash-ink', '#2d2419');
      set('--dj-cb-cross-ink', 'rgba(45,36,25,.24)');
      set('--dj-dlg-bg', 'rgba(138,101,42,.10)');
      set('--dj-dlg-shadow', '0 3px 12px rgba(42,30,14,.09), inset 0 1px 0 rgba(255,248,232,.55)');
      set('--dj-dlg-inline-bg', 'transparent');
    } else if (ui.storyTone === 'night') {
      set('--dj-color-scheme', 'dark');
      set('--dj-story-bg', 'linear-gradient(180deg,#161513 0%,#121110 100%)');
      set('--dj-story-ink', '#ebe4d6');
      set('--dj-story-quote', '#cfb88c');
      set('--dj-story-shadow', '0 16px 40px rgba(0,0,0,.56), inset 0 0 0 1px rgba(218,198,165,.09)');
      set('--dj-card-bg', 'linear-gradient(155deg,#1b1a18 0%,#151412 100%)');
      set('--dj-card-bd', 'rgba(218,198,165,.15)');
      set('--dj-card-shadow', '0 12px 30px rgba(0,0,0,.46), inset 0 1px 0 rgba(255,244,220,.05)');
      set('--dj-sl-art-filter', 'brightness(.56) contrast(1.10) saturate(.84)');
      set('--dj-sl-art-op', '.92');
      set('--dj-sl-veil', 'linear-gradient(94deg,#181715 0%,rgba(24,23,21,.88) 34%,rgba(24,23,21,.44) 60%,rgba(24,23,21,.12) 86%,rgba(24,23,21,.04) 100%)');
      set('--dj-emblem-filter', 'brightness(.82) contrast(1.08) saturate(.92)');
      set('--dj-sl-txt-shadow', '0 1px 8px rgba(10,10,10,.85)');
      set('--dj-card-surface', 'rgba(255,255,255,.028)');
      set('--dj-card-gain-bg', 'rgba(255,255,255,.03)');
      set('--dj-card-code-bg', 'rgba(0,0,0,.38)');
      set('--dj-card-ink', '#ece5d8');
      set('--dj-card-soft', '#c6beb2');
      set('--dj-card-mute', '#8b847a');
      set('--dj-card-line', 'rgba(218,198,165,.11)');
      set('--dj-card-cel', '#8fb0ad');
      set('--dj-card-gold', '#cca96e');
      set('--dj-card-red', '#cf7d74');
      set('--dj-chop-red-bg', '#7a2e28');
      set('--dj-chop-red-ink', '#f0e4d7');
      set('--dj-chop-red-bd', 'transparent');
      set('--dj-chop-cel-bg', '#26464a');
      set('--dj-chop-cel-ink', '#d2e4e4');
      set('--dj-chop-cel-bd', 'transparent');
      set('--dj-stamp-bg', '#7a2e28');
      set('--dj-stamp-ink', '#f0e4d7');
      set('--dj-stamp-bd', 'transparent');
      set('--dj-stamp-cel-bg', '#26464a');
      set('--dj-stamp-cel-ink', '#d2e4e4');
      set('--dj-stamp-cel-bd', 'transparent');
      set('--dj-subtag-bg', 'rgba(218,198,165,.08)');
      set('--dj-subtag-ink', '#d4b888');
      set('--dj-subtag-bd', 'transparent');
      set('--dj-bar-cel', '#3c6b70');
      set('--dj-bar-red', '#9c3c34');
      set('--dj-bar-grad', 'linear-gradient(180deg,#3c6b70,#9c3c34)');
      set('--dj-bar-grad-rm', 'linear-gradient(180deg,#3c6b70,#b89658)');
      set('--dj-res-bg', 'rgba(255,255,255,.028)');
      set('--dj-res-ink', '#d8cfc2');
      set('--dj-card-gz-bg', 'linear-gradient(155deg,#1a1917 0%,#161513 62%,#131210 100%)');
      set('--dj-card-gz-ink', '#ece5d8');
      set('--dj-card-gz-ring', 'rgba(25,24,22,.85)');
      set('--dj-card-gz-box', 'rgba(255,255,255,.024)');
      set('--dj-card-bt-bg', '#191816');
      set('--dj-cb-me-bg', 'rgba(130,162,159,.11)');
      set('--dj-cb-foe-bg', 'rgba(176,104,96,.12)');
      set('--dj-cb-med-bg', '#191816');
      set('--dj-cb-slash-ink', '#d7bd8a');
      set('--dj-cb-cross-ink', 'rgba(215,189,138,.24)');
      set('--dj-dlg-bg', 'rgba(218,198,165,.055)');
      set('--dj-dlg-shadow', 'none');
      set('--dj-dlg-inline-bg', 'transparent');
      applyNightArtVars(de);
    } else {
      set('--dj-color-scheme', 'only light');
      set('--dj-sc-art-blend', 'multiply');
      set('--dj-sc-art-op', '.76');
      set('--dj-card-art-blend', 'normal');
      set('--dj-card-art-op', '.92');
      set('--dj-card-shadow', '0 10px 28px rgba(20,30,36,.11)');
      set('--dj-sl-art-filter', 'none');
      set('--dj-sl-art-op', '.96');
      set('--dj-emblem-filter', 'none');
      set('--dj-story-bg', 'linear-gradient(180deg,#f9f7f1 0%,#f3eee3 100%)');
      set('--dj-story-ink', '#1b2429');
      set('--dj-story-quote', '#21484c');
      set('--dj-story-shadow', '0 12px 32px rgba(18,26,32,.10), inset 0 1px 0 rgba(255,254,250,.92)');
      set('--dj-card-bg', 'linear-gradient(155deg,#f8f5ec 0%,#efe8da 100%)');
      set('--dj-card-bd', 'rgba(173,138,75,.42)');
      set('--dj-sc-veil', 'linear-gradient(95deg,rgba(249,246,238,.94) 0%,rgba(249,246,238,.80) 52%,rgba(249,246,238,.26) 100%)');
      set('--dj-rm-veil', 'linear-gradient(90deg,rgba(246,241,228,1) 0%,rgba(246,241,228,.86) 20%,rgba(246,241,228,.16) 56%,rgba(246,241,228,0) 100%)');
      set('--dj-sl-veil', 'linear-gradient(96deg,rgba(247,244,236,.90) 0%,rgba(247,244,236,.72) 26%,rgba(247,244,236,.18) 50%,rgba(247,244,236,0) 70%)');
      set('--dj-sl-txt-shadow', '0 1px 8px rgba(247,244,236,.88)');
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
      set('--dj-chop-red-bg', '#a9322c');
      set('--dj-chop-red-ink', '#faf5ea');
      set('--dj-chop-red-bd', 'rgba(255,245,230,.28)');
      set('--dj-chop-cel-bg', '#2a5b60');
      set('--dj-chop-cel-ink', '#faf5ea');
      set('--dj-chop-cel-bd', 'rgba(255,245,230,.24)');
      set('--dj-stamp-bg', 'rgba(169,50,44,.08)');
      set('--dj-stamp-ink', '#a9322c');
      set('--dj-stamp-bd', 'rgba(169,50,44,.55)');
      set('--dj-stamp-cel-bg', 'rgba(42,91,96,.08)');
      set('--dj-stamp-cel-ink', '#2a5b60');
      set('--dj-stamp-cel-bd', 'rgba(42,91,96,.48)');
      set('--dj-subtag-bg', 'rgba(169,50,44,.08)');
      set('--dj-subtag-ink', '#a9322c');
      set('--dj-subtag-bd', 'rgba(169,50,44,.45)');
      set('--dj-bar-cel', '#2a5b60');
      set('--dj-bar-red', '#a9322c');
      set('--dj-bar-grad', 'linear-gradient(180deg,#2a5b60,#a9322c)');
      set('--dj-bar-grad-rm', 'linear-gradient(180deg,#2a5b60,#ad8a4b)');
      set('--dj-res-bg', 'rgba(169,50,44,.07)');
      set('--dj-res-ink', '#a9322c');
      set('--dj-card-gz-bg', 'linear-gradient(155deg,#f5eedb 0%,#ebe0c3 62%,#e3d3ae 100%)');
      set('--dj-card-gz-ink', '#251e16');
      set('--dj-card-gz-ring', 'rgba(245,238,219,.78)');
      set('--dj-card-gz-box', 'rgba(255,252,243,.58)');
      set('--dj-card-bt-bg', '#f6f2e8');
      set('--dj-card-bt-veil', 'linear-gradient(180deg,rgba(247,243,234,.54) 0%,rgba(247,243,234,.86) 55%,rgba(247,243,234,.96) 100%)');
      set('--dj-card-bt-filter', 'none');
      set('--dj-cb-veil', 'linear-gradient(96deg,rgba(249,245,236,.95) 0%,rgba(249,245,236,.82) 48%,rgba(249,245,236,.24) 100%)');
      set('--dj-cb-img-filter', 'none');
      set('--dj-cb-me-bg', 'rgba(42,91,96,.13)');
      set('--dj-cb-foe-bg', 'rgba(165,48,42,.12)');
      set('--dj-cb-med-bg', '#f6f1e6');
      set('--dj-cb-slash-ink', '#222b31');
      set('--dj-cb-cross-ink', 'rgba(34,43,49,.22)');
      set('--dj-dlg-bg', 'rgba(42,91,96,.065)');
      set('--dj-dlg-shadow', 'none');
      set('--dj-dlg-inline-bg', 'transparent');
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
      const nodes = hostDoc.querySelectorAll('.dj-sc-card .dj-sc-date, .custom-dj-sc-card .custom-dj-sc-date');
      nodes.forEach((el) => {
        const oldBadge = el.querySelector('.dj-sc-24h, .custom-dj-sc-24h');
        if (!ui.show24hTime) {
          if (oldBadge) oldBadge.remove();
          return;
        }
        const clone = el.cloneNode(true);
        clone.querySelectorAll('.dj-sc-24h, .custom-dj-sc-24h').forEach((n) => n.remove());
        const baseText = (clone.textContent || '').trim();
        const h24 = extractSceneDate24h(baseText);
        if (!h24) return;
        const label = `（${h24}）`;
        if (oldBadge) {
          if (oldBadge.textContent !== label) oldBadge.textContent = label;
          return;
        }
        const span = hostDoc.createElement('span');
        span.className = 'dj-sc-24h custom-dj-sc-24h';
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
    if (destroyed) return;
    const sheet = $id('djhReaderSheet');
    if (!sheet) return;
    const curFsNum = Math.max(13, Math.min(22, Math.round((parseFloat(ui.storyFs) || 16) * 2) / 2));
    const pvBg = ui.storyTone === 'night' ? '#171e24' : (ui.storyTone === 'warm' ? '#f3e7cc' : '#faf6ec');
    const pvInk = ui.storyTone === 'night' ? '#e4ddd0' : (ui.storyTone === 'warm' ? '#2a2116' : '#1f282e');
    const pvFont = STORY_FONTS[ui.storyFont] || STORY_FONTS.serif;
    const tab = ui.readerTab === 'art' ? 'art' : 'typo';
    const topFonts = FONT_META.slice(0, 2);
    const botFonts = FONT_META.slice(2);
    const cfg = getPortraitRuntimeCfg();
    const stats = countPortraitStats(cfg);

    const typoHtml = `
      <div class="djh-rd-preview" style="background:${pvBg};color:${pvInk};font-family:${pvFont};font-size:${curFsNum}px;line-height:${ui.storyLh};">
        暮雨顺着乌瓦檐角连成细线，滴在青石阶上溅起淡淡水烟。刀剑收鞘，案头一盏热茶正冒着微白清气。
      </div>
      <div class="djh-rd-sec">
        <div class="djh-rd-lbl"><span>卷面皮肤</span><span>正文与面板同步</span></div>
        <div class="djh-rd-tones">
          <button type="button" class="djh-rd-tone ${ui.storyTone === 'paper' ? 'on' : ''}" data-rd-tone="paper"><i class="sw" style="background:#f8f5ec;"></i><span>素宣</span></button>
          <button type="button" class="djh-rd-tone ${ui.storyTone === 'warm' ? 'on' : ''}" data-rd-tone="warm"><i class="sw" style="background:#ebd8b2;"></i><span>暖笺</span></button>
          <button type="button" class="djh-rd-tone ${ui.storyTone === 'night' ? 'on' : ''}" data-rd-tone="night"><i class="sw" style="background:#151c22;"></i><span>玄墨</span></button>
        </div>
        ${(() => {
          if (ui.storyTone !== 'night') return '';
          const nc = getNightArtCfg();
          return `
          <div class="djh-rd-night-box">
            <div class="djh-rd-night-top">
              <span>玄墨卡图氛围</span>
              <div class="djh-rd-night-acts">
                <button type="button" class="djh-rd-mini-btn" id="djhNightSlToggle">${ui.nightArtExpanded ? '收起滑杆 ▴' : '精调滑杆 ▾'}</button>
                <button type="button" class="djh-rd-mini-btn" id="djhNightReset">恢复默认</button>
              </div>
            </div>
            <div class="djh-rd-seg">
              ${Object.entries(NIGHT_ART_PRESETS).map(([k, p]) => `<button type="button" class="${nc.preset === k ? 'on' : ''}" data-rd-nart="${k}">${p.label}</button>`).join('')}
            </div>
            ${ui.nightArtExpanded ? `
            <div class="djh-rd-sliders">
              <label class="djh-rd-slrow"><span>配图亮度</span><input type="range" min="25" max="130" value="${nc.bri}" data-rd-nsl="bri"><span class="val" data-rd-nval="bri">${nc.bri}%</span></label>
              <label class="djh-rd-slrow"><span>显隐透明</span><input type="range" min="15" max="100" value="${nc.op}" data-rd-nsl="op"><span class="val" data-rd-nval="op">${nc.op}%</span></label>
              <label class="djh-rd-slrow"><span>画面对比</span><input type="range" min="80" max="150" value="${nc.con}" data-rd-nsl="con"><span class="val" data-rd-nval="con">${nc.con}%</span></label>
              <label class="djh-rd-slrow"><span>暖褐氛围</span><input type="range" min="0" max="60" value="${nc.sep}" data-rd-nsl="sep"><span class="val" data-rd-nval="sep">${nc.sep}%</span></label>
              <label class="djh-rd-slrow"><span>色彩饱和</span><input type="range" min="0" max="130" value="${nc.sat}" data-rd-nsl="sat"><span class="val" data-rd-nval="sat">${nc.sat}%</span></label>
              <label class="djh-rd-slrow"><span>保色反相</span><input type="range" min="0" max="100" value="${nc.inv}" data-rd-nsl="inv"><span class="val" data-rd-nval="inv">${nc.inv}%</span></label>
            </div>` : ''}
          </div>`;
        })()}
      </div>
      <div class="djh-rd-sec">
        <div class="djh-rd-lbl"><span>正文字体</span><span>云端自动加载</span></div>
        <div class="djh-rd-fonts-top">
          ${topFonts.map(([k, lbl, sub]) => `<button type="button" class="djh-rd-fbtn ${ui.storyFont === k ? 'on' : ''}" data-rd-font="${k}" style="font-family:${STORY_FONTS[k]};"><b>${lbl}</b><span>${sub}</span></button>`).join('')}
        </div>
        <div class="djh-rd-fonts-bot">
          ${botFonts.map(([k, lbl]) => `<button type="button" class="djh-rd-fbtn compact ${ui.storyFont === k ? 'on' : ''}" data-rd-font="${k}" style="font-family:${STORY_FONTS[k]};"><b>${lbl}</b></button>`).join('')}
        </div>
      </div>
      <div class="djh-rd-sec">
        <div class="djh-rd-split">
          <div>
            <div class="djh-rd-lbl"><span>字号</span></div>
            <div class="djh-rd-stepper">
              <button type="button" data-rd-fs-delta="-1" aria-label="减小字号">−</button>
              <span>${curFsNum} px</span>
              <button type="button" data-rd-fs-delta="1" aria-label="增大字号">+</button>
            </div>
          </div>
          <div>
            <div class="djh-rd-lbl"><span>行距</span></div>
            <div class="djh-rd-seg">
              ${[['1.75', '紧凑'], ['1.95', '舒展'], ['2.2', '宽松']].map(([v, l]) => `<button type="button" class="${ui.storyLh === v ? 'on' : ''}" data-rd-lh="${v}">${l}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const pNameRd = getCurrentPlayerName() || '主角';
    const pAvaRd = resolveCustomAvatar(pNameRd, pNameRd, true);
    const customMapRd = readCustomAvatars();
    const extraCustomKeys = Object.keys(customMapRd).filter(k => k !== PLAYER_AVATAR_KEY && k !== pNameRd && customMapRd[k] && customMapRd[k].src);

    const artHtml = `
      <div class="djh-rd-ava-card">
        <div class="djh-rd-ava-row">
          <div class="djh-rd-ava-thumb">
            ${pAvaRd.src ? `<img src="${esc(pAvaRd.src)}" alt="${esc(pNameRd)}">` : `<b>${esc(extractFallbackGlyph(pNameRd))}</b>`}
          </div>
          <div class="djh-rd-ava-info">
            <strong>自机主角 · ${esc(pNameRd)}</strong>
            <span>${esc(pAvaRd.sourceLabel)} · 点击正文主角头像也可直接更换</span>
          </div>
          <button type="button" class="djh-btn primary" id="djhRdEditPlayerAva">更换头像</button>
        </div>
        <div class="djh-rd-ava-chips">
          ${extraCustomKeys.map(k => `<button type="button" class="djh-rd-ava-chip" data-rd-ava-key="${esc(k)}" title="编辑或恢复「${esc(k)}」自定义头像"><img src="${esc(customMapRd[k].src)}" alt=""><span>${esc(k)}</span></button>`).join('')}
          <button type="button" class="djh-rd-ava-chip add" id="djhRdAddCharAva">+ 为其他角色设头像</button>
        </div>
      </div>
      <div class="djh-rd-list">
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">正文丹青</div>
            <div class="djh-rd-item-sub">完整每段显像 · 简约同楼续言收束 · 关闭仅留卷首</div>
          </div>
          <div class="djh-rd-seg" style="width:168px;flex-shrink:0;">
            <button type="button" class="${ui.storyArtMode === 'full' ? 'on' : ''}" data-rd-art="full">完整</button>
            <button type="button" class="${ui.storyArtMode === 'compact' ? 'on' : ''}" data-rd-art="compact">简约</button>
            <button type="button" class="${ui.storyArtMode === 'off' ? 'on' : ''}" data-rd-art="off">关闭</button>
          </div>
        </div>
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">对白头像版式</div>
            <div class="djh-rd-item-sub">标准（手机顶置全宽防挤字）· 紧凑并排 · 大像并排</div>
          </div>
          <div class="djh-rd-seg" style="width:168px;flex-shrink:0;">
            <button type="button" class="${ui.avatarLayout === 'standard' ? 'on' : ''}" data-rd-avlayout="standard">标准</button>
            <button type="button" class="${ui.avatarLayout === 'compact' ? 'on' : ''}" data-rd-avlayout="compact">紧凑</button>
            <button type="button" class="${ui.avatarLayout === 'large' ? 'on' : ''}" data-rd-avlayout="large">大像</button>
          </div>
        </div>
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">丹青画库版本</div>
            <div class="djh-rd-item-sub">新版高清 R2 或旧版经典立绘（仅换团扇/赏画窗，不改正文方像）</div>
          </div>
          <div class="djh-rd-seg" style="width:144px;flex-shrink:0;">
            <button type="button" class="${ui.portraitPack !== 'legacy' ? 'on' : ''}" data-rd-pack="v2">新版</button>
            <button type="button" class="${ui.portraitPack === 'legacy' ? 'on' : ''}" data-rd-pack="legacy">旧版</button>
          </div>
        </div>
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">在场人物团扇</div>
            <div class="djh-rd-item-sub">右侧悬浮展示当前在场人物近景</div>
          </div>
          <button type="button" class="djh-rd-switch ${ui.fanEnabled ? 'on' : ''}" id="djhSwFan" aria-label="切换在场人物团扇"></button>
        </div>
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">表头 24 小时注记</div>
            <div class="djh-rd-item-sub">仅于时空表头附注如 16:30，不改正文</div>
          </div>
          <button type="button" class="djh-rd-switch ${ui.show24hTime ? 'on' : ''}" id="djhSw24h" aria-label="切换24小时注记"></button>
        </div>
        <div class="djh-rd-item">
          <div class="djh-rd-item-meta">
            <div class="djh-rd-item-title">私密秘卷（18+）</div>
            <div class="djh-rd-item-sub">默认开启：达到「定情 / 结发」或好感 ≥ 150 后，点人物赏画即可切看秘卷</div>
          </div>
          <button type="button" class="djh-rd-switch red ${ui.nsfwEnabled ? 'on' : ''}" id="djhSwNsfw" aria-label="切换私密秘卷"></button>
        </div>
      </div>
      <div class="djh-rd-tools">
        <button type="button" class="djh-rd-tool" id="djhCgShuffleBtn">↻ 随机换一轮丹青</button>
        <button type="button" class="djh-rd-tool ${ui.trimPending ? 'red' : ''}" id="djhTrimArchiveBtn">${ui.trimPending ? '再点确认清理旧快照' : '岁录瘦身（30楼前）'}</button>
      </div>
      <div class="djh-rd-note">${esc(ui.trimStatusMsg || ui.cgStatusMsg || `丹青画卷已收录 ${stats.charCount} 位人物 · 点击正文任意小像皆可展开全卷赏画`)}</div>
    `;

    sheet.innerHTML = `
      <div class="djh-rd-head">
        <h3>卷面与丹青调校</h3>
        <button type="button" class="djh-btn" id="djhReaderClose">完成</button>
      </div>
      <div class="djh-rd-tabs">
        <button type="button" class="djh-rd-tab ${tab === 'typo' ? 'on' : ''}" data-rd-tab="typo">卷面排版</button>
        <button type="button" class="djh-rd-tab ${tab === 'art' ? 'on' : ''}" data-rd-tab="art">丹青与岁录</button>
      </div>
      ${tab === 'typo' ? typoHtml : artHtml}
    `;

    const cls = $id('djhReaderClose');
    if (cls) cls.addEventListener('click', () => $id('djhReaderBack').classList.remove('open'));
    sheet.querySelectorAll('[data-rd-tab]').forEach(b => b.addEventListener('click', () => {
      ui.readerTab = b.dataset.rdTab === 'art' ? 'art' : 'typo';
      renderReaderSheet();
    }));
    sheet.querySelectorAll('[data-rd-font]').forEach(b => b.addEventListener('click', () => { ui.storyFont = b.dataset.rdFont; applyStoryPrefs(); renderReaderSheet(); }));
    sheet.querySelectorAll('[data-rd-fs-delta]').forEach(b => b.addEventListener('click', () => {
      const next = Math.max(13, Math.min(22, (parseFloat(ui.storyFs) || 16) + Number(b.dataset.rdFsDelta)));
      ui.storyFs = `${next}px`;
      applyStoryPrefs();
      renderReaderSheet();
    }));
    sheet.querySelectorAll('[data-rd-lh]').forEach(b => b.addEventListener('click', () => { ui.storyLh = b.dataset.rdLh; applyStoryPrefs(); renderReaderSheet(); }));
    sheet.querySelectorAll('[data-rd-tone]').forEach(b => b.addEventListener('click', () => { ui.storyTone = b.dataset.rdTone; applyStoryPrefs(); render(); renderReaderSheet(); }));
    sheet.querySelectorAll('[data-rd-nart]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.rdNart;
      const p = NIGHT_ART_PRESETS[k];
      if (!p) return;
      ui.nightArt = { preset: k, inv: p.inv, bri: p.bri, con: p.con, sat: p.sat, sep: p.sep, op: p.op };
      applyNightArtVars();
      renderReaderSheet();
    }));
    const nSlTog = $id('djhNightSlToggle');
    if (nSlTog) nSlTog.addEventListener('click', () => {
      ui.nightArtExpanded = !ui.nightArtExpanded;
      renderReaderSheet();
    });
    const nReset = $id('djhNightReset');
    if (nReset) nReset.addEventListener('click', () => {
      const p = NIGHT_ART_PRESETS.candle;
      ui.nightArt = { preset: 'candle', inv: p.inv, bri: p.bri, con: p.con, sat: p.sat, sep: p.sep, op: p.op };
      applyNightArtVars();
      renderReaderSheet();
    });
    sheet.querySelectorAll('[data-rd-nsl]').forEach(inp => inp.addEventListener('input', () => {
      const key = inp.dataset.rdNsl;
      const val = Number(inp.value);
      if (!key || !Number.isFinite(val)) return;
      const cfg = getNightArtCfg();
      cfg[key] = val;
      cfg.preset = 'custom';
      ui.nightArt = cfg;
      applyNightArtVars();
      const vEl = sheet.querySelector(`[data-rd-nval="${key}"]`);
      if (vEl) vEl.textContent = `${val}%`;
      sheet.querySelectorAll('[data-rd-nart]').forEach(btn => btn.classList.remove('on'));
    }));
    sheet.querySelectorAll('[data-rd-art]').forEach(b => b.addEventListener('click', () => {
      ui.storyArtMode = b.dataset.rdArt || 'full';
      try { localStorage.setItem('djqln_story_art_mode', ui.storyArtMode); } catch (_) {}
      enhanceStoryScrollPortraits(true);
      renderReaderSheet();
    }));
    sheet.querySelectorAll('[data-rd-avlayout]').forEach(b => b.addEventListener('click', () => {
      ui.avatarLayout = ['standard', 'compact', 'large'].includes(b.dataset.rdAvlayout) ? b.dataset.rdAvlayout : 'standard';
      try { localStorage.setItem('djqln_avatar_layout', ui.avatarLayout); } catch (_) {}
      applyStoryPrefs();
      renderReaderSheet();
    }));
    sheet.querySelectorAll('[data-rd-pack]').forEach(b => b.addEventListener('click', () => {
      switchPortraitPack(b.dataset.rdPack === 'legacy' ? 'legacy' : 'v2');
    }));
    const swFan = $id('djhSwFan');
    if (swFan) swFan.addEventListener('click', () => {
      ui.fanEnabled = !ui.fanEnabled;
      try { localStorage.setItem('djqln_fan_enabled', ui.fanEnabled ? '1' : '0'); } catch (_) {}
      syncFanDock(ui.stat || {});
      renderReaderSheet();
    });
    const editPAva = $id('djhRdEditPlayerAva');
    if (editPAva) editPAva.addEventListener('click', () => openAvatarModal({ key: PLAYER_AVATAR_KEY, label: pNameRd, isPlayer: true }));
    const addCharAva = $id('djhRdAddCharAva');
    if (addCharAva) addCharAva.addEventListener('click', () => openAvatarModal({ key: '', label: '', isPlayer: false, allowNameEdit: true }));
    sheet.querySelectorAll('[data-rd-ava-key]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.rdAvaKey;
      if (k) openAvatarModal({ key: k, label: k, isPlayer: false });
    }));
    const sw24h = $id('djhSw24h');
    if (sw24h) sw24h.addEventListener('click', () => {
      ui.show24hTime = !ui.show24hTime;
      applyStoryPrefs();
      renderReaderSheet();
      render();
    });
    const swNsfw = $id('djhSwNsfw');
    if (swNsfw) swNsfw.addEventListener('click', () => {
      ui.nsfwPending = false;
      ui.nsfwEnabled = !ui.nsfwEnabled;
      if (!ui.nsfwEnabled) cgState.nsfwMode.clear();
      try { localStorage.setItem('djqln_nsfw_enabled', ui.nsfwEnabled ? '1' : '0'); } catch (_) {}
      if ($id('djhCgBack') && $id('djhCgBack').classList.contains('open')) renderCgModal();
      render();
      renderReaderSheet();
    });
    const trimBtn = $id('djhTrimArchiveBtn');
    if (trimBtn) {
      trimBtn.addEventListener('click', async () => {
        if (!ui.trimPending) {
          ui.trimPending = true;
          renderReaderSheet();
          setTimeout(() => { if (ui.trimPending) { ui.trimPending = false; renderReaderSheet(); } }, 4500);
          return;
        }
        ui.trimPending = false;
        try {
          const st = hostWin.SillyTavern || window.SillyTavern;
          const ctx = st && typeof st.getContext === 'function' ? st.getContext() : null;
          const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : null;
          const rg = hostWin.DJQLN_RUMOR_GUARD || window.DJQLN_RUMOR_GUARD;
          if (!chat || !rg || typeof rg.compactHistoricalSnapshots !== 'function') {
            ui.trimStatusMsg = '当前为静态预览或酒馆上下文未就绪，请在酒馆正式存档中使用。';
          } else {
            const report = rg.compactHistoricalSnapshots(chat, 30);
            if (report.cleanedFloors > 0 && typeof ctx.saveChat === 'function') {
              await ctx.saveChat();
            }
            const kb = (report.estimatedBytesSaved / 1024).toFixed(1);
            ui.trimStatusMsg = report.cleanedFloors > 0
              ? `瘦身完成：整理 ${report.cleanedFloors} 层旧楼（清理废分页 ${report.freedSwipes} 个，释放约 ${kb} KB）。`
              : `当前共 ${chat.length} 楼，暂无 30 楼前冗余旧快照需要清理。`;
          }
        } catch (err) {
          ui.trimStatusMsg = `岁录瘦身中止：${String(err && err.message || err)}`;
        }
        renderReaderSheet();
      });
    }
    const cgShuffle = $id('djhCgShuffleBtn');
    if (cgShuffle) {
      cgShuffle.addEventListener('click', () => {
        randomizeAllPortraits();
        ui.trimStatusMsg = '';
        ui.cgStatusMsg = '已为全员随机切换新一轮丹青立绘。';
        renderReaderSheet();
      });
    }
  }

  /* ── __DJQLN_LIVE_UPDATER__：卡内安全差分在线热更新（ECDSA-P256 验签 + R2/GitHub 双源容灾 + IndexedDB 自动备份回退 + 永久保护主角入世档案与原聊天）── */
  const liveUpdater = (() => {
    const CFG = (LIVE_UPD_CFG && typeof LIVE_UPD_CFG === 'object') ? LIVE_UPD_CFG : {};
    const BUILD = Number(CFG.build || 0);
    const VERSION = String(CFG.version || '3.1.0');
    const PUB_KEY = String(CFG.publicKeySpki || '');
    const PRODUCT = String(CFG.product || 'djqln-live');
    const SELF_ID = String(CFG.hudScriptId || '');
    const MIRRORS = Array.isArray(CFG.updateMirrors) && CFG.updateMirrors.length ? CFG.updateMirrors : [];
    const CHANNEL_KEY = 'djqln_update_channel_v1';

    function getChannel() {
      try {
        return localStorage.getItem(CHANNEL_KEY) === 'test' ? 'test' : 'stable';
      } catch (_) {
        return 'stable';
      }
    }
    function setChannel(ch) {
      const next = ch === 'test' ? 'test' : 'stable';
      try { localStorage.setItem(CHANNEL_KEY, next); } catch (_) {}
      syncVersionPills();
      return next;
    }
    function channelPrefix(ch) {
      return ch === 'test' ? 'test/' : '';
    }
    function syncVersionPills() {
      const ch = getChannel();
      const label = ch === 'test' ? `v${VERSION} · Test` : `v${VERSION}`;
      const tip = ch === 'test'
        ? '在线热更新中心（当前已开启 Test 抢先测试通道，点击检查或切换回正式版）'
        : '在线热更新中心（正式版通道，点击检查更新或切换 Test 抢先版）';
      ['djhCheckUpdateBtn', 'djhDrCheckUpdateBtn'].forEach(id => {
        const el = $id(id);
        if (!el) return;
        el.textContent = label;
        el.title = tip;
        el.classList.toggle('is-test', ch === 'test');
      });
    }
    const PROTECTED_KEYS = new Set(['id', 'uid', 'enabled', 'disabled', 'disable', 'data', '__proto__', 'prototype', 'constructor']);
    const isProtectedArchive = (comment) => {
      const s = String(comment || '').trim();
      return s === '主角入世档案' || s.startsWith('主角入世档案·');
    };
    const need = (ok, msg) => { if (!ok) throw new Error(msg); };
    const clone = (x) => JSON.parse(JSON.stringify(x));
    const pick = (obj, keys) => Object.fromEntries(keys.filter(k => Object.prototype.hasOwnProperty.call(obj, k)).map(k => [k, obj[k]]));
    const stable = (val) => JSON.stringify(val, (_, v) => (v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]]))
      : v));
    const decodeB64 = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));

    // 纯 JS SHA-256 兜底（供局域网 HTTP 手机访问未开放 crypto.subtle 时做完整性校验）
    function sha256Js(str) {
      const bytes = new TextEncoder().encode(String(str));
      const K = [
        0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
        0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
        0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
        0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
        0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
        0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
        0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
        0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
      ];
      let H0 = 0x6a09e667, H1 = 0xbb67ae85, H2 = 0x3c6ef372, H3 = 0xa54ff53a;
      let H4 = 0x510e527f, H5 = 0x9b05688c, H6 = 0x1f83d9ab, H7 = 0x5be0cd19;
      const bitLen = bytes.length * 8;
      const padLen = ((bytes.length + 9 + 63) >> 6) << 6;
      const buf = new Uint8Array(padLen);
      buf.set(bytes);
      buf[bytes.length] = 0x80;
      const dv = new DataView(buf.buffer);
      dv.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
      dv.setUint32(padLen - 4, bitLen >>> 0, false);
      const W = new Uint32Array(64);
      const rotr = (x, n) => (x >>> n) | (x << (32 - n));
      for (let off = 0; off < padLen; off += 64) {
        for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4, false);
        for (let i = 16; i < 64; i++) {
          const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
          const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
          W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
        }
        let a = H0, b = H1, c = H2, d = H3, e = H4, f = H5, g = H6, h = H7;
        for (let i = 0; i < 64; i++) {
          const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
          const ch = (e & f) ^ (~e & g);
          const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
          const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
          const maj = (a & b) ^ (a & c) ^ (b & c);
          const t2 = (S0 + maj) >>> 0;
          h = g; g = f; f = e; e = (d + t1) >>> 0;
          d = c; c = b; b = a; a = (t1 + t2) >>> 0;
        }
        H0 = (H0 + a) >>> 0; H1 = (H1 + b) >>> 0; H2 = (H2 + c) >>> 0; H3 = (H3 + d) >>> 0;
        H4 = (H4 + e) >>> 0; H5 = (H5 + f) >>> 0; H6 = (H6 + g) >>> 0; H7 = (H7 + h) >>> 0;
      }
      return [H0, H1, H2, H3, H4, H5, H6, H7].map(n => n.toString(16).padStart(8, '0')).join('');
    }
    async function sha256(str) {
      if (hostWin.crypto && hostWin.crypto.subtle) {
        const digest = await hostWin.crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(str)));
        return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
      }
      return sha256Js(str);
    }

    function getStCtx() {
      const st = hostWin.SillyTavern || window.SillyTavern;
      return st && typeof st.getContext === 'function' ? st.getContext() : null;
    }
    function getCurAvatar(ctx) {
      if (!ctx) return '';
      if (ctx.characterId != null && Array.isArray(ctx.characters) && ctx.characters[ctx.characterId]) {
        return String(ctx.characters[ctx.characterId].avatar || '');
      }
      return '';
    }
    function getCurChatId(ctx) {
      if (!ctx) return '';
      if (typeof ctx.getCurrentChatId === 'function') return String(ctx.getCurrentChatId() || '');
      return String(ctx.chatId || '');
    }
    function guardState(sess) {
      const ctx = getStCtx();
      need(ctx && !destroyed, '当前为离线预览或酒馆上下文未就绪，请在正式 SillyTavern 中使用在线更新。');
      need(!ctx.groupId, '请切回单人聊天后再执行在线更新，暂不支持群聊内直接更新。');
      need(sess.avatar && getCurAvatar(ctx) === sess.avatar && sess.chatId === getCurChatId(ctx), '请保持在当前《刀剑遣流年》单人聊天中，勿中途切换角色或聊天。');
      const busy = (typeof ctx.isGenerating === 'function' && ctx.isGenerating())
        || Boolean(hostDoc.querySelector('#stop_but') && hostDoc.querySelector('#stop_but').getClientRects().length)
        || Boolean(hostDoc.querySelector('#chat .edit_textarea'));
      need(!busy, '请等待当前对话生成或消息编辑结束后再操作。');
      return ctx;
    }
    async function stApi(path, body) {
      const ctx = getStCtx();
      const headers = ctx && typeof ctx.getRequestHeaders === 'function' ? ctx.getRequestHeaders() : null;
      need(headers, '当前酒馆未提供原生请求头接口。');
      const r = await hostWin.fetch('/api/' + path, {
        method: 'POST',
        headers,
        credentials: 'same-origin',
        body: JSON.stringify(body),
      });
      need(r.ok, `酒馆接口 /api/${path} 返回异常（HTTP ${r.status}）`);
      return path.endsWith('/get') ? r.json() : null;
    }
    async function downloadFromMirrors(file, maxBytes, bustCache, onProgress, expectedBytes) {
      need(MIRRORS.length > 0, '未配置在线更新源地址。');
      let lastErr = '';
      for (const base of MIRRORS) {
        const cleanBase = String(base || '').replace(/\/+$/, '') + '/';
        const qs = bustCache ? `?t=${Date.now()}` : '';
        try {
          const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
          const timer = ctrl ? setTimeout(() => ctrl.abort(), 30000) : null;
          let r;
          try {
            r = await hostWin.fetch(cleanBase + file + qs, {
              credentials: 'omit',
              referrerPolicy: 'no-referrer',
              cache: 'no-store',
              signal: ctrl ? ctrl.signal : undefined,
            });
          } finally {
            if (timer) clearTimeout(timer);
          }
          if (r.status === 404) { lastErr = '404'; continue; }
          if (!r.ok) { lastErr = `HTTP ${r.status}`; continue; }
          let txt = '';
          const totalBytes = Number(r.headers && r.headers.get && r.headers.get('content-length')) || Number(expectedBytes) || 0;
          if (typeof onProgress === 'function' && r.body && typeof r.body.getReader === 'function' && typeof TextDecoder === 'function') {
            const reader = r.body.getReader();
            const decoder = new TextDecoder('utf-8');
            const chunks = [];
            let loaded = 0;
            let lastEmit = 0;
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              if (value && value.byteLength) {
                loaded += value.byteLength;
                need(loaded <= maxBytes, '下载文件体积超出安全上限，已中止。');
                chunks.push(decoder.decode(value, { stream: true }));
                const now = Date.now();
                if (now - lastEmit >= 80 || (totalBytes > 0 && loaded >= totalBytes)) {
                  lastEmit = now;
                  try { onProgress(loaded, totalBytes, cleanBase); } catch (_) {}
                }
              }
            }
            chunks.push(decoder.decode());
            txt = chunks.join('');
            try { onProgress(loaded || txt.length, totalBytes || loaded || txt.length, cleanBase); } catch (_) {}
          } else {
            txt = await r.text();
            if (typeof onProgress === 'function') {
              try { onProgress(txt.length, totalBytes || txt.length, cleanBase); } catch (_) {}
            }
          }
          need(txt.length <= maxBytes, '下载文件体积超出安全上限，已中止。');
          return { text: txt, source: cleanBase };
        } catch (e) {
          lastErr = String((e && e.message) || e);
        }
      }
      if (lastErr === '404') {
        const err404 = new Error('NOT_FOUND_404');
        err404.code = 404;
        throw err404;
      }
      throw new Error(`暂时连不上更新源（R2 与 GitHub 镜像均不可达：${lastErr || '网络超时'}），请稍后重试。`);
    }
    async function checkRemoteManifest(channel) {
      const ch = channel === 'test' ? 'test' : 'stable';
      need(BUILD > 0 && PUB_KEY, '当前角色卡未配置有效的在线更新批次号或公钥。');
      let dl;
      try {
        dl = await downloadFromMirrors(`${channelPrefix(ch)}${BUILD}.json`, 65536, true);
      } catch (e) {
        if (e && (e.code === 404 || e.message === 'NOT_FOUND_404')) {
          if (ch === 'test') {
            throw new Error('当前 Test 抢先通道暂无高于您当前版本的测试包；作者发布新测试包后点此即可抢先体验。');
          }
          throw new Error('当前正式版通道暂无高于您当前批次的更新包（若您正在使用 Test 抢先版，可等下次正式版发布后自动无缝回归，或点下方「恢复备份」一键退回）。');
        }
        throw e;
      }
      const { text, source } = dl;
      const parsed = JSON.parse(text);
      need(parsed && typeof parsed.payload === 'string' && typeof parsed.signature === 'string', '更新清单格式异常。');
      let sigVerified = false;
      if (hostWin.crypto && hostWin.crypto.subtle) {
        const key = await hostWin.crypto.subtle.importKey('spki', decodeB64(PUB_KEY), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
        const ok = await hostWin.crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, decodeB64(parsed.signature), new TextEncoder().encode(parsed.payload));
        need(ok, '官方数字签名校验未通过，已取消更新！');
        sigVerified = true;
      }
      const m = JSON.parse(parsed.payload);
      const manifestCh = m && m.channel ? String(m.channel) : 'stable';
      need(
        m && m.product === PRODUCT && m.key === PUB_KEY && manifestCh === ch && Number(m.from) === BUILD
        && Number.isSafeInteger(m.to) && m.to >= BUILD && /^[0-9a-f]{64}$/.test(String(m.sha256 || '')),
        '更新清单与当前角色卡批次或通道不匹配，已取消。'
      );
      return { manifest: m, source, sigVerified, channel: ch };
    }
    async function idbBackup(key, value) {
      const db = await new Promise((resolve, reject) => {
        const req = hostWin.indexedDB.open('DJQLN-Live-Update-v1', 1);
        req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('rollback')) req.result.createObjectStore('rollback'); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(new Error('无法打开浏览器本地回退备份库'));
      });
      try {
        return await new Promise((resolve, reject) => {
          const mode = value === undefined ? 'readonly' : 'readwrite';
          const tx = db.transaction('rollback', mode);
          const os = tx.objectStore('rollback');
          const req = value === undefined ? os.get(key) : (value === null ? os.delete(key) : os.put(value, key));
          tx.oncomplete = () => resolve(req.result);
          tx.onabort = () => reject(new Error('写入回退备份失败，请检查浏览器存储空间'));
          tx.onerror = () => reject(new Error('读写回退备份失败'));
        });
      } finally {
        db.close();
      }
    }
    async function readLocalSnapshot(sess) {
      const ctx = guardState(sess);
      const obj = await stApi('characters/get', { avatar_url: sess.avatar });
      const d = obj && obj.data ? obj.data : {};
      const e = d.extensions || {};
      const w = String(e.world || '');
      const thScripts = e.tavern_helper && Array.isArray(e.tavern_helper.scripts) ? e.tavern_helper.scripts : [];
      need(obj.avatar === sess.avatar && (!SELF_ID || thScripts.some(x => x && x.id === SELF_ID)), '当前卡片并非《刀剑遣流年》官方卡，已中止。');
      const card = {
        character_version: String(d.character_version || VERSION),
        extensions: {
          regex_scripts: Array.isArray(e.regex_scripts) ? e.regex_scripts : [],
          tavern_helper: { scripts: thScripts },
        },
        character_book: { entries: (d.character_book && Array.isArray(d.character_book.entries)) ? d.character_book.entries : [] },
      };
      need(card.character_book.entries.length > 0, '未读取到卡内世界书条目。');
      if (w) {
        const sharedBy = (ctx.characters || []).find(c => c && c.avatar !== sess.avatar && c.data && c.data.extensions && c.data.extensions.world === w);
        need(!sharedBy, `世界书「${w}」同时被其他角色（${sharedBy ? sharedBy.name : ''}）共用，为防误改请先单独绑定。`);
      }
      const book = w ? await stApi('worldinfo/get', { name: w }) : null;
      need(!w || (book && book.entries && typeof book.entries === 'object'), `绑定的外部世界书「${w}」读取失败。`);
      return { avatar: sess.avatar, w, card, book };
    }
    async function planTargetSnapshot(original, manifest, conflictMode, channel, onStep) {
      const ch = channel === 'test' ? 'test' : 'stable';
      const emit = typeof onStep === 'function' ? onStep : () => {};
      const expectedBytes = Number(manifest && manifest.patchSize) || 0;
      const fmtSz = (n) => n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
      emit(1, 16, '正在连接镜像下载增量差分补丁…');
      const { text, source } = await downloadFromMirrors(
        `${channelPrefix(ch)}${BUILD}-${manifest.to}.json`,
        32 * 1024 * 1024,
        false,
        (loaded, total) => {
          const ratio = total > 0 ? Math.min(1, loaded / total) : 0.5;
          const pct = Math.round(16 + ratio * 42);
          const szTxt = total > 0 ? `${fmtSz(loaded)} / ${fmtSz(total)}` : fmtSz(loaded);
          emit(1, pct, `正在下载增量差分补丁（${szTxt}）…`);
        },
        expectedBytes
      );
      const srcName = source && source.includes('kdns.fr') ? 'R2 主源' : '镜像源';
      emit(2, 60, `补丁下载完成（${srcName}），正在核对 SHA-256 完整性…`);
      need(await sha256(text) === manifest.sha256, '补丁文件 SHA-256 校验失败，可能传输损坏，已中止。');
      const ops = JSON.parse(text);
      need(Array.isArray(ops) && ops.length > 0, '补丁包内容为空。');
      emit(2, 66, `完整性校验通过，正在合入 ${ops.length} 处改动并保护个人档案…`);
      const next = clone(original);
      const conflicts = [];

      for (const op of ops) {
        if (!op || typeof op !== 'object') continue;
        if (op.kind === 'meta') {
          if (op.value && typeof op.value.character_version === 'string') next.card.character_version = op.value.character_version;
          continue;
        }
        if (op.kind === 'world' && !next.book) continue;
        if ((op.kind === 'entries' || op.kind === 'world') && isProtectedArchive(op.comment)) continue;

        const isWorld = op.kind === 'world';
        const keyField = (op.kind === 'scripts' || op.kind === 'regex') ? 'id' : 'comment';
        const targetKey = String(op[keyField] || '');
        let list = null;
        if (op.kind === 'scripts') list = next.card.extensions.tavern_helper.scripts;
        else if (op.kind === 'regex') list = next.card.extensions.regex_scripts;
        else if (op.kind === 'entries') list = next.card.character_book.entries;
        else if (op.kind === 'world') list = next.book.entries;
        need(list, `不支持的更新区块：${op.kind}`);

        const rows = Array.isArray(list) ? list.map((r, i) => [i, r]) : Object.entries(list);
        const hits = rows.filter(([, r]) => r && String(r[keyField] || '') === targetKey);

        if (op.op === 'delete') {
          if (!hits.length) continue;
          const [slot, row] = hits[0];
          const checkKeys = Object.keys(row).filter(k => !PROTECTED_KEYS.has(k));
          const curH = await sha256(stable(pick(row, checkKeys)));
          if (op.before && curH !== op.before && conflictMode !== 'force') {
            if (conflictMode === 'skip') continue;
            conflicts.push(row.comment || row.name || row.scriptName || targetKey);
            continue;
          }
          if (Array.isArray(list)) list.splice(slot, 1);
          else delete list[slot];
          continue;
        }

        if (op.before === null) {
          if (hits.length > 0) {
            const row = hits[0][1];
            const cmpKeys = Object.keys(op.value || {}).filter(k => !PROTECTED_KEYS.has(k));
            if (stable(pick(row, cmpKeys)) !== stable(pick(op.value || {}, cmpKeys))) {
              if (conflictMode === 'force') Object.assign(row, pick(op.value, cmpKeys));
              else if (conflictMode !== 'skip') conflicts.push(row.comment || row.name || row.scriptName || targetKey);
            }
            continue;
          }
          const fresh = clone(op.value);
          if (op.kind === 'entries') {
            const maxId = list.reduce((m, x) => Math.max(m, Number.isFinite(Number(x && x.id)) ? Number(x.id) : -1), -1);
            fresh.id = maxId + 1;
            list.push(fresh);
          } else if (isWorld) {
            const maxUid = Object.values(list).reduce((m, x) => Math.max(m, Number.isFinite(Number(x && x.uid)) ? Number(x.uid) : -1), -1);
            const nextUid = maxUid + 1;
            fresh.uid = nextUid;
            list[String(nextUid)] = fresh;
          } else {
            list.push(fresh);
          }
        } else {
          if (hits.length !== 1) {
            if (hits.length === 0 && conflictMode === 'force' && op.value && typeof op.value === 'object' && (op.value.comment || op.value.scriptName || op.value.name)) {
              const fresh = clone(op.value);
              if (Array.isArray(list)) {
                list.push(fresh);
              } else if (isWorld) {
                const maxUid = Object.values(list).reduce((m, x) => Math.max(m, Number.isFinite(Number(x && x.uid)) ? Number(x.uid) : -1), -1);
                const nextUid = maxUid + 1;
                fresh.uid = nextUid;
                list[String(nextUid)] = fresh;
              }
              continue;
            }
            if (conflictMode === 'skip' || conflictMode === 'force') continue;
            conflicts.push(targetKey);
            continue;
          }
          const row = hits[0][1];
          const keys = Object.keys(op.value || {});
          need(!keys.some(k => PROTECTED_KEYS.has(k)), `补丁包含受保护字段，已拒绝：${targetKey}`);
          const curSub = stable(pick(row, keys));
          const newSub = stable(op.value);
          if (curSub !== newSub) {
            const curH = await sha256(curSub);
            if (curH !== op.before && conflictMode !== 'force') {
              if (conflictMode === 'skip') continue;
              conflicts.push(row.comment || row.name || row.scriptName || targetKey);
              continue;
            }
            Object.assign(row, clone(op.value));
          }
        }
      }

      if (conflicts.length && conflictMode === 'ask') {
        const err = new Error('LOCAL_CONFLICT');
        err.conflicts = Array.from(new Set(conflicts));
        throw err;
      }

      // 防变砖校验：确认目标新版仍保留在线更新入口与同一作者公钥
      emit(2, 74, '正在执行新版防变砖校验与个人档案护盾核验…');
      const hudNew = next.card.extensions.tavern_helper.scripts.find(x => x && (SELF_ID ? x.id === SELF_ID : x.name === '10 · 流年匣宋韵状态栏'));
      need(hudNew && hudNew.content && hudNew.content.includes('__DJQLN_LIVE_UPDATER__') && hudNew.content.includes(PUB_KEY) && hudNew.content.includes(`"build":${manifest.to}`), '新版脚本缺少后续更新入口校验，为防变砖已中止安装。');
      return { target: next, skippedCount: conflictMode === 'skip' ? conflicts.length : 0 };
    }
    async function saveSnapshot(sess, fromSnap, toSnap, onPhase) {
      const emit = typeof onPhase === 'function' ? onPhase : () => {};
      guardState(sess);
      if (toSnap.w && stable(fromSnap.book) !== stable(toSnap.book)) {
        emit(88, '正在写入绑定的外部世界书…');
        await stApi('worldinfo/edit', { name: toSnap.w, data: toSnap.book });
      }
      if (stable(fromSnap.card) !== stable(toSnap.card)) {
        emit(93, '正在写入角色卡脚本、正则与内嵌世界书…');
        await stApi('characters/merge-attributes', { avatar: sess.avatar, data: toSnap.card });
      }
      emit(97, '正在回读核对写入一致性…');
      const verify = await readLocalSnapshot(sess);
      need(stable(verify.card) === stable(toSnap.card) && (!toSnap.w || stable(verify.book) === stable(toSnap.book)), '写入后核对未通过，正在尝试回滚。');
    }

    let writing = false;
    let seq = 0;

    function renderModal(title, bodyLines, btns, toneNote, opts = {}) {
      const sheet = $id('djhUpdSheet');
      if (!sheet) return;
      const ch = getChannel();
      const showChannelBar = opts.showChannelBar !== false;
      const chBarHtml = showChannelBar ? `
        <div class="djh-upd-ch-row">
          <span class="djh-upd-ch-lbl">更新通道</span>
          <div class="djh-upd-ch-seg">
            <button type="button" class="djh-upd-ch-btn ${ch === 'stable' ? 'on' : ''}" data-upd-ch="stable" ${writing ? 'disabled' : ''}>正式版</button>
            <button type="button" class="djh-upd-ch-btn ${ch === 'test' ? 'on is-test' : ''}" data-upd-ch="test" ${writing ? 'disabled' : ''}>Test 抢先版</button>
          </div>
        </div>
      ` : '';
      const progressHtml = opts.progress ? (() => {
        const pg = opts.progress;
        const steps = Array.isArray(pg.steps) ? pg.steps : [];
        const cur = Number.isFinite(pg.stepIdx) ? pg.stepIdx : 0;
        const pct = Math.max(0, Math.min(100, Math.round(Number(pg.pct) || 0)));
        const indet = Boolean(pg.indeterminate);
        return `
          <div class="djh-upd-prog" id="djhUpdProg">
            <div class="djh-upd-prog-top">
              <span class="djh-upd-prog-lbl" id="djhUpdProgLbl">${esc(pg.label || (steps[cur] || '正在处理…'))}</span>
              <span class="djh-upd-prog-pct" id="djhUpdProgPct">${indet ? '连接中' : `${pct}%`}</span>
            </div>
            <div class="djh-upd-track">
              <div class="djh-upd-fill ${indet ? 'indet' : ''}" id="djhUpdProgFill" style="${indet ? '' : `width:${pct}%;`}"></div>
            </div>
            <div class="djh-upd-prog-detail" id="djhUpdProgDetail">${esc(pg.detail || '')}</div>
            ${steps.length ? `<div class="djh-upd-steps" id="djhUpdSteps">${steps.map((st, idx) => {
              const cls = idx < cur ? 'done' : (idx === cur ? 'active' : '');
              const mark = idx < cur ? '✓' : String(idx + 1);
              return `<div class="djh-upd-step ${cls}" data-upd-step="${idx}"><span class="djh-upd-step-dot">${mark}</span><span>${esc(st)}</span></div>`;
            }).join('')}</div>` : ''}
          </div>
        `;
      })() : '';
      sheet.innerHTML = `
        <div class="djh-ava-head">
          <h3>${esc(title)}</h3>
          <span style="display:inline-flex;align-items:center;gap:6px;">
            <button type="button" class="djh-tbtn" id="djhUpdOpenGuide" style="padding:2px 8px;font-size:10.5px;">入世须知</button>
            <span class="djh-ver-pill" style="cursor:default;">v${esc(VERSION)} · ${BUILD}${ch === 'test' ? ' · Test' : ''}</span>
          </span>
        </div>
        ${chBarHtml}
        ${progressHtml}
        ${bodyLines ? `<div style="font-size:13px;line-height:1.85;color:var(--f-ink);white-space:pre-wrap;word-break:break-word;">${esc(bodyLines)}</div>` : ''}
        ${toneNote ? `<div class="djh-note-bar" style="margin:0;padding:8px 0;font-size:11.5px;">${esc(toneNote)}</div>` : ''}
        <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--f-line);" id="djhUpdBtns"></div>
      `;
      if (showChannelBar) {
        sheet.querySelectorAll('[data-upd-ch]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (writing) return;
            const targetCh = btn.dataset.updCh === 'test' ? 'test' : 'stable';
            if (targetCh === getChannel()) return;
            setChannel(targetCh);
            open();
          });
        });
      }
      const guideBtn = $id('djhUpdOpenGuide');
      if (guideBtn) {
        guideBtn.addEventListener('click', () => {
          if (writing) return;
          closeModal();
          openOnboardGuide(true);
        });
      }
      const box = $id('djhUpdBtns');
      if (box) {
        btns.forEach(b => {
          const el = hostDoc.createElement('button');
          el.type = 'button';
          el.className = 'djh-tbtn' + (b.primary ? ' gold' : '') + (b.red ? ' seal' : '');
          el.textContent = b.label;
          el.addEventListener('click', b.onClick);
          box.appendChild(el);
        });
      }
    }

    function closeModal() {
      if (writing) return;
      seq++;
      const bk = $id('djhUpdBack');
      if (bk) bk.classList.remove('open');
    }

    function updateProgressDom(steps, stepIdx, pct, detail) {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      const lbl = $id('djhUpdProgLbl');
      const pctEl = $id('djhUpdProgPct');
      const fill = $id('djhUpdProgFill');
      const det = $id('djhUpdProgDetail');
      if (lbl) lbl.textContent = steps[stepIdx] || (clamped >= 100 ? '全部完成' : '正在处理…');
      if (pctEl) pctEl.textContent = `${clamped}%`;
      if (fill) { fill.classList.remove('indet'); fill.style.width = `${clamped}%`; }
      if (det && detail != null) det.textContent = String(detail);
      const wrap = $id('djhUpdSteps');
      if (wrap) {
        wrap.querySelectorAll('[data-upd-step]').forEach(el => {
          const i = Number(el.dataset.updStep);
          el.classList.toggle('done', i < stepIdx || clamped >= 100);
          el.classList.toggle('active', i === stepIdx && clamped < 100);
          const dot = el.querySelector('.djh-upd-step-dot');
          if (dot) dot.textContent = (i < stepIdx || clamped >= 100) ? '✓' : String(i + 1);
        });
      }
    }

    async function runApply(sess, manifest, { revert = false, conflictMode = 'ask', channel = 'stable' } = {}) {
      if (writing) return;
      writing = true;
      const ch = channel === 'test' ? 'test' : 'stable';
      const steps = revert
        ? [
            '读取当前角色卡与世界书快照',
            '校验本地回退备份并保留入世档案',
            '同步写回旧版脚本、正则与世界书',
            '写入后一致性核对',
          ]
        : [
            '读取本地角色卡与世界书快照',
            '下载增量差分补丁',
            '核对 SHA-256 完整性并安全合入改动',
            '写入浏览器本地回退备份',
            '同步写入酒馆并完成二次核对',
          ];
      const setProg = (stepIdx, pct, detail) => updateProgressDom(steps, stepIdx, pct, detail);
      renderModal(
        revert ? '恢复上次备份' : (ch === 'test' ? '正在安装 Test 抢先版' : `正在更新至 v${(manifest && manifest.toVersion) || VERSION}`),
        '',
        [],
        '请留在当前聊天；不会修改您的聊天记录与「主角入世档案」。',
        {
          showChannelBar: false,
          progress: { steps, stepIdx: 0, pct: 5, detail: '正在读取当前角色卡与绑定世界书…' },
        }
      );
      try {
        const original = await readLocalSnapshot(sess);
        let target;
        if (revert) {
          setProg(1, 30, '正在读取浏览器本地备份并核对角色归属…');
          const prior = await idbBackup(sess.backupKey);
          need(prior && prior.old && prior.old.avatar === original.avatar && prior.old.w === original.w, '未找到当前角色卡可用的本地回退备份。');
          // 保留用户更新后可能新增/修改的「主角入世档案」（外部世界书与内嵌 character_book 均保护）
          target = clone(prior.old);
          const preserveArchiveEntries = (srcMap, dstMap) => {
            if (!srcMap || !dstMap) return;
            Object.entries(srcMap).forEach(([uid, row]) => {
              if (row && isProtectedArchive(row.comment)) {
                const existingKey = Object.keys(dstMap).find(k => dstMap[k] && dstMap[k].comment === row.comment);
                if (existingKey) dstMap[existingKey] = clone(row);
                else dstMap[uid] = clone(row);
              }
            });
          };
          if (original.book && original.book.entries && target.book && target.book.entries) {
            preserveArchiveEntries(original.book.entries, target.book.entries);
          }
          if (original.card && original.card.character_book && original.card.character_book.entries && target.card && target.card.character_book && target.card.character_book.entries) {
            preserveArchiveEntries(original.card.character_book.entries, target.card.character_book.entries);
          }
          setProg(2, 55, '备份校验通过，准备写回旧版内容…');
        } else {
          setProg(1, 14, '本地快照读取完成，准备下载差分补丁…');
          const planned = await planTargetSnapshot(original, manifest, conflictMode, ch, (sIdx, p, msg) => setProg(sIdx, p, msg));
          target = planned.target;
          setProg(3, 78, '正在将旧版完整快照存入浏览器回退备份库…');
          await idbBackup(sess.backupKey, {
            fromBuild: BUILD,
            fromVersion: VERSION,
            toBuild: manifest.to,
            toVersion: manifest.toVersion || VERSION,
            channel: ch,
            savedAt: new Date().toISOString(),
            old: original,
          });
          setProg(4, 84, '本地备份已落盘，正在复核卡片无并发改动…');
        }
        need(stable(await readLocalSnapshot(sess)) === stable(original), '下载期间本地卡片发生变化，请关闭后重新检查更新。');
        try {
          await saveSnapshot(sess, original, target, (p, msg) => setProg(revert ? (p >= 95 ? 3 : 2) : 4, p, msg));
        } catch (writeErr) {
          setProg(revert ? 2 : 4, 85, '写入异常，正在自动回滚至操作前状态…');
          try {
            const nowSnap = await readLocalSnapshot(sess);
            await saveSnapshot(sess, nowSnap, original);
          } catch (_) {
            throw new Error('写入中途中断，请保持在当前聊天，重新点顶栏版本号 →「恢复上次备份」。');
          }
          throw new Error('写入未完成，已自动恢复到操作前状态。原因：' + (writeErr && writeErr.message || writeErr));
        }
        if (revert) await idbBackup(sess.backupKey, null);
        setProg(steps.length - 1, 100, '写入与一致性核对全部完成！');
        writing = false;
        const chTag = ch === 'test' ? '（Test 抢先版）' : '';
        renderModal(
          revert ? '已恢复至上一版本' : `已更新至 v${manifest.toVersion || VERSION}${chTag}`,
          revert
            ? '已完整恢复上次更新前的脚本、正则与世界书（原聊天与主角入世档案均完好保留）。\n请点击下方按钮刷新酒馆页面使新版脚本生效。'
            : `已成功升级至 v${manifest.toVersion || VERSION}${chTag}（批次 ${manifest.to}）并完成写入核对。\n原聊天记录、主角入世档案与个人开关设置均原封不动保留。\n\n请刷新酒馆页面后继续游玩。`,
          [
            { label: '立即刷新酒馆', primary: true, onClick: () => hostWin.location.reload() },
            { label: '稍后手动刷新', onClick: closeModal },
          ],
          '',
          { showChannelBar: false }
        );
      } catch (e) {
        writing = false;
        if (e && e.message === 'LOCAL_CONFLICT' && Array.isArray(e.conflicts)) {
          const previewNames = e.conflicts.slice(0, 6).join('、') + (e.conflicts.length > 6 ? ` 等共 ${e.conflicts.length} 项` : '');
          renderModal(
            '检测到本地手改内容',
            `以下官方条目您在本地手动修改过，为保护您的改动已暂停安装：\n「${previewNames}」\n\n请选择处理方式（无论选哪项，都不会改动您的聊天记录与主角入世档案）：`,
            [
              { label: '保留我的修改（跳过冲突项更新其余）', primary: true, onClick: () => runApply(sess, manifest, { conflictMode: 'skip', channel: ch }) },
              { label: '覆盖本地修改（全部同步官方新版）', red: true, onClick: () => runApply(sess, manifest, { conflictMode: 'force', channel: ch }) },
              { label: '取消', onClick: closeModal },
            ],
            '',
            { showChannelBar: false }
          );
          return;
        }
        renderModal('操作未完成', String((e && e.message) || e), [{ label: '关闭', onClick: closeModal }]);
      }
    }

    async function open() {
      if (destroyed || writing) return;
      const mySeq = ++seq;
      const ch = getChannel();
      const chName = ch === 'test' ? 'Test 抢先版' : '正式版';
      syncVersionPills();
      syncOverlaysViewport();
      const bk = $id('djhUpdBack');
      if (bk) bk.classList.add('open');
      renderModal(
        `检查在线更新 · ${chName}`,
        '',
        [{ label: '取消', onClick: closeModal }],
        '',
        {
          progress: {
            indeterminate: true,
            label: `正在连接${chName}更新源…`,
            detail: '核对 Cloudflare R2 主源 / GitHub 镜像清单与官方 ECDSA 数字签名',
          },
        }
      );

      const ctx = getStCtx();
      const sess = {
        avatar: getCurAvatar(ctx),
        chatId: getCurChatId(ctx),
        backupKey: `djqln::${getCurAvatar(ctx) || 'default'}`,
      };
      let backup = null;
      let res = null;
      let errMsg = '';
      try {
        guardState(sess);
        try { backup = await idbBackup(sess.backupKey); } catch (_) { backup = null; }
        res = await checkRemoteManifest(ch);
      } catch (e) {
        errMsg = String((e && e.message) || e);
      }
      if (mySeq !== seq) return;

      const btns = [];
      let text = '';
      let note = ch === 'test'
        ? 'Test 通道包含尚未全面推送的抢先体验功能或新 DLC 试玩；更新仍永久保护聊天记录与「主角入世档案」，随时可切回正式版或一键恢复备份。'
        : '更新仅同步官方脚本、正则与世界书；您的聊天记录、个人「主角入世档案」与条目开关均永久保留。';
      if (errMsg) {
        text = errMsg;
      } else {
        const m = res.manifest;
        const srcTag = res.source.includes('kdns.fr') ? 'Cloudflare R2 主源' : 'GitHub / jsDelivr 镜像';
        if (!res.sigVerified) {
          note = '提示：当前为局域网 HTTP 环境，浏览器未开放密码学验签，已改用内置 SHA-256 校验文件完整性；如需严格 ECDSA 验签请用 HTTPS 或 localhost 访问酒馆。';
        }
        if (m.to <= BUILD) {
          text = `当前已是${chName}最新状态 v${VERSION}（批次 ${BUILD}）。\n更新源：${srcTag}${res.sigVerified ? ' · 官方签名校验通过' : ''}`;
        } else {
          const kb = m.patchSize ? `（增量补丁约 ${(m.patchSize / 1024).toFixed(1)} KB，共 ${m.opCount || 0} 处变更）` : '';
          text = `发现${chName}更新：v${m.toVersion || VERSION}（批次 ${m.to}）${kb}\n更新源：${srcTag}${res.sigVerified ? ' · 官方签名校验通过' : ''}\n\n更新说明：\n${String(m.notes || '常规修复与内容更新')}`;
          btns.push({ label: ch === 'test' ? '安装 Test 抢先版' : '下载并一键更新', primary: true, onClick: () => runApply(sess, m, { conflictMode: 'ask', channel: ch }) });
        }
      }
      if (backup && backup.old) {
        btns.push({
          label: `恢复备份（v${backup.fromVersion || ''}）`,
          onClick: () => renderModal(
            '确认恢复上次备份？',
            `将脚本、正则与世界书回退至上次更新前的 v${backup.fromVersion || ''}（批次 ${backup.fromBuild || ''}）。\n您的聊天记录与「主角入世档案」保持不变。`,
            [
              { label: '确认恢复', red: true, onClick: () => runApply(sess, null, { revert: true }) },
              { label: '取消', onClick: closeModal },
            ],
            '',
            { showChannelBar: false }
          ),
        });
      }
      btns.push({ label: '关闭', onClick: closeModal });
      renderModal(`《刀剑遣流年》更新中心 · ${chName}`, text, btns, note);
    }

    const updBackEl = $id('djhUpdBack');
    if (updBackEl) {
      updBackEl.addEventListener('click', (e) => { if (e.target.id === 'djhUpdBack') closeModal(); });
    }
    syncVersionPills();
    return { open, sha256Js, getChannel, setChannel, syncVersionPills };
  })();

  // 首次打开入世须知弹窗（宋韵帖笺风；支持从更新中心随时再次查看）
  function openOnboardGuide(forceShow) {
    if (destroyed) return;
    const ACK_KEY = 'djqln_upd_guide_ack_v1';
    const bk = $id('djhOnboardBack');
    const sh = $id('djhOnboardSheet');
    if (!bk || !sh) return;
    const ver = esc((LIVE_UPD_CFG && LIVE_UPD_CFG.version) || '3.3.1');
    syncOverlaysViewport();
    sh.innerHTML = `
      <div class="djh-ob-head">
        <div class="djh-ob-brand">
          <span class="djh-ob-chop">入世须知</span>
          <div>
            <div class="djh-ob-title">刀剑遣流年</div>
            <div class="djh-ob-sub">在线差分热更新指引</div>
          </div>
        </div>
        <span class="djh-ver-pill" style="cursor:default;">v${ver}</span>
      </div>
      <div class="djh-ob-steps">
        <div class="djh-ob-step">
          <span class="djh-ob-num">壹</span>
          <div>打开本卡第一件事：点悬浮菱印展开<strong>「岁录」</strong>或打开<strong>「流年匣」</strong>，点击顶栏<strong>「刀剑遣流年」</strong>旁的版本号徽章，即可一键同步官方最新剧情、立绘与修复。</div>
        </div>
        <div class="djh-ob-step">
          <span class="djh-ob-num">贰</span>
          <div>热更新永久保留聊天记录与个人「主角入世档案」。若此前曾在酒馆<strong>全局世界书</strong>中手动勾过旧版《刀剑遣流年》，请先取消勾选，仅保留角色卡自带绑定世界书。</div>
        </div>
      </div>
      <div class="djh-ob-foot">
        <button type="button" class="djh-tbtn seal" id="djhOnboardCheckBtn">立即检查更新</button>
        <button type="button" class="djh-tbtn gold" id="djhOnboardAckBtn" ${forceShow ? '' : 'disabled'}>${forceShow ? '我知道了' : '我知道了（3s）'}</button>
      </div>
    `;
    bk.classList.add('open');

    const ackBtn = $id('djhOnboardAckBtn');
    const chkBtn = $id('djhOnboardCheckBtn');
    const markAckAndClose = () => {
      try { localStorage.setItem(ACK_KEY, '1'); } catch (_) {}
      bk.classList.remove('open');
    };
    let iv = null;
    if (!forceShow) {
      let left = 3;
      iv = setInterval(() => {
        if (destroyed || !bk.classList.contains('open')) { clearInterval(iv); return; }
        left--;
        if (ackBtn) {
          if (left <= 0) {
            clearInterval(iv);
            ackBtn.disabled = false;
            ackBtn.textContent = '我知道了';
          } else {
            ackBtn.textContent = `我知道了（${left}s）`;
          }
        }
      }, 1000);
      disposers.push(() => clearInterval(iv));
    }
    if (ackBtn) ackBtn.addEventListener('click', () => { if (iv) clearInterval(iv); markAckAndClose(); });
    if (chkBtn) chkBtn.addEventListener('click', () => { if (iv) clearInterval(iv); markAckAndClose(); liveUpdater.open(); });
  }
  (function setupFirstOpenUpdateGuide() {
    const ACK_KEY = 'djqln_upd_guide_ack_v1';
    const isRealStHost = Boolean(hostWin.SillyTavern && typeof hostWin.SillyTavern.getContext === 'function');
    if (!isRealStHost) return;
    try {
      if (localStorage.getItem(ACK_KEY) === '1') return;
    } catch (_) {}
    const openTimer = setTimeout(() => openOnboardGuide(false), 900);
    disposers.push(() => clearTimeout(openTimer));
  })();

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
  const avaBackEl = $id('djhAvaBack');
  if (avaBackEl) {
    avaBackEl.addEventListener('click', (e) => {
      if (e.target.id === 'djhAvaBack') avaBackEl.classList.remove('open');
    });
  }
  const traitBackEl = $id('djhTraitBack');
  if (traitBackEl) {
    traitBackEl.addEventListener('click', (e) => {
      if (e.target.id === 'djhTraitBack') traitBackEl.classList.remove('open');
    });
  }

  function getHudTruth() {
    return hostWin.DJQLN_TRUTH || window.DJQLN_TRUTH || null;
  }
  function getHudTraitCatalog() {
    const tr = getHudTruth();
    return (tr && Array.isArray(tr.TRAITS)) ? tr.TRAITS : [];
  }
  function getHudTraitRules() {
    const tr = getHudTruth();
    return Object.assign({ basePoints: 7, maxTotal: 4, maxFlaws: 1, drawCount: 6, pityRedEvery: 5 }, (tr && tr.TRAIT_RULES) || {});
  }
  function getHudTierMeta(tier) {
    const tr = getHudTruth();
    const def = { red: { short: '绝品', seal: '绝', order: 0 }, gold: { short: '上品', seal: '上', order: 1 }, purple: { short: '中品', seal: '中', order: 2 }, blue: { short: '良品', seal: '良', order: 3 }, flaw: { short: '瑕癖', seal: '瑕', order: 4 } };
    return (tr && tr.TRAIT_TIERS && tr.TRAIT_TIERS[tier]) || def[tier] || def.blue;
  }
  function getHudTraitDisplayName(t, sd) {
    if (!t) return '';
    const gender = (sd && sd.主角 && sd.主角.性别) || '男';
    return (gender === '女' && t.altName) ? t.altName : t.name;
  }
  function calcHudTraitBudget(ids) {
    const all = getHudTraitCatalog();
    const byId = Object.fromEntries(all.map(x => [x.id, x]));
    const rules = getHudTraitRules();
    let budget = Number(rules.basePoints) || 7;
    let spent = 0, flaws = 0;
    const objs = [];
    (ids || []).forEach(id => {
      const t = byId[id];
      if (!t) return;
      objs.push(t);
      if (t.cost < 0) { budget += Math.abs(t.cost); flaws++; }
      else spent += Number(t.cost) || 0;
    });
    return { budget, spent, remain: budget - spent, flaws, count: objs.length, objs, rules };
  }
  function rollHudTraitPool(isInit) {
    const all = getHudTraitCatalog();
    if (!all.length) return;
    const rules = getHudTraitRules();
    const byId = Object.fromEntries(all.map(x => [x.id, x]));
    ui.traitRolls = (ui.traitRolls || 0) + 1;
    ui.traitWarn = '';
    const keepIds = [];
    const seen = new Set();
    [...ui.traitLockedIds, ...ui.traitPickedIds].forEach(id => {
      if (byId[id] && !seen.has(id) && keepIds.length < (rules.drawCount || 6)) {
        seen.add(id); keepIds.push(id);
      }
    });
    const out = keepIds.map(id => byId[id]);
    const hasFlaw = out.filter(x => x.tier === 'flaw').length;
    const targetFlaws = Math.max(hasFlaw, Math.min(2, (rules.drawCount || 6) - out.length >= 2 ? 2 : 1));
    const pickOne = (pool) => {
      const avail = pool.filter(x => !seen.has(x.id));
      if (!avail.length) return null;
      const chosen = avail[Math.floor(Math.random() * avail.length)];
      seen.add(chosen.id);
      return chosen;
    };
    const flawsPool = all.filter(x => x.tier === 'flaw');
    while (out.filter(x => x.tier === 'flaw').length < targetFlaws && out.length < (rules.drawCount || 6)) {
      const f = pickOne(flawsPool);
      if (!f) break;
      out.push(f);
    }
    const wantPityRed = !isInit && rules.pityRedEvery > 0 && (ui.traitRolls % rules.pityRedEvery === 0) && !out.some(x => x.tier === 'red');
    if (wantPityRed && out.length < (rules.drawCount || 6)) {
      const r = pickOne(all.filter(x => x.tier === 'red'));
      if (r) out.push(r);
    }
    const posTiers = [['red', 0.11], ['gold', 0.24], ['purple', 0.35], ['blue', 0.30]];
    while (out.length < (rules.drawCount || 6)) {
      const rnd = Math.random();
      let acc = 0, pk = 'blue';
      for (const [tk, w] of posTiers) { acc += w; if (rnd <= acc) { pk = tk; break; } }
      let cand = pickOne(all.filter(x => x.tier === pk));
      if (!cand) cand = pickOne(all.filter(x => x.tier !== 'flaw'));
      if (!cand) cand = pickOne(all);
      if (!cand) break;
      out.push(cand);
    }
    out.sort((a, b) => (getHudTierMeta(a.tier).order - getHudTierMeta(b.tier).order));
    ui.traitPool = out;
  }
  function renderTraitBackfillSheet() {
    const sheet = $id('djhTraitSheet');
    if (!sheet) return;
    const sd = ui.stat || {};
    const calc = calcHudTraitBudget(ui.traitPickedIds);
    const every = calc.rules.pityRedEvery || 5;
    const toNext = every - (ui.traitRolls % every);
    const pityTxt = ui.traitCheat
      ? '天道暗敕 · 全池解禁'
      : (ui.traitRolls > 0 && ui.traitRolls % every === 0
        ? `第 ${ui.traitRolls} 签 · 绝品保底`
        : `第 ${ui.traitRolls} 签 · 再掷 ${toNext} 签必现绝品`);
    const renderList = (ui.traitCheat && ui.traitShowAll)
      ? getHudTraitCatalog().slice().sort((a, b) => getHudTierMeta(a.tier).order - getHudTierMeta(b.tier).order)
      : (ui.traitPool || []);
    sheet.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:10px;border-bottom:1px solid var(--f-line);">
        <strong style="font-size:15.5px;letter-spacing:.18em;color:var(--f-ink);">先天命格 · 掷签补录</strong>
        <button type="button" class="djh-tbtn" id="djhTraitClose" style="padding:4px 10px;font-size:11.5px;">暂缓</button>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--f-soft);">
          <span class="djh-trait-pts" id="djhTraitPtsBadge">余点 <b>${ui.traitCheat ? '∞' : calc.remain}</b> / ${ui.traitCheat ? '∞' : calc.budget}</span>
          <span>${ui.traitCheat ? `已择 ${calc.count} 签` : `${calc.count} / ${calc.rules.maxTotal} 签 · 瑕癖 ${calc.flaws}/${calc.rules.maxFlaws}`}</span>
          <span style="color:var(--f-mute);font-size:11.5px;">${esc(pityTxt)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          ${ui.traitCheat ? `<button type="button" class="djh-tbtn gold" id="djhTraitShowAll">${ui.traitShowAll ? '六签抽卡' : '全池暗库'}</button><button type="button" class="djh-tbtn" id="djhTraitCheatOff">关闭暗敕</button>` : ''}
          <button type="button" class="djh-tbtn gold" id="djhTraitReroll">重掷命签</button>
          <button type="button" class="djh-tbtn" id="djhTraitClear">清空</button>
        </div>
      </div>
      ${calc.objs.length ? `
        <div class="djh-tpicked-box">
          <div class="djh-tpicked-lbl">已定命格</div>
          <div class="djh-tpicked-chips">
            ${calc.objs.map(t => {
              const tm = getHudTierMeta(t.tier);
              const cStr = t.cost < 0 ? `+${Math.abs(t.cost)}` : `-${t.cost}`;
              return `<button type="button" class="djh-tpick-chip is-${esc(t.tier)}" data-ht-unpick="${esc(t.id)}"><span class="djh-t-seal">${esc(tm.seal)}</span><span>${esc(getHudTraitDisplayName(t, sd))}</span><span class="djh-tpick-cost">${cStr}</span><span class="djh-tpick-x">×</span></button>`;
            }).join('')}
          </div>
        </div>
      ` : ''}
      ${ui.traitWarn ? `<div class="djh-note-bar red" style="margin:0;">${esc(ui.traitWarn)}</div>` : ''}
      <div class="djh-trait-grid">
        ${renderList.map(t => {
          const tm = getHudTierMeta(t.tier);
          const isSel = ui.traitPickedIds.includes(t.id);
          const isLock = ui.traitLockedIds.includes(t.id);
          const costStr = t.cost < 0 ? `返 +${Math.abs(t.cost)} 点` : `耗 ${t.cost} 点`;
          return `
            <div class="djh-tcard is-${esc(t.tier)}${isSel ? ' sel' : ''}" data-ht-pick="${esc(t.id)}" title="${esc(t.mech || '')}">
              <div class="djh-tcard-head">
                <span style="display:inline-flex;align-items:center;gap:6px;min-width:0;">
                  <span class="djh-t-seal">${esc(tm.seal)}</span>
                  <span class="djh-t-name">${esc(getHudTraitDisplayName(t, sd))}</span>
                </span>
                <span style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
                  <span class="djh-tcard-cost">${esc(costStr)}</span>
                  <button type="button" class="djh-tcard-lock${isLock ? ' on' : ''}" data-ht-lock="${esc(t.id)}">${isLock ? '已锁' : '锁签'}</button>
                </span>
              </div>
              <div class="djh-t-lore">${esc(t.lore)}</div>
              <div class="djh-tcard-foot"><span>${esc(tm.short)} · ${esc(t.cat)}</span><span>${isSel ? '已入命格' : '点此择选'}</span></div>
            </div>
          `;
        }).join('')}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:10px;border-top:1px solid var(--f-line);">
        <button type="button" class="djh-tbtn" id="djhTraitSkip">凡胎素骨</button>
        <button type="button" class="djh-tbtn seal" id="djhTraitConfirm" ${calc.objs.length ? '' : 'disabled'}>确认落印${calc.objs.length ? `（${calc.objs.length}）` : ''}</button>
      </div>
    `;
    const cls = $id('djhTraitClose');
    if (cls) cls.addEventListener('click', () => { const b = $id('djhTraitBack'); if (b) b.classList.remove('open'); });
    const rr = $id('djhTraitReroll');
    if (rr) rr.addEventListener('click', () => { ui.traitShowAll = false; rollHudTraitPool(false); renderTraitBackfillSheet(); });
    const clr = $id('djhTraitClear');
    if (clr) clr.addEventListener('click', () => { ui.traitPickedIds = []; ui.traitLockedIds = []; ui.traitWarn = ''; renderTraitBackfillSheet(); });
    const shAll = $id('djhTraitShowAll');
    if (shAll) shAll.addEventListener('click', () => { ui.traitShowAll = !ui.traitShowAll; renderTraitBackfillSheet(); });
    const chOff = $id('djhTraitCheatOff');
    if (chOff) chOff.addEventListener('click', () => { ui.traitCheat = false; ui.traitShowAll = false; ui.traitWarn = ''; renderTraitBackfillSheet(); });
    const ptsBdg = $id('djhTraitPtsBadge');
    if (ptsBdg) {
      ptsBdg.addEventListener('click', () => {
        const now = Date.now();
        ui._traitTaps = (ui._traitTaps || []).filter(ts => now - ts < 3000);
        ui._traitTaps.push(now);
        if (ui._traitTaps.length >= 7) {
          ui._traitTaps = [];
          ui.traitCheat = !ui.traitCheat;
          ui.traitShowAll = ui.traitCheat;
          ui.traitWarn = ui.traitCheat ? '✦ 天道暗敕已启：无限命格点、不限条数与瑕癖上限，已展开全池暗库。' : '';
          renderTraitBackfillSheet();
        }
      });
    }
    const togglePick = (id) => {
      const all = getHudTraitCatalog();
      const t = all.find(x => x.id === id);
      if (!t) return;
      ui.traitWarn = '';
      if (ui.traitPickedIds.includes(id)) {
        const next = ui.traitPickedIds.filter(x => x !== id);
        if (!ui.traitCheat) {
          const c2 = calcHudTraitBudget(next);
          if (c2.remain < 0) {
            ui.traitWarn = `需先卸下部分高阶特质（差 ${Math.abs(c2.remain)} 点），方可卸除瑕癖。`;
            renderTraitBackfillSheet();
            return;
          }
        }
        ui.traitPickedIds = next;
      } else {
        if (!ui.traitCheat) {
          const c1 = calcHudTraitBudget(ui.traitPickedIds);
          if (c1.count >= c1.rules.maxTotal) { ui.traitWarn = `最多佩戴 ${c1.rules.maxTotal} 条先天命格。`; renderTraitBackfillSheet(); return; }
          if (t.tier === 'flaw' && c1.flaws >= c1.rules.maxFlaws) { ui.traitWarn = `先天瑕癖至多承受 ${c1.rules.maxFlaws} 条。`; renderTraitBackfillSheet(); return; }
          if (t.cost > 0 && c1.remain < t.cost) { ui.traitWarn = `命格余点不足（需 ${t.cost} 点，余 ${c1.remain} 点），可择 1 条瑕癖换点。`; renderTraitBackfillSheet(); return; }
        }
        ui.traitPickedIds = ui.traitPickedIds.concat(id);
      }
      renderTraitBackfillSheet();
    };
    sheet.querySelectorAll('[data-ht-pick]').forEach(el => {
      el.addEventListener('click', (ev) => {
        if (ev.target && ev.target.closest && ev.target.closest('[data-ht-lock]')) return;
        togglePick(el.dataset.htPick);
      });
    });
    sheet.querySelectorAll('[data-ht-unpick]').forEach(b => b.addEventListener('click', () => togglePick(b.dataset.htUnpick)));
    sheet.querySelectorAll('[data-ht-lock]').forEach(b => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const id = b.dataset.htLock;
        if (ui.traitLockedIds.includes(id)) ui.traitLockedIds = ui.traitLockedIds.filter(x => x !== id);
        else if (ui.traitLockedIds.length < 3) ui.traitLockedIds = ui.traitLockedIds.concat(id);
        renderTraitBackfillSheet();
      });
    });
    let backfillBusy = false;
    const finishBackfill = async (names) => {
      if (backfillBusy) return;
      backfillBusy = true;
      const okB = $id('djhTraitConfirm');
      const skB = $id('djhTraitSkip');
      if (okB) okB.disabled = true;
      if (skB) skB.disabled = true;
      try {
        const clean = cleanTraitArr(names);
        await mutateStat(s => {
          s.主角 = s.主角 || {};
          s.主角.先天特质 = clean.slice(0, 12);
        });
        await writeChatTraitState({ locked: true, skipped: clean.length === 0, traits: clean });
        if (clean.length) {
          await appendTraitsToProtagonistArchive(clean);
        }
        ui.traitsLocked = true;
        ui.traitPickedIds = [];
        ui.traitLockedIds = [];
        ui.traitWarn = '';
        ui.traitCheat = false;
        ui.traitShowAll = false;
        if (clean.length) {
          await recordHudAction(`玩家在岁录完成了先天命格补录：${clean.join('、')}（已落账写入 /主角/先天特质 与《主角入世档案》，战斗/悟机/坊市数值由后台实算，严禁清空或改写）。`);
        }
        const b = $id('djhTraitBack');
        if (b) b.classList.remove('open');
        render();
      } finally {
        backfillBusy = false;
      }
    };
    const skipBtn = $id('djhTraitSkip');
    if (skipBtn) skipBtn.addEventListener('click', () => finishBackfill([]));
    const okBtn = $id('djhTraitConfirm');
    if (okBtn) okBtn.addEventListener('click', () => {
      const chosen = calcHudTraitBudget(ui.traitPickedIds).objs.map(t => getHudTraitDisplayName(t, sd));
      if (!chosen.length) return;
      finishBackfill(chosen);
    });
  }
  if (hostWin.__DJQLN_KONAMI_HANDLER__) {
    try { hostDoc.removeEventListener('keydown', hostWin.__DJQLN_KONAMI_HANDLER__, true); } catch (e) {}
  }
  (() => {
    const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let kPos = 0;
    const onKonami = (e) => {
      if (destroyed) return;
      const tb = $id('djhTraitBack');
      if (!tb || !tb.classList.contains('open')) { kPos = 0; return; }
      const tag = (e.target && e.target.tagName) || '';
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      const k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === KONAMI[kPos]) {
        kPos++;
        if (kPos === KONAMI.length) {
          kPos = 0;
          ui.traitCheat = !ui.traitCheat;
          ui.traitShowAll = ui.traitCheat;
          ui.traitWarn = ui.traitCheat ? '✦ 天道暗敕已启：无限命格点、不限条数与瑕癖上限，已展开全池暗库。' : '';
          renderTraitBackfillSheet();
        }
      } else {
        kPos = k === KONAMI[0] ? 1 : 0;
      }
    };
    hostWin.__DJQLN_KONAMI_HANDLER__ = onKonami;
    onTarget(hostDoc, 'keydown', onKonami, true);
  })();
  function openTraitBackfillModal() {
    if (destroyed || ui.traitsLocked) return;
    if (!ui.traitPool || !ui.traitPool.length) rollHudTraitPool(true);
    syncOverlaysViewport();
    renderTraitBackfillSheet();
    const b = $id('djhTraitBack');
    if (b) b.classList.add('open');
  }
  const openRdSpine = $id('djhOpenReader');
  if (openRdSpine) openRdSpine.addEventListener('click', openReaderModal);
  const openRdDrawer = $id('djhDrReader');
  if (openRdDrawer) openRdDrawer.addEventListener('click', openReaderModal);
  const updPillForge = $id('djhCheckUpdateBtn');
  if (updPillForge) updPillForge.addEventListener('click', () => liveUpdater.open());
  const updPillDrawer = $id('djhDrCheckUpdateBtn');
  if (updPillDrawer) updPillDrawer.addEventListener('click', () => liveUpdater.open());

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
      return;
    }
    const avaTrigger = elT && elT.closest ? elT.closest('[data-dj-ava-edit]') : null;
    if (avaTrigger) {
      ev.preventDefault();
      ev.stopPropagation();
      const k = avaTrigger.getAttribute('data-dj-ava-edit') || '';
      const lbl = avaTrigger.getAttribute('data-dj-ava-label') || k;
      if (k) openAvatarModal({ key: k, label: lbl, isPlayer: k === PLAYER_AVATAR_KEY });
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

  const STORY_BLOCK_TAGS = new Set(['DIV', 'P', 'PRE', 'BLOCKQUOTE', 'ARTICLE', 'SECTION', 'HEADER', 'FOOTER', 'UL', 'OL', 'LI', 'TABLE', 'HR', 'STYLE', 'SCRIPT', 'DETAILS', 'FIGURE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6']);

  // 兼容酒馆真实 DOM：marked.js / DOMPurify 常把 .custom-dj-story-body 内的正文输出为散落文本节点 + \n\n 或 <br>（或单 <p> 内含多个 <br>），统一规范为语义 <p> 后再执行对白与丹青剧场渲染
  function normalizeStoryBodyParagraphs(body) {
    if (!body || !body.childNodes || !body.childNodes.length) return;
    // 1. 先检查是否存在散落文本节点 / <br> / 行内节点直接挂在 body 下
    let hasLoose = false;
    for (let i = 0; i < body.childNodes.length; i++) {
      const n = body.childNodes[i];
      if (!n) continue;
      if (n.nodeType === 3 && /\S/.test(n.nodeValue || '')) { hasLoose = true; break; }
      if (n.nodeType === 1 && (n.tagName === 'BR' || !STORY_BLOCK_TAGS.has(n.tagName))) { hasLoose = true; break; }
    }
    if (hasLoose) {
      const nodes = Array.from(body.childNodes);
      const out = [];
      let cur = [];
      const flush = () => {
        if (!cur.length) return;
        const hasVal = cur.some(x => (x.nodeType === 3 ? /\S/.test(x.nodeValue || '') : true));
        if (hasVal) {
          const p = hostDoc.createElement('p');
          p.className = 'dj-auto-p';
          cur.forEach(x => p.appendChild(x));
          out.push(p);
        }
        cur = [];
      };
      nodes.forEach(n => {
        if (!n) return;
        if (n.nodeType === 1) {
          if (n.tagName === 'BR') { flush(); return; }
          if (STORY_BLOCK_TAGS.has(n.tagName)) { flush(); out.push(n); return; }
          cur.push(n);
          return;
        }
        if (n.nodeType === 3) {
          const raw = n.nodeValue || '';
          if (!raw.includes('\n')) {
            if (/\S/.test(raw) || cur.length) cur.push(n);
            return;
          }
          const parts = raw.split(/\r?\n+/);
          parts.forEach((seg, idx) => {
            if (idx > 0) flush();
            if (/\S/.test(seg)) cur.push(hostDoc.createTextNode(seg.trim()));
          });
        }
      });
      flush();
      if (out.length) {
        body.textContent = '';
        out.forEach(el => body.appendChild(el));
      }
    }
    // 2. 再处理单个 <p> 内被 <br> 或原始换行拼接在一起的多段正文（酒馆 breaks:true / false 两种形态全兼容）
    const directPs = Array.from(body.children || []).filter(ch => ch && ch.tagName === 'P' && !ch.hasAttribute('data-dj-dlg-orig'));
    directPs.forEach(p => {
      const hasBr = Boolean(p.querySelector && p.querySelector('br'));
      const rawTxt = p.textContent || '';
      const hasMultiLineExplicit = rawTxt.includes('\n') && EXPLICIT_DLG_INLINE_RE.test(rawTxt);
      if (!p.childNodes || (!hasBr && !hasMultiLineExplicit)) return;
      const nodes = Array.from(p.childNodes);
      const chunks = [];
      let cur = [];
      const flushP = () => {
        if (!cur.length) return;
        if (cur.some(x => (x.nodeType === 3 ? /\S/.test(x.nodeValue || '') : true))) {
          const np = hostDoc.createElement('p');
          np.className = 'dj-auto-p';
          cur.forEach(x => np.appendChild(x));
          chunks.push(np);
        }
        cur = [];
      };
      nodes.forEach(n => {
        if (n && n.nodeType === 1 && n.tagName === 'BR') { flushP(); return; }
        if (hasMultiLineExplicit && n && n.nodeType === 3 && (n.nodeValue || '').includes('\n')) {
          const parts = (n.nodeValue || '').split(/\r?\n+/);
          parts.forEach((seg, idx) => {
            if (idx > 0) flushP();
            if (/\S/.test(seg)) cur.push(hostDoc.createTextNode(seg.trim()));
          });
          return;
        }
        cur.push(n);
      });
      flushP();
      if (chunks.length > 1 && p.parentNode === body) {
        chunks.forEach(np => body.insertBefore(np, p));
        p.remove();
      }
    });
  }

  let isEnhancingStoryDom = false;
  function enhanceStoryDialogues() {
    if (destroyed || isEnhancingStoryDom) return;
    isEnhancingStoryDom = true;
    try {
      const bodies = hostDoc.querySelectorAll('#chat .dj-story-body, #chat .custom-dj-story-body, .dj-story-body, .custom-dj-story-body');
      bodies.forEach((body) => {
        if (typeof isMessageCurrentlyGenerating === 'function' && isMessageCurrentlyGenerating(body)) return;
        normalizeStoryBodyParagraphs(body);
        const ps = body.querySelectorAll('p');
        ps.forEach((p) => {
          if (p.closest('blockquote, .dj-dlg-stage, .dj-cb-card, .custom-dj-cb-card, .dj-bt-card, .custom-dj-bt-card, .dj-pf-card, .custom-dj-pf-card, .dj-gz-wrap, .custom-dj-gz-wrap, .dj-rm-wrap, .custom-dj-rm-wrap, .dj-fs-wrap, .custom-dj-fs-wrap, .dj-nb-wrap, .custom-dj-nb-wrap, .dj-sa-wrap, .custom-dj-sa-wrap, .dj-lv-wrap, .custom-dj-lv-wrap, .dj-bd-wrap, .custom-dj-bd-wrap, .dj-xc-raw, .custom-dj-xc-raw') || p.classList.contains('dj-dlg-plain')) return;
          const t = (p.textContent || '').trim();
          if (EXPLICIT_DLG_RE.test(t)) return;
          if (isStandaloneDialogue(t)) {
            if (!p.classList.contains('dj-dlg-block')) p.classList.add('dj-dlg-block');
          } else {
            wrapInlineChineseQuotes(p);
          }
        });
      });
    } catch (_) {}
    try {
      enhanceBondScrollPortraits();
    } finally {
      isEnhancingStoryDom = false;
    }
  }

  if (hostWin.__DJQLN_DLG_OBSERVER__) {
    try { hostWin.__DJQLN_DLG_OBSERVER__.disconnect(); } catch (_) {}
  }
  try {
    let dlgTimer = null;
    const scheduleEnhance = () => {
      if (isEnhancingStoryDom || dlgTimer) return;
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

  function renderSectWorkshop(sd) {
    const p = sd.主角 || {};
    const curProv = (sd.所在 && sd.所在.州) || '襄州';
    const curLoc = (sd.所在 && sd.所在.具体地点) || `${curProv}城外清幽山院`;
    const silver = Number(p.银两 || 0);
    const arts = flattenArts(p.武学);
    const sect = p.自建宗门 && typeof p.自建宗门 === 'object' ? p.自建宗门 : null;
    const sectTypes = ['江湖山门', '市井武馆', '走镖行会', '商号船帮', '杏林医庐', '暗堂情报阁'];
    const sectTypeSub = {
      '江湖山门': '名山开府 · 传道授艺',
      '市井武馆': '街坊立馆 · 广结乡里',
      '走镖行会': '押货通衢 · 镖旗护道',
      '商号船帮': '漕运货栈 · 通商十二州',
      '杏林医庐': '悬壶采药 · 济世活人',
      '暗堂情报阁': '听风织网 · 暗影耳目',
    };

    if (!sect) {
      const selProv = ui.sectProv || curProv;
      const selArt = ui.sectArt || (arts[0] ? arts[0].name : '');
      const needWen = ui.sectPayMode === 'real' ? 50000 : 0;
      const canFound = ui.sectName.trim().length >= 2 && silver >= needWen;
      const previewName = ui.sectName.trim() || '山门未定';
      return `
        <div class="djh-folio-flow">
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

          <div class="djh-stat-strip" style="margin-bottom:6px;">
            <div class="djh-stat-cell"><div class="djh-stat-k">个人盘缠</div><div class="djh-stat-v">${formatSilver(silver)}</div></div>
            <div class="djh-stat-cell"><div class="djh-stat-k">当前修为</div><div class="djh-stat-v cel">${esc(getRealmName(p.境界))}</div></div>
            <div class="djh-stat-cell"><div class="djh-stat-k">当下归属</div><div class="djh-stat-v">${esc(p.势力 || '江湖散人')}</div></div>
            <div class="djh-stat-cell"><div class="djh-stat-k">开山口径</div><div class="djh-stat-v red">${ui.sectPayMode === 'real' ? '实扣 50 两置产' : '剧情直立落印'}</div></div>
          </div>

          <div class="djh-sec-h" style="margin-top:2px;">壹 · 择定堂口定位</div>
          <div class="djh-sect-type-grid">
            ${sectTypes.map(t => `<button type="button" class="djh-sect-type-card ${ui.sectType === t ? 'on' : ''}" data-sect-type="${esc(t)}"><strong>${esc(t)}</strong><span>${esc(sectTypeSub[t] || '')}</span></button>`).join('')}
          </div>
          <select class="djh-select" id="djhSectType" style="display:none;">
            ${sectTypes.map(t => `<option value="${t}" ${ui.sectType === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>

          <div class="djh-sec-h" style="margin-top:4px;">贰 · 拟定匾额与山门规制</div>
          <div class="djh-folio-card">
            <div class="djh-form-grid" style="margin-bottom:0;">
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
      <div class="djh-folio-flow">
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
    if (r >= 9) return { label: '玄门通天', bonus: 0.22, pityLimit: 2, doubleChance: 0.35, maxChance: 0.95 };
    if (r >= 8) return { label: '八生满溢', bonus: 0.15, pityLimit: 3, doubleChance: 0.45, maxChance: 0.92 };
    if (r >= 6) return { label: '六七生出体', bonus: 0.08, pityLimit: 3, doubleChance: 0.25, maxChance: 0.90 };
    return { label: '凡躯筑基', bonus: 0, pityLimit: 5, doubleChance: 0, maxChance: 0.88 };
  }

  function getEffectivePityLimitLocal(hero, realmIdx) {
    const base = getWujiProfileLocal(realmIdx).pityLimit || 5;
    let pityCap = null;
    let pityDelta = 0;
    try {
      const truth = hostWin.DJQLN_TRUTH || window.DJQLN_TRUTH;
      const list = truth && typeof truth.resolveHeroTraits === 'function' ? truth.resolveHeroTraits(hero) : [];
      for (const t of list) {
        const fx = (t && t.fx) || {};
        if (typeof fx.wujiPityCap === 'number') pityCap = pityCap === null ? fx.wujiPityCap : Math.min(pityCap, fx.wujiPityCap);
        if (typeof fx.wujiPityDelta === 'number') pityDelta += fx.wujiPityDelta;
      }
    } catch (_) {}
    let eff = Math.max(2, base + pityDelta);
    if (pityCap !== null) eff = Math.min(eff, pityCap);
    return eff;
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
      ok: realmOk && profOk && wujiOk, realmOk, profOk, wujiOk, yiCount, haveWuji, cost: 18, initProf: '灵',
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
    const pityLimit = getEffectivePityLimitLocal(p, realmIdx);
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

    // 星宿星轨排布（对标参考图：左下至右上自然微弯折升 + 交错细金星轨环 + 辅星三角连线 + 光晕圆珠节点，无卡通星形）
    const STAGE_META = [
      { key: '拙', no: '01', sub: '平拙入微 · 根基初定', x: 104, y: 266 },
      { key: '灵', no: '02', sub: '通灵化境 · 瞬影瞬变', x: 248, y: 226 },
      { key: '意', no: '03', sub: '心意融剑 · 招势自生', x: 388, y: 150 },
      { key: '心', no: '04', sub: '物我皆忘 · 随心无形', x: 558, y: 114 },
      { key: '道', no: '05', sub: '天人合一 · 技近乎道', x: 706, y: 58 },
    ];
    const ORBIT_SATS = [
      [188, 168], [298, 52], [358, 256], [492, 54], [526, 206], [646, 162],
    ];
    const curIdx = activeArt ? Math.max(0, PROF_ORDER.indexOf(activeArt.prof)) : 0;
    const activeBaseReq = activeArt ? PROF_NEXT_REQ[activeArt.prof] : null;
    const activeReq = (activeArt && activeBaseReq)
      ? { next: activeBaseReq.next, cost: getBreakthroughCostLocal(activeArt.prof, activeArt.lineage, activeArt.cat) }
      : null;
    const activeStageCosts = activeArt
      ? [
          0,
          getBreakthroughCostLocal('拙', activeArt.lineage, activeArt.cat),
          getBreakthroughCostLocal('灵', activeArt.lineage, activeArt.cat),
          getBreakthroughCostLocal('意', activeArt.lineage, activeArt.cat),
          getBreakthroughCostLocal('心', activeArt.lineage, activeArt.cat),
        ]
      : [0, 3, 8, 15, 30];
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
            <div class="djh-star-foot-note">破招耗费：拙→灵 3｜灵→意 8/12｜意→心 15/20/24｜心→道 统一 36</div>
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
            <circle cx="418" cy="166" r="144" fill="none" stroke="${railBase}" stroke-width=".95"/>
            <circle cx="384" cy="180" r="102" fill="none" stroke="${railBase}" stroke-width=".75" opacity=".78"/>
            <circle cx="468" cy="144" r="82" fill="none" stroke="${railBase}" stroke-width=".7" stroke-dasharray="3 6" opacity=".68"/>
            <polyline points="248,226 188,168 388,150" fill="none" stroke="${railBase}" stroke-width=".72" opacity=".62"/>
            <polyline points="188,168 298,52 492,54 558,114" fill="none" stroke="${railBase}" stroke-width=".65" opacity=".46"/>
            <polyline points="248,226 358,256 388,150 526,206 558,114" fill="none" stroke="${railBase}" stroke-width=".68" opacity=".52"/>
            <line x1="558" y1="114" x2="646" y2="162" stroke="${railBase}" stroke-width=".65" opacity=".46"/>
            ${ORBIT_SATS.map(([sx, sy]) => `<g><circle cx="${sx}" cy="${sy}" r="7.5" fill="url(#djStarHalo)" opacity=".55"/><circle cx="${sx}" cy="${sy}" r="2.7" fill="${nodeReach}" opacity="${isDark ? '.88' : '.68'}"/></g>`).join('')}
            <polyline points="${STAGE_META.map(s => `${s.x},${s.y}`).join(' ')}" fill="none" stroke="${railBase}" stroke-width="1.2"/>
            ${curIdx > 0 ? `<polyline points="${STAGE_META.slice(0, curIdx + 1).map(s => `${s.x},${s.y}`).join(' ')}" fill="none" stroke="url(#djOrbitLine)" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
            ${STAGE_META.map((s, idx) => {
              const reached = idx <= curIdx;
              const isCur = idx === curIdx;
              const isNext = idx === curIdx + 1;
              const costBadge = idx > 0 ? activeStageCosts[idx] : 0;
              return `<g>
                ${(isCur || isNext || reached) ? `<circle cx="${s.x}" cy="${s.y}" r="${isCur ? 34 : (isNext ? 26 : 18)}" fill="url(#djStarHalo)" opacity="${isCur ? '1' : (isNext ? '.85' : '.48')}"/>` : ''}
                ${isCur ? `<circle cx="${s.x}" cy="${s.y}" r="18" fill="none" stroke="${nodeReach}" stroke-width=".95" opacity=".72"/>` : ''}
                ${isNext ? `<circle cx="${s.x}" cy="${s.y}" r="16" fill="none" stroke="${canActiveBreak ? '#a5342e' : railBase}" stroke-width="1.05" stroke-dasharray="3 3"/>` : ''}
                <circle cx="${s.x}" cy="${s.y}" r="${isCur ? 6.6 : (reached ? 5.0 : 4.2)}" fill="${reached ? nodeReach : (isNext ? '#c9a663' : railBase)}" stroke="${isCur ? nodeCore : nodeReach}" stroke-width="1.25"/>
                <text x="${s.x}" y="${s.y - 22}" text-anchor="middle" fill="${reached ? inkMain : (isNext ? inkMain : inkDim)}" font-size="${isCur ? 25 : 20}" font-family="Noto Serif SC,Songti SC,serif" letter-spacing="2">「${s.key}」</text>
                <text x="${s.x}" y="${s.y + 24}" text-anchor="middle" fill="${reached ? inkMain : inkDim}" font-size="11.5" font-family="Noto Serif SC,Songti SC,serif" letter-spacing="1">${s.no} · ${s.key}${isNext ? `（需${costBadge}悟机）` : ''}</text>
                <text x="${s.x}" y="${s.y + 41}" text-anchor="middle" fill="${reached ? inkSub : inkDim}" font-size="10.5" font-family="Noto Serif SC,Songti SC,serif">${s.sub}</text>
              </g>`;
            }).join('')}
          </svg>

          ${pending.length ? `<div class="djh-note-bar red" style="padding:6px 0;margin-bottom:6px;"><strong>待报破招演出</strong>${pending.map(esc).join('；')}</div>` : ''}
          ${ui.trainReceipt ? `<div class="djh-note-bar" style="padding:6px 0;margin-bottom:6px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;"><span>${esc(ui.trainReceipt)}</span><span style="display:inline-flex;align-items:center;gap:6px;">${ui.trainReceiptSendable ? '<button type="button" class="djh-btn on" id="djhSendTrain" style="padding:3px 10px;font-size:11.5px;">带破招令入剧情演出</button>' : ''}<button type="button" class="djh-btn" id="djhDismissTrain" style="padding:2px 8px;font-size:11px;" title="关闭提示">×</button></span></div>` : ''}

          <div class="djh-star-bottom">
            <div class="djh-star-foot-note">
              <span>• 【${esc(activeArt.name)}】· ${esc(activeArt.lineage)}（前辈所录越深，冲破高重越省悟机）</span>
              <span>• 本招破招：拙→灵 ${activeStageCosts[1]}｜灵→意 ${activeStageCosts[2]}｜意→心 ${activeStageCosts[3]}｜心→道 ${activeStageCosts[4]} 悟机</span>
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
    const pityLimit = getEffectivePityLimitLocal(p, realmIdx);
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
            <span>七八生由招意逆推 · 无品级招经同源</span>
            <em>耗 18 悟机 · 初成「灵」</em>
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
      const accent = isDark ? '#d6b676' : '#9a7432';
      const gold = isDark ? '#f4d898' : '#ad8a4b';
      bodyHtml = `
        <div class="djh-gate-strip">
          ${yGate.items.map(it => `<div class="djh-gate-pill ${it.ok ? 'ok' : ''}"><span class="djh-gate-mark">${it.ok ? '✓' : '·'}</span><span>${esc(it.text)}</span></div>`).join('')}
        </div>
        <div class="djh-craft-split">
          <div class="djh-folio-card">
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>壹 · 运劲法门雅名（2～14 字）</label>
              <input class="djh-input" id="djhYjName" value="${esc(ui.yjName)}" maxlength="14" placeholder="如：听雪凝霜劲、寒江敛锋诀">
            </div>
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>贰 · 择定主性相（点选或手写）</label>
              <div class="djh-chip-row" style="margin-bottom:8px;">
                ${yAspects.map(a => `<button type="button" class="djh-chip cel ${ui.yjAspect === a ? 'on' : ''}" data-yj-aspect="${esc(a)}">${esc(a)}</button>`).join('')}
              </div>
              <input class="djh-input" id="djhYjAspect" value="${esc(ui.yjAspect)}" maxlength="16" placeholder="自拟性相，如：清风化劲、沉雷蓄势">
            </div>
            <div class="djh-form-fld" style="margin-bottom:12px;">
              <label>叁 · 逆推束气法度（如何顺着本命招意收束离体真气）</label>
              <input class="djh-input" id="djhYjMethod" value="${esc(ui.yjMethod)}" maxlength="120" placeholder="如：借本命剑意将外放真气束于三寸剑脊，连斩不泄">
            </div>
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:12px;color:var(--f-soft);cursor:pointer;">
              <input type="checkbox" id="djhYjPrimary" ${ui.yjSetPrimary ? 'checked' : ''}>
              <span>落成后立即设为当前主修运劲法门</span>
            </label>
          </div>

          <div class="djh-draft-scroll yj">
            <div class="djh-manual-layout">
              <div class="djh-manual-spine">
                <span class="djh-manual-tag">运劲谱</span>
                <div class="djh-draft-title" id="djhYjPreviewName">${esc(ui.yjName.trim() || '未题运劲名')}</div>
              </div>
              <div class="djh-manual-info">
                <div class="djh-draft-top">
                  <div class="djh-draft-sub">散修逆推 · 无品级招经同源</div>
                  <span class="djh-chop cel" style="font-size:10px;">初成灵</span>
                </div>
                <svg class="djh-emblem-svg" viewBox="0 0 280 76" aria-hidden="true">
                  <circle cx="140" cy="38" r="30" fill="none" stroke="${accent}" stroke-opacity=".35" stroke-width="1"/>
                  <circle cx="140" cy="38" r="21" fill="none" stroke="${gold}" stroke-opacity=".55" stroke-width="1" stroke-dasharray="3 4"/>
                  <circle cx="140" cy="38" r="10" fill="none" stroke="${accent}" stroke-width="1.3"/>
                  <line x1="36" y1="38" x2="108" y2="38" stroke="${accent}" stroke-opacity=".35" stroke-width="1"/>
                  <line x1="172" y1="38" x2="244" y2="38" stroke="${accent}" stroke-opacity=".35" stroke-width="1"/>
                  <circle cx="140" cy="38" r="3.2" fill="${gold}"/>
                  <text x="52" y="32" fill="${accent}" font-size="10" font-family="Noto Serif SC,serif" opacity=".84">六十四脉</text>
                  <text x="188" y="32" fill="${accent}" font-size="10" font-family="Noto Serif SC,serif" opacity=".84">招经同源</text>
                </svg>
                <div class="djh-draft-body">
                  <div class="djh-draft-kv cel">
                    <b>主性相</b>
                    <span id="djhYjPreviewAspect">${esc(ui.yjAspect.trim() || '凝寒')}</span>
                  </div>
                  <div class="djh-draft-kv">
                    <b>行气法度</b>
                    <span id="djhYjPreviewMethod">${esc(ui.yjMethod.trim() || '顺本命招意收束离体真气，与自身武学百分之百招经同源、耗气减半。')}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="djh-manual-foot">
              <div class="djh-manual-note">与上五门拆经下放之运劲法门同档平权，亦是日后扩建百廿八脉自创《玄经》之骨架。</div>
              <div class="djh-manual-stamp" aria-hidden="true">束劲<br>同源</div>
            </div>
          </div>
        </div>

        <div class="djh-star-bottom" style="margin-top:16px;">
          <div class="djh-star-foot-note">
            <span>• 运劲定位：七至八生散修逆推法门（无品级 · 初成「灵」境 · 与自身招式同源）</span>
            <span>• 需消耗 <strong>18</strong> 份悟机（当前余 ${wujiCount} 份）</span>
          </div>
          <button type="button" class="djh-seal-action" id="djhDoCreateYunjin" ${canYj ? '' : 'disabled'}>
            <span class="djh-seal-chop"><b>逆</b><b>推</b><b>束</b><b>劲</b></span>
            <span class="djh-seal-action-txt">
              <strong>${!yGate.realmOk ? '未达六生圆满/七生' : (!yGate.profOk ? '尚缺一门「意」境招' : (!yGate.wujiOk ? `悟机尚缺（需 18）` : (ui.yjName.trim().length < 2 ? '请先拟定法门雅名' : '落印成法 · 写入岁录')))}</strong>
              <span>消耗 18 份悟机 · 初成入「灵」</span>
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
          <div class="djh-folio-card">
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>壹 · 《玄经》经名（2～14 字，天下玄经无品级、只论性相）</label>
              <input class="djh-input" id="djhXjName" value="${esc(ui.xjName)}" maxlength="14" placeholder="如：长天、悲回风、和光同尘">
            </div>
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>贰 · 效法天地物候 / 主性相</label>
              <div class="djh-chip-row" style="margin-bottom:8px;">
                ${xAspects.map(a => `<button type="button" class="djh-chip ${ui.xjAspect === a ? 'on' : ''}" data-xj-aspect="${esc(a)}">${esc(a)}</button>`).join('')}
              </div>
              <input class="djh-input" id="djhXjAspect" value="${esc(ui.xjAspect)}" maxlength="20" placeholder="自拟天地性相">
            </div>
            <div class="djh-form-fld" style="margin-bottom:10px;">
              <label>叁 · 引玄异象（动用天地玄气时身周气象）</label>
              <input class="djh-input" id="djhXjPhenom" value="${esc(ui.xjPhenom)}" maxlength="120" placeholder="如：周身数丈秋风骤冷，草木结霜，剑锋嗡鸣与天风共振">
            </div>
            <div class="djh-xj-flaw-box">
              <div class="djh-form-fld">
                <label style="color:var(--f-red);font-weight:600;">肆 · 真实偏性 / 修习代价（必填，至少 4 字 · 杜绝全能神功）</label>
                <div class="djh-chip-row" style="margin-bottom:8px;">
                  ${xFlaws.map(fl => `<button type="button" class="djh-chip red ${ui.xjFlaw === fl ? 'on' : ''}" data-xj-flaw="${esc(fl)}">${esc(fl.split('：')[0])}</button>`).join('')}
                </div>
                <input class="djh-input" id="djhXjFlaw" value="${esc(ui.xjFlaw)}" maxlength="120" placeholder="必填：如「极寒损脉：连催三息以上须调息温脉，否则气血暗耗」">
              </div>
            </div>
            <label style="display:inline-flex;align-items:center;gap:8px;font-size:12px;color:var(--f-soft);cursor:pointer;margin-top:10px;">
              <input type="checkbox" id="djhXjPrimary" ${ui.xjSetPrimary ? 'checked' : ''}>
              <span>证经落成后立即定为当前主修《玄经》</span>
            </label>
          </div>

          <div class="djh-draft-scroll xj">
            <div class="djh-manual-layout">
              <div class="djh-manual-spine">
                <span class="djh-manual-tag" style="color:var(--f-red);">玄经卷</span>
                <div class="djh-draft-title" id="djhXjPreviewName">${esc(ui.xjName.trim() ? `《${ui.xjName.trim().replace(/[《》]/g, '')}》` : '《未题玄经》')}</div>
              </div>
              <div class="djh-manual-info">
                <div class="djh-draft-top">
                  <div class="djh-draft-sub" style="color:var(--f-red);">百廿八脉鼎炉 · 无品级</div>
                  <span class="djh-chop" style="font-size:10px;">初成意</span>
                </div>
                <svg class="djh-emblem-svg" viewBox="0 0 280 76" aria-hidden="true">
                  <circle cx="140" cy="38" r="32" fill="none" stroke="${gold}" stroke-opacity=".42" stroke-width="1"/>
                  <polygon points="140,8 168,38 140,68 112,38" fill="none" stroke="${red}" stroke-opacity=".58" stroke-width="1"/>
                  <circle cx="140" cy="38" r="16" fill="none" stroke="${gold}" stroke-width="1.2" stroke-dasharray="2 3"/>
                  <circle cx="140" cy="38" r="4" fill="${red}"/>
                  <text x="26" y="42" fill="${gold}" font-size="10" font-family="Noto Serif SC,serif" opacity=".88">百廿八脉</text>
                  <text x="196" y="42" fill="${red}" font-size="10" font-family="Noto Serif SC,serif" opacity=".88">叩玄鼎炉</text>
                </svg>
                <div class="djh-draft-body">
                  <div class="djh-draft-kv">
                    <b>天地性相与异象</b>
                    <span id="djhXjPreviewAspect">${esc(ui.xjAspect.trim() || '秋霜肃杀')} — ${esc(ui.xjPhenom.trim() || '动念引玄，身周数丈气象相随')}</span>
                  </div>
                  <div class="djh-draft-kv red">
                    <b>偏性代价（证经必载）</b>
                    <span id="djhXjPreviewFlaw">${esc(ui.xjFlaw.trim() || '尚未落笔：须写明真实偏性或修习代价，方可落印证经')}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="djh-manual-foot">
              <div class="djh-manual-note"><strong style="color:var(--f-red);">天下回响：</strong>引动天地玄气后，司玄阁、藏兵阁与蛰龙会皆将闻风造册注目。</div>
              <div class="djh-manual-stamp" aria-hidden="true">开山<br>证经</div>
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
      const aGate = checkCustomArtGateLocal(sd, ui.cLineage);
      const canCraft = aGate.ok && ui.cName.trim().length >= 2;
      const styles = ui.cCat === '身法' ? ['贴身', '脱身', '长途'] : (ui.cCat === '秘艺' ? ['点穴', '暗器', '毒蛊', '音律', '易容'] : ['剑', '刀', '拳脚', '枪棍', '奇门']);
      const tierFlavor = {
        '馆传': '市井立架 · 二生+1灵',
        '山传': '一派门户 · 二生+1灵',
        '脉传': '嫡传核心 · 五生+1灵',
        '朝传': '武库制式 · 五生+1灵',
        '蕴意': '宗门镇派 · 七生+2意',
        '心传': '绝世孤本 · 八圆/玄门+2意1心',
      };
      bodyHtml = `
        <div class="djh-sec-h" style="margin-top:2px;">壹 · 择定传承品阶</div>
        <div class="djh-craft-tiers">
          ${Object.entries(CREATE_TIERS).map(([lin, t]) => {
            const profCls = t.initProf === '心' ? 'is-xin' : (t.initProf === '意' ? 'is-yi' : '');
            const gLin = checkCustomArtGateLocal(sd, lin);
            return `
            <button type="button" class="djh-tier-card ${ui.cLineage === lin ? 'on' : ''}" data-craft-lineage="${esc(lin)}" style="${gLin.realmOk && gLin.profOk ? '' : 'opacity:.76;'}">
              <div class="djh-tier-head">
                <span class="djh-tier-name">${esc(lin)}</span>
                <span class="djh-tier-cost">耗 ${t.cost} 悟机</span>
              </div>
              <div class="djh-tier-foot">
                <span class="djh-tier-sub">${esc(tierFlavor[lin] || `初成入「${t.initProf}」境`)}</span>
                <span class="djh-tier-prof ${profCls}">初成${esc(t.initProf)}</span>
              </div>
            </button>`;
          }).join('')}
        </div>

        <div class="djh-gate-strip" style="margin:8px 0 12px;">
          ${aGate.items.map(it => `<div class="djh-gate-pill ${it.ok ? 'ok' : ''}"><span class="djh-gate-mark">${it.ok ? '✓' : '·'}</span><span>${esc(it.text)}</span></div>`).join('')}
        </div>

        <div class="djh-sec-h" style="margin-top:4px;">贰 · 拟定招式名目与路数</div>
        <div class="djh-craft-split">
          <div class="djh-folio-card">
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>招式雅名（2～14 字）</label>
              <input class="djh-input" id="djhCreateName" value="${esc(ui.cName)}" maxlength="14" placeholder="如：听雨断流剑">
            </div>
            <div class="djh-form-fld" style="margin-bottom:13px;">
              <label>武学类别</label>
              <div class="djh-chip-row">
                ${['招式', '身法', '秘艺'].map(c => `<button type="button" class="djh-chip ${ui.cCat === c ? 'on' : ''}" data-craft-cat="${esc(c)}">${esc(c)}</button>`).join('')}
              </div>
              <select class="djh-select" id="djhCreateCat" style="display:none;">
                ${['招式', '身法', '秘艺'].map(c => `<option value="${c}" ${ui.cCat === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div class="djh-form-fld" style="margin-bottom:13px;">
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
              <input class="djh-input" id="djhCreateEssence" value="${esc(ui.cEssence)}" maxlength="120" placeholder="如：以静制动、斜掠听风破中门，收剑无声">
            </div>
          </div>

          <div class="djh-draft-scroll">
            <div class="djh-manual-layout">
              <div class="djh-manual-spine">
                <span class="djh-manual-tag">${esc(ui.cLineage)}</span>
                <div class="djh-draft-title" id="djhArtPreviewName">${esc(ui.cName.trim() || '未题招名')}</div>
              </div>
              <div class="djh-manual-info">
                <div class="djh-draft-top">
                  <div class="djh-draft-sub">${esc(ui.cCat)} · ${esc(ui.cStyle)}</div>
                  <span class="djh-tier-prof ${tier.initProf === '心' ? 'is-xin' : (tier.initProf === '意' ? 'is-yi' : '')}">初成${esc(tier.initProf)}</span>
                </div>
                <div class="djh-draft-body">
                  <div class="djh-draft-kv">
                    <b>招意路数</b>
                    <span id="djhArtPreviewEssence">${esc(ui.cEssence.trim() || '融百家之长自成一派，攻守转合自合己心。')}</span>
                  </div>
                  <div class="djh-draft-kv cel">
                    <b>耗费与同源</b>
                    <span>消耗 ${tier.cost} 份悟机 · 自创招式天然与己身真气相契</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="djh-manual-foot">
              <div class="djh-manual-note">落印后即时入账并写入待报突破，下轮正文由 AI 自然演出顿悟创招并落破招笺。</div>
              <div class="djh-manual-stamp" aria-hidden="true">初成<br>「${esc(tier.initProf)}」</div>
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
              <strong>${!aGate.realmOk ? '修为未达门槛' : (!aGate.profOk ? '武学底子未足' : (!aGate.wujiOk ? `悟机尚缺（需 ${tier.cost}）` : (ui.cName.trim().length < 2 ? '请先拟定招式雅名' : '落印创招 · 写入岁录')))}</strong>
              <span>消耗 ${tier.cost} 份悟机 · 初成入「${esc(tier.initProf)}」</span>
            </span>
          </button>
        </div>
      `;
    }

    return `
      <div class="djh-folio-flow">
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
        ${ui.trainReceipt ? `<div class="djh-note-bar" style="padding:7px 0;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;"><span>${esc(ui.trainReceipt)}</span><span style="display:inline-flex;align-items:center;gap:6px;">${ui.trainReceiptSendable ? '<button type="button" class="djh-btn on" id="djhSendTrain" style="padding:3px 10px;font-size:11.5px;">带破招令入剧情演出</button>' : ''}<button type="button" class="djh-btn" id="djhDismissTrain" style="padding:2px 8px;font-size:11px;" title="关闭提示">×</button></span></div>` : ''}

        ${pillarsHtml}
        ${bodyHtml}
      </div>
    `;
  }

  function renderCal(sd) {
    const t = sd.时序 || {};
    const curM = Math.max(1, Math.min(12, Number(t.月) || 3));
    const curD = Math.max(1, Math.min(30, Number(t.日) || 1));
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

    // 默认锁定当前月份（比如在腊月打开直接看腊月，零滚动）；0 = 全年顺时针（当月置顶）
    const activeMonth = ui.calMonth === null ? curM : Number(ui.calMonth);
    const shortM = ['', '正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
    const prevM = activeMonth >= 1 ? (activeMonth === 1 ? 12 : activeMonth - 1) : (curM === 1 ? 12 : curM - 1);
    const nextM = activeMonth >= 1 ? (activeMonth === 12 ? 1 : activeMonth + 1) : (curM === 12 ? 1 : curM + 1);

    let monthsToShow = [];
    if (activeMonth === 0) {
      // 全年模式：从当月起顺时针循环排列，眼前大事永远在最顶上
      for (let i = 0; i < 12; i++) {
        const m = ((curM - 1 + i) % 12) + 1;
        if (byMonth[m] && byMonth[m].length) monthsToShow.push(m);
      }
    } else {
      monthsToShow = [activeMonth];
    }

    return `
      <div class="djh-page-head" style="margin-bottom:14px;">
        <h2 class="djh-page-title">岁时 · 大景江湖历</h2>
        <span class="djh-page-sub">当前：元狩${t.年 || 2}年${MONTH_CN[curM] || curM + '月'}${curD}日 · ${esc(t.节气 || '')} ｜ 所在：${esc(curProv)}</span>
      </div>

      <div class="djh-cal-up-grid">
        ${upcoming.map(u => `
          <button type="button" class="djh-cal-up-card ${u.delta === 0 ? 'today' : ''}" data-cm="${u.m}" title="点击跳转查看 ${MONTH_CN[u.m]}">
            <div class="djh-cal-up-top">
              <span class="djh-cal-up-days">${u.delta === 0 ? '今日当令' : `${u.delta} 日后`}</span>
              <span>${esc(u.span)}</span>
            </div>
            <div class="djh-cal-up-name">${esc(u.name)}</div>
            <div class="djh-cal-up-sub">${esc(u.kind)} · ${esc(u.prov)}</div>
          </button>
        `).join('')}
      </div>

      <div class="djh-cal-toolbar">
        <div class="djh-filter-row">
          <button type="button" class="djh-btn ${ui.calFilter === 'all' ? 'on' : ''}" data-cf="all">全部（${ALMANAC.length}）</button>
          <button type="button" class="djh-btn ${ui.calFilter === 'sched' ? 'on' : ''}" data-cf="sched">盛会招生</button>
          <button type="button" class="djh-btn ${ui.calFilter === 'fest' ? 'on' : ''}" data-cf="fest">节庆</button>
          <button type="button" class="djh-btn ${ui.calFilter === 'local' ? 'on' : ''}" data-cf="local">本州(${esc(curProv)})</button>
        </div>
        <div class="djh-cal-nav-acts">
          <button type="button" class="djh-btn" data-cm="${prevM}" title="查看上月">‹</button>
          <button type="button" class="djh-btn ${activeMonth === curM ? 'on' : ''}" data-cm="${curM}">当月</button>
          <button type="button" class="djh-btn" data-cm="${nextM}" title="查看下月">›</button>
        </div>
      </div>

      <div class="djh-month-rail" role="tablist" aria-label="十二月岁时速切">
        <button type="button" class="djh-m-pill ${activeMonth === 0 ? 'on' : ''}" data-cm="0" title="按当月起顺排全年">
          <span>全年</span>
          <span class="djh-m-cnt">${filtered.length}</span>
        </button>
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => {
          const cnt = (byMonth[m] || []).length;
          return `<button type="button" class="djh-m-pill ${activeMonth === m ? 'on' : ''} ${m === curM ? 'cur' : ''} ${cnt === 0 ? 'empty' : ''}" data-cm="${m}" title="${MONTH_CN[m]}${m === curM ? '（当前月份）' : ''} · ${cnt} 项">
            <span>${shortM[m]}月</span>
            <span class="djh-m-cnt">${cnt || '·'}</span>
          </button>`;
        }).join('')}
      </div>

      ${monthsToShow.map(m => {
        const list = byMonth[m] || [];
        return `
          <div class="djh-month-block">
            <div class="djh-month-head ${m === curM ? 'now' : ''}">
              <b>${MONTH_CN[m]}${m === curM ? ' · 当令' : ''}</b>
              <span style="font-size:11.5px;color:var(--f-mute);">${list.length ? `${list.length} 项` : '本月无该类岁时'}</span>
            </div>
            ${list.length ? list.map(ev => `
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
            `).join('') : `<div style="font-size:12.5px;color:var(--f-mute);padding:14px 4px;">${MONTH_CN[m]}暂无符合当前筛选的江湖盛会或节庆，可点上方月份或切回「全部」。</div>`}
          </div>
        `;
      }).join('')}
    `;
  }

  const HUD_DUAL_PAIRS = [
    { surface: '小雀', truth: '涂山小雀', unrevealedKey: '小雀', revealedKey: '涂山小雀', preserveSoloTruth: false, keepSoloTruthIfLegacyBond: true },
    { surface: '沈知白', truth: '戚梦洲', unrevealedKey: '沈知白', revealedKey: '戚梦洲', preserveSoloTruth: true, keepSoloTruthIfLegacyBond: false },
    { surface: '七时', truth: '绯夜玥', unrevealedKey: '七时', revealedKey: '七时', preserveSoloTruth: false, keepSoloTruthIfLegacyBond: false },
    { surface: '公子阙', truth: '李空厌', unrevealedKey: '公子阙', revealedKey: '李空厌', preserveSoloTruth: false, keepSoloTruthIfLegacyBond: true },
    { surface: '长夜欢', truth: '温瓷', unrevealedKey: '长夜欢', revealedKey: '长夜欢', preserveSoloTruth: false, keepSoloTruthIfLegacyBond: false },
  ];
  const HUD_NICKNAME_ALIAS_MAP = {
    '阴散人': '阴重华',
    '姜大侠': '姜无断',
    '血观音': '陆离',
    '崇宁太后': '李持盈',
    '太后娘娘': '李持盈',
    '元狩天子': '戚晏',
    '移花宫主': '纪流徽',
    '素月大夫': '李雾月',
    '白发女大夫': '李雾月',
    '老太君': '唐无漪',
    '唐老太君': '唐无漪',
    '鬼新娘': '苏绛雪',
    '八袋女龙头': '辛小满',
  };
  const HUD_XIAOQUE_RULE = { alias: '小雀', age: 16, role: '九华山野酒鬼丫头', sect: '独行', realm: { 境: 0, 阶段: '无' }, hideArts: true, maskNsfw: true, revealPlots: ['青灯醉狐录'], secretRe: /涂山|狐妖|狐仙|山精|妖狐|狐火|青灯幻障|赤尾/ };
  const HUD_QISHI_RULE = { alias: '七时', role: '市井滑头女贼', sect: '江湖散人', realm: { 境: 4, 阶段: '稳固' }, maskNsfw: true, revealPlots: ['金雀错牌'], secretRe: /赤血|魔门|玄二|玄三|玄门|清心戒|绯夜玥|绯夜/ };
  const HUD_LIKY_RULE = { alias: '公子阙', role: '神秘面具名士', sect: '独行', revealPlots: ['龙首开面局'], secretRe: /蛰龙会|龙首|李空厌/ };
  const HUD_CHANGYEHUAN_RULE = { alias: '长夜欢', role: '金雀画舫隔雨轩贵客', sect: '金雀画舫', realm: { 境: 3, 阶段: '稳固' }, maskNsfw: true, revealPlots: [], secretRe: /蛰龙会|暗眼|温瓷|余杭温氏|无相迷踪/ };
  const HUD_HIDDEN_ID_MAP = {
    '沈知白': { role: '大景武成监少监兼实权掌院', sect: '大景武成监', maskNsfw: true, revealPlots: [], secretRe: /永宁|长公主|戚梦洲|女扮男装/ },
    '戚梦洲': { role: '大景永宁长公主', sect: '大景皇室', maskNsfw: true, revealPlots: [], secretRe: /沈知白|武成监掌院/ },
    '七时': HUD_QISHI_RULE,
    '绯夜玥': HUD_QISHI_RULE,
    '小雀': HUD_XIAOQUE_RULE,
    '涂山小雀': HUD_XIAOQUE_RULE,
    '长夜欢': HUD_CHANGYEHUAN_RULE,
    '温瓷': HUD_CHANGYEHUAN_RULE,
    '陆离': { role: '栖凤集游方女医', sect: '江湖散人', realm: { 境: 0, 阶段: '无' }, hideArts: true, revealPlots: [], secretRe: /血观音|白骨观|玄一|拆骨|凶徒/ },
    '曹寂': { role: '大景内廷紫微秘库老太监', sect: '大景内廷', realm: { 境: 2, 阶段: '稳固' }, revealPlots: ['龙首开面局'], secretRe: /天楼|镇宫|紫微垣|无相寂指|缩地成寸/ },
    '陆沉渊': { role: '池州陆氏家主', sect: '池州陆氏', revealPlots: ['断魄夜账', '沧海焚舶_下'], secretRe: /太湖血案|幕后黑手|暗通外戚|海寇|封口/ },
    '郭文渊': { role: '燕云肃王府长史幕僚', sect: '肃王府玄甲军', revealPlots: ['瀚海焚香劫', '御街弹藩录'], secretRe: /阴谋军师|暗通|娑罗教|暗账|走私/ },
    '韩烈': { role: '肃王府玄甲营副统领', sect: '肃王府玄甲军', revealPlots: ['御街弹藩录', '鬼啸断粮案'], secretRe: /暗使|暗杀|劫粮|血洗黑石村|走私/ },
    '邵伯安': { role: '巴丘楚商船行总东家', sect: '巴丘楚商船行', revealPlots: ['青螺净污局'], secretRe: /趁荒囤粮|暗通丐帮|曹文仲|夹带官铁|灰账/ },
    '涂绯烟': { role: '洞庭芦花水寨二当家', sect: '洞庭芦花水寨', revealPlots: ['巴丘夜航录', '青螺净污局'], secretRe: /黑铁运货符|私运黑货|西汊口退路/ },
    '姜无断': { role: '江南高义儒侠', sect: '独行', revealPlots: ['龙首开面局'], secretRe: /蛰龙会/ },
    '公子阙': HUD_LIKY_RULE,
    '李空厌': HUD_LIKY_RULE,
    '阴重华': { role: '独行女魔头「阴散人」', sect: '独行', revealPlots: ['龙首开面局'], secretRe: /蛰龙会/ },
    '严伯衡': { role: '均州百草大药行大东家', sect: '百草大药行', revealPlots: ['玉华血药劫'], secretRe: /血竭|黑药|幕后/ },
    '雾岛萤': { role: '宁海西巷渔女杂役', sect: '江湖散人', revealPlots: ['沧海焚舶_上'], secretRe: /天风流|忍者|倭寇/ },
    '阿依古丽': { role: '绝尘镇西域胡姬舞女', sect: '江湖散人', revealPlots: ['瀚海焚香劫'], secretRe: /娑罗教|香姬/ },
    '厉声': { role: '池州渡口干瘦凶客', sect: '独行', revealPlots: ['断魄夜账'], secretRe: /修罗楼|血影使/ },
    '崔衡之': { role: '致仕礼部右侍郎·衍圣书院名誉大祭酒', sect: '衍圣书院', revealPlots: ['龙首开面局'], secretRe: /蛰龙会|文网大执事|截船血契/ },
    '江照野': { role: '青城剑派隐修太上师叔', sect: '青城剑派', revealPlots: ['龙首开面局'], secretRe: /蛰龙会|西路剑执/ },
    '李衡岳': { role: '河洛李氏祖祠守祠老族叔', sect: '河洛李氏', revealPlots: ['龙首开面局'], secretRe: /蛰龙会|暗阁|龙首/ },
  };

  function mergeNpcForHud(a, b, revealed) {
    const out = Object.assign({}, b, a);
    out.在场 = Boolean((a && a.在场) || (b && b.在场));
    out.生死 = (a && a.生死 === '已死' && b && b.生死 === '已死') ? '已死' : '存活';
    const fA = Number(a && a.好感 || 0);
    const fB = Number(b && b.好感 || 0);
    out.好感 = fA === 0 ? fB : (fB === 0 ? fA : (Math.abs(fB) > Math.abs(fA) ? fB : fA));
    const rA = Number((a && a.境界 && a.境界.境) || 0);
    const rB = Number((b && b.境界 && b.境界.境) || 0);
    out.境界 = rB > rA ? b.境界 : a.境界;
    out.年龄 = Math.max(Number(a && a.年龄 || 0), Number(b && b.年龄 || 0)) || (a && a.年龄) || (b && b.年龄);
    out.身份已揭晓 = Boolean(revealed);
    if (a && a.常用招式 && b && b.常用招式 && typeof a.常用招式 === 'object' && typeof b.常用招式 === 'object' && !Array.isArray(a.常用招式) && !Array.isArray(b.常用招式)) {
      out.常用招式 = Object.assign({}, b.常用招式, a.常用招式);
    }
    if (a && a.运劲与玄经 && b && b.运劲与玄经 && typeof a.运劲与玄经 === 'object' && typeof b.运劲与玄经 === 'object' && !Array.isArray(a.运劲与玄经) && !Array.isArray(b.运劲与玄经)) {
      out.运劲与玄经 = Object.assign({}, b.运劲与玄经, a.运劲与玄经);
    }
    if (a && a.随身物 && b && b.随身物 && typeof a.随身物 === 'object' && typeof b.随身物 === 'object' && !Array.isArray(a.随身物) && !Array.isArray(b.随身物)) {
      out.随身物 = Object.assign({}, b.随身物, a.随身物);
    }
    return out;
  }

  function mergeAliasPhantomForHud(canonObj, phantomObj) {
    const revealed = Boolean((canonObj && canonObj.身份已揭晓 === true) || (phantomObj && phantomObj.身份已揭晓 === true));
    const merged = mergeNpcForHud(canonObj, phantomObj, revealed);
    if (phantomObj && typeof phantomObj.心声 === 'string' && phantomObj.心声.trim() && phantomObj.心声.trim() !== '无') {
      merged.心声 = phantomObj.心声.trim();
    }
    if (phantomObj && Number.isFinite(Number(phantomObj.好感)) && Number(phantomObj.好感) !== 0) {
      merged.好感 = Number(phantomObj.好感);
    }
    if (phantomObj && phantomObj.在场 === false && !phantomObj.身份) {
      merged.在场 = false;
    }
    return merged;
  }

  function getDedupedNpcEntries(sd) {
    if (!sd || !sd.人物 || typeof sd.人物 !== 'object') return [];
    const doneArr = (sd.江湖 && sd.江湖.剧情线 && Array.isArray(sd.江湖.剧情线.已完成)) ? sd.江湖.剧情线.已完成 : [];
    const raw = {};
    for (const [k, v] of Object.entries(sd.人物)) {
      if (k === '$meta' || !v || typeof v !== 'object') continue;
      raw[k] = v;
    }
    for (const pair of HUD_DUAL_PAIRS) {
      const hasS = Object.prototype.hasOwnProperty.call(raw, pair.surface);
      const hasT = Object.prototype.hasOwnProperty.call(raw, pair.truth);
      if (!hasS && !hasT) continue;
      const sObj = hasS ? raw[pair.surface] : null;
      const tObj = hasT ? raw[pair.truth] : null;
      const rule = HUD_HIDDEN_ID_MAP[pair.truth] || HUD_HIDDEN_ID_MAP[pair.surface];
      const revealed = Boolean((sObj && sObj.身份已揭晓 === true) || (tObj && tObj.身份已揭晓 === true) || (rule && Array.isArray(rule.revealPlots) && rule.revealPlots.some(p => doneArr.includes(p))));
      if (hasS && hasT) {
        const tgt = revealed ? pair.revealedKey : pair.unrevealedKey;
        const merged = revealed ? mergeNpcForHud(tObj, sObj, true) : mergeNpcForHud(sObj, tObj, false);
        delete raw[pair.surface];
        delete raw[pair.truth];
        raw[tgt] = merged;
      } else if (hasS && !hasT && revealed && pair.surface !== pair.revealedKey) {
        raw[pair.revealedKey] = Object.assign({}, sObj, { 身份已揭晓: true });
        delete raw[pair.surface];
      } else if (!hasS && hasT && revealed) {
        raw[pair.truth] = Object.assign({}, tObj, { 身份已揭晓: true });
      }
    }
    for (const k of Object.keys(raw)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) continue;
      const obj = raw[k];
      if (!obj || typeof obj !== 'object') continue;
      const alias = typeof obj.表层姓名 === 'string' ? obj.表层姓名.trim() : '';
      if (alias && alias !== k && Object.prototype.hasOwnProperty.call(raw, alias)) {
        raw[k] = mergeAliasPhantomForHud(obj, raw[alias]);
        delete raw[alias];
      }
    }
    for (const [alias, canon] of Object.entries(HUD_NICKNAME_ALIAS_MAP)) {
      if (Object.prototype.hasOwnProperty.call(raw, canon) && Object.prototype.hasOwnProperty.call(raw, alias)) {
        raw[canon] = mergeAliasPhantomForHud(raw[canon], raw[alias]);
        delete raw[alias];
      }
    }
    return Object.entries(raw);
  }

  function maskNpcForHud(name, n, sd) {
    const doneArr = (sd && sd.江湖 && sd.江湖.剧情线 && Array.isArray(sd.江湖.剧情线.已完成)) ? sd.江湖.剧情线.已完成 : [];
    const rule = HUD_HIDDEN_ID_MAP[name];
    const hasCustom = Boolean(n && (n.表层姓名 || n.表层身份 || n.表层势力));
    const revealed = Boolean((n && n.身份已揭晓 === true) || (rule && Array.isArray(rule.revealPlots) && rule.revealPlots.some(p => doneArr.includes(p))));
    if ((!rule && !hasCustom) || revealed) {
      return {
        dispName: name,
        age: n && n.年龄,
        role: (n && n.身份) || '身份未明',
        sect: (n && n.势力) || '独行',
        realmObj: n && n.境界,
        thought: (n && n.心声 && String(n.心声).trim()) || '',
        masked: false,
        maskNsfw: false,
        hideArts: false,
        secretRe: null,
      };
    }
    const dispName = (n && n.表层姓名) || (rule && rule.alias) || name;
    let role = (n && n.表层身份) || (n && n.身份) || '';
    if (!(n && n.表层身份) && rule && rule.role && (!role || (rule.secretRe && rule.secretRe.test(String(role))))) role = rule.role;
    let sect = (n && n.表层势力) || (n && n.势力) || '';
    if (!(n && n.表层势力) && rule && rule.sect && (!sect || (rule.secretRe && rule.secretRe.test(String(sect))))) sect = rule.sect;
    let realmObj = n && n.境界;
    if (rule && rule.realm && realmObj) {
      if (typeof realmObj === 'object' && Number(realmObj.境 || 0) > rule.realm.境) {
        realmObj = { 境: rule.realm.境, 阶段: rule.realm.阶段 };
      } else if (typeof realmObj === 'string') {
        realmObj = { 境: rule.realm.境, 阶段: rule.realm.阶段 };
      }
    }
    const age = (rule && rule.age && Number(n && n.年龄 || 0) > 40) ? rule.age : (n && n.年龄);
    let thought = (n && n.心声 && String(n.心声).trim()) || '';
    if (rule && rule.secretRe && thought && rule.secretRe.test(thought)) {
      thought = '神色从容，心事深藏不露。';
    }
    return {
      dispName,
      age,
      role: role || '身份未明',
      sect: sect || '独行',
      realmObj,
      thought,
      masked: true,
      maskNsfw: Boolean(rule && rule.maskNsfw),
      hideArts: Boolean(rule && rule.hideArts),
      secretRe: (rule && rule.secretRe) || null,
    };
  }

  function renderNpcListHtml(sd) {
    const npcs = getDedupedNpcEntries(sd);
    const q = String(ui.npcQuery || '').trim();
    const list = npcs.filter(([name, n]) => {
      if (!n || typeof n !== 'object') return false;
      if (ui.npcFilter === 'here' && !n.在场) return false;
      if (ui.npcFilter === 'dead' && n.生死 !== '已死') return false;
      if (ui.npcFilter === 'alive' && n.生死 === '已死') return false;
      const mv = maskNpcForHud(name, n, sd);
      if (q && !(`${mv.dispName}${mv.role}${mv.sect}${n.位置 || ''}`).includes(q)) return false;
      return true;
    });
    if (!list.length) {
      return '<div style="flex:1;display:flex;align-items:center;justify-content:center;font-size:13.5px;color:var(--f-mute);letter-spacing:.12em;">暂未录入符合条件的江湖人物。</div>';
    }
    let activeIdx = list.findIndex(([nm]) => nm === ui.selNpcName);
    if (activeIdx < 0) activeIdx = 0;
    const [name, n] = list[activeIdx];
    ui.selNpcName = name;
    const mv = maskNpcForHud(name, n, sd);
    const dispName = mv.dispName;

    const dead = n.生死 === '已死';
    const fav = Number(n.好感 || 0);
    const pctClamp = Math.max(2, Math.min(98, ((fav + 200) / 400) * 100));
    const showThought = ui.revealedThoughts.has(name);
    const realmText = mv.realmObj && typeof mv.realmObj === 'object' ? getRealmName(mv.realmObj) : (typeof mv.realmObj === 'string' ? mv.realmObj : '深浅未明');
    const hp = (n.气血 && n.气血.当前 != null) ? n.气血.当前 : 100;
    const qi = (n.真气 && n.真气.当前 != null) ? n.真气.当前 : 100;
    const rawYunjin = n.运劲与玄经;
    const fmtYunjin = (raw) => {
      if (!raw) return '无';
      if (typeof raw === 'string') return raw.trim() && raw.trim() !== '无' ? raw.trim() : '无';
      if (Array.isArray(raw)) {
        const arr = raw.map(x => (typeof x === 'string' ? x.trim() : (x && x.名称) || '')).filter(s => s && s !== '无');
        return arr.length ? arr.join('、') : '无';
      }
      if (typeof raw === 'object') {
        if (typeof raw.名称 === 'string' && !Object.keys(raw).some(k => !['名称', '类别', '领悟度', '特质', '$meta'].includes(k))) {
          return raw.名称.trim() && raw.名称.trim() !== '无' ? `${raw.名称.trim()}（${raw.类别 || '运劲'}·${raw.领悟度 || '拙'}）` : '无';
        }
        const arr = Object.entries(raw)
          .filter(([k, v]) => k !== '$meta' && k !== '$__META_EXTENSIBLE__$' && k && k !== '无' && v)
          .map(([k, v]) => (typeof v === 'object' ? `${k}（${v.类别 || '运劲'}·${v.领悟度 || '拙'}）` : k));
        return arr.length ? arr.join('、') : '无';
      }
      return '无';
    };
    const fmtZhaoshi = (raw) => {
      if (!raw) return '无';
      if (typeof raw === 'string') return raw.trim() && raw.trim() !== '无' ? raw.trim() : '无';
      if (Array.isArray(raw)) {
        const arr = raw.map(x => (typeof x === 'string' ? x.trim() : (x && x.名称) || '')).filter(s => s && s !== '无');
        return arr.length ? arr.join('、') : '无';
      }
      if (typeof raw === 'object') {
        if (typeof raw.名称 === 'string' && !Object.keys(raw).some(k => !['名称', '流派', '类别', '传承', '阶位', '领悟度', '耗气', '路数', '配套同源', '$meta'].includes(k))) {
          return raw.名称.trim() && raw.名称.trim() !== '无' ? `${raw.名称.trim()}（${raw.传承 || '馆传'}·${raw.流派 || '拳脚'}·${raw.领悟度 || '拙'}）` : '无';
        }
        const arr = Object.entries(raw)
          .filter(([k, v]) => k !== '$meta' && k !== '$__META_EXTENSIBLE__$' && k && k !== '无' && v)
          .map(([k, v]) => (typeof v === 'object' ? `${k}（${v.传承 || '馆传'}·${v.流派 || '拳脚'}·${v.领悟度 || '拙'}）` : k));
        return arr.length ? arr.join('、') : '无';
      }
      return '无';
    };
    const filterSecretMap = (raw, re) => {
      if (!raw) return raw;
      if (typeof raw === 'string') return re && re.test(raw) ? '' : raw;
      if (Array.isArray(raw)) return raw.filter(x => !re || !re.test(String(typeof x === 'string' ? x : (x && x.名称) || '')));
      if (!re || typeof raw !== 'object') return raw;
      if (typeof raw.名称 === 'string' && re.test(raw.名称)) return '';
      const out = {};
      for (const [k, v] of Object.entries(raw)) {
        if (!re.test(String(k))) out[k] = v;
      }
      return out;
    };
    const yunjin = (mv.masked && mv.hideArts) ? '无' : fmtYunjin(mv.masked && mv.secretRe ? filterSecretMap(rawYunjin, mv.secretRe) : rawYunjin);
    const zhaoshi = (mv.masked && mv.hideArts) ? '无' : fmtZhaoshi(mv.masked && mv.secretRe ? filterSecretMap(n.常用招式, mv.secretRe) : n.常用招式);
    const rawWpnStr = n.手持兵刃 ? (typeof n.手持兵刃 === 'string' ? (n.手持兵刃 === '无' ? '无' : n.手持兵刃) : `${n.手持兵刃.名称}（${n.手持兵刃.品阶 || '寻常'}）`) : '无';
    const wpn = (mv.masked && (mv.hideArts || (mv.secretRe && mv.secretRe.test(String(rawWpnStr))))) ? '无' : rawWpnStr;
    const items = n.随身物 && typeof n.随身物 === 'object' && !Array.isArray(n.随身物)
      ? Object.entries(n.随身物).filter(([k, v]) => k !== '$meta' && !(mv.masked && mv.secretRe && mv.secretRe.test(String((v && v.名称) || k))))
      : [];
    const itemText = typeof n.随身物 === 'string'
      ? ((n.随身物.trim() && n.随身物.trim() !== '无' && !(mv.masked && mv.secretRe && mv.secretRe.test(n.随身物))) ? n.随身物.trim() : '无')
      : (items.length ? items.map(([k, v]) => `${(v && v.名称) || k}${(v && Number(v.数量) > 1) ? '×' + v.数量 : ''}`).join('、') : '无');
    const injs = Array.isArray(n.伤势) ? n.伤势.filter(x => x && x !== '$__META_EXTENSIBLE__$') : [];
    const thought = mv.thought;
    const cgSpecDisp = resolvePortraitSpec(dispName, { allowNsfw: !mv.maskNsfw, sd: ui.stat || {} });
    const portraitKey = cgSpecDisp ? dispName : name;
    const cgSpec = cgSpecDisp || resolvePortraitSpec(name, { allowNsfw: !mv.maskNsfw, sd: ui.stat || {} });
    const ambImgHtml = cgSpec ? portraitImgTag(cgSpec, '', 'object-position:50% 22%;').replace('<img ', '<img class="djh-npc-ambient" aria-hidden="true" ') : '';

    return `
      ${ambImgHtml}
      <div class="djh-npc-dossier ${cgSpec ? '' : 'no-art'}" style="${dead ? 'opacity:.86;' : ''}">
        ${cgSpec ? `<div class="djh-npc-cg-wrap">
          <button type="button" class="djh-npc-cg-card" data-cg-open="${esc(portraitKey)}" title="点击赏鉴全卷丹青">
            ${portraitImgTag(cgSpec, dispName, 'object-position:50% 18%;')}
          </button>
          ${cgSpec.total > 1 ? `<button type="button" class="djh-npc-cg-swap" data-cg-cycle="${esc(portraitKey)}" title="切换「${esc(dispName)}」下一幅立绘">↻ ${cgSpec.idx + 1}/${cgSpec.total}</button>` : ''}
          ${cgSpec.nsfwUnlocked ? `<button type="button" class="djh-npc-cg-swap" style="left:8px;right:auto;${cgSpec.isNsfw ? 'background:var(--f-red);color:#fff;border-color:var(--f-red);' : 'border-color:var(--f-red);color:var(--f-red);'}" data-cg-nsfw-toggle="${esc(portraitKey)}" title="${cgSpec.isNsfw ? '切回常规丹青' : '展阅私藏秘卷'}">${cgSpec.isNsfw ? `常卷` : `秘卷 ${cgSpec.nsfwTotal}`}</button>` : ''}
          <span class="djh-npc-cg-open-hint">${cgSpec.isNsfw ? '私藏秘卷 · 轻点赏全卷' : '轻点立绘 · 赏全卷'}</span>
        </div>` : `<div class="djh-npc-seal-stage">
          ${makeSealHtml(dispName)}
          <span class="djh-npc-seal-wm">${esc(realmText)}</span>
        </div>`}
        <div class="djh-npc-ed">
          <div class="djh-npc-ed-head">
            <div class="djh-npc-ed-name-row">
              <h3 class="djh-npc-ed-name">${esc(dispName)}</h3>
              <div class="djh-npc-ed-badges">
                ${n.在场 ? '<span class="djh-chop cel">在场</span>' : ''}
                ${({ '岑清昼': '驳', '纪流徽': '夫诸', '白云裳': '钦原', '鲁川': '天狗' })[name] ? `<span class="djh-chop" style="border-color:rgba(165,52,46,.45);color:var(--f-red);">伴兽 · ${({ '岑清昼': '驳', '纪流徽': '夫诸', '白云裳': '钦原', '鲁川': '天狗' })[name]}</span>` : ''}
                ${dead ? '<span class="djh-chop">已逝</span>' : ''}
              </div>
            </div>
            <div class="djh-npc-ed-sub">
              <div class="djh-npc-ed-realm">
                <span>${esc(realmText)}</span>
                <span class="djh-mini-seal">${esc((realmText || '初').slice(0, 2))}</span>
              </div>
              <div class="djh-npc-ed-id">${esc([mv.sect || '独行', mv.role || '身份未明', n.性别 || '', mv.age ? mv.age + '岁' : ''].filter(Boolean).join(' · '))}</div>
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
          const imv = maskNpcForHud(nm, item, sd);
          const sp = resolvePortraitSpec(imv.dispName, { slot: 'closeup' }) || resolvePortraitSpec(nm, { slot: 'closeup' });
          const isCur = nm === name;
          const rTxt = imv.realmObj && typeof imv.realmObj === 'object' ? getRealmName(imv.realmObj) : (typeof imv.realmObj === 'string' ? imv.realmObj : '');
          return `<button type="button" class="djh-npc-chip ${isCur ? 'on' : ''}" data-npc-select="${esc(nm)}" data-npc-toggle="${esc(nm)}">
            <span class="djh-npc-chip-ava">${sp ? portraitImgTag(sp, imv.dispName) : esc(Array.from(imv.dispName)[0] || '印')}</span>
            <span class="djh-npc-chip-meta">
              <span class="djh-npc-chip-name">${esc(imv.dispName)}</span>
              <span class="djh-npc-chip-sub">${esc(rTxt || imv.sect || '江湖')}</span>
            </span>
          </button>`;
        }).join('')}
      </div>
    `;
  }

  function renderNpcs(sd) {
    const npcs = getDedupedNpcEntries(sd);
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

      <div class="djh-2col" style="gap:16px;">
        <div class="djh-map-panel">
          <div class="djh-sec-h" style="margin-top:0;">${esc(sel)} · 治所${esc(node.cap)}${selAlert.badge ? ` <span class="djh-chop" style="margin-left:6px;">${esc(selAlert.badge)}</span>` : ''}</div>
          ${node.poem ? `<div class="djh-note-bar" style="font-style:italic;letter-spacing:.08em;line-height:1.85;margin-bottom:10px;">「${esc(node.poem)}」</div>` : ''}
          ${selAlert.note ? `<div class="djh-note-bar red" style="margin-bottom:10px;"><strong>本州态势</strong>${esc(selAlert.note)}</div>` : ''}
          <div style="font-size:12.5px;color:var(--f-soft);line-height:1.75;margin-bottom:10px;">${esc(node.desc)}</div>
          ${Object.entries(nbs).map(([to, [f, h, r]]) =>
            `<div class="djh-row"><span><strong>往 ${esc(to)}</strong>（${esc(r)}）</span><span style="color:var(--f-gold);font-size:12px;font-weight:600;">步 ${f} 日 / 马 ${h} 日</span></div>`
          ).join('')}
          ${sel !== curProv ? `<button type="button" class="djh-btn on" id="djhTravelBtn" style="margin-top:12px;">启程前往${esc(sel)}</button>` : ''}
        </div>
        <div class="djh-map-panel">
          <div class="djh-sec-h" style="margin-top:0;">剧情线与近日听风</div>
          <div class="djh-row"><span>当前激活线</span><span class="djh-chop ${pl.当前 ? '' : 'cel'}">${esc(pl.当前 || '空闲 · 自由游历')}</span></div>
          ${recs.length ? `<div class="djh-row"><span>已结卷宗</span><span style="font-size:12px;color:var(--f-soft);">${recs.map(([k, v]) => `${esc(k)}（${esc(v)}）`).join('、')}</span></div>` : ''}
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

  function getValidUndoStack() {
    const curLen = getCurrentChatLen();
    ui.txUndoStack = (ui.txUndoStack || []).filter(tx => tx && tx.chatLen === curLen);
    return ui.txUndoStack;
  }

  function renderUndoButtonHtml() {
    const stack = getValidUndoStack();
    if (!stack.length) return '';
    const top = stack[stack.length - 1];
    const hint = top.refundWen > 0 ? `退 ${formatSilver(top.refundWen)}` : '复原';
    return `<button type="button" class="djh-btn red" data-tx-undo="1" style="margin-left:8px;flex-shrink:0;" title="本轮尚未发话推进剧情前可随时撤回测试交易">撤回「${esc(top.label)}」（${hint}）</button>`;
  }

  function renderBeastCalliSeal(seal, name, size) {
    const ch = esc((seal || name || '兽').slice(0, 1));
    const cls = size === 'lg' ? 'lg' : 'sm';
    const inkSvg = '<svg class="djh-beast-calli-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">'
      + '<path d="M22 64 C16 34, 42 14, 72 18 C98 22, 108 46, 102 74 C96 98, 68 108, 42 102 C28 98, 22 86, 26 74" stroke="rgba(165,52,46,0.34)" stroke-width="5.2" stroke-linecap="round" stroke-dasharray="180 12 42 8"/>'
      + '<path d="M30 26 C52 16, 86 20, 98 44 C106 66, 94 94, 64 102" stroke="rgba(184,148,79,0.28)" stroke-width="2.2" stroke-linecap="round"/>'
      + '<circle cx="96" cy="24" r="3.4" fill="rgba(165,52,46,0.36)"/><circle cx="104" cy="34" r="1.8" fill="rgba(165,52,46,0.28)"/>'
      + '<circle cx="20" cy="92" r="2.6" fill="rgba(165,52,46,0.30)"/><circle cx="28" cy="100" r="1.5" fill="rgba(184,148,79,0.35)"/>'
      + '</svg>';
    return `<div class="djh-beast-calli ${cls}" aria-label="${esc(name || ch)}兽印">${inkSvg}<span class="djh-beast-calli-ch">${ch}</span></div>`;
  }

  function renderBeasts(sd) {
    const econ = getEconEngine();
    const p = sd.主角 || {};
    const silver = Number(p.银两 || 0);
    const mt = p.坐骑与伴兽 && typeof p.坐骑与伴兽 === 'object' && p.坐骑与伴兽.名称 ? p.坐骑与伴兽 : null;
    const inCombat = !!(sd.交锋 && sd.交锋.是否交锋);
    const codex = (econ && econ.SHANHAI_BEAST_CODEX) || [];
    const costs = econ ? econ.getCareCosts(mt, sd) : { feed: 500, feast: 2000, heal: 2000, armor: 35000 };
    const matchedCodex = mt ? codex.find(x => mt.名称.includes(x.name)) : null;
    const mtSeal = matchedCodex ? matchedCodex.seal : (mt && mt.类别 === '异兽' ? '兽' : '驹');
    const undoBtn = renderUndoButtonHtml();

    let bodyHtml = '';
    if (mt) {
      const aff = Math.max(0, Math.min(100, Number(mt.亲近 ?? 55)));
      const cond = mt.体况 || '寻常';
      const needHeal = cond === '疲惫' || cond === '受伤';
      const armorName = mt.类别 === '异兽' ? '玄铁护兽甲' : '精钢护马铠';
      const hasArmor = Boolean(mt.鞍甲);
      const bondInfo = (mt.类别 === '异兽' && econ && typeof econ.getBeastBondTier === 'function')
        ? econ.getBeastBondTier(aff)
        : null;
      const condPct = (cond === '充盈' || cond === '健旺') ? 100 : (cond === '寻常' ? 78 : (cond === '疲惫' ? 42 : 20));
      bodyHtml = `
        <div class="djh-beast-showcase">
          <div style="display:flex;align-items:center;gap:22px;flex-wrap:wrap;">
            ${renderBeastCalliSeal(mtSeal, mt.名称, 'lg')}
            <div style="flex:1;min-width:220px;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="font-size:21px;letter-spacing:.14em;color:var(--f-ink);">${esc(mt.名称)}</strong>
                <span class="djh-chop cel">${esc(mt.品阶 || mt.类别 || '良驹')}</span>
                <span class="djh-chop ${needHeal ? '' : 'cel'}" style="${needHeal ? 'border-color:rgba(165,52,46,.5);color:var(--f-red);' : ''}">体况 · ${esc(cond)}</span>
                ${mt.折合境界 > 0 ? `<span class="djh-chop mute">折合境 ${mt.折合境界}</span>` : ''}
                ${bondInfo ? `<span class="djh-chop cel">${esc(bondInfo.tier)}</span>` : ''}
                ${hasArmor ? `<span class="djh-chop mute">${esc(mt.鞍甲)}</span>` : ''}
              </div>
              <div class="djh-beast-bars">
                <div>
                  <div class="djh-v-lbl"><span>亲近灵犀</span><span>${aff} / 100</span></div>
                  <div class="djh-v-track"><div class="djh-v-fill gold" style="width:${aff}%;"></div></div>
                </div>
                <div>
                  <div class="djh-v-lbl"><span>体况精气</span><span style="color:${needHeal ? 'var(--f-red)' : 'var(--f-ink)'};">${esc(cond)}</span></div>
                  <div class="djh-v-track"><div class="djh-v-fill ${needHeal ? 'hp' : 'qi'}" style="width:${condPct}%;"></div></div>
                </div>
              </div>
            </div>
          </div>
          <div class="djh-beast-specs">
            <div class="djh-beast-spec">
              <b>脚力与特质</b>
              <span>跨州脚力减免 <strong style="color:var(--f-gold);">${mt.脚力减免 || 0}%</strong>${needHeal ? '（体况不佳暂减半）' : ''}${mt.特质 ? ' · ' + esc(mt.特质) : ''}</span>
            </div>
            ${matchedCodex && matchedCodex.dailyForm ? `<div class="djh-beast-spec"><b>日常微相</b><span>${esc(matchedCodex.dailyForm)}</span></div>` : ''}
            ${bondInfo ? `<div class="djh-beast-spec"><b>灵犀传念</b><span>${esc(bondInfo.desc)}</span></div>` : ''}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:14px;border-top:1px solid var(--f-line);">
            <button type="button" class="djh-btn on" ${inCombat ? 'disabled' : ''} data-beast-care="feed">${mt.类别 === '异兽' ? '灵料喂养' : '草料照料'}（${formatSilver(costs.feed)}）</button>
            <button type="button" class="djh-btn" ${inCombat ? 'disabled' : ''} data-beast-care="feast">${mt.类别 === '异兽' ? '珍材滋养' : '精料加餐'}（${formatSilver(costs.feast)}）</button>
            <button type="button" class="djh-btn ${needHeal ? 'red' : ''}" ${inCombat || !needHeal ? 'disabled' : ''} data-beast-care="heal">延医调理（${formatSilver(costs.heal)}）</button>
            ${hasArmor ? '' : `<button type="button" class="djh-btn" ${inCombat ? 'disabled' : ''} data-beast-care="armor">配妥${armorName}（${formatSilver(costs.armor)}）</button>`}
          </div>
          <div style="font-size:12px;color:var(--f-mute);line-height:1.6;">
            连日跨州奔波会损耗体况；常以精料或珍材照料可维持脚力与亲近度。若欲查阅天下十全异兽，请点右上角「风物志 · 山海异兽」。
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="djh-beast-showcase" style="align-items:center;text-align:center;padding:38px 22px;">
          ${renderBeastCalliSeal('驹', '良驹', 'lg')}
          <div style="font-size:16.5px;font-weight:600;color:var(--f-ink);letter-spacing:.12em;">尚未购置坐骑或结缘伴兽</div>
          <div style="font-size:13px;color:var(--f-soft);max-width:440px;line-height:1.8;">
            前往「坊市 → 百货名铺」购置州府良驹，即可按脚力缩减十二州跨州赶路天数；若在徐海赤草北原逢极罕见机缘，更有望与无主神骏「乘黄」结缘。
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
            <button type="button" class="djh-btn on" id="djhGoMarketMounts">前往坊市选购良驹</button>
            <button type="button" class="djh-btn" id="djhOpenFwBeasts">前往风物志 · 山海异兽录</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="djh-folio-flow">
        <div class="djh-page-head" style="margin-bottom:2px;">
          <h2 class="djh-page-title">驭兽 · 良驹与伴兽</h2>
          <span class="djh-page-sub" style="display:inline-flex;align-items:center;gap:10px;">
            <span>随身盘缠：${formatSilver(silver)}</span>
            <button type="button" class="djh-btn" id="djhOpenFwBeastsTop" style="font-size:11.5px;padding:3px 10px;">风物志 · 山海异兽录</button>
          </span>
        </div>
        <div class="djh-stat-strip">
          <div class="djh-stat-cell"><div class="djh-stat-k">当前坐骑 / 伴兽</div><div class="djh-stat-v ${mt ? 'cel' : ''}">${mt ? esc(mt.名称) : '尚未购置'}</div></div>
          <div class="djh-stat-cell"><div class="djh-stat-k">品阶定位</div><div class="djh-stat-v">${mt ? esc(mt.品阶 || mt.类别 || '良驹') : '—'}</div></div>
          <div class="djh-stat-cell"><div class="djh-stat-k">跨州脚力减免</div><div class="djh-stat-v cel">${mt ? `${mt.脚力减免 || 0}%` : '0%'}</div></div>
          <div class="djh-stat-cell"><div class="djh-stat-k">体况与亲近</div><div class="djh-stat-v ${mt && (mt.体况 === '疲惫' || mt.体况 === '受伤') ? 'red' : ''}">${mt ? `${esc(mt.体况 || '寻常')} · ${Number(mt.亲近 ?? 55)}/100` : '—'}</div></div>
        </div>
        ${(ui.beastMsg || undoBtn) ? `<div class="djh-note-bar" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;"><span><strong>驭兽回执</strong>${esc(ui.beastMsg || '本轮尚未发话前可撤回上笔测试交易')}</span>${undoBtn}</div>` : ''}
        ${bodyHtml}
      </div>
    `;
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
      const mkt = econ ? econ.getMarketQuotes(sd) : { curProv, quotes: [], supplies: [], highGoods: [], mounts: [] };
      const bag = (sd.行囊 && typeof sd.行囊 === 'object') ? sd.行囊 : {};
      const myMount = sd.主角 && sd.主角.坐骑与伴兽;
      const localGoods = mkt.quotes.filter(q => q.isLocal);
      const ownedForeign = mkt.quotes.filter(q => !q.isLocal && bag[q.name] && Number(bag[q.name].数量 || 0) > 0);
      const otherForeign = mkt.quotes.filter(q => !q.isLocal && !(bag[q.name] && Number(bag[q.name].数量 || 0) > 0));
      const foreignGoods = [...ownedForeign, ...otherForeign.slice(0, Math.max(0, 6 - ownedForeign.length))];
      const highGear = (mkt.highGoods || []).filter(x => x.kind !== '籍');
      const highManuals = (mkt.highGoods || []).filter(x => x.kind === '籍');
      contentHtml = `
        ${gate.ok
          ? `<div class="djh-note-bar" style="margin-bottom:10px;"><strong>${esc(curProv)}百货名铺</strong>实扣银两购置良驹、名器宝甲、秘药、武学秘籍与特产；购入兵甲/丹药/秘籍后可于「岁录 → 行囊装备」一键执用、服用或研习。</div>`
          : `<div class="djh-note-bar red" style="margin-bottom:10px;"><strong>场景门控锁定</strong>${esc(gate.reason)}（当前仅作随身《十二州行情录》只读翻阅）。</div>`}
        ${(ui.marketMsg || renderUndoButtonHtml()) ? `<div class="djh-note-bar" style="margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;"><span><strong>货栈回执</strong>${esc(ui.marketMsg || '本轮尚未发话前可撤回上笔测试交易')}</span>${renderUndoButtonHtml()}</div>` : ''}

        <div class="djh-sec-h">壹 · 州府马市良驹（缩减十二州跨州赶路天数）</div>
        <div class="djh-goods-grid">
          ${(mkt.mounts || []).map(m => {
            const same = myMount && myMount.名称 === m.name;
            return `<div class="djh-goods-card ${same ? 'owned' : ''}">
              <div>
                <div class="djh-goods-head"><strong>${esc(m.name)}</strong><span class="djh-goods-price">${formatSilver(m.buyWen)}</span></div>
                <div class="djh-goods-sub">${esc(m.grade)} · 脚力减免 ${m.speedPct}% · ${esc(m.trait)}${same ? '（当前乘骑）' : ''}</div>
              </div>
              <div class="djh-goods-acts">
                <button type="button" class="djh-btn ${gate.ok && !same ? 'on' : ''}" ${gate.ok && !same ? '' : 'disabled'} data-buy-mount="${esc(m.id)}">${same ? '已乘骑' : (myMount && myMount.类别 === '良驹' ? '折抵换购' : '购入乘骑')}</button>
              </div>
            </div>`;
          }).join('')}
        </div>

        <div class="djh-sec-h">贰 · 名器兵甲与上等秘药</div>
        <div class="djh-goods-grid">
          ${highGear.map(s => `
            <div class="djh-goods-card">
              <div>
                <div class="djh-goods-head"><strong>${esc(s.name)}</strong><span class="djh-goods-price">${formatSilver(s.buyWen)}</span></div>
                <div class="djh-goods-sub">${esc(s.grade)} · ${esc(s.desc)}</div>
              </div>
              <div class="djh-goods-acts">
                <button type="button" class="djh-btn ${gate.ok ? 'on' : ''}" ${gate.ok ? '' : 'disabled'} data-buy-name="${esc(s.name)}" data-buy-wen="${s.buyWen}" data-buy-desc="${esc(s.desc)}">买 1 份</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="djh-sec-h">叁 · 坊间书坊武学秘籍（山传 / 脉传 / 运劲）</div>
        <div class="djh-goods-grid">
          ${highManuals.map(s => `
            <div class="djh-goods-card">
              <div>
                <div class="djh-goods-head"><strong>${esc(s.name)}</strong><span class="djh-goods-price">${formatSilver(s.buyWen)}</span></div>
                <div class="djh-goods-sub">${esc(s.desc)}</div>
              </div>
              <div class="djh-goods-acts">
                <button type="button" class="djh-btn ${gate.ok ? 'on' : ''}" ${gate.ok ? '' : 'disabled'} data-buy-name="${esc(s.name)}" data-buy-wen="${s.buyWen}" data-buy-desc="${esc(s.desc)}">购谱研习</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="djh-sec-h">肆 · ${esc(curProv)}本地特产与日用补给</div>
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

        <div class="djh-sec-h">伍 · 他州货品在本州收购行情（跨州倒货价差）</div>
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
    } else if (ui.playSub === 'blackmarket') {
      const mkt = econ ? econ.getMarketQuotes(sd) : { blackMarket: [] };
      const offers = mkt.blackMarket || [];
      contentHtml = `
        ${gate.ok
          ? `<div class="djh-note-bar" style="margin-bottom:10px;"><strong>${esc(curProv)}暗市珍阁</strong>每半月随州府轮换 4 件限量奇珍（蕴意残卷、保命奇药、异兽珍料、玄铁鞍甲与暗楼密图），银货两讫、有价无市。</div>`
          : `<div class="djh-note-bar red" style="margin-bottom:10px;"><strong>场景门控锁定</strong>${esc(gate.reason)}（身入城镇瓦市方可寻暗市接头采买）。</div>`}
        ${(ui.marketMsg || renderUndoButtonHtml()) ? `<div class="djh-note-bar" style="margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;"><span><strong>暗市回执</strong>${esc(ui.marketMsg || '本轮尚未发话前可撤回上笔测试交易')}</span>${renderUndoButtonHtml()}</div>` : ''}
        <div class="djh-sec-h">本旬暗市流转珍货（4 件限量）</div>
        <div class="djh-goods-grid">
          ${offers.map(s => `
            <div class="djh-goods-card">
              <div>
                <div class="djh-goods-head">
                  <strong>${esc(s.name)}</strong>
                  <span class="djh-goods-price">${formatSilver(s.buyWen)}</span>
                </div>
                <div class="djh-goods-sub"><span class="djh-chop mute" style="margin-right:4px;">${esc(s.grade)}</span>${esc(s.desc)}</div>
              </div>
              <div class="djh-goods-acts">
                <button type="button" class="djh-btn ${gate.ok ? 'on' : ''}" ${gate.ok ? '' : 'disabled'} data-buy-name="${esc(s.name)}" data-buy-wen="${s.buyWen}" data-buy-desc="${esc(s.desc)}">重金购入</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      const wagers = [50, 200, 500, 1000, 5000];
      const kinds = [['big', '押大 1:1'], ['small', '押小 1:1'], ['odd', '押单 1:1'], ['even', '押双 1:1'], ['triple', '豹子 1:24']];
      contentHtml = `
        <div class="djh-casino-tray">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:14.5px;letter-spacing:.18em;color:var(--f-ink);">瓦市骰宝台</strong>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="djh-chop ${gate.ok ? 'cel' : ''}">${gate.ok ? '真随机实算' : '荒野锁定'}</span>
            </div>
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
      `;
    }

    return `
      <div class="djh-folio-flow">
        <div class="djh-star-bar" style="border-bottom:1px solid var(--f-line);padding-bottom:10px;">
          <div class="djh-art-tabs">
            <button type="button" class="djh-art-pill ${ui.playSub === 'market' ? 'on' : ''}" data-psub="market">百货名铺</button>
            <button type="button" class="djh-art-pill ${ui.playSub === 'blackmarket' ? 'on' : ''}" data-psub="blackmarket">暗市珍阁</button>
            <button type="button" class="djh-art-pill ${ui.playSub === 'jobs' ? 'on' : ''}" data-psub="jobs">营生委托榜</button>
            <button type="button" class="djh-art-pill ${ui.playSub === 'casino' ? 'on' : ''}" data-psub="casino">瓦市骰宝</button>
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

  function renderSpar(sd) {
    const STAGE_M = { '初入': 0.94, '稳固': 1.0, '圆满': 1.07 };
    const PROF_B = { '拙': 0.0, '灵': 0.10, '意': 0.19, '心': 0.30, '道': 0.43 };
    const LIN_AMP = { '馆传': 1.0, '山传': 1.04, '脉传': 1.08, '朝传': 1.08, '蕴意': 1.13, '心传': 1.18 };
    const LIN_ORD = { '馆传': 1, '山传': 2, '脉传': 3, '朝传': 3, '蕴意': 4, '心传': 5 };
    const YJ_P = { '拙': 0.06, '灵': 0.15, '意': 0.25, '心': 0.38, '道': 0.54 };
    const XJ_P = { '拙': 0.14, '灵': 0.28, '意': 0.42, '心': 0.58, '道': 0.78 };
    const WPN_B = { '寻常': 0, '精良': 50, '名器': 140, '神兵': 300 };
    const ARM_B = { '寻常': 0, '精良': 30, '名器': 90, '神兵': 200 };
    const BEAST_B = { 0: 0, 4: 180, 5: 240, 6: 320, 7: 460, 8: 600, 9: 920, 10: 1300, 11: 1850 };
    const COND_LIST = [
      ['none', '无伤通畅', 0],
      ['light', '轻伤', 0.08],
      ['cha', '虚浮岔脉', 0.12],
      ['poison', '中剧毒 / 蛊', 0.15],
      ['mid', '中伤', 0.18],
      ['mer', '经脉受损', 0.25],
      ['qilow', '真气枯竭', 0.28],
      ['heavy', '重伤', 0.32]
    ];
    const condMap = Object.fromEntries(COND_LIST.map(([k, lb, v]) => [k, { lb, v }]));
    const tierOf = (r) => (r >= 12 ? 3 : (r >= 9 ? 2 : (r >= 7 ? 1 : 0)));
    const suppFor = (lowR, highR) => {
      const l1 = tierOf(lowR), l2 = tierOf(highR);
      if (l2 <= l1) return { mult: 1.0, tag: '' };
      if (l2 === 3) return { mult: 0.65, tag: '大道威压' };
      if (l2 === 2) return { mult: 0.80, tag: '玄气压制' };
      return { mult: 0.88, tag: '离体压制' };
    };
    const sp = ui.spar;
    if (!Array.isArray(sp.teamA) || !sp.teamA.length) {
      sp.teamA = [{ label: '己方主将', realm: 6, stage: '稳固', coreKind: '无', coreProf: '意', artLin: '脉传', artProf: '意', paired: false, weapon: '精良', armor: '寻常', beast: 0, cond: 'none' }];
    }
    if (!Array.isArray(sp.teamB) || !sp.teamB.length) {
      sp.teamB = [{ label: '敌方主将', realm: 7, stage: '初入', coreKind: '运劲', coreProf: '灵', artLin: '脉传', artProf: '意', paired: false, weapon: '精良', armor: '寻常', beast: 0, cond: 'none' }];
    }
    const isGroup = sp.mode === 'group';
    const rawListA = isGroup ? sp.teamA : [sp.teamA[0]];
    const rawListB = isGroup ? sp.teamB : [sp.teamB[0]];

    const evalFighter = (s) => {
      const r = Math.max(0, Math.min(12, Number(s.realm) || 0));
      const rInfo = REALM_INFO[r] || REALM_INFO[0];
      const stage = r >= 1 ? (s.stage || '初入') : '无';
      const realmP = Math.round(rInfo[1] * (r >= 1 ? (STAGE_M[stage] || 1.0) : 1.0));
      let corePct = 0, coreDesc = '';
      if (r >= 7 && s.coreKind && s.coreKind !== '无') {
        const isXuan = r >= 9 && s.coreKind === '玄经';
        corePct = isXuan ? (XJ_P[s.coreProf] ?? 0.14) : (YJ_P[s.coreProf] ?? 0.06);
        coreDesc = `${isXuan ? '玄经' : '运劲'}·${s.coreProf}+${Math.round(corePct * 100)}%`;
      }
      const lin = s.artLin || '馆传';
      const prof = s.artProf || '拙';
      const qiLow = s.cond === 'qilow';
      const mainSkillPct = (qiLow && (LIN_ORD[lin] || 1) >= 3) ? 0 : Number(((PROF_B[prof] ?? 0) * (LIN_AMP[lin] || 1)).toFixed(4));
      const pairedPct = (r >= 7 && s.paired) ? 0.04 : 0;
      const martialBody = Math.round(realmP * (1 + mainSkillPct) * (1 + corePct + pairedPct));
      const rawGear = (WPN_B[s.weapon] || 0) + (ARM_B[s.armor] || 0);
      const gearCap = Math.round(martialBody * 0.35);
      const actualGear = Math.min(rawGear, gearCap);
      const gearCapped = rawGear > gearCap;
      const pen = (condMap[s.cond] && condMap[s.cond].v) || 0;
      const selfTotal = Math.max(1, Math.round((martialBody + actualGear) * (1 - pen)));
      const beastR = Number(s.beast) || 0;
      const beastMod = BEAST_B[beastR] || 0;
      const total = selfTotal + beastMod;
      const parts = [`境基${realmP}`];
      parts.push(`招式+${Math.round(mainSkillPct * 1000) / 10}%`);
      if (coreDesc) parts.push(coreDesc);
      if (pairedPct > 0) parts.push('同源+4%');
      if (actualGear) parts.push(`兵装+${actualGear}${gearCapped ? '(35%限)' : ''}`);
      if (pen > 0) parts.push(`状态-${Math.round(pen * 100)}%`);
      if (beastMod) parts.push(`独立伴兽+${beastMod}`);
      return { src: s, label: s.label || '江湖客', r, rName: rInfo[0], stage, selfTotal, beastR, beastMod, total, prof, breakdown: parts.join(' · ') };
    };

    const fA0 = rawListA.map(evalFighter);
    const fB0 = rawListB.map(evalFighter);
    const chiefRA = Math.max(...fA0.map(x => x.r));
    const chiefRB = Math.max(...fB0.map(x => x.r));

    const weights = sp.terrain === 'narrow' ? [1.0, 0.60, 0.42, 0.12, 0.12] : [1.0, 0.68, 0.52, 0.40, 0.30];
    const evalTeam = (list, oppChiefR, posMult) => {
      const scored = list.map((f, origIdx) => {
        const sup = suppFor(f.r, oppChiefR);
        const imp = (sp.imperial && f.r >= 9 && f.r <= 11) ? 0.82 : 1.0;
        const cantPierce = (oppChiefR - f.r >= 3) || (oppChiefR >= 12 && f.r < 10);
        const selfIndiv = Math.max(1, Math.round(f.selfTotal * sup.mult * imp));
        const beastSup = f.beastR > 0 ? suppFor(f.beastR, oppChiefR).mult : 1.0;
        const beastIndiv = Math.round((f.beastMod || 0) * beastSup);
        const indiv = selfIndiv + beastIndiv;
        return { ...f, origIdx, sup, imp, cantPierce, indiv };
      }).sort((x, y) => y.indiv - x.indiv);

      const maxR = scored[0].r;
      const validEncirclers = scored.filter(x => oppChiefR - x.r <= 2).length;
      const encircleBreak = isGroup && validEncirclers >= 3 && oppChiefR - maxR <= 2 && oppChiefR >= maxR;
      const encMult = encircleBreak ? 1.10 : 1.0;

      let sum = 0;
      const rows = scored.map((f, rank) => {
        const w = weights[Math.min(rank, weights.length - 1)];
        const pierceMult = (isGroup && f.cantPierce) ? 0.15 : 1.0;
        const role = rank === 0 ? '首席' : (f.cantPierce ? '难破气机' : (sp.terrain === 'narrow' && rank >= 3 ? '后阵压阵' : '侧翼合击'));
        const contrib = Math.max(1, Math.round(f.indiv * w * pierceMult));
        sum += contrib;
        return { ...f, rank, w, pierceMult, role, contrib };
      });
      const eff = Math.max(1, Math.round(sum * posMult * encMult));
      const tags = [];
      if (rows[0].sup.tag) tags.push({ txt: rows[0].sup.tag, cls: 'red' });
      if (rows.some(x => x.imp < 1)) tags.push({ txt: '国运压玄', cls: 'red' });
      if (encircleBreak) tags.push({ txt: '合围破壁', cls: 'gold' });
      if (isGroup && sp.terrain === 'narrow' && rows.length > 3) tags.push({ txt: '窄地限位', cls: '' });
      return { eff, maxR, chief: rows[0], rows, tags, encircleBreak };
    };

    const posMultA = sp.posture === 'a_adv' ? 1.08 : (sp.posture === 'a_ambush' ? 1.10 : 1.0);
    const posMultB = sp.posture === 'b_adv' ? 1.08 : 1.0;
    const tA = evalTeam(fA0, chiefRB, posMultA);
    const tB = evalTeam(fB0, chiefRA, posMultB);
    if (sp.posture === 'a_adv') tA.tags.push({ txt: '地形占优', cls: 'gold' });
    if (sp.posture === 'a_ambush') tA.tags.push({ txt: '破壁奇袭', cls: 'gold' });
    if (sp.posture === 'b_adv') tB.tags.push({ txt: '地形占优', cls: 'gold' });

    const deltaPct = Number((((tA.eff - tB.eff) / Math.max(1, tB.eff)) * 100).toFixed(1));
    const diff = tA.maxR - tB.maxR;
    const isAmbush = sp.posture === 'a_ambush';
    const pctA = Math.max(10, Math.min(90, Math.round((tA.eff / Math.max(1, tA.eff + tB.eff)) * 100)));

    let wallLabel = isGroup ? (sp.terrain === 'narrow' ? '窄巷阵战' : '开阔合围') : '同阶对拆';
    let verdictTag = '势均力敌';
    let verdict = '';
    let verdictTone = 'gold';
    let dmgEst = '';
    const hasHighWallB = (diff <= -3 || (tB.maxR >= 12 && tA.maxR < 12)) && !(isAmbush && diff > -3) && !(isGroup && tA.maxR >= 10 && tA.rows.length >= 3);
    if (hasHighWallB) {
      wallLabel = (tB.maxR >= 12 && tA.maxR < 12 && diff > -3) ? '天楼大道壁垒' : '差三境天堑';
      verdictTag = '正面绝险';
      verdict = '境差与质变相隔天堑，正面硬拼一合即遭重创，唯借地形步法或高阶招意寻隙脱身。';
      verdictTone = 'red';
      dmgEst = `正面约损气血 38 ｜ 脱身约损 18 ｜ 敌损 ${['意', '心', '道'].includes(tA.chief.prof) ? '0~4' : '0'}`;
    } else {
      if (diff === -2) wallLabel = tA.encircleBreak ? '合围破壁（破高二境）' : (isAmbush ? '破壁奇袭（跨二境）' : '差二境压制');
      else if (diff === 2) wallLabel = tB.encircleBreak ? '遭敌合围破壁' : '差二境压制（己方占优）';
      else if (diff >= 3 || (tA.maxR >= 12 && tB.maxR < 12)) wallLabel = '差三境天堑（己方碾压）';
      else if (tB.maxR >= 12 && tA.maxR < 12 && (isAmbush || tA.rows.length >= 3)) wallLabel = '群雄撼天楼';

      if (diff >= 3 || deltaPct >= 55) { verdictTag = '降维碾压'; verdict = '己方战力全面压制，敌阵难挡数合即溃。'; verdictTone = 'gold'; dmgEst = '己损 0 ｜ 敌损约 44'; }
      else if (deltaPct >= 36) { verdictTag = '大占上风'; verdict = '功法与劲势稳压破绽，一招建功重创敌手。'; verdictTone = 'gold'; dmgEst = '己损约 3 ｜ 敌损约 32'; }
      else if (deltaPct >= 19) { verdictTag = '稳占上风'; verdict = '内劲招意步步紧逼，逼退对手见血。'; verdictTone = 'gold'; dmgEst = '己损约 5 ｜ 敌损约 22'; }
      else if (deltaPct >= 6) { verdictTag = '略占先手'; verdict = '拆招稳健抢得先机，划伤逼退对手。'; verdictTone = 'gold'; dmgEst = '己损约 7 ｜ 敌损约 16'; }
      else if (deltaPct >= -5) { verdictTag = '势均力敌'; verdict = '双方见招拆招各不相让，临阵 d20 骰面定分晓。'; verdictTone = 'gold'; dmgEst = '己损约 10 ｜ 敌损约 10'; }
      else if (deltaPct >= -18) { verdictTag = '略处下风'; verdict = '对方气势与力道略胜一筹，格挡震麻虎口负轻伤。'; verdictTone = 'red'; dmgEst = '己损约 17 ｜ 敌损约 6'; }
      else if (deltaPct >= -35) { verdictTag = '明显劣势'; verdict = '破绽易被拿住，须靠奇谋、高悟招意、援手或伴兽破局。'; verdictTone = 'red'; dmgEst = '己损约 24 ｜ 敌损约 4'; }
      else { verdictTag = '正面落败'; verdict = '劲势悬殊硬接不住，遭重手轰退宜早觅退路。'; verdictTone = 'red'; dmgEst = '己损约 34 ｜ 敌损 0'; }
    }

    const npcsAll = getDedupedNpcEntries(sd)
      .filter(([, v]) => v && typeof v === 'object' && v.生死 !== '已死')
      .map(([nm, obj]) => {
        const mv = maskNpcForHud(nm, obj, sd);
        return { key: nm, dispName: mv.dispName, realmObj: mv.realmObj, inScene: Boolean(obj.在场) };
      })
      .sort((a, b) => (b.inScene ? 1 : 0) - (a.inScene ? 1 : 0));

    const renderCampBox = (sideKey, title, teamArr, evalRes) => {
      const idx = isGroup ? Math.max(0, Math.min(teamArr.length - 1, (sp.selIdx && sp.selIdx[sideKey]) || 0)) : 0;
      const s = teamArr[idx] || teamArr[0];
      const r = Number(s.realm) || 0;
      const advOpen = Boolean(sp.openAdv && sp.openAdv[sideKey]);
      const sumParts = [];
      if (s.weapon && s.weapon !== '寻常') sumParts.push(`${s.weapon}兵刃`);
      if (s.armor && s.armor !== '寻常') sumParts.push(`${s.armor}护具`);
      if (Number(s.beast) > 0) sumParts.push(`境${s.beast}伴兽`);
      if (s.cond && s.cond !== 'none') sumParts.push((condMap[s.cond] && condMap[s.cond].lb) || '负伤');
      if (s.paired) sumParts.push('招经同源');
      const advSummary = sumParts.length ? sumParts.join(' · ') : '寻常兵装 · 无伤';
      const byOrig = Object.fromEntries(evalRes.rows.map(x => [x.origIdx, x]));

      return `
        <div class="djh-spar-box">
          <div class="djh-spar-box-head">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
              <strong style="font-size:13.5px;letter-spacing:.14em;color:${sideKey === 'a' ? 'var(--f-ink)' : 'var(--f-red)'};">${esc(title)}</strong>
              <span class="djh-spar-tag ${sideKey === 'a' ? 'gold' : 'red'}">${esc(s.label || (sideKey === 'a' ? '己方' : '敌方'))} · ${esc((REALM_INFO[r] || REALM_INFO[0])[0])}</span>
            </div>
            <select class="djh-select" ${sideKey === 'b' && !isGroup ? 'id="djhSparPickNpc"' : ''} data-spar-pick-npc="${sideKey}" style="width:auto;max-width:162px;padding:2px 4px;font-size:11.5px;">
              <option value="">${isGroup ? '+ 从档案添人…' : '载入已入档人物…'}</option>
              ${npcsAll.map((it) => {
                const nr = Number((it.realmObj && typeof it.realmObj === 'object' ? it.realmObj.境 : 1) ?? 1);
                return `<option value="${esc(it.key)}" ${!isGroup && sideKey === 'b' && sp.pickNpc === it.key ? 'selected' : ''}>${it.inScene ? '[在场] ' : ''}${esc(it.dispName)} · ${esc((REALM_INFO[nr] || REALM_INFO[0])[0])}</option>`;
              }).join('')}
            </select>
          </div>

          ${isGroup ? `
            <div class="djh-spar-roster">
              ${teamArr.map((m, i) => {
                const info = byOrig[i];
                const mr = Number(m.realm) || 0;
                return `<button type="button" class="djh-spar-member ${i === idx ? 'on' : ''}" data-spar-sel="${sideKey}:${i}">
                  <span>${esc(m.label || '好手')}</span>
                  <span style="opacity:.72;font-size:10.5px;">${esc((REALM_INFO[mr] || REALM_INFO[0])[0])}${info ? '·' + info.role.slice(0, 2) : ''}</span>
                  ${teamArr.length > 1 ? `<i class="djh-spar-member-rm" data-spar-rm="${sideKey}:${i}" title="移出阵营">×</i>` : ''}
                </button>`;
              }).join('')}
              ${teamArr.length < 5 ? `<button type="button" class="djh-spar-member" data-spar-add="${sideKey}" style="border-style:dashed;">+ 添人</button>` : ''}
            </div>
          ` : ''}

          <div class="djh-spar-row2">
            <div class="djh-form-fld">
              <label>境界</label>
              <select class="djh-select" data-spar-side="${sideKey}" data-spar-k="realm">
                ${REALM_INFO.map(([nm], i) => `<option value="${i}" ${r === i ? 'selected' : ''}>境${i} · ${nm}</option>`).join('')}
              </select>
            </div>
            <div class="djh-form-fld">
              <label>小阶</label>
              <select class="djh-select" data-spar-side="${sideKey}" data-spar-k="stage" ${r === 0 ? 'disabled' : ''}>
                ${['初入', '稳固', '圆满'].map(st => `<option value="${st}" ${s.stage === st ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="djh-spar-row2">
            <div class="djh-form-fld">
              <label>核心功法${r < 7 ? '（七生解封）' : ''}</label>
              <select class="djh-select" data-spar-side="${sideKey}" data-spar-k="coreKind" ${r < 7 ? 'disabled' : ''}>
                <option value="无" ${s.coreKind === '无' ? 'selected' : ''}>无核心功法</option>
                <option value="运劲" ${s.coreKind === '运劲' ? 'selected' : ''}>运劲法门</option>
                <option value="玄经" ${s.coreKind === '玄经' ? 'selected' : ''} ${r < 9 ? 'disabled' : ''}>镇宗玄经</option>
              </select>
            </div>
            <div class="djh-form-fld">
              <label>功法领悟</label>
              <select class="djh-select" data-spar-side="${sideKey}" data-spar-k="coreProf" ${r < 7 || s.coreKind === '无' ? 'disabled' : ''}>
                ${['拙', '灵', '意', '心', '道'].map(p => `<option value="${p}" ${s.coreProf === p ? 'selected' : ''}>${p}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="djh-spar-row2">
            <div class="djh-form-fld">
              <label>主修招式</label>
              <select class="djh-select" data-spar-side="${sideKey}" data-spar-k="artLin">
                ${Object.keys(LIN_AMP).map(k => `<option value="${k}" ${s.artLin === k ? 'selected' : ''}>${k}</option>`).join('')}
              </select>
            </div>
            <div class="djh-form-fld">
              <label>招式领悟</label>
              <select class="djh-select" data-spar-side="${sideKey}" data-spar-k="artProf">
                ${['拙', '灵', '意', '心', '道'].map(p => `<option value="${p}" ${s.artProf === p ? 'selected' : ''}>${p}</option>`).join('')}
              </select>
            </div>
          </div>

          <button type="button" class="djh-spar-adv-toggle" data-spar-adv="${sideKey}">
            <span>${advOpen ? '▾ 收起细项' : '▸ 兵装 · 伴兽 · 伤势与同源'}</span>
            <span class="djh-spar-adv-sum">${esc(advSummary)}</span>
          </button>

          ${advOpen ? `
            <div class="djh-spar-adv-body">
              <div class="djh-spar-row2">
                <div class="djh-form-fld">
                  <label>兵刃品阶</label>
                  <select class="djh-select" data-spar-side="${sideKey}" data-spar-k="weapon">
                    ${Object.keys(WPN_B).map(k => `<option value="${k}" ${s.weapon === k ? 'selected' : ''}>${k}</option>`).join('')}
                  </select>
                </div>
                <div class="djh-form-fld">
                  <label>护具品阶</label>
                  <select class="djh-select" data-spar-side="${sideKey}" data-spar-k="armor">
                    ${Object.keys(ARM_B).map(k => `<option value="${k}" ${s.armor === k ? 'selected' : ''}>${k}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="djh-spar-row2">
                <div class="djh-form-fld">
                  <label>山海伴兽助战</label>
                  <select class="djh-select" data-spar-side="${sideKey}" data-spar-k="beast">
                    <option value="0" ${Number(s.beast) === 0 ? 'selected' : ''}>无伴兽</option>
                    ${[4, 5, 6, 7, 8, 9, 10, 11].map(lv => `<option value="${lv}" ${Number(s.beast) === lv ? 'selected' : ''}>折合境 ${lv}</option>`).join('')}
                  </select>
                </div>
                <div class="djh-form-fld">
                  <label>战前伤损与状态</label>
                  <select class="djh-select" data-spar-side="${sideKey}" data-spar-k="cond">
                    ${COND_LIST.map(([k, lb]) => `<option value="${k}" ${s.cond === k ? 'selected' : ''}>${lb}</option>`).join('')}
                  </select>
                </div>
              </div>
              <label class="djh-spar-check">
                <input type="checkbox" data-spar-side="${sideKey}" data-spar-k="paired" ${s.paired ? 'checked' : ''}>
                <span>招经配套同源（底蕴乘区 +4%）</span>
              </label>
            </div>
          ` : ''}
        </div>
      `;
    };

    const aTitle = isGroup
      ? `己方阵营（${tA.rows.length} 人）· 首席 ${tA.chief.label}`
      : `${tA.chief.label} · ${tA.chief.rName}${tA.chief.stage !== '无' ? '·' + tA.chief.stage : ''}`;
    const bTitle = isGroup
      ? `敌方阵营（${tB.rows.length} 人）· 首席 ${tB.chief.label}`
      : `${tB.chief.label} · ${tB.chief.rName}${tB.chief.stage !== '无' ? '·' + tB.chief.stage : ''}`;

    return `
      <div class="djh-folio-flow">
        <div class="djh-star-bar" style="border-bottom:1px solid var(--f-line);padding-bottom:10px;">
          <div class="djh-art-tabs">
            <button type="button" class="djh-art-pill ${!isGroup ? 'on' : ''}" data-spar-mode="duel">单挑对决</button>
            <button type="button" class="djh-art-pill ${isGroup ? 'on' : ''}" data-spar-mode="group">多人群战</button>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button type="button" class="djh-btn on" id="djhSparLoadHero">载入主角</button>
            ${isGroup ? `<button type="button" class="djh-btn" id="djhSparLoadScene" title="将主角与当前在场人物载入沙盘">载入在场</button>` : ''}
            <button type="button" class="djh-btn" id="djhSparSwap">互换</button>
            <button type="button" class="djh-btn" id="djhSparReset">重置</button>
            <button type="button" class="djh-btn ${sp.showMath ? 'on' : ''}" id="djhSparToggleMath">${sp.showMath ? '收起算式' : '算式细账'}</button>
          </div>
        </div>

        <div class="djh-spar-stage">
          <div class="djh-spar-meter">
            <div class="djh-spar-side">
              <div class="djh-spar-side-lbl">${esc(aTitle)}</div>
              <div class="djh-spar-pwr">${tA.eff}</div>
              ${tA.tags.length ? `<div class="djh-spar-side-tags">${tA.tags.map(tg => `<span class="djh-spar-tag ${tg.cls}">${esc(tg.txt)}</span>`).join('')}</div>` : ''}
            </div>
            <div class="djh-spar-vs">
              <div class="djh-spar-delta ${deltaPct < -5 ? 'red' : ''}">${esc(verdictTag)} · ${deltaPct >= 0 ? '+' : ''}${deltaPct}%</div>
              <span style="font-size:11px;color:var(--f-mute);letter-spacing:.08em;">${esc(wallLabel)}</span>
            </div>
            <div class="djh-spar-side right">
              <div class="djh-spar-side-lbl">${esc(bTitle)}</div>
              <div class="djh-spar-pwr">${tB.eff}</div>
              ${tB.tags.length ? `<div class="djh-spar-side-tags">${tB.tags.map(tg => `<span class="djh-spar-tag ${tg.cls}">${esc(tg.txt)}</span>`).join('')}</div>` : ''}
            </div>
          </div>

          <div class="djh-spar-tug" aria-hidden="true">
            <div class="djh-spar-tug-a" style="width:${pctA}%;"></div>
            <div class="djh-spar-tug-b"></div>
            <span class="djh-spar-tug-mid"></span>
          </div>

          <div class="djh-spar-verdict ${verdictTone === 'red' ? 'red' : ''}">
            <span><strong>【${esc(verdictTag)}】</strong>${esc(verdict)}</span>
            <span style="font-size:11.5px;color:var(--f-mute);white-space:nowrap;">${esc(dmgEst)}</span>
          </div>

          ${sp.showMath ? `
            <div class="djh-spar-math">
              <div>
                <div style="color:var(--f-gold);font-weight:600;margin-bottom:4px;">己方细账（总战力 ${tA.eff}）</div>
                ${tA.rows.map(r => `<div>${esc(r.label)}（${esc(r.rName)}·${esc(r.role)}）：${esc(r.breakdown)}${isGroup ? ` → 折算 +${r.contrib}` : ''}</div>`).join('')}
              </div>
              <div>
                <div style="color:var(--f-red);font-weight:600;margin-bottom:4px;">敌方细账（总战力 ${tB.eff}）</div>
                ${tB.rows.map(r => `<div>${esc(r.label)}（${esc(r.rName)}·${esc(r.role)}）：${esc(r.breakdown)}${isGroup ? ` → 折算 +${r.contrib}` : ''}</div>`).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="djh-spar-ctrl-bar">
          <div class="djh-chip-row" style="margin-top:0;">
            ${[['even', '正面常态', '双方正面正常拆招'], ['a_adv', '己方占优', '地形/先手优势 +8%'], ['a_ambush', '破壁奇袭', '奇袭先手 +10%，可破二境壁垒'], ['b_adv', '敌方占优', '敌方地形/先手优势 +8%']].map(([k, lb, tip]) =>
              `<button type="button" class="djh-chip ${sp.posture === k ? 'on' : ''}" data-spar-pos="${k}" title="${tip}">${lb}</button>`
            ).join('')}
            ${isGroup ? `
              <span style="width:1px;height:18px;background:var(--f-line);margin:0 4px;align-self:center;"></span>
              <button type="button" class="djh-chip ${sp.terrain === 'open' ? 'on' : ''}" data-spar-terrain="open" title="开阔地形，至多 5 人合围递招">开阔地</button>
              <button type="button" class="djh-chip ${sp.terrain === 'narrow' ? 'on' : ''}" data-spar-terrain="narrow" title="窄巷廊柱，至多 3 人同时递招，其余作后阵压阵">窄巷廊柱</button>
            ` : ''}
          </div>
          <label class="djh-spar-check" title="汴京皇城国运压玄：玄门境 9~11 有效战力 -18%">
            <input type="checkbox" id="djhSparImperial" ${sp.imperial ? 'checked' : ''}>
            <span>皇城国运压玄</span>
          </label>
        </div>

        <div class="djh-spar-grid">
          ${renderCampBox('a', isGroup ? '己方阵营' : '己方设定', sp.teamA, tA)}
          ${renderCampBox('b', isGroup ? '敌方阵营' : '敌方设定', sp.teamB, tB)}
        </div>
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

  function closeForge() {
    const bp = $id('djhBackdrop');
    if (bp) bp.classList.remove('open');
    const body = $id('djhBody');
    if (body) body.innerHTML = '';
  }

  function openDrawer(tabName) {
    if (destroyed) return;
    if (tabName) ui.drawerTab = tabName;
    root.querySelectorAll('.djh-dr-tab').forEach(b => b.classList.toggle('active', b.dataset.drtab === ui.drawerTab));
    closeForge();
    syncDrawerAboveInput();
    const db = $id('djhDrawerBack');
    if (db) db.classList.add('open');
    render();
  }
  function closeDrawer() {
    const db = $id('djhDrawerBack');
    if (db) db.classList.remove('open');
    const drBody = $id('djhDrawerBody');
    if (drBody) drBody.innerHTML = '';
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
      if (ui.drawerTab === 'meridian') { ui.meridianView = null; ui.meridianPick = null; }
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
  $id('djhClose').addEventListener('click', closeForge);
  $id('djhBackdrop').addEventListener('click', e => {
    if (e.target.id === 'djhBackdrop') closeForge();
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
      ]) subEvent(te[k] || fallback, () => {
        if (k === 'MESSAGE_RECEIVED') { ui.bagMsg = ''; ui.marketMsg = ''; ui.beastMsg = ''; }
        scheduleAuto([120, 900]);
      });
      subEvent(te.CHAT_CHANGED || 'chat_changed', () => { ui.bagMsg = ''; ui.marketMsg = ''; ui.beastMsg = ''; lastRenderSig = ''; render(); scheduleAuto([300, 1000]); });
      subEvent('mag_variable_updated', () => scheduleAuto([150, 900]));
      // MVU 会先发“更新结束”事件、后写存储：先保留已缓存的暂停与特质锁，避免约 200ms 闪回
      const onMvuVars = (vars) => {
        try {
          const st = vars && vars.stat_data;
          if (st && typeof st === 'object' && Object.keys(st).length) {
            const viewSt = (ui.stat && ui.stat.江湖 && ui.stat.江湖.剧情线 && ui.stat.江湖.剧情线.暂停自动接入 === true)
              ? { ...st, 江湖: { ...(st.江湖 || {}), 剧情线: { ...((st.江湖 && st.江湖.剧情线) || {}), 暂停自动接入: true } } }
              : st;
            renderCore(viewSt, true);
          }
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

  function maskFwChar(ch) {
    if (!ch || typeof ch !== 'object') return ch;
    const sd = ui.stat || {};
    const liveNpc = (sd.人物 && sd.人物[ch.name]) || null;
    const uiView = resolveUiNpcView(ch.name, sd);
    const mv = uiView.mv || {};
    const rule = typeof HUD_HIDDEN_ID_MAP === 'object' && HUD_HIDDEN_ID_MAP ? HUD_HIDDEN_ID_MAP[ch.name] : null;
    const doneArr = (sd && sd.江湖 && sd.江湖.剧情线 && Array.isArray(sd.江湖.剧情线.已完成)) ? sd.江湖.剧情线.已完成 : [];
    const dualPairs = (typeof HUD_DUAL_PAIRS !== 'undefined' && Array.isArray(HUD_DUAL_PAIRS)) ? HUD_DUAL_PAIRS : [];
    const matchedPair = dualPairs.find(p => p.surface === ch.name || p.truth === ch.name);
    const pairAlt = matchedPair ? (matchedPair.surface === ch.name ? matchedPair.truth : matchedPair.surface) : '';
    const pairNpc = (sd.人物 && pairAlt && sd.人物[pairAlt]) || null;
    const revealed = Boolean(
      (liveNpc && liveNpc.身份已揭晓 === true)
      || (pairNpc && pairNpc.身份已揭晓 === true)
      || (uiView.hasNpc && !mv.masked)
      || (rule && Array.isArray(rule.revealPlots) && rule.revealPlots.some(p => doneArr.includes(p)))
    );
    if (revealed || (!mv.masked && !rule)) return ch;
    const dispName = (mv.masked && mv.dispName) || (rule && rule.alias) || ch.name;
    const realmStr = (rule && rule.realm) ? getRealmName(rule.realm) : (mv.realmObj && typeof mv.realmObj === 'object' ? getRealmName(mv.realmObj) : ch.realm);
    const sectStr = (rule && rule.sect) || (mv.masked ? mv.sect : ch.faction) || ch.faction;
    const roleStr = (rule && rule.role) || (mv.masked ? mv.role : ch.identity) || ch.identity;
    return {
      ...ch,
      _origName: ch.name,
      name: dispName,
      faction: sectStr,
      realm: realmStr,
      identity: roleStr,
      public_skills: (rule && rule.hideArts) ? [] : (ch.public_skills || []),
    };
  }

  function fwTabHits(data, q) {
    if (!q) return null;
    const provHits = (data.provinces || []).filter(p => fwMatch(p, q)).length + (data.factions || []).filter(f => fwMatch(f, q)).length;
    const charHits = (data.characters || []).map(maskFwChar).filter(c => fwMatch(c, q)).length;
    const storyHits = (data.storylines || []).filter(s => fwMatch(s, q)).length;
    const almHits = (data.rankings || []).filter(r => fwMatch(r, q)).length
      + (data.livelihoods || []).filter(l => fwMatch(l, q)).length
      + (data.festivals || []).filter(f => fwMatch(f, q)).length
      + (data.secret_realms || []).filter(sr => fwMatch(sr, q)).length;
    const econ = getEconEngine();
    const beastHits = ((econ && econ.SHANHAI_BEAST_CODEX) || []).filter(b => `${b.name}${b.owner}${b.prov}${b.role}${b.realmEq}${b.brief}`.toLowerCase().includes(q.toLowerCase())).length;
    const ovHits = (data.overview || []).filter(o => fwMatch(o, q)).length;
    return { provinces: provHits, characters: charHits, storylines: storyHits, almanac: almHits, beasts: beastHits, overview: ovHits };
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
    const chars = (data.characters || []).map(maskFwChar);
    let portraitTotal = 0;
    const withSpec = chars.map(ch => {
      const spec = resolvePortraitSpec(ch.name, { slot: 'scene', allowNsfw: false, sd: ui.stat || {} });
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

  function renderFwCharDetail(rawCh) {
    const ch = maskFwChar(rawCh);
    const spec = resolvePortraitSpec(ch.name, { allowNsfw: false, sd: ui.stat || {} });
    const hasArt = Boolean(spec);
    const pure = fwState.detailPure && hasArt;
    const artInner = hasArt
      ? `${portraitImgTag(spec, ch.name, '')}
         <div class="djh-cg-art-dock">
           ${spec.total > 1 ? `
             <button type="button" class="djh-cg-dock-btn nav" id="djhFwPrevCg" title="上一幅丹青">‹</button>
             <span class="djh-cg-dock-num">${spec.idx + 1} / ${spec.total}</span>
             <button type="button" class="djh-cg-dock-btn nav" id="djhFwNextCg" title="下一幅丹青">›</button>
             <i class="djh-cg-dock-sep"></i>
           ` : ''}
           <button type="button" class="djh-cg-dock-btn" id="djhFwPureBtn">${pure ? '显录卷宗' : '纯画'}</button>
         </div>`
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
          <span class="djh-fw-sec-note">流年鉴三榜、八门营生、十四岁时节令与各地秘境传闻</span>
        </div>
        ${fwCloudHint('流年鉴三榜、八门营生、十四节令与各地秘境传闻')}
      `;
    }
    const subs = [
      ['rankings', `流年鉴三榜 (${rankings.length})`],
      ['livelihoods', `八门营生 (${livelihoods.length})`],
      ['festivals', `十四节令 (${festivals.length})`],
      ['secret_realms', `秘境传闻 (${realms.length})`]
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
        <span class="djh-fw-sec-note">流年鉴三榜、八门营生、十四岁时节令与各地秘境传闻</span>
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
          <span class="djh-fw-sec-note">武道十三境、玄经自创、兵器名录、百年简史与世情物价</span>
        </div>
        ${fwCloudHint('9 卷无剧透江湖通识百科')}
      `;
    }
    const current = list.find(o => o.id === fwState.overviewId) || list[0];
    if (!current) return '<div class="djh-fw-empty">未找到符合条件的江湖通识卷目。</div>';
    return `
      <div class="djh-fw-sec-head">
        <h3>江湖通识百卷</h3>
        <span class="djh-fw-sec-note">共 ${data.overview.length} 卷 · 武道十三境、玄经自创、百年简史、官制世情与塞外风物</span>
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
          ${current.lead ? `<p style="margin:10px 0 14px;padding:9px 13px;border-left:2.5px solid var(--f-gold);background:rgba(166,124,82,0.06);font-size:13px;line-height:1.82;color:var(--f-soft);">${esc(current.lead)}</p>` : ''}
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
    const charMap = new Map();
    (data.characters || []).forEach(c => {
      const mc = maskFwChar(c);
      charMap.set(c.name, mc);
      if (mc && mc.name && mc.name !== c.name) charMap.set(mc.name, mc);
    });
    if (fwState.detailChar && !charMap.has(fwState.detailChar)) {
      fwState.detailChar = '';
      fwState.detailPure = false;
    }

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
    } else if (fwState.tab === 'beasts') {
      const econ = getEconEngine();
      const list = ((econ && econ.SHANHAI_BEAST_CODEX) || []).filter(b => !q || `${b.name}${b.owner}${b.prov}${b.role}${b.realmEq}${b.brief}`.includes(q));
      const sel = list.find(b => b.id === ui.selBeastId) || list[0];
      body.innerHTML = `
        <div class="djh-fw-section">
          <div class="djh-fw-sec-h"><span>大景山海异兽录（${list.length} 头）</span><span style="font-size:12px;color:var(--f-mute);">高武微玄 · 绝域血肉古兽</span></div>
          ${list.length ? `
            <div class="djh-beast-layout" style="margin-top:12px;">
              <div class="djh-beast-list">
                ${list.map(b => `
                  <button type="button" class="djh-beast-item ${sel && sel.id === b.id ? 'on' : ''}" data-fw-beast="${esc(b.id)}">
                    <span class="djh-beast-item-ch">${esc(b.seal)}</span>
                    <span style="min-width:0;">
                      <div style="font-weight:600;font-size:13.5px;line-height:1.25;">${esc(b.name)}</div>
                      <div style="font-size:11px;color:var(--f-mute);margin-top:2px;">${esc(b.prov)} · ${esc(b.role)}</div>
                    </span>
                  </button>
                `).join('')}
              </div>
              ${sel ? `
                <div class="djh-beast-showcase">
                  <div style="display:flex;align-items:center;gap:22px;flex-wrap:wrap;">
                    ${renderBeastCalliSeal(sel.seal, sel.name, 'lg')}
                    <div style="flex:1;min-width:190px;">
                      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        <strong style="font-size:22px;letter-spacing:.14em;color:var(--f-ink);">${esc(sel.name)}</strong>
                        <span class="djh-chop cel">${esc(sel.role)}</span>
                        <span class="djh-chop mute">${esc(sel.prov)}</span>
                        ${sel.dailyForm ? `<span class="djh-chop cel">可化微相</span>` : ''}
                      </div>
                      <div style="font-size:13.5px;color:var(--f-red);margin-top:8px;font-weight:600;">战力折合：${esc(sel.realmEq)}</div>
                      <div style="font-size:12.5px;color:var(--f-soft);margin-top:4px;">归属 / 出没：${esc(sel.owner)}</div>
                    </div>
                  </div>
                  <div style="border-top:1px solid var(--f-line);padding-top:12px;font-size:14px;color:var(--f-ink);line-height:1.9;">
                    ${esc(sel.brief)}
                  </div>
                  ${sel.dailyForm ? `<div style="font-size:13px;color:var(--f-cel);line-height:1.75;padding:9px 12px;border-left:2px solid var(--f-cel);background:rgba(42,91,96,.05);"><b>日常微相：</b>${esc(sel.dailyForm)}</div>` : ''}
                  <div style="font-size:12px;color:var(--f-mute);line-height:1.65;">
                    高武微玄定例：山海古兽皆为血肉奇种，绝不口吐人言，认主结缘后可凭灵犀传念心意相通；仅螭吻、毕方、钦原、夫诸可缩形化作日常微相，其余诸兽常持本貌。
                  </div>
                </div>
              ` : ''}
            </div>
          ` : '<div style="font-size:13px;color:var(--f-mute);padding:20px 0;text-align:center;">未检索到对应山海异兽。</div>'}
        </div>
      `;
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
    body.querySelectorAll('[data-fw-beast]').forEach(b => b.addEventListener('click', () => {
      ui.selBeastId = b.dataset.fwBeast;
      renderFwBody();
    }));
    body.querySelectorAll('[data-fw-fac]').forEach(b => b.addEventListener('click', () => {
      const nm = b.dataset.fwFac;
      if (fwState.factionExpanded.has(nm)) fwState.factionExpanded.delete(nm); else fwState.factionExpanded.add(nm);
      renderFwBody();
    }));
    body.querySelectorAll('[data-fw-char]').forEach(b => b.addEventListener('click', () => {
      const nm = b.dataset.fwChar;
      if (!charMap.has(nm)) return;
      fwState.detailChar = nm;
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
    const doSwap = (step = 1) => {
      if (!fwState.detailChar) return;
      if (cyclePortraitVariant(fwState.detailChar, step)) renderFwBody();
    };
    const prevBtn = $id('djhFwPrevCg');
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); doSwap(-1); });
    const nextBtn = $id('djhFwNextCg');
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); doSwap(1); });
    const swapTop = $id('djhFwSwapTop');
    if (swapTop) swapTop.addEventListener('click', (e) => { e.stopPropagation(); doSwap(1); });
    const dArt = $id('djhFwDetailArt');
    if (dArt && dArt.classList.contains('can-cycle')) {
      dArt.addEventListener('click', (e) => {
        if (e.target && e.target.closest && e.target.closest('.djh-cg-art-dock')) return;
        doSwap(1);
      });
    }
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
          <button type="button" class="djh-fw-tab" data-fw-tab="beasts">山海异兽</button>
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
      const ic = hostDoc.getElementById('djqln-inline-cards-style');
      if (ic) ic.remove();
    } catch (_) {}
    try {
      if (hostWin[LIFECYCLE_KEY] && hostWin[LIFECYCLE_KEY].destroy === destroy) {
        delete hostWin[LIFECYCLE_KEY];
      }
    } catch (_) {}
    try {
      if (hostWin.__DJQLN_DLG_OBSERVER__) delete hostWin.__DJQLN_DLG_OBSERVER__;
      if (hostWin.__DJQLN_GEAR_HANDLER__) delete hostWin.__DJQLN_GEAR_HANDLER__;
      if (hostWin.__DJQLN_KONAMI_HANDLER__) delete hostWin.__DJQLN_KONAMI_HANDLER__;
    } catch (_) {}
  }

  function setPref(key, val) {
    if (destroyed) return;
    if (key === 'storyTone' && ['paper', 'warm', 'night'].includes(val)) {
      ui.storyTone = val;
      applyStoryPrefs();
      render();
    } else if (key === 'storyArtMode' && ['full', 'compact', 'off', 'header'].includes(val)) {
      ui.storyArtMode = val === 'header' ? 'off' : val;
      try { localStorage.setItem('djqln_story_art_mode', ui.storyArtMode); } catch (_) {}
      enhanceStoryScrollPortraits(true);
    } else if (key === 'nsfwEnabled') {
      ui.nsfwEnabled = Boolean(val);
      if (!ui.nsfwEnabled) cgState.nsfwMode.clear();
      try { localStorage.setItem('djqln_nsfw_enabled', ui.nsfwEnabled ? '1' : '0'); } catch (_) {}
      if ($id('djhCgBack') && $id('djhCgBack').classList.contains('open')) renderCgModal();
      render();
    }
  }

  const lifecycleHandle = { destroy, setPref };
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
