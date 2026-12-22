#!/usr/bin/env python3
"""
Generate 119 razor-sharp, multi-step HighQualityBicubic anti-aliased SQUARE (280x280)
character avatars (`portraits/avatars/{prefix}.jpg`) from `Source/Portraits/` using
each character's canonical `slots.closeup` image + optional per-character overrides
in `data/avatar_crops.json`.

Also optionally generates 4 numbered 5x6 contact sheets (`--sheets <dir>`) so visual
QA across all 119 characters takes only 4 images instead of 119.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "Source" / "Portraits"
OUT_DIR = ROOT / "portraits" / "avatars"
CFG_PATH = ROOT / "data" / "人物立绘配置.json"
MANIFEST_PATH = ROOT / "portraits" / "manifest.json"
CROPS_PATH = ROOT / "data" / "avatar_crops.json"

IMG_EXTS = {".png", ".jpg", ".jpeg", ".webp"}
PREFIX_ALIASES = {
    "ac": "acai",
    "arn": "aruna",
    "aygl": "ayiguli",
    "baiyniang": "baiyuen",
    "daoad": "daoard",
    "jings": "jingsh",
    "liyz": "lirz",
    "qimg": "qimuge",
    "sar": "saren",
    "tangjt": "tangxt",
    "wudy": "wudaoy",
    "yinzh": "yinch",
}

# Default square bust crop on 832x1216 closeup portrait:
# scale=1.00 (full 832x832 upper bust square: head, hair ornament, shoulders, hanfu collar & props)
# smoothly 2-stage HighQualityBicubic downsampled to 280x280 for silky Retina rendering
DEFAULT_CROP = {"cx": 0.50, "cy": 0.34, "scale": 1.00}


def natural_num(fp: Path) -> tuple[int, str]:
    m = re.search(r"_(\d+)(?:[a-z]*)?$", fp.stem, re.I)
    if not m:
        m = re.search(r"(\d+)", fp.stem)
    return (int(m.group(1)) if m else 0, fp.name.lower())


def is_nsfw_file(fp: Path) -> bool:
    s = fp.stem.lower()
    return "_nsfw_" in s or s.endswith("_nsfw")


def build_source_lookup() -> dict[str, list[Path]]:
    grouped: dict[str, list[Path]] = defaultdict(list)
    for fp in sorted(SRC_DIR.iterdir()):
        if not fp.is_file() or fp.suffix.lower() not in IMG_EXTS or is_nsfw_file(fp):
            continue
        raw_prefix = fp.stem.split("_")[0].lower()
        prefix = PREFIX_ALIASES.get(raw_prefix, raw_prefix)
        grouped[prefix].append(fp)
    return {k: sorted(v, key=natural_num) for k, v in grouped.items()}


def main() -> int:
    sheets_dir: Path | None = None
    only_names: set[str] | None = None
    args = sys.argv[1:]
    for i, a in enumerate(args):
        if a == "--sheets" and i + 1 < len(args):
            sheets_dir = Path(args[i + 1])
        elif a == "--only" and i + 1 < len(args):
            only_names = {x.strip() for x in args[i + 1].split(",") if x.strip()}

    cfg = json.loads(CFG_PATH.read_text(encoding="utf-8"))
    chars: dict = cfg.get("characters", {})
    crops_override: dict = json.loads(CROPS_PATH.read_text(encoding="utf-8")) if CROPS_PATH.is_file() else {}
    src_map = build_source_lookup()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    jobs: list[dict] = []
    missing: list[str] = []

    for idx_num, (name, info) in enumerate(sorted(chars.items()), start=1):
        files = info.get("files") or []
        if not files:
            continue
        slots = info.get("slots") or {}
        closeup_idx = slots.get("closeup")
        if not isinstance(closeup_idx, int) or closeup_idx < 0 or closeup_idx >= len(files):
            closeup_idx = min(3, len(files) - 1)
        webp_name = files[closeup_idx]
        prefix = webp_name.split("_")[0].lower()
        src_list = src_map.get(prefix, [])
        if closeup_idx >= len(src_list):
            missing.append(f"{name} ({prefix}[{closeup_idx}])")
            continue

        # Allow per-character override to even pick a different SFW index if desired
        ov = crops_override.get(name) or {}
        if isinstance(ov.get("fileIdx"), int) and 0 <= ov["fileIdx"] < len(src_list):
            src_fp = src_list[ov["fileIdx"]]
        else:
            src_fp = src_list[closeup_idx]

        cx = float(ov.get("cx", DEFAULT_CROP["cx"]))
        cy = float(ov.get("cy", DEFAULT_CROP["cy"]))
        scale = float(ov.get("scale", DEFAULT_CROP["scale"]))
        out_name = f"{prefix}.jpg"
        out_fp = OUT_DIR / out_name
        info["avatar"] = f"avatars/{out_name}"

        jobs.append({
            "num": idx_num,
            "name": name,
            "prefix": prefix,
            "src": str(src_fp),
            "out": str(out_fp),
            "cx": cx,
            "cy": cy,
            "scale": scale,
            "render": (only_names is None) or (name in only_names),
        })

    if missing:
        print(f"[WARN] Missing source PNGs: {missing}")

    manifest_tmp = OUT_DIR / "_jobs.json"
    manifest_tmp.write_text(json.dumps(jobs, ensure_ascii=False), encoding="utf-8")

    ps_script = r"""
