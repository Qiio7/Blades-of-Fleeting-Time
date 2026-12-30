#!/usr/bin/env python3
"""
Build the dedicated 《刀剑遣流年》 SillyTavern preset based on the authorized 261130.json template.
- Never mutates the original 261130.json.
- Injects `⚔️ 思维链·刀剑遣流年专项` at the top of `━━ 思维链（互斥·必选）━━` (enabled=True), disabling `thinking_chain_universal`.
- Patches `绘梨衣的故事本` panel script inside the built preset so:
  1) `COT_DESC` includes `thinking_chain_djqln` subtitle description.
  2) `CARD_COT` maps `/刀剑遣流年|大景/i` -> `thinking_chain_djqln` (so auto-CoT locks onto our CoT instead of reverting to universal!).
  3) `THEME_CSS` (`--erii-*` light & dark tokens) is unified to 《刀剑遣流年》 Song-dynasty celadon / rice-paper / antique-gold / cinnabar aesthetic.
- Switches default Game Mode to `普通` (`opt_game_mode_normal`; players can opt into `opt_game_mode_hard` manually) and disables `绘梨衣·悄悄话` (`erii_companion`) by default.
- Injects 7 original 《刀剑遣流年》 wuxia styles at the top of `sec_style` (`opt_style_djqln_07` 素笺古韵 default ON, disabling `opt_style_jiangnan`).
- Injects `⚔️ 时空页眉·大景历` right next to `scene_card_fmt` (enabled=True), disabling Gregorian `scene_card_fmt`.
- Disables preset's `[12]/[13] ✿ 时空页眉` display regexes so they never collide with the card's `[美化]大景时空页眉`, and reskins all remaining preset beautification regexes (`草稿本`、`灵光小剧场`、`备忘`、`与此同时`、`悄悄话`、`paper`、`选项栏`及 7 个流式态) to 《刀剑遣流年》宋韵青瓷宣纸配色。
- Outputs `build/绘绘遣流年_v{FILE_VERSION}.json`.
"""
import copy
import json
from pathlib import Path

PRESET_VERSION = "3.1.1"
FILE_VERSION = "3.1.1"
ROOT = Path(__file__).resolve().parent.parent
BASE_PRESET = ROOT / "261130.json"
PRESET_SRC_DIR = ROOT / "Source" / "Preset"
COT_SRC = PRESET_SRC_DIR / "思维链_刀剑遣流年专项.txt"
SCENE_SRC = PRESET_SRC_DIR / "时空页眉_大景历.txt"
TAIL_4NC_SRC = PRESET_SRC_DIR / "tail_native_reasoning_4nc.txt"
COT_4N_FAST_SRC = PRESET_SRC_DIR / "cot_skeleton_4n_fast.txt"
JB_REGISTER_V21_SRC = PRESET_SRC_DIR / "jb_register_v21.txt"
DELIVERY_BOX_SRC = PRESET_SRC_DIR / "delivery_box_protocol.txt"
HUMAN_TOUCH_V21_SRC = PRESET_SRC_DIR / "opt_human_touch_v21.txt"
ANTI_CLICHE_V21_SRC = PRESET_SRC_DIR / "anti_cliche_v21.txt"
KILL_4N_MECH_SRC = PRESET_SRC_DIR / "kill_4n_mech.txt"
CRAFT_OBJECTS_SRC = PRESET_SRC_DIR / "craft_objects.txt"
SCRIPT_CTX_ENGINE_SRC = PRESET_SRC_DIR / "script_memo_shield_pad.js"
SCRIPT_DELIVERY_SRC = PRESET_SRC_DIR / "script_auto_continue_delivery.js"
STYLE_DIR = PRESET_SRC_DIR / "styles"
OUT_PRESET = ROOT / "build" / f"绘绘遣流年_v{FILE_VERSION}.json"

COT_ID = "thinking_chain_djqln"
SCENE_ID = "scene_card_fmt_djqln"
TAIL_4NC_ID = "djqln_tail_native_reasoning"
SEC_DRAFT_MODE_ID = "sec_draft_mode"
COT_4N_FAST_ID = "djqln_cot_4n_fast"
PAD_3K_ID = "djqln_pad_3k"
PAD_6K_ID = "djqln_pad_6k"
AUTO_CONTINUE_ID = "djqln_auto_continue"
MEMO_RELAY_ID = "djqln_memo_relay"
SHIELD_400_ID = "djqln_shield_400"
DELIVERY_BOX_ID = "djqln_delivery_box"
KILL_4N_MECH_ID = "djqln_kill_4n_mech"
CRAFT_OBJECTS_ID = "djqln_craft_objects"

SELFCHECK_BRACKET_REGEX = {
    "id": "djqln-clean-selfcheck-brackets-v21",
    "scriptName": "🧹 兜底清理·自纠与审查括号",
    "disabled": False,
    "runOnEdit": True,
    "findRegex": (
        r"/[（(]\s*(?:"
        r"注[:：]\s*(?:此处)?(?:避开|规避|改用|不用|防|核对|字数|禁词)[^（）()\n]{0,40}"
        r"|(?:已)?(?:避开|规避|跳过|删去|替换)(?:了)?(?:禁词|八股|套话|敏感词|受限词|模板)[^（）()\n]{0,40}"
        r"|改用[^（）()\n]{1,18}代替[^（）()\n]{1,18}"
        r"|(?:自检|核对字数|此处不写|此处避开)[^（）()\n]{0,40}"
        r"|(?:self[- ]?check|avoid(?:ing)?\s+(?:clich[eé]|banned|word)|note\s*:\s*avoid|word[- ]?check|draft(?:ing)?\s+note)\b[^（）()\n]{0,80}"
        r")\s*[）)]/gi"
    ),
    "trimStrings": [],
    "replaceString": "",
    "placement": [2],
    "substituteRegex": 0,
    "minDepth": None,
    "maxDepth": None,
    "markdownOnly": True,
    "promptOnly": True,
}

CONTINUE_NUDGE_V21 = (
    "[续写：直接从上一条回复被截断的最后一个字接笔，不复述、不总结、不重新开头；"
    "严格承接当前未闭合标签：若停在未闭合的 <erii_draft> 内，简短收完当前步并单独一行闭合 </erii_draft>，"
    "再依次输出后续页眉、<content>...</content> 及尾块；若已闭合 </erii_draft> 尚未开 <content>，"
    "立即按清单补全页眉并开启 <content>...</content>；若已在 <content> 内，直接无缝续写正文并闭合 </content>，"
    "再补全剩余必要区块与末尾完成印记。]"
)

