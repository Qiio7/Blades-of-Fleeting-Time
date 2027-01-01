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

