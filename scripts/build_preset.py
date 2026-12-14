#!/usr/bin/env python3
"""
Build the dedicated 《刀剑遣流年》 SillyTavern preset based on the authorized 261130.json template.
- Never mutates the original 261130.json.
- Injects `⚔️ 思维链·刀剑遣流年专项` at the top of `━━ 思维链（互斥·必选）━━` (enabled=True), disabling `thinking_chain_universal`.
- Patches `绘梨衣的故事本` panel script inside the built preset so:
  1) `COT_DESC` includes `thinking_chain_djqln` subtitle description.
  2) `CARD_COT` maps `/刀剑遣流年|大景/i` -> `thinking_chain_djqln` (so auto-CoT locks onto our CoT instead of reverting to universal!).
  3) `THEME_CSS` (`--erii-*` light & dark tokens) is unified to 《刀剑遣流年》 Song-dynasty celadon / rice-paper / antique-gold / cinnabar aesthetic.
- Switches default Game Mode from `仇恨` (`opt_game_mode_hatred`) to `撕咬` (`opt_game_mode_bite`).
- Injects 6 original 《刀剑遣流年》 wuxia styles at the top of `sec_style` (`opt_style_djqln_01` default ON, disabling `opt_style_jiangnan`).
- Injects `⚔️ 时空页眉·大景历` right next to `scene_card_fmt` (enabled=True), disabling Gregorian `scene_card_fmt`.
- Disables preset's `[12]/[13] ✿ 时空页眉` display regexes so they never collide with the card's `[美化]大景时空页眉`, and reskins all remaining preset beautification regexes (`草稿本`、`灵光小剧场`、`备忘`、`与此同时`、`悄悄话`、`paper`、`选项栏`及 7 个流式态) to 《刀剑遣流年》宋韵青瓷宣纸配色。
- Outputs `build/绘绘遣流年_v{FILE_VERSION}.json`.
"""
import copy
import json
from pathlib import Path

PRESET_VERSION = "1.1.6"
FILE_VERSION = PRESET_VERSION
ROOT = Path(__file__).resolve().parent.parent
BASE_PRESET = ROOT / "261130.json"
COT_SRC = ROOT / "Source" / "Preset" / "思维链_刀剑遣流年专项.txt"
SCENE_SRC = ROOT / "Source" / "Preset" / "时空页眉_大景历.txt"
STYLE_DIR = ROOT / "Source" / "Preset" / "styles"
OUT_PRESET = ROOT / "build" / f"绘绘遣流年_v{FILE_VERSION}.json"

COT_ID = "thinking_chain_djqln"
SCENE_ID = "scene_card_fmt_djqln"