V21_CHANGELOG_ENTRY = (
    "- 2026-12-15（v2.1.0 · 4N/4C 原创适配版）：\n"
    "  · 顶层参数切至 4N/4C 强推理基线：reasoning_effort=high、temperature=1、repetition_penalty=1、openai_max_tokens=65536、squash_system_messages=false。\n"
    "  · 新增「🦆 尾部·4N / 4C 原生思考（system 尾·推荐）」（默认开，零伪 <think>、零 assistant 预填），悬浮窗自动识别优先匹配 Neon/Carbon/Gemini-4 与高思考模式。\n"
    "  · 新增「━━ 草稿模式（互斥·必选）━━」：标准四步（4C/通用，默认开）与「⚡ 草稿·4N 实拍快笺（去审计防偷懒）」一键切换。\n"
    "  · 封死「底册·在场与年岁」里的停笔/换场退路句，补充中英双语成年基准与参数解耦。\n"
    "  · 专治 4N 文笔僵硬与活人感弱：增强「🪀 活人感·角色是人」（活人摩擦与 1～3 句短锋插话）、升级「🗡 杀八股·基础」（整词匹配+一遍成稿防自纠）、新增「🧹 杀·4N 机械腔（建议 4N 开）」与「🌿 笔法·器物与留痕（建议开）」；4N 原生思考控长 150～300 字、快笺加入跨轮暗自纠偏与禁 130 字肥段，并新增「🧹 兜底清理·自纠与审查括号」正则。\n"
    "  · 新增原创「☁️ 卷前漫谈·轻垫 3K / 深垫 6K」（《水母、旧卡带与雨天窗玻璃》完全无关云里雾里闲聊，严格 user↔assistant 交替，固定文本 100% 吃满前缀缓存，默认开 3K）。\n"
    "  · 新增两份原创独立酒馆脚本：①「🪶 绘梨衣·卷前漫谈与备忘遮屏」（近 6 楼全文+远楼备忘接力、400 急救遮屏过关）；②「📜 绘梨衣·断墨续笔与交稿匣」（缺标签自动续写最多 2 次 + 原生 registerFunctionTool 交稿匣防截断，默认关按需开）。\n"
    "- 2026-12-17（v2.5.0 · 同步《刀剑遣流年》v2.5.0 里程碑版）：\n"
    "  · 与《刀剑遣流年_v2.5.0.json》同步定版（41 卷重构剧情线、全阶段硬境界门槛与 14 日冷却、朝廷玄三格局、121 角色丹青与 9 卷玩家版《流年风物志》）。\n"
    "- 2026-12-20（v2.7.0 · 宋韵剧场正文美化 + R2 云端丹青 + NPC 多招式架构升级）：\n"
    "  · 同步《刀剑遣流年_v2.7.0.json》：入世档案迁入角色卡世界书彻底兼容记忆插件、NPC 运劲/招式升级多槽位字典、852 幅新丹青上 Cloudflare R2 + 119 位 280×280 抗锯齿半胸像、宋韵剧场对白卡（八大宋画国色 + 方案 A 续言对齐）与双页签极简阅读设置。\n"
    "- 2026-12-22（v3.0.0 · 十二州江湖大成版）：\n"
    "  · 思维链深度去重精简（1,368 字，零格式复读、零破境条文抄写）、预设两段原创脚本统一升级至 v3.0.0、卡内备用思维链默认关闭；\n"
    "  · 同步《刀剑遣流年_v3.0.0.json》786 条世界书：全库 480+ 门玄经/运劲/招式雅化重构（玄经运劲写意、招式长短错落）与 2 字绿灯防误触保护、十全《山海异兽录》（螭吻黑猫等四兽日常微相 + 全异兽灵犀传念）、21 份日程与动态榜单回响、流年匣宋版书刻重构（研武星轨排布、赏画底舱去折行、坊市暗市/良驹异兽养护与发话前一键撤回）。\n"
    "- 2026-12-22（v3.1.0 · 先天命格 + 十三境战力重制 + 暖墨流年匣视觉定版）：\n"
    "  · 同步《刀剑遣流年_v3.1.0.json》：十三境非线性战力公式全面重制、独立「演武」一级页签（单挑对决 + 多人群战合围与场地衰减）、46 条四色「先天命格」7 点掷签系统与老档一次性补录、暖玄黑暗色卡片精调、流年匣五页鎏金降噪与竖排宋版秘籍预览卡、MVU 变量极限瘦身与 <offstage_npc_cards> 独立投影。\n"
    "- 2026-12-27（v3.1.1 · 断墨续笔抗 MVU 抢跑修复）：\n"
    "  · 修复「断墨续笔」续写 API 调用失效（改用官方 ctx.generate('continue', { automatic_trigger: true }) 并补齐兜底链）；彻底隔离 dryRun 与 MVU 额外模型 quiet 生成，支持后台解析完成后自动补发续写，并加固开关探测与截断检测（含 <scene_card> 与 <UpdateVariable> 3100ms 节流避让）。"
)

DJQLN_STYLES = [
    ("opt_style_djqln_07", "🪶 文风·大景·素笺古韵（古白文韵）", "style_djqln_07_sujian.txt", True),
    ("opt_style_djqln_01", "📜 文风·大景·青瓷孤锋（宋韵雅白）", "style_djqln_01_qingci.txt", False),
    ("opt_style_djqln_02", "🩸 文风·大景·血色世情（明清俚俗）", "style_djqln_02_xuese.txt", False),
    ("opt_style_djqln_03", "🏮 文风·大景·瓦市茶烟（宋元话本）", "style_djqln_03_washi.txt", False),
    ("opt_style_djqln_04", "⚔️ 文风·大景·冷雨江湖（简净硬派）", "style_djqln_04_lengyu.txt", False),
    ("opt_style_djqln_05", "🏔️ 文风·大景·山河卷轴（史笔苍茫）", "style_djqln_05_shanhe.txt", False),
    ("opt_style_djqln_06", "🌙 文风·大景·红袖暖灯（工笔幽微）", "style_djqln_06_hongxiu.txt", False),
]

COT_SUBTITLE = (
    f"刀剑遣流年 v{PRESET_VERSION}：区分实做与转述、已结算回执与参考，"
    "按需判定，单份变量更新不复扣"
)

