'use strict';
const assert = require('assert');
const zodMod = require('../src/schema/stat_data.zod.js');

/**
 * Regression test using the EXACT real-world SillyTavern <JSONPatch> payload
 * from a live playtest (v0.9.4) that previously triggered MVU ZOD errors.
 */
const REAL_PATCH = [
  { op: 'replace', path: '/所在/具体地点', value: '真武山·紫霄殿前演武坪' },
  { op: 'replace', path: '/所在/环境', value: '辰初晓雾微凉，云海翻涌，松露滴落' },
  { op: 'replace', path: '/所在/归属势力', value: '真武' },
  { op: 'replace', path: '/主角/姓名', value: '戚南烛' },
  { op: 'replace', path: '/主角/年龄', value: 18 },
  { op: 'replace', path: '/主角/出身', value: '真武内门弟子' },
  { op: 'replace', path: '/主角/势力', value: '真武' },
  { op: 'replace', path: '/主角/职阶', value: '内门入室弟子' },
  { op: 'replace', path: '/主角/银两', value: 4000 },
  { op: 'replace', path: '/主角/境界/境', value: 4 },
  { op: 'replace', path: '/主角/境界/阶段', value: '无' },
  { op: 'replace', path: '/主角/境界/主修招式', value: '真武两仪剑' },
  { op: 'replace', path: '/主角/破境/下一目标', value: '五生' },
  {
    op: 'replace',
    path: '/主角/破境/目标条件',
    value: [
      { 类型: '火候', 内容: '将《真武两仪剑》或《移星踏斗》打磨入灵，稳固八脉周流', 状态: '未完成' },
      { 类型: '试锋', 内容: '与四生及以上江湖好手实打实交锋并破敌制胜', 状态: '未完成' },
      { 类型: '契机', 内容: '查明均州山道失踪风波或于上巳开山大典显露峥嵘', 状态: '未完成' },
    ],
  },
  { op: 'replace', path: '/主角/破境/已完成里程碑', value: ['一生', '二生', '三生', '四生'] },
  { op: 'add', path: '/主角/武学/招式/绕指柔剑', value: { 名称: '绕指柔剑', 传承: '山传', 类别: '剑', 领悟度: '灵' } },
  { op: 'add', path: '/主角/武学/招式/真武两仪剑', value: { 名称: '真武两仪剑', 传承: '脉传', 类别: '剑', 领悟度: '拙' } },
  { op: 'add', path: '/主角/武学/身法/移星踏斗', value: { 名称: '移星踏斗', 传承: '脉传', 类别: '步法', 领悟度: '拙' } },
  { op: 'replace', path: '/主角/手持兵刃', value: '真武制式松纹青钢剑' },
  { op: 'replace', path: '/主角/护具衣物', value: '藏青真武云纹道袍' },
  { op: 'replace', path: '/主角/名号与通缉/称号', value: '真武内门弟子' },
  { op: 'add', path: '/行囊/真武制式松纹青钢剑', value: { 名称: '真武制式松纹青钢剑', 类别: '兵刃', 数量: 1, 描述: '真武山内门弟子配发的百炼青钢长剑' } },
  { op: 'add', path: '/行囊/藏青真武云纹道袍', value: { 名称: '藏青真武云纹道袍', 类别: '杂物', 数量: 1, 描述: '真武山内门常服道袍' } },
  { op: 'add', path: '/行囊/染血药篓竹篾', value: { 名称: '染血药篓竹篾', 类别: '信物', 数量: 1, 描述: '真武外门药篓残篾' } },
  {
    op: 'add',
    path: '/人物/叶守阳',
    value: {
      在场: true, 性别: '男', 年龄: 64, 身份: '真武当代掌教真人', 势力: '真武',
      位置: '襄州·真武山·紫霄殿前演武坪', 生死: '存活',
      境界: { 境: 10, 阶段: '稳固', 武道真意: '太虚抱阳意' },
      气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
      客观关系: '掌教师尊与内门弟子', 好感: 15, 情谊: '无',
    },
  },
];

// Verify every single coercer handles the real patch cleanly!
const ms = ['一生', '二生', '三生', '四生'].map(zodMod.coerceMilestone);
assert.strictEqual(ms.length, 4);
assert.strictEqual(ms[3].目标, '四生');
assert.strictEqual(ms[3].后境, '四生');

const zs = zodMod.coerceZhaoshi({ 名称: '绕指柔剑', 传承: '山传', 类别: '剑', 领悟度: '灵' });
assert.deepStrictEqual(zs, { 流派: '剑', 传承: '山传', 领悟度: '灵', 耗气: 0, 路数: '稳健', 配套同源: false });

const sf = zodMod.coerceShenfa({ 名称: '移星踏斗', 传承: '脉传', 类别: '步法', 领悟度: '拙' });
assert.deepStrictEqual(sf, { 传承: '脉传', 领悟度: '拙', 耗气: 0, 专长: '脱身', 路数: '' });

const wpn = zodMod.coerceWeaponObj('真武制式松纹青钢剑');
assert.strictEqual(wpn.名称, '真武制式松纹青钢剑');
assert.strictEqual(wpn.类别, '剑');

const arm = zodMod.coerceArmorObj('藏青真武云纹道袍');
assert.strictEqual(arm.名称, '藏青真武云纹道袍');

const bagWpn = zodMod.coerceBagItem({ 名称: '真武制式松纹青钢剑', 类别: '兵刃', 数量: 1, 描述: '长剑' });
assert.strictEqual(bagWpn.类别, '兵器');
assert.strictEqual(bagWpn.效用, '长剑');

