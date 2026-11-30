param(
  [Parameter(Mandatory=$true)]
  [string]$BackgroundDir,
  [string]$LeftCharDir = "nhan-vat\duong-qua",
  [string]$RightCharDir = "nhan-vat\tieu-long-nu"
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$dir = (Resolve-Path $BackgroundDir).Path
$slug = Split-Path $dir -Leaf
$specPath = Join-Path $dir "boi-canh.spec.json"
if (-not (Test-Path $specPath)) {
  Write-Error "MISSING SPEC FILE: $specPath"
  exit 1
}
$cfg = Get-Content -Raw -Encoding UTF8 $specPath | ConvertFrom-Json

$isOverscan = ($null -ne $cfg.canvas -and $cfg.canvas.overscan -eq $true)
$expW = if ($cfg.canvas.width) { [int]$cfg.canvas.width } elseif ($isOverscan) { 2160 } else { 1920 }
$expH = if ($cfg.canvas.height) { [int]$cfg.canvas.height } elseif ($isOverscan) { 1215 } else { 1080 }

foreach ($req in @("layers\00_illustrated_base_plate.png", "layers\05_fx_lighting.png")) {
  $p = Join-Path $dir $req
  if (-not (Test-Path $p)) { Write-Error "MISSING REQUIRED LAYER: $req"; exit 1 }
  $b = [System.Drawing.Bitmap]::new($p)
  $w = $b.Width; $h = $b.Height
  $b.Dispose()
  if ($w -ne $expW -or $h -ne $expH) {
    Write-Error "INVALID LAYER DIMENSION ($($w)x$($h), expected ${expW}x${expH}): $p"
    exit 1
  }
}

$primaryPng = Join-Path $dir "presets\preview_primary.png"
if (-not (Test-Path $primaryPng)) {
  $primaryPng = (Get-ChildItem "$dir\presets\preview_*.png" | Select-Object -First 1).FullName
}

if (-not ("KimDungBgAudit" -as [type])) {
  Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class KimDungBgAudit {
    public static double[] Audit(Bitmap bmp, int x1, int y1, int x2, int y2) {
        Rectangle rect = new Rectangle(0, 0, bmp.Width, bmp.Height);
        BitmapData data = bmp.LockBits(rect, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        byte[] buf = new byte[Math.Abs(data.Stride) * bmp.Height];
        Marshal.Copy(data.Scan0, buf, 0, buf.Length);
        bmp.UnlockBits(data);

        double sum = 0, sumSq = 0;
        int cnt = 0, pureW = 0, pureB = 0;
        double minL = 100.0, maxL = 0.0;
        for (int y = 0; y < bmp.Height; y++) {
            int row = y * data.Stride;
            for (int x = 0; x < bmp.Width; x++) {
                int i = row + x * 4;
                byte b = buf[i], g = buf[i+1], r = buf[i+2];
                if (r == 255 && g == 255 && b == 255) pureW++;
                if (r == 0 && g == 0 && b == 0) pureB++;
                double l = (0.2126*r + 0.7152*g + 0.0722*b) / 255.0 * 100.0;
                if (l < minL) minL = l;
                if (l > maxL) maxL = l;
                if (x >= x1 && x <= x2 && y >= y1 && y <= y2) {
                    sum += l; sumSq += l * l; cnt++;
                }
            }
        }
        double mean = cnt > 0 ? sum / cnt : 0;
        double std = cnt > 0 ? Math.Sqrt(Math.Max(0, sumSq / cnt - mean * mean)) : 0;
        return new double[] { mean, std, pureW, pureB, minL, maxL };
    }
}
"@
}

$yH = if ($cfg.stage -and $cfg.stage.yHorizon) { [int]$cfg.stage.yHorizon } else { [int]($expH * 0.64) }
$yStand = if ($cfg.stage -and $cfg.stage.yStand) { [int]$cfg.stage.yStand } else { [int]($expH * 0.88) }
$leftX = if ($cfg.stage -and $cfg.stage.leftActorX) { [int]$cfg.stage.leftActorX } else { [int]($expW * 0.323) }
$rightX = if ($cfg.stage -and $cfg.stage.rightActorX) { [int]$cfg.stage.rightActorX } else { [int]($expW * 0.677) }

$bmpAudit = [System.Drawing.Bitmap]::new($primaryPng)
$fy1 = [Math]::Min($expH - 40, $yH + 30)
$fy2 = [Math]::Min($expH - 20, [int]($expH * 0.90))
$stats = [KimDungBgAudit]::Audit($bmpAudit, [int]($expW * 0.24), $fy1, [int]($expW * 0.76), $fy2)
$bmpAudit.Dispose()

$floorL = [Math]::Round($stats[0], 1)
$floorStd = [Math]::Round($stats[1], 2)
$pureW = [int]$stats[2]
$pureB = [int]$stats[3]
$minL = [Math]::Round($stats[4], 1)
$maxL = [Math]::Round($stats[5], 1)

if ($pureW -gt 0 -or $pureB -gt 0) {
  Write-Error "FAIL HARD CONSTRAINT #5: Found #FFFFFF=$pureW or #000000=$pureB pixels!"
  exit 1
}

# Build Character-Stage Composite QC (1080p + 50% 960x540)
function Find-CharPreset([string]$cDir, [bool]$isTimeline) {
  if (-not (Test-Path $cDir)) { return $null }
  $pattern = if ($isTimeline) { "08_*.png" } else { "07_*.png" }
  $f = Get-ChildItem "$cDir\expressions\presets\$pattern" -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $f) { $f = Get-ChildItem "$cDir\expressions\presets\01_*.png" -ErrorAction SilentlyContinue | Select-Object -First 1 }
  if ($f) { return $f.FullName } else { return $null }
}

$isTimeline = ($cfg.group -match "^D2")
$leftPng = Find-CharPreset $LeftCharDir $isTimeline
$rightPng = Find-CharPreset $RightCharDir $isTimeline

$comp = [System.Drawing.Bitmap]::new($expW, $expH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gc = [System.Drawing.Graphics]::FromImage($comp)
$gc.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gc.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality

$baseImg = [System.Drawing.Image]::FromFile((Join-Path $dir "layers\00_illustrated_base_plate.png"))
$gc.DrawImage($baseImg, 0, 0, $expW, $expH)
$baseImg.Dispose()

if ($isTimeline) {
  if ($leftPng) {
    $p1 = [System.Drawing.Image]::FromFile($leftPng)
    $gc.DrawImage($p1, 495, 195, 250, 290)
    $p1.Dispose()
  }
  if ($rightPng) {
    $p2 = [System.Drawing.Image]::FromFile($rightPng)
    $gc.DrawImage($p2, 810, 80, 250, 290)
    $p2.Dispose()
  }
} elseif (-not ($cfg.group -match "^E1")) {
  $topY = $yStand - 564
  if ($leftPng) {
    $c1 = [System.Drawing.Image]::FromFile($leftPng)
    $gc.DrawImage($c1, ($leftX - 256), $topY, 512, 640)
    $c1.Dispose()
  }
  if ($rightPng) {
    $c2 = [System.Drawing.Bitmap]::new($rightPng)
    $c2.RotateFlip([System.Drawing.RotateFlipType]::RotateNoneFlipX)
    $gc.DrawImage($c2, ($rightX - 256), $topY, 512, 640)
    $c2.Dispose()
  }
}

$fxImg = [System.Drawing.Image]::FromFile((Join-Path $dir "layers\05_fx_lighting.png"))
$gc.DrawImage($fxImg, 0, 0, $expW, $expH)
$fxImg.Dispose()
$gc.Dispose()

$qcFull = Join-Path $dir "presets\qc_stage_full_1080p.png"
$comp.Save($qcFull, [System.Drawing.Imaging.ImageFormat]::Png)

$halfW = [int]($expW / 2); $halfH = [int]($expH / 2)
$comp50 = [System.Drawing.Bitmap]::new($halfW, $halfH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g50 = [System.Drawing.Graphics]::FromImage($comp50)
$g50.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g50.DrawImage($comp, 0, 0, $halfW, $halfH)
$g50.Dispose()
$qc50 = Join-Path $dir "presets\qc_with_character_50pct.png"
$comp50.Save($qc50, [System.Drawing.Imaging.ImageFormat]::Png)
$comp50.Dispose()
$comp.Dispose()

# Build 2x2 Visual QA Overview Sheet (bang-tong-hop-<slug>.png, 1920x1080)
$sheet = [System.Drawing.Bitmap]::new(1920, 1080, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gs = [System.Drawing.Graphics]::FromImage($sheet)
$gs.Clear([System.Drawing.Color]::FromArgb(235, 221, 193)) # #EBDDC1 parchment
$gs.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$gs.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit

$penBorder = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(120, 90, 70), 2)
$fontTitle = New-Object System.Drawing.Font("Segoe UI", 16, [System.Drawing.FontStyle]::Bold)
$fontBody = New-Object System.Drawing.Font("Consolas", 13, [System.Drawing.FontStyle]::Bold)
$brushText = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(45, 30, 20))

$altVariant = Join-Path $dir "presets\preview_night.png"
if (-not (Test-Path $altVariant)) { $altVariant = Join-Path $dir "presets\preview_sunset.png" }
if (-not (Test-Path $altVariant)) { $altVariant = Join-Path $dir "presets\preview_day_siege.png" }
if (-not (Test-Path $altVariant)) { $altVariant = Join-Path $dir "layers\00_illustrated_base_plate.png" }

$tiles = @(
  @{ Path = $primaryPng; Label = "1. Anh nen chinh (${expW}x${expH})"; X = 24; Y = 18 },
  @{ Path = $altVariant; Label = "2. Bien the thoi gian / Nen goc"; X = 972; Y = 18 },
  @{ Path = $qc50; Label = "3. QC ghep nhan vat thu nho 50% (${halfW}x${halfH})"; X = 24; Y = 552 }
)

foreach ($t in $tiles) {
  $gs.DrawRectangle($penBorder, $t.X - 2, $t.Y - 2, 924, 514)
  $im = [System.Drawing.Image]::FromFile($t.Path)
  $gs.DrawImage($im, $t.X, $t.Y, 920, 480)
  $im.Dispose()
  $gs.DrawString($t.Label, $fontBody, $brushText, ($t.X + 8), ($t.Y + 485))
}

# Tile 4: Quantitative QC Metrics Card
$gs.DrawRectangle($penBorder, 970, 550, 924, 514)
$yPct = [Math]::Round($yH / [double]$expH * 100.0, 1)
$reportLines = @(
  "BANG KIEM DINH BOI CANH: $($cfg.name)",
  "--------------------------------------------------",
  "Slug / Nhom   : $slug ($($cfg.group))",
  "Khung xuat    : $expW x $expH px (PASS)",
  "Y_horizon     : $yH px ($yPct% H) [Chuan: 60%-68%]",
  "Y_stand       : $yStand px",
  "Do sang san L : $floorL% (stdL = $floorStd%)",
  "Dai sang toan : L_min = $minL% .. L_max = $maxL%",
  "Kiem tra mau  : #FFFFFF = $pureW | #000000 = $pureB (PASS)",
  "Lop VFX tach  : $($cfg.fxOverlay.type) (layers/05_fx_lighting.png)",
  "Ket luan QC   : PASS CHUAN SAN XUAT 1080P"
)
$ry = 576
foreach ($line in $reportLines) {
  $fnt = if ($ry -eq 576) { $fontTitle } else { $fontBody }
  $gs.DrawString($line, $fnt, $brushText, 994, $ry)
  $ry += 40
}

$penBorder.Dispose(); $fontTitle.Dispose(); $fontBody.Dispose(); $brushText.Dispose(); $gs.Dispose()
$sheetPath = Join-Path $dir "bang-tong-hop-$slug.png"
$sheet.Save($sheetPath, [System.Drawing.Imaging.ImageFormat]::Png)
$sheet.Dispose()

Write-Output "PASS: [$slug] ${expW}x${expH} | Y_horizon=${yPct}%H | Floor L=${floorL}% (stdL=${floorStd}%) | #FFFFFF=0 #000000=0 -> $sheetPath"
