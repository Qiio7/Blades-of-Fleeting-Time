/**
 * 《刀剑遣流年》stat_data ZOD Schema（十三境经脉树·玄门终版 + 全量防炸档智能容错）
 * 严格对应 docs/specs/变量系统.md（全员统一 100/100 气血真气标尺，无 RPG 四维数字）。
 * 内置 preprocess 容错层：全面兼容模型可能输出的自然简写（如 人物.境界="六生"、
 * 手持兵刃="青钢剑"、护具衣物="青布道袍"、已完成里程碑=["一生","二生"]、
 * 行囊用 描述 替代 效用、伤势写字符串、运劲与玄经或随身物写自然简写等），
 * 自动归一化为标准结构，彻底杜绝 MVU ZOD 红色报错逼重 Roll。
 */

const getZod = () => {
  if (typeof globalThis !== 'undefined' && globalThis.z) return globalThis.z;
  // eslint-disable-next-line global-require
  return require('zod').z;
};

const REALM_STR_PAIRS = [
  ['天楼', 12], ['玄三', 11], ['谒阙', 11], ['玄二', 10], ['抟身', 10], ['玄一', 9], ['缁衣', 9],
  ['八生', 8], ['七生', 7], ['六生', 6], ['五生', 5], ['四生', 4],
  ['三生', 3], ['二生', 2], ['一生', 1], ['未开脉', 0], ['凡俗', 0],
];

function stripMetaArr(arr) {
  if (arr == null || arr === '' || arr === '无') return [];
  if (!Array.isArray(arr)) return [arr];
  return arr.filter((x) => x !== '$__META_EXTENSIBLE__$' && x != null && x !== '');
}

const VALID_PROVINCES = ['汴京', '杭州', '江南', '东越', '九华', '襄州', '荆州', '巴蜀', '云滇', '秦川', '徐海', '燕云'];

function coerceProvince(val) {
  const s = String(val || '').trim();
  const hit = VALID_PROVINCES.find((p) => s.includes(p));
  if (hit) return hit;
  if (/开封|京师|皇城/.test(s)) return '汴京';
  if (/姑苏|苏州|太湖/.test(s)) return '江南';
  if (/钱塘|西湖/.test(s)) return '杭州';
  if (/襄阳|均州|真武/.test(s)) return '襄州';
  if (/江陵|洞庭/.test(s)) return '荆州';
  if (/成都|锦官|蜀/.test(s)) return '巴蜀';
  if (/大理|滇|苗/.test(s)) return '云滇';
  if (/雍州|关中|长安/.test(s)) return '秦川';
  if (/福州|闽/.test(s)) return '东越';
  if (/池州|齐鲁/.test(s)) return '九华';
  if (/辽阳|西域/.test(s)) return '徐海';
  if (/苍梧|北疆|大漠/.test(s)) return '燕云';
  return '襄州';
}

function coerceInt(val, defVal, minVal, maxVal) {
  const n = Number(val);
  if (!Number.isFinite(n)) return defVal;
  let r = Math.round(n);
  if (minVal != null && r < minVal) r = minVal;
  if (maxVal != null && r > maxVal) r = maxVal;
  return r;
}

function coerceKe(val) {
  if (val == null || val === '') return 1;
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Math.max(1, Math.min(8, Math.round(val)));
  }
  const s = String(val).trim();
  const numM = s.match(/(\d+)/);
  if (numM) return Math.max(1, Math.min(8, Number(numM[1])));
  const cnMap = { '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '初': 1, '正': 4, '末': 8 };
  for (const [k, v] of Object.entries(cnMap)) {
    if (s.includes(k)) return v;
  }
  return 1;
}

function coerceBool(val, defVal = false) {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val !== 0 && !Number.isNaN(val);
  if (typeof val === 'string') {
    const s = val.trim().toLowerCase();
    if (!s || s === 'false' || s === '0' || s === '否' || s === '无' || s === 'null' || s === 'undefined' || s === 'no') return false;
    if (s === 'true' || s === '1' || s === '是' || s === 'yes') return true;
    return defVal;
  }
  return val == null ? defVal : Boolean(val);
}

function stripMetaRecord(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return {};
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    if (k === '$meta' || k === '$__META_EXTENSIBLE__$') continue;
    out[k] = v;
  }
  return out;
}

function coerceLifeStatus(val) {
  const s = String(val ?? '').trim();
  if (['存活', '重伤垂危', '已死'].includes(s)) return s;
  if (!s) return '存活';
  if (/^(?:未死|没死|未死亡|未身亡|没有身亡|尚存活|活着)$/.test(s)) return '存活';
  if (/^(?:垂危|濒死|将死|未断气|性命垂危|生命垂危|重伤濒死|昏迷|重伤)$/.test(s)) return '重伤垂危';
  if (/^(?:死|身亡|阵亡|毙命|死亡|已身亡|已阵亡|已死亡|当场毙命)$/.test(s)) return '已死';
  return val;
}

function coerceBond(val) {
  const s = String(val || '').trim();
  if (['无', '萌芽', '倾心', '定情', '结发', '裂'].includes(s)) return s;
  if (/结发|成婚|夫妻/.test(s)) return '结发';
  if (/定情|私定/.test(s)) return '定情';
  if (/倾心|爱慕/.test(s)) return '倾心';
  if (/萌芽|好感|心动/.test(s)) return '萌芽';
  if (/裂|决裂|反目/.test(s)) return '裂';
  return '无';
}

function splitMultiNames(text) {
  return String(text || '')
    .split(/[、，,;；\n]+/)
    .map((s) => s.trim().replace(/^《|》$/g, '').trim())
    .filter((s) => s && s !== '无' && s !== '$__META_EXTENSIBLE__$');
}

function coerceNpcYunjinEntry(name, val) {
  const nm = String(name || '').trim();
  if (typeof val === 'string') {
    const s = val.trim();
    return {
      类别: (nm.includes('玄经') || s.includes('玄经')) ? '玄经' : '运劲',
      领悟度: coerceProf(s),
    };
  }
  const obj = (val && typeof val === 'object') ? val : {};
  const rawCat = String(obj.类别 || '');
  return {
    类别: (rawCat === '玄经' || nm.includes('玄经')) ? '玄经' : '运劲',
    领悟度: coerceProf(obj.领悟度),
  };
}

function coerceNpcYunjinMap(val) {
  const out = {};
  if (val == null || val === '' || val === '无') return out;
  if (typeof val === 'string') {
    for (const nm of splitMultiNames(val)) {
      out[nm] = { 类别: nm.includes('玄经') ? '玄经' : '运劲', 领悟度: '拙' };
    }
    return out;
  }
  if (Array.isArray(val)) {
    for (const it of stripMetaArr(val)) {
      if (typeof it === 'string') {
        for (const nm of splitMultiNames(it)) {
          out[nm] = { 类别: nm.includes('玄经') ? '玄经' : '运劲', 领悟度: '拙' };
        }
      } else if (it && typeof it === 'object') {
        for (const nm of splitMultiNames(it.名称)) {
          out[nm] = coerceNpcYunjinEntry(nm, it);
        }
      }
    }
    return out;
  }
  if (typeof val === 'object') {
    // 兼容旧存档/旧补丁的单对象结构：{ 名称, 类别, 领悟度 }
    if (typeof val.名称 === 'string' && !Object.keys(val).some((k) => !['名称', '类别', '领悟度', '特质', '$meta'].includes(k))) {
      for (const nm of splitMultiNames(val.名称)) {
        out[nm] = coerceNpcYunjinEntry(nm, val);
      }
      return out;
    }
    // 新标准多功法字典：{ [功法名]: { 类别, 领悟度 } }
    for (const [k, v] of Object.entries(val)) {
      if (k === '$meta' || k === '$__META_EXTENSIBLE__$') continue;
      const keyName = String(k || '').trim().replace(/^《|》$/g, '').trim();
      if (!keyName || keyName === '无') continue;
      if (v === null || v === false) continue;
      out[keyName] = coerceNpcYunjinEntry(keyName, v);
    }
    return out;
  }
  return out;
}

function coerceNpcSkillEntry(name, val) {
  const nm = String(name || '').trim();
  if (typeof val === 'string') {
    const s = val.trim();
    return {
      流派: inferStyleFromText(nm),
      传承: coerceLineage(s),
      领悟度: coerceProf(s),
      耗气: 0,
    };
  }
  const obj = (val && typeof val === 'object') ? val : {};
  return {
    流派: String(obj.流派 || inferStyleFromText(nm)),
    传承: coerceLineage(obj.传承 || obj.阶位),
    领悟度: coerceProf(obj.领悟度),
    耗气: coerceInt(obj.耗气, 0, 0, 100),
  };
}

