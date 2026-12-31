/**
 * 《刀剑遣流年》Engine 03 · 大景静态真理库（Public Static Truth Library）
 * 零 Prompt Token 消耗，作为全部后台引擎与流年匣前端的唯一只读数据真理源。
 * 编译时由 scripts/build_card_v3.py 自动注入最新 __DATA_TRUTH_JSON__，同时支持 Node.js 直接加载 data/*.json。
 */
(function (rootScope) {
  'use strict';

  const SHICHEN = Object.freeze(['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']);

  // 二十四节气（大景 360 日农历近似：每月两节气，初五与二十切换）
  const SOLAR_TERMS = Object.freeze([
    null,
    ['立春', '雨水'], ['惊蛰', '春分'], ['清明', '谷雨'],
    ['立夏', '小满'], ['芒种', '夏至'], ['小暑', '大暑'],
    ['立秋', '处暑'], ['白露', '秋分'], ['寒露', '霜降'],
    ['立冬', '小雪'], ['大雪', '冬至'], ['小寒', '大寒'],
  ]);

  const ALMANAC = Object.freeze([
    { id: 'sched_jinque_q1', m: 1, d: 1, dur: 2, span: '正月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（春）' },
    { id: 'fest_shangyuan', m: 1, d: 12, dur: 6, span: '正月十二至十七', kind: '节庆', prov: '十二州', name: '上元灯会' },
    { id: 'sched_shuyuan_spring', m: 2, d: 1, dur: 5, span: '二月初', kind: '日程', prov: '杭州·江南', name: '衍圣与四照书院春季入院考' },
    { id: 'fest_huazhao', m: 2, d: 12, dur: 4, span: '二月中旬', kind: '节庆', prov: '十二州', name: '花朝赏红' },
    { id: 'sched_yihua', m: 2, d: 12, dur: 2, span: '二月十二花朝', kind: '日程', prov: '东越', name: '移花仙宫花朝选徒' },
    { id: 'sched_wenke', m: 2, d: 15, dur: 5, everyYears: 3, baseYear: 2, span: '二月中旬（三年一届）', kind: '日程', prov: '汴京', name: '大景文科春闱会试' },
    { id: 'fest_jihai', m: 2, d: 17, dur: 5, span: '二月十七至廿一', kind: '节庆', prov: '东越·杭州', name: '东海祭海神节' },
    { id: 'sched_jihai', m: 2, d: 19, dur: 2, span: '二月十九', kind: '日程', prov: '东越', name: '东越宁海祭海大典' },
    { id: 'sched_fengyun_spring', m: 3, d: 1, dur: 2, span: '三月初一', kind: '日程', prov: '十二州', name: '《流年鉴》春季放榜' },
    { id: 'sched_zhenwu', m: 3, d: 3, dur: 3, span: '三月初三上巳', kind: '日程', prov: '襄州', name: '真武与玉真观开山招生' },
    { id: 'fest_qingming', m: 3, d: 1, dur: 8, span: '三月初一至初八', kind: '节庆', prov: '十二州', name: '清明踏青' },
    { id: 'sched_shijianhui', m: 3, d: 18, dur: 5, span: '三月十八至廿二', kind: '日程', prov: '江南·杭州', name: '江南春水诗剑会' },
    { id: 'sched_jinque_q2', m: 4, d: 1, dur: 2, span: '四月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（夏）' },
    { id: 'fest_yufo', m: 4, d: 6, dur: 5, span: '四月初六至初十', kind: '节庆', prov: '十二州', name: '浴佛法会' },
    { id: 'fest_wanshou', m: 4, d: 16, dur: 5, span: '四月十六至二十', kind: '节庆', prov: '十二州', name: '万寿节' },
    { id: 'sched_wanshou', m: 4, d: 18, dur: 3, span: '四月十八', kind: '日程', prov: '汴京', name: '汴京元狩万寿大典' },
    { id: 'sched_yundian_yaoshi', m: 5, d: 1, dur: 10, span: '五月初一至初十', kind: '日程', prov: '云滇', name: '云滇端午百毒药市' },
    { id: 'fest_duanwu', m: 5, d: 2, dur: 7, span: '五月初二至初八', kind: '节庆', prov: '十二州', name: '端午竞渡' },
    { id: 'sched_gaibang', m: 5, d: 5, dur: 2, span: '五月初五端午', kind: '日程', prov: '荆州', name: '丐帮端午聚贤收徒' },
    { id: 'sched_jiqiaohui', m: 6, d: 6, dur: 4, span: '六月初六至初九', kind: '日程', prov: '巴蜀·江南', name: '巴蜀江南百工机巧会' },
    { id: 'sched_jinque_q3', m: 7, d: 1, dur: 2, span: '七月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（秋）' },
    { id: 'fest_qixi', m: 7, d: 5, dur: 5, span: '七月初五至初九', kind: '节庆', prov: '十二州', name: '七夕乞巧' },
    { id: 'sched_qianlonghui', m: 7, d: 7, dur: 6, span: '七月初七至十二', kind: '日程', prov: '荆州', name: '荆州聚贤围少年潜龙会' },
    { id: 'fest_zhongyuan', m: 7, d: 13, dur: 5, span: '七月十三至十七', kind: '节庆', prov: '十二州', name: '中元盂兰鬼节' },
    { id: 'sched_wuju_xiangshi', m: 7, d: 25, dur: 15, span: '七月下旬投帖·八月开考', kind: '日程', prov: '十二州', name: '大景州武举乡试' },
    { id: 'sched_shuyuan_autumn', m: 8, d: 1, dur: 5, span: '八月初', kind: '日程', prov: '杭州·江南', name: '衍圣与四照书院秋季入院考' },
    { id: 'fest_zhongqiu', m: 8, d: 12, dur: 7, span: '八月十二至十八', kind: '节庆', prov: '十二州', name: '中秋佳节' },
    { id: 'sched_wuju_huishi', m: 8, d: 28, dur: 18, everyYears: 3, baseYear: 2, span: '八月底至九月中旬（三年一届）', kind: '日程', prov: '汴京', name: '汴京武成监秋闱会试' },
    { id: 'sched_fengyun_autumn', m: 9, d: 1, dur: 2, span: '九月初一', kind: '日程', prov: '十二州', name: '《流年鉴》秋季放榜' },
    { id: 'fest_chongyang', m: 9, d: 7, dur: 5, span: '九月初七至十一', kind: '节庆', prov: '十二州', name: '重阳登高' },
    { id: 'sched_baidi', m: 9, d: 9, dur: 2, span: '九月初九重阳', kind: '日程', prov: '秦川', name: '白帝阁重阳试剑招生' },
    { id: 'sched_qiulie', m: 9, d: 15, dur: 5, span: '九月十五至十九', kind: '日程', prov: '燕云·徐海', name: '北境边军秋猎大阅' },
    { id: 'sched_jinque_q4', m: 10, d: 1, dur: 2, span: '十月初一子夜', kind: '日程', prov: '杭州', name: '金雀画舫孤坞大拍（冬）' },
    { id: 'fest_hanyi', m: 10, d: 1, dur: 4, span: '十月初一至初四', kind: '节庆', prov: '十二州', name: '寒衣节' },
    { id: 'sched_tangmen', m: 10, d: 20, dur: 8, span: '十月霜降前后', kind: '日程', prov: '巴蜀', name: '蜀中唐门霜降外堂招匠' },
    { id: 'sched_qinchuan_xueshi', m: 11, d: 10, dur: 35, span: '冬月至腊月中旬', kind: '日程', prov: '秦川', name: '秦川暮霜雪市' },
    { id: 'fest_dongzhi', m: 11, d: 18, dur: 8, span: '冬月十八至廿五', kind: '节庆', prov: '十二州', name: '冬至祭典' },
    { id: 'sched_sect_dabi', m: 11, d: 20, dur: 16, span: '冬月至腊月初', kind: '日程', prov: '所入宗门', name: '宗门年终排位大比' },
    { id: 'fest_laba', m: 12, d: 6, dur: 19, span: '腊月初六至廿四', kind: '节庆', prov: '十二州', name: '腊八封剑' },
    { id: 'sched_lunjianhui', m: 12, d: 26, dur: 3, span: '腊月廿六至廿八', kind: '日程', prov: '襄州·秦川', name: '岁末群侠论剑会' },
    { id: 'fest_chuxi', m: 12, d: 26, dur: 12, span: '腊月廿六至正月初七', kind: '节庆', prov: '十二州', name: '除夕与春节' },
  ]);

  // 十二州核心特产基准行情（单位：文/担或份，供 v0.5.0 营生与行商引擎实算）
  const PROVINCE_GOODS = Object.freeze({
    '襄州': [{ name: '均州白药材', baseWen: 1200 }, { name: '汉水干鱼脯', baseWen: 600 }],
    '汴京': [{ name: '官窑青瓷器', baseWen: 3200 }, { name: '汴绣锦缎', baseWen: 2600 }],
    '江南': [{ name: '太湖明前春茶', baseWen: 1800 }, { name: '姑苏湖丝', baseWen: 2400 }],
    '杭州': [{ name: '钱塘龙井芽', baseWen: 2000 }, { name: '西湖丝绸伞', baseWen: 900 }],
    '东越': [{ name: '闽海珍珠干贝', baseWen: 3400 }, { name: '南洋沉香料', baseWen: 4200 }],
    '九华': [{ name: '池州徽墨宣纸', baseWen: 1500 }, { name: '九华石耳干菌', baseWen: 1100 }],
    '荆州': [{ name: '洞庭湘莲藕粉', baseWen: 950 }, { name: '江陵桐油漆', baseWen: 1400 }],
    '巴蜀': [{ name: '蜀锦绫罗', baseWen: 2900 }, { name: '自贡雪花井盐', baseWen: 1300 }],
    '云滇': [{ name: '陈年普洱茶饼', baseWen: 2100 }, { name: '南疆解瘴灵草', baseWen: 2800 }],
    '秦川': [{ name: '关陇寒铁坯材', baseWen: 2500 }, { name: '西域胡桃干果', baseWen: 1100 }],
    '燕云': [{ name: '塞北雪狼厚裘', baseWen: 3600 }, { name: '边塞烈酒烧刀', baseWen: 800 }],
    '徐海': [{ name: '关东老山参须', baseWen: 3800 }, { name: '辽阳粗盐皮货', baseWen: 1600 }],
  });

  // Injected at build time by scripts/build_card_v3.py; fallback loads directly from data/ in Node.js
  let BUNDLED = null;
  try {
    BUNDLED = __DATA_TRUTH_JSON__;
  } catch (e) {
    BUNDLED = null;
  }

  function loadTruthData() {
    if (BUNDLED && typeof BUNDLED === 'object') return BUNDLED;
    if (typeof require === 'function' && typeof __dirname === 'string') {
      const path = require('path');
      const fs = require('fs');
      const root = path.resolve(__dirname, '..', '..');
      const realmsRaw = JSON.parse(fs.readFileSync(path.join(root, 'data', '境界.json'), 'utf8'));
      const roadRaw = JSON.parse(fs.readFileSync(path.join(root, 'data', '十二州路网.json'), 'utf8'));
      let traitsRaw = { rules: {}, tiers: {}, traits: [] };
      try {
        traitsRaw = JSON.parse(fs.readFileSync(path.join(root, 'data', '先天特质.json'), 'utf8'));
      } catch (_) {}
      return {
        realms: realmsRaw.realms || [],
        provinces: roadRaw.provinces || {},
        traits: traitsRaw.traits || [],
        traitRules: traitsRaw.rules || { basePoints: 7, maxTotal: 4, maxFlaws: 1, drawCount: 6, pityRedEvery: 5 },
        traitTiers: traitsRaw.tiers || {},
        factions: {},
        publicChars: {},
      };
    }
    return { realms: [], provinces: {}, traits: [], traitRules: { basePoints: 7, maxTotal: 4, maxFlaws: 1, drawCount: 6, pityRedEvery: 5 }, traitTiers: {}, factions: {}, publicChars: {} };
  }

  const DATA = loadTruthData();

  /**
   * Dijkstra 最短路求解：返回两州间步行/骑马最短天数、经由州序列、逐段路线与估算路费（文）。
   * 步行日均食宿杂费约 120 文，骑马含草料驿费约 260 文。
   */
  function findShortestRoute(fromProv, toProv, mode) {
    const provs = DATA.provinces || {};
    const useHorse = mode === 'horse' || mode === '骑马';
    if (!provs[fromProv] || !provs[toProv]) {
      return { reachable: false, path: [], daysFoot: 0, daysHorse: 0, segments: [], estCostWen: 0 };
    }
    if (fromProv === toProv) {
      return { reachable: true, path: [fromProv], daysFoot: 0, daysHorse: 0, segments: [], estCostWen: 0 };
    }

    const weightKey = useHorse ? 'days_horse' : 'days_foot';
    const dist = {};
    const prev = {};
    const visited = new Set();
    Object.keys(provs).forEach(k => { dist[k] = Infinity; });
    dist[fromProv] = 0;

    while (true) {
      let cur = null;
      let best = Infinity;
      for (const k of Object.keys(dist)) {
        if (!visited.has(k) && dist[k] < best) {
          best = dist[k];
          cur = k;
        }
      }
      if (cur === null || cur === toProv) break;
      visited.add(cur);
      const nbs = (provs[cur] && provs[cur].neighbors) || {};
      for (const [nb, edge] of Object.entries(nbs)) {
        const w = Number(edge[weightKey]) || 999;
        if (dist[cur] + w < dist[nb]) {
          dist[nb] = dist[cur] + w;
          prev[nb] = cur;
        }
      }
    }

    if (!Number.isFinite(dist[toProv])) {
      return { reachable: false, path: [], daysFoot: 0, daysHorse: 0, segments: [], estCostWen: 0 };
    }

    const path = [];
    let p = toProv;
    while (p) {
      path.unshift(p);
      p = prev[p];
    }

    let daysFoot = 0;
    let daysHorse = 0;
    const segments = [];
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i];
      const b = path[i + 1];
      const e = provs[a].neighbors[b];
      daysFoot += Number(e.days_foot) || 0;
      daysHorse += Number(e.days_horse) || 0;
      segments.push({ from: a, to: b, daysFoot: e.days_foot, daysHorse: e.days_horse, route: e.route || '' });
    }
    const estCostWen = useHorse ? daysHorse * 260 : daysFoot * 120;
    return { reachable: true, path, daysFoot, daysHorse, segments, estCostWen };
  }

  const FALLBACK_REALM_BASES = [100, 180, 240, 310, 410, 530, 680, 960, 1240, 1920, 2750, 3950, 6800];
  function getRealmInfo(realmNum) {
    const n = Math.max(0, Math.min(12, Math.round(Number(realmNum) || 0)));
    const found = (DATA.realms || []).find(r => Number(r.realm) === n);
    return found || { realm: n, name: n === 0 ? '未开脉' : `${n}境`, combat_base: FALLBACK_REALM_BASES[n] || 100, has_barrier_qi: n >= 7 };
  }

  function getSolarTerm(month, day) {
    const m = Math.max(1, Math.min(12, Number(month) || 1));
    const d = Math.max(1, Math.min(30, Number(day) || 1));
    const pair = SOLAR_TERMS[m] || ['立春', '雨水'];
    return d < 16 ? pair[0] : pair[1];
  }

  const TRAITS = Array.isArray(DATA.traits) ? DATA.traits : [];
  const TRAIT_RULES = DATA.traitRules || { basePoints: 7, maxTotal: 4, maxFlaws: 1, drawCount: 6, pityRedEvery: 5 };
  const TRAIT_TIERS = DATA.traitTiers || {};
  const TRAIT_BY_NAME = {};
  TRAITS.forEach(t => {
    if (!t || !t.name) return;
    TRAIT_BY_NAME[t.name] = t;
    if (t.altName) TRAIT_BY_NAME[t.altName] = t;
    if (t.id) TRAIT_BY_NAME[t.id] = t;
  });

  function getTraitByName(name) {
    const k = String(name || '').trim();
    return (k && TRAIT_BY_NAME[k]) || null;
  }

  function resolveHeroTraits(hero) {
    const raw = hero && Array.isArray(hero.先天特质) ? hero.先天特质 : [];
    const out = [];
    const seen = new Set();
    for (const item of raw) {
      if (!item || item === '$__META_EXTENSIBLE__$') continue;
      const t = getTraitByName(item);
      if (t && !seen.has(t.id)) {
        seen.add(t.id);
        out.push({ ...t, displayName: String(item).trim() });
      }
    }
    return out;
  }

  const API = Object.freeze({
    VERSION: '1.0.0',
    SHICHEN,
    SOLAR_TERMS,
    ALMANAC,
    PROVINCE_GOODS,
    REALMS: DATA.realms || [],
    PROVINCES: DATA.provinces || {},
    FACTIONS: DATA.factions || {},
    PUBLIC_CHARS: DATA.publicChars || {},
    TRAITS,
    TRAIT_RULES,
    TRAIT_TIERS,
    findShortestRoute,
    getRealmInfo,
    getSolarTerm,
    getTraitByName,
    resolveHeroTraits,
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  try {
    rootScope.DJQLN_TRUTH = API;
    if (rootScope.parent && rootScope.parent !== rootScope) {
      rootScope.parent.DJQLN_TRUTH = API;
    }
  } catch (e) {}
})(typeof globalThis !== 'undefined' ? globalThis : window);
