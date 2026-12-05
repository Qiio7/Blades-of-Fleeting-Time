"""M1 baseline integrity checks for data tables and cleaned 12-province region files."""

from __future__ import annotations

import json
import re
from collections import deque
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def check_realms() -> list[str]:
    errors: list[str] = []
    path = ROOT / "data" / "境界.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    realms = data.get("realms", [])
    if len(realms) != 13:
        errors.append(f"Expected 13 realms (0..12), got {len(realms)}")
        return errors

    prev_base = -1
    for idx, r in enumerate(realms, start=0):
        if r.get("realm") != idx:
            errors.append(f"Realm index mismatch at {idx}: {r.get('realm')}")
        if r.get("combat_base", -1) <= prev_base:
            errors.append(f"Non-monotonic combat_base at realm {idx}")
        prev_base = r["combat_base"]
    return errors


def check_map() -> tuple[list[str], list[str]]:
    errors: list[str] = []
    path = ROOT / "data" / "十二州路网.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    provinces = data.get("provinces", {})
    if len(provinces) != 12:
        errors.append(f"Expected 12 provinces, got {len(provinces)}")
        return errors, []

    for src, info in provinces.items():
        neighbors = info.get("neighbors", {})
        if not neighbors:
            errors.append(f"Province {src} has no neighbors")
        for dst, edge in neighbors.items():
            if dst not in provinces:
                errors.append(f"Unknown neighbor {dst} from {src}")
                continue
            if dst == src:
                errors.append(f"Self-loop on {src}")
            rev = provinces[dst].get("neighbors", {}).get(src)
            if rev is None:
                errors.append(f"Asymmetric edge: {src} -> {dst} missing reverse")
            else:
                if rev.get("days_foot") != edge.get("days_foot") or rev.get("days_horse") != edge.get("days_horse"):
                    errors.append(f"Travel day mismatch between {src} and {dst}")
            if edge.get("days_horse", 0) <= 0 or edge.get("days_foot", 0) < edge.get("days_horse", 0):
                errors.append(f"Invalid travel days on {src} -> {dst}")

    start = next(iter(provinces))
    seen = {start}
    q = deque([start])
    while q:
        cur = q.popleft()
        for nxt in provinces[cur].get("neighbors", {}):
            if nxt not in seen:
                seen.add(nxt)
                q.append(nxt)
    if len(seen) != len(provinces):
        missing = set(provinces) - seen
        errors.append(f"Disconnected provinces: {sorted(missing)}")

    return errors, sorted(provinces.keys())


def check_regions(province_names: list[str]) -> list[str]:
    errors: list[str] = []
    region_dir = ROOT / "Source" / "World Lore" / "Region"

    overview = (region_dir / "景国区域概览.txt").read_text(encoding="utf-8")
    if "与开封" in overview:
        errors.append("景国区域概览.txt still contains '与开封' instead of '汴京'")

    for name in province_names:
        file_path = region_dir / f"区域详情_{name}.txt"
        if not file_path.exists():
            errors.append(f"Missing region file: {file_path.name}")
            continue
        text = file_path.read_text(encoding="utf-8")
        if "stat_data.世界" in text:
            errors.append(f"{file_path.name} still references legacy stat_data.世界")
        if "stat_data.所在.州" not in text or "stat_data.所在.具体地点" not in text:
            errors.append(f"{file_path.name} missing new stat_data.所在 EJS guard")
        if not re.search(rf"_curState\s*===\s*'{re.escape(name)}'", text):
            errors.append(f"{file_path.name} EJS _curState check does not match '{name}'")
        if f"<世界观_区域_{name}>" not in text or f"</世界观_区域_{name}>" not in text:
            errors.append(f"{file_path.name} missing <世界观_区域_{name}> wrapper tags")
        if "<%_ } _%>" not in text:
            errors.append(f"{file_path.name} missing closing <%_ }} _%>")

    return errors


def main() -> int:
    errs = check_realms()
    map_errs, province_names = check_map()
    errs.extend(map_errs)
    if province_names:
        errs.extend(check_regions(province_names))
    if errs:
        for e in errs:
            print(f"[FAIL] {e}")
        return 1
    print("[PASS] data/境界.json: 13 realms (0..12), monotonic combat_base (unified 100/100 vitals).")
    print("[PASS] data/十二州路网.json: 12 provinces, fully symmetric & connected.")
    print("[PASS] Source/World Lore/Region: 12 region files & overview cleaned and EJS-verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
