"""Build standalone interactive 2D directed relationship star-graph workbench.

Aesthetic aligned with build/前端视觉预览.html (Song-Ming Xuan paper, serif ink,
muted mineral palette, golden corner accents, minimal chrome, zero clutter):
  - All ~284 named characters displayed together on ONE unified 12-province canvas
  - Strictly restrained 2-color node scheme: Male = mineral slate blue, Female = muted blossom pink
  - Finalized Polyphony (骨相+心相) characters marked with a slender gold halo
  - Interactive click-to-highlight web right on the full map + direct canvas click-to-link mode
  - Zero-CDN, 100% offline-ready single HTML file: 人物关系星状图.html
"""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHAR_ROOT = ROOT / "Source" / "Character"
POLY_ROOT = ROOT / "Source" / "Polyphony"
RANK_ROOT = ROOT / "Source" / "World Lore" / "Rankings"
REL_JSON = ROOT / "data" / "人物关系图谱.json"
OUT_HTML = ROOT / "人物关系星状图.html"

PROVINCE_ORDER = [
    "燕云", "徐海", "秦川", "汴京",
    "襄州", "荆州", "巴蜀", "云滇",
    "九华", "江南", "杭州", "东越",
]

# Spacious 12-province geographic map coordinates on unified 284-person scroll
PROVINCE_COORDS = {
    "燕云": (-0.34, -0.82),
    "徐海": (0.36, -0.78),
    "秦川": (-0.82, -0.32),
    "汴京": (0.04, -0.26),
    "襄州": (-0.24, 0.16),
    "荆州": (-0.12, 0.60),
    "巴蜀": (-0.84, 0.30),
    "云滇": (-0.70, 0.82),
    "九华": (0.28, 0.44),
    "江南": (0.64, 0.08),
    "杭州": (0.86, 0.42),
    "东越": (0.70, 0.84),
}

# Restrained Song-Ming mineral palette for edges (mapped over the 6 semantic attitudes)
ATTITUDE_PALETTE = {
    "warm":    {"label": "亲近", "color": "#2f746f"},
    "respect": {"label": "赏识", "color": "#3d6e8c"},
    "deal":    {"label": "交易", "color": "#ad823a"},
    "wary":    {"label": "提防", "color": "#736987"},
    "complex": {"label": "复杂", "color": "#9a5d73"},
    "hostile": {"label": "死敌", "color": "#a93b37"},
}


def parse_field(text: str, key: str) -> str:
    m = re.search(rf"^\s*{re.escape(key)}:\s*(.+)$", text, re.MULTILINE)
    return m.group(1).strip() if m else ""


def parse_rankings() -> dict[str, str]:
    badges: dict[str, str] = {}
    files = [
        ("龑榜", RANK_ROOT / "流年鉴_龑榜.txt"),
        ("虬榜", RANK_ROOT / "流年鉴_虬榜.txt"),
        ("鸷榜", RANK_ROOT / "流年鉴_鸷榜.txt"),
    ]
    for board, path in files:
        if not path.exists():
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        for line in text.splitlines():
            m = re.match(r"^\s*-\s*第([^:：]+)席[:：]\s*([^｜|]+)", line)
            if m:
                badges[m.group(2).strip()] = f"{board}·第{m.group(1).strip()}席"
    return badges


def load_characters() -> list[dict]:
    rankings = parse_rankings()
    chars: list[dict] = []
    for p in sorted(CHAR_ROOT.rglob("人物详情_*.txt")):
        prov = p.parent.name
        name = p.stem.replace("人物详情_", "")
        poly_bio = POLY_ROOT / prov / f"骨相_{name}.txt"
        raw = (poly_bio if poly_bio.exists() else p).read_text(encoding="utf-8", errors="ignore")
        faction_raw = parse_field(raw, "所属势力")
        faction = re.sub(r"（.*$", "", faction_raw).strip() or "独行"
        identity = parse_field(raw, "身份")
        age = parse_field(raw, "年龄")
        gender = parse_field(raw, "性别")
        realm = parse_field(raw, "境界")
        weapon = parse_field(raw, "兵刃")
        trait = parse_field(raw, "特征")

        poly_heart = POLY_ROOT / prov / f"心相_{name}.txt"
        poly_legacy = POLY_ROOT / prov / f"人物性情_{name}.txt"
        legacy_file = CHAR_ROOT / prov / f"人物性情_{name}.txt"
        if poly_heart.exists() or poly_legacy.exists():
            voice_status = "polyphony"
        elif legacy_file.exists():
            voice_status = "legacy"
        else:
            voice_status = "bio_only"

        is_hidden = "绝密" in raw or "表面：" in identity or "表面:" in identity
        chars.append({
            "id": name,
            "name": name,
            "province": prov,
            "faction": faction,
            "identity": re.sub(r"（[^（）]*严禁[^（）]*）", "", identity).strip(),
            "age": age,
            "gender": "男" if "男" in gender else "女",
            "realm": realm,
            "weapon": weapon,
            "trait": trait[:200],
            "voiceStatus": voice_status,
            "isHidden": is_hidden,
            "ranking": rankings.get(name, ""),
        })
    return chars


def build() -> None:
    chars = load_characters()
    char_ids = {c["id"] for c in chars}
    rel_data = json.loads(REL_JSON.read_text(encoding="utf-8"))
    relations = rel_data["relations"]

    missing: list[str] = []
    valid_relations: list[dict] = []
    for idx, r in enumerate(relations):
        s, t = r.get("source", ""), r.get("target", "")
        if s not in char_ids or t not in char_ids:
            missing.append(f"#{idx}: {s} -> {t}")
            continue
        item = dict(r)
        item.setdefault("id", f"rel_{idx + 1}")
        item.setdefault("secret", False)
        item.setdefault("status", "canon")
        valid_relations.append(item)

    if missing:
        print("[WARN] Unmatched relation endpoints:", missing)

    payload = {
        "meta": rel_data.get("meta", {}),
        "provinceOrder": PROVINCE_ORDER,
        "provinceCoords": PROVINCE_COORDS,
        "attitudes": ATTITUDE_PALETTE,
        "characters": chars,
        "relations": valid_relations,
    }

    data_json = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")
    html_doc = HTML_TEMPLATE.replace("__DATA_PAYLOAD__", data_json)
    OUT_HTML.write_text(html_doc, encoding="utf-8")
    poly_count = sum(1 for c in chars if c["voiceStatus"] == "polyphony")
    legacy_count = sum(1 for c in chars if c["voiceStatus"] == "legacy")
    print(
        f"[OK] Built {OUT_HTML.name}: {len(chars)} characters "
        f"(polyphony={poly_count}, legacy={legacy_count}, bio_only={len(chars)-poly_count-legacy_count}), "
        f"{len(valid_relations)} directed relations."
    )