function coerceNpcSkillMap(val) {
  const out = {};
  if (val == null || val === '' || val === '无') return out;
  if (typeof val === 'string') {
    for (const nm of splitMultiNames(val)) {
      out[nm] = { 流派: inferStyleFromText(nm), 传承: '馆传', 领悟度: '拙', 耗气: 0 };
    }
    return out;
  }
  if (Array.isArray(val)) {
    for (const it of stripMetaArr(val)) {
      if (typeof it === 'string') {
        for (const nm of splitMultiNames(it)) {
          out[nm] = { 流派: inferStyleFromText(nm), 传承: '馆传', 领悟度: '拙', 耗气: 0 };
        }
      } else if (it && typeof it === 'object') {
        for (const nm of splitMultiNames(it.名称)) {
          out[nm] = coerceNpcSkillEntry(nm, it);
        }
      }
    }
    return out;
  }
  if (typeof val === 'object') {
    // 兼容旧存档/旧补丁的单对象结构：{ 名称, 流派, 传承, 领悟度, 耗气 }
    if (typeof val.名称 === 'string' && !Object.keys(val).some((k) => !['名称', '流派', '传承', '阶位', '领悟度', '耗气', '路数', '类别', '$meta'].includes(k))) {
      for (const nm of splitMultiNames(val.名称)) {
        out[nm] = coerceNpcSkillEntry(nm, val);
      }
      return out;
    }
    // 新标准多招式字典：{ [招式名]: { 流派, 传承, 领悟度, 耗气 } }
    for (const [k, v] of Object.entries(val)) {
      if (k === '$meta' || k === '$__META_EXTENSIBLE__$') continue;
      const keyName = String(k || '').trim().replace(/^《|》$/g, '').trim();
      if (!keyName || keyName === '无') continue;
      if (v === null || v === false) continue;
      out[keyName] = coerceNpcSkillEntry(keyName, v);
    }
    return out;
  }
  return out;
}

function coerceNpcWeapon(val) {
  if (val == null || val === '' || val === '无' || val === '赤手空拳') return null;
  if (Array.isArray(val)) {
    const items = stripMetaArr(val);
    if (!items.length) return null;
    return coerceNpcWeapon(items[0]);
  }
  if (typeof val === 'string') {
    const s = val.trim();
    if (!s || s === '无' || s === '赤手空拳') return null;
    return { 名称: s, 品阶: '寻常' };
  }
  if (typeof val === 'object') {
    const nm = String(val.名称 || '').trim();
    if (!nm || nm === '无' || nm === '赤手空拳') return null;
    return {
      名称: nm,
      品阶: ['寻常', '精良', '名器', '神兵'].includes(val.品阶) ? val.品阶 : '寻常',
    };
  }
  return null;
}

function coerceLivelihoodMap(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return {};
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    if (k === '$meta' || k === '$__META_EXTENSIBLE__$') continue;
    const s = String(v || '').trim();
    if (['初入行', '熟手', '名家'].includes(s)) out[k] = s;
    else if (/名家|大师|宗师/.test(s)) out[k] = '名家';
    else if (/熟手|熟练|老手/.test(s)) out[k] = '熟手';
    else out[k] = '初入行';
  }
  return out;
}

function parseRealmStage(text, realmNum) {
  if (realmNum === 0) return '无';
  const s = String(text || '');
  if (s.includes('圆满') || s.includes('顶峰') || s.includes('巅峰') || s.includes('后期')) return '圆满';
  if (s.includes('稳固') || s.includes('中期')) return '稳固';
  if (s.includes('初入') || s.includes('初期')) return '初入';
  return '初入';
}

function coerceRealmObj(val) {
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const out = { ...val };
    let rawStageHint = out.阶段;
    if (typeof out.境 === 'string') {
      const s = out.境.trim();
      if (!s) {
        out.境 = 1;
      } else {
        const m = REALM_STR_PAIRS.find(([kw]) => s.includes(kw));
        if (m) {
          out.境 = m[1];
          if (!rawStageHint) rawStageHint = s;
        } else if (Number.isFinite(Number(s))) {
          out.境 = Math.max(0, Math.min(12, Math.round(Number(s))));
        } else {
          out.境 = 1;
        }
      }
    } else if (out.境 === null || out.境 === undefined) {
      out.境 = 1;
    }
    const r = (typeof out.境 === 'number' && Number.isFinite(out.境)) ? Math.max(0, Math.min(12, Math.round(out.境))) : 1;
    out.境 = r;
    out.阶段 = parseRealmStage(rawStageHint, r);
    return out;
  }
  if (typeof val === 'number' && Number.isFinite(val)) {
    const r = Math.max(0, Math.min(12, Math.round(val)));
    return { 境: r, 阶段: parseRealmStage('', r) };
  }
  if (typeof val === 'string') {
    const m = REALM_STR_PAIRS.find(([kw]) => val.includes(kw));
    const r = m ? m[1] : 1;
    return { 境: r, 阶段: parseRealmStage(val, r) };
  }
  return { 境: 1, 阶段: '初入' };
}

function coerceVitalObj(val) {
  if (typeof val === 'number' && Number.isFinite(val)) {
    const cur = Math.max(0, Math.min(100, Math.round(val)));
    return { 当前: cur, 上限: 100 };
  }
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const maxV = Number.isFinite(Number(val.上限)) ? Math.max(1, Math.min(100, Math.round(Number(val.上限)))) : 100;
    const curV = Number.isFinite(Number(val.当前)) ? Math.max(0, Math.min(maxV, Math.round(Number(val.当前)))) : maxV;
    return { 当前: curV, 上限: maxV };
  }
  return { 当前: 100, 上限: 100 };
}

function coerceShichen(val) {
  const valid = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  if (typeof val === 'string') {
    const s = val.trim();
    if (/正午|晌午/.test(s)) return '午';
    if (/子夜|半夜|午夜/.test(s)) return '子';
    if (/五更|黎明|破晓/.test(s)) return '寅';
    if (/拂晓|清早|清晨/.test(s)) return '卯';
    if (/黄昏|傍晚|日暮/.test(s)) return '酉';
    const c = s.replace(/[时初正末刻].*$/, '').trim();
    if (valid.includes(c)) return c;
    const hit = valid.find((k) => s.includes(k));
    if (hit) return hit;
  }
  return '辰';
}

function coerceLineage(val) {
  const s = String(val || '');
  for (const k of ['心传', '蕴意', '朝传', '脉传', '山传', '馆传']) {
    if (s.includes(k)) return k;
  }
  return '馆传';
}

function coerceProf(val) {
  const raw = String(val || '').trim();
  if (!raw) return '拙';
  // 优先剥离传承名与常见复合词，防止「心传·灵」「蕴意·拙」「剑道·灵」被误判为「心/意/道」
  const cleaned = raw
    .replace(/心传|蕴意|朝传|脉传|山传|馆传|剑道|刀道|武道|心法|道统|意境/g, ' ')
    .trim();
  const segs = cleaned.split(/[·｜|/:：\s]+/).filter(Boolean);
  for (let i = segs.length - 1; i >= 0; i--) {
    const seg = segs[i];
    if (['道', '心', '意', '灵', '拙'].includes(seg)) return seg;
  }
  for (const k of ['道', '心', '意', '灵', '拙']) {
    if (cleaned.includes(k)) return k;
  }
  return '拙';
}

function coerceItemCategory(val) {
  const s = String(val || '');
  if (['兵器', '护具', '丹药', '秘籍', '信物', '杂物'].includes(s)) return s;
  if (/兵刃|武器|刀|剑|枪|棍|暗器/.test(s)) return '兵器';
  if (/护|甲|衣|袍/.test(s)) return '护具';
  if (/丹|药|毒|散|膏|丸/.test(s)) return '丹药';
  if (/典籍|秘籍|武谱|运劲|玄经|书|册|卷/.test(s)) return '秘籍';
  if (/信物|腰牌|令牌|印|玉|函|契|竹篾/.test(s)) return '信物';
  return '杂物';
}

function inferWeaponCat(name) {
  const s = String(name || '');
  if (/刀|斧/.test(s)) return '刀';
  if (/剑/.test(s)) return '剑';
  if (/枪|棍|棒|戟|杖|叉/.test(s)) return '枪棍';
  if (/匕|短刺|袖刃/.test(s)) return '短刃';
  if (/弓|弩|箭|镖|钉|针|暗器/.test(s)) return '暗器';
  if (/拳|爪|指虎/.test(s)) return '拳套';
  return '奇门';
}

const GEAR_GRADE_RANK = { '寻常': 0, '精良': 1, '名器': 2, '神兵': 3 };

function coerceGearGrade(val, textHint = '') {
  const s = `${String(val || '')} ${String(textHint || '')}`;
  if (/神兵/.test(s)) return '神兵';
  if (/名器|奇珍|珍品/.test(s)) return '名器';
  if (/精良/.test(s)) return '精良';
  return '寻常';
}

