param(
  [Parameter(Mandatory=$true)]
  [string]$CharacterDir
)

Add-Type -AssemblyName System.Drawing
$dir = (Resolve-Path $CharacterDir).Path
$slug = Split-Path $dir -Leaf

$requiredDirs = @(
  "base",
  "expressions\brows",
  "expressions\eyes",
  "expressions\mouths",
  "expressions\presets",
  "fx_face",
  "hands"
)
foreach ($d in $requiredDirs) {
  if (-not (Test-Path (Join-Path $dir $d))) {
    Write-Error "MISSING DIRECTORY: $d"
    exit 1
  }
}

$states = @("neutral", "happy", "sad", "angry", "surprised", "fearful")
foreach ($st in $states) {
  foreach ($part in @("expressions\brows\brow_$st.png", "expressions\eyes\eye_$st.png", "expressions\mouths\mouth_$st.png")) {
    $p = Join-Path $dir $part
    if (-not (Test-Path $p)) { Write-Error "MISSING EXPRESSION LAYER: $part"; exit 1 }
  }
}

# Verify shared 512x640 artboard on all modular layers
$layerPngs = Get-ChildItem $dir -Recurse -Filter *.png | Where-Object {
  $_.FullName -notmatch '\\presets\\' -and $_.Name -notmatch '^bang-tong-hop'
}
foreach ($f in $layerPngs) {
  $img = [System.Drawing.Bitmap]::FromFile($f.FullName)
  $w = $img.Width; $h = $img.Height
  $img.Dispose()
  if ($w -ne 512 -or $h -ne 640) {
    Write-Error "INVALID ARTBOARD DIMENSION ($($w)x$($h), expected 512x640): $($f.FullName)"
    exit 1
  }
}

# Build Overview QA Sheet (bang-tong-hop-<slug>.png)
$presets = Get-ChildItem "$dir\expressions\presets\*.png" | Sort-Object Name
$cols = 4; $rows = 2; $cw = 300; $ch = 380
$bmp = New-Object System.Drawing.Bitmap(($cols * $cw), ($rows * $ch))
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(232, 223, 196)) # #E8DFC4 warm paper
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$border = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(180, 150, 130, 110)), 2
$font = New-Object System.Drawing.Font("Consolas", 12, [System.Drawing.FontStyle]::Bold)
$fg = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(60, 40, 30))

for ($i = 0; $i -lt [Math]::Min(8, $presets.Count); $i++) {
  $c = $i % $cols; $r = [Math]::Floor($i / $cols)
  $cx = $c * $cw; $cy = $r * $ch
  $g.DrawRectangle($border, $cx, $cy, $cw - 1, $ch - 1)
  $img = [System.Drawing.Bitmap]::FromFile($presets[$i].FullName)
  $sc = [Math]::Min(($cw - 20) / $img.Width, ($ch - 44) / $img.Height)
  $dw = [int]($img.Width * $sc); $dh = [int]($img.Height * $sc)
  $dx = $cx + [int](($cw - $dw) / 2); $dy = $cy + 8 + [int](($ch - 44 - $dh) / 2)
  $g.DrawImage($img, $dx, $dy, $dw, $dh)
  $img.Dispose()
  $g.DrawString($presets[$i].BaseName, $font, $fg, $cx + 12, $cy + $ch - 30)
}
$g.Dispose()
$sheetPath = Join-Path $dir "bang-tong-hop-$slug.png"
$bmp.Save($sheetPath, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()

Write-Output "PASS: Verified $($layerPngs.Count) modular 512x640 PNG layers + $($presets.Count) presets -> $sheetPath"
