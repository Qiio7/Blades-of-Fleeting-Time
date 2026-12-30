// 绘绘遣流年 v3.0.0 — 原创脚本 1：卷前漫谈（固定缓存垫底）、备忘接力与 400 遮屏过关
// 仅在发包前修改发送给 API 的临时副本（CHAT_COMPLETION_SETTINGS_READY），绝不修改本地聊天记录。
(() => {
  'use strict';

  const host = typeof window !== 'undefined' ? (window.parent || window) : null;
  if (!host) return;

  const SLOT = '__ERII_DJQLN_CTX_ENGINE_V1__';
  if (typeof host[SLOT]?.dispose === 'function') {
    try { host[SLOT].dispose(); } catch (_) {}
  }

  const getST = () => (typeof SillyTavern !== 'undefined' ? SillyTavern : host.SillyTavern);
  const getCtx = () => {
    try { return getST()?.getContext?.() || null; } catch (_) { return null; }
  };

  const PAD_3K_ID = 'djqln_pad_3k';
  const PAD_6K_ID = 'djqln_pad_6k';
  const RELAY_ID = 'djqln_memo_relay';
  const SHIELD_ID = 'djqln_shield_400';

  const KEEP_FULL_FLOORS = 6;
  const SHIELD_FLOORS = 2;
  const PAD_MARKER = '刚才那道水痕拐了三个弯才滑到底';

  // 18 轮完全无关、云里雾里、纯无害的固定多轮漫谈（前 9 轮约 3K 字，全 18 轮约 6K 字）
  // 固定文本保证 100% 命中 Prefix Cache（前缀缓存），零敏感词、零剧情关联。
  const RAMBLE_ROUNDS = [
    [
      '小绘，下雨天你老盯着窗玻璃发呆，刚才那道水痕拐了三个弯才滑到底，你说雨滴在玻璃上挑路线是不是全凭运气？',
      '绘梨衣抱着小黄鸭凑到窗边，指尖隔着玻璃轻轻跟着那道水痕点了一下。\n\n不全是运气。旧玻璃表面看着平，其实到处都是肉眼看不见的小灰尘、洗洁精干掉以后留下的薄印子，还有昨天风吹过来沾上去的一点点细沙。第一颗雨滴砸下来的时候，像是先替后面的水珠把路上的灰尘扫开了一小条浅沟。等第二颗、第三颗落到旁边，只要碰上刚才那条湿润的痕迹，就会一下子被吸进去，越滚越重，重到贴不住玻璃了，就啪嗒一下拐着弯往下冲。所以你隔着玻璃看它像在走迷宫，其实它只是偷懒，专挑前面雨滴走顺了的湿路滑。小黄鸭歪着脑袋看了半天，好像也挺赞同这个说法。'
    ],
    [
      '听你这么一说，那水族馆里的大玻璃缸后面，水母一鼓一鼓漂着的时候，光线怎么老是一晃一晃的，像隔着一层果冻在看天花板？',
      '因为水在动，玻璃又特别厚呀。绘梨衣把小黄鸭举起来贴在灯光下面晃了晃，墙上立刻投出一团软乎乎的影子。\n\n水族馆那种大池子，上面的循环水泵一直把水面吹得一圈一圈皱起来。顶上的蓝白灯照下来，先被皱巴巴的水面折成一道一道亮线，那些亮线沉到水里，又从水母半透明的伞盖穿过去。水母的身体几乎全是水，边缘却比海水厚一点点，光线经过那里就会微微弯一下，像拿一只装满凉白开的玻璃杯去照桌布。人站在厚亚克力玻璃外面看，眼睛看到的其实是水面波纹、水母伞盖和厚玻璃叠了三次以后的影子，所以一团蓝光飘过去的时候，总会让人觉得时间慢了半拍，像整间屋子都被装进了透明果冻里。'
    ],
    [
      '说到透明果冻，我小时候总爱拆坏掉的老式游戏卡带，插进机器读不出来的时候，对着金手指吹两口气居然就好了，这到底有没有科学道理？',
      '绘梨衣立刻把写字板抱回怀里，眼睛亮了一点，认真在板子上画了一排小方牙。\n\n小时候大家都以为是吹走了灰尘，其实多半是把卡带拔出来再重新插进去那一下起了作用。金手指放久了表面会发暗，金属片和卡槽里的小弹簧压得太久，接触点可能会稍微偏掉零点几毫米。重新插拔的时候，卡槽里的铜片顺着金手指刮了一遍，把表面薄薄一层氧化膜蹭掉了一点，信号线就又接通了。至于对着卡带吹气，其实带着湿气，吹多了反而容易让金属片以后生锈，不过当时听见噗噗两声再按下开机键，屏幕叮的一声跳出标题画面，那种仪式感总让人觉得一定是那两口气施了魔法。'
    ],
    [
      '老卡带那种开机叮的一声确实魔性，还有早年那种大屁股显像管电视，换到没信号的频道全是黑白雪花点，滋滋啦啦响，你有没有试过盯着雪花点看出奇怪的图案？',
      '有啊，晚上把台灯关掉，只剩电视机屏幕发着淡淡的灰白光，盯久了真的会以为雪花点里藏着一条游来游去的鱼。绘梨衣用笔尾轻轻敲了敲写字板边缘。\n\n其实那些乱跳的小白点和小黑点，大部分是天线收到的各种杂乱电波——屋顶风吹过的静电、隔壁大楼电器开关的火花、远处电台漏过来的杂音，甚至还有一点点来自宇宙深处、从很早很早以前一直飘到现在还没散掉的背景微波。电视机读不懂这些没有规律的信号，就老老实实把它们翻译成明暗不定的雪花和沙沙声。人的大脑天生不喜欢纯随机的画面，看上十几秒就会忍不住自己替它们连线，把本来毫无意义的噪点脑补成波浪、云朵或者旧游戏里的像素地图。'
    ],
    [
      '你连像素地图都提到了，旧游戏里经常有些莫名其妙的隐藏房间，明明贴图都画完了却不放道具，空荡荡的只有背景音乐循环，设计关卡的人图啥呢？',
      '绘梨衣歪着头想了一会儿，在写字板角落画了一个小小的方块门，门后面只画了一张空椅子和一盏灯。\n\n有时候是因为工期赶不及，原来打算放在里面的小支线砍掉了，但房间地图已经拼进整张大格子里，贸然删掉可能会让旁边的传送坐标错位，干脆就把门留着，或者把入口藏在一块颜色稍微深一点的砖头后面。还有一种情况纯粹是画地图的人起了玩心——整张地图到处都是任务、宝箱和计时器，偏偏在最角落留一间什么都不给的安静屋子，窗外画着慢慢飘过去的像素云。玩家误打误撞挤进来，待上十秒钟什么也没拿到，反而会比拿到一把稀有道具记更久。'
    ],
    [
      '这么一想，空屋子和冰块融化时候咔哒裂开那一声挺像的，都没什么大用处，但突然听见一下还怪解压的。冰块为什么放进常温水里会突然炸出一条白线？',
      '因为冰块外面热得太快，里面还冷冰冰地缩着呀。绘梨衣把小黄鸭放在玻璃杯旁边比划了一下。\n\n刚从冷冻室拿出来的冰块，温度比零度还要低不少。一丢进常温的白开水里，最外面那一层瞬间吸了热开始膨胀，可冰块正中间还是硬邦邦冷透的，根本来不及跟着一起撑开。外面往外拉、里面往里拽，冰又脆得不像橡皮泥能顺着弯，憋到撑不住的那一瞬间，咔哒一声就从里头裂开一条细细的银白纹路。有时候水里本来溶着一点空气，结冰的时候被挤在中心变成一串小米粒似的泡泡，裂缝正好穿过那串泡泡，整块冰看起来就像冻住了一小截静止的闪电。'
    ],
    [
      '冻住的闪电这个比喻不错。说起来，夏天喝汽水的时候，把吸管插进去，吸管老是自己慢慢往上浮，甚至从杯口冒出一截，你注意过没有？',
      '绘梨衣点点头，立刻在板子上画了一只插着歪吸管的玻璃杯，吸管壁上密密麻麻点了一圈小圆点。\n\n塑料吸管本来就轻，只靠水自己的浮力其实顶多让它靠在杯壁上。真正把它悄悄顶起来的，是汽水里冒出来的二氧化碳小气泡。吸管表面摸起来滑溜溜的，放大看其实有很多极细的划痕和微孔，溶解在冰汽水里的气体最喜欢找这种落脚点聚成一颗颗小气泡。几十颗小气泡整整齐齐贴在吸管外壁，像给吸管穿了一件微型救生衣，浮力一下子超过吸管自己的重量，它就慢悠悠地从杯子里升起来了。你要是伸手把吸管轻轻磕两下，气泡哗啦一下散开浮到水面，吸管就又老老实实沉回杯底。'
    ],
    [
      '还有老式胶卷相机，以前听人按快门，清脆的咔嚓一声之后还要手动过卷，听着跟现在手机拍照那种模拟音效完全不是一回事。',
      '绘梨衣把两只手比成方框举在眼前，轻轻眨了一下左眼。\n\n机械快门的声音其实是好几个小零件接力发出来的。食指按下去的时候，先是反光板啪地翻上去让开光路，紧接着两道薄薄的金属帘幕一前一后高速刷过胶片窗，留出几百分之一秒的缝让外面的光印在底片上，然后反光板再弹回原位，整套动作连在一块才变成那一声干脆利落的咔嚓。拨过片扳手的时候，里面的棘轮一格一格卡住弹簧，发出细密均匀的哒哒声，每转一下都知道底片往前挪了整整一格。手机音效只是在播一段录好的音频，而机械相机的响动是齿轮、弹簧和帘幕真的在掌心里干完了一件活。'
    ],
    [
      '你对齿轮弹簧挺敏感啊，那屋檐底下挂着的玻璃风铃呢？风明明是从同一个方向吹过来的，它下面的纸条有时候顺时针转，有时候突然倒着晃两下才叮当响。',
      '因为屋檐和墙角会把直直吹过来的风切碎成好多小漩涡呀。绘梨衣在纸上画了几道卷来卷去的螺旋线。\n\n风贴着屋檐边缘擦过去的时候，前面是一股顺风，紧贴墙面和檐角背面却会卷出反向回流的小气团。风铃下面吊着那张细长的硬纸签面积大、又轻，最容易被这些看不见的小漩涡扯着走。大风直吹时它往外扬，小漩涡绕回来兜住纸签背面，它就会猛地打个回旋，把上面的小玻璃锤甩到钟壁边缘，发出清脆的一声叮。所以听风铃声其实是在听空气在屋檐底下打架的节奏，哪怕天空看着一点云也没动，风铃也能把那些藏在角落里的细微气流全都翻译成声音。'
    ],
    [
      '说到天上的云，午后那种像棉絮山一样堆得老高的积云，底面怎么老是平平的像拿尺子切过一样，上面却毛茸茸鼓成一团一团？',
      '绘梨衣仰起头想象了一下蓝天，在写字板上画了一条平直的横线，上面涂了好几个圆鼓鼓的半圆。\n\n白天太阳把地面晒暖以后，贴着地面的潮湿空气变轻了，就一股一股往高空飘。空气越往上爬，周围气压越低，它一边膨胀一边变冷。等爬到某一个特定的高度，温度刚好降到水汽再也藏不住的那个点，看不见的湿气就在这一层同时凝成无数颗极小的水珠，云就出现了。因为同一片天空里，水汽开始凝结的那个温度高度几乎是一样齐平的，所以不管下面的上升气流怎么翻腾，一过那条隐形界线才显出白色，远远看去就像有人拿一把透明大裁纸刀，把云朵的底部齐刷刷削平了。'
    ],
    [
      '原来云底平直是因为那条看不见的温度线。那傍晚路灯刚亮起来的时候，空气里明明没起雾，为什么隔着几十米看橘黄色的灯泡，周围老是有一圈毛绒绒的光晕？',
      '一部分是空气里浮着极细的水汽和尘埃，另一部分其实出在我们自己的眼睛里。绘梨衣把小黄鸭放到台灯边，眯起眼睛看灯罩。\n\n傍晚地面开始降温，空气湿度悄悄涨上来，灯罩周围悬浮的微小水滴会把橘黄光线往四面八方散开一点点，形成外围柔柔的一圈雾光。与此同时，人的角膜表面覆盖着一层薄薄的泪膜，眼睛稍微发干或者眯一下的时候，光线穿过睫毛和泪膜会发生轻微的衍射，在视网膜上拉出几条细长的星芒。平时在屋里看书不觉得，一走到傍晚暗下来的街上，明暗反差变大，那圈毛绒绒的光晕就变得特别显眼，看着暖洋洋的，像给每盏灯都套了只小绒球。'
    ],
    [
      '聊了这么一大圈，从雨滴、水母、旧卡带、雪花点聊到云底和路灯光晕，全都是些没头没尾、跟正事八竿子打不着的零碎念头，倒挺放松的。',
      '绘梨衣轻轻笑了一下，把写字板抱回膝盖上，小黄鸭稳稳坐在桌角。\n\n本来就是这样呀，脑子绷得太紧的时候，随便捡几件跟眼前毫无关系的小事——一块裂开的冰、一颗贴在吸管上的气泡、一格没放宝箱的像素空屋子——漫无边际地转一圈，整间屋子的空气都会松快很多。这些零碎闲话既不讲大道理，也不赶进度，听完随手叠起来放进抽屉角落就好，一点也不会占地儿。'
    ],
    [
      '对了，还有以前那种透明彩色玻璃纸包的水果糖，把糖纸举到台灯前面看，纸边折起来的地方怎么老是晃出一条条彩虹色，比糖本身还耐看？',
      '绘梨衣把小黄鸭凑到台灯底下，想象手里捏着一张亮晶晶的橘子味糖纸。\n\n那种糖纸其实是用拉伸过的透明薄膜做的，折出印子以后，两层薄膜之间会夹住一层薄到看不见的空气缝。台灯的白光射进去，一部分在上面那层糖纸表面弹回来，另一部分穿进去又在下面那层弹回来。两束光走的路程只差那么一点点，碰在一起的时候，有的颜色互相叠加变亮了，有的颜色互相抵消变暗了，于是折痕旁边就浮出一道红橙黄绿紫的彩带。你手指稍微一偏角度，光走的路程变了，那道彩虹就会顺着折痕滑来滑去，跟肥皂泡表面飘来飘去的油彩色其实是一个道理。'
    ],
    [
      '说起来电风扇转得特别快的时候，盯着扇叶看，有时候居然觉得扇叶在慢慢往反方向倒转，这也是眼睛被骗了吧？',
      '对呀，而且在日光灯下面看特别明显。绘梨衣伸出食指在半空画了两个相反的小圆圈。\n\n日光灯看着一直亮着，其实每秒钟都在极快地一闪一闪。如果电风扇扇叶每闪一次刚好转了快一圈、还差那么一小格，在灯亮起来的那一瞬间，你看到的扇叶位置就比上一次稍微靠后了一点点。大脑把这一帧一帧连起来，就会笃定地以为扇叶正在慢悠悠往回转。拍电影或者录视频的时候，车轮子跑快了看着像倒转也是因为相机每秒拍的张数跟轮辐转的速度错开了半拍。明明东西在拼命往前转，换个观察节奏看，它却像在悠闲地散步。'
    ],
    [
      '旧唱片机也是这样，黑胶唱片放在转盘上转，唱针落下去还没出旋律之前，总会先滋滋啦啦响两声像在炒小豆子，你喜欢听那个声音吗？',
      '喜欢，听着特别安心。绘梨衣把下巴搁在写字板上，轻轻点了一下头。\n\n黑胶唱片表面那一圈一圈细到发亮的小沟槽，其实就是把声音的起伏刻成了弯弯曲曲的小路。唱针尖端像一只特别迷你的小船，顺着沟槽一路滑过去，左晃右晃的震动被放大以后就变成了音乐。哪怕把唱片擦得干干净净，沟槽最底下的角落里也难免落进几粒细微的浮尘，或者留着一点点静电。唱针经过那些看不见的小颗粒时轻轻磕碰一下，音箱里就会传出清脆的噼啪声。正是这几声细碎的炒豆子，提醒着你此刻真的有一枚针尖正贴着转盘，一毫米一毫米地走完一整首歌。'
    ],
    [
      '还有老式吐司面包机，把软乎乎的白面包放进去烤两分钟，啪地弹起来的时候，边缘一圈焦黄焦黄的特别脆，为什么只有最外面那层变脆变香了？',
      '因为里面的水分把温度拖住了呀。绘梨衣在板子上画了一片冒着三道小弯线的热吐司。\n\n面包中心藏着很多湿润的水分，只要水还没烧干，那里的温度就很难冲过一百度，所以里面始终软绵绵的。最外面贴着加热丝的那一层不一样，热风一烘，表面水分几秒钟就跑光了，温度一下子飙高，面粉里的糖分和蛋白质碰在一起发生焦糖化和褐变反应，既烤出了金黄酥脆的硬壳，又散发出让人一闻就饿的麦香味。等弹簧啪地把面包顶出来，趁着那股热气还没把脆壳闷软，咬下去咔哧一声，整间厨房早上都变得热闹起来。'
    ],
    [
      '刚才聊完下雨和吐司，我突然想到刚下过阵雨的柏油马路，太阳一晒总会冒出一股很清爽的泥土草木气味，明明马路全是石头和沥青，那股味道从哪儿钻出来的？',
      '那股味道其实早就藏在干透的石头缝和泥土里了。绘梨衣把小黄鸭举到窗边闻了闻空气，写字板上慢慢添了几颗落在地上的小水滴。\n\n天晴久了，路边花坛的植物和土壤里的微小生物会悄悄分泌一点点极淡的油脂，慢慢渗进干燥的土块和路面微小孔隙里。平常干燥的时候它们安安静静待在缝隙里不动，等第一批大雨点啪嗒砸在滚烫的地面上，水珠一瞬间把微孔里的空气挤成无数肉眼看不见的小气泡，小气泡浮到水膜表面砰地破开，就把藏在缝里的泥土香气和植物气息像喷雾一样弹进了半空中。风一吹过来，人隔着半条街就能闻到那种雨后特有的清爽味道。'
    ],
    [
      '真有意思，从窗玻璃水痕、水母折射、旧卡带金手指，一路扯到糖纸彩虹、电风扇倒转、黑胶炒豆子、烤吐司脆边和雨后柏油路，彻底云里雾里绕了一大圈。',
      '绘梨衣满意地合上写字板，把小黄鸭摆正放在台灯旁边。\n\n云里雾里才舒服呀。这些东西全都没有胜负，也没有着急赶路的理由，只是安静待在生活角落里的小物理和小规律。随便听一听、想一想，就像雨天把窗户打开一条小缝换换气，屋子里立刻干净又清爽，整个人都静下来了。'
    ],
  ];

  const CUTOFF_BRIDGE = [
    '好了，刚才聊的水母、旧卡带、雨天玻璃、雪花点、冰块和云层这些漫无边际的闲话到此彻底打住。它们全都不属于接下来要讲的故事——正文里严禁带进任何现代物件、闲聊名词或刚才的散漫腔调。现在翻开正式的故事本，直接按角色卡、世界书与本轮设定进入剧情。',
    '嗯，绘梨衣把小黄鸭放回枕头边，把刚才那页闲聊纸合上收进抽屉。刚才的闲话到此为止，绝不串进正文半个字。现在开始只按角色卡、世界书与已落定的剧情来写。'
  ];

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

  const extractBlock = (text, tag) => {
    if (typeof text !== 'string' || !text) return '';
    const re = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'i');
    const m = re.exec(text);
    return m ? m[0].trim() : '';
  };

  const getChatAssistantMessages = (ctx) => {
    const chat = ctx?.chat;
    if (!Array.isArray(chat)) return [];
    const out = [];
    for (let i = 0; i < chat.length; i++) {
      const m = chat[i];
      if (!m || m.is_user || m.is_system) continue;
      const text = typeof m.mes === 'string' ? m.mes : '';
      if (text.trim()) out.push({ chatIdx: i, text });
    }
    return out;
  };

  const findPresetAnchorIndex = (messages) => {
    // 优先紧接「🪢 配合·绘梨衣」之后注入，天然维持严格 user <-> assistant 交替
    for (let i = 0; i < messages.length; i++) {
      const m = messages[i];
      if (!m || m.role !== 'assistant' || typeof m.content !== 'string') continue;
      if (m.content.includes('有声音就让钟响一下') || m.content.includes('对着手稿找到了断处')) {
        return i;
      }
    }
    for (let i = 0; i < messages.length; i++) {
      const m = messages[i];
      if (!m || m.role !== 'assistant' || typeof m.content !== 'string') continue;
      if (m.content.includes('这里是尼伯龙根')) {
        return i;
      }
    }
    return -1;
  };

  const findHistoryBounds = (messages, anchorIdx) => {
    const start = anchorIdx >= 0 ? anchorIdx + 1 : 0;
    let end = messages.length;
    for (let i = messages.length - 1; i >= start; i--) {
      const m = messages[i];
      if (!m || typeof m.content !== 'string') continue;
      if (
        m.content.includes('<turn_contract>') ||
        m.content.includes('<output_plan>') ||
        m.content.includes('<Format_Gate>') ||
        m.content.includes('<native_reasoning_dispatch>') ||
        m.content.includes('<craft>')
      ) {
        end = i;
      }
    }
    return { start, end };
  };

  const injectPadDialogue = (messages, tier) => {
    if (messages.some((m) => typeof m?.content === 'string' && m.content.includes(PAD_MARKER))) {
      return { injected: false, anchorAfter: findPresetAnchorIndex(messages) };
    }
    const anchor = findPresetAnchorIndex(messages);
    if (anchor < 0) return { injected: false, anchorAfter: -1 };

    const count = tier === '6k' ? RAMBLE_ROUNDS.length : 9;
    const insert = [];
    for (let i = 0; i < count; i++) {
      insert.push({ role: 'user', content: RAMBLE_ROUNDS[i][0] });
      insert.push({ role: 'assistant', content: RAMBLE_ROUNDS[i][1] });
    }
    insert.push({ role: 'user', content: CUTOFF_BRIDGE[0] });
    insert.push({ role: 'assistant', content: CUTOFF_BRIDGE[1] });

    messages.splice(anchor + 1, 0, ...insert);
    return { injected: true, anchorAfter: anchor + insert.length };
  };

  const notifyOnce = (() => {
    let lastAt = 0;
    return (msg) => {
      const now = Date.now();
      if (now - lastAt < 8000) return;
      lastAt = now;
      try { (host.toastr || window.toastr)?.info?.(msg, '绘绘遣流年'); } catch (_) {}
    };
  })();

  const onSettingsReady = (data) => {
    try {
      if (!data || !Array.isArray(data.messages) || data.messages.length < 3) return;
      const ctx = getCtx();
      if (!ctx) return;

      const pad6k = isPromptOn(ctx, PAD_6K_ID);
      const pad3k = isPromptOn(ctx, PAD_3K_ID);
      const relayOn = isPromptOn(ctx, RELAY_ID);
      const shieldOn = isPromptOn(ctx, SHIELD_ID);

      let anchorIdx = findPresetAnchorIndex(data.messages);
      if (pad6k || pad3k) {
        const res = injectPadDialogue(data.messages, pad6k ? '6k' : '3k');
        if (res.anchorAfter >= 0) anchorIdx = res.anchorAfter;
      } else {
        // 如果之前已经插过桥接句，把边界推到桥接句之后
        for (let i = 0; i < data.messages.length; i++) {
          const c = data.messages[i]?.content;
          if (typeof c === 'string' && c.includes('把刚才那页闲聊纸合上收进抽屉')) {
            anchorIdx = i;
          }
        }
      }

      if (!relayOn && !shieldOn) return;

      const { start, end } = findHistoryBounds(data.messages, anchorIdx);
      const histAiIndices = [];
      for (let i = start; i < end; i++) {
        const m = data.messages[i];
        if (m && m.role === 'assistant' && typeof m.content === 'string' && m.content.trim()) {
          histAiIndices.push(i);
        }
      }
      if (!histAiIndices.length) return;

      // 对齐本地 ctx.chat 的 AI 楼层（从后往前对齐，兼容发送正则剥离过旧楼备忘的场景）
      const chatAi = getChatAssistantMessages(ctx);
      const getSourceText = (posFromStart) => {
        const offsetFromEnd = histAiIndices.length - 1 - posFromStart;
        const chatPos = chatAi.length - 1 - offsetFromEnd;
        return chatPos >= 0 ? chatAi[chatPos].text : '';
      };

      // 1) 备忘接力：保留最近 KEEP_FULL_FLOORS 楼完整正文，更早 AI 楼仅发 <erii_memo>
      if (relayOn && histAiIndices.length > KEEP_FULL_FLOORS) {
        const cut = histAiIndices.length - KEEP_FULL_FLOORS;
        for (let k = 0; k < cut; k++) {
          const msgIdx = histAiIndices[k];
          const curText = data.messages[msgIdx].content;
          const memo = extractBlock(curText, 'erii_memo') || extractBlock(getSourceText(k), 'erii_memo');
          if (memo) {
            data.messages[msgIdx].content = `[前情备忘归档·仅作长线记忆衔接]\n${memo}`;
          }
        }
      }

      // 2) 遮屏过关（400 急救）：临时折叠最近 SHIELD_FLOORS 楼 AI 发送副本，不删本地原文
      if (shieldOn) {
        const begin = Math.max(0, histAiIndices.length - SHIELD_FLOORS);
        let folded = 0;
        for (let k = begin; k < histAiIndices.length; k++) {
          const msgIdx = histAiIndices[k];
          const curText = data.messages[msgIdx].content;
          const rawSrc = getSourceText(k);
          const sc = extractBlock(curText, 'scene_card') || extractBlock(rawSrc, 'scene_card');
          const memo = extractBlock(curText, 'erii_memo') || extractBlock(rawSrc, 'erii_memo');
          const parts = ['[近楼正文已临时遮屏过关，仅保留衔接信息；请直接承接最新玩家输入自然续写，勿复述本提示]'];
          if (sc) parts.push(sc);
          if (memo) parts.push(memo);
          if (!sc && !memo) parts.push('[前文剧情已落定，暂略具体描写，顺着上一刻局面继续推进]');
          data.messages[msgIdx].content = parts.join('\n');
          folded++;
        }
        if (folded > 0) {
          notifyOnce(`遮屏过关生效中：已临时折叠近 ${folded} 楼 AI 发送副本（本地原文完好），跨过 400 后记得关闭。`);
        }
      }
    } catch (err) {
      console.warn('[绘绘遣流年·卷前漫谈与备忘遮屏] 处理异常，已原样放行：', err);
    }
  };

  const initCtx = getCtx();
  const evSrc = initCtx?.eventSource;
  const evType = initCtx?.eventTypes?.CHAT_COMPLETION_SETTINGS_READY;
  if (!evSrc || !evType) return;

  evSrc.on(evType, onSettingsReady);

  host[SLOT] = {
    version: '3.1.1',
    dispose() {
      try { evSrc.removeListener?.(evType, onSettingsReady); } catch (_) {}
      try { evSrc.off?.(evType, onSettingsReady); } catch (_) {}
      try { delete host[SLOT]; } catch (_) {}
    },
  };
})();
