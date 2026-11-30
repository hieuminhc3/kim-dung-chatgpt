param(
  [Parameter(Mandatory=$true)]
  [string]$Spec,
  [string]$RawPlate = "",
  [string]$OutRoot = "boi-canh"
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$specPath = (Resolve-Path $Spec).Path
$cfg = Get-Content -Raw -Encoding UTF8 $specPath | ConvertFrom-Json
$slug = $cfg.slug
$outDir = [System.IO.Path]::GetFullPath($OutRoot)
$sceneDir = Join-Path $outDir $slug
New-Item -ItemType Directory -Force -Path "$sceneDir\layers", "$sceneDir\presets", "$sceneDir\svg" | Out-Null

$isOverscan = ($null -ne $cfg.canvas -and $cfg.canvas.overscan -eq $true)
$targetW = if ($cfg.canvas.width) { [int]$cfg.canvas.width } elseif ($isOverscan) { 2160 } else { 1920 }
$targetH = if ($cfg.canvas.height) { [int]$cfg.canvas.height } elseif ($isOverscan) { 1215 } else { 1080 }

# 1. Run Node SVG -> PNG compiler for 05_fx_lighting.png (and procedural base if mode == procedural_vector)
$jsScript = Join-Path $PSScriptRoot "render-fx-and-templates.js"
node $jsScript --spec $specPath --out $outDir
if ($LASTEXITCODE -ne 0) { throw "render-fx-and-templates.js failed with exit code $LASTEXITCODE" }

# 2. C# LockBits Processor for Luminance Clamping [12%, 93%] & Time-of-Day Relighting
if (-not ("KimDungBgEngine" -as [type])) {
  Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class KimDungBgEngine {
    public static void ClampAndGrade(Bitmap bmp, int mode) {
        Rectangle rect = new Rectangle(0, 0, bmp.Width, bmp.Height);
        BitmapData data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        int bytes = Math.Abs(data.Stride) * bmp.Height;
        byte[] buf = new byte[bytes];
        Marshal.Copy(data.Scan0, buf, 0, bytes);

        int w = bmp.Width;
        int h = bmp.Height;
        int stride = data.Stride;

        for (int y = 0; y < h; y++) {
            double yf = (double)y / h;
            int row = y * stride;
            for (int x = 0; x < w; x++) {
                int idx = row + x * 4;
                double b = buf[idx];
                double g = buf[idx + 1];
                double r = buf[idx + 2];

                if (mode == 1) {
                    // Sunset Relighting (Section 5.1)
                    double skyBlend = Math.Max(0.0, 1.0 - yf * 1.8);
                    r = r * (0.94 + 0.05 * skyBlend) + 12.0 * (1.0 - Math.Abs(yf - 0.42));
                    g = g * (0.78 - 0.04 * skyBlend) + 4.0;
                    b = b * (0.74 + 0.12 * skyBlend) + 8.0 * skyBlend;
                } else if (mode == 2) {
                    // Night Relighting (Section 5.1)
                    double skyDark = yf < 0.45 ? (0.36 + 0.35 * (yf / 0.45)) : 0.72;
                    r = r * 0.42 * skyDark + 14.0;
                    g = g * 0.48 * skyDark + 18.0;
                    b = b * 0.68 * skyDark + 32.0;
                }

                // Hard Constraint #5: Clamp luminance L in [12%, 93%], zero #FFFFFF or #000000
                double lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                if (lum > 237.0) {
                    double s = 237.0 / lum;
                    r *= s; g *= s; b *= s;
                } else if (lum < 31.0) {
                    double lift = 31.0 - lum;
                    r += lift; g += lift; b += lift * 1.08;
                }

                buf[idx]     = (byte)Math.Max(18, Math.Min(238, (int)Math.Round(b)));
                buf[idx + 1] = (byte)Math.Max(18, Math.Min(244, (int)Math.Round(g)));
                buf[idx + 2] = (byte)Math.Max(20, Math.Min(250, (int)Math.Round(r)));
                buf[idx + 3] = 255;
            }
        }
        Marshal.Copy(buf, 0, data.Scan0, bytes);
        bmp.UnlockBits(data);
    }
}
"@
}

function Fit-Canvas([string]$inPath, [int]$tw, [int]$th) {
  $src = [System.Drawing.Bitmap]::new($inPath)
  $dst = [System.Drawing.Bitmap]::new($tw, $th, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($dst)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  $tAsp = [double]$tw / [double]$th
  $sAsp = [double]$src.Width / [double]$src.Height
  if ([Math]::Abs($sAsp - $tAsp) -lt 0.02) {
    $g.DrawImage($src, 0, 0, $tw, $th)
  } elseif ($sAsp -gt $tAsp) {
    $cw = [int][Math]::Round($src.Height * $tAsp)
    $cx = [int](($src.Width - $cw) / 2)
    $g.DrawImage($src, [System.Drawing.Rectangle]::new(0,0,$tw,$th), $cx, 0, $cw, $src.Height, [System.Drawing.GraphicsUnit]::Pixel)
  } else {
    $ch = [int][Math]::Round($src.Width / $tAsp)
    $cy = [int](($src.Height - $ch) / 2)
    $g.DrawImage($src, [System.Drawing.Rectangle]::new(0,0,$tw,$th), 0, $cy, $src.Width, $ch, [System.Drawing.GraphicsUnit]::Pixel)
  }
  $g.Dispose()
  $src.Dispose()
  return $dst
}

$basePlatePath = Join-Path $sceneDir "layers\00_illustrated_base_plate.png"
if ($RawPlate -ne "" -and (Test-Path $RawPlate)) {
  $fitted = Fit-Canvas (Resolve-Path $RawPlate).Path $targetW $targetH
  [KimDungBgEngine]::ClampAndGrade($fitted, 0)
  $fitted.Save($basePlatePath, [System.Drawing.Imaging.ImageFormat]::Png)
  $fitted.Dispose()
} elseif (-not (Test-Path $basePlatePath)) {
  throw "Missing base plate! Provide -RawPlate <image> for illustrated_plate mode or use mode='procedural_vector'."
}

# Load calibrated base plate (copy into memory so file handle is unlocked)
$tmpImg = [System.Drawing.Bitmap]::new($basePlatePath)
$baseBmp = [System.Drawing.Bitmap]::new($tmpImg)
$tmpImg.Dispose()
[KimDungBgEngine]::ClampAndGrade($baseBmp, 0)
$baseBmp.Save($basePlatePath, [System.Drawing.Imaging.ImageFormat]::Png)

# Composite main output (Base Plate + 05_fx_lighting.png)
$fxPath = Join-Path $sceneDir "layers\05_fx_lighting.png"
$mainBmp = [System.Drawing.Bitmap]::new($baseBmp)
if (Test-Path $fxPath) {
  $gMain = [System.Drawing.Graphics]::FromImage($mainBmp)
  $fxImg = [System.Drawing.Image]::FromFile($fxPath)
  $gMain.DrawImage($fxImg, 0, 0, $targetW, $targetH)
  $fxImg.Dispose()
  $gMain.Dispose()
}
[KimDungBgEngine]::ClampAndGrade($mainBmp, 0)

$topLevelPng = Join-Path $outDir "$slug.png"
$previewDay = Join-Path $sceneDir "presets\preview_primary.png"
$mainBmp.Save($topLevelPng, [System.Drawing.Imaging.ImageFormat]::Png)
$mainBmp.Save($previewDay, [System.Drawing.Imaging.ImageFormat]::Png)
$mainBmp.Dispose()

# Generate Time-of-Day Variants if requested in spec.timeVariants
$variants = @()
if ($cfg.timeVariants) { $variants = @($cfg.timeVariants) }

if ($variants -contains "sunset") {
  $sunBmp = [System.Drawing.Bitmap]::new($baseBmp)
  [KimDungBgEngine]::ClampAndGrade($sunBmp, 1)
  $sunBmp.Save((Join-Path $sceneDir "presets\preview_sunset.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $sunBmp.Dispose()
}

if ($variants -contains "night") {
  $nitBmp = [System.Drawing.Bitmap]::new($baseBmp)
  [KimDungBgEngine]::ClampAndGrade($nitBmp, 2)
  $gNit = [System.Drawing.Graphics]::FromImage($nitBmp)
  $gNit.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $mx = [int]($targetW * 0.27); $my = [int]($targetH * 0.10)
  $halo = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(36, 248, 240, 218))
  $moon = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 246, 238, 218))
  $gNit.FillEllipse($halo, ($mx - 64), ($my - 64), 128, 128)
  $gNit.FillEllipse($moon, ($mx - 31), ($my - 31), 62, 62)
  $starPts = @(@(0.16,0.04,3),@(0.20,0.07,2),@(0.23,0.03,3),@(0.32,0.045,2),@(0.36,0.085,3),@(0.43,0.075,3),@(0.48,0.04,2),@(0.56,0.035,2),@(0.65,0.05,3),@(0.75,0.04,3))
  foreach ($sp in $starPts) {
    $sb = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(190, 238, 242, 250))
    $gNit.FillEllipse($sb, [int]($targetW * $sp[0]), [int]($targetH * $sp[1]), $sp[2]*2, $sp[2]*2)
    $sb.Dispose()
  }
  $halo.Dispose(); $moon.Dispose(); $gNit.Dispose()
  $nitBmp.Save((Join-Path $sceneDir "presets\preview_night.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $nitBmp.Dispose()
}

$baseBmp.Dispose()
Copy-Item $specPath (Join-Path $sceneDir "boi-canh.spec.json") -Force
Write-Output "BUILT BACKGROUND [$slug] (${targetW}x${targetH}) -> $topLevelPng"