// Also test mini-Zod runtime mock to ensure createStatDataSchema() parses the ENTIRE patched state!
function makeMiniZod() {
  class Schema {
    constructor(fn) { this._fn = fn; }
    parse(v) { return this._fn(v); }
    default(d) { return new Schema((v) => (v === undefined ? (typeof d === 'function' ? d() : JSON.parse(JSON.stringify(d))) : this._fn(v))); }
    nullable() { return new Schema((v) => (v === null ? null : this._fn(v))); }
    transform(t) { return new Schema((v) => t(this._fn(v))); }
    min(n) { return new Schema((v) => { const r = this._fn(v); if (typeof r === 'string' && r.length < n) throw new Error(`string min ${n}`); if (typeof r === 'number' && r < n) throw new Error(`num min ${n}`); return r; }); }
    max(n) { return new Schema((v) => { const r = this._fn(v); if (typeof r === 'number' && r > n) throw new Error(`num max ${n}`); if (Array.isArray(r) && r.length > n) throw new Error(`arr max ${n}`); return r; }); }
    int() { return new Schema((v) => { const r = this._fn(v); if (!Number.isInteger(r)) throw new Error(`not int: ${r}`); return r; }); }
  }
  return {
    string: () => new Schema((v) => { if (typeof v !== 'string') throw new Error(`expected string, got ${typeof v}`); return v; }),
    number: () => new Schema((v) => { if (typeof v !== 'number' || Number.isNaN(v)) throw new Error(`expected number, got ${typeof v}`); return v; }),
    boolean: () => new Schema((v) => { if (typeof v !== 'boolean') throw new Error(`expected boolean, got ${typeof v}`); return v; }),
    enum: (vals) => new Schema((v) => { if (!vals.includes(v)) throw new Error(`invalid enum "${v}" not in [${vals.join(',')}]`); return v; }),
    array: (itemS) => new Schema((v) => { if (!Array.isArray(v)) throw new Error(`expected array, got ${typeof v}`); return v.map((x) => itemS.parse(x)); }),
    record: (keyS, valS) => {
      if (!valS) throw new Error('Zod v4 requires 2 arguments for z.record(keySchema, valueSchema)');
      return new Schema((v) => {
        if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error(`expected record`);
        const o = {};
        for (const [k, val] of Object.entries(v)) {
          if (k === '$meta') continue;
          const pk = keyS.parse(k);
          o[pk] = valS.parse(val);
        }
        return o;
      });
    },
    object: (shape) => new Schema((v) => {
      if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error(`expected object, got ${typeof v}`);
      const o = {};
      for (const [k, s] of Object.entries(shape)) {
        try { o[k] = s.parse(v[k]); }
        catch (err) { throw new Error(`[${k}] -> ${err.message}`); }
      }
      return o;
    }),
    preprocess: (fn, inner) => new Schema((v) => inner.parse(fn(v))),
  };
}

function applyPatch(doc, ops) {
  const clone = JSON.parse(JSON.stringify(doc));
  for (const op of ops) {
    const segs = op.path.split('/').slice(1);
    let cur = clone;
    for (let i = 0; i < segs.length - 1; i++) {
      if (cur[segs[i]] == null) cur[segs[i]] = {};
      cur = cur[segs[i]];
    }
    const last = segs[segs.length - 1];
    if (op.op === 'remove') delete cur[last];
    else cur[last] = op.value;
  }
  return clone;
}

const initState = {
  时序: { 年: 2, 月: 3, 日: 1, 时辰: '辰', 节气: '清明', 出生月: 3 },
  所在: { 州: '襄州', 具体地点: '玉华集', 环境: '晨雾微凉', 归属势力: '均州官府' },
  主角: {
    姓名: '未定', 性别: '男', 年龄: 16, 出身: '江湖散人', 先天特质: ['$__META_EXTENSIBLE__$'],
    势力: '江湖散人', 职阶: '', 营生: {}, 银两: 2500,
    气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
    境界: { 境: 1, 阶段: '无', 运劲与玄经: '', 主修招式: '' },
    破境: { 下一目标: '二生', 目标条件: [], 已完成里程碑: ['$__META_EXTENSIBLE__$'] },
    武学: { 运劲与玄经: {}, 招式: {}, 身法: {}, 秘艺: {} },
    悟机: { 当前: 0, 保底计数: 0 }, 待报突破: ['$__META_EXTENSIBLE__$'],
    手持兵刃: null, 护具衣物: null,
    经脉: { 状态: '通畅', 受损处: ['$__META_EXTENSIBLE__$'] },
    伤势: ['$__META_EXTENSIBLE__$'], 生死: '存活',
    名号与通缉: { 称号: '无名之辈', 通缉: { 等级: '无', 悬赏文钱: 0, 发文官府: '' } },
  },
  行囊: {},
  交锋: { 是否交锋: false, 回合: 0, 态势: '正常对招', 参战方: ['$__META_EXTENSIBLE__$'], 上次裁决摘要: '', 上次检定: null },
  人物: {},
  江湖: { 天下大势: '承平暗涌', 日程: [], 剧情线: { 当前: '', 已触发: ['$__META_EXTENSIBLE__$'], 已完成: ['$__META_EXTENSIBLE__$'], 结局记录: {}, 节点状态: {} } },
  牵挂与恩怨: { 当前牵挂: ['$__META_EXTENSIBLE__$'], 恩怨: {} },
};

const patched = applyPatch(initState, REAL_PATCH);
const schema = zodMod.createStatDataSchema(makeMiniZod());
const parsed = schema.parse(patched);