DJQLN_STYLES = [
    ("opt_style_djqln_01", "📜 文风·大景·青瓷孤锋（宋韵雅白）", "style_djqln_01_qingci.txt", True),
    ("opt_style_djqln_02", "🩸 文风·大景·血色世情（明清杀伐世情）", "style_djqln_02_xuese.txt", False),
    ("opt_style_djqln_03", "🏮 文风·大景·瓦市茶烟（市井烟火）", "style_djqln_03_washi.txt", False),
    ("opt_style_djqln_04", "⚔️ 文风·大景·冷雨江湖（孤冷写实）", "style_djqln_04_lengyu.txt", False),
    ("opt_style_djqln_05", "🏔️ 文风·大景·山河卷轴（北疆史诗）", "style_djqln_05_shanhe.txt", False),
    ("opt_style_djqln_06", "🌙 文风·大景·红袖暖灯（情丝日常）", "style_djqln_06_hongxiu.txt", False),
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


def make_prompt(identifier: str, name: str, content: str, enabled: bool = True) -> dict:
    return {
        "identifier": identifier,
        "name": name,
        "system_prompt": False,
        "enabled": enabled,
        "marker": False,
        "role": "system",
        "content": content.strip(),
        "injection_position": 0,
        "injection_depth": 4,
        "injection_order": 100,
        "forbid_overrides": False,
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
    """Patch `绘梨衣的故事本` inside the built preset for CoT subtitle, auto-CoT lock, and Song-dynasty theme tokens."""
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

    # 3. Reskin THEME_CSS light & dark tokens to 《刀剑遣流年》 Song-dynasty palette
    assert OLD_ERII_THEME_LIGHT in out, "OLD_ERII_THEME_LIGHT anchor not found in preset script!"
    assert OLD_ERII_THEME_DARK in out, "OLD_ERII_THEME_DARK anchor not found in preset script!"
    out = out.replace(OLD_ERII_THEME_LIGHT, NEW_ERII_THEME_LIGHT, 1)
    out = out.replace(OLD_ERII_THEME_DARK, NEW_ERII_THEME_DARK, 1)

    return out


def main() -> None:
    if not BASE_PRESET.exists():
        raise FileNotFoundError(f"Base preset not found: {BASE_PRESET}")

    with BASE_PRESET.open("r", encoding="utf-8") as f:
        preset = json.load(f)

    data = copy.deepcopy(preset)
    cot_text = COT_SRC.read_text(encoding="utf-8").strip()
    scene_text = SCENE_SRC.read_text(encoding="utf-8").strip()

    style_ids = [s[0] for s in DJQLN_STYLES]
    custom_ids = {COT_ID, SCENE_ID, *style_ids}

    prompts = [p for p in data.get("prompts", []) if p.get("identifier") not in custom_ids]

    # Flip defaults in prompts[]:
    # - CoT: disable thinking_chain_universal -> enable thinking_chain_djqln
    # - Scene header: disable scene_card_fmt -> enable scene_card_fmt_djqln
    # - Game mode: disable opt_game_mode_hatred (仇恨) -> enable opt_game_mode_bite (撕咬)
    # - Style: disable opt_style_jiangnan -> enable opt_style_djqln_01 (青瓷孤锋)
    for p in prompts:
        ident = p.get("identifier")
        if ident in ("thinking_chain_universal", "scene_card_fmt", "opt_game_mode_hatred", "opt_style_jiangnan"):
            p["enabled"] = False
        elif ident == "opt_game_mode_bite":
            p["enabled"] = True

    prompts.append(make_prompt(COT_ID, "⚔️ 思维链·刀剑遣流年专项", cot_text, enabled=True))
    prompts.append(make_prompt(SCENE_ID, "⚔️ 时空页眉·大景历", scene_text, enabled=True))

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

        for item in order:
            ident = item.get("identifier")
            if ident in ("thinking_chain_universal", "scene_card_fmt", "opt_game_mode_hatred", "opt_style_jiangnan"):
                item = {**item, "enabled": False}
            elif ident == "opt_game_mode_bite":
                item = {**item, "enabled": True}

            new_order.append(item)

            if ident == "sec_cot" and not inserted_cot:
                new_order.append({"identifier": COT_ID, "enabled": True})
                inserted_cot = True
            elif ident == "scene_card_fmt" and not inserted_scene:
                new_order.append({"identifier": SCENE_ID, "enabled": True})
                inserted_scene = True
            elif ident == "sec_style" and not inserted_styles:
                for sid, _sname, _fname, enabled in DJQLN_STYLES:
                    new_order.append({"identifier": sid, "enabled": enabled})
                inserted_styles = True

        if not inserted_cot:
            new_order.append({"identifier": COT_ID, "enabled": True})
        if not inserted_scene:
            new_order.append({"identifier": SCENE_ID, "enabled": True})
        if not inserted_styles:
            for sid, _sname, _fname, enabled in DJQLN_STYLES:
                new_order.append({"identifier": sid, "enabled": enabled})
        po["order"] = new_order

    # Patch `绘梨衣的故事本` script inside extensions.tavern_helper.scripts
    th_scripts = data.get("extensions", {}).get("tavern_helper", {}).get("scripts", [])
    assert th_scripts, "No tavern_helper scripts found in base preset!"
    th_scripts[0]["content"] = patch_storybook_script(th_scripts[0]["content"])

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

    OUT_PRESET.parent.mkdir(parents=True, exist_ok=True)
    with OUT_PRESET.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    # Strict self-verification
    id_set = {p["identifier"] for p in data["prompts"]}
    last_order = data["prompt_order"][-1]["order"]
    order_map = {o["identifier"]: o.get("enabled") for o in last_order}

    assert COT_ID in id_set and SCENE_ID in id_set
    assert all(sid in id_set and sid in order_map for sid in style_ids)
    assert order_map.get(COT_ID) is True and order_map.get("thinking_chain_universal") is False
    assert order_map.get("opt_game_mode_bite") is True and order_map.get("opt_game_mode_hatred") is False
    assert order_map.get("opt_style_djqln_01") is True and order_map.get("opt_style_jiangnan") is False
    assert len(disabled_headers) == 2
    assert reskinned_count >= 15

    active_cots = [o["identifier"] for o in last_order if o.get("enabled") and ("thinking_chain" in o["identifier"] or o["identifier"] == COT_ID)]
    active_modes = [o["identifier"] for o in last_order if o.get("enabled") and o["identifier"].startswith("opt_game_mode_")]
    active_styles = [o["identifier"] for o in last_order if o.get("enabled") and o["identifier"].startswith("opt_style_")]

    print(f"[PASS] Built {OUT_PRESET.relative_to(ROOT)} ({OUT_PRESET.stat().st_size:,} bytes)")
    print(f"       Total prompts: {len(data['prompts'])} | Active CoT: {active_cots}")
    print(f"       Active Game Mode: {active_modes} | Active Style: {active_styles}")
    print(f"       CoT length: {len(cot_text)} chars | Custom styles: {len(loaded_styles)} | Reskinned regexes: {reskinned_count}")
    print(f"       Disabled conflicting preset headers: {disabled_headers}")


if __name__ == "__main__":
    main()