# ── Song-dynasty celadon / rice-paper / antique-gold / cinnabar CSS token blocks ──
OLD_ERII_THEME_LIGHT = (
    "html[data-erii-theme]{--erii-paper:#ffffff;--erii-paper-2:#fdeaf0;--erii-ink:#4d3640;"
    "--erii-ink-2:#6d5560;--erii-ink-soft:#a88894;--erii-line:#f3c9d5;--erii-accent:#e8799a;"
    "--erii-accent-2:#c2557a;--erii-accent-soft:rgba(232,121,154,.10);--erii-pink:#f4a9bf;"
    "--erii-pink-soft:#fbd9e3;--erii-gold:#c9a36a;--erii-shadow:0 8px 24px rgba(216,110,145,.12);"
    "--erii-rule:#fdeaf0;--erii-note:#fff6dc;--erii-note-ink:#4d3640;--erii-on-accent:#ffffff;"
    "--erii-tape:repeating-linear-gradient(45deg,#f7b7c8 0 7px,#fbd3de 7px 14px);"
    '--erii-font-title:"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif}'
)
NEW_ERII_THEME_LIGHT = (
    "html[data-erii-theme]{--erii-paper:#f6f2e8;--erii-paper-2:#ece5d4;--erii-ink:#1a242b;"
    "--erii-ink-2:#3d4a52;--erii-ink-soft:#747f84;--erii-line:rgba(184,148,79,.36);--erii-accent:#2f5e62;"
    "--erii-accent-2:#a5342e;--erii-accent-soft:rgba(47,94,98,.09);--erii-pink:#b8944f;"
    "--erii-pink-soft:rgba(184,148,79,.22);--erii-gold:#b8944f;--erii-shadow:0 8px 24px rgba(18,29,36,.10);"
    "--erii-rule:rgba(184,148,79,.20);--erii-note:#f2e8cf;--erii-note-ink:#261d12;--erii-on-accent:#f6f2e8;"
    "--erii-tape:repeating-linear-gradient(45deg,rgba(47,94,98,.38) 0 7px,rgba(184,148,79,.28) 7px 14px);"
    '--erii-font-title:"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif}'
)

OLD_ERII_THEME_DARK = (
    'html[data-erii-theme="night"]{--erii-paper:#241a22;--erii-paper-2:#33212c;--erii-ink:#f3e6eb;'
    "--erii-ink-2:#d9c5ce;--erii-ink-soft:#b199a4;--erii-line:rgba(244,169,191,.26);--erii-accent:#f59ab6;"
    "--erii-accent-2:#ffbdd0;--erii-accent-soft:rgba(245,154,182,.13);--erii-pink:#f4a9bf;"
    "--erii-pink-soft:rgba(245,154,182,.24);--erii-gold:#e0c391;--erii-shadow:0 10px 28px rgba(0,0,0,.45);"
    "--erii-rule:rgba(244,169,191,.10);--erii-note:#3b3026;--erii-note-ink:#f4e8d4;--erii-on-accent:#2a1a22;"
    "--erii-tape:repeating-linear-gradient(45deg,rgba(245,154,182,.75) 0 7px,rgba(245,154,182,.45) 7px 14px)}"
)
NEW_ERII_THEME_DARK = (
    'html[data-erii-theme="night"]{--erii-paper:#151c22;--erii-paper-2:#1c262e;--erii-ink:#ebe4d6;'
    "--erii-ink-2:#c4beb2;--erii-ink-soft:#838e94;--erii-line:rgba(210,174,105,.28);--erii-accent:#72b4b6;"
    "--erii-accent-2:#da6b63;--erii-accent-soft:rgba(114,180,182,.14);--erii-pink:#d2ae69;"
    "--erii-pink-soft:rgba(210,174,105,.22);--erii-gold:#d2ae69;--erii-shadow:0 10px 28px rgba(0,0,0,.48);"
    "--erii-rule:rgba(210,174,105,.14);--erii-note:#232018;--erii-note-ink:#ece3cf;--erii-on-accent:#121a20;"
    "--erii-tape:repeating-linear-gradient(45deg,rgba(114,180,182,.45) 0 7px,rgba(210,174,105,.32) 7px 14px)}"
)

OLD_FB_LIGHT = (
    "--fb-paper:#ffffff;--fb-paper-2:#fdeaf0;--fb-ink:#4d3640;--fb-ink-2:#6d5560;"
    "--fb-ink-soft:#a88894;--fb-line:#f3c9d5;--fb-accent:#e8799a;--fb-accent-2:#c2557a;"
    "--fb-accent-soft:rgba(232,121,154,.10);--fb-pink:#f4a9bf;--fb-pink-soft:#fbd9e3;"
    "--fb-gold:#c9a36a;--fb-shadow:0 8px 24px rgba(216,110,145,.12);--fb-rule:#fdeaf0;"
    "--fb-note:#fff6dc;--fb-note-ink:#4d3640;--fb-on-accent:#ffffff;"
    "--fb-tape:repeating-linear-gradient(45deg,#f7b7c8 0 7px,#fbd3de 7px 14px)"
)
NEW_FB_LIGHT = (
    "--fb-paper:#f6f2e8;--fb-paper-2:#ece5d4;--fb-ink:#1a242b;--fb-ink-2:#3d4a52;"
    "--fb-ink-soft:#747f84;--fb-line:rgba(184,148,79,.36);--fb-accent:#2f5e62;--fb-accent-2:#a5342e;"
    "--fb-accent-soft:rgba(47,94,98,.09);--fb-pink:#b8944f;--fb-pink-soft:rgba(184,148,79,.22);"
    "--fb-gold:#b8944f;--fb-shadow:0 8px 24px rgba(18,29,36,.10);--fb-rule:rgba(184,148,79,.20);"
    "--fb-note:#f2e8cf;--fb-note-ink:#261d12;--fb-on-accent:#f6f2e8;"
    "--fb-tape:repeating-linear-gradient(45deg,rgba(47,94,98,.38) 0 7px,rgba(184,148,79,.28) 7px 14px)"
)

OLD_FB_DARK = (
    "--fb-paper:#241a22;--fb-paper-2:#33212c;--fb-ink:#f3e6eb;--fb-ink-2:#d9c5ce;"
    "--fb-ink-soft:#b199a4;--fb-line:rgba(244,169,191,.26);--fb-accent:#f59ab6;--fb-accent-2:#ffbdd0;"
    "--fb-accent-soft:rgba(245,154,182,.13);--fb-pink:#f4a9bf;--fb-pink-soft:rgba(245,154,182,.24);"
    "--fb-gold:#e0c391;--fb-shadow:0 10px 28px rgba(0,0,0,.45);--fb-rule:rgba(244,169,191,.10);"
    "--fb-note:#3b3026;--fb-note-ink:#f4e8d4;--fb-on-accent:#2a1a22;"
    "--fb-tape:repeating-linear-gradient(45deg,rgba(245,154,182,.75) 0 7px,rgba(245,154,182,.45) 7px 14px)"
)
NEW_FB_DARK = (
    "--fb-paper:#151c22;--fb-paper-2:#1c262e;--fb-ink:#ebe4d6;--fb-ink-2:#c4beb2;"
    "--fb-ink-soft:#838e94;--fb-line:rgba(210,174,105,.28);--fb-accent:#72b4b6;--fb-accent-2:#da6b63;"
    "--fb-accent-soft:rgba(114,180,182,.14);--fb-pink:#d2ae69;--fb-pink-soft:rgba(210,174,105,.22);"
    "--fb-gold:#d2ae69;--fb-shadow:0 10px 28px rgba(0,0,0,.48);--fb-rule:rgba(210,174,105,.14);"
    "--fb-note:#232018;--fb-note-ink:#ece3cf;--fb-on-accent:#121a20;"
    "--fb-tape:repeating-linear-gradient(45deg,rgba(114,180,182,.45) 0 7px,rgba(210,174,105,.32) 7px 14px)"
)