assert.strictEqual(parsed.主角.姓名, '戚南烛');
assert.strictEqual(parsed.主角.手持兵刃.名称, '真武制式松纹青钢剑');
assert.strictEqual(parsed.主角.护具衣物.名称, '藏青真武云纹道袍');
assert.strictEqual(parsed.主角.武学.招式['绕指柔剑'].领悟度, '灵');
assert.strictEqual(parsed.主角.武学.身法['移星踏斗'].传承, '脉传');
assert.strictEqual(parsed.主角.破境.已完成里程碑, undefined, 'Legacy 已完成里程碑 should be stripped cleanly without Zod errors');
assert.strictEqual(parsed.牵挂与恩怨, undefined, 'Legacy 牵挂与恩怨 should be stripped cleanly without Zod errors');
assert.strictEqual(parsed.交锋.上次检定, undefined, 'Legacy 上次检定 should be stripped cleanly without Zod errors');
assert.strictEqual(parsed.行囊['真武制式松纹青钢剑'].类别, '兵器');
assert.strictEqual(parsed.人物['叶守阳'].客观关系, '掌教师尊与内门弟子');
assert.strictEqual(parsed.人物['叶守阳'].境界.武道真意, undefined, 'Legacy 武道真意 must be silently stripped by Zod without error');
assert.strictEqual(parsed.主角.自建宗门, null);

// Verify 自建宗门 object & string coercion
const withSect = JSON.parse(JSON.stringify(patched));
withSect.主角.自建宗门 = {
  名称: '听雪剑庐', 定位: '江湖山门', 驻地州: '江南', 驻地名: '太湖畔',
  规模: '草创', 声望: 15, 弟子数: 3, 资金: 10000, 门规: '重信守诺',
  镇山武学: '绕指柔剑', 核心堂主: [], 设施: ['议事正堂', '演武坪']
};
const parsedSect = schema.parse(withSect);
assert.strictEqual(parsedSect.主角.自建宗门.名称, '听雪剑庐');
assert.strictEqual(parsedSect.主角.自建宗门.设施.length, 2);

// Verify live-playtest payload: NPC 随身物 as string + 运劲与玄经/常用招式/手持兵刃 as string
const liveTurnPatch = [
  {
    op: 'add',
    path: '/人物/李持盈',
    value: {
      在场: true, 性别: '女', 年龄: 42, 身份: '崇宁太后', 势力: '大景皇室',
      位置: '汴京·慈宁宫暖阁池畔', 生死: '存活',
      境界: { 境: 6, 阶段: '无' },
      气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
      运劲与玄经: '紫河车',
      常用招式: '河洛素心掌、凤钗点穴',
      手持兵刃: '赤金凤首玉步摇',
      随身物: '慈宁宫凤纹关防印、半块大内禁军调兵玄铁鱼符',
      心声: '这孩子倒是个眼睛亮的。',
      客观关系: '主上与乞养晚辈', 好感: 0, 情谊: '无',
    },
  },
  {
    op: 'add',
    path: '/人物/李顺',
    value: {
      在场: true, 性别: '男', 年龄: 24, 身份: '慈宁宫茶房管事', 势力: '河洛李氏',
      位置: '汴京·慈宁宫暖阁池畔', 生死: '存活',
      境界: { 境: 2, 阶段: '无' },
      气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
      运劲与玄经: '', 常用招式: '擒龙手', 手持兵刃: '无',
      随身物: '茶房描金腰牌',
      心声: '且看他在太后面前怎么出丑。',
      客观关系: '同族旁支管事', 好感: -25, 情谊: '无',
    },
  },
  {
    op: 'add',
    path: '/人物/常嬷嬷',
    value: {
      在场: true, 性别: '女', 年龄: 54, 身份: '慈宁宫掌事嬷嬷', 势力: '大景皇室',
      位置: '汴京·慈宁宫', 生死: '存活',
      境界: { 境: 4, 阶段: '无' },
      气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
      运劲与玄经: ['宫廷护卫吐纳'],
      常用招式: ['点梅指', '擒龙手'],
      手持兵刃: '无',
      随身物: ['慈宁宫内院钥牌'],
      客观关系: '宫廷管事与近侍', 好感: 0, 情谊: '无',
      心声: '虽是个旁支庶出，进了慈宁宫也得先把骨头里的野气敲干净。',
    },
  },
];
const parsedLive = schema.parse(applyPatch(initState, liveTurnPatch));
const normalized = schema.parse(applyPatch(parsedLive, [
  { op: 'replace', path: '/主角/境界', value: { 境: 6, 阶段: '圆满' } },
  { op: 'replace', path: '/主角/生死', value: '濒死' },
  { op: 'replace', path: '/主角/气血', value: { 当前: 85, 上限: 50 } },
  { op: 'replace', path: '/人物/李顺/境界', value: { 境: 7, 阶段: '稳固' } },
  { op: 'replace', path: '/人物/李顺/真气', value: { 当前: 70, 上限: 30 } },
]));
assert.strictEqual(normalized.主角.境界.阶段, '圆满');
assert.strictEqual(normalized.主角.生死, '重伤垂危');
assert.deepStrictEqual(normalized.主角.气血, { 当前: 50, 上限: 50 });
assert.strictEqual(normalized.人物.李顺.境界.阶段, '稳固');
assert.deepStrictEqual(normalized.人物.李顺.真气, { 当前: 30, 上限: 30 });