function collectCompositeGearEntries(val) {
  if (Array.isArray(val)) return stripMetaArr(val);
  if (val && typeof val === 'object') {
    const out = [];
    for (const [k, v] of Object.entries(val)) {
      if (k === '$meta' || k === '$__META_EXTENSIBLE__$' || v == null || v === '' || v === '无') continue;
      if (typeof v === 'object' && !Array.isArray(v)) out.push({ ...v, 名称: v.名称 || k });
      else if (typeof v === 'string') out.push(v.trim());
    }
    return out;
  }
  return [];
}

function isCompositeGearDict(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const metaKeys = new Set(['ID', '品阶', '类别', '耐久', '特征', '描述', '效用', '数量', '名称', '$meta', '$__META_EXTENSIBLE__$']);
  const keys = Object.keys(obj).filter((k) => k !== '$meta' && k !== '$__META_EXTENSIBLE__$');
  if (!keys.length) return false;
  if (keys.some((k) => obj[k] && typeof obj[k] === 'object' && !Array.isArray(obj[k]))) return true;
  if (keys.some((k) => !metaKeys.has(k))) return true;
  return false;
}

function coerceWeaponObj(val) {
  if (val == null) return null;
  if (typeof val === 'string') {
    const s = val.trim();
    if (!s || s === '无' || s === '赤手空拳') return null;
    return { ID: 'wpn_auto', 名称: s, 品阶: coerceGearGrade('', s), 类别: inferWeaponCat(s), 耐久: 100 };
  }
  const validCats = ['刀', '剑', '枪棍', '短刃', '暗器', '奇门', '拳套'];
  if (Array.isArray(val) || (typeof val === 'object' && !val.名称 && isCompositeGearDict(val))) {
    const parts = collectCompositeGearEntries(val).map(coerceWeaponObj).filter(Boolean);
    if (!parts.length) return null;
    const names = [...new Set(parts.map((x) => x.名称))];
    let best = parts[0];
    for (const p of parts) {
      if ((GEAR_GRADE_RANK[p.品阶] || 0) >= (GEAR_GRADE_RANK[best.品阶] || 0)) best = p;
    }
    return {
      ID: best.ID || 'wpn_auto',
      名称: names.join(' · '),
      品阶: best.品阶,
      类别: validCats.includes(best.类别) ? best.类别 : inferWeaponCat(best.名称),
      耐久: Math.min(...parts.map((x) => x.耐久 ?? 100)),
    };
  }
  if (typeof val === 'object') {
    const name = String(val.名称 || '').trim();
    if (!name || name === '无' || name === '赤手空拳') return null;
    const rawCat = String(val.类别 || '');
    return {
      ID: String(val.ID || 'wpn_auto'),
      名称: name,
      品阶: coerceGearGrade(val.品阶, `${name} ${val.描述 || ''}`),
      类别: validCats.includes(rawCat) ? rawCat : inferWeaponCat(rawCat || name),
      耐久: Number.isFinite(Number(val.耐久)) ? Math.max(0, Math.min(100, Math.round(Number(val.耐久)))) : 100,
    };
  }
  return null;
}

function coerceArmorObj(val) {
  if (val == null) return null;
  if (typeof val === 'string') {
    const s = val.trim();
    if (!s || s === '无') return null;
    return { ID: 'arm_auto', 名称: s, 品阶: coerceGearGrade('', s), 特征: '' };
  }
  if (Array.isArray(val) || (typeof val === 'object' && !val.名称 && isCompositeGearDict(val))) {
    const parts = collectCompositeGearEntries(val).map(coerceArmorObj).filter(Boolean);
    if (!parts.length) return null;
    const names = [...new Set(parts.map((x) => x.名称))];
    let best = parts[0];
    for (const p of parts) {
      if ((GEAR_GRADE_RANK[p.品阶] || 0) >= (GEAR_GRADE_RANK[best.品阶] || 0)) best = p;
    }
    const feats = [...new Set(parts.map((x) => String(x.特征 || '').trim()).filter(Boolean))];
    return {
      ID: best.ID || 'arm_auto',
      名称: names.join(' · '),
      品阶: best.品阶,
      特征: feats.join('；'),
    };
  }
  if (typeof val === 'object') {
    const name = String(val.名称 || '').trim();
    if (!name || name === '无') return null;
    const feat = String(val.特征 || val.描述 || '');
    return {
      ID: String(val.ID || 'arm_auto'),
      名称: name,
      品阶: coerceGearGrade(val.品阶, `${name} ${feat}`),
      特征: feat,
    };
  }
  return null;
}

function coerceBagItem(val) {
  if (typeof val === 'string') {
    return { 名称: val.trim() || '物件', 类别: '杂物', 品阶: '寻常', 数量: 1, 效用: '' };
  }
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const rawGrade = String(val.品阶 || '').trim();
    const mappedGrade = rawGrade === '名器' ? '珍品' : rawGrade;
    return {
      名称: String(val.名称 || '物件').trim() || '物件',
      类别: coerceItemCategory(val.类别),
      品阶: ['寻常', '精良', '珍品', '奇珍', '神兵'].includes(mappedGrade) ? mappedGrade : '寻常',
      数量: Number.isFinite(Number(val.数量)) ? Math.max(1, Math.round(Number(val.数量))) : 1,
      效用: String(val.效用 ?? val.描述 ?? ''),
    };
  }
  return { 名称: '物件', 类别: '杂物', 品阶: '寻常', 数量: 1, 效用: '' };
}

function coercePossessionsMap(val) {
  if (val == null) return {};
  if (typeof val === 'string') {
    const raw = val.trim();
    if (!raw || raw === '无' || raw === '暂无' || raw === '空') return {};
    const out = {};
    raw.split(/[、，,;；\n]+/).map((s) => s.trim()).filter(Boolean).forEach((name) => {
      out[name] = coerceBagItem(name);
    });
    return out;
  }
  if (Array.isArray(val)) {
    const out = {};
    stripMetaArr(val).forEach((item, idx) => {
      const coerced = coerceBagItem(item);
      const key = coerced.名称 || `物件${idx + 1}`;
      out[key] = coerced;
    });
    return out;
  }
  if (typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      if (k === '$meta' || k === '$__META_EXTENSIBLE__$') continue;
      if (v === null || v === false || v === '') continue;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        if (v.数量 != null && Number.isFinite(Number(v.数量)) && Number(v.数量) <= 0) continue;
        out[k] = coerceBagItem({ 名称: v.名称 || k, ...v });
      } else {
        out[k] = coerceBagItem(typeof v === 'string' && v.trim() ? { 名称: k, 效用: v.trim() } : k);
      }
    }
    return out;
  }
  return {};
}

function inferStyleFromText(text) {
  const s = String(text || '');
  if (/刀|斧/.test(s)) return '刀';
  if (/剑/.test(s)) return '剑';
  if (/枪|棍|棒|戟|长兵|阵/.test(s)) return '枪棍';
  if (/拳|掌|指|腿|爪|擒拿|桩/.test(s)) return '拳脚';
  return '奇门';
}

function coerceZhaoshi(val) {
  if (typeof val === 'string') {
    return { 流派: inferStyleFromText(val), 传承: coerceLineage(val), 领悟度: coerceProf(val), 耗气: 0, 路数: '稳健', 配套同源: false };
  }
  if (!val || typeof val !== 'object' || Array.isArray(val)) {
    return { 流派: '拳脚', 传承: '馆传', 领悟度: '拙', 耗气: 0, 路数: '稳健', 配套同源: false };
  }
  const rawSty = String(val.流派 || val.类别 || val.名称 || '');
  const sty = ['拳脚', '刀', '剑', '枪棍', '奇门'].includes(rawSty) ? rawSty : (rawSty.trim() ? inferStyleFromText(rawSty) : '拳脚');
  return {
    流派: sty,
    传承: coerceLineage(val.传承 || val.阶位),
    领悟度: coerceProf(val.领悟度 ?? val.熟练度),
    耗气: Number.isFinite(Number(val.耗气)) ? Math.max(0, Math.round(Number(val.耗气))) : 0,
    路数: String(val.路数 || '稳健'),
    配套同源: coerceBool(val.配套同源, false),
  };
}

