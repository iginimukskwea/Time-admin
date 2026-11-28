Add-Type -AssemblyName System.Drawing

function New-TimeAdminIcon {
  param([int]$Size, [string]$Path)

  $bmp = New-Object System.Drawing.Bitmap($Size, $Size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  $scale = $Size / 512.0
  $c = $Size / 2.0

  $bg = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#121a18'))
  $g.FillRectangle($bg, 0, 0, $Size, $Size)

  $ringPen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#3a4a43'), (6 * $scale))
  $r = 200 * $scale
  $g.DrawEllipse($ringPen, $c - $r, $c - $r, 2 * $r, 2 * $r)

  $innerPen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#2b3a34'), (4 * $scale))
  $r2 = 150 * $scale
  $g.DrawEllipse($innerPen, $c - $r2, $c - $r2, 2 * $r2, 2 * $r2)

  $amberPen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#e0a93f'), (26 * $scale))
  $amberPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $amberPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $r3 = 172 * $scale
  $g.DrawArc($amberPen, $c - $r3, $c - $r3, 2 * $r3, 2 * $r3, -90, 48)

  $handPen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml('#f5f7f2'), (20 * $scale))
  $handPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $handPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

  $g.DrawLine($handPen, $c, $c, $c, $c - (120 * $scale))

  $angle = 58 * [Math]::PI / 180
  $mx = $c + [Math]::Sin($angle) * (108 * $scale)
  $my = $c - [Math]::Cos($angle) * (108 * $scale)
  $g.DrawLine($handPen, $c, $c, $mx, $my)

  $redBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#ef4444'))
  $dot = 12 * $scale
  $g.FillEllipse($redBrush, $c - $dot, $c - $dot, 2 * $dot, 2 * $dot)

  $marker = 10 * $scale
  $g.FillEllipse($redBrush, $c - $marker, $c - $r - $marker + (6 * $scale), 2 * $marker, 2 * $marker)

  $bmp.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)

  $g.Dispose()
  $bmp.Dispose()
  $bg.Dispose()
  $ringPen.Dispose()
  $innerPen.Dispose()
  $amberPen.Dispose()
  $handPen.Dispose()
  $redBrush.Dispose()
}

$root = Join-Path $PSScriptRoot '..\public\icons'
New-Item -ItemType Directory -Force -Path $root | Out-Null

New-TimeAdminIcon -Size 192 -Path (Join-Path $root 'icon-192.png')
New-TimeAdminIcon -Size 512 -Path (Join-Path $root 'icon-512.png')
New-TimeAdminIcon -Size 512 -Path (Join-Path $root 'icon-maskable-512.png')
New-TimeAdminIcon -Size 180 -Path (Join-Path $root 'apple-touch-icon.png')

Write-Output 'icons generated'