OLD_OPT_LIGHT = (
    "--paper:#ffffff;--paper2:#fdeaf0;--ink:#4d3640;--soft:#a88894;--line:#f3c9d5;"
    "--acc:#e8799a;--acc2:#c2557a;--accs:rgba(232,121,154,.10);--pink:#f4a9bf;"
    "--pinks:#fbd9e3;--gold:#c9a36a;--shadow:0 8px 24px rgba(216,110,145,.12);--onacc:#ffffff"
)
NEW_OPT_LIGHT = (
    "--paper:#f6f2e8;--paper2:#ece5d4;--ink:#1a242b;--soft:#747f84;--line:rgba(184,148,79,.36);"
    "--acc:#2f5e62;--acc2:#a5342e;--accs:rgba(47,94,98,.09);--pink:#b8944f;"
    "--pinks:rgba(184,148,79,.22);--gold:#b8944f;--shadow:0 8px 24px rgba(18,29,36,.10);--onacc:#f6f2e8"
)

OLD_OPT_DARK = (
    "--paper:#241a22;--paper2:#33212c;--ink:#f3e6eb;--soft:#b199a4;--line:rgba(244,169,191,.26);"
    "--acc:#f59ab6;--acc2:#ffbdd0;--accs:rgba(245,154,182,.13);--pink:#f4a9bf;"
    "--pinks:rgba(245,154,182,.24);--gold:#e0c391;--shadow:0 10px 28px rgba(0,0,0,.45);--onacc:#2a1a22"
)
NEW_OPT_DARK = (
    "--paper:#151c22;--paper2:#1c262e;--ink:#ebe4d6;--soft:#838e94;--line:rgba(210,174,105,.28);"
    "--acc:#72b4b6;--acc2:#da6b63;--accs:rgba(114,180,182,.14);--pink:#d2ae69;"
    "--pinks:rgba(210,174,105,.22);--gold:#d2ae69;--shadow:0 10px 28px rgba(0,0,0,.48);--onacc:#121a20"
)

OLD_PAPER_ROOT = (
    "--paper:#ffffff;--ink:#4d3640;--soft:#a88894;--line:#f3c9d5;--acc:#c2557a;"
    "--pink:#f4a9bf;--gold:#c9a36a;--rule:#f8dfe6;"
)
NEW_PAPER_ROOT = (
    "--paper:#f6f2e8;--ink:#1a242b;--soft:#747f84;--line:rgba(184,148,79,.38);--acc:#a5342e;"
    "--pink:#2f5e62;--gold:#b8944f;--rule:rgba(184,148,79,.22);"
)


def make_prompt(identifier: str, name: str, content: str, enabled: bool = True, role: str = "system") -> dict:
    return {
        "identifier": identifier,
        "name": name,
        "system_prompt": False,
        "enabled": enabled,
        "marker": False,
        "role": role,
        "content": content.strip() if content else "",
        "injection_position": 0,
        "injection_depth": 4,
        "injection_order": 100,
        "forbid_overrides": False,
    }


def make_th_script(script_id: str, name: str, content: str, info: str, enabled: bool = True) -> dict:
    return {
        "type": "script",
        "enabled": enabled,
        "name": name,
        "id": script_id,
        "content": content,
        "info": info,
        "button": {
            "enabled": True,
            "buttons": [],
        },
        "data": {},
        "export_with": {
            "data": True,
            "button": True,
        },
    }


def reskin_regex_string(s: str) -> str:
    """Reskin Erii sakura-pink preset regex CSS to 《刀剑遣流年》 Song-dynasty celadon/rice-paper palette."""
    out = s
    out = out.replace(OLD_FB_LIGHT, NEW_FB_LIGHT)
    out = out.replace(OLD_FB_DARK, NEW_FB_DARK)
    out = out.replace(OLD_OPT_LIGHT, NEW_OPT_LIGHT)
    out = out.replace(OLD_OPT_DARK, NEW_OPT_DARK)
    out = out.replace(OLD_PAPER_ROOT, NEW_PAPER_ROOT)
    # Remaining sakura accents inside paper/options/details rules
    out = out.replace("rgba(216,110,145,.14)", "rgba(18,29,36,.11)")
    out = out.replace("rgba(216,110,145,.12)", "rgba(18,29,36,.10)")
    out = out.replace("rgba(232,121,154,.10)", "rgba(47,94,98,.09)")
    out = out.replace("rgba(244,169,191,.26)", "rgba(210,174,105,.28)")
    out = out.replace("rgba(244,169,191,.10)", "rgba(210,174,105,.14)")
    out = out.replace("rgba(245,154,182,.24)", "rgba(210,174,105,.22)")
    out = out.replace("rgba(245,154,182,.13)", "rgba(114,180,182,.14)")
    out = out.replace("#f8dfe6", "rgba(184,148,79,.22)")
    out = out.replace("#fdeaf0", "#ece5d4")
    out = out.replace("#f3c9d5", "rgba(184,148,79,.36)")
    out = out.replace("#e8799a", "#2f5e62")
    out = out.replace("#c2557a", "#a5342e")
    out = out.replace("#f4a9bf", "#b8944f")
    out = out.replace("#fbd9e3", "rgba(184,148,79,.22)")
    out = out.replace("#f59ab6", "#72b4b6")
    out = out.replace("#ffbdd0", "#da6b63")
    out = out.replace("#241a22", "#151c22")
    out = out.replace("#33212c", "#1c262e")
    out = out.replace("#2a1a22", "#121a20")
    out = out.replace("#4d3640", "#1a242b")
    out = out.replace("#6d5560", "#3d4a52")
    out = out.replace("#a88894", "#747f84")
    out = out.replace("#f3e6eb", "#ebe4d6")
    out = out.replace("#d9c5ce", "#c4beb2")
    out = out.replace("#b199a4", "#838e94")
    # Match Song-dynasty serif body typography & full-width editorial alignment inside preset cards
    out = out.replace(
        'font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif',
        'font-family:"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","PingFang SC",serif',
    )
    out = out.replace("max-width:min(720px,100%)", "max-width:100%")
    out = out.replace("max-width:min(720px,98%)", "max-width:100%")
    return out