const realmSchema = zodMod.createStatDataSchema(makeMiniZod());
for (let realm = 0; realm <= 12; realm++) {
  for (const stage of ['无', '初入', '稳固', '圆满']) {
    const state = JSON.parse(JSON.stringify(initState));
    state.主角.境界 = { 境: realm, 阶段: stage };
    assert.strictEqual(realmSchema.parse(state).主角.境界.阶段,
      realm === 0 ? '无' : stage === '无' ? '初入' : stage);
  }
}
assert.throws(() => realmSchema.parse(applyPatch(initState, [
  { op: 'replace', path: '/主角/生死', value: '状态不明' },
])), /invalid enum/);
assert.strictEqual(zodMod.coerceLifeStatus('濒死'), '重伤垂危');
assert.strictEqual(zodMod.coerceLifeStatus('已死'), '已死');
assert.deepStrictEqual(parsedLive.人物['李持盈'].运劲与玄经['紫河车'], { 类别: '运劲', 领悟度: '拙' });
assert.deepStrictEqual(parsedLive.人物['李顺'].运劲与玄经, {});
assert.ok(parsedLive.人物['李持盈'].常用招式['河洛素心掌'], 'Multi-skill string 常用招式 must split into dictionary!');
assert.ok(parsedLive.人物['李持盈'].常用招式['凤钗点穴'], 'Second skill from string 常用招式 must exist in dictionary!');
assert.strictEqual(parsedLive.人物['李持盈'].手持兵刃.名称, '赤金凤首玉步摇');
assert.ok(parsedLive.人物['李持盈'].随身物['慈宁宫凤纹关防印'], 'String 随身物 must coerce to BagItem map!');
assert.ok(parsedLive.人物['李持盈'].随身物['半块大内禁军调兵玄铁鱼符'], 'Multi-item string 随身物 must split cleanly!');
assert.strictEqual(parsedLive.人物['李顺'].手持兵刃, null, '"无" weapon must coerce to null');
assert.ok(parsedLive.人物['李顺'].随身物['茶房描金腰牌'], 'Single-item string 随身物 must coerce to BagItem map!');
assert.ok(parsedLive.人物['常嬷嬷'].常用招式['点梅指'] && parsedLive.人物['常嬷嬷'].常用招式['擒龙手'], 'Array 常用招式 must coerce into multi-entry dictionary!');
assert.ok(parsedLive.人物['常嬷嬷'].运劲与玄经['宫廷护卫吐纳'], 'Array 运劲与玄经 must coerce into dictionary!');
assert.ok(parsedLive.人物['常嬷嬷'].随身物['慈宁宫内院钥牌'], 'Array 随身物 must coerce cleanly!');
assert.strictEqual(parsedLive.人物['常嬷嬷'].手持兵刃, null);

// Verify new multi-entry NPC dictionary + legacy single-object backward compatibility + incremental JSONPatch add
const multiNpcState = schema.parse(applyPatch(parsedLive, [
  {
    op: 'add',
    path: '/人物/岳山河',
    value: {
      在场: true, 性别: '男', 年龄: 66, 身份: '武成监藏兵阁总教习', 势力: '大景武成监',
      位置: '汴京·大景武成监藏兵阁', 生死: '存活',
      境界: { 境: 10, 阶段: '初入' },
      气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
      运劲与玄经: {
        紫微垣: { 类别: '玄经', 领悟度: '意' },
        金汤: { 类别: '运劲', 领悟度: '意' },
      },
      常用招式: {
        破军戟: { 流派: '枪棍', 传承: '朝传', 领悟度: '心', 耗气: 16 },
        太学正气剑: { 流派: '剑', 传承: '脉传', 领悟度: '意', 耗气: 12 },
        六合游身: { 流派: '身法', 传承: '脉传', 领悟度: '灵', 耗气: 8 },
      },
      手持兵刃: { 名称: '百战玄铁戟', 品阶: '名器', 伤害修正: 5 },
      随身物: {}, 伤势: [], 客观关系: '长辈教习', 好感: 20, 情谊: '无',
      心声: '这小辈筋骨倒还端正，且看能接几合。',
    },
  },
  {
    op: 'add',
    path: '/人物/旧档来客',
    value: {
      在场: true, 性别: '男', 年龄: 30, 身份: '旧存档测试', 势力: '独行',
      位置: '襄州·玉华集', 生死: '存活',
      境界: { 境: 4, 阶段: '稳固' },
      气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
      运劲与玄经: { 名称: '旧版单槽运劲', 类别: '运劲', 领悟度: '灵' },
      常用招式: { 名称: '旧版单槽刀法', 流派: '刀', 传承: '山传', 领悟度: '意', 耗气: 7 },
      手持兵刃: null, 随身物: {}, 伤势: [], 客观关系: '陌路', 好感: 0, 情谊: '无', 心声: '试剑而来。',
    },
  },
]));
assert.strictEqual(Object.keys(multiNpcState.人物['岳山河'].运劲与玄经).length, 2, 'NPC 运劲与玄经 must retain multiple entries');
assert.strictEqual(Object.keys(multiNpcState.人物['岳山河'].常用招式).length, 3, 'NPC 常用招式 must retain multiple entries');
assert.strictEqual(multiNpcState.人物['岳山河'].常用招式['破军戟'].领悟度, '心');
assert.deepStrictEqual(multiNpcState.人物['旧档来客'].运劲与玄经['旧版单槽运劲'], { 类别: '运劲', 领悟度: '灵' });
assert.deepStrictEqual(multiNpcState.人物['旧档来客'].常用招式['旧版单槽刀法'], { 流派: '刀', 传承: '山传', 领悟度: '意', 耗气: 7 });

const patchedNpc = schema.parse(applyPatch(multiNpcState, [
  { op: 'add', path: '/人物/岳山河/常用招式/镇关单臂枪', value: { 流派: '枪棍', 传承: '朝传', 领悟度: '意', 耗气: 14 } },
]));
assert.strictEqual(Object.keys(patchedNpc.人物['岳山河'].常用招式).length, 4, 'Incremental JSONPatch add on NPC 常用招式 must work cleanly');

// Verify combat_auto_engine selects highest-power or mentioned skill from multi-entry NPC dictionary
const combatEng = require('../src/engine/combat_auto_engine.js');
const heroSample = { 姓名: '测试侠', 境界: { 境: 6, 阶段: '稳固' }, 武学: { 招式: { 绕指柔剑: { 传承: '脉传', 领悟度: '灵' } } } };
const exBest = combatEng.resolveExchange(heroSample, patchedNpc.人物['岳山河'], { userText: '我拔剑迎战岳山河', d20Fn: () => 10 });
assert.ok(exBest.foeSkill.includes('破军戟'), `Combat engine should pick strongest NPC skill 破军戟, got ${exBest.foeSkill}`);
const exMention = combatEng.resolveExchange(heroSample, patchedNpc.人物['岳山河'], { userText: '他使出太学正气剑压来', d20Fn: () => 10 });
assert.ok(exMention.foeSkill.includes('太学正气剑'), `Combat engine should pick mentioned NPC skill 太学正气剑, got ${exMention.foeSkill}`);

