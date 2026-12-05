# Crop the AI campus photos to 3:2, remove the service watermark strip,
# and compress to 600x400 JPEG. Run after tools/fetch-highlights.sh.
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$dir = Join-Path $root 'assets\highlights'
$pairs = @(
  @{ raw = 'raw-school-building.jpg';   out = 'school-building.jpg' },
  @{ raw = 'raw-classrooms.jpg';        out = 'classrooms.jpg' },
  @{ raw = 'raw-playground.jpg';        out = 'playground.jpg' },
  @{ raw = 'raw-prayer-assembly.jpg';   out = 'prayer-assembly.jpg' },
  @{ raw = 'raw-computer-lab.jpg';      out = 'computer-lab.jpg' },
  @{ raw = 'raw-school-van.jpg';        out = 'school-van.jpg' },
  @{ raw = 'raw-library.jpg';           out = 'library.jpg' },
  @{ raw = 'raw-annual-function.jpg';   out = 'annual-function.jpg' }
)

$missing = @()
foreach ($p in $pairs) {
  $srcPath = Join-Path $dir $p.raw
  if (-not (Test-Path $srcPath) -or (Get-Item $srcPath).Length -lt 1000) { $missing += $p.raw }
}
if ($missing.Count) {
  Write-Error ("Missing or failed downloads: " + ($missing -join ', '))
  exit 1
}

$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encoder = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encoder.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]85)

foreach ($p in $pairs) {
  $srcPath = Join-Path $dir $p.raw
  $outPath = Join-Path $dir $p.out
  $src = [System.Drawing.Image]::FromFile($srcPath)
  try {
    $bmp = New-Object System.Drawing.Bitmap 600, 400
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    # 800x600 source -> cut 17px top + 50px bottom (watermark) = 800x533 (3:2)
    $crop = New-Object System.Drawing.Rectangle 0, 17, 800, 533
    $dest = New-Object System.Drawing.Rectangle 0, 0, 600, 400
    $g.DrawImage($src, $dest, $crop, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    $bmp.Save($outPath, $codec, $encoder)
    $bmp.Dispose()
    $kb = [math]::Round((Get-Item $outPath).Length / 1kb, 1)
    Write-Output ("{0}  {1} KB" -f $p.out, $kb)
  } finally {
    $src.Dispose()
  }
}
