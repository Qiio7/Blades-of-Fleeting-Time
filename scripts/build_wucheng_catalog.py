"""Auto-compile 武成监·藏兵阁 3-floor lazy-loaded martial arts catalogs from all 52 faction lore files.

Outputs (under Source/World Lore/Factions/汴京/):
  1. 藏兵阁_一层正本总目.txt     (满藏正本：朝传/馆传/五州武庠/基础吐纳/本监官修)
  2. 藏兵阁_二层拆解注本.txt     (江湖与上五门拆解注本 + 司玄阁移交外番/魔道反制档)
  3. 藏兵阁_三层玄经与运劲谱.txt (天下公开运劲法门评注 + 《玄经谱》公论与封存残档)

Usage:
  python -X utf8 scripts/build_wucheng_catalog.py          # compile and write all 3 catalogs
  python -X utf8 scripts/build_wucheng_catalog.py --check  # verify files are up-to-date (exit 1 on drift)
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FACTIONS_DIR = ROOT / "Source" / "World Lore" / "Factions"
OUT_DIR = FACTIONS_DIR / "汴京"

PROVINCES = [
    "襄州", "荆州", "江南", "杭州", "东越", "九华",
    "巴蜀", "云滇", "秦川", "燕云", "徐海", "汴京",
]

# Secret organizations completely excluded from 武成监 public/internal catalogs
EXCLUDED_FACTIONS = {"蛰龙会"}

# Hostile / foreign / unorthodox factions routed to 二层乙部反制档 (never 一层正本)
COUNTER_FACTIONS = {
    "天风流", "修罗楼", "五毒教", "幽月楼", "娑罗教",
    "北元黑狼帐", "洞庭芦花水寨", "伏牛黑旗", "百草大药行",
    "瀚海沙帮", "暮霜雪刀会",
}

# Official / academy factions whose core arts belong on 一层正本 (excluding 皇室/司玄 high-tier secrets)
OFFICIAL_FLOOR1_FACTIONS = {
    "大景武成监", "宁海市舶司", "昭武镇西军",
    "池州武庠", "钱塘武庠", "雍州武庠", "江陵荆楚武庠", "襄阳武庠",
}

# Secret/meta skills or placeholder bullets never listed in catalog
EXCLUDED_SKILL_NAMES = {
    "归墟", "无相迷踪", "牵机", "牵机引", "无相阙", "秘库玄经", "各派明面武学",
}
SKIP_LINE_RE = re.compile(
    r"^(?:无正统|无运劲|无玄经|一层·满藏正本|二层·拆解注本|三层·封存残档)"
)
SPOILER_FILTER_RE = re.compile(
    r"(?:蛰龙会|公子阙|李空厌|长夜欢|归墟|牵机|无相阙)"
)

# Public archivist-safe 1-line commentary overrides for sensitive entries (avoids leaking NPC hidden flaws/secrets)
PUBLIC_DESC_OVERRIDES: dict[str, str] = {
    "修罗": "外番邪脉残档，阴寒煞气透刃封喉，偏激伤脉极深",
    "忘川": "南疆阴寒毒劲运劲法门，擅化寒毒附刃侵蚀护体真气",
    "无明剑录": "东海流散古剑残经，剑意偏激狠厉、久战耗神",
    "大悲咒": "前朝佛门女众单传古经，行气慈和绵柔、以柔克刚",
    "黄庭半卷": "道门古传半卷残经，重温养护脉与医理调气",
    "潜渊": "洞庭水脉偏门残档，长于深水闭气突袭、陆战势弱",
    "猎风沉舟": "皇室深库古传兵家刚猛玄经，借沙场肃杀引狂沙劲",
    "曼陀罗": "西域娑罗教密传玄经，借虚实光影与异香扰乱心神",
    "天狼劫": "北元王庭刚霸玄经，引塞外寒风狼煞、势狂力沉",
    "紫微垣": "大景天子嫡系秘传玄经，气势磅礴而极耗心血",
    "无生千机": "蜀中唐门内楼孤本玄经，可引玄气同御数具灵傀暗针",
    "九婴": "南疆五毒教镇教玄经，引毒瘴与玄气交融而不自伤",
    "风华玉碎": "东越移花仙宫孤本玄经，借曲律令周遭天地玄气共振",
    "杀菩提": "九华石佛禅寺古传残卷，玄气外覆浑厚如铜钟",
    "青城太清": "巴蜀青城古传残卷，气机清越绵长、重快剑连绵",
    "长天": "秦川白帝阁《玄经谱》名列前十，引雪原寒气涤荡剑意",
    "断江": "丐帮历代帮主口传孤本，掌风引水汽奔涌浩荡难挡",
    "和光同尘": "襄州真武《玄经谱》名列前十，阴阳相济、借力化劲",
    "青阳吐纳": "世家粗浅凝气行脉吐纳法，稳重平和止步凡躯",
}

LINE_RE = re.compile(r"^-\s*([^(:（\s]+)\s*[(（]([^)）]+)[)）]\s*[:：]\s*(.+)$")
FALLBACK_LINE_RE = re.compile(r"^-\s*([^(:（\s]+)\s*[(（]([^)）]+)[)）][。.]?$")

CATALOG_SPECS = [
    (
        "藏兵阁_一层正本总目",
        OUT_DIR / "藏兵阁_一层正本总目.txt",
        ["藏兵阁"],
        ["一层", "一楼", "正本", "馆传", "朝传", "武庠", "官修", "吐纳", "借谱", "借阅", "借练", "阅谱"],
    ),
    (
        "藏兵阁_二层拆解注本",
        OUT_DIR / "藏兵阁_二层拆解注本.txt",
        ["藏兵阁"],
        ["二层", "二楼", "注本", "拆解", "破绽", "破招", "反制", "换谱", "查谱", "查阅", "上五门", "魔道", "外番", "访学"],
    ),
    (
        "藏兵阁_三层玄经与运劲谱",
        OUT_DIR / "藏兵阁_三层玄经与运劲谱.txt",
        ["藏兵阁"],
        ["三层", "三楼", "玄经", "运劲", "秘库", "残档", "赐阅", "评注"],
    ),
]


def clean_short_desc(name: str, raw_desc: str, max_len: int = 16) -> str:
    if name in PUBLIC_DESC_OVERRIDES:
        return PUBLIC_DESC_OVERRIDES[name]
    # Remove parenthetical remarks & spoiler mentions
    s = re.sub(r"（[^）]*）|\([^)]*\)", "", raw_desc).strip()
    s = s.replace("绝学", "真传").replace("内功", "运劲").replace("奇功", "高阶武学")
    # Take first sentence / clause
    parts = re.split(r"[。；;!！]", s)
    s = parts[0].strip() if parts else s
    # If still long, split at comma (preserving 、 enumerations) and fit cleanly within max_len
    if len(s) > max_len:
        clauses = [c.strip() for c in re.split(r"[，,]", s) if c.strip()]
        picked = ""
        for c in clauses:
            cand = f"{picked}，{c}" if picked else c
            if len(cand) <= max_len:
                picked = cand
            else:
                break
        if picked and len(picked) >= 6:
            s = picked
        else:
            s = s[: max_len - 1].rstrip("，,、的之而与及") + "…"
    return s.rstrip("。.")


def normalize_meta(name: str, raw_meta: str) -> str:
    m = raw_meta.strip()
    if "吐纳" in name or "吐纳" in m or "无玄经" in m:
        return "基础吐纳"
    if "玄经" in m:
        if "残篇" in m or "残卷" in m or "半卷" in m:
            return "玄经·残档"
        return "无品级·玄经"
    if "运劲" in m:
        return "七八生·运劲"
    # Simplify verbose annotations like "蕴意·剑法，xxx"
    m = re.split(r"[，,；;]", m)[0].strip()
    return m


def parse_faction_skills() -> list[dict[str, str]]:
    records: list[dict[str, str]] = []
    for prov in PROVINCES:
        fdir = FACTIONS_DIR / prov
        if not fdir.is_dir():
            continue
        for p in sorted(fdir.glob("势力详情_*.txt")):
            fac = p.stem.replace("势力详情_", "", 1)
            if fac in EXCLUDED_FACTIONS:
                continue
            lines = p.read_text(encoding="utf-8").splitlines()
            in_sec = False
            sec_indent = 0
            for raw in lines:
                stripped = raw.strip()
                if not in_sec:
                    if stripped.startswith("核心功法传承"):
                        in_sec = True
                        sec_indent = len(raw) - len(raw.lstrip(" "))
                    continue
                if not stripped:
                    continue
                indent = len(raw) - len(raw.lstrip(" "))
                if stripped.startswith("</") or (indent <= sec_indent and stripped.endswith(":")):
                    break
                # Stop before 武成监's own 藏兵阁收录规制 subsection
                if stripped.startswith("藏兵阁收录规制"):
                    break
                if not stripped.startswith("-"):
                    continue
                body = stripped[1:].strip()
                if SKIP_LINE_RE.match(body):
                    continue
                if SPOILER_FILTER_RE.search(body):
                    continue
                m = LINE_RE.match(stripped)
                if m:
                    name, meta, desc = m.group(1).strip(), m.group(2).strip(), m.group(3).strip()
                else:
                    mf = FALLBACK_LINE_RE.match(stripped)
                    if not mf:
                        continue
                    name, meta, desc = mf.group(1).strip(), mf.group(2).strip(), mf.group(2).strip()
                if name in EXCLUDED_SKILL_NAMES:
                    continue
                records.append({
                    "prov": prov,
                    "faction": fac,
                    "name": name,
                    "raw_meta": meta,
                    "meta": normalize_meta(name, meta),
                    "desc": clean_short_desc(name, desc),
                })
    return records


def deduplicate(records: list[dict[str, str]]) -> list[dict[str, str]]:
    """Merge duplicate skill names across factions while keeping canonical metadata & merged sources."""
    by_name: dict[str, dict[str, str]] = {}
    order: list[str] = []
    for rec in records:
        key = rec["name"]
        if key not in by_name:
            by_name[key] = dict(rec)
            order.append(key)
        else:
            existing = by_name[key]
            facs = existing["faction"].split("/")
            if rec["faction"] not in facs:
                facs.append(rec["faction"])
                existing["faction"] = "/".join(facs)
    return [by_name[k] for k in order]


def classify(records: list[dict[str, str]]) -> dict[str, list[dict[str, str]]]:
    f1_official: list[dict[str, str]] = []
    f1_common: list[dict[str, str]] = []
    f2_orthodox: list[dict[str, str]] = []
    f2_counter: list[dict[str, str]] = []
    f3_yunjin: list[dict[str, str]] = []
    f3_xuanjing: list[dict[str, str]] = []

    for r in records:
        meta = r["raw_meta"]
        facs = set(r["faction"].split("/"))
        is_counter_only = bool(facs) and facs.issubset(COUNTER_FACTIONS)
        is_official_fac = bool(facs & OFFICIAL_FLOOR1_FACTIONS)

        if r["meta"] == "基础吐纳":
            if is_counter_only:
                f2_counter.append(r)
            elif is_official_fac:
                f1_official.append(r)
            else:
                f1_common.append(r)
        elif "玄经" in meta or "残篇" in meta:
            f3_xuanjing.append(r)
        elif "运劲" in meta:
            f3_yunjin.append(r)
        elif is_counter_only:
            f2_counter.append(r)
        elif "吐纳" in meta or "馆传" in meta or "朝传" in meta or is_official_fac:
            if is_official_fac or "朝传" in meta:
                f1_official.append(r)
            else:
                f1_common.append(r)
        else:
            f2_orthodox.append(r)

    return {
        "f1_official": f1_official,
        "f1_common": f1_common,
        "f2_orthodox": f2_orthodox,
        "f2_counter": f2_counter,
        "f3_yunjin": f3_yunjin,
        "f3_xuanjing": f3_xuanjing,
    }


def fmt_rows(rows: list[dict[str, str]]) -> list[str]:
    return [f"      - {r['name']} | {r['meta']} | {r['faction']} | {r['desc']}" for r in rows]


def build_catalog_texts() -> tuple[dict[str, str], dict[str, int]]:
    raw = parse_faction_skills()
    dedup = deduplicate(raw)
    groups = classify(dedup)

    # 1. 一层 · 满藏正本总目
    f1_lines = [
        "<藏兵阁_一层正本总目>",
        "大景武成监藏兵阁一层·满藏正本总目（脚本自动汇总全库，零吃书基准）:",
        "  阅谱权限与规制:",
        "    - 访问权限: 一阶生员可凭武绩借阅馆传与吐纳正本；二阶及以上开放朝传军阵、五州武庠通用正法与本监官修范本全库借练。",
        "    - 借练边界: 本层所列皆为官修、武庠及市面通行之完整正本，须凭武绩登记借阅并依真实耗时苦修入门（初入仍为「拙」），严禁一夜速成。",
        "  甲部_本监官修与朝传武庠正本:",
        *fmt_rows(groups["f1_official"]),
        "  乙部_市面馆传与通用吐纳正本:",
        *fmt_rows(groups["f1_common"]),
        "</藏兵阁_一层正本总目>",
        "",
    ]

    # 2. 二层 · 拆解注本与反制档
    f2_lines = [
        "<藏兵阁_二层拆解注本>",
        "大景武成监藏兵阁二层·江湖拆解注本与反制档（脚本自动汇总全库，零吃书基准）:",
        "  阅谱权限与防白嫖铁规:",
        "    - 访问权限: 甲部「江湖与上五门拆解注本」须三阶助教/秋闱魁首或持「以武换谱」拜帖凭武绩借阅；乙部「外番与魔道反制档」系司玄阁移交封存，须破局关协查签批或四阶教习准许方得翻查。",
        "    - 铁规红线: 本层仅录各派招路骨架、发力节奏与破绽反制图说，绝不收他派核心秘传心诀；翻阅注本仅可用于补盲拆招、临阵识破与印证自身武学，严禁照册直接习成他派镇派武学，更严禁借乙部反制档修习邪毒暗杀。",
        "    - 访学求艺正途: 若三阶尖子、秋闱魁首或过问真关奇才在甲部注本中确逢本命契合路数，须经教习合议并耗重额武绩，由掌院或总教习具函凭「以武换谱」旧谊与官印保结向原派交涉游学求艺；是否准传仍须亲赴该派山门过试剑、试心或办事考校。",
        "  甲部_江湖各派与上五门拆解注本（仅研招路破绽·不可照册习成）:",
        *fmt_rows(groups["f2_orthodox"]),
        "  乙部_司玄移交外番与魔道反制档（仅研反制破局·严禁修习）:",
        *fmt_rows(groups["f2_counter"]),
        "</藏兵阁_二层拆解注本>",
        "",
    ]

    # 3. 三层 · 运劲谱与《玄经谱》评注
    f3_lines = [
        "<藏兵阁_三层玄经与运劲谱>",
        "大景武成监藏兵阁三层·天下运劲谱与《玄经谱》评注（脚本自动汇总全库，零吃书基准）:",
        "  阅谱权限与防白嫖铁规:",
        "    - 访问权限: 三阶以上可凭武绩阅览天下《运劲》与《玄经谱》公开谱目评注及性相偏性，供「问真关」印证方向；严禁凭评注白嫖习得各派镇山运劲或无品级《玄经》。",
        "    - 秘库正本赐阅: 唯秋闱折桂、过问真关、立司玄大功或四阶宿老奏请天子敕准者，方得按武绩借阅朝廷秘库自有之官藏《运劲》或《玄经》正本；凡江湖他派运劲仅可由三阶以上尖子凭重额武绩请武成监具函向原派交涉访学考校求艺，各派镇山孤本《玄经》与外番封存残档则一律仅有评注备案、不可借练亦不代求。",
        "  甲部_天下运劲法门评注（仅列性相与源流评注）:",
        *fmt_rows(groups["f3_yunjin"]),
        "  乙部_玄经谱公开评注与封存残档（无品级·仅列谱目评注）:",
        *fmt_rows(groups["f3_xuanjing"]),
        "</藏兵阁_三层玄经与运劲谱>",
        "",
    ]

    texts = {
        "藏兵阁_一层正本总目": "\n".join(f1_lines),
        "藏兵阁_二层拆解注本": "\n".join(f2_lines),
        "藏兵阁_三层玄经与运劲谱": "\n".join(f3_lines),
    }
    stats = {
        "raw": len(raw),
        "dedup": len(dedup),
        "f1": len(groups["f1_official"]) + len(groups["f1_common"]),
        "f2": len(groups["f2_orthodox"]) + len(groups["f2_counter"]),
        "f3": len(groups["f3_yunjin"]) + len(groups["f3_xuanjing"]),
    }
    return texts, stats


def main() -> int:
    ap = argparse.ArgumentParser(description="Compile 武成监·藏兵阁 3-floor catalogs.")
    ap.add_argument("--check", action="store_true", help="Check whether generated catalog files are up to date.")
    args = ap.parse_args()

    texts, stats = build_catalog_texts()
    if args.check:
        drifts = []
        for stem, path, *_ in CATALOG_SPECS:
            expected = texts[stem]
            if not path.exists():
                drifts.append(f"Missing catalog file: {path.relative_to(ROOT)}")
                continue
            actual = path.read_text(encoding="utf-8")
            if actual != expected:
                drifts.append(f"Out-of-sync catalog file: {path.relative_to(ROOT)} (run scripts/build_wucheng_catalog.py)")
        if drifts:
            for d in drifts:
                print(f"[FAIL] {d}")
            return 1
        print(
            f"[PASS] 藏兵阁三层分册同步 ({stats['dedup']} 门: 一层 {stats['f1']} / 二层 {stats['f2']} / 三层 {stats['f3']})."
        )
        return 0

    for stem, path, *_ in CATALOG_SPECS:
        content = texts[stem]
        path.write_text(content, encoding="utf-8")
        print(f"[OK] Wrote {path.relative_to(ROOT)} ({len(content)} chars)")
    print(
        f"[DONE] 藏兵阁三层总目已生成: 扫描 {stats['raw']} 条 -> 去重过滤后 {stats['dedup']} 门 "
        f"(一层正本 {stats['f1']} 门 / 二层注本与反制 {stats['f2']} 门 / 三层运劲与玄经 {stats['f3']} 门)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