// Verify combat_resolver.js supports multi-entry NPC 运劲与玄经 dict (no legacy .名称 required)
const combatRes = require('../src/combat/combat_resolver.js');
const atkDict = combatRes.computeAttackModifier(patchedNpc.人物['岳山河'], heroSample, patchedNpc.人物['岳山河'].常用招式['破军戟'], '正常对招');
const atkLegacy = combatRes.computeAttackModifier({
  ...patchedNpc.人物['岳山河'],
  运劲与玄经: { 名称: '紫微垣', 类别: '玄经', 领悟度: '意' },
}, heroSample, patchedNpc.人物['岳山河'].常用招式['破军戟'], '正常对招');
const atkNone = combatRes.computeAttackModifier({
  ...patchedNpc.人物['岳山河'],
  运劲与玄经: {},
}, heroSample, patchedNpc.人物['岳山河'].常用招式['破军戟'], '正常对招');
assert.strictEqual(atkDict.totalMod, atkLegacy.totalMod, 'Multi-entry NPC 运劲与玄经 dict must grant same totalMod as legacy single object');
assert.ok(atkDict.totalMod - atkNone.totalMod >= 5, `Expected Xuanjing 意 bonus >= 5, got ${atkDict.totalMod - atkNone.totalMod}`);

// v3.6.3 regression: composite arrays / keyed dicts / 奇珍 on 护具衣物 & 手持兵刃 must NEVER wipe or downgrade to 寻常衣衫
const gearParsed = schema.parse(applyPatch(multiNpcState, [
  {
    op: 'replace',
    path: '/主角/护具衣物',
    value: [
      { 名称: '青布长衫', 品阶: '寻常', 特征: '耐脏' },
      { 名称: '盘虬苗银护腕', 品阶: '名器', 特征: '护腕避毒' },
    ],
  },
  {
    op: 'replace',
    path: '/主角/手持兵刃',
    value: { 主兵: { 名称: '墨铁短刃', 品阶: '精良', 类别: '短刃' }, 暗器: { 名称: '子母银针', 品阶: '奇珍', 类别: '暗器' } },
  },
  {
    op: 'add',
    path: '/行囊/古铁护心镜',
    value: { 名称: '古铁护心镜', 类别: '护具', 品阶: '名器', 数量: 1, 效用: '名器护甲' },
  },
]));
assert.strictEqual(gearParsed.主角.护具衣物.名称, '青布长衫 · 盘虬苗银护腕');
assert.strictEqual(gearParsed.主角.护具衣物.品阶, '名器');
assert.ok(gearParsed.主角.护具衣物.特征.includes('护腕避毒'));
assert.strictEqual(gearParsed.主角.手持兵刃.名称, '墨铁短刃 · 子母银针');
assert.strictEqual(gearParsed.主角.手持兵刃.品阶, '名器');
assert.strictEqual(gearParsed.行囊['古铁护心镜'].品阶, '珍品');

// Custom 身法 / 秘艺 路数 field (backward-compatible default '' on legacy saves, preserved on new saves)
const artDescParsed = schema.parse(applyPatch(gearParsed, [
  { op: 'add', path: '/主角/武学/身法/旧档踏风', value: { 传承: '山传', 领悟度: '灵', 耗气: 6, 专长: '脱身' } },
  { op: 'add', path: '/主角/武学/身法/雾隐踏梅', value: { 传承: '脉传', 领悟度: '灵', 耗气: 11, 专长: '脱身', 路数: '借雾气折返三步，足尖不带水声' } },
  { op: 'add', path: '/主角/武学/秘艺/旧档袖箭', value: { 类别: '暗器', 传承: '馆传', 领悟度: '拙', 耗气: 3, 消耗物: '' } },
  { op: 'add', path: '/主角/武学/秘艺/寒针封脉', value: { 类别: '点穴', 传承: '山传', 领悟度: '灵', 耗气: 6, 消耗物: '银针', 路数: '近身点封曲池与膻中，断对手半息回气' } },
]));
assert.strictEqual(artDescParsed.主角.武学.身法['旧档踏风'].路数, '');
assert.strictEqual(artDescParsed.主角.武学.身法['雾隐踏梅'].路数, '借雾气折返三步，足尖不带水声');
assert.strictEqual(artDescParsed.主角.武学.秘艺['旧档袖箭'].路数, '');
assert.strictEqual(artDescParsed.主角.武学.秘艺['寒针封脉'].路数, '近身点封曲池与膻中，断对手半息回气');

