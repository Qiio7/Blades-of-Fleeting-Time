// 刀剑遣流年 · 悬浮状态面板「流年匣」v2（宋版书刻极简风 · 研武惜流年 · 全年岁时日历 · 十二州舆图 · 防口胡坊市）
(() => {
  'use strict';

  const SEAL_IMG = '__ART_SEAL_EMBLEM__';
  const MAP_IMG = '__ART_MAP_DAJING__';

  // 十二州标准坐标（精准贴合《大景十二州舆图》山川水系）
  const MAP_NODES = {
    '燕云': { x: 36, y: 22, cap: '苍梧边城', macro: '西北', desc: '边关铁骑，龙骧堡与大漠孤烟' },
    '徐海': { x: 67, y: 28, cap: '辽阳府', macro: '西北', desc: '关东边风，昭武关与残剑轩' },
    '秦川': { x: 38, y: 44, cap: '雍州府', macro: '中原', desc: '关陇剑风，凌霄峰与白帝阁' },
    '汴京': { x: 59, y: 44, cap: '开封皇城', macro: '中原', desc: '大景帝都，三省六部与武成监' },
    '襄州': { x: 54, y: 58, cap: '襄阳府', macro: '中原', desc: '汉水要冲，真武山与玉华集' },
    '巴蜀': { x: 27, y: 63, cap: '锦官城', macro: '西南', desc: '剑门天险，青城剑派与唐门' },
    '荆州': { x: 50, y: 73, cap: '江陵府', macro: '东南', desc: '洞庭烟波，水陆州与聚贤围' },
    '九华': { x: 66, y: 64, cap: '池州府', macro: '东南', desc: '石佛禅钟，栖凤集与幽谷剑影' },
    '江南': { x: 77, y: 61, cap: '姑苏府', macro: '东南', desc: '太湖烟雨，素月医庐与世家茶岭' },
    '杭州': { x: 78, y: 72, cap: '杭州城', macro: '东南', desc: '钱塘大潮，衍圣书院与金雀画舫' },
    '东越': { x: 67, y: 84, cap: '福州府', macro: '东南', desc: '移花仙宫，宁海市舶与海疆暗潮' },
    '云滇': { x: 27, y: 84, cap: '大理府', macro: '西南', desc: '茶马古驿，劫花瘴海与古蛊秘传' }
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

  // 全年岁时江湖历（8 大传统节庆 + 14 项固定江湖日程，按月排布）
  const ALMANAC = [
    { m: 1, d: 1, span: '正月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（春）', desc: '西湖深水孤坞三层挂三盏红灯，验资百两入场蒙面暗拍奇珍。' },
    { m: 1, d: 15, span: '正月十二至十七', kind: '节庆', prov: '十二州', name: '上元灯会', desc: '汴京御道、西湖堤岸与姑苏山塘百丈鳌山彩灯，城门不夜。' },
    { m: 2, d: 1, span: '二月初', kind: '日程', prov: '杭州·江南', name: '衍圣与四照书院春季入院考', desc: '考经世策论与山长面试，招录寄读学子与清流客卿。' },
    { m: 2, d: 12, span: '二月中旬', kind: '节庆', prov: '十二州', name: '花朝赏红', desc: '百花初绽枝头系红绸，东越万花溪与姑苏园林游赏最盛。' },
    { m: 2, d: 12, span: '二月十二花朝', kind: '日程', prov: '东越', name: '移花仙宫花朝选徒', desc: '万花溪秘谷考「盲嗅辨十草」与「听笛定心神」，择清雅女徒或药阁客卿。' },
    { m: 2, d: 15, span: '二月中旬（逢科年）', kind: '日程', prov: '汴京', name: '大景文科春闱会试', desc: '礼部贡院开考、三月杏榜发榜暨金殿传胪，书院举子赴京角逐。' },
    { m: 3, d: 1, span: '三月初一', kind: '日程', prov: '十二州', name: '大景风云榜春季放榜', desc: '司玄阁外司与两大书院合议重排潜龙、名宿、玄门三榜，传遍茶楼。' },
    { m: 3, d: 3, span: '三月初三上巳', kind: '日程', prov: '襄州', name: '真武与玉真观开山招生', desc: '登三千六百级紫霄阶、验骨辨脉、持木剑迎风立道心。' },
    { m: 3, d: 5, span: '三月初一至初八', kind: '节庆', prov: '十二州', name: '清明踏青', desc: '细雨祭扫先人、放纸鸢、品江南与九华头茬春茶。' },
    { m: 4, d: 1, span: '四月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（夏）', desc: '季初密阁暗拍，常现古兵刃、秘药与失传残卷。' },
    { m: 5, d: 1, span: '五月初一至初十', kind: '日程', prov: '云滇', name: '云滇端午百毒药市', desc: '漱玉集外盘虬岭灯火三里，交易解瘴丹、续筋膏与南疆奇毒珍草。' },
    { m: 5, d: 5, span: '五月初二至初八', kind: '节庆', prov: '十二州', name: '端午竞渡', desc: '悬艾饮雄黄，洞庭钱塘福州百舸竞渡，水帮悬赏夺标彩头银。' },
    { m: 5, d: 5, span: '五月初五端午', kind: '日程', prov: '荆州', name: '丐帮端午聚贤收徒', desc: '洞庭青螺泽摆百桌雄黄酒，扛住同境弟子十招不退即领一袋麻布入门。' },
    { m: 7, d: 1, span: '七月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（秋）', desc: '盛夏暗拍会，各地豪商与江湖暗客云集西湖。' },
    { m: 7, d: 7, span: '七月初五至初九', kind: '节庆', prov: '十二州', name: '七夕乞巧', desc: '水巷彩棚乞巧市集、放河灯祈愿，情谊高者最易吐露心意。' },
    { m: 7, d: 15, span: '七月十三至十七', kind: '节庆', prov: '十二州', name: '中元盂兰鬼节', desc: '阴气最重之夜，满城飘莲花河灯，荒宅古驿最易引动执念灵异。' },
    { m: 7, d: 25, span: '七月下旬截止投帖', kind: '日程', prov: '十二州', name: '大景州武举乡试（报名/八月开考）', desc: '年满十六、身家清白且二生以上武生散修皆可赴州武庠应试。' },
    { m: 8, d: 1, span: '八月初', kind: '日程', prov: '杭州·江南', name: '衍圣与四照书院秋季入院考', desc: '秋日开榜纳士，亦为武举与科举前清流聚议之期。' },
    { m: 8, d: 15, span: '八月十二至十八', kind: '节庆', prov: '十二州', name: '中秋佳节', desc: '丹桂秋蟹桂花酿、钱塘看大潮，最宜与故人知己屋脊月下夜谈。' },
    { m: 8, d: 28, span: '八月底至九月中旬', kind: '日程', prov: '汴京', name: '汴京武成监秋闱会试', desc: '武举人与宗室边军青年同台角逐，沈掌院与岳总教习联袂主考。' },
    { m: 9, d: 1, span: '九月初一', kind: '日程', prov: '十二州', name: '大景风云榜秋季放榜', desc: '秋日重排天下三榜，名动一州者可入潜龙榜或名宿榜。' },
    { m: 9, d: 9, span: '九月初七至十一', kind: '节庆', prov: '十二州', name: '重阳登高', desc: '登高插茱萸、饮菊花酒，武林素爱重阳约战论剑磨招。' },
    { m: 9, d: 9, span: '九月初九重阳', kind: '日程', prov: '秦川', name: '白帝阁重阳试剑招生', desc: '凌霄峰雪剑坪执木剑撑过执事三十招不折剑意，方许入白帝阁外门。' },
    { m: 10, d: 1, span: '十月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（冬）', desc: '岁末最后一轮孤坞暗拍，押轴重器多在此夜现世。' },
    { m: 10, d: 23, span: '十月霜降前后', kind: '日程', prov: '巴蜀', name: '蜀中唐门霜降外堂招匠', desc: '外姓大师兄祝南星主考盲拆机簧与辨毒避瘴，广招外堂巧匠。' },
    { m: 11, d: 10, span: '冬月至腊月中旬', kind: '日程', prov: '秦川', name: '秦川暮霜雪市', desc: '暮霜雪刀会霍苍狼坐镇，交易塞北良驹、陨铁锻材与关外奇货。' },
    { m: 11, d: 20, span: '冬月至腊月初', kind: '日程', prov: '所入宗门', name: '宗门年终排位大比', desc: '已入宗门或帮会者同境车轮论武，争年终赏银与长老指点。' },
    { m: 12, d: 28, span: '腊月廿六至正月初七', kind: '节庆', prov: '十二州', name: '除夕与春节', desc: '换桃符饮屠苏，江湖素有「除夕封刀，旧账留开春」之俗；年前急镖佣金涨五成。' }
  ];

  const MONTH_CN = ['', '正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
  const REALM_INFO = [
    ['未开脉', 0], ['一生', 2], ['二生', 4], ['三生', 6], ['四生', 9],
    ['五生', 12], ['六生', 16], ['七生', 21], ['八生', 26],
    ['玄一', 33], ['玄二', 41], ['玄三', 50], ['天楼', 62]
  ];
  const PROF_ORDER = ['拙', '灵', '意', '心', '道'];
  const PROF_NEXT_REQ = {
    '拙': { next: '灵', cost: 1, label: '消耗 1 份悟机' },
    '灵': { next: '意', cost: 3, label: '消耗 3 份悟机' },
    '意': { next: '心', cost: 5, label: '消耗 5 份悟机' },
    '心': { next: '道', cost: 10, label: '消耗 10 份悟机' },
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
  const oldRoot = hostDoc.getElementById('djqln-hud-root');
  if (oldRoot) oldRoot.remove();
  const oldStyle = hostDoc.getElementById('djqln-hud-style');
  if (oldStyle) oldStyle.remove();

  function formatSilver(wen) {
    const n = Math.max(0, Math.floor(Number(wen) || 0));
    const l = Math.floor(n / 1000);
    const r = n % 1000;
    if (l > 0 && r > 0) return `${l} 两 ${r} 文`;
    if (l > 0) return `${l} 两银`;
    return `${r} 文`;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
    const buckets = ['招式', '心法', '身法', '秘艺'];
    const hasBucket = buckets.some(k => wuxue[k] && typeof wuxue[k] === 'object');
    if (hasBucket) {
      buckets.forEach(cat => {
        const obj = wuxue[cat];
        if (!obj || typeof obj !== 'object') return;
        Object.entries(obj).forEach(([name, info]) => {
          if (name === '$meta' || !info || typeof info !== 'object') return;
          out.push({
            cat, name,
            lineage: info.传承 || info.阶位 || info.类别 || '馆传',
            prof: info.熟练度 || info.领悟度 || '拙',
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
          prof: info.熟练度 || info.领悟度 || '拙',
          raw: info
        });
      });
    }
    return out;
  }

  async function readStatData() {
    try {
      const gv = typeof getVariables === 'function' ? getVariables : hostWin.getVariables;
      if (typeof gv === 'function') {
        const v = await gv({ type: 'chat' });
        if (v && v.stat_data) return v.stat_data;
      }
    } catch (e) {}
    return hostWin.__DJQLN_DEMO_STATE__ || window.__DJQLN_DEMO_STATE__ || {
      时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰', 节气: '惊蛰', 出生月: 3 },
      所在: { 州: '襄州', 具体地点: '襄阳府·玉华集', 环境: '晨雾微凉' },
      主角: {
        姓名: '沈清舟', 性别: '男', 年龄: 18, 生死: '存活', 势力: '真武',
        境界: { 境: 1, 阶段: '无' }, 气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
        经脉: { 状态: '通畅', 受损处: [] }, 伤势: [], 银两: 2500, 营生: {},
        武学: { 招式: { '起手十式剑': { 流派: '剑', 传承: '馆传', 熟练度: '拙' } }, 心法: {}, 身法: {}, 秘艺: {} },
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
    try {
      const gv = typeof getVariables === 'function' ? getVariables : hostWin.getVariables;
      const rv = typeof replaceVariables === 'function' ? replaceVariables : hostWin.replaceVariables;
      if (typeof gv === 'function' && typeof rv === 'function') {
        const v = await gv({ type: 'chat' });
        if (v && v.stat_data) {
          const res = mutator(v.stat_data);
          await rv(v, { type: 'chat' });
          return res;
        }
      }
    } catch (e) {}
    const demo = hostWin.__DJQLN_DEMO_STATE__ || window.__DJQLN_DEMO_STATE__;
    if (demo) return mutator(demo);
    return null;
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
    #djqln-hud-root {
      --f-paper: #f6f2e8; --f-paper2: #eee8d9; --f-spine: #121d24; --f-spine2: #0d161c;
      --f-ink: #1a242b; --f-soft: #4e5a61; --f-mute: #80898d;
      --f-cel: #2f5e62; --f-cel-bg: rgba(47,94,98,.08);
      --f-gold: #b8944f; --f-gold-l: rgba(184,148,79,.36);
      --f-red: #a5342e; --f-red-bg: rgba(165,52,46,.08);
      --f-line: rgba(26,36,43,.10);
      --f-serif: "Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif;
      position: fixed; z-index: 9998; font-family: var(--f-serif); color: var(--f-ink);
    }
    #djqln-hud-root[data-theme="dark"] {
      --f-paper: #151c22; --f-paper2: #1b242c; --f-spine: #0c1217; --f-spine2: #090e12;
      --f-ink: #ebe4d6; --f-soft: #b3aea3; --f-mute: #7c868c;
      --f-cel: #72b4b6; --f-cel-bg: rgba(114,180,182,.13);
      --f-gold: #d2ae69; --f-gold-l: rgba(210,174,105,.3);
      --f-red: #da6b63; --f-red-bg: rgba(218,107,99,.14);
      --f-line: rgba(235,228,214,.10);
    }

    /* Floating Orb */
    .djh-orb {
      position: fixed; right: 20px; bottom: 84px; z-index: 9999;
      display: flex; align-items: center; gap: 9px;
      padding: 4px 14px 4px 4px; border-radius: 999px;
      background: var(--f-spine); color: #f2ebdd;
      border: 1px solid var(--f-gold-l);
      box-shadow: 0 10px 28px rgba(10,16,22,.32);
      cursor: pointer; transition: transform .2s ease, border-color .2s;
    }
    .djh-orb:hover { transform: translateY(-2px); border-color: var(--f-gold); }
    .djh-orb img { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 1px solid var(--f-gold-l); }
    .djh-orb-txt { display: flex; flex-direction: column; text-align: left; line-height: 1.25; }
    .djh-orb-t { font-size: 12.5px; letter-spacing: .18em; font-weight: 600; color: #f4eddf; }
    .djh-orb-s { font-size: 10.5px; letter-spacing: .06em; color: #c7ad78; }

    /* Folio Shell */
    .djh-back {
      position: fixed; inset: 0; background: rgba(10,16,22,.56);
      backdrop-filter: blur(4px); z-index: 9998; display: none;
      align-items: center; justify-content: center; padding: 14px;
    }
    .djh-back.open { display: flex; }
    .djh-folio {
      width: min(96vw, 940px); height: min(88vh, 700px);
      background: var(--f-paper); border: 1px solid var(--f-gold-l);
      border-radius: 8px; overflow: hidden;
      display: grid; grid-template-columns: 162px 1fr;
      box-shadow: 0 28px 72px rgba(6,12,18,.48);
    }

    /* Left Book Spine */
    .djh-spine {
      background: linear-gradient(180deg, var(--f-spine) 0%, var(--f-spine2) 100%);
      color: #e9e2d4; display: flex; flex-direction: column; justify-content: space-between;
      border-right: 1px solid rgba(184,148,79,.22); padding: 22px 0 16px;
    }
    .djh-sp-top { padding: 0 18px 18px; border-bottom: 1px solid rgba(255,255,255,.07); text-align: center; }
    .djh-sp-top img { width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(194,158,89,.55); margin-bottom: 8px; }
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
    .djh-main { overflow-y: auto; padding: 28px 34px 32px; background: var(--f-paper); }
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

    /* NPC two-column ledger */
    .djh-npc-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 18px 26px; }
    .djh-npc-item { padding: 12px 0 14px; border-bottom: 1px solid var(--f-line); }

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

    @media (max-width: 760px) {
      .djh-folio { grid-template-columns: 1fr; grid-template-rows: auto 1fr; height: 90vh; }
      .djh-spine { padding: 10px 12px; border-right: none; border-bottom: 1px solid rgba(184,148,79,.22); }
      .djh-sp-top { display: none; }
      .djh-nav { flex-direction: row; overflow-x: auto; padding: 0; gap: 2px; }
      .djh-nav-btn { padding: 7px 11px; border-left: none; border-bottom: 2px solid transparent; white-space: nowrap; }
      .djh-nav-btn.active { border-bottom-color: #c94e47; border-left-color: transparent; }
      .djh-sp-foot { padding-top: 8px; }
      .djh-main { padding: 18px 18px 24px; }
      .djh-stat-strip { grid-template-columns: repeat(2, 1fr); }
      .djh-vitals, .djh-npc-grid, .djh-2col { grid-template-columns: 1fr; }
      .djh-cal-item { grid-template-columns: 1fr; gap: 4px; }
      .djh-orb-txt { display: none; }
      .djh-orb { padding: 4px; right: 12px; bottom: 72px; }
    }
  `;
  hostDoc.head.appendChild(styleEl);

  const root = hostDoc.createElement('div');
  root.id = 'djqln-hud-root';
  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('djqln_theme') || 'light'; } catch (e) {}
  root.setAttribute('data-theme', savedTheme);

  root.innerHTML = `
    <button class="djh-orb" id="djhOrb" type="button" title="展开流年匣">
      <img src="${SEAL_IMG}" alt="流年印">
      <span class="djh-orb-txt">
        <span class="djh-orb-t">流年匣</span>
        <span class="djh-orb-s" id="djhOrbSub">大景江湖</span>
      </span>
    </button>
    <div class="djh-back" id="djhBackdrop">
      <div class="djh-folio">
        <aside class="djh-spine">
          <div class="djh-sp-top">
            <img src="${SEAL_IMG}" alt="流年印">
            <div class="djh-sp-name">流年匣</div>
            <div class="djh-sp-date" id="djhSpineDate">元狩二年 · 三月</div>
          </div>
          <nav class="djh-nav">
            <button class="djh-nav-btn active" data-tab="self" type="button"><i>壹</i><span>身世</span></button>
            <button class="djh-nav-btn" data-tab="train" type="button"><i>贰</i><span>研武</span></button>
            <button class="djh-nav-btn" data-tab="cal" type="button"><i>叁</i><span>岁时</span></button>
            <button class="djh-nav-btn" data-tab="npcs" type="button"><i>肆</i><span>人志</span></button>
            <button class="djh-nav-btn" data-tab="map" type="button"><i>伍</i><span>舆图</span></button>
            <button class="djh-nav-btn" data-tab="play" type="button"><i>陆</i><span>坊市</span></button>
          </nav>
          <div class="djh-sp-foot">
            <button class="djh-sp-act" id="djhTheme" type="button">${savedTheme === 'dark' ? '日宣' : '夜墨'}</button>
            <button class="djh-sp-act" id="djhRefresh" type="button">刷新</button>
            <button class="djh-sp-act" id="djhClose" type="button">合卷</button>
          </div>
        </aside>
        <main class="djh-main" id="djhBody"></main>
      </div>
    </div>
  `;
  hostDoc.body.appendChild(root);

  const ui = {
    tab: 'self',
    playSub: 'jobs', // 'jobs' | 'market' | 'casino'
    calFilter: 'all',
    npcFilter: 'all',
    npcQuery: '',
    selProv: null,
    trainReceipt: '',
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
    storyFs: (() => { try { return localStorage.getItem('djqln_story_fs') || '16px'; } catch (e) { return '16px'; } })(),
    storyLh: (() => { try { return localStorage.getItem('djqln_story_lh') || '1.95'; } catch (e) { return '1.95'; } })(),
    storyTone: (() => { try { return localStorage.getItem('djqln_story_tone') || 'paper'; } catch (e) { return 'paper'; } })(),
    stat: null
  };

  function applyStoryPrefs() {
    const de = hostDoc.documentElement;
    if (!de) return;
    de.style.setProperty('--dj-story-fs', ui.storyFs);
    de.style.setProperty('--dj-story-lh', ui.storyLh);
    if (ui.storyTone === 'warm') {
      de.style.setProperty('--dj-story-bg', 'linear-gradient(180deg,#f5ebd4 0%,#ece0c3 100%)');
      de.style.setProperty('--dj-story-ink', '#292117');
    } else if (ui.storyTone === 'night') {
      de.style.setProperty('--dj-story-bg', 'linear-gradient(180deg,#171e24 0%,#13181d 100%)');
      de.style.setProperty('--dj-story-ink', '#e4ddd0');
    } else {
      de.style.setProperty('--dj-story-bg', 'linear-gradient(180deg,#faf6ec 0%,#f5efe1 100%)');
      de.style.setProperty('--dj-story-ink', '#1f282e');
    }
    try {
      localStorage.setItem('djqln_story_fs', ui.storyFs);
      localStorage.setItem('djqln_story_lh', ui.storyLh);
      localStorage.setItem('djqln_story_tone', ui.storyTone);
    } catch (e) {}
  }
  applyStoryPrefs();
  const CREATE_TIERS = {
    '馆传': { cost: 1, initProf: '灵' },
    '山传': { cost: 1, initProf: '灵' },
    '脉传': { cost: 2, initProf: '灵' },
    '朝传': { cost: 2, initProf: '灵' },
    '蕴意': { cost: 6, initProf: '意' },
    '心传': { cost: 10, initProf: '心' }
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
    const bag = sd.行囊 && typeof sd.行囊 === 'object' ? Object.entries(sd.行囊).filter(([k]) => k !== '$meta') : [];
    const wpn = p.手持兵刃 ? (typeof p.手持兵刃 === 'string' ? p.手持兵刃 : p.手持兵刃.名称) : '赤手空拳';
    const arm = p.护具衣物 ? (typeof p.护具衣物 === 'string' ? p.护具衣物 : p.护具衣物.名称) : '寻常衣衫';

    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">${esc(p.姓名 || '无名游侠')} <span class="djh-chop" style="vertical-align:middle;margin-left:6px;">${esc(getRealmName(b))}</span></h2>
        <span class="djh-page-sub">${esc(p.性别 || '')} · ${esc(p.年龄 || '')}岁 ｜ ${esc(loc.州 || '')}·${esc(loc.具体地点 || '')}</span>
      </div>

      <div class="djh-stat-strip">
        <div class="djh-stat-cell"><div class="djh-stat-k">盘缠</div><div class="djh-stat-v">${formatSilver(p.银两)}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">势力归属</div><div class="djh-stat-v cel">${esc(p.势力 || '散修')}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">经脉气机</div><div class="djh-stat-v ${getMeridianText(p.经脉) !== '通畅' ? 'red' : ''}">${esc(getMeridianText(p.经脉))}</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">随身兵刃</div><div class="djh-stat-v">${esc(wpn)}</div></div>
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

      <div class="djh-sec-h">破境契机 · 下一目标：${esc(bt.下一目标 || '待定')}</div>
      ${goals.length ? goals.map(g => {
        const done = g.状态 === '已完成';
        const txt = g.内容 || g.项 || g;
        return `<div class="djh-row"><span>${done ? '✓' : '○'} ${g.类型 ? `【${esc(g.类型)}】` : ''}${esc(txt)}</span><span class="djh-chop ${done ? 'cel' : 'mute'}">${esc(g.状态 || '未完成')}</span></div>`;
      }).join('') : '<div style="font-size:12.5px;color:var(--f-mute);">暂无待办破境目标</div>'}

      <div class="djh-sec-h">江湖营生与随身行囊</div>
      <div class="djh-row"><span>护具衣物：${esc(arm)}</span><span>营生：${livs.length ? livs.map(([k, v]) => `${esc(k)}（${esc(v)}）`).join('、') : '尚未涉足'}</span></div>
      ${bag.length ? bag.map(([k, v]) => {
        const qty = v && typeof v === 'object' ? (v.数量 ?? 1) : v;
        const desc = v && typeof v === 'object' ? (v.效用 || v.描述 || '') : '';
        return `<div class="djh-row"><span><strong>${esc(k)}</strong> × ${esc(qty)}</span><span style="color:var(--f-mute);font-size:12px;">${esc(desc)}</span></div>`;
      }).join('') : '<div style="font-size:12.5px;color:var(--f-mute);padding:8px 0;">行囊暂空</div>'}

      <div class="djh-sec-h">正文阅读调校（实时同步全楼层）</div>
      <div class="djh-row" style="flex-wrap:wrap;gap:8px;">
        <span style="font-size:12px;color:var(--f-soft);">字号：
          ${[['14.5px', '小'], ['16px', '中'], ['18px', '大']].map(([v, l]) => `<button type="button" class="djh-btn ${ui.storyFs === v ? 'on' : ''}" data-sfs="${v}" style="margin-left:4px;">${l}</button>`).join('')}
        </span>
        <span style="font-size:12px;color:var(--f-soft);">行距：
          ${[['1.78', '紧'], ['1.95', '舒'], ['2.15', '疏']].map(([v, l]) => `<button type="button" class="djh-btn ${ui.storyLh === v ? 'on' : ''}" data-slh="${v}" style="margin-left:4px;">${l}</button>`).join('')}
        </span>
        <span style="font-size:12px;color:var(--f-soft);">纸色：
          ${[['paper', '宣纸'], ['warm', '暖笺'], ['night', '夜墨']].map(([v, l]) => `<button type="button" class="djh-btn ${ui.storyTone === v ? 'on' : ''}" data-stone="${v}" style="margin-left:4px;">${l}</button>`).join('')}
        </span>
      </div>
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
      <div class="djh-page-head">
        <h2 class="djh-page-title">研武 · 惜流年</h2>
        <span class="djh-page-sub">纯悟机顿悟 · 修为与领悟度解耦</span>
      </div>

      <div class="djh-stat-strip">
        <div class="djh-stat-cell"><div class="djh-stat-k">当前悟机</div><div class="djh-stat-v red">${wujiCount} 份</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">契机保底</div><div class="djh-stat-v cel">${pity} / 5</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">破招耗费</div><div class="djh-stat-v">1 · 3 · 5 · 10</div></div>
        <div class="djh-stat-cell"><div class="djh-stat-k">已习武学</div><div class="djh-stat-v">${arts.length} 门</div></div>
      </div>

      <div class="djh-note-bar">
        <strong>研武与悟机法则：</strong>修为管真气底盘，领悟度管招式悟性，两者互不设死锁亦不设刷条进度——奇才低境亦可凭高领悟度以精克拙。江湖实战、切磋顿悟与观澜契机攒下悟机后，随时落印破招：<strong>拙→灵（1悟机）· 灵→意（3悟机）· 意→心（5悟机）· 心→道（10悟机）</strong>。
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
            自创阶位开放至本界最高「心传」（无道传）：<strong>馆/山 1 悟机→灵｜脉/朝 2 悟机→灵｜蕴意 6 悟机→意｜心传 10 悟机→心</strong>。创成即由本人天然习得对应领悟度。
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
      })() : '<div style="font-size:12px;color:var(--f-mute);padding:4px 0;">可消耗 1 / 2 / 6 / 10 份悟机自创馆传至心传独门武学，创成后本人即自带对应领悟度。</div>'}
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

  function renderNpcs(sd) {
    const npcs = sd.人物 && typeof sd.人物 === 'object' ? Object.entries(sd.人物).filter(([k]) => k !== '$meta') : [];
    const list = npcs.filter(([name, n]) => {
      if (!n || typeof n !== 'object') return false;
      if (ui.npcFilter === 'here' && !n.在场) return false;
      if (ui.npcFilter === 'dead' && n.生死 !== '已死') return false;
      if (ui.npcFilter === 'alive' && n.生死 === '已死') return false;
      if (ui.npcQuery && !(`${name}${n.身份 || ''}${n.势力 || ''}${n.位置 || ''}`).includes(ui.npcQuery)) return false;
      return true;
    });

    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">人物志</h2>
        <span class="djh-page-sub">已入志 ${npcs.length} 人 · 亡者永不现世复生</span>
      </div>
      <div class="djh-filter-row">
        <input class="djh-input" id="djhNpcSearch" value="${esc(ui.npcQuery)}" placeholder="检索姓名、势力或州府…" style="flex:1;min-width:160px;">
        <button type="button" class="djh-btn ${ui.npcFilter === 'all' ? 'on' : ''}" data-nf="all">全部</button>
        <button type="button" class="djh-btn ${ui.npcFilter === 'here' ? 'on' : ''}" data-nf="here">在场</button>
        <button type="button" class="djh-btn ${ui.npcFilter === 'alive' ? 'on' : ''}" data-nf="alive">在世</button>
        <button type="button" class="djh-btn ${ui.npcFilter === 'dead' ? 'on' : ''}" data-nf="dead">故人</button>
      </div>
      ${list.length ? `<div class="djh-npc-grid">${list.map(([name, n]) => {
        const dead = n.生死 === '已死';
        const fav = Number(n.好感 || 0);
        const pct = Math.max(0, Math.min(100, ((fav + 200) / 400) * 100));
        const anchors = Array.isArray(n.记忆锚点) ? n.记忆锚点 : [];
        return `<div class="djh-npc-item" style="${dead ? 'opacity:.68;' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:5px;">
            <div><strong style="font-size:15px;letter-spacing:.1em;">${esc(name)}</strong> ${n.在场 ? '<span class="djh-chop cel">在场</span>' : ''}${dead ? '<span class="djh-chop">已逝</span>' : ''}</div>
            <span style="font-size:12px;color:var(--f-cel);">${esc(n.情谊 || '无')} · ${esc(n.客观关系 || '陌路')}</span>
          </div>
          <div style="font-size:12px;color:var(--f-soft);margin-bottom:8px;">${esc(n.身份 || '身份未明')} ｜ ${esc(n.势力 || '独行')} ｜ ${esc(n.位置 || '')}</div>
          <div class="djh-v-lbl"><span>好感</span><span>${fav > 0 ? '+' + fav : fav}</span></div>
          <div class="djh-v-track"><div class="djh-v-fill ${fav >= 0 ? 'qi' : 'hp'}" style="width:${pct}%"></div></div>
          ${anchors.length ? `<div style="font-size:11.5px;color:var(--f-mute);margin-top:7px;line-height:1.55;">旧忆：${anchors.slice(-2).map(esc).join('；')}</div>` : ''}
        </div>`;
      }).join('')}</div>` : '<div style="font-size:13px;color:var(--f-mute);padding:24px 0;text-align:center;">暂未录入符合条件的江湖人物。</div>'}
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

    return `
      <div class="djh-page-head">
        <h2 class="djh-page-title">十二州舆图</h2>
        <span class="djh-page-sub">天下大势：<strong style="color:var(--f-red);">${esc(jh.天下大势 || '承平暗涌')}</strong></span>
      </div>

      <div class="djh-map-stage">
        ${MAP_IMG && MAP_IMG.startsWith('data:image/') ? `<img class="djh-map-bg" src="${MAP_IMG}" alt="大景十二州舆图">` : ''}
        <svg class="djh-map-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.join('')}</svg>
        ${Object.entries(MAP_NODES).map(([name, pt]) => {
          const cls = name === curProv ? 'here' : (name === sel ? 'sel' : '');
          return `<button type="button" class="djh-pin ${cls}" data-prov="${esc(name)}" style="left:${pt.x}%;top:${pt.y}%;">${name === curProv ? '● ' : ''}${esc(name)}</button>`;
        }).join('')}
      </div>

      <div class="djh-2col">
        <div>
          <div class="djh-sec-h">${esc(sel)} · 治所${esc(node.cap)}</div>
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
          <strong>当前营生口碑：</strong>${livs.length ? livs.map(([k, v]) => `${esc(k)}（${esc(v)}）`).join(' ｜ ') : '尚未涉足固定营生（剧情中接活或于下方揭榜即可入行）'}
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
      const foreignGoods = mkt.quotes.filter(q => !q.isLocal).slice(0, 8);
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

  async function render() {
    const sd = await readStatData();
    ui.stat = sd;
    const t = sd.时序 || {};
    const p = sd.主角 || {};
    const b = p.境界 || {};
    const orbSub = hostDoc.getElementById('djhOrbSub');
    if (orbSub) orbSub.textContent = `${getRealmName(b)} · ${formatSilver(p.银两)}`;
    const spDate = hostDoc.getElementById('djhSpineDate');
    if (spDate) spDate.textContent = `元狩${t.年 || 2}年${MONTH_CN[Number(t.月) || 3] || (t.月 + '月')}${t.日 || 1}日\n${t.时辰 || '辰'}时 · ${t.节气 || ''}`;

    const body = hostDoc.getElementById('djhBody');
    if (!body) return;
    if (ui.tab === 'self') body.innerHTML = renderSelf(sd);
    else if (ui.tab === 'train') body.innerHTML = renderTrain(sd);
    else if (ui.tab === 'cal') body.innerHTML = renderCal(sd);
    else if (ui.tab === 'npcs') body.innerHTML = renderNpcs(sd);
    else if (ui.tab === 'map') body.innerHTML = renderMap(sd);
    else if (ui.tab === 'play') body.innerHTML = renderPlay(sd);

    bindEvents();
  }

  function bindEvents() {
    // 研武落印破招（纯悟机制，无境界锁、无进度条，按 1/3/5/10 悟机结算）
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
          if ('熟练度' in item.raw) item.raw.熟练度 = req.next;
          else item.raw.领悟度 = req.next;
          sd.主角.待报突破 = Array.isArray(sd.主角.待报突破) ? sd.主角.待报突破.filter(x => x !== '$__META_EXTENSIBLE__$') : [];
          const rec = `〈${name}〉${oldP} → ${req.next}（消耗 ${req.cost} 份悟机）`;
          sd.主角.待报突破.push(rec);
          receipt = `【研武落印破招】${rec}，已入账并写入待报突破。`;
        });
        if (receipt) ui.trainReceipt = receipt;
        render();
      });
    });

    const sendTrain = hostDoc.getElementById('djhSendTrain');
    if (sendTrain) {
      sendTrain.addEventListener('click', () => {
        sendToChat(ui.trainReceipt + ' 请于本轮正文中自然演出此次破招或创招顿悟并输出 <proficiency_panel> 破招笺。', false);
        hostDoc.getElementById('djhBackdrop').classList.remove('open');
      });
    }

    // 自创武学交互
    const tgCr = hostDoc.getElementById('djhToggleCreate');
    if (tgCr) tgCr.addEventListener('click', () => { ui.createOpen = !ui.createOpen; render(); });
    const cNameEl = hostDoc.getElementById('djhCreateName');
    if (cNameEl) cNameEl.addEventListener('input', () => {
      ui.cName = cNameEl.value;
      const btn = hostDoc.getElementById('djhDoCreate');
      const tier = CREATE_TIERS[ui.cLineage] || CREATE_TIERS['脉传'];
      const wuji = Number((ui.stat && ui.stat.主角 && ui.stat.主角.悟机 && ui.stat.主角.悟机.当前) || 0);
      if (btn) {
        const ok = wuji >= tier.cost && ui.cName.trim().length >= 2;
        btn.disabled = !ok;
        btn.classList.toggle('red', ok);
      }
    });
    const cLinEl = hostDoc.getElementById('djhCreateLineage');
    if (cLinEl) cLinEl.addEventListener('change', () => { ui.cLineage = cLinEl.value; render(); });
    const cCatEl = hostDoc.getElementById('djhCreateCat');
    if (cCatEl) cCatEl.addEventListener('change', () => { ui.cCat = cCatEl.value; ui.cStyle = ui.cCat === '身法' ? '脱身' : (ui.cCat === '秘艺' ? '暗器' : '剑'); render(); });
    const cStyEl = hostDoc.getElementById('djhCreateStyle');
    if (cStyEl) cStyEl.addEventListener('change', () => { ui.cStyle = cStyEl.value; });
    const cEssEl = hostDoc.getElementById('djhCreateEssence');
    if (cEssEl) cEssEl.addEventListener('input', () => { ui.cEssence = cEssEl.value; });
    const doCreate = hostDoc.getElementById('djhDoCreate');
    if (doCreate) {
      doCreate.addEventListener('click', async () => {
        let res = null;
        const cult = hostWin.DJQLN_CULTIVATION || window.DJQLN_CULTIVATION;
        await mutateStat(sd => {
          if (cult && typeof cult.createCustomArt === 'function') {
            res = cult.createCustomArt(sd, { name: ui.cName, cat: ui.cCat, style: ui.cStyle, lineage: ui.cLineage, essence: ui.cEssence });
          } else {
            const tier = CREATE_TIERS[ui.cLineage] || CREATE_TIERS['脉传'];
            const clean = ui.cName.trim();
            if (!clean || clean.length < 2) { res = { ok: false, reason: '招式名须至少 2 字' }; return; }
            sd.主角.悟机 = sd.主角.悟机 || { 当前: 0, 保底计数: 0 };
            if ((Number(sd.主角.悟机.当前) || 0) < tier.cost) { res = { ok: false, reason: '悟机不足' }; return; }
            sd.主角.悟机.当前 -= tier.cost;
            sd.主角.武学 = sd.主角.武学 || { 心法: {}, 招式: {}, 身法: {}, 秘艺: {} };
            sd.主角.武学[ui.cCat] = sd.主角.武学[ui.cCat] || {};
            sd.主角.武学[ui.cCat][clean] = { 流派: ui.cStyle, 传承: ui.cLineage, 熟练度: tier.initProf };
            res = { ok: true, record: `【自创武学】〈${clean}〉（${ui.cLineage}｜初成即入「${tier.initProf}」｜耗 ${tier.cost} 悟机）` };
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
      hostDoc.getElementById('djhBackdrop').classList.remove('open');
    }));
    root.querySelectorAll('[data-buy-name]').forEach(b => b.addEventListener('click', async () => {
      const econ = getEconEngine();
      if (!econ) return;
      let res = null;
      await mutateStat(sd => { res = econ.buyMarketItem(sd, b.dataset.buyName, Number(b.dataset.buyWen), 1, b.dataset.buyDesc); });
      ui.marketMsg = res && res.ok ? `已购入「${res.itemName}」×1，实扣 ${formatSilver(res.costWen)}，余银 ${formatSilver(res.remainWen)}。` : `【交易未成】${(res && res.reason) || ''}`;
      render();
    }));
    root.querySelectorAll('[data-sell-name]').forEach(b => b.addEventListener('click', async () => {
      const econ = getEconEngine();
      if (!econ) return;
      let res = null;
      await mutateStat(sd => { res = econ.sellMarketItem(sd, b.dataset.sellName, Number(b.dataset.sellWen), 1); });
      ui.marketMsg = res && res.ok ? `已售出「${res.itemName}」×1，实收 ${formatSilver(res.incomeWen)}，余银 ${formatSilver(res.remainWen)}。` : `【交易未成】${(res && res.reason) || ''}`;
      render();
    }));

    root.querySelectorAll('[data-sfs]').forEach(b => b.addEventListener('click', () => { ui.storyFs = b.dataset.sfs; applyStoryPrefs(); render(); }));
    root.querySelectorAll('[data-slh]').forEach(b => b.addEventListener('click', () => { ui.storyLh = b.dataset.slh; applyStoryPrefs(); render(); }));
    root.querySelectorAll('[data-stone]').forEach(b => b.addEventListener('click', () => { ui.storyTone = b.dataset.stone; applyStoryPrefs(); render(); }));
    root.querySelectorAll('[data-cf]').forEach(b => b.addEventListener('click', () => { ui.calFilter = b.dataset.cf; render(); }));
    const ns = hostDoc.getElementById('djhNpcSearch');
    if (ns) ns.addEventListener('input', () => { ui.npcQuery = ns.value; render(); });
    root.querySelectorAll('[data-nf]').forEach(b => b.addEventListener('click', () => { ui.npcFilter = b.dataset.nf; render(); }));
    root.querySelectorAll('[data-prov]').forEach(b => b.addEventListener('click', () => { ui.selProv = b.dataset.prov; render(); }));
    const trBtn = hostDoc.getElementById('djhTravelBtn');
    if (trBtn) trBtn.addEventListener('click', () => {
      sendToChat(`【启程远行】我收拾行囊盘缠，准备动身前往${ui.selProv}，请依《十二州路网》结算沿途天数与路费并展开行程。`, false);
      hostDoc.getElementById('djhBackdrop').classList.remove('open');
    });

    root.querySelectorAll('[data-betw]').forEach(b => b.addEventListener('click', () => { ui.betWen = Number(b.dataset.betw); render(); }));
    root.querySelectorAll('[data-betk]').forEach(b => b.addEventListener('click', () => { ui.betKind = b.dataset.betk; render(); }));
    const rollBtn = hostDoc.getElementById('djhRollBtn');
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
        render();
      });
    }
    const sendRec = hostDoc.getElementById('djhSendReceipt');
    if (sendRec) sendRec.addEventListener('click', () => {
      sendToChat(ui.lastReceipt + ' 请依此实算结果续写赌坊众人反应（账面银两已由前端实扣，勿重复扣减）。', false);
      hostDoc.getElementById('djhBackdrop').classList.remove('open');
    });
    const sa = hostDoc.getElementById('djhSparA'), sb = hostDoc.getElementById('djhSparB');
    if (sa) sa.addEventListener('change', () => { ui.sparA = Number(sa.value); render(); });
    if (sb) sb.addEventListener('change', () => { ui.sparB = Number(sb.value); render(); });
  }

  hostDoc.getElementById('djhOrb').addEventListener('click', () => {
    hostDoc.getElementById('djhBackdrop').classList.add('open');
    render();
  });
  hostDoc.getElementById('djhClose').addEventListener('click', () => hostDoc.getElementById('djhBackdrop').classList.remove('open'));
  hostDoc.getElementById('djhBackdrop').addEventListener('click', e => {
    if (e.target.id === 'djhBackdrop') hostDoc.getElementById('djhBackdrop').classList.remove('open');
  });
  hostDoc.getElementById('djhRefresh').addEventListener('click', render);
  hostDoc.getElementById('djhTheme').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    hostDoc.getElementById('djhTheme').textContent = next === 'dark' ? '日宣' : '夜墨';
    try { localStorage.setItem('djqln_theme', next); } catch (e) {}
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
    const te = (typeof tavern_events !== 'undefined' && tavern_events) || window.tavern_events || hostWin.tavern_events || {};
    if (typeof on === 'function') {
      on(te.MESSAGE_RECEIVED || 'message_received', render);
      on(te.CHAT_CHANGED || 'chat_changed', render);
      on(te.MESSAGE_SWIPED || 'message_swiped', render);
      on(te.MESSAGE_DELETED || 'message_deleted', render);
      on('mag_variable_updated', render);
      let mvuBound = false;
      const bindMvu = () => {
        const mvu = (typeof Mvu !== 'undefined' && Mvu) || window.Mvu || hostWin.Mvu;
        if (!mvuBound && mvu && mvu.events) {
          mvuBound = true;
          if (mvu.events.VARIABLE_UPDATE_ENDED) on(mvu.events.VARIABLE_UPDATE_ENDED, render);
          if (mvu.events.VARIABLE_INITIALIZED) on(mvu.events.VARIABLE_INITIALIZED, render);
        }
      };
      bindMvu();
      const waitInit = typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized : hostWin.waitGlobalInitialized;
      if (!mvuBound && typeof waitInit === 'function') {
        Promise.resolve(waitInit('Mvu')).then(bindMvu).catch(() => {});
      }
    }
  } catch (e) {}

  render();
})();