def patch_storybook_script(script_text: str) -> str:
    """Patch `绘梨衣的故事本` inside the built preset for v2.1.0 4N/4C support, CoT lock, and Song-dynasty theme."""
    out = script_text

    # 1. Inject COT_DESC subtitle for thinking_chain_djqln
    cot_anchor = 'const COT_DESC = {\n      "thinking_chain_universal":'
    assert cot_anchor in out, "COT_DESC anchor not found in preset script!"
    cot_entry = f'const COT_DESC = {{\n      "{COT_ID}": "{COT_SUBTITLE}",\n      "thinking_chain_universal":'
    out = out.replace(cot_anchor, cot_entry, 1)

    # 2. Register 《刀剑遣流年》 in CARD_COT so auto-CoT selects thinking_chain_djqln instead of universal!
    card_cot_anchor = "const CARD_COT = [\n      [/斗罗/i,"
    assert card_cot_anchor in out, "CARD_COT anchor not found in preset script!"
    card_cot_entry = f'const CARD_COT = [\n      [/刀剑遣流年|大景/i, "{COT_ID}"],\n      [/斗罗/i,'
    out = out.replace(card_cot_anchor, card_cot_entry, 1)

    # 3. Register new 4N/4C native reasoning tail & update pickTail()
    tails_anchor = '      claude: "erii_greeting",'
    assert tails_anchor in out, "TAILS anchor not found in preset script!"
    out = out.replace(
        tails_anchor,
        f'      native_4nc: "{TAIL_4NC_ID}",\n      claude: "erii_greeting",',
        1,
    )

    pick_tail_old = (
        '    function pickTail({ src, model: m, effort }) {\n'
        '      const thinking = effort && effort !== "min";\n'
        '      const isClaude = src === "claude" || /claude/.test(m);\n'
        '      const isGemini = src === "makersuite" || src === "vertexai" || /gemini|gemma/.test(m);\n'
        '      const isDomestic = ["deepseek", "zai", "moonshot", "siliconflow", "minimax"].includes(src) || /deepseek|glm|kimi|qwen|minimax|doubao|hunyuan|ernie|spark|yi-|abab|step-|longcat|internlm/.test(m);\n'
        '      const isGpt = src === "openai" || src === "azure_openai" || /\\bgpt|^o[134]|openai/.test(m);\n'
        '      if (isClaude) return thinking ? TAILS.claude_think : TAILS.claude;\n'
        '      if (isGemini) return TAILS.gemini;\n'
        '      if (isDomestic) return TAILS.domestic;\n'
        '      if (isGpt) return TAILS.gemini;\n'
        '      return TAILS.claude;\n'
        '    }'
    )
    pick_tail_new = (
        '    function pickTail({ src, model: m, effort }) {\n'
        '      const thinking = !!effort && effort !== "min" && effort !== "none";\n'
        '      const is4NC = /neon|carbon|gemini[-_\\s]?4|gemini[-_\\s]?3|\\b4[nch]\\b/i.test(m);\n'
        '      const isClaude = src === "claude" || /claude/.test(m);\n'
        '      const isGemini = src === "makersuite" || src === "vertexai" || /gemini|gemma/.test(m);\n'
        '      const isDomestic = ["deepseek", "zai", "moonshot", "siliconflow", "minimax"].includes(src) || /deepseek|glm|kimi|qwen|minimax|doubao|hunyuan|ernie|spark|yi-|abab|step-|longcat|internlm/.test(m);\n'
        '      const isGpt = src === "openai" || src === "azure_openai" || /\\bgpt|^o[134]|openai/.test(m);\n'
        '      if (is4NC) return TAILS.native_4nc;\n'
        '      if (isGemini) return thinking ? TAILS.native_4nc : TAILS.gemini;\n'
        '      if (isClaude) return thinking ? TAILS.claude_think : TAILS.claude;\n'
        '      if (isDomestic) return TAILS.domestic;\n'
        '      if (isGpt) return thinking ? TAILS.native_4nc : TAILS.gemini;\n'
        '      return TAILS.native_4nc;\n'
        '    }'
    )
    assert pick_tail_old in out, "pickTail anchor not found in preset script!"
    out = out.replace(pick_tail_old, pick_tail_new, 1)

    # 4. Register 「草稿模式」 group in GROUP_PRIORITY, DEFAULT_OPEN, GROUP_ICONS
    gp_anchor = '"输出模式", "破限", "预填尾部", "思维链",'
    assert gp_anchor in out, "GROUP_PRIORITY anchor not found!"
    out = out.replace(gp_anchor, '"输出模式", "破限", "预填尾部", "草稿模式", "思维链",', 1)

    do_anchor = 'const DEFAULT_OPEN = new Set(["输出模式", "破限", "预填尾部", "思维链"]);'
    assert do_anchor in out, "DEFAULT_OPEN anchor not found!"
    out = out.replace(do_anchor, 'const DEFAULT_OPEN = new Set(["输出模式", "破限", "预填尾部", "草稿模式", "思维链"]);', 1)

    gi_anchor = '"预填尾部": "🦆", "思维链": "🧠",'
    assert gi_anchor in out, "GROUP_ICONS anchor not found!"
    out = out.replace(gi_anchor, '"预填尾部": "🦆", "草稿模式": "📝", "思维链": "🧠",', 1)

    # 5. Reskin THEME_CSS light & dark tokens to 《刀剑遣流年》 Song-dynasty palette
    assert OLD_ERII_THEME_LIGHT in out, "OLD_ERII_THEME_LIGHT anchor not found in preset script!"
    assert OLD_ERII_THEME_DARK in out, "OLD_ERII_THEME_DARK anchor not found in preset script!"
    out = out.replace(OLD_ERII_THEME_LIGHT, NEW_ERII_THEME_LIGHT, 1)
    out = out.replace(OLD_ERII_THEME_DARK, NEW_ERII_THEME_DARK, 1)

    # 6. Do not let MVU quiet / dryRun generations clear the manual "一键续写" alert banner
    gen_started_old = '    on("GENERATION_STARTED", clearUnfinished);'
    gen_started_new = '    on("GENERATION_STARTED", (type, _opts, dryRun) => { if (!dryRun && String(type || "").toLowerCase() !== "quiet") clearUnfinished(); });'
    assert gen_started_old in out, "GENERATION_STARTED clearUnfinished anchor not found in preset script!"
    out = out.replace(gen_started_old, gen_started_new, 1)

    return out