param([string]$JobsPath, [string]$SheetsDir)
Add-Type -AssemblyName System.Drawing
$jobs = Get-Content -LiteralPath $JobsPath -Raw -Encoding UTF8 | ConvertFrom-Json

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]91)

function Draw-StepResize([System.Drawing.Image]$src, [System.Drawing.Rectangle]$cropRect, [int]$targetSize) {
    # 2-stage HighQualityBicubic halving to eliminate 100% of aliasing/moiré on fine hair & eyes
    $midSize = [Math]::Max($targetSize * 2, [Math]::Min($cropRect.Width, $targetSize * 2))
    $midBmp = New-Object System.Drawing.Bitmap($midSize, $midSize, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g1 = [System.Drawing.Graphics]::FromImage($midBmp)
    $g1.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g1.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g1.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g1.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g1.DrawImage($src, (New-Object System.Drawing.Rectangle(0, 0, $midSize, $midSize)), $cropRect, [System.Drawing.GraphicsUnit]::Pixel)
    $g1.Dispose()

    $finalBmp = New-Object System.Drawing.Bitmap($targetSize, $targetSize, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g2 = [System.Drawing.Graphics]::FromImage($finalBmp)
    $g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g2.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g2.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g2.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g2.DrawImage($midBmp, (New-Object System.Drawing.Rectangle(0, 0, $targetSize, $targetSize)), (New-Object System.Drawing.Rectangle(0, 0, $midSize, $midSize)), [System.Drawing.GraphicsUnit]::Pixel)
    $g2.Dispose()
    $midBmp.Dispose()
    return $finalBmp
}

$done = 0
foreach ($j in $jobs) {
    if (-not $j.render) { continue }
    $img = [System.Drawing.Image]::FromFile($j.src)
    $w = $img.Width
    $h = $img.Height
    $side = [int][Math]::Round([Math]::Min($w, $h) * [double]$j.scale)
    if ($side -lt 160) { $side = 160 }
    if ($side -gt [Math]::Min($w, $h)) { $side = [Math]::Min($w, $h) }
    $x = [int][Math]::Round($w * [double]$j.cx - $side / 2.0)
    $y = [int][Math]::Round($h * [double]$j.cy - $side / 2.0)
    if ($x -lt 0) { $x = 0 }
    if ($y -lt 0) { $y = 0 }
    if ($x + $side -gt $w) { $x = $w - $side }
    if ($y + $side -gt $h) { $y = $h - $side }
    $rect = New-Object System.Drawing.Rectangle($x, $y, $side, $side)
    $bmp = Draw-StepResize $img $rect 280
    $bmp.Save($j.out, $jpegCodec, $encParams)
    $bmp.Dispose()
    $img.Dispose()
    $done++
}
Write-Output "RENDERED_AVATARS=$done"

if ($SheetsDir -and $SheetsDir.Trim().Length -gt 0) {
    if (-not (Test-Path -LiteralPath $SheetsDir)) { New-Item -ItemType Directory -Path $SheetsDir -Force | Out-Null }
    $cols = 5
    $rows = 6
    $perSheet = $cols * $rows
    $cellW = 240
    $cellH = 276
    $pad = 10
    $sheetW = $cols * $cellW + ($cols + 1) * $pad
    $sheetH = $rows * $cellH + ($rows + 1) * $pad
    $font = New-Object System.Drawing.Font("Microsoft YaHei", 13, [System.Drawing.FontStyle]::Bold)
    $bgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(245, 241, 232))
    $txtBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(28, 36, 42))
    $tagBg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(210, 165, 46, 42))
    $tagFg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $borderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(180, 173, 138, 75), 2)

    $sheetIdx = 0
    for ($start = 0; $start -lt $jobs.Count; $start += $perSheet) {
        $sheetIdx++
        $sheetBmp = New-Object System.Drawing.Bitmap($sheetW, $sheetH, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
        $g = [System.Drawing.Graphics]::FromImage($sheetBmp)
        $g.FillRectangle($bgBrush, 0, 0, $sheetW, $sheetH)
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

        $end = [Math]::Min($jobs.Count, $start + $perSheet)
        for ($k = $start; $k -lt $end; $k++) {
            $j = $jobs[$k]
            $local = $k - $start
            $r = [int][Math]::Floor($local / $cols)
            $c = $local % $cols
            $px = $pad + $c * ($cellW + $pad)
            $py = $pad + $r * ($cellH + $pad)
            if (Test-Path -LiteralPath $j.out) {
                $av = [System.Drawing.Image]::FromFile($j.out)
                $g.DrawImage($av, (New-Object System.Drawing.Rectangle($px, $py, $cellW, $cellW)))
                $av.Dispose()
            }
            $g.DrawRectangle($borderPen, $px, $py, $cellW, $cellW)
            $g.FillRectangle($tagBg, $px + 4, $py + 4, 46, 24)
            $g.DrawString(("{0:D3}" -f $j.num), $font, $tagFg, $px + 7, $py + 6)
            $g.DrawString(("{0} {1}" -f $j.num, $j.name), $font, $txtBrush, $px + 2, $py + $cellW + 6)
        }
        $g.Dispose()
        $outSheet = Join-Path $SheetsDir ("avatar_sheet_{0}.jpg" -f $sheetIdx)
        $sheetBmp.Save($outSheet, $jpegCodec, $encParams)
        $sheetBmp.Dispose()
        Write-Output "SHEET=$outSheet"
    }
    $font.Dispose(); $bgBrush.Dispose(); $txtBrush.Dispose(); $tagBg.Dispose(); $tagFg.Dispose(); $borderPen.Dispose()
}
"""
    ps_tmp = OUT_DIR / "_render_avatars.ps1"
    ps_tmp.write_text(ps_script, encoding="utf-8")
    try:
        res = subprocess.run(
            ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(ps_tmp),
             "-JobsPath", str(manifest_tmp), "-SheetsDir", str(sheets_dir) if sheets_dir else ""],
            capture_output=True, text=True, encoding="utf-8", errors="replace", check=True
        )
        print(res.stdout.strip())
        if res.stderr.strip():
            print(res.stderr.strip())
    finally:
        manifest_tmp.unlink(missing_ok=True)
        ps_tmp.unlink(missing_ok=True)

    # Persist updated avatar fields to both data/人物立绘配置.json and portraits/manifest.json
    CFG_PATH.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if MANIFEST_PATH.is_file():
        mf = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        mf_chars = mf.get("characters") or {}
        for nm, info in chars.items():
            if nm in mf_chars and info.get("avatar"):
                mf_chars[nm]["avatar"] = info["avatar"]
        MANIFEST_PATH.write_text(json.dumps(mf, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    total_kb = sum(p.stat().st_size for p in OUT_DIR.glob("*.jpg")) / 1024
    print(f"[PASS] {len(jobs)} square avatars in {OUT_DIR.relative_to(ROOT)} (total {total_kb:.1f} KB, avg {total_kb / max(1, len(jobs)):.1f} KB/img)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