HTML_TEMPLATE = r"""<!DOCTYPE html>
<html lang="zh-CN" data-tone="paper">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>刀剑遣流年 · 十二州人物星谱</title>
<style>
  :root {
    --bg-canvas: #ece4d5;
    --bg-canvas-glow: rgba(248, 244, 234, 0.85);
    --paper: #f7f3e8;
    --paper-deep: #efe8da;
    --ink: #1a2328;
    --ink-soft: #48545b;
    --ink-mute: #7c8488;
    --gold: #ad8a4b;
    --gold-line: rgba(173, 138, 75, 0.34);
    --gold-soft: rgba(173, 138, 75, 0.13);
    --red: #a9322c;
    --cel: #2a5b60;
    --male: #567ea3;
    --male-stroke: #395975;
    --female: #d17c8b;
    --female-stroke: #a15262;
    --halo-fill: rgba(173, 138, 75, 0.045);
    --halo-stroke: rgba(173, 138, 75, 0.28);
    --node-halo: #f7f3e8;
    --shadow: 0 10px 28px rgba(18, 26, 32, 0.10);
    --serif: "Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", "FangSong", serif;
  }
  html[data-tone="night"] {
    --bg-canvas: #141312;
    --bg-canvas-glow: rgba(34, 31, 27, 0.72);
    --paper: #1c1a17;
    --paper-deep: #171513;
    --ink: #ece5d8;
    --ink-soft: #b6aea0;
    --ink-mute: #7d776d;
    --gold: #c9a45f;
    --gold-line: rgba(201, 164, 95, 0.28);
    --gold-soft: rgba(201, 164, 95, 0.14);
    --red: #c95750;
    --cel: #5ea39f;
    --male: #6592bd;
    --male-stroke: #9bc0e3;
    --female: #dc8a98;
    --female-stroke: #f0b5c0;
    --halo-fill: rgba(201, 164, 95, 0.035);
    --halo-stroke: rgba(201, 164, 95, 0.20);
    --node-halo: #141312;
    --shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
  }

  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden;
    background: var(--bg-canvas); color: var(--ink);
    font-family: var(--serif); font-size: 13px;
    transition: background .25s ease, color .25s ease;
  }

  /* Full-screen scroll canvas */
  .stage {
    position: fixed; inset: 0;
    background: radial-gradient(circle at 48% 46%, var(--bg-canvas-glow), var(--bg-canvas) 74%);
  }
  svg#graph {
    width: 100%; height: 100%; display: block; cursor: grab; user-select: none;
  }
  svg#graph.panning { cursor: grabbing; }
  svg#graph.linking { cursor: crosshair; }

  /* Floating Top Bar (Xuan-paper luxury card with gold corner brackets) */
  .topbar {
    position: fixed; top: 14px; left: 16px; right: 16px; z-index: 20;
    display: flex; align-items: center; gap: 10px; flex-wrap: nowrap;
    padding: 9px 16px; border-radius: 4px;
    background: linear-gradient(180deg, var(--paper) 0%, var(--paper-deep) 100%);
    border: 1px solid var(--gold-line);
    box-shadow: var(--shadow);
  }
  .topbar::before, .topbar::after,
  .drawer::before, .drawer::after {
    content: ""; position: absolute; width: 10px; height: 10px;
    border-color: var(--gold); border-style: solid; pointer-events: none; opacity: 0.72;
  }
  .topbar::before, .drawer::before { top: 5px; left: 5px; border-width: 1px 0 0 1px; }
  .topbar::after, .drawer::after { bottom: 5px; right: 5px; border-width: 0 1px 1px 0; }

  .brand {
    display: flex; align-items: center; gap: 9px; white-space: nowrap; margin-right: 6px;
  }
  .seal {
    width: 6px; height: 6px; border-radius: 50%; background: var(--red); flex-shrink: 0;
  }
  .brand h1 {
    margin: 0; font-size: 16px; font-weight: 600; letter-spacing: 0.2em; color: var(--ink);
  }
  .brand .stat {
    font-size: 11.5px; color: var(--ink-mute); letter-spacing: 0.08em;
  }

  .search-wrap { position: relative; width: 190px; }
  .search-input {
    width: 100%; padding: 5px 10px; border-radius: 3px;
    border: 1px solid var(--gold-line); background: transparent; color: var(--ink);
    font-family: var(--serif); font-size: 12.5px; outline: none; letter-spacing: 0.05em;
  }
  .search-input:focus { border-color: var(--gold); background: var(--paper); }
  .search-drop {
    position: absolute; top: calc(100% + 4px); left: 0; right: 0;
    max-height: 280px; overflow-y: auto; z-index: 40;
    background: var(--paper); border: 1px solid var(--gold-line); border-radius: 3px;
    box-shadow: var(--shadow); display: none;
  }
  .search-item {
    display: flex; align-items: center; gap: 7px; padding: 6px 10px; cursor: pointer;
    border-bottom: 1px solid rgba(173,138,75,0.10); font-size: 12.5px;
  }
  .search-item:hover { background: var(--gold-soft); }
  .search-item .sm { margin-left: auto; font-size: 11px; color: var(--ink-mute); }

  .vdiv { width: 1px; height: 18px; background: var(--gold-line); flex-shrink: 0; }

  .ctrl-select {
    padding: 5px 8px; border-radius: 3px; border: 1px solid var(--gold-line);
    background: var(--paper); color: var(--ink); font-family: var(--serif);
    font-size: 12px; outline: none; cursor: pointer; letter-spacing: 0.06em;
  }

  .btn {
    appearance: none; border: 1px solid var(--gold-line); background: transparent;
    color: var(--ink-soft); padding: 5px 11px; border-radius: 3px;
    font-family: var(--serif); font-size: 12px; letter-spacing: 0.1em;
    cursor: pointer; transition: all .16s; white-space: nowrap;
  }
  .btn:hover { border-color: var(--gold); color: var(--ink); background: var(--gold-soft); }
  .btn.active {
    border-color: var(--red); color: var(--red); background: rgba(169, 50, 44, 0.08);
    font-weight: 600;
  }
  .btn-gold {
    border-color: var(--gold); color: var(--ink); background: var(--gold-soft); font-weight: 600;
  }
  .btn-danger {
    border-color: rgba(169, 50, 44, 0.45); color: var(--red);
  }
  .spacer { flex: 1; }

  /* Minimal bottom-left legend pill */
  .legend-pill {
    position: fixed; left: 16px; bottom: 16px; z-index: 15;
    display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
    padding: 7px 14px; border-radius: 3px;
    background: var(--paper); border: 1px solid var(--gold-line);
    box-shadow: var(--shadow); font-size: 11.5px; color: var(--ink-soft);
    letter-spacing: 0.08em;
  }
  .lg-item { display: inline-flex; align-items: center; gap: 5px; cursor: pointer; }
  .lg-item.off { opacity: 0.3; }
  .dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
  .dot-ring {
    width: 11px; height: 11px; border-radius: 50%; display: inline-block;
    border: 1.6px solid var(--gold); background: transparent;
  }
  .line-sw { width: 14px; height: 2px; display: inline-block; border-radius: 1px; }

  /* Link-mode floating banner */
  .link-banner {
    position: fixed; top: 68px; left: 50%; transform: translateX(-50%); z-index: 25;
    padding: 6px 16px; border-radius: 3px; display: none;
    background: var(--paper); border: 1px solid var(--red); color: var(--red);
    box-shadow: var(--shadow); font-size: 12.5px; letter-spacing: 0.1em;
  }

  /* Collapsible Right Xuan-paper Drawer */
  .drawer {
    position: fixed; top: 68px; right: 16px; bottom: 16px; width: 336px; z-index: 20;
    background: linear-gradient(180deg, var(--paper) 0%, var(--paper-deep) 100%);
    border: 1px solid var(--gold-line); border-radius: 4px; box-shadow: var(--shadow);
    display: flex; flex-direction: column; overflow: hidden;
    transition: transform .22s ease, opacity .2s ease;
  }
  .drawer.hidden { transform: translateX(370px); opacity: 0; pointer-events: none; }
  .drawer-scroll { flex: 1; overflow-y: auto; }
  .drawer-head {
    padding: 15px 18px 12px; border-bottom: 1px solid var(--gold-line);
    position: relative;
  }
  .drawer-close {
    position: absolute; top: 11px; right: 12px; border: none; background: transparent;
    color: var(--ink-mute); font-size: 16px; cursor: pointer; padding: 2px 6px;
  }
  .drawer-close:hover { color: var(--ink); }
  .char-title {
    display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 0 0 6px;
    font-size: 19px; font-weight: 600; letter-spacing: 0.14em; color: var(--ink);
  }
  .chip {
    font-size: 10.5px; padding: 1px 7px; border-radius: 2px; font-weight: 500;
    letter-spacing: 0.08em; border: 1px solid var(--gold-line); color: var(--ink-soft);
  }
  .chip-gold { border-color: var(--gold); color: var(--gold); }
  .chip-cel { border-color: rgba(42,91,96,0.45); color: var(--cel); }
  .chip-red { border-color: rgba(169,50,44,0.45); color: var(--red); }
  .bio-meta {
    font-size: 12px; color: var(--ink-soft); line-height: 1.7; letter-spacing: 0.04em;
  }
  .bio-trait {
    margin-top: 8px; padding: 8px 10px; border-left: 2px solid var(--gold);
    background: var(--gold-soft); font-size: 12px; line-height: 1.7; color: var(--ink);
  }
  .rel-sec { padding: 12px 18px; border-bottom: 1px solid var(--gold-line); }
  .rel-sec h3 {
    margin: 0 0 9px; font-size: 12px; font-weight: 600; letter-spacing: 0.16em;
    color: var(--cel); display: flex; justify-content: space-between;
  }
  .rel-card {
    padding: 8px 10px; margin-bottom: 7px; border-radius: 3px; cursor: pointer;
    border: 1px solid var(--gold-line); background: rgba(255,255,255,0.28);
    transition: all .15s;
  }
  html[data-tone="night"] .rel-card { background: rgba(255,255,255,0.03); }
  .rel-card:hover, .rel-card.sel { border-color: var(--gold); background: var(--gold-soft); }
  .rel-card-top {
    display: flex; align-items: center; gap: 6px; margin-bottom: 4px; flex-wrap: wrap;
  }
  .rel-peer { font-weight: 600; font-size: 13px; color: var(--ink); letter-spacing: 0.06em; }
  .rel-att {
    font-size: 10.5px; padding: 0.5px 6px; border-radius: 2px; color: #fff; letter-spacing: 0.06em;
  }
  .rel-lbl { font-size: 11.5px; color: var(--ink); font-weight: 600; margin-bottom: 2px; }
  .rel-desc { font-size: 11.5px; color: var(--ink-soft); line-height: 1.6; }

  .ed-sec { padding: 13px 18px 18px; }
  .ed-sec h3 {
    margin: 0 0 10px; font-size: 12px; font-weight: 600; letter-spacing: 0.16em; color: var(--gold);
  }
  .f-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .field { margin-bottom: 8px; }
  .field label { display: block; font-size: 11px; color: var(--ink-mute); margin-bottom: 3px; letter-spacing: 0.06em; }
  .field input, .field select, .field textarea {
    width: 100%; padding: 6px 8px; border-radius: 3px;
    border: 1px solid var(--gold-line); background: var(--paper); color: var(--ink);
    font-family: var(--serif); font-size: 12px; outline: none;
  }
  .field input:focus, .field select:focus, .field textarea:focus { border-color: var(--gold); }
  .field textarea { min-height: 56px; resize: vertical; line-height: 1.6; }
  .btn-row { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }

  /* Floating Xuan Tooltip */
  .tooltip {
    position: fixed; pointer-events: none; z-index: 50; display: none;
    max-width: 300px; padding: 10px 13px; border-radius: 3px;
    background: var(--paper); border: 1px solid var(--gold);
    box-shadow: var(--shadow); font-size: 12px; line-height: 1.65; color: var(--ink);
  }
  .tooltip .tt-h { font-weight: 700; font-size: 13px; letter-spacing: 0.08em; margin-bottom: 2px; }
  .tooltip .tt-m { font-size: 11px; color: var(--ink-mute); margin-bottom: 4px; }

  /* SVG elements */
  .prov-title {
    font-family: var(--serif); font-size: 16px; font-weight: 600;
    letter-spacing: 0.32em; text-anchor: middle; fill: var(--ink-soft);
    opacity: 0.72; pointer-events: none;
  }
  .edge-path { fill: none; transition: opacity .16s, stroke-width .16s; }
  .edge-hit { fill: none; stroke: transparent; stroke-width: 14; cursor: pointer; }
  .edge-pill-bg { fill: var(--paper); stroke-width: 0.8; rx: 2; ry: 2; }
  .edge-pill-txt {
    font-family: var(--serif); font-size: 10.5px; text-anchor: middle;
    dominant-baseline: middle; pointer-events: none; letter-spacing: 0.04em;
  }
  .node-g { cursor: pointer; transition: opacity .16s; }
  .node-name {
    font-family: var(--serif); font-size: 11.5px; fill: var(--ink);
    text-anchor: middle; letter-spacing: 0.06em;
    paint-order: stroke; stroke: var(--node-halo); stroke-width: 3.4px; stroke-linejoin: round;
    pointer-events: none;
  }
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-thumb { background: var(--gold-line); border-radius: 3px; }
</style>
</head>
<body>

<div class="stage">
  <svg id="graph" xmlns="http://www.w3.org/2000/svg">
    <defs id="svgDefs"></defs>
    <g id="viewport">
      <g id="layerBg"></g>
      <g id="layerEdges"></g>
      <g id="layerNodes"></g>
    </g>
  </svg>
</div>

<!-- Floating Top Bar -->
<header class="topbar">
  <div class="brand">
    <span class="seal"></span>
    <h1>十二州人物星谱</h1>
    <span class="stat" id="statsText"></span>
  </div>

  <div class="search-wrap">
    <input id="searchInput" class="search-input" placeholder="寻人 / 势力 / 州域" autocomplete="off" />
    <div class="search-drop" id="searchDrop"></div>
  </div>

  <select id="provFilter" class="ctrl-select" title="按州筛选">
    <option value="ALL">天下十二州</option>
  </select>

  <button class="btn" id="btnConnectedOnly" title="切换显示全部 284 人或仅显示已有连线人物">全员二八四</button>
  <button class="btn" id="btnSecret" title="显隐绝密暗线">含绝密</button>
  <div class="vdiv"></div>
  <button class="btn" id="btnLinkMode" title="点选两人直接在图上拉线">连线</button>
  <button class="btn" id="btnReset">归位</button>
  <button class="btn" id="btnTone">墨夜</button>

  <div class="spacer"></div>
  <button class="btn" id="btnImport">导入</button>
  <input type="file" id="fileImport" accept=".json" style="display:none" />
  <button class="btn btn-gold" id="btnExport">导出图谱</button>
  <button class="btn" id="btnRestore" title="恢复文件默认图谱">重置</button>
</header>

<div class="link-banner" id="linkBanner"></div>

<!-- Minimal Bottom-Left Legend -->
<div class="legend-pill" id="legendPill">
  <span class="lg-item" style="cursor:default"><span class="dot" style="background:var(--male)"></span>男</span>
  <span class="lg-item" style="cursor:default"><span class="dot" style="background:var(--female)"></span>女</span>
  <span class="lg-item" style="cursor:default"><span class="dot-ring"></span>已定骨相心相</span>
  <span style="color:var(--gold-line)">|</span>
  <span id="attLegendHost" style="display:inline-flex;gap:10px;align-items:center"></span>
</div>

<!-- Collapsible Right Drawer -->
<aside class="drawer hidden" id="drawer">
  <div class="drawer-scroll" id="drawerScroll"></div>
</aside>

<div class="tooltip" id="tooltip"></div>

<script>
const RAW_DATA = __DATA_PAYLOAD__;
const STORAGE_KEY = "djqln_relation_graph_v2";

let relations = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return RAW_DATA.relations.map(r => ({ ...r }));
})();

const charMap = new Map(RAW_DATA.characters.map(c => [c.id, c]));

const state = {
  selectedNodeId: null,
  selectedEdgeId: null,
  linkMode: false,
  linkSourceId: null,
  connectedOnly: false,   // Default FALSE => ALL 284 characters shown on one unified map!
  showSecret: true,
  provinceFilter: "ALL",
  activeAttitudes: new Set(Object.keys(RAW_DATA.attitudes)),
  zoom: 0.44,
  panX: 0,
  panY: 16,
  customPositions: new Map(),
};

const svg = document.getElementById("graph");
const svgDefs = document.getElementById("svgDefs");
const viewport = document.getElementById("viewport");
const layerBg = document.getElementById("layerBg");
const layerEdges = document.getElementById("layerEdges");
const layerNodes = document.getElementById("layerNodes");
const tooltip = document.getElementById("tooltip");
const drawer = document.getElementById("drawer");
const drawerScroll = document.getElementById("drawerScroll");
const linkBanner = document.getElementById("linkBanner");

function saveLocal() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(relations)); } catch (e) {}
}

function buildArrowMarkers() {
  svgDefs.innerHTML = "";
  Object.entries(RAW_DATA.attitudes).forEach(([key, info]) => {
    const marker = document.createElementNS("http://www.w3.org/2000/svg", "marker");
    marker.setAttribute("id", `arr_${key}`);
    marker.setAttribute("viewBox", "0 -4.5 9 9");
    marker.setAttribute("refX", "8.2");
    marker.setAttribute("refY", "0");
    marker.setAttribute("markerWidth", "6");
    marker.setAttribute("markerHeight", "6");
    marker.setAttribute("orient", "auto");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M0,-3.6L8.5,0L0,3.6Z");
    path.setAttribute("fill", info.color);
    marker.appendChild(path);
    svgDefs.appendChild(marker);
  });
}

function getFilteredRelations() {
  return relations.filter(r => {
    if (!state.activeAttitudes.has(r.attitude)) return false;
    if (!state.showSecret && r.secret) return false;
    return charMap.has(r.source) && charMap.has(r.target);
  });
}

// Compute spacious 12-province unified positions for ALL 284 characters
const BASE_SCALE_X = 1280;
const BASE_SCALE_Y = 920;

function computePositions(nodes, edges) {
  const pos = new Map();
  const byProv = new Map();
  nodes.forEach(n => {
    if (!byProv.has(n.province)) byProv.set(n.province, []);
    byProv.get(n.province).push(n);
  });
  const deg = new Map();
  edges.forEach(e => {
    deg.set(e.source, (deg.get(e.source) || 0) + 1);
    deg.set(e.target, (deg.get(e.target) || 0) + 1);
  });

  byProv.forEach((list, prov) => {
    const [nx, ny] = RAW_DATA.provinceCoords[prov] || [0, 0];
    const cx = nx * BASE_SCALE_X, cy = ny * BASE_SCALE_Y;
    // Order: finalized polyphony first, then highest degree, then faction grouping, then name
    list.sort((a, b) => {
      const pa = a.voiceStatus === "polyphony" ? 1 : 0;
      const pb = b.voiceStatus === "polyphony" ? 1 : 0;
      if (pb !== pa) return pb - pa;
      const da = deg.get(a.id) || 0, db = deg.get(b.id) || 0;
      if (db !== da) return db - da;
      return a.faction.localeCompare(b.faction, "zh") || a.name.localeCompare(b.name, "zh");
    });

    // Clean concentric rings with generous spacing so names never collide
    const rings = [
      { cap: 1, r: 0 },
      { cap: 7, r: 78 },
      { cap: 13, r: 152 },
      { cap: 20, r: 226 },
    ];
    let idx = 0;
    for (let ri = 0; ri < rings.length && idx < list.length; ri++) {
      const { cap, r } = rings[ri];
      const slice = list.slice(idx, idx + cap);
      slice.forEach((n, j) => {
        if (r === 0) {
          pos.set(n.id, { x: cx, y: cy });
        } else {
          const ang = -Math.PI / 2 + (2 * Math.PI * j) / slice.length + ri * 0.28;
          pos.set(n.id, { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r });
        }
      });
      idx += slice.length;
    }
  });

  nodes.forEach(n => {
    if (state.customPositions.has(n.id)) pos.set(n.id, state.customPositions.get(n.id));
  });
  return pos;
}

function updateTransform() {
  const rect = svg.getBoundingClientRect();
  const tx = rect.width / 2 + state.panX;
  const ty = rect.height / 2 + state.panY;
  viewport.setAttribute("transform", `translate(${tx},${ty}) scale(${state.zoom})`);
}

function centerOnNode(id, targetZoom = 0.95) {
  const { nodes, edges } = getVisibleData();
  const pos = computePositions(nodes, edges);
  const p = pos.get(id);
  if (!p) return;
  state.zoom = targetZoom;
  state.panX = -p.x * state.zoom - (drawer.classList.contains("hidden") ? 0 : 120);
  state.panY = -p.y * state.zoom + 16;
  updateTransform();
}

function getVisibleData() {
  const fRels = getFilteredRelations();
  const connected = new Set();
  fRels.forEach(r => { connected.add(r.source); connected.add(r.target); });

  const nodes = RAW_DATA.characters.filter(c => {
    if (state.provinceFilter !== "ALL" && c.province !== state.provinceFilter) return false;
    if (state.connectedOnly && !connected.has(c.id)) return false;
    return true;
  });
  const nodeSet = new Set(nodes.map(n => n.id));
  const edges = fRels.filter(r => nodeSet.has(r.source) && nodeSet.has(r.target));
  return { nodes, edges };
}

function renderGraph() {
  const { nodes, edges } = getVisibleData();
  const pos = computePositions(nodes, edges);

  const polyCnt = RAW_DATA.characters.filter(c => c.voiceStatus === "polyphony").length;
  document.getElementById("statsText").textContent = `${nodes.length}人 · ${relations.length}线 · 已定${polyCnt}`;

  layerBg.innerHTML = "";
  layerEdges.innerHTML = "";
  layerNodes.innerHTML = "";

  // Determine active neighborhood when a node or edge is selected
  const activeNode = state.selectedNodeId;
  const activeEdge = state.selectedEdgeId ? relations.find(r => r.id === state.selectedEdgeId) : null;
  const neighborSet = new Set();
  if (activeNode) {
    neighborSet.add(activeNode);
    edges.forEach(e => {
      if (e.source === activeNode || e.target === activeNode) {
        neighborSet.add(e.source);
        neighborSet.add(e.target);
      }
    });
  }
  const hasFocus = Boolean(activeNode);

  // Subtle Xuan-paper province territories
  const shownProvs = new Set(nodes.map(n => n.province));
  shownProvs.forEach(prov => {
    const [nx, ny] = RAW_DATA.provinceCoords[prov] || [0, 0];
    const cx = nx * BASE_SCALE_X, cy = ny * BASE_SCALE_Y;
    const cnt = nodes.filter(n => n.province === prov).length;
    const rad = cnt > 22 ? 252 : (cnt > 14 ? 205 : 168);

    const halo = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    halo.setAttribute("cx", String(cx)); halo.setAttribute("cy", String(cy)); halo.setAttribute("r", String(rad));
    halo.setAttribute("fill", "var(--halo-fill)");
    halo.setAttribute("stroke", "var(--halo-stroke)");
    halo.setAttribute("stroke-width", "1");
    halo.setAttribute("stroke-dasharray", "3 6");
    layerBg.appendChild(halo);

    const title = document.createElementNS("http://www.w3.org/2000/svg", "text");
    title.setAttribute("x", String(cx));
    title.setAttribute("y", String(cy - rad - 12));
    title.setAttribute("class", "prov-title");
    title.textContent = prov;
    layerBg.appendChild(title);
  });

  const pairSet = new Set(edges.map(e => `${e.source}__${e.target}`));
  const deg = new Map();
  edges.forEach(e => {
    deg.set(e.source, (deg.get(e.source) || 0) + 1);
    deg.set(e.target, (deg.get(e.target) || 0) + 1);
  });

  function nodeRadius(c) {
    const d = deg.get(c.id) || 0;
    const base = c.voiceStatus === "polyphony" ? 13 : (c.voiceStatus === "legacy" ? 10.5 : 8.5);
    return Math.min(18, base + Math.min(4.5, d * 0.45));
  }

  // Render edges (clean & uncluttered; pill labels ONLY appear on focused edges!)
  const focusedEdgePillQueue = [];

  edges.forEach(e => {
    const p1 = pos.get(e.source), p2 = pos.get(e.target);
    if (!p1 || !p2) return;
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist, uy = dy / dist;
    const r1 = nodeRadius(charMap.get(e.source)) + 3;
    const r2 = nodeRadius(charMap.get(e.target)) + 6;
    const sx = p1.x + ux * r1, sy = p1.y + uy * r1;
    const ex = p2.x - ux * r2, ey = p2.y - uy * r2;

    const hasRev = pairSet.has(`${e.target}__${e.source}`);
    const offset = hasRev ? Math.min(46, Math.max(18, dist * 0.11)) : Math.min(28, dist * 0.06);
    const nx = -uy, ny = ux;
    const mx = (sx + ex) / 2 + nx * offset;
    const my = (sy + ey) / 2 + ny * offset;

    const att = RAW_DATA.attitudes[e.attitude] || { color: "#7c8488", label: e.attitude };
    const isSelEdge = state.selectedEdgeId === e.id;
    const isDirect = activeNode && (e.source === activeNode || e.target === activeNode);

    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    const dStr = `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", dStr);
    path.setAttribute("class", "edge-path");
    path.setAttribute("stroke", att.color);
    if (isSelEdge) {
      path.setAttribute("stroke-width", "2.8");
      path.setAttribute("stroke-opacity", "0.98");
    } else if (isDirect) {
      path.setAttribute("stroke-width", "1.9");
      path.setAttribute("stroke-opacity", "0.88");
    } else if (hasFocus) {
      path.setAttribute("stroke-width", "0.9");
      path.setAttribute("stroke-opacity", "0.10");
    } else {
      path.setAttribute("stroke-width", "1.25");
      path.setAttribute("stroke-opacity", "0.46");
    }
    if (e.status === "draft") path.setAttribute("stroke-dasharray", "5 4");
    if (!hasFocus || isDirect || isSelEdge) {
      path.setAttribute("marker-end", `url(#arr_${e.attitude})`);
    }
    g.appendChild(path);

    const hit = document.createElementNS("http://www.w3.org/2000/svg", "path");
    hit.setAttribute("d", dStr);
    hit.setAttribute("class", "edge-hit");
    hit.addEventListener("mouseenter", ev => {
      path.setAttribute("stroke-width", "2.8");
      path.setAttribute("stroke-opacity", "1");
      path.setAttribute("marker-end", `url(#arr_${e.attitude})`);
      showEdgeTooltip(ev, e);
    });
    hit.addEventListener("mousemove", moveTooltip);
    hit.addEventListener("mouseleave", () => {
      renderEdgeRestStyle(path, isSelEdge, isDirect, hasFocus, e.attitude);
      hideTooltip();
    });
    hit.addEventListener("click", ev => {
      ev.stopPropagation();
      state.selectedEdgeId = e.id;
      state.selectedNodeId = e.source;
      openDrawer();
      renderGraph();
      renderDrawer();
    });
    g.appendChild(hit);
    layerEdges.appendChild(g);

    // Queue compact label ONLY for the single selected edge (keeps canvas spotless!)
    if (isSelEdge) {
      const lx = 0.25 * sx + 0.5 * mx + 0.25 * ex;
      const ly = 0.25 * sy + 0.5 * my + 0.25 * ey;
      focusedEdgePillQueue.push({ lx, ly, text: e.label || att.label, color: att.color });
    }
  });

  focusedEdgePillQueue.forEach(item => {
    const w = Math.max(46, item.text.length * 11 + 14);
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", String(item.lx - w / 2));
    rect.setAttribute("y", String(item.ly - 9.5));
    rect.setAttribute("width", String(w));
    rect.setAttribute("height", "19");
    rect.setAttribute("class", "edge-pill-bg");
    rect.setAttribute("stroke", item.color);
    layerEdges.appendChild(rect);

    const txt = document.createElementNS("http://www.w3.org/2000/svg", "text");
    txt.setAttribute("x", String(item.lx));
    txt.setAttribute("y", String(item.ly + 0.5));
    txt.setAttribute("class", "edge-pill-txt");
    txt.setAttribute("fill", item.color);
    txt.textContent = item.text;
    layerEdges.appendChild(txt);
  });

  // Render all 284 nodes (strictly Male=Blue, Female=Pink!)
  nodes.forEach(c => {
    const p = pos.get(c.id);
    if (!p) return;
    const r = nodeRadius(c);
    const isMale = c.gender === "男";
    const fillCol = isMale ? "var(--male)" : "var(--female)";
    const strokeCol = isMale ? "var(--male-stroke)" : "var(--female-stroke)";
    const isSel = state.selectedNodeId === c.id;
    const isLinkSrc = state.linkMode && state.linkSourceId === c.id;
    const isDim = hasFocus && !neighborSet.has(c.id);

    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "node-g");
    g.setAttribute("transform", `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`);
    if (isDim) g.style.opacity = "0.18";

    // Finalized Polyphony slender gold ring
    if (c.voiceStatus === "polyphony" || isSel || isLinkSrc) {
      const ring = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      ring.setAttribute("r", String(r + (isSel || isLinkSrc ? 5 : 3.5)));
      ring.setAttribute("fill", "none");
      ring.setAttribute("stroke", isLinkSrc ? "var(--red)" : (isSel ? "var(--ink)" : "var(--gold)"));
      ring.setAttribute("stroke-width", isSel || isLinkSrc ? "1.8" : "1.4");
      g.appendChild(ring);
    }

    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("r", String(r));
    circle.setAttribute("fill", fillCol);
    circle.setAttribute("stroke", strokeCol);
    circle.setAttribute("stroke-width", "1.4");
    g.appendChild(circle);

    // Clean serif name ONLY (zero grey clutter under nodes!)
    const lbl = document.createElementNS("http://www.w3.org/2000/svg", "text");
    lbl.setAttribute("y", String(r + 14));
    lbl.setAttribute("class", "node-name");
    lbl.style.fontWeight = (isSel || c.voiceStatus === "polyphony") ? "600" : "400";
    lbl.textContent = c.name;
    g.appendChild(lbl);

    // Drag or click
    let dragStart = null, moved = false;
    g.addEventListener("mousedown", ev => {
      ev.stopPropagation();
      dragStart = { mx: ev.clientX, my: ev.clientY, nx: p.x, ny: p.y };
      moved = false;
      const onMove = mv => {
        if (state.linkMode) return;
        const ddx = (mv.clientX - dragStart.mx) / state.zoom;
        const ddy = (mv.clientY - dragStart.my) / state.zoom;
        if (Math.hypot(ddx, ddy) > 3) moved = true;
        if (moved) {
          state.customPositions.set(c.id, { x: dragStart.nx + ddx, y: dragStart.ny + ddy });
          renderGraph();
        }
      };
      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        if (!moved) handleNodeClick(c.id);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });

    g.addEventListener("mouseenter", ev => showNodeTooltip(ev, c));
    g.addEventListener("mousemove", moveTooltip);
    g.addEventListener("mouseleave", hideTooltip);

    layerNodes.appendChild(g);
  });

  updateTransform();
}

function renderEdgeRestStyle(path, isSelEdge, isDirect, hasFocus, attitude) {
  if (isSelEdge) {
    path.setAttribute("stroke-width", "2.8"); path.setAttribute("stroke-opacity", "0.98");
  } else if (isDirect) {
    path.setAttribute("stroke-width", "1.9"); path.setAttribute("stroke-opacity", "0.88");
  } else if (hasFocus) {
    path.setAttribute("stroke-width", "0.9"); path.setAttribute("stroke-opacity", "0.10");
    path.removeAttribute("marker-end");
  } else {
    path.setAttribute("stroke-width", "1.25"); path.setAttribute("stroke-opacity", "0.46");
    path.setAttribute("marker-end", `url(#arr_${attitude})`);
  }
}

function handleNodeClick(id) {
  if (state.linkMode) {
    if (!state.linkSourceId) {
      state.linkSourceId = id;
      state.selectedNodeId = id;
      updateLinkBanner();
      renderGraph();
    } else if (state.linkSourceId === id) {
      state.linkSourceId = null;
      updateLinkBanner();
      renderGraph();
    } else {
      const src = state.linkSourceId, dst = id;
      state.linkSourceId = null;
      state.linkMode = false;
      svg.classList.remove("linking");
      document.getElementById("btnLinkMode").classList.remove("active");
      updateLinkBanner();
      state.selectedNodeId = src;
      state.selectedEdgeId = null;
      openDrawer();
      renderGraph();
      renderDrawer({ prefillSource: src, prefillTarget: dst });
    }
    return;
  }

  state.selectedNodeId = id;
  state.selectedEdgeId = null;
  openDrawer();
  renderGraph();
  renderDrawer();
}

function updateLinkBanner() {
  if (!state.linkMode) {
    linkBanner.style.display = "none";
    return;
  }
  linkBanner.style.display = "block";
  linkBanner.textContent = state.linkSourceId
    ? `已选起点「${state.linkSourceId}」· 请点选终点人物`
    : "连线模式 · 请在图中点选起点人物";
}

function openDrawer() { drawer.classList.remove("hidden"); }
function closeDrawer() {
  drawer.classList.add("hidden");
  state.selectedNodeId = null;
  state.selectedEdgeId = null;
  renderGraph();
}

function showNodeTooltip(ev, c) {
  const relCnt = relations.filter(r => r.source === c.id || r.target === c.id).length;
  tooltip.innerHTML = `
    <div class="tt-h">${c.name}${c.ranking ? ` · ${c.ranking}` : ""}</div>
    <div class="tt-m">${c.province} · ${c.faction} · ${c.gender}${c.age ? " " + c.age + "岁" : ""}${c.realm ? " · " + c.realm : ""} · ${relCnt}条连线</div>
    <div>${c.identity || ""}</div>
  `;
  tooltip.style.display = "block";
  moveTooltip(ev);
}

function showEdgeTooltip(ev, e) {
  const att = RAW_DATA.attitudes[e.attitude] || { label: e.attitude, color: "var(--ink)" };
  tooltip.innerHTML = `
    <div class="tt-h" style="color:${att.color}">${e.source} → ${e.target} · ${att.label}</div>
    <div class="tt-m">${e.label || e.relation || ""}${e.secret ? " · 绝密" : ""}${e.status === "draft" ? " · 草稿" : ""}</div>
    <div>${e.desc || ""}</div>
  `;
  tooltip.style.display = "block";
  moveTooltip(ev);
}

function moveTooltip(ev) {
  let x = ev.clientX + 16, y = ev.clientY + 14;
  if (x + 310 > window.innerWidth) x = ev.clientX - 310;
  if (y + 130 > window.innerHeight) y = ev.clientY - 125;
  tooltip.style.left = `${Math.max(8, x)}px`;
  tooltip.style.top = `${Math.max(8, y)}px`;
}
function hideTooltip() { tooltip.style.display = "none"; }

function renderDrawer(opts = {}) {
  const c = charMap.get(state.selectedNodeId);
  if (!c) { drawer.classList.add("hidden"); return; }
  const outRels = relations.filter(r => r.source === c.id);
  const inRels = relations.filter(r => r.target === c.id);
  const editRel = state.selectedEdgeId ? relations.find(r => r.id === state.selectedEdgeId) : null;

  const relCard = (r, isOut) => {
    const peer = isOut ? r.target : r.source;
    const peerObj = charMap.get(peer);
    const att = RAW_DATA.attitudes[r.attitude] || { label: r.attitude, color: "#777" };
    return `
      <div class="rel-card ${state.selectedEdgeId === r.id ? "sel" : ""}" data-eid="${r.id}" data-peer="${peer}">
        <div class="rel-card-top">
          <span class="rel-peer">${isOut ? "→ " : "← "}${peer}</span>
          <span style="font-size:11px;color:var(--ink-mute)">${peerObj ? peerObj.province : ""}</span>
          <span class="rel-att" style="background:${att.color}">${att.label}</span>
          ${r.status === "draft" ? `<span class="chip">草稿</span>` : ""}
          ${r.secret ? `<span class="chip chip-red">绝密</span>` : ""}
        </div>
        ${r.label ? `<div class="rel-lbl">${r.label}</div>` : ""}
        <div class="rel-desc">${r.desc || ""}</div>
      </div>
    `;
  };

  const dlOpts = RAW_DATA.characters.map(ch => `<option value="${ch.id}">${ch.id}（${ch.province}·${ch.faction}）</option>`).join("");
  const attOpts = Object.entries(RAW_DATA.attitudes)
    .map(([k, v]) => `<option value="${k}" ${editRel && editRel.attitude === k ? "selected" : ""}>${v.label}</option>`)
    .join("");

  const preSrc = editRel ? editRel.source : (opts.prefillSource || c.id);
  const preDst = editRel ? editRel.target : (opts.prefillTarget || "");

  drawerScroll.innerHTML = `
    <div class="drawer-head">
      <button class="drawer-close" id="btnCloseDrawer" title="收起">×</button>
      <div class="char-title">
        <span>${c.name}</span>
        ${c.voiceStatus === "polyphony" ? `<span class="chip chip-gold">已定骨相心相</span>` : ""}
        ${c.ranking ? `<span class="chip chip-cel">${c.ranking}</span>` : ""}
        ${c.isHidden ? `<span class="chip chip-red">绝密</span>` : ""}
      </div>
      <div class="bio-meta">
        ${c.province} · ${c.faction} · ${c.gender}${c.age ? " " + c.age + "岁" : ""}${c.realm ? " · " + c.realm : ""}<br/>
        ${c.identity || ""}${c.weapon ? `<br/>兵刃：${c.weapon}` : ""}
      </div>
      ${c.trait ? `<div class="bio-trait">${c.trait}</div>` : ""}
      <div class="btn-row">
        <button class="btn btn-gold" id="btnLocateNode">居中定位</button>
        <button class="btn" id="btnStartLinkFrom">由此人拉线</button>
      </div>
    </div>

    <div class="rel-sec">
      <h3><span>${c.name} 看他人</span><span>${outRels.length}</span></h3>
      ${outRels.length ? outRels.map(r => relCard(r, true)).join("") : `<div style="font-size:11.5px;color:var(--ink-mute)">尚无出边</div>`}
    </div>

    <div class="rel-sec">
      <h3><span>他人看 ${c.name}</span><span>${inRels.length}</span></h3>
      ${inRels.length ? inRels.map(r => relCard(r, false)).join("") : `<div style="font-size:11.5px;color:var(--ink-mute)">尚无入边</div>`}
    </div>

    <div class="ed-sec">
      <h3>${editRel ? `修订连线 · ${editRel.source} → ${editRel.target}` : "新增有向连线"}</h3>
      <datalist id="allChars">${dlOpts}</datalist>
      <div class="f-row">
        <div class="field"><label>起点</label><input id="edSource" list="allChars" value="${preSrc}" /></div>
        <div class="field"><label>终点</label><input id="edTarget" list="allChars" value="${preDst}" placeholder="输入或点选" /></div>
      </div>
      <div class="f-row">
        <div class="field"><label>态度</label><select id="edAtt">${attOpts}</select></div>
        <div class="field"><label>定稿状态</label>
          <select id="edStatus">
            <option value="canon" ${!editRel || editRel.status === "canon" ? "selected" : ""}>定稿（实线）</option>
            <option value="draft" ${editRel && editRel.status === "draft" ? "selected" : ""}>草稿（虚线）</option>
          </select>
        </div>
      </div>
      <div class="f-row">
        <div class="field"><label>关系</label><input id="edRel" value="${editRel ? (editRel.relation || "") : ""}" placeholder="如：雪窟宿敌" /></div>
        <div class="field"><label>短签</label><input id="edLbl" value="${editRel ? (editRel.label || "") : ""}" placeholder="如：雪窟分酪·阵前认敌" /></div>
      </div>
      <div class="field"><label>说明</label><textarea id="edDesc">${editRel ? (editRel.desc || "") : ""}</textarea></div>
      <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--ink-soft);cursor:pointer">
        <input type="checkbox" id="edSecret" ${editRel && editRel.secret ? "checked" : ""} style="accent-color:var(--red)" /> 绝密暗线
      </label>
      <div class="btn-row">
        <button class="btn btn-gold" id="btnSaveEdge">${editRel ? "保存" : "落线"}</button>
        ${editRel ? `<button class="btn" id="btnAddRev">添反向</button>` : ""}
        ${editRel ? `<button class="btn btn-danger" id="btnDelEdge">删除</button>` : ""}
      </div>
    </div>
  `;

  document.getElementById("btnCloseDrawer").onclick = closeDrawer;
  document.getElementById("btnLocateNode").onclick = () => centerOnNode(c.id, 1.05);
  document.getElementById("btnStartLinkFrom").onclick = () => {
    state.linkMode = true;
    state.linkSourceId = c.id;
    svg.classList.add("linking");
    document.getElementById("btnLinkMode").classList.add("active");
    updateLinkBanner();
    renderGraph();
  };

  drawerScroll.querySelectorAll(".rel-card").forEach(el => {
    el.addEventListener("click", () => {
      state.selectedEdgeId = el.dataset.eid;
      renderGraph();
      renderDrawer();
    });
    el.addEventListener("dblclick", () => {
      const peer = el.dataset.peer;
      state.selectedNodeId = peer;
      state.selectedEdgeId = null;
      renderGraph();
      renderDrawer();
      centerOnNode(peer, 1.0);
    });
  });

  if (opts.prefillTarget) {
    setTimeout(() => document.getElementById("edLbl")?.focus(), 40);
  }

  document.getElementById("btnSaveEdge").onclick = () => {
    const s = document.getElementById("edSource").value.trim();
    const t = document.getElementById("edTarget").value.trim();
    if (!charMap.has(s) || !charMap.has(t) || s === t) {
      alert("请选择两位不同的有效角色。");
      return;
    }
    const obj = {
      id: editRel ? editRel.id : `rel_${Date.now()}`,
      source: s,
      target: t,
      attitude: document.getElementById("edAtt").value,
      status: document.getElementById("edStatus").value,
      relation: document.getElementById("edRel").value.trim(),
      label: document.getElementById("edLbl").value.trim(),
      desc: document.getElementById("edDesc").value.trim(),
      secret: document.getElementById("edSecret").checked,
    };
    if (editRel) {
      const idx = relations.findIndex(r => r.id === editRel.id);
      if (idx !== -1) relations[idx] = obj;
    } else {
      relations.push(obj);
      state.selectedEdgeId = obj.id;
    }
    saveLocal();
    renderGraph();
    renderDrawer();
  };

  if (editRel) {
    document.getElementById("btnDelEdge").onclick = () => {
      relations = relations.filter(r => r.id !== editRel.id);
      state.selectedEdgeId = null;
      saveLocal();
      renderGraph();
      renderDrawer();
    };
    document.getElementById("btnAddRev").onclick = () => {
      const s = editRel.target, t = editRel.source;
      state.selectedEdgeId = null;
      renderDrawer({ prefillSource: s, prefillTarget: t });
    };
  }
}

function renderLegend() {
  const host = document.getElementById("attLegendHost");
  host.innerHTML = "";
  Object.entries(RAW_DATA.attitudes).forEach(([key, info]) => {
    const el = document.createElement("span");
    el.className = "lg-item" + (state.activeAttitudes.has(key) ? "" : " off");
    el.innerHTML = `<span class="line-sw" style="background:${info.color}"></span>${info.label}`;
    el.onclick = () => {
      if (state.activeAttitudes.has(key)) state.activeAttitudes.delete(key);
      else state.activeAttitudes.add(key);
      renderLegend();
      renderGraph();
    };
    host.appendChild(el);
  });
}

// Populate province filter
{
  const sel = document.getElementById("provFilter");
  RAW_DATA.provinceOrder.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p; opt.textContent = p;
    sel.appendChild(opt);
  });
  sel.onchange = ev => {
    state.provinceFilter = ev.target.value;
    if (state.provinceFilter === "ALL") {
      state.zoom = 0.44; state.panX = 0; state.panY = 16;
    } else {
      const [nx, ny] = RAW_DATA.provinceCoords[state.provinceFilter] || [0, 0];
      state.zoom = 1.05;
      state.panX = -nx * BASE_SCALE_X * state.zoom;
      state.panY = -ny * BASE_SCALE_Y * state.zoom + 16;
    }
    renderGraph();
  };
}

// Search dropdown
{
  const inp = document.getElementById("searchInput");
  const drop = document.getElementById("searchDrop");
  const renderDrop = () => {
    const q = inp.value.trim().toLowerCase();
    if (!q) { drop.style.display = "none"; return; }
    const hits = RAW_DATA.characters.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.province.toLowerCase().includes(q) ||
      c.faction.toLowerCase().includes(q) ||
      c.ranking.toLowerCase().includes(q)
    ).slice(0, 24);
    if (!hits.length) { drop.style.display = "none"; return; }
    drop.innerHTML = hits.map(c => `
      <div class="search-item" data-id="${c.id}">
        <span class="dot" style="background:${c.gender === "男" ? "var(--male)" : "var(--female)"}"></span>
        <span>${c.name}</span>
        <span class="sm">${c.province}·${c.faction}</span>
      </div>
    `).join("");
    drop.style.display = "block";
    drop.querySelectorAll(".search-item").forEach(el => {
      el.onclick = () => {
        const id = el.dataset.id;
        drop.style.display = "none";
        inp.value = "";
        state.provinceFilter = "ALL";
        document.getElementById("provFilter").value = "ALL";
        state.selectedNodeId = id;
        state.selectedEdgeId = null;
        openDrawer();
        renderGraph();
        renderDrawer();
        centerOnNode(id, 1.02);
      };
    });
  };
  inp.addEventListener("input", renderDrop);
  inp.addEventListener("focus", renderDrop);
  document.addEventListener("click", ev => {
    if (!ev.target.closest(".search-wrap")) drop.style.display = "none";
  });
}

// Pan & Zoom
let panning = false, panStart = null;
svg.addEventListener("mousedown", ev => {
  panning = true;
  svg.classList.add("panning");
  panStart = { x: ev.clientX - state.panX, y: ev.clientY - state.panY };
});
window.addEventListener("mousemove", ev => {
  if (!panning) return;
  state.panX = ev.clientX - panStart.x;
  state.panY = ev.clientY - panStart.y;
  updateTransform();
});
window.addEventListener("mouseup", () => {
  panning = false;
  svg.classList.remove("panning");
});
svg.addEventListener("wheel", ev => {
  ev.preventDefault();
  const rect = svg.getBoundingClientRect();
  const cx = ev.clientX - rect.left - rect.width / 2;
  const cy = ev.clientY - rect.top - rect.height / 2;
  const prevZoom = state.zoom;
  const factor = ev.deltaY < 0 ? 1.13 : 0.885;
  state.zoom = Math.max(0.24, Math.min(2.8, state.zoom * factor));
  const ratio = state.zoom / prevZoom;
  state.panX = cx - (cx - state.panX) * ratio;
  state.panY = cy - (cy - state.panY) * ratio;
  updateTransform();
}, { passive: false });

svg.addEventListener("click", () => {
  if (state.linkMode) {
    state.linkSourceId = null;
    updateLinkBanner();
    renderGraph();
    return;
  }
  if (state.selectedNodeId || state.selectedEdgeId) {
    closeDrawer();
  }
});

// Top buttons
document.getElementById("btnConnectedOnly").onclick = ev => {
  state.connectedOnly = !state.connectedOnly;
  ev.target.classList.toggle("active", state.connectedOnly);
  ev.target.textContent = state.connectedOnly ? "仅已连线" : "全员二八四";
  renderGraph();
};
document.getElementById("btnSecret").onclick = ev => {
  state.showSecret = !state.showSecret;
  ev.target.classList.toggle("active", !state.showSecret);
  ev.target.textContent = state.showSecret ? "含绝密" : "隐绝密";
  renderGraph();
};
document.getElementById("btnLinkMode").onclick = ev => {
  state.linkMode = !state.linkMode;
  state.linkSourceId = null;
  ev.target.classList.toggle("active", state.linkMode);
  svg.classList.toggle("linking", state.linkMode);
  updateLinkBanner();
  renderGraph();
};
document.getElementById("btnReset").onclick = () => {
  state.provinceFilter = "ALL";
  document.getElementById("provFilter").value = "ALL";
  state.zoom = 0.44; state.panX = 0; state.panY = 16;
  state.customPositions.clear();
  renderGraph();
};
document.getElementById("btnTone").onclick = ev => {
  const htmlEl = document.documentElement;
  const isNight = htmlEl.getAttribute("data-tone") === "night";
  htmlEl.setAttribute("data-tone", isNight ? "paper" : "night");
  ev.target.textContent = isNight ? "墨夜" : "素宣";
};
document.getElementById("btnExport").onclick = () => {
  const out = {
    meta: { ...RAW_DATA.meta, updatedAt: new Date().toISOString().slice(0, 10) },
    attitudes: RAW_DATA.attitudes,
    relations: relations.map(({ id, ...rest }) => rest),
  };
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "人物关系图谱.json";
  a.click();
};
document.getElementById("btnImport").onclick = () => document.getElementById("fileImport").click();
document.getElementById("fileImport").onchange = ev => {
  const f = ev.target.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!Array.isArray(parsed.relations)) throw new Error("格式有误");
      relations = parsed.relations.map((r, i) => ({ id: r.id || `imp_${i}_${Date.now()}`, ...r }));
      saveLocal();
      renderGraph(); renderDrawer();
    } catch (err) { alert("导入失败：" + err.message); }
  };
  reader.readAsText(f, "utf-8");
};
document.getElementById("btnRestore").onclick = () => {
  if (!confirm("恢复为脚本默认图谱？")) return;
  localStorage.removeItem(STORAGE_KEY);
  relations = RAW_DATA.relations.map(r => ({ ...r }));
  state.selectedEdgeId = null;
  renderGraph(); renderDrawer();
};

window.addEventListener("resize", updateTransform);

// Init
buildArrowMarkers();
renderLegend();
renderGraph();
</script>
</body>
</html>
"""

if __name__ == "__main__":
    build()