def main() -> None:
    if not BASE_PRESET.exists():
        raise FileNotFoundError(f"Base preset not found: {BASE_PRESET}")

    with BASE_PRESET.open("r", encoding="utf-8") as f:
        preset = json.load(f)

    data = copy.deepcopy(preset)
    cot_text = COT_SRC.read_text(encoding="utf-8").strip()
    scene_text = SCENE_SRC.read_text(encoding="utf-8").strip()
    tail_4nc_text = TAIL_4NC_SRC.read_text(encoding="utf-8").strip()
    cot_4n_fast_text = COT_4N_FAST_SRC.read_text(encoding="utf-8").strip()
    jb_register_v21_text = JB_REGISTER_V21_SRC.read_text(encoding="utf-8").strip()
    delivery_box_text = DELIVERY_BOX_SRC.read_text(encoding="utf-8").strip()
    human_touch_v21_text = HUMAN_TOUCH_V21_SRC.read_text(encoding="utf-8").strip()
    anti_cliche_v21_text = ANTI_CLICHE_V21_SRC.read_text(encoding="utf-8").strip()
    kill_4n_mech_text = KILL_4N_MECH_SRC.read_text(encoding="utf-8").strip()
    craft_objects_text = CRAFT_OBJECTS_SRC.read_text(encoding="utf-8").strip()
    script_ctx_engine_code = SCRIPT_CTX_ENGINE_SRC.read_text(encoding="utf-8")
    script_delivery_code = SCRIPT_DELIVERY_SRC.read_text(encoding="utf-8")

    # ── Top-level parameters tuned for 4N / 4C native reasoning models ──
    data["temperature"] = 1
    data["repetition_penalty"] = 1
    data["openai_max_tokens"] = 65536
    data["reasoning_effort"] = "high"
    data["verbosity"] = "auto"
    data["squash_system_messages"] = False
    data["use_sysprompt"] = False
    data["function_calling"] = True
    data["tool_call_recurse_limit"] = 20
    data["continue_nudge_prompt"] = CONTINUE_NUDGE_V21

    style_ids = [s[0] for s in DJQLN_STYLES]
    custom_ids = {
        COT_ID,
        SCENE_ID,
        TAIL_4NC_ID,
        SEC_DRAFT_MODE_ID,
        COT_4N_FAST_ID,
        PAD_3K_ID,
        PAD_6K_ID,
        AUTO_CONTINUE_ID,
        MEMO_RELAY_ID,
        SHIELD_400_ID,
        DELIVERY_BOX_ID,
        KILL_4N_MECH_ID,
        CRAFT_OBJECTS_ID,
        *style_ids,
    }

    prompts = [p for p in data.get("prompts", []) if p.get("identifier") not in custom_ids]

    # Flip defaults in prompts[]:
    # - CoT: disable thinking_chain_universal -> enable thinking_chain_djqln
    # - Scene header: disable scene_card_fmt -> enable scene_card_fmt_djqln
    # - Game mode: enable opt_game_mode_normal (普通), disable opt_game_mode_hard & all other game modes
    # - Companion whisper: disable erii_companion & opt_companion_time
    # - Style: disable opt_style_jiangnan -> enable opt_style_djqln_07 (素笺古韵)
    # - Tail: disable old erii_tail_gemini (fake <think>) -> enable djqln_tail_native_reasoning
    disable_ids = {
        "thinking_chain_universal",
        "scene_card_fmt",
        "opt_game_mode_hatred",
        "opt_game_mode_bite",
        "opt_game_mode_hard",
        "opt_game_mode_jiahao",
        "opt_game_mode_god",
        "erii_companion",
        "opt_companion_time",
        "opt_style_jiangnan",
        "erii_tail_gemini",
        "erii_greeting",
        "erii_tail_claude_think",
        "65148a8b-0ea5-4ed2-a207-1f74916ce09c",
        "erii_planning_start",
    }
    for p in prompts:
        ident = p.get("identifier")
        if ident in disable_ids:
            p["enabled"] = False
        elif ident == "opt_game_mode_normal":
            p["enabled"] = True
        elif ident == "erii_jb_register":
            p["content"] = jb_register_v21_text
        elif ident == "opt_human_touch":
            p["content"] = human_touch_v21_text
            p["enabled"] = True
        elif ident == "anti_cliche":
            p["content"] = anti_cliche_v21_text
            p["enabled"] = True
        elif ident == "erii_var_init":
            cur = p.get("content", "")
            prefix = "{{setvar::kill_4n_mech::}}{{setvar::craft_objects::}}"
            if prefix not in cur:
                p["content"] = prefix + cur
        elif ident == "writing_guidance":
            cur = p.get("content", "")
            assert "{{getvar::human_touch}}" in cur and "{{getvar::kill_base}}" in cur, "writing_guidance anchors missing!"
            if "{{getvar::craft_objects}}" not in cur:
                cur = cur.replace("{{getvar::human_touch}}", "{{getvar::human_touch}}\n{{getvar::craft_objects}}", 1)
            if "{{getvar::kill_4n_mech}}" not in cur:
                cur = cur.replace("{{getvar::kill_base}}", "{{getvar::kill_base}}\n{{getvar::kill_4n_mech}}", 1)
            p["content"] = cur
        elif ident == "cot_skeleton":
            p["name"] = "🧠 草稿·标准四步（4C / 通用）"
            p["enabled"] = True
        elif ident == "usage_notes":
            cur = p.get("content", "")
            if cur.endswith("}}"):
                p["content"] = cur[:-2].rstrip() + "\n" + V21_CHANGELOG_ENTRY + "\n}}"

    # Add custom prompts
    prompts.append(make_prompt(COT_ID, "⚔️ 思维链·刀剑遣流年专项", cot_text, enabled=True))
    prompts.append(make_prompt(SCENE_ID, "⚔️ 时空页眉·大景历", scene_text, enabled=True))
    prompts.append(make_prompt(TAIL_4NC_ID, "🦆 尾部·4N / 4C 原生思考（system 尾·推荐）", tail_4nc_text, enabled=True, role="system"))
    prompts.append(make_prompt(SEC_DRAFT_MODE_ID, "━━ 草稿模式（互斥·必选）━━", "", enabled=True))
    prompts.append(make_prompt(COT_4N_FAST_ID, "⚡ 草稿·4N 实拍快笺（去审计防偷懒）", cot_4n_fast_text, enabled=False))
    prompts.append(make_prompt(PAD_3K_ID, "☁️ 卷前漫谈·轻垫 3K（与下条二选一·固定缓存）", "{{setvar::djqln_pad_tier::3k}}{{trim}}", enabled=True))
    prompts.append(make_prompt(PAD_6K_ID, "☁️ 卷前漫谈·深垫 6K（与上条二选一·固定缓存）", "{{setvar::djqln_pad_tier::6k}}{{trim}}", enabled=False))
    prompts.append(make_prompt(AUTO_CONTINUE_ID, "📜 断墨续笔·缺标签自动续写（建议开）", "{{setvar::djqln_auto_continue::on}}{{trim}}", enabled=True))
    prompts.append(make_prompt(MEMO_RELAY_ID, "🪶 备忘接力·远楼只发备忘（保近 6 楼全文）", "{{setvar::djqln_memo_relay::on}}{{trim}}", enabled=False))
    prompts.append(make_prompt(SHIELD_400_ID, "🪭 遮屏过关·400 急救（暂折近 2 楼副本）", "{{setvar::djqln_shield_400::on}}{{trim}}", enabled=False))
    prompts.append(make_prompt(DELIVERY_BOX_ID, "📮 交稿匣·原生工具通道防截断（需开函数调用·按需开）", delivery_box_text, enabled=False))
    prompts.append(make_prompt(KILL_4N_MECH_ID, "🧹 杀·4N 机械腔（建议 4N 开）", kill_4n_mech_text, enabled=True))
    prompts.append(make_prompt(CRAFT_OBJECTS_ID, "🌿 笔法·器物与留痕（建议开）", craft_objects_text, enabled=True))

    loaded_styles = []
    for sid, sname, fname, enabled in DJQLN_STYLES:
        stxt = (STYLE_DIR / fname).read_text(encoding="utf-8").strip()
        prompts.append(make_prompt(sid, sname, stxt, enabled=enabled))
        loaded_styles.append((sid, sname, len(stxt), enabled))

    data["prompts"] = prompts

    # Update all prompt_order entries cleanly
    for po in data.get("prompt_order", []):
        order = [item for item in po.get("order", []) if item.get("identifier") not in custom_ids]
        new_order = []
        inserted_cot = False
        inserted_scene = False
        inserted_styles = False
        inserted_pads = False
        inserted_draft_mode = False
        inserted_tools = False
        inserted_tail_4nc = False
        inserted_kill_4n = False
        inserted_craft_obj = False

        for item in order:
            ident = item.get("identifier")
            if ident in disable_ids:
                item = {**item, "enabled": False}
            elif ident == "opt_game_mode_normal":
                item = {**item, "enabled": True}

            # Insert `━━ 草稿模式（互斥·必选）━━` right before `cot_skeleton`
            if ident == "cot_skeleton" and not inserted_draft_mode:
                new_order.append({"identifier": SEC_DRAFT_MODE_ID, "enabled": True})
                new_order.append({**item, "enabled": True})
                new_order.append({"identifier": COT_4N_FAST_ID, "enabled": False})
                inserted_draft_mode = True
                continue

            new_order.append(item)

            if ident == "hhv21-3bf5b3cfe9c5" and not inserted_pads:
                new_order.append({"identifier": PAD_3K_ID, "enabled": True})
                new_order.append({"identifier": PAD_6K_ID, "enabled": False})
                inserted_pads = True
            elif ident == "sec_cot" and not inserted_cot:
                new_order.append({"identifier": COT_ID, "enabled": True})
                inserted_cot = True
            elif ident == "scene_card_fmt" and not inserted_scene:
                new_order.append({"identifier": SCENE_ID, "enabled": True})
                inserted_scene = True
            elif ident == "sec_style" and not inserted_styles:
                for sid, _sname, _fname, enabled in DJQLN_STYLES:
                    new_order.append({"identifier": sid, "enabled": enabled})
                inserted_styles = True
            elif ident == "hhv2-d1b205071fe5" and not inserted_tools:
                new_order.append({"identifier": AUTO_CONTINUE_ID, "enabled": True})
                new_order.append({"identifier": MEMO_RELAY_ID, "enabled": False})
                new_order.append({"identifier": SHIELD_400_ID, "enabled": False})
                new_order.append({"identifier": DELIVERY_BOX_ID, "enabled": False})
                inserted_tools = True
            elif ident == "hhv2-197479e2a0f8" and not inserted_tail_4nc:
                new_order.append({"identifier": TAIL_4NC_ID, "enabled": True})
                inserted_tail_4nc = True
            elif ident == "anti_cliche" and not inserted_kill_4n:
                new_order.append({"identifier": KILL_4N_MECH_ID, "enabled": True})
                inserted_kill_4n = True
            elif ident == "opt_human_touch" and not inserted_craft_obj:
                new_order.append({"identifier": CRAFT_OBJECTS_ID, "enabled": True})
                inserted_craft_obj = True

        assert inserted_cot and inserted_scene and inserted_styles, "Missing primary prompt_order anchors!"
        assert inserted_pads and inserted_draft_mode and inserted_tools and inserted_tail_4nc, "Missing v2.1.0 prompt_order anchors!"
        assert inserted_kill_4n and inserted_craft_obj, "Missing 4N prose/craft prompt_order anchors!"
        po["order"] = new_order

    # Patch `绘梨衣的故事本` script & append v2.1.0 original scripts inside extensions.tavern_helper.scripts
    th_scripts = data.get("extensions", {}).get("tavern_helper", {}).get("scripts", [])
    assert th_scripts, "No tavern_helper scripts found in base preset!"
    th_scripts[0]["content"] = patch_storybook_script(th_scripts[0]["content"])
    v21_script_ids = {"djqln-ctx-engine-v21", "djqln-delivery-autocont-v21"}
    th_scripts = [s for s in th_scripts if s.get("id") not in v21_script_ids]
    th_scripts.append(
        make_th_script(
            script_id="djqln-ctx-engine-v21",
            name="🪶 绘梨衣·卷前漫谈与备忘遮屏",
            content=script_ctx_engine_code,
            info="绘绘遣流年 v3.1.1 原创：卷前漫谈 3K/6K 固定缓存垫底（《水母、旧卡带与雨天窗玻璃》）、近 6 楼全文+远楼备忘接力、400 急救遮屏过关（只改 API 发送副本，不删本地原文）。",
            enabled=True,
        )
    )
    th_scripts.append(
        make_th_script(
            script_id="djqln-delivery-autocont-v21",
            name="📜 绘梨衣·断墨续笔与交稿匣",
            content=script_delivery_code,
            info="绘绘遣流年 v3.1.1 原创：缺标签自动续写（断墨续笔，抗 MVU 额外分析 quiet 抢跑，每楼最多 2 次）+ SillyTavern 原生 registerFunctionTool 交稿匣工具通道防截断（erii_submit_manuscript，默认关闭按需开启）。",
            enabled=True,
        )
    )
    data["extensions"]["tavern_helper"]["scripts"] = th_scripts

    # Patch preset beautification regexes:
    # 1) Disable `✿ 时空页眉` and `✿ 时空页眉（自由文本兜底）` so the card's `[美化]大景时空页眉` renders cleanly without conflict
    # 2) Reskin all other display beautification regexes to Song-dynasty celadon / rice-paper / gold / cinnabar palette
    reskinned_count = 0
    disabled_headers = []
    for rx in data.get("extensions", {}).get("regex_scripts", []):
        name = rx.get("scriptName", "")
        if name in ("✿ 时空页眉", "✿ 时空页眉（自由文本兜底）"):
            rx["disabled"] = True
            disabled_headers.append(name)
            continue
        repl = rx.get("replaceString", "")
        if repl and ("--fb-paper" in repl or "--paper:#ffffff" in repl):
            new_repl = reskin_regex_string(repl)
            if new_repl != repl:
                rx["replaceString"] = new_repl
                reskinned_count += 1

    # 3) Append v2.1.0 self-check / audit bracket cleanup regex cleanly (both regex_scripts & SPreset.RegexBinding)
    rx_list = data.get("extensions", {}).get("regex_scripts", [])
    rx_list = [r for r in rx_list if r.get("id") != SELFCHECK_BRACKET_REGEX["id"]]
    rx_list.append(copy.deepcopy(SELFCHECK_BRACKET_REGEX))
    data["extensions"]["regex_scripts"] = rx_list

    sp_rx = data.get("extensions", {}).get("SPreset", {}).get("RegexBinding", {}).get("regexes")
    if isinstance(sp_rx, list):
        sp_rx = [r for r in sp_rx if r.get("id") != SELFCHECK_BRACKET_REGEX["id"]]
        sp_rx.append(copy.deepcopy(SELFCHECK_BRACKET_REGEX))
        data["extensions"]["SPreset"]["RegexBinding"]["regexes"] = sp_rx

    OUT_PRESET.parent.mkdir(parents=True, exist_ok=True)
    with OUT_PRESET.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    # Strict self-verification
    id_set = {p["identifier"] for p in data["prompts"]}
    last_order = data["prompt_order"][-1]["order"]
    order_map = {o["identifier"]: o.get("enabled") for o in last_order}

    assert COT_ID in id_set and SCENE_ID in id_set and TAIL_4NC_ID in id_set and COT_4N_FAST_ID in id_set
    assert all(sid in id_set and sid in order_map for sid in style_ids)
    assert all(
        x in id_set and x in order_map
        for x in (PAD_3K_ID, PAD_6K_ID, AUTO_CONTINUE_ID, MEMO_RELAY_ID, SHIELD_400_ID, DELIVERY_BOX_ID, KILL_4N_MECH_ID, CRAFT_OBJECTS_ID)
    )
    assert order_map.get(KILL_4N_MECH_ID) is True and order_map.get(CRAFT_OBJECTS_ID) is True
    assert any(r.get("id") == SELFCHECK_BRACKET_REGEX["id"] for r in data["extensions"]["regex_scripts"])
    assert order_map.get(COT_ID) is True and order_map.get("thinking_chain_universal") is False
    assert order_map.get(TAIL_4NC_ID) is True and order_map.get("erii_tail_gemini") is False
    assert order_map.get("cot_skeleton") is True and order_map.get(COT_4N_FAST_ID) is False
    assert order_map.get(PAD_3K_ID) is True and order_map.get(PAD_6K_ID) is False
    assert order_map.get(AUTO_CONTINUE_ID) is True and order_map.get(MEMO_RELAY_ID) is False
    assert order_map.get(SHIELD_400_ID) is False and order_map.get(DELIVERY_BOX_ID) is False
    assert order_map.get("opt_game_mode_normal") is True
    assert order_map.get("opt_game_mode_hard") is False and order_map.get("opt_game_mode_bite") is False and order_map.get("opt_game_mode_hatred") is False
    assert order_map.get("erii_companion") is False and order_map.get("opt_companion_time") is False
    assert order_map.get("opt_style_djqln_07") is True and order_map.get("opt_style_djqln_01") is False
    assert order_map.get("opt_style_jiangnan") is False
    assert data["reasoning_effort"] == "high" and data["temperature"] == 1 and data["repetition_penalty"] == 1
    assert data["squash_system_messages"] is False and data["openai_max_tokens"] == 65536
    assert len(data["extensions"]["tavern_helper"]["scripts"]) == 3
    assert len(disabled_headers) == 2
    assert reskinned_count >= 15

    active_cots = [o["identifier"] for o in last_order if o.get("enabled") and ("thinking_chain" in o["identifier"] or o["identifier"] == COT_ID)]
    active_modes = [o["identifier"] for o in last_order if o.get("enabled") and o["identifier"].startswith("opt_game_mode_")]
    active_styles = [o["identifier"] for o in last_order if o.get("enabled") and o["identifier"].startswith("opt_style_")]
    active_tails = [
        o["identifier"]
        for o in last_order
        if o.get("enabled")
        and o["identifier"]
        in {TAIL_4NC_ID, "erii_greeting", "erii_tail_claude_think", "erii_tail_gemini", "65148a8b-0ea5-4ed2-a207-1f74916ce09c", "erii_planning_start"}
    ]
    assert active_modes == ["opt_game_mode_normal"], f"Unexpected active_modes: {active_modes}"
    assert active_styles == ["opt_style_djqln_07"], f"Unexpected active_styles: {active_styles}"
    assert active_tails == [TAIL_4NC_ID], f"Unexpected active_tails: {active_tails}"

    print(f"[PASS] Built {OUT_PRESET.relative_to(ROOT)} ({OUT_PRESET.stat().st_size:,} bytes)")
    print(f"       Total prompts: {len(data['prompts'])} | Active CoT: {active_cots} | Active Tail: {active_tails}")
    print(f"       Active Game Mode: {active_modes} | Active Style: {active_styles} | TH Scripts: {len(data['extensions']['tavern_helper']['scripts'])}")
    print(f"       Params: temp={data['temperature']}, rep_pen={data['repetition_penalty']}, max_tok={data['openai_max_tokens']}, reasoning={data['reasoning_effort']}, squash_sys={data['squash_system_messages']}")
    print(f"       Disabled conflicting preset headers: {disabled_headers} | Reskinned regexes: {reskinned_count}")


if __name__ == "__main__":
    main()
