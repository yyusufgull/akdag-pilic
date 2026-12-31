$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$assets = Join-Path $PSScriptRoot 'assets'
$gold = [System.Drawing.ColorTranslator]::FromHtml('#e4c783')
$dark = [System.Drawing.ColorTranslator]::FromHtml('#34484b')

function New-BrandIcon([int]$size) {
  $bitmap = New-Object System.Drawing.Bitmap $size,$size
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.ScaleTransform(($size / 120.0),($size / 120.0))
  $brush = New-Object System.Drawing.SolidBrush $dark
  $pen = New-Object System.Drawing.Pen $gold,3
  $pen.StartCap = $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  $graphics.FillEllipse($brush,5,5,110,110)
  $graphics.DrawEllipse($pen,5,5,110,110)
  $pen.Width = 1.5
  $graphics.DrawEllipse($pen,12,12,96,96)
  $pen.Width = 3.5
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $path.AddLines([System.Drawing.PointF[]]@(
    (New-Object System.Drawing.PointF 23,83),(New-Object System.Drawing.PointF 43,62),
    (New-Object System.Drawing.PointF 55,75),(New-Object System.Drawing.PointF 68,57),
    (New-Object System.Drawing.PointF 94,83)))
  $graphics.DrawPath($pen,$path)
  $path.Reset()
  $path.AddBezier(47,69,45,56,50,47,59,41)
  $path.AddBezier(59,41,66,37,75,38,81,45)
  $path.AddLine(81,45,91,49)
  $path.AddLine(91,49,80,53)
  $path.AddBezier(80,53,75,57,72,63,72,71)
  $graphics.DrawPath($pen,$path)
  $path.Reset()
  $path.AddBezier(53,43,44,36,44,30,49,26)
  $path.AddBezier(49,26,52,31,55,33,58,34)
  $path.AddBezier(58,34,56,27,58,22,63,19)
  $path.AddBezier(63,19,63,26,66,31,70,35)
  $path.AddBezier(70,35,72,28,75,26,79,25)
  $path.AddBezier(79,25,78,31,78,37,75,42)
  $graphics.DrawPath($pen,$path)
  $path.Reset()
  $path.AddBezier(78,54,84,59,84,64,80,67)
  $path.AddBezier(80,67,76,69,73,65,75,60)
  $graphics.DrawPath($pen,$path)
  $eye = New-Object System.Drawing.SolidBrush $gold
  $graphics.FillEllipse($eye,70.5,43.5,5,5)
  $eye.Dispose()
  $path.Dispose(); $pen.Dispose(); $brush.Dispose(); $graphics.Dispose()
  return $bitmap
}

foreach ($size in @(32,48,180)) {
  $icon = New-BrandIcon $size
  $icon.Save((Join-Path $assets "brand-icon-$size.png"),[System.Drawing.Imaging.ImageFormat]::Png)
  $icon.Dispose()
}
$stream = [System.IO.File]::Create((Join-Path $PSScriptRoot 'favicon.ico'))
$writer = New-Object System.IO.BinaryWriter $stream
try {
  $images = @(32,48 | ForEach-Object { [System.IO.File]::ReadAllBytes((Join-Path $assets "brand-icon-$_.png")) })
  $writer.Write([uint16]0); $writer.Write([uint16]1); $writer.Write([uint16]2)
  $offset = 38
  for ($i=0; $i -lt 2; $i++) {
    $size = @(32,48)[$i]
    $writer.Write([byte]$size); $writer.Write([byte]$size)
    $writer.Write([uint16]0); $writer.Write([uint16]1); $writer.Write([uint16]32)
    $writer.Write([uint32]$images[$i].Length); $writer.Write([uint32]$offset)
    $offset += $images[$i].Length
  }
  foreach ($bytes in $images) { $writer.Write([byte[]]$bytes) }
} finally { $writer.Dispose(); $stream.Dispose() }
