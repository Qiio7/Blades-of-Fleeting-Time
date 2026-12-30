#!/usr/bin/env python3
"""Build a standalone live interactive demo HTML (`build/正文丹青美化演示.html`)
running the real `src/frontend/hud_liunianxia.js` + real `story_scroll.html` + real
`data/人物立绘配置.json` (Cloudflare R2 `img.qiioseven7.kdns.fr`) so the user can
preview the Golden Combo (A 卷首人物条 + B1 对话首现小像 + C 初见水墨横幅/演武笺/情缘卷)
and R2 + NSFW secret-gallery unlock directly in any browser.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HUD_JS = ROOT / "src" / "frontend" / "hud_liunianxia.js"
STORY_HTML = ROOT / "src" / "frontend" / "cards" / "story_scroll.html"
PORTRAIT_CFG = ROOT / "data" / "人物立绘配置.json"
OUT_HTML = ROOT / "build" / "正文丹青美化演示.html"


def render_story_frame(body_html: str) -> str:
    tpl = STORY_HTML.read_text(encoding="utf-8")
    return tpl.replace("$1", body_html)


def main() -> None:
    hud_code = HUD_JS.read_text(encoding="utf-8")
    pcfg_raw = PORTRAIT_CFG.read_text(encoding="utf-8")
    hud_code = hud_code.replace("__DATA_PORTRAITS_JSON__", pcfg_raw)
    hud_code = hud_code.replace("/*__DJH_FW_LITE__*/null", "null")
    for art_tok in (
        "__ART_BLADE_COMBAT__", "__ART_BLADE_DOCK__", "__ART_FORGE_DARK__",
        "__ART_FORGE_XUAN__", "__ART_MAP_DAJING__", "__ART_SEAL_EMBLEM__",
        "__ART_SECT_FOUNDING__", "__ART_STORY_TREND__",
    ):
        hud_code = hud_code.replace(art_tok, "")
    hud_code = hud_code.replace("</script>", "<\\/script>")

    floor1 = render_story_frame(
        "<p>暮春细雨斜斜掠过玉华集青石长街，檐角垂落的水珠敲在茶棚油布上，沙沙作响。茶棚深处碳炉微红，一袭烟青大氅裹着月白道衫的女子正垂眸拢着铜手炉，鼻尖被山风吹得微粉。</p>"
        "<p>冰清颐懒洋洋抬起微垂的眼睫，扫了一眼门口滴水的斗笠，声音轻软却带着三分不容近身的凉意：<q>“外头雨势一时半刻停不了。若只是避雨，坐西边长凳便是；若是为了药行那批断供的三七而来，趁早别在贫道跟前绕弯子。”</q></p>"
        "<p>旁边炭火噼啪一响，柳青霜合上膝头泛黄的账册，纤指轻轻叩了两下铜算盘，嘴角噙着一抹精明笑意：<q>“师姐话糙理不糙。均州百草大药行压价压了整整两月，这位少侠既从真武山下来，总不会真是专程来玉华集喝碗粗茶的吧？”</q></p>"
        "<p>冰清颐不再多言，只把铜手炉往袖里又缩了半寸，淡淡道：<q>“天黑前若查不清樊口水路的暗船，咱们便各走各的路。”</q>（注意看：冰清颐本楼第二句台词不会重复插头像，保持长文清爽！）</p>"
    )

    floor2 = render_story_frame(
        "<p>三日后入夜，汴京慈宁宫暖阁内龙涎香袅袅浮动。灯影摇曳间，紫绸绣凤的长袍轻曳过金砖，崇宁太后李持盈倚在雕花紫檀榻上，指尖漫不经心转着半盏温热的安神茶。</p>"
        "<p>李持盈半阖细长凤目，唇角挑起一丝极淡的雍容笑意：<q>“哀家听闻你在襄州替玉真观办了桩极漂亮的差事。如今进了汴京，外戚与清流两头都在盯着你的落脚处，你倒是说说，今夜敢独闯慈宁宫偏阁，凭的是胆气，还是真带了能让哀家动心的筹码？”</q></p>"
        "<p>廊外竹影微动，一袭素白暗纹常服的戚梦洲按着素鞘长剑立于廊柱暗影里，冷眸静静掠过阁内烛火，声线清峭如秋水：<q>“太后娘娘，武成监的密折已递至御前。今夜这盏茶，还是莫让外人喝太久为好。”</q></p>"
        '<div class="dj-cb-card" style="padding:14px 16px;border-radius:3px;border:1px solid var(--dj-card-line,rgba(173,138,75,.38));background:var(--dj-card-bg,#f8f5ec);margin:16px 0;">'
        '<div style="font-size:11px;letter-spacing:.2em;color:var(--dj-card-red,#a9322c);margin-bottom:4px;">演武笺 · 廊下试锋</div>'
        '<div style="font-size:15px;font-weight:700;color:var(--dj-card-ink,#1b2429);margin-bottom:6px;">主角（六生·稳固） vs 戚梦洲（玄一·缁衣）</div>'
        '<div style="font-size:13px;color:var(--dj-card-soft,#37444b);">素鞘《静渊》未出半寸，仅以剑鞘轻点你腕脉三寸，真气凝而不发，三合即分高下。</div>'
        "</div>"
        '<div class="dj-bd-card" style="padding:14px 16px;border-radius:3px;border:1px solid var(--dj-card-line,rgba(173,138,75,.38));background:var(--dj-card-bg,#f8f5ec);margin:16px 0;">'
        '<div class="dj-bd-title" style="font-size:15px;font-weight:700;color:var(--dj-card-red,#a9322c);margin-bottom:4px;">情缘既定 · 李持盈（定情 · 好感 +165）</div>'
        '<div style="font-size:13px;color:var(--dj-card-soft,#37444b);">“这慈宁宫冷夜漫长，往后你若肯留一盏灯，哀家便许你半座皇城风雨无虞。”</div>'
        "</div>"
    )

    floor3 = render_story_frame(
        "<p>再回襄州雨廊时，冰清颐已在廊下候了半个时辰。因为前两楼她已经正式登场过，所以本楼不会重复弹出「初见丹青」大横幅，只在卷首保留克制的「本回人物」玉框小像条，以及她本楼首句台词左侧的近景小像。</p>"
        "<p>冰清颐递过一包油纸包好的驱寒姜糖，耳尖在灯笼暖光里微微泛红：<q>“顺路买的，别自作多情。再淋湿了染上风寒，药谷可没空替你煎第二副汤药。”</q></p>"
    )

    mock_stat = {
        "时序": {"年": 2, "月": 4, "日": 3, "时辰": "申", "刻": 6, "节气": "谷雨", "出生月": 3},
        "所在": {"州": "襄州", "具体地点": "均州·玉华集雨廊茶棚", "环境": "春雨微凉，檐水滴阶", "归属势力": "玉真观"},
        "主角": {
            "姓名": "戚南烛", "性别": "男", "年龄": 20, "出身": "真武山内门弟子",
            "先天特质": ["剑心澄明"], "势力": "真武", "职阶": "内门弟子", "营生": {},
            "银两": 42000, "气血": {"当前": 96, "上限": 100}, "真气": {"当前": 88, "上限": 100},
            "境界": {"境": 6, "阶段": "稳固", "运劲与玄经": "太和", "主修招式": "绕指柔剑"},
            "破境": {"下一目标": "六生·圆满", "目标条件": [], "已完成里程碑": []},
            "武学": {
                "运劲与玄经": {"太和": {"类别": "运劲", "领悟度": "灵", "特质": "气走两仪"}},
                "招式": {"绕指柔剑": {"流派": "剑", "传承": "脉传", "领悟度": "意", "耗气": 12, "路数": "以柔克刚", "配套同源": True}},
                "身法": {"游云纵": {"传承": "脉传", "领悟度": "灵", "耗气": 8, "专长": "脱身"}},
                "秘艺": {}
            },
            "悟机": {"当前": 12, "保底计数": 2},
            "伤势": [], "经脉": {"状态": "通畅"}, "生死": "存活",
            "名号与通缉": {"江湖名号": "汉水青锋", "声望": "小有名气", "通缉": {"等级": "无", "赏格": 0, "事由": ""}},
            "待报突破": [], "自建宗门": None,
        },
        "行囊": {},
        "交锋": {"是否交锋": False, "回合": 0, "参战方": [], "上场记录": None},
        "人物": {
            "李持盈": {
                "在场": True, "性别": "女", "年龄": 42, "身份": "大景崇宁太后", "势力": "大景皇室",
                "位置": "汴京·开封皇城·慈宁宫暖阁", "生死": "存活",
                "境界": {"境": 6, "阶段": "圆满"},
                "气血": {"当前": 100, "上限": 100}, "真气": {"当前": 100, "上限": 100},
                "运劲与玄经": {"紫河车": {"类别": "运劲", "领悟度": "意"}},
                "常用招式": {
                    "河洛素心掌": {"流派": "拳脚", "传承": "脉传", "领悟度": "意", "耗气": 12},
                    "凤钗点穴": {"流派": "奇门", "传承": "山传", "领悟度": "灵", "耗气": 7},
                },
                "手持兵刃": {"名称": "赤金凤首玉步摇", "品阶": "名器", "伤害修正": 4},
                "随身物": {}, "伤势": [], "客观关系": "两心相知", "好感": 165, "情谊": "定情",
                "心声": "这傻孩子连性命都肯押在哀家榻前，往后这慈宁宫冷夜，总算有个热乎人了。"
            },
            "冰清颐": {
                "在场": True, "性别": "女", "年龄": 23, "身份": "玉真观真传大师姐", "势力": "玉真观",
                "位置": "襄州·均州·玉华集雨廊茶棚", "生死": "存活",
                "境界": {"境": 6, "阶段": "稳固"},
                "气血": {"当前": 100, "上限": 100}, "真气": {"当前": 94, "上限": 100},
                "运劲与玄经": {"玉真冰心运劲": {"类别": "运劲", "领悟度": "灵"}},
                "常用招式": {
                    "雪霁绕云剑": {"流派": "剑", "传承": "脉传", "领悟度": "意", "耗气": 12},
                    "踏雪寻梅步": {"流派": "身法", "传承": "脉传", "领悟度": "灵", "耗气": 8},
                },
                "手持兵刃": {"名称": "软剑《雪霁》", "品阶": "名器", "伤害修正": 5},
                "随身物": {}, "伤势": [], "客观关系": "并肩查案", "好感": 48, "情谊": "无",
                "心声": "嘴上说顺路，其实绕了半条街才买到这家热的姜糖。"
            },
            "戚梦洲": {
                "在场": True, "性别": "女", "年龄": 29, "身份": "大景永宁长公主", "势力": "大景皇室",
                "位置": "汴京·永宁长公主府", "生死": "存活",
                "境界": {"境": 9, "阶段": "稳固"},
                "气血": {"当前": 100, "上限": 100}, "真气": {"当前": 100, "上限": 100},
                "运劲与玄经": {"紫微垣": {"类别": "玄经", "领悟度": "意"}},
                "常用招式": {
                    "静渊秋水剑": {"流派": "剑", "传承": "心传", "领悟度": "心", "耗气": 28},
                    "六合游身": {"流派": "身法", "传承": "脉传", "领悟度": "意", "耗气": 10},
                },
                "手持兵刃": {"名称": "长剑《静渊》", "品阶": "名器", "伤害修正": 6},
                "随身物": {}, "伤势": [], "客观关系": "暗中试探", "好感": 24, "情谊": "无",
                "心声": "根骨倒还端正，且看他面对慈宁宫那位时守不守得住本心。"
            },
            "柳青霜": {
                "在场": False, "性别": "女", "年龄": 24, "身份": "玉真观外务执事", "势力": "玉真观",
                "位置": "襄州·玉华集药市", "生死": "存活",
                "境界": {"境": 4, "阶段": "稳固"},
                "气血": {"当前": 100, "上限": 100}, "真气": {"当前": 100, "上限": 100},
                "运劲与玄经": {},
                "常用招式": {"青锋截脉剑": {"流派": "剑", "传承": "山传", "领悟度": "灵", "耗气": 6}},
                "手持兵刃": {"名称": "青钢细剑", "品阶": "精良", "伤害修正": 2},
                "随身物": {}, "伤势": [], "客观关系": "同道", "好感": 32, "情谊": "无",
                "心声": "药行的账早该翻一翻了。"
            },
        },
        "江湖": {
            "天下大势": "承平暗涌",
            "日程": [],
            "剧情线": {"当前": "玉华血药劫", "空闲计数": 0, "暂停自动接入": False, "上次结线日": -999, "已计冷却线": [], "已触发": ["玉华血药劫"], "已完成": [], "结局记录": {}, "节点状态": {}},
        },
        "牵挂与恩怨": {"当前牵挂": ["查明玉华集药行断供幕后"], "恩怨": {}},
    }

    html = f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>刀剑遣流年 · 正文丹青美化黄金组合演示（Cloudflare R2 实图）</title>
<style>
  body {{
    margin: 0;
    padding: 74px 16px 90px;
    background: #ece6d8;
    color: #1b2429;
    font-family: "Noto Serif SC", "Songti SC", serif;
    transition: background .25s ease;
  }}
  html[data-dj-tone="warm"] body {{ background: #e3d3b1; }}
  html[data-dj-tone="night"] body {{ background: #090d11; color: #e9e2d4; }}
  .demo-toolbar {{
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 9000;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    flex-wrap: wrap;
    padding: 10px 14px;
    background: rgba(249,246,238,.94);
    border-bottom: 1px solid rgba(173,138,75,.38);
    backdrop-filter: blur(10px);
    font-size: 12px;
  }}
  html[data-dj-tone="night"] .demo-toolbar {{
    background: rgba(14,20,25,.94);
    border-color: rgba(214,182,118,.28);
    color: #e9e2d4;
  }}
  .demo-grp {{ display: inline-flex; align-items: center; gap: 5px; }}
  .demo-lbl {{ font-size: 11px; opacity: .7; letter-spacing: .1em; }}
  .demo-btn {{
    appearance: none; cursor: pointer;
    padding: 4px 10px; border-radius: 3px;
    border: 1px solid rgba(173,138,75,.45);
    background: transparent; color: inherit;
    font-family: inherit; font-size: 12px;
  }}
  .demo-btn.on {{
    background: #2a5b60; color: #fff; border-color: #2a5b60;
  }}
  .demo-btn.red.on {{
    background: #a9322c; color: #fff; border-color: #a9322c;
  }}
  #chat {{
    max-width: 820px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }}
  .demo-floor-tag {{
    font-size: 11px;
    letter-spacing: .16em;
    color: #778186;
    margin: 6px 8px -10px;
  }}
  .demo-tip {{
    max-width: 820px;
    margin: 0 auto 14px;
    padding: 10px 14px;
    border-left: 3px solid #ad8a4b;
    background: rgba(173,138,75,.09);
    font-size: 12.5px;
    line-height: 1.7;
  }}
</style>
</head>
<body>
<div class="demo-toolbar">
  <span class="demo-grp"><span class="demo-lbl">皮肤</span>
    <button class="demo-btn on" data-demo-tone="paper">素雅宣纸</button>
    <button class="demo-btn" data-demo-tone="warm">暖黄古笺</button>
    <button class="demo-btn" data-demo-tone="night">玄墨夜读</button>
  </span>
  <span class="demo-grp"><span class="demo-lbl">正文丹青</span>
    <button class="demo-btn on" data-demo-art="full">完整（A+B1+C）</button>
    <button class="demo-btn" data-demo-art="header">仅卷首小像</button>
    <button class="demo-btn" data-demo-art="off">纯文字</button>
  </span>
  <span class="demo-grp"><span class="demo-lbl">秘卷开关</span>
    <button class="demo-btn red" id="demoNsfwToggle">私密秘卷：已隐藏（点此体验李持盈 7 幅秘卷）</button>
  </span>
</div>

<div class="demo-tip">
  <b>操作指引（全图直连 Cloudflare R2 <code>img.qiioseven7.kdns.fr</code>）：</b>
  1）点击任意 <b>卷首人物小像</b>、<b>初见水墨横幅</b>、<b>段落对话小像</b>、<b>演武笺/情缘卷立绘</b> 或右侧 <b>在场团扇</b>，皆可弹 832×1216 全屏赏画并点击换画；
  2）李持盈在本演示中已预设 <b>定情 · 好感 +165</b>，打开上方「私密秘卷」后再点李持盈头像，即可看到朱红 <b>秘卷 (7) ↔ 常卷</b> 独立切换；冰清颐（好感 +48）则展示 <b>秘卷未启</b> 提示；
  3）下方右下角仍保留真实「流年匣」与「风物志」按钮，可直接点开看多招式 NPC 档案！
</div>

<div id="chat">
  <div class="demo-floor-tag">第 1 楼 · 襄州玉华集雨廊（演示：冰清颐初见水墨大横幅 + 卷首本回人物条 + 冰清颐/柳青霜对话首现小像，第二句不刷屏）</div>
  <div class="mes"><div class="mes_text">{floor1}</div></div>

  <div class="demo-floor-tag">第 2 楼 · 汴京慈宁宫暖阁（演示：李持盈初见水墨大横幅 + 对话小像 + 演武笺戚梦洲立绘 + 情缘卷李持盈立绘）</div>
  <div class="mes"><div class="mes_text">{floor2}</div></div>

  <div class="demo-floor-tag">第 3 楼 · 襄州雨廊重逢（演示：已登过场的冰清颐不再重复弹初见横幅，只留卷首人物条 + 首句对话小像）</div>
  <div class="mes"><div class="mes_text">{floor3}</div></div>
</div>

<script>
// Minimal SillyTavern mock so real hud_liunianxia.js boots cleanly in standalone browser
window.__DJQLN_DEMO_STATE__ = {json.dumps(mock_stat, ensure_ascii=False)};
window.getVariables = async () => ({{ stat_data: window.__DJQLN_DEMO_STATE__ }});
window.replaceVariables = async (v) => {{ if (v && v.stat_data) window.__DJQLN_DEMO_STATE__ = v.stat_data; }};
window.eventOn = () => {{}};
window.eventRemoveListener = () => {{}};
window.tavern_events = {{ MESSAGE_RECEIVED: 'm', MESSAGE_EDITED: 'e', CHAT_CHANGED: 'c' }};
window.SillyTavern = {{ getContext: () => ({{ chatId: 'demo-story-art', chat: [] }}) }};
</script>
<script>
{hud_code}
</script>
<script>
(function bindDemoToolbar() {{
  let curTone = document.documentElement.getAttribute('data-dj-tone') || 'paper';
  let curArt = 'full';
  let curNsfw = false;
  try {{ curArt = localStorage.getItem('djqln_story_art_mode') || 'full'; }} catch (_) {{}}
  try {{ curNsfw = localStorage.getItem('djqln_nsfw_enabled') === '1'; }} catch (_) {{}}

  function syncBtns() {{
    document.querySelectorAll('[data-demo-tone]').forEach(b => b.classList.toggle('on', b.dataset.demoTone === curTone));
    document.querySelectorAll('[data-demo-art]').forEach(b => b.classList.toggle('on', b.dataset.demoArt === curArt));
    const nb = document.getElementById('demoNsfwToggle');
    if (nb) {{
      nb.classList.toggle('on', curNsfw);
      nb.textContent = curNsfw ? '私密秘卷：已开启（点李持盈看秘卷）' : '私密秘卷：已隐藏（点此体验李持盈 7 幅秘卷）';
    }}
  }}
  document.querySelectorAll('[data-demo-tone]').forEach(b => b.addEventListener('click', () => {{
    curTone = b.dataset.demoTone;
    if (window.__DJQLN_HUD_LIFECYCLE__ && window.__DJQLN_HUD_LIFECYCLE__.setPref) {{
      window.__DJQLN_HUD_LIFECYCLE__.setPref('storyTone', curTone);
    }}
    syncBtns();
  }}));
  document.querySelectorAll('[data-demo-art]').forEach(b => b.addEventListener('click', () => {{
    curArt = b.dataset.demoArt;
    if (window.__DJQLN_HUD_LIFECYCLE__ && window.__DJQLN_HUD_LIFECYCLE__.setPref) {{
      window.__DJQLN_HUD_LIFECYCLE__.setPref('storyArtMode', curArt);
    }}
    syncBtns();
  }}));
  const nb = document.getElementById('demoNsfwToggle');
  if (nb) nb.addEventListener('click', () => {{
    curNsfw = !curNsfw;
    if (window.__DJQLN_HUD_LIFECYCLE__ && window.__DJQLN_HUD_LIFECYCLE__.setPref) {{
      window.__DJQLN_HUD_LIFECYCLE__.setPref('nsfwEnabled', curNsfw);
    }}
    syncBtns();
  }});
  syncBtns();
}})();
</script>
</body>
</html>
"""
    OUT_HTML.write_text(html, encoding="utf-8")
    print(f"[PASS] Built {OUT_HTML} ({OUT_HTML.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