function coerceShenfa(val) {
  if (typeof val === 'string') {
    return { 传承: coerceLineage(val), 领悟度: coerceProf(val), 耗气: 0, 专长: '脱身', 路数: '' };
  }
  if (!val || typeof val !== 'object' || Array.isArray(val)) {
    return { 传承: '馆传', 领悟度: '拙', 耗气: 0, 专长: '脱身', 路数: '' };
  }
  const rawSp = String(val.专长 || '');
  const sp = ['贴身', '脱身', '长途'].includes(rawSp) ? rawSp : (/贴身|近身/.test(rawSp) ? '贴身' : (/长途|赶路/.test(rawSp) ? '长途' : '脱身'));
  return {
    传承: coerceLineage(val.传承 || val.阶位),
    领悟度: coerceProf(val.领悟度 ?? val.熟练度),
    耗气: Number.isFinite(Number(val.耗气)) ? Math.max(0, Math.round(Number(val.耗气))) : 0,
    专长: sp,
    路数: String(val.路数 || val.描述 || '').trim(),
  };
}

function coerceYunjin(val) {
  if (typeof val === 'string') {
    return { 类别: val.includes('玄经') ? '玄经' : '运劲', 领悟度: coerceProf(val), 特质: '凝气行脉' };
  }
  if (!val || typeof val !== 'object' || Array.isArray(val)) {
    return { 类别: '运劲', 领悟度: '拙', 特质: '凝气行脉' };
  }
  const rawCat = String(val.类别 || val.传承 || '');
  return {
    类别: rawCat.includes('玄经') ? '玄经' : '运劲',
    领悟度: coerceProf(val.领悟度 ?? val.熟练度),
    特质: String(val.特质 || val.描述 || '凝气行脉'),
  };
}

function coerceMiyi(val) {
  if (typeof val === 'string') {
    return { 类别: '暗器', 传承: coerceLineage(val), 领悟度: coerceProf(val), 耗气: 0, 消耗物: '', 路数: '' };
  }
  if (!val || typeof val !== 'object' || Array.isArray(val)) {
    return { 类别: '暗器', 传承: '馆传', 领悟度: '拙', 耗气: 0, 消耗物: '', 路数: '' };
  }
  const rawCat = String(val.类别 || val.名称 || '');
  const valid = ['点穴', '暗器', '毒蛊', '音律', '易容'];
  let cat = valid.includes(rawCat) ? rawCat : '暗器';
  if (!valid.includes(rawCat)) {
    if (/点穴|指/.test(rawCat)) cat = '点穴';
    else if (/毒|蛊|医|药/.test(rawCat)) cat = '毒蛊';
    else if (/音|琴|笛|箫/.test(rawCat)) cat = '音律';
    else if (/易容|缩骨|潜/.test(rawCat)) cat = '易容';
  }
  return {
    类别: cat,
    传承: coerceLineage(val.传承 || val.阶位),
    领悟度: coerceProf(val.领悟度 ?? val.熟练度),
    耗气: Number.isFinite(Number(val.耗气)) ? Math.max(0, Math.round(Number(val.耗气))) : 0,
    消耗物: String(val.消耗物 || ''),
    路数: String(val.路数 || val.描述 || '').trim(),
  };
}

function coerceMilestone(val) {
  if (typeof val === 'string') {
    const s = val.trim() || '破境';
    return { 目标: s, 事件: '前尘既历', 时间: '', 前境: '前境', 后境: s };
  }
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const tgt = String(val.目标 || val.后境 || '破境').trim() || '破境';
    return {
      目标: tgt,
      事件: String(val.事件 || '破关成境').trim() || '破关成境',
      时间: String(val.时间 || ''),
      前境: String(val.前境 || '前境').trim() || '前境',
      后境: String(val.后境 || tgt).trim() || tgt,
    };
  }
  return { 目标: '破境', 事件: '破关成境', 时间: '', 前境: '前境', 后境: '破境' };
}

function coerceInjury(val) {
  if (typeof val === 'string') {
    const s = val.trim() || '外伤';
    return { 名称: s, 类别: '外伤', 严重度: '轻伤', 已处理: false };
  }
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    return {
      名称: String(val.名称 || '外伤').trim() || '外伤',
      类别: ['外伤', '内伤', '经脉', '毒蛊'].includes(val.类别) ? val.类别 : '外伤',
      严重度: ['轻伤', '中伤', '重伤', '暗疾'].includes(val.严重度) ? val.严重度 : '轻伤',
      已处理: coerceBool(val.已处理, false),
    };
  }
  return { 名称: '外伤', 类别: '外伤', 严重度: '轻伤', 已处理: false };
}

function coerceMountObj(val) {
  if (val == null || val === '' || val === '无') return null;
  if (typeof val === 'string') {
    const nm = val.trim();
    const isBeast = /螭吻|驺吾|驳|旋龟|夫诸|天狗|钦原|毕方|狰|乘黄|异兽/.test(nm);
    return {
      名称: nm,
      类别: isBeast ? '异兽' : '良驹',
      品阶: isBeast ? '山海异兽' : (/名驹|龙驹|汗血/.test(nm) ? '名驹' : (/骏马/.test(nm) ? '骏马' : '寻常')),
      折合境界: isBeast ? 8 : 0,
      脚力减免: isBeast ? 50 : (/名驹/.test(nm) ? 45 : (/骏马/.test(nm) ? 30 : 15)),
      亲近: 60,
      体况: '充盈',
      鞍甲: '',
      特质: isBeast ? '山海异种，灵性通人' : '稳健善走',
    };
  }
  if (typeof val === 'object' && !Array.isArray(val)) {
    const nm = String(val.名称 || '代步良驹').trim() || '代步良驹';
    const cat = val.类别 === '异兽' ? '异兽' : '良驹';
    const grades = ['寻常', '骏马', '名驹', '山海异兽'];
    const grade = grades.includes(val.品阶) ? val.品阶 : (cat === '异兽' ? '山海异兽' : '寻常');
    const conds = ['充盈', '寻常', '疲惫', '受伤'];
    const cond = conds.includes(val.体况) ? val.体况 : '寻常';
    return {
      名称: nm,
      类别: cat,
      品阶: grade,
      折合境界: coerceInt(val.折合境界, cat === '异兽' ? 8 : 0, 0, 12),
      脚力减免: coerceInt(val.脚力减免, cat === '异兽' ? 50 : 15, 0, 70),
      亲近: coerceInt(val.亲近, 60, 0, 100),
      体况: cond,
      鞍甲: String(val.鞍甲 || ''),
      特质: String(val.特质 || val.描述 || ''),
    };
  }
  return null;
}

const OFFICIAL_STORYLINES = new Set([
  // 趣味线（6）
  '秋坪会剑趣', '樊楼微服趣', '素月看诊趣', '锦官火锅局', '凌霄偷雪酿', '万花洁癖劫',
  // 低境常规线（9）
  '玉华血药劫', '陈仓雪镖劫', '聚贤楚风会', '金雀错牌', '雨夜空戏楼', '红轿冥婚夜',
  '青灯醉狐录', '画中绛衣魅', '无头驼铃驿',
  // 四生中段线（16）
  '潜龙清修辩', '巴丘夜航录', '青螺净污局', '楚泽山鬼谣', '惊雷残图', '烟柳叠翠劫',
  '沧海焚舶_上', '潮生沉珠录', '断魄夜账', '盘虬茶马劫', '悬棺古僵录', '断丝画眉',
  '武成秋闱大比', '孤剑折沙', '鬼啸断粮案', '凌霄问梅',
  // 六生及以上 S 级大主线（14）
  '嵊溪残碑', '百花琴劫', '沧海焚舶_下', '绝壁僧楼案', '毒蛊天心', '瘴海花影录',
  '天门千机试', '残剑问天', '赤草狼烟', '御街弹藩录', '慈宁丹案', '龙首开面局',
  '瀚海焚香劫', '冻蛟开匣',
]);

function normalizeOfficialPlotName(raw) {
  let s = String(raw || '').trim();
  if (!s || s === '$__META_EXTENSIBLE__$') return '';
  s = s.replace(/^[《「『【]+|[》」』】]+$/g, '').trim();
  s = s.replace(/^剧情线_/, '').trim();
  return OFFICIAL_STORYLINES.has(s) ? s : '';
}

function filterOfficialPlotArr(raw) {
  const arr = stripMetaArr(raw);
  const out = [];
  const seen = new Set();
  for (const item of arr) {
    const nm = normalizeOfficialPlotName(item);
    if (nm && !seen.has(nm)) {
      seen.add(nm);
      out.push(nm);
    }
  }
  return out;
}

function filterOfficialPlotRecord(raw) {
  const rec = stripMetaRecord(raw);
  const out = {};
  if (!rec || typeof rec !== 'object') return out;
  for (const [k, v] of Object.entries(rec)) {
    const nm = normalizeOfficialPlotName(k);
    if (nm) out[nm] = v;
  }
  return out;
}