// v3.6.7 regression: dual-identity automatic merge (unrevealed -> surface key, revealed -> truth key, age <= 999) + combat dedup
const dualUnrev = schema.parse(applyPatch(artDescParsed, [
  {
    op: 'add',
    path: '/人物/涂山小雀',
    value: {
      在场: true, 性别: '女', 年龄: 300, 身份: '涂山狐妖', 势力: '山精',
      位置: '九华·栖凤集', 生死: '存活',
      境界: { 境: 7, 阶段: '圆满' },
      气血: { 当前: 90, 上限: 100 }, 真气: { 当前: 85, 上限: 100 },
      运劲与玄经: { 妖狐心火: { 类别: '玄经', 领悟度: '意' } },
      常用招式: { 醉月狐火: { 流派: '奇门', 传承: '脉传', 领悟度: '意', 耗气: 10 }, 青灯幻障: { 流派: '奇门', 传承: '山传', 领悟度: '心', 耗气: 8 } },
      手持兵刃: null, 随身物: { 大漆酒葫芦: { 名称: '大漆酒葫芦', 类别: '杂物', 品阶: '寻常', 数量: 1, 效用: '酒葫芦' } },
      伤势: [], 客观关系: '酒伴', 好感: 20, 情谊: '无', 心声: '这酒不错。', 身份已揭晓: false,
    },
  },
  {
    op: 'add',
    path: '/人物/小雀',
    value: {
      在场: true, 性别: '女', 年龄: 16, 身份: '九华山野酒鬼丫头', 势力: '独行',
      位置: '九华·池州府', 生死: '存活',
      境界: { 境: 0, 阶段: '无' },
      气血: { 当前: 100, 上限: 100 }, 真气: { 当前: 100, 上限: 100 },
      运劲与玄经: {}, 常用招式: {}, 手持兵刃: null, 随身物: {},
      伤势: [], 客观关系: '酒伴', 好感: 25, 情谊: '无', 心声: '蹭酒喝。', 身份已揭晓: false,
    },
  },
  {
    op: 'add',
    path: '/人物/沈知白',
    value: { 在场: true, 性别: '男', 年龄: 28, 身份: '武成监掌院', 势力: '大景武成监', 生死: '存活', 境界: { 境: 8, 阶段: '稳固' }, 好感: 15, 身份已揭晓: false },
  },
  {
    op: 'add',
    path: '/人物/戚梦洲',
    value: { 在场: true, 性别: '女', 年龄: 28, 身份: '永宁长公主', 势力: '大景皇室', 生死: '存活', 境界: { 境: 9, 阶段: '初入' }, 好感: 10, 身份已揭晓: false },
  },
  {
    op: 'add',
    path: '/人物/七时',
    value: { 在场: false, 性别: '女', 年龄: 24, 身份: '西湖蹭酒女贼', 势力: '独行', 生死: '存活', 境界: { 境: 3, 阶段: '稳固' }, 好感: 30, 身份已揭晓: false },
  },
  {
    op: 'add',
    path: '/人物/绯夜玥',
    value: { 在场: true, 性别: '女', 年龄: 24, 身份: '蛰龙会龙首', 势力: '蛰龙会', 生死: '存活', 境界: { 境: 11, 阶段: '稳固' }, 好感: 5, 身份已揭晓: false },
  },
  {
    op: 'add',
    path: '/人物/公子阙',
    value: { 在场: true, 性别: '男', 年龄: 32, 身份: '面具名士', 势力: '独行', 生死: '存活', 境界: { 境: 6, 阶段: '稳固' }, 好感: 12, 身份已揭晓: false },
  },
  {
    op: 'add',
    path: '/人物/李空厌',
    value: { 在场: false, 性别: '男', 年龄: 32, 身份: '蛰龙会龙首', 势力: '蛰龙会', 生死: '存活', 境界: { 境: 10, 阶段: '稳固' }, 好感: 4, 身份已揭晓: false },
  },
]));
assert.strictEqual(Object.prototype.hasOwnProperty.call(dualUnrev.人物, '涂山小雀'), false, 'Unrevealed 涂山小雀 must merge into 小雀');
assert.strictEqual(dualUnrev.人物['小雀'].年龄, 300, 'Merged 小雀 must keep true age 300 in backing save');
assert.strictEqual(dualUnrev.人物['小雀'].境界.境, 7, 'Merged 小雀 must keep higher realm 7');
assert.strictEqual(dualUnrev.人物['小雀'].境界.阶段, '圆满');
assert.strictEqual(dualUnrev.人物['小雀'].好感, 25, 'Merged 小雀 must keep higher affection 25');
assert.strictEqual(dualUnrev.人物['小雀'].气血.当前, 90, 'Merged 小雀 must keep lower current HP 90');
assert.ok(dualUnrev.人物['小雀'].常用招式['醉月狐火'] && dualUnrev.人物['小雀'].运劲与玄经['妖狐心火'], 'Merged 小雀 must preserve hidden skills in backing save');
assert.ok(dualUnrev.人物['小雀'].随身物['大漆酒葫芦'], 'Merged 小雀 must preserve items');
assert.strictEqual(Object.prototype.hasOwnProperty.call(dualUnrev.人物, '戚梦洲'), false, 'Unrevealed 戚梦洲 must merge into 沈知白');
assert.strictEqual(Object.prototype.hasOwnProperty.call(dualUnrev.人物, '绯夜玥'), false, '绯夜玥 must merge into 七时');
assert.strictEqual(dualUnrev.人物['七时'].境界.境, 11, 'Merged 七时 must keep higher realm 11');
assert.strictEqual(Object.prototype.hasOwnProperty.call(dualUnrev.人物, '李空厌'), false, 'Unrevealed 李空厌 must merge into 公子阙');

// Reveal 小雀 & 公子阙 -> automatically promote to truth keys; solo legacy 戚梦洲 must stay 戚梦洲
const dualRev = schema.parse(applyPatch(dualUnrev, [
  { op: 'replace', path: '/人物/小雀/身份已揭晓', value: true },
  { op: 'replace', path: '/人物/公子阙/身份已揭晓', value: true },
  { op: 'remove', path: '/人物/沈知白' },
  {
    op: 'add',
    path: '/人物/戚梦洲',
    value: { 在场: true, 性别: '女', 年龄: 28, 身份: '永宁长公主', 势力: '大景皇室', 生死: '存活', 境界: { 境: 9, 阶段: '初入' }, 好感: 40, 身份已揭晓: false },
  },
]));
assert.strictEqual(Object.prototype.hasOwnProperty.call(dualRev.人物, '小雀'), false, 'Revealed 小雀 must promote to 涂山小雀');
assert.strictEqual(dualRev.人物['涂山小雀'].年龄, 300);
assert.strictEqual(Object.prototype.hasOwnProperty.call(dualRev.人物, '公子阙'), false, 'Revealed 公子阙 must promote to 李空厌');
assert.strictEqual(dualRev.人物['李空厌'].好感, 12);
assert.ok(dualRev.人物['戚梦洲'] && !dualRev.人物['沈知白'], 'Solo legacy 戚梦洲 must NOT be downgraded to 沈知白');

