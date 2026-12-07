#!/usr/bin/env python3
"""
Build the dedicated 《刀剑遣流年》 SillyTavern preset based on the authorized 261130.json template.
- Never mutates the original 261130.json.
- Injects `⚔️ 思维链·刀剑遣流年专项` at the top of `━━ 思维链（互斥·必选）━━` (enabled=True), disabling `thinking_chain_universal`.
- Injects `⚔️ 时空页眉·大景历` right next to `scene_card_fmt` (enabled=True), disabling the Gregorian `scene_card_fmt`.
- Outputs `build/刀剑遣流年_专属预设.json`.
"""
import copy
import json
from pathlib import Path

PRESET_VERSION = "1.0"
ROOT = Path(__file__).resolve().parent.parent
BASE_PRESET = ROOT / "261130.json"
COT_SRC = ROOT / "Source" / "Preset" / "思维链_刀剑遣流年专项.txt"
SCENE_SRC = ROOT / "Source" / "Preset" / "时空页眉_大景历.txt"
OUT_PRESET = ROOT / "build" / f"绘绘遣流年_v{PRESET_VERSION}.json"

COT_ID = "thinking_chain_djqln"
SCENE_ID = "scene_card_fmt_djqln"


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


def main() -> None:
    if not BASE_PRESET.exists():
        raise FileNotFoundError(f"Base preset not found: {BASE_PRESET}")

    with BASE_PRESET.open("r", encoding="utf-8") as f:
        preset = json.load(f)

    data = copy.deepcopy(preset)
    cot_text = COT_SRC.read_text(encoding="utf-8").strip()
    scene_text = SCENE_SRC.read_text(encoding="utf-8").strip()

    prompts = data.get("prompts", [])
    # Remove any old copies if rebuilding
    prompts = [p for p in prompts if p.get("identifier") not in (COT_ID, SCENE_ID)]

    # Disable universal thinking chain & Gregorian scene_card_fmt
    for p in prompts:
        if p.get("identifier") == "thinking_chain_universal":
            p["enabled"] = False
        elif p.get("identifier") == "scene_card_fmt":
            p["enabled"] = False

    cot_prompt = make_prompt(COT_ID, "⚔️ 思维链·刀剑遣流年专项", cot_text, enabled=True)
    scene_prompt = make_prompt(SCENE_ID, "⚔️ 时空页眉·大景历", scene_text, enabled=True)
    prompts.extend([cot_prompt, scene_prompt])
    data["prompts"] = prompts

    # Update prompt_order entries cleanly
    for po in data.get("prompt_order", []):
        order = [item for item in po.get("order", []) if item.get("identifier") not in (COT_ID, SCENE_ID)]
        new_order = []
        inserted_cot = False
        inserted_scene = False
        for item in order:
            ident = item.get("identifier")
            if ident == "thinking_chain_universal":
                item = {**item, "enabled": False}
            elif ident == "scene_card_fmt":
                item = {**item, "enabled": False}

            new_order.append(item)

            if ident == "sec_cot" and not inserted_cot:
                new_order.append({"identifier": COT_ID, "enabled": True})
                inserted_cot = True
            elif ident == "scene_card_fmt" and not inserted_scene:
                new_order.append({"identifier": SCENE_ID, "enabled": True})
                inserted_scene = True

        if not inserted_cot:
            new_order.append({"identifier": COT_ID, "enabled": True})
        if not inserted_scene:
            new_order.append({"identifier": SCENE_ID, "enabled": True})
        po["order"] = new_order

    OUT_PRESET.parent.mkdir(parents=True, exist_ok=True)
    with OUT_PRESET.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    # Sanity verification
    id_set = {p["identifier"] for p in data["prompts"]}
    order_ids = [o["identifier"] for o in data["prompt_order"][-1]["order"]]
    assert COT_ID in id_set and SCENE_ID in id_set
    assert COT_ID in order_ids and SCENE_ID in order_ids
    active_cots = [
        o["identifier"]
        for o in data["prompt_order"][-1]["order"]
        if o.get("enabled") and ("thinking_chain" in o["identifier"] or o["identifier"] == COT_ID)
    ]
    print(f"[PASS] Built {OUT_PRESET.relative_to(ROOT)} ({OUT_PRESET.stat().st_size:,} bytes)")
    print(f"       Total prompts: {len(data['prompts'])} | Active CoT: {active_cots}")
    print(f"       CoT length: {len(cot_text)} chars | Scene header length: {len(scene_text)} chars")


if __name__ == "__main__":
    main()