const DUAL_IDENTITY_PAIRS = [
  { surface: '小雀', truth: '涂山小雀', unrevealedKey: '小雀', revealedKey: '涂山小雀', revealPlots: ['青灯醉狐录'], keepSoloTruthIfLegacyBond: true },
  { surface: '沈知白', truth: '戚梦洲', unrevealedKey: '沈知白', revealedKey: '戚梦洲', revealPlots: [], preserveSoloTruth: true },
  { surface: '七时', truth: '绯夜玥', unrevealedKey: '七时', revealedKey: '七时', revealPlots: ['金雀错牌'], preserveSoloTruth: false },
  { surface: '公子阙', truth: '李空厌', unrevealedKey: '公子阙', revealedKey: '李空厌', revealPlots: ['龙首开面局'], keepSoloTruthIfLegacyBond: true },
  { surface: '长夜欢', truth: '温瓷', unrevealedKey: '长夜欢', revealedKey: '长夜欢', revealPlots: [], preserveSoloTruth: false },
];

const NPC_NICKNAME_ALIAS_MAP = {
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

const NPC_STAGE_RANK = { '无': 0, '初入': 1, '稳固': 2, '圆满': 3 };
const NPC_BOND_RANK = ['无', '萌芽', '倾心', '定情', '结发'];

function pickNonGenericText(a, b, generics) {
  const sa = String(a || '').trim();
  const sb = String(b || '').trim();
  const aOk = sa && !generics.includes(sa);
  const bOk = sb && !generics.includes(sb);
  if (aOk) return sa;
  if (bOk) return sb;
  return sa || sb || '';
}

function mergeNpcRecord(baseRaw, incRaw, revealed) {
  const base = (baseRaw && typeof baseRaw === 'object' && !Array.isArray(baseRaw)) ? baseRaw : {};
  const inc = (incRaw && typeof incRaw === 'object' && !Array.isArray(incRaw)) ? incRaw : {};

  const LIFE_RANK = { '存活': 0, '重伤垂危': 1, '已死': 2 };
  const hasBaseRealm = base.境界 != null && base.境界 !== '';
  const hasIncRealm = inc.境界 != null && inc.境界 !== '';
  let bestRealm;
  if (hasBaseRealm && hasIncRealm) {
    const rA = coerceRealmObj(base.境界);
    const rB = coerceRealmObj(inc.境界);
    bestRealm = (rB.境 > rA.境 || (rB.境 === rA.境 && (NPC_STAGE_RANK[rB.阶段] || 0) > (NPC_STAGE_RANK[rA.阶段] || 0)))
      ? rB
      : rA;
  } else if (hasBaseRealm) {
    bestRealm = coerceRealmObj(base.境界);
  } else if (hasIncRealm) {
    bestRealm = coerceRealmObj(inc.境界);
  } else {
    bestRealm = coerceRealmObj(undefined);
  }

  const baseLife = base.生死 != null && base.生死 !== '' ? coerceLifeStatus(base.生死) : null;
  const incLife = inc.生死 != null && inc.生死 !== '' ? coerceLifeStatus(inc.生死) : null;
  let mergedLife = '存活';
  if (baseLife && incLife) mergedLife = (LIFE_RANK[incLife] > LIFE_RANK[baseLife]) ? incLife : baseLife;
  else mergedLife = baseLife || incLife || '存活';

  const hasBaseAge = base.年龄 != null && base.年龄 !== '' && Number.isFinite(Number(base.年龄));
  const hasIncAge = inc.年龄 != null && inc.年龄 !== '' && Number.isFinite(Number(inc.年龄));
  let mergedAge = 20;
  if (hasBaseAge && hasIncAge) mergedAge = Math.max(coerceInt(base.年龄, 20, 1, 999), coerceInt(inc.年龄, 20, 1, 999));
  else if (hasBaseAge) mergedAge = coerceInt(base.年龄, 20, 1, 999);
  else if (hasIncAge) mergedAge = coerceInt(inc.年龄, 20, 1, 999);

  const hpA = coerceVitalObj(base.气血);
  const hpB = coerceVitalObj(inc.气血);
  const qiA = coerceVitalObj(base.真气);
  const qiB = coerceVitalObj(inc.真气);

  const favA = coerceInt(base.好感, 0, -200, 200);
  const favB = coerceInt(inc.好感, 0, -200, 200);
  const fav = favA === 0 ? favB : (favB === 0 ? favA : (Math.abs(favB) > Math.abs(favA) ? favB : favA));

  const bA = coerceBond(base.情谊);
  const bB = coerceBond(inc.情谊);
  const bond = (fav < 0 && (bA === '裂' || bB === '裂'))
    ? '裂'
    : (NPC_BOND_RANK[Math.max(0, NPC_BOND_RANK.indexOf(bA), NPC_BOND_RANK.indexOf(bB))] || '无');

  const yunjinMerged = { ...coerceNpcYunjinMap(inc.运劲与玄经), ...coerceNpcYunjinMap(base.运劲与玄经) };
  const skillMerged = { ...coerceNpcSkillMap(inc.常用招式), ...coerceNpcSkillMap(base.常用招式) };
  const itemsMerged = { ...coercePossessionsMap(inc.随身物), ...coercePossessionsMap(base.随身物) };

  const injSeen = new Set();
  const injMerged = [];
  for (const raw of [...stripMetaArr(base.伤势), ...stripMetaArr(inc.伤势)]) {
    const item = coerceInjury(raw);
    if (!item.名称 || injSeen.has(item.名称)) continue;
    injSeen.add(item.名称);
    injMerged.push(item);
  }

  const sexA = base.性别 === '男性' ? '男' : (base.性别 === '女性' ? '女' : base.性别);
  const sexB = inc.性别 === '男性' ? '男' : (inc.性别 === '女性' ? '女' : inc.性别);
  const sex = (sexA === '男' || sexA === '女') ? sexA : ((sexB === '男' || sexB === '女') ? sexB : '未知');

  const wpnA = coerceNpcWeapon(base.手持兵刃);
  const wpnB = coerceNpcWeapon(inc.手持兵刃);
  const weapon = (wpnA && wpnA.名称 && wpnA.名称 !== '无') ? wpnA : ((wpnB && wpnB.名称 && wpnB.名称 !== '无') ? wpnB : null);

  return {
    ...inc,
    ...base,
    在场: (base.在场 !== undefined ? coerceBool(base.在场, false) : false) || (inc.在场 !== undefined ? coerceBool(inc.在场, false) : false),
    生死: mergedLife,
    性别: sex,
    年龄: mergedAge,
    境界: bestRealm,
    气血: { 当前: Math.min(hpA.当前, hpB.当前), 上限: Math.max(hpA.上限, hpB.上限, 100) },
    真气: { 当前: Math.min(qiA.当前, qiB.当前), 上限: Math.max(qiA.上限, qiB.上限, 100) },
    运劲与玄经: yunjinMerged,
    常用招式: skillMerged,
    手持兵刃: weapon,
    随身物: itemsMerged,
    伤势: injMerged,
    好感: fav,
    情谊: bond,
    身份: pickNonGenericText(base.身份, inc.身份, ['无', '未知', '身份未明']),
    势力: pickNonGenericText(base.势力, inc.势力, ['无', '未知', '独行']),
    位置: pickNonGenericText(base.位置, inc.位置, ['无', '未知', '行踪未明']),
    客观关系: pickNonGenericText(base.客观关系, inc.客观关系, ['无', '陌路']),
    心声: pickNonGenericText(base.心声, inc.心声, ['无']),
    表层姓名: String(base.表层姓名 || inc.表层姓名 || ''),
    表层身份: String(base.表层身份 || inc.表层身份 || ''),
    表层势力: String(base.表层势力 || inc.表层势力 || ''),
    身份已揭晓: Boolean(revealed),
  };
}

function mergeAliasPhantomIntoCanonical(canonObj, phantomObj) {
  const revealed = Boolean((canonObj && canonObj.身份已揭晓 === true) || (phantomObj && phantomObj.身份已揭晓 === true));
  const merged = mergeNpcRecord(canonObj, phantomObj, revealed);
  if (phantomObj && typeof phantomObj.心声 === 'string' && phantomObj.心声.trim() && phantomObj.心声.trim() !== '无') {
    merged.心声 = phantomObj.心声.trim();
  }
  if (phantomObj && Number.isFinite(Number(phantomObj.好感)) && Number(phantomObj.好感) !== 0) {
    merged.好感 = coerceInt(phantomObj.好感, merged.好感, -200, 200);
  }
  if (phantomObj && phantomObj.在场 === false && !phantomObj.身份) {
    merged.在场 = false;
  }
  return merged;
}

function coerceNpcMap(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return {};
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    if (k === '$meta' || k === '$__META_EXTENSIBLE__$') continue;
    if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
    out[k] = { ...v };
  }

  for (const pair of DUAL_IDENTITY_PAIRS) {
    const hasS = Object.prototype.hasOwnProperty.call(out, pair.surface);
    const hasT = Object.prototype.hasOwnProperty.call(out, pair.truth);
    if (!hasS && !hasT) continue;

    const sObj = hasS ? out[pair.surface] : null;
    const tObj = hasT ? out[pair.truth] : null;
    let revealed = Boolean((sObj && coerceBool(sObj.身份已揭晓, false)) || (tObj && coerceBool(tObj.身份已揭晓, false)));
    if (!revealed && !hasS && hasT) {
      const explicitUnrev = tObj.身份已揭晓 === false || String(tObj.身份已揭晓 || '').trim().toLowerCase() === 'false';
      const legacyBond = ['倾心', '定情', '结发'].includes(coerceBond(tObj.情谊));
      const legacySoftReveal = tObj.身份已揭晓 === undefined
        && (['萌芽', '倾心', '定情', '结发'].includes(coerceBond(tObj.情谊)) || Number(tObj.好感 || 0) >= 40);
      if (pair.keepSoloTruthIfLegacyBond && (legacyBond || (!explicitUnrev && legacySoftReveal))) revealed = true;
    }

    const soloKeepTruth = !revealed && !hasS && hasT && pair.preserveSoloTruth;
    const targetKey = (revealed || soloKeepTruth) ? pair.revealedKey : pair.unrevealedKey;
    let merged;
    if (hasS && hasT) {
      merged = revealed ? mergeNpcRecord(tObj, sObj, true) : mergeNpcRecord(sObj, tObj, false);
    } else {
      merged = hasT ? { ...tObj, 身份已揭晓: Boolean(revealed) } : { ...sObj, 身份已揭晓: Boolean(revealed) };
    }

    if (hasS && pair.surface !== targetKey) delete out[pair.surface];
    if (hasT && pair.truth !== targetKey) delete out[pair.truth];
    out[targetKey] = merged;
  }

  // Pass 1: generic 表层姓名 phantom merge (e.g. 阴重华 with 表层姓名:'阴散人' + accidental phantom 阴散人)
  for (const k of Object.keys(out)) {
    if (!Object.prototype.hasOwnProperty.call(out, k)) continue;
    const obj = out[k];
    if (!obj || typeof obj !== 'object') continue;
    const alias = typeof obj.表层姓名 === 'string' ? obj.表层姓名.trim() : '';
    if (alias && alias !== k && Object.prototype.hasOwnProperty.call(out, alias)) {
      out[k] = mergeAliasPhantomIntoCanonical(obj, out[alias]);
      delete out[alias];
    }
  }

  // Pass 2: known jianghu nickname/title phantom merge back into canonical character key (and normalize solo nickname for strict anti-spoiler lookup)
  for (const [alias, canon] of Object.entries(NPC_NICKNAME_ALIAS_MAP)) {
    if (Object.prototype.hasOwnProperty.call(out, canon) && Object.prototype.hasOwnProperty.call(out, alias)) {
      out[canon] = mergeAliasPhantomIntoCanonical(out[canon], out[alias]);
      delete out[alias];
    } else if (!Object.prototype.hasOwnProperty.call(out, canon) && Object.prototype.hasOwnProperty.call(out, alias) && alias !== '阴散人') {
      const moved = { ...out[alias] };
      if (!moved.表层姓名) moved.表层姓名 = alias;
      if (moved.身份已揭晓 === undefined) moved.身份已揭晓 = false;
      out[canon] = moved;
      delete out[alias];
    }
  }

  return out;
}

