"""M3 Xiangzhou integrity checks: standard sect format, 19 pure-wuxia characters, and martial arts JSON."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

VALID_BRANCHES = {"心法", "招式", "身法", "秘艺"}
VALID_GRADES = {"凡品", "良逸", "上乘", "绝学", "无上"}
BANNED_TERMS = (
    "内功",
    "奇功",
    "stat_data.世界",
    "登场人物",
    "好感度数值",
    "守序善良",
    "混乱中立",
    "关键活人",
    "体魄",
    "悟性定力",
    "硬核面板",
)


def main() -> int:
    errors: list[str] = []

    # 1. Check 武学_襄州.json
    skills_path = ROOT / "data" / "武学_襄州.json"
    skills_data = json.loads(skills_path.read_text(encoding="utf-8"))
    skills = skills_data.get("skills", [])
    if len(skills) < 25:
        errors.append(f"Expected >=25 Xiangzhou skills, got {len(skills)}")

    seen_names: set[str] = set()
    for s in skills:
        name = s.get("name", "")
        if not name or name in seen_names:
            errors.append(f"Duplicate or empty skill name: {name!r}")
        seen_names.add(name)
        if s.get("branch") not in VALID_BRANCHES:
            errors.append(f"Invalid branch on {name}: {s.get('branch')}")
        if s.get("grade") not in VALID_GRADES:
            errors.append(f"Invalid grade on {name}: {s.get('grade')}")

    # 2. Check Factions/襄州 (4 files, standard layout)
    faction_dir = ROOT / "Source" / "World Lore" / "Factions" / "襄州"
    expected_factions = ["真武", "玉真观", "伏牛黑旗", "百草大药行"]
    required_sect_keys = ("基础信息:", "核心理念与行事作风:", "组织架构:", "核心功法传承:", "核心人物:", "江湖外交:")
    for f in expected_factions:
        p = faction_dir / f"势力_{f}.txt"
        if not p.exists():
            errors.append(f"Missing faction file: {p.name}")
            continue
        text = p.read_text(encoding="utf-8")
        if "stat_data.所在.州" not in text:
            errors.append(f"{p.name} missing stat_data.所在.州 EJS guard")
        for k in required_sect_keys:
            if k not in text:
                errors.append(f"{p.name} missing standard section: {k}")
        for term in BANNED_TERMS:
            if term in text:
                errors.append(f"{p.name} contains banned term: {term}")

    # 3. Check Character/襄州 (19 pure-wuxia characters, no runtime HP/injury/RPG stats)
    char_dir = ROOT / "Source" / "Character" / "襄州"
    expected_chars = [
        "景明子", "玄通道人", "纯阳子", "沈知行", "凌虚子", "清尘", "陆乘云", "冲素道人",
        "云栖师太", "素蘅真人", "沈晚晴", "林青栀",
        "戚破岳", "韩铁嘴", "石猛",
        "钱伯庸", "赵铁尺", "枯竹子", "柳三娘",
    ]
    required_char_keys = ("境界:", "武道真意:", "身份:", "所属势力:", "年龄:", "性别:", "特征:", "使用武学:", "兵刃:", "护具:")
    for c in expected_chars:
        p = char_dir / f"人物_{c}.txt"
        if not p.exists():
            errors.append(f"Missing character file: {p.name}")
            continue
        text = p.read_text(encoding="utf-8")
        if "stat_data.人物" not in text:
            errors.append(f"{p.name} missing stat_data.人物 EJS guard")
        for k in required_char_keys:
            if k not in text:
                errors.append(f"{p.name} missing wuxia bio field: {k}")
        if re.search(r"(气血|真气|体况|伤势)[:：]", text):
            errors.append(f"{p.name} must NOT contain runtime HP/qi/injury state")
        for term in BANNED_TERMS:
            if term in text:
                errors.append(f"{p.name} contains banned term: {term}")

    if errors:
        for e in errors:
            print(f"[FAIL] {e}")
        return 1

    print(f"[PASS] data/武学_襄州.json: {len(skills)} original skills verified.")
    print(f"[PASS] Source/World Lore/Factions/襄州: {len(expected_factions)} standard factions verified.")
    print(f"[PASS] Source/Character/襄州: {len(expected_chars)} pure-wuxia characters verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