// Combat engine dedup: even if an un-parsed legacy save still has BOTH 小雀 & 涂山小雀 in combat, emit ONLY 1 snapshot
const rawDupCombat = JSON.parse(JSON.stringify(artDescParsed));
rawDupCombat.交锋.是否交锋 = true;
rawDupCombat.人物 = {
  小雀: { 在场: true, 身份: '野丫头', 生死: '存活', 境界: { 境: 0, 阶段: '无' }, 身份已揭晓: false },
  涂山小雀: { 在场: true, 身份: '涂山狐妖', 生死: '存活', 境界: { 境: 7, 阶段: '圆满' }, 身份已揭晓: false },
};
const combatFact = combatEng.buildPreTurnCombatFact(rawDupCombat, '我和小雀切磋', () => 10);
const actorLine = (combatFact.split('\n').find(l => l.startsWith('present_actors:')) || '');
assert.ok(actorLine.includes('小雀（') && !actorLine.includes('涂山小雀'), `Combat snapshot must dedup to single unrevealed 小雀, got: ${actorLine}`);
assert.strictEqual((actorLine.match(/小雀（/g) || []).length, 1, `Combat snapshot must contain exactly 1 小雀 entry, got: ${actorLine}`);

// Alias phantom self-healing regression: 阴重华 (表层姓名:'阴散人') + accidental phantom 阴散人, plus generic custom 表层姓名 collision
const aliasSplit = schema.parse({
  ...JSON.parse(JSON.stringify(artDescParsed)),
  人物: {
    阴重华: {
      在场: true, 性别: '女', 年龄: 44, 身份: '司玄阁《虺榜》榜首独行魔道散人', 势力: '蛰龙会',
      表层姓名: '阴散人', 表层身份: '独行魔道散人', 表层势力: '独行', 身份已揭晓: false,
      位置: '云滇·盘虬岭·西麓钟乳石窟', 生死: '存活',
      境界: { 境: 11, 阶段: '稳固' }, 好感: 0, 情谊: '无', 心声: '旧心声',
    },
    阴散人: {
      在场: true, 好感: 3, 心声: '这真武山的小道士倒是个实诚种子。',
    },
    某隐士: {
      在场: true, 性别: '男', 年龄: 52, 身份: '隐居老者', 势力: '蛰龙会',
      表层姓名: '斗笠客', 身份已揭晓: false,
      位置: '襄州·樊口', 生死: '存活',
      境界: { 境: 6, 阶段: '初入' }, 好感: 0, 情谊: '无', 心声: '先观望。',
    },
    斗笠客: {
      在场: true, 好感: 8, 心声: '此人说话直爽。',
    },
  },
});
assert.strictEqual(Object.prototype.hasOwnProperty.call(aliasSplit.人物, '阴散人'), false, 'Phantom 阴散人 must merge back into 阴重华');
assert.strictEqual(aliasSplit.人物['阴重华'].好感, 3, 'Merged 阴重华 must keep fresher phantom 好感 3');
assert.strictEqual(aliasSplit.人物['阴重华'].心声, '这真武山的小道士倒是个实诚种子。', 'Merged 阴重华 must keep fresher phantom 心声');
assert.strictEqual(aliasSplit.人物['阴重华'].年龄, 44, 'Merged 阴重华 must keep canonical age 44');
assert.strictEqual(aliasSplit.人物['阴重华'].境界.境, 11, 'Merged 阴重华 must keep canonical realm 11');
assert.strictEqual(Object.prototype.hasOwnProperty.call(aliasSplit.人物, '斗笠客'), false, 'Generic custom 表层姓名 phantom must merge back into canonical key');
assert.strictEqual(aliasSplit.人物['某隐士'].好感, 8, 'Merged 某隐士 must keep fresher phantom 好感 8');

// === v4.0.5 专项回归：$meta 剥离、已死 NPC 不复活、字符串 "false" 布尔、心传·灵、数量0不复活 ===
const v405Check = schema.parse({
  ...JSON.parse(JSON.stringify(artDescParsed)),
  主角: {
    ...JSON.parse(JSON.stringify(artDescParsed.主角)),
    武学: {
      运劲与玄经: { $meta: { extensible: true } },
      招式: { $meta: { extensible: true }, '试锋剑': '心传·灵' },
      身法: { $meta: { extensible: true } },
      秘艺: { $meta: { extensible: true } },
    },
  },
  行囊: {
    '耗尽金疮药': { 名称: '耗尽金疮药', 类别: '丹药', 品阶: '寻常', 数量: 0, 效用: '已用尽' },
    '空位物': null,
    '常备干粮': { 名称: '常备干粮', 类别: '杂物', 品阶: '寻常', 数量: 2, 效用: '干粮' },
  },
  人物: {
    '李雾月': { 在场: 'false', 身份已揭晓: 'false', 性别: '女', 年龄: 18, 生死: '已死', 境界: { 境: 0, 阶段: '无' }, 好感: 10 },
    '素月大夫': { 心声: '旧念尚存。' },
  },
  江湖: {
    天下大势: '承平暗涌',
    日程: [],
    剧情线: {
      当前: '', 已触发: [], 已完成: [],
      结局记录: { $meta: { extensible: true }, '玉华血药劫': '查明' },
      节点状态: { $meta: { extensible: true } },
    },
  },
});
assert.strictEqual(v405Check.主角.武学.招式['$meta'], undefined, '$meta must be stripped from 主角.武学.招式');
assert.strictEqual(v405Check.主角.武学.招式['试锋剑'].领悟度, '灵', '"心传·灵" must coerce to 灵, NOT 心');
assert.strictEqual(v405Check.江湖.剧情线.结局记录['$meta'], undefined, '$meta must be stripped from 结局记录');
assert.strictEqual(v405Check.江湖.剧情线.节点状态['$meta'], undefined, '$meta must be stripped from 节点状态');
assert.strictEqual(Object.prototype.hasOwnProperty.call(v405Check.行囊, '耗尽金疮药'), false, '数量 0 bag item must NOT resurrect');
assert.strictEqual(Object.prototype.hasOwnProperty.call(v405Check.行囊, '空位物'), false, 'null bag item must NOT resurrect');
assert.strictEqual(v405Check.人物['李雾月'].生死, '已死', 'Dead NPC merged with minimal phantom must stay 已死');
assert.strictEqual(v405Check.人物['李雾月'].年龄, 18, 'Under-20 NPC merged with age-less phantom must NOT age up to 20');
assert.strictEqual(v405Check.人物['李雾月'].境界.境, 0, 'Realm-0 NPC merged with realm-less phantom must NOT bump to 1');
assert.strictEqual(v405Check.人物['李雾月'].身份已揭晓, false, 'String "false" must coerce to boolean false');