function createStatDataSchema(z = getZod()) {
  const 十二时辰 = z.preprocess(coerceShichen, z.enum(['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']));
  const 十二州 = z.preprocess(coerceProvince, z.enum([
    '汴京', '杭州', '江南', '东越', '九华', '襄州',
    '荆州', '巴蜀', '云滇', '秦川', '徐海', '燕云'
  ]));
  const 武学传承枚举 = z.preprocess(coerceLineage, z.enum(['馆传', '山传', '脉传', '朝传', '蕴意', '心传']));
  const 领悟度枚举 = z.preprocess(coerceProf, z.enum(['拙', '灵', '意', '心', '道']));
  const 器物品阶枚举 = z.enum(['寻常', '精良', '名器', '神兵']);
  const 物品品阶枚举 = z.enum(['寻常', '精良', '珍品', '奇珍', '神兵']);
  const 境内阶段枚举 = z.enum(['无', '初入', '稳固', '圆满']);
  const 生死枚举 = z.preprocess(coerceLifeStatus, z.enum(['存活', '重伤垂危', '已死']));

  const 伤势项 = z.preprocess(coerceInjury, z.object({
    名称: z.string().min(1),
    类别: z.enum(['外伤', '内伤', '经脉', '毒蛊']).default('外伤'),
    严重度: z.enum(['轻伤', '中伤', '重伤', '暗疾']).default('轻伤'),
    已处理: z.boolean().default(false),
  }));

  const 兵器对象 = z.preprocess(coerceWeaponObj, z.object({
    ID: z.string().min(1).default('wpn_auto'),
    名称: z.string().min(1),
    品阶: 器物品阶枚举.default('寻常'),
    类别: z.enum(['刀', '剑', '枪棍', '短刃', '暗器', '奇门', '拳套']).default('剑'),
    耐久: z.number().int().min(0).max(100).default(100),
  }).nullable());

  const 护具对象 = z.preprocess(coerceArmorObj, z.object({
    ID: z.string().min(1).default('arm_auto'),
    名称: z.string().min(1),
    品阶: 器物品阶枚举.default('寻常'),
    特征: z.string().default(''),
  }).nullable());

  const 行囊物品 = z.preprocess(coerceBagItem, z.object({
    名称: z.string().min(1),
    类别: z.enum(['兵器', '护具', '丹药', '秘籍', '信物', '杂物']).default('杂物'),
    品阶: 物品品阶枚举.default('寻常'),
    数量: z.number().int().min(1).default(1),
    效用: z.string().default(''),
  }));

  const 运劲与玄经条目 = z.preprocess(coerceYunjin, z.object({
    类别: z.enum(['运劲', '玄经']).default('运劲'),
    领悟度: 领悟度枚举.default('拙'),
    特质: z.string().default('凝气行脉'),
  }));

  const 招式条目 = z.preprocess(coerceZhaoshi, z.object({
    流派: z.enum(['拳脚', '刀', '剑', '枪棍', '奇门']).default('拳脚'),
    传承: 武学传承枚举,
    领悟度: 领悟度枚举.default('拙'),
    耗气: z.number().int().min(0).default(0),
    路数: z.string().default('稳健'),
    配套同源: z.boolean().default(false),
  }));

  const 身法条目 = z.preprocess(coerceShenfa, z.object({
    传承: 武学传承枚举,
    领悟度: 领悟度枚举.default('拙'),
    耗气: z.number().int().min(0).default(0),
    专长: z.enum(['贴身', '脱身', '长途']).default('脱身'),
    路数: z.string().default(''),
  }));

  const 秘艺条目 = z.preprocess(coerceMiyi, z.object({
    类别: z.enum(['点穴', '暗器', '毒蛊', '音律', '易容']).default('暗器'),
    传承: 武学传承枚举,
    领悟度: 领悟度枚举.default('拙'),
    耗气: z.number().int().min(0).default(0),
    消耗物: z.string().default(''),
    路数: z.string().default(''),
  }));

  const 百点状态条 = z.preprocess(
    coerceVitalObj,
    z.object({
      当前: z.number().int().min(0).max(100).default(100),
      上限: z.number().int().min(1).max(100).default(100),
    })
  );

  const 人物境界对象 = z.preprocess(
    coerceRealmObj,
    z.object({
      境: z.number().int().min(0).max(12).default(1),
      阶段: 境内阶段枚举.default('无'),
    })
  );

  const 人物兵刃对象 = z.preprocess(coerceNpcWeapon, z.object({
    名称: z.string(),
    品阶: 器物品阶枚举.default('寻常'),
  }).nullable().default(null));

  const 人物档案 = z.object({
    在场: z.preprocess((v) => coerceBool(v, true), z.boolean()).default(true),
    性别: z.preprocess((v) => (v === '男性' ? '男' : v === '女性' ? '女' : (['男', '女', '未知'].includes(v) ? v : '未知')), z.enum(['男', '女', '未知'])).default('未知'),
    年龄: z.preprocess((v) => coerceInt(v, 20, 1, 999), z.number().int().min(1)).default(20),
    身份: z.string().default(''),
    势力: z.string().default(''),
    位置: z.string().default(''),
    生死: 生死枚举.default('存活'),
    境界: 人物境界对象,
    气血: 百点状态条.default({ 当前: 100, 上限: 100 }),
    真气: 百点状态条.default({ 当前: 100, 上限: 100 }),
    运劲与玄经: z.preprocess(coerceNpcYunjinMap, z.record(z.string(), z.object({
      类别: z.enum(['运劲', '玄经']).default('运劲'),
      领悟度: 领悟度枚举.default('拙'),
    }))).default({}),
    常用招式: z.preprocess(coerceNpcSkillMap, z.record(z.string(), z.object({
      流派: z.string().default('拳脚'),
      传承: 武学传承枚举.default('馆传'),
      领悟度: 领悟度枚举.default('拙'),
      耗气: z.number().int().min(0).default(0),
    }))).default({}),
    手持兵刃: 人物兵刃对象,
    随身物: z.preprocess(coercePossessionsMap, z.record(z.string(), 行囊物品)).default({}),
    伤势: z.preprocess(stripMetaArr, z.array(伤势项)).default([]),
    客观关系: z.string().default('陌路'),
    好感: z.preprocess((v) => coerceInt(v, 0, -200, 200), z.number().int().min(-200).max(200)).default(0),
    情谊: z.preprocess(coerceBond, z.enum(['无', '萌芽', '倾心', '定情', '结发', '裂'])).default('无'),
    心声: z.string().default(''),
    表层姓名: z.string().default(''),
    表层身份: z.string().default(''),
    表层势力: z.string().default(''),
    身份已揭晓: z.preprocess((v) => coerceBool(v, false), z.boolean()).default(false),
  });

  const 目标条件项 = z.preprocess((v) => {
    if (typeof v === 'string') return { 类型: '契机', 内容: v.trim() || '破境试炼', 状态: '未完成' };
    if (v && typeof v === 'object') {
      return {
        类型: ['火候', '试锋', '契机'].includes(v.类型) ? v.类型 : '契机',
        内容: String(v.内容 || v.项 || v.描述 || '破境试炼').trim() || '破境试炼',
        状态: v.状态 === '已完成' ? '已完成' : '未完成',
      };
    }
    return { 类型: '契机', 内容: '破境试炼', 状态: '未完成' };
  }, z.object({
    类型: z.enum(['火候', '试锋', '契机']),
    内容: z.string().min(1),
    状态: z.enum(['未完成', '已完成']).default('未完成'),
  }));

  const 里程碑项 = z.preprocess(coerceMilestone, z.object({
    目标: z.string().min(1),
    事件: z.string().min(1),
    时间: z.string().default(''),
    前境: z.string().min(1),
    后境: z.string().min(1),
  }));

  return z.object({
    时序: z.object({
      年: z.preprocess((v) => coerceInt(v, 2, 1, 999), z.number().int().min(1)).default(1),
      月: z.preprocess((v) => coerceInt(v, 1, 1, 12), z.number().int().min(1).max(12)).default(1),
      日: z.preprocess((v) => coerceInt(v, 1, 1, 30), z.number().int().min(1).max(30)).default(1),
      时辰: 十二时辰.default('辰'),
      刻: z.preprocess(coerceKe, z.number().int().min(1).max(8)).default(1),
      节气: z.string().default('立春'),
      出生月: z.preprocess((v) => coerceInt(v, 1, 1, 12), z.number().int().min(1).max(12)).default(1),
    }),

    所在: z.object({
      州: 十二州,
      具体地点: z.preprocess((v) => (String(v ?? '').trim() || '未知之地'), z.string().min(1)),
      环境: z.string().default(''),
      归属势力: z.string().default(''),
    }),

    主角: z.object({
      姓名: z.string().min(1),
      性别: z.preprocess((v) => (v === '女性' || v === '女' ? '女' : '男'), z.enum(['男', '女'])),
      年龄: z.preprocess((v) => coerceInt(v, 16, 10, 200), z.number().int().min(10)).default(16),
      出身: z.string().default(''),
      先天特质: z.preprocess(stripMetaArr, z.array(z.string())).transform((arr) => arr.slice(0, 12)).default([]),
      势力: z.string().default('江湖散人'),
      职阶: z.string().default(''),
      营生: z.preprocess(coerceLivelihoodMap, z.record(z.string(), z.enum(['初入行', '熟手', '名家']))).default({}),
      银两: z.preprocess((v) => coerceInt(v, 0, 0, null), z.number().int().min(0)).default(0),
      气血: 百点状态条,
      真气: 百点状态条,
      境界: z.preprocess(coerceRealmObj, z.object({
        境: z.number().int().min(0).max(12).default(1),
        阶段: 境内阶段枚举.default('无'),
        运劲与玄经: z.string().default(''),
        主修招式: z.string().default(''),
      })),
      破境: z.preprocess((v) => {
        if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
        const o = { ...v };
        if (o.实绩计数 === undefined && Number(o.气脉积淀) > 0) {
          o.实绩计数 = 0;
        }
        return o;
      }, z.object({
        下一目标: z.string().default(''),
        目标条件: z.preprocess(stripMetaArr, z.array(目标条件项)).transform((arr) => arr.slice(0, 3)).default([]),
        气脉积淀: z.preprocess((v) => coerceInt(v, 0, 0, 100), z.number().int().min(0).max(100)).default(0),
        实绩计数: z.preprocess((v) => coerceInt(v, 0, 0, 99), z.number().int().min(0).max(99)).default(0),
        末次真战日: z.string().default(''),
        立意叩关: z.preprocess((v) => coerceBool(v, false), z.boolean()).default(false),
        虐菜累计: z.preprocess((v) => coerceInt(v, 0, 0, 30), z.number().int().min(0).max(30)).default(0),
        调息累计: z.preprocess((v) => coerceInt(v, 0, 0, 20), z.number().int().min(0).max(20)).default(0),
        待演破境: z.string().default(''),
      })),
      武学: z.preprocess((v) => {
        if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
        const o = { ...v };
        if (o.心法 && typeof o.心法 === 'object' && !Array.isArray(o.心法)) {
          o.运劲与玄经 = { ...stripMetaRecord(o.心法), ...stripMetaRecord(o.运劲与玄经) };
        }
        return o;
      }, z.object({
        运劲与玄经: z.preprocess(stripMetaRecord, z.record(z.string(), 运劲与玄经条目)).default({}),
        招式: z.preprocess(stripMetaRecord, z.record(z.string(), 招式条目)).default({}),
        身法: z.preprocess(stripMetaRecord, z.record(z.string(), 身法条目)).default({}),
        秘艺: z.preprocess(stripMetaRecord, z.record(z.string(), 秘艺条目)).default({}),
      })),
      悟机: z.object({
        当前: z.preprocess((v) => coerceInt(v, 0, 0, null), z.number().int().min(0)).default(0),
        保底计数: z.preprocess((v) => coerceInt(v, 0, 0, 5), z.number().int().min(0).max(5)).default(0),
      }).default({ 当前: 0, 保底计数: 0 }),
      待报突破: z.preprocess(stripMetaArr, z.array(z.string())).default([]),
      手持兵刃: 兵器对象.default(null),
      护具衣物: 护具对象.default(null),
      坐骑与伴兽: z.preprocess(coerceMountObj, z.object({
        名称: z.string().min(1),
        类别: z.enum(['良驹', '异兽']).default('良驹'),
        品阶: z.enum(['寻常', '骏马', '名驹', '山海异兽']).default('寻常'),
        折合境界: z.number().int().min(0).max(12).default(0),
        脚力减免: z.number().int().min(0).max(70).default(15),
        亲近: z.number().int().min(0).max(100).default(60),
        体况: z.enum(['充盈', '寻常', '疲惫', '受伤']).default('寻常'),
        鞍甲: z.string().default(''),
        特质: z.string().default(''),
      }).nullable()).default(null),
      经脉: z.object({
        状态: z.preprocess((v) => {
          const s = String(v || '').trim();
          if (['通畅', '虚浮岔脉', '受损', '寸断'].includes(s)) return s;
          if (/虚浮|岔脉/.test(s)) return '虚浮岔脉';
          if (/寸断|断脉|尽断/.test(s)) return '寸断';
          if (/受损|脉损|伤脉|受创/.test(s)) return '受损';
          return '通畅';
        }, z.enum(['通畅', '虚浮岔脉', '受损', '寸断'])).default('通畅'),
        受损处: z.preprocess(stripMetaArr, z.array(z.string())).default([]),
      }),
      伤势: z.preprocess(stripMetaArr, z.array(伤势项)).default([]),
      生死: 生死枚举.default('存活'),
      名号与通缉: z.object({
        称号: z.string().default('无名之辈'),
        通缉: z.object({
          等级: z.preprocess((v) => (['无', '县缉', '州捕', '海捕'].includes(String(v || '').trim()) ? String(v).trim() : '无'), z.enum(['无', '县缉', '州捕', '海捕'])).default('无'),
          悬赏文钱: z.preprocess((v) => coerceInt(v, 0, 0, null), z.number().int().min(0)).default(0),
          发文官府: z.string().default(''),
        }),
      }),
      自建宗门: z.preprocess((v) => {
        if (v == null || v === '' || v === '无') return null;
        if (typeof v === 'string') {
          return { 名称: v.trim(), 定位: '江湖山门', 驻地州: '襄州', 驻地名: '', 规模: '草创', 声望: 10, 弟子数: 3, 资金: 0, 门规: '', 镇山武学: '', 核心堂主: [], 设施: ['议事正堂'] };
        }
        if (typeof v === 'object' && !Array.isArray(v)) {
          const scales = ['草创', '立堂', '大派', '名宗'];
          const sc = scales.includes(v.规模) ? v.规模 : '草创';
          return {
            名称: String(v.名称 || '新立山门').trim() || '新立山门',
            定位: String(v.定位 || '江湖山门'),
            驻地州: String(v.驻地州 || '襄州'),
            驻地名: String(v.驻地名 || ''),
            规模: sc,
            声望: Number.isFinite(Number(v.声望)) ? Math.max(0, Math.round(Number(v.声望))) : 10,
            弟子数: Number.isFinite(Number(v.弟子数)) ? Math.max(0, Math.round(Number(v.弟子数))) : 3,
            资金: Number.isFinite(Number(v.资金)) ? Math.max(0, Math.round(Number(v.资金))) : 0,
            门规: String(v.门规 || ''),
            镇山武学: String(v.镇山武学 || ''),
            核心堂主: Array.isArray(v.核心堂主) ? stripMetaArr(v.核心堂主).map(String) : [],
            设施: Array.isArray(v.设施) ? stripMetaArr(v.设施).map(String) : ['议事正堂'],
          };
        }
        return null;
      }, z.object({
        名称: z.string().min(1),
        定位: z.string().default('江湖山门'),
        驻地州: z.string().default('襄州'),
        驻地名: z.string().default(''),
        规模: z.enum(['草创', '立堂', '大派', '名宗']).default('草创'),
        声望: z.number().int().min(0).default(10),
        弟子数: z.number().int().min(0).default(3),
        资金: z.number().int().min(0).default(0),
        门规: z.string().default(''),
        镇山武学: z.string().default(''),
        核心堂主: z.array(z.string()).default([]),
        设施: z.array(z.string()).default(['议事正堂']),
      }).nullable()).default(null),
    }),

    行囊: z.preprocess(coercePossessionsMap, z.record(z.string(), 行囊物品)).default({}),

    交锋: z.object({
      是否交锋: z.preprocess((v) => coerceBool(v, false), z.boolean()).default(false),
      回合: z.preprocess((v) => coerceInt(v, 0, 0, null), z.number().int().min(0)).default(0),
      态势: z.preprocess((v) => (['贴身纠缠', '正常对招', '远程牵制'].includes(v) ? v : '正常对招'), z.enum(['贴身纠缠', '正常对招', '远程牵制'])).default('正常对招'),
      战术: z.preprocess((v) => (['常规交锋', '全力强攻', '游斗蓄势', '防守掩护', '动用底牌', '强行突围'].includes(v) ? v : '常规交锋'), z.enum(['常规交锋', '全力强攻', '游斗蓄势', '防守掩护', '动用底牌', '强行突围'])).default('常规交锋'),
      伤害口径: z.preprocess((v) => (['实战', '切磋', '擂台', '擒拿'].includes(v) ? v : '实战'), z.enum(['实战', '切磋', '擂台', '擒拿'])).default('实战'),
      维度: z.preprocess((v) => (['正面硬撼', '轻功追逃', '暗器毒蛊'].includes(v) ? v : '正面硬撼'), z.enum(['正面硬撼', '轻功追逃', '暗器毒蛊'])).default('正面硬撼'),
      参战方: z.preprocess((v) => stripMetaArr(v).map((it) => {
        if (typeof it === 'string') return { 姓名: it.trim() || '未知', 阵营: '中立' };
        if (it && typeof it === 'object') {
          return {
            姓名: String(it.姓名 || '未知').trim() || '未知',
            阵营: ['我方', '敌方', '中立'].includes(it.阵营) ? it.阵营 : '中立',
          };
        }
        return { 姓名: '未知', 阵营: '中立' };
      }), z.array(z.object({
        姓名: z.string().min(1),
        阵营: z.enum(['我方', '敌方', '中立']),
      }))).default([]),
    }),

    人物: z.preprocess(coerceNpcMap, z.record(z.string(), 人物档案)).default({}),

    江湖: z.object({
      天下大势: z.preprocess((v) => {
        const s = String(v || '').trim();
        return ['承平暗涌', '北疆告急', '烽火南燃', '暂定乾坤'].includes(s) ? s : '承平暗涌';
      }, z.enum(['承平暗涌', '北疆告急', '烽火南燃', '暂定乾坤'])).default('承平暗涌'),
      日程: z.preprocess((v) => stripMetaArr(v).filter((x) => x && typeof x === 'object' && x.ID && x.名称).map((x) => ({
        ID: String(x.ID),
        名称: String(x.名称),
        州: coerceProvince(x.州),
        地点: String(x.地点 || '十二州'),
        距今天数: coerceInt(x.距今天数, 0, -999, 999),
        状态: ['未至', '进行中', '已过'].includes(x.状态) ? x.状态 : '未至',
      })), z.array(z.object({
        ID: z.string().min(1),
        名称: z.string().min(1),
        州: 十二州,
        地点: z.string().min(1),
        距今天数: z.number().int(),
        状态: z.enum(['未至', '进行中', '已过']),
      }))).transform((arr) => arr.slice(0, 8)).default([]),
      剧情线: z.object({
        当前: z.preprocess((v) => normalizeOfficialPlotName(v), z.string()).default(''),
        暂停自动接入: z.preprocess((v) => coerceBool(v, false), z.boolean()).default(false),
        空闲计数: z.preprocess((v) => coerceInt(v, 0, 0, null), z.number().int().min(0)).default(0),
        上次结线日: z.preprocess((v) => coerceInt(v, -999, null, null), z.number().int()).default(-999),
        已计冷却线: z.preprocess(filterOfficialPlotArr, z.array(z.string())).default([]),
        已触发: z.preprocess(filterOfficialPlotArr, z.array(z.string())).default([]),
        已完成: z.preprocess(filterOfficialPlotArr, z.array(z.string())).default([]),
        结局记录: z.preprocess(filterOfficialPlotRecord, z.record(z.string(), z.string())).default({}),
        节点状态: z.preprocess(filterOfficialPlotRecord, z.record(z.string(), z.object({
          当前幕: z.string().default('第一幕'),
          关键选择: z.preprocess(stripMetaArr, z.array(z.string())).default([]),
        }))).default({}),
      }),
    }),
  }).transform((data) => {
    const donePlots = new Set((data && data.江湖 && data.江湖.剧情线 && Array.isArray(data.江湖.剧情线.已完成)) ? data.江湖.剧情线.已完成 : []);
    if (!donePlots.size || !data || !data.人物 || typeof data.人物 !== 'object') return data;
    for (const pair of DUAL_IDENTITY_PAIRS) {
      if (!Array.isArray(pair.revealPlots) || !pair.revealPlots.some((p) => donePlots.has(p))) continue;
      const hasS = Object.prototype.hasOwnProperty.call(data.人物, pair.surface);
      const hasT = Object.prototype.hasOwnProperty.call(data.人物, pair.truth);
      if (hasS && pair.surface !== pair.revealedKey) {
        const sObj = data.人物[pair.surface];
        if (Object.prototype.hasOwnProperty.call(data.人物, pair.revealedKey)) {
          data.人物[pair.revealedKey] = mergeNpcRecord(data.人物[pair.revealedKey], sObj, true);
        } else {
          data.人物[pair.revealedKey] = { ...sObj, 身份已揭晓: true };
        }
        delete data.人物[pair.surface];
      }
      if (hasT && Object.prototype.hasOwnProperty.call(data.人物, pair.truth)) {
        data.人物[pair.truth].身份已揭晓 = true;
      }
    }
    return data;
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    createStatDataSchema,
    coerceRealmObj,
    coerceVitalObj,
    coerceItemCategory,
    coerceLineage,
    coerceWeaponObj,
    coerceArmorObj,
    coerceBagItem,
    coercePossessionsMap,
    coerceZhaoshi,
    coerceShenfa,
    coerceYunjin,
    coerceMiyi,
    coerceNpcYunjin: coerceNpcYunjinMap,
    coerceNpcSkill: coerceNpcSkillMap,
    coerceNpcYunjinMap,
    coerceNpcSkillMap,
    coerceNpcWeapon,
    coerceMilestone,
    coerceInjury,
    coerceLifeStatus,
    coerceNpcMap,
    DUAL_IDENTITY_PAIRS,
    OFFICIAL_STORYLINES,
    normalizeOfficialPlotName,
  };
}