// === v4.0.6 专项回归：45 条官方剧情线白名单 + 双名揭晓升真身 ===
assert.strictEqual(zodMod.OFFICIAL_STORYLINES.size, 45, 'OFFICIAL_STORYLINES must contain exactly 45 canonical storylines');
const plotAndReveal = schema.parse({
  ...JSON.parse(JSON.stringify(artDescParsed)),
  人物: {
    小雀: { 在场: true, 性别: '女', 年龄: 16, 身份: '九华山野酒鬼丫头', 势力: '独行', 生死: '存活', 境界: { 境: 0, 阶段: '无' }, 好感: 20, 身份已揭晓: false },
    公子阙: { 在场: false, 性别: '男', 年龄: 32, 身份: '面具名士', 势力: '独行', 生死: '存活', 境界: { 境: 6, 阶段: '稳固' }, 好感: 15, 身份已揭晓: false },
  },
  江湖: {
    天下大势: '承平暗涌',
    日程: [],
    剧情线: {
      当前: '云帆血夜',
      已触发: ['云帆血夜', '《玉华血药劫》', '剧情线_毒蛊天心', '玉华血药劫'],
      已完成: ['青灯醉狐录', '云帆血夜'],
      已计冷却线: ['云帆血夜', '青灯醉狐录'],
      结局记录: { 云帆血夜: '胡编结局', 玉华血药劫: '查明' },
      节点状态: { 云帆血夜: { 当前幕: '第一幕' }, 毒蛊天心: { 当前幕: '第二幕' } },
    },
  },
});
assert.strictEqual(plotAndReveal.江湖.剧情线.当前, '', 'Fabricated plot 云帆血夜 must silently wash to ""');
assert.deepStrictEqual(plotAndReveal.江湖.剧情线.已触发, ['玉华血药劫', '毒蛊天心'], '已触发 must normalize 《》/剧情线_ prefix, dedupe & drop fake plots');
assert.deepStrictEqual(plotAndReveal.江湖.剧情线.已完成, ['青灯醉狐录'], '已完成 must drop fake plots');
assert.deepStrictEqual(plotAndReveal.江湖.剧情线.已计冷却线, ['青灯醉狐录']);
assert.strictEqual(plotAndReveal.江湖.剧情线.结局记录['云帆血夜'], undefined);
assert.strictEqual(plotAndReveal.江湖.剧情线.结局记录['玉华血药劫'], '查明');
assert.strictEqual(plotAndReveal.江湖.剧情线.节点状态['云帆血夜'], undefined);
assert.ok(plotAndReveal.江湖.剧情线.节点状态['毒蛊天心']);
assert.strictEqual(Object.prototype.hasOwnProperty.call(plotAndReveal.人物, '小雀'), false, 'Single-key 小雀 must promote to 涂山小雀 after 青灯醉狐录 completes');
assert.strictEqual(plotAndReveal.人物['涂山小雀'].身份已揭晓, true);
assert.ok(Object.prototype.hasOwnProperty.call(plotAndReveal.人物, '公子阙'), 'Unfinished 龙首开面局 must keep 公子阙 masked');

// Legacy solo 涂山小雀 (no explicit 身份已揭晓 field, 好感>=40) must NOT downgrade back to 小雀
const legacySoloTushan = schema.parse({
  ...JSON.parse(JSON.stringify(artDescParsed)),
  人物: {
    涂山小雀: { 在场: true, 性别: '女', 年龄: 300, 身份: '涂山狐妖', 势力: '独行', 生死: '存活', 境界: { 境: 7, 阶段: '圆满' }, 好感: 50, 情谊: '无' },
  },
});
assert.ok(legacySoloTushan.人物['涂山小雀'], 'Legacy solo 涂山小雀 (好感>=40, missing 身份已揭晓) must stay 涂山小雀');
assert.strictEqual(Object.prototype.hasOwnProperty.call(legacySoloTushan.人物, '小雀'), false);
assert.strictEqual(legacySoloTushan.人物['涂山小雀'].身份已揭晓, true);

console.log('[PASS] test_zod_real_payload.js: full live-playtest <JSONPatch> (Zod v4 strict 2-arg z.record + multi-entry NPC 运劲与玄经/常用招式 dict + legacy single-object migration + composite gear guard + custom 身法/秘艺 路数 + dual-identity merge & alias phantom healing + v4.0.5 $meta/dead-guard/bool/prof/bag regressions + v4.0.6 official plot whitelist & dual-identity reveal + combat dedup + combat engines) validated cleanly with ZERO ZOD errors!');
