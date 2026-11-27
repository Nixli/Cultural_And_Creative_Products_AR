param(
    [string]$ViewsDir = (Join-Path $PSScriptRoot '../../../modeling-assets/qiniandian/renders/hd')
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$ViewsDir = (Resolve-Path -LiteralPath $ViewsDir).Path

function Write-ViewSheet([string]$Name, [string[]]$Views, [string[]]$Labels) {
    $width = 477
    $height = 370
    $sheet = [Drawing.Bitmap]::new(3 * $width, 3 * $height)
    $graphics = [Drawing.Graphics]::FromImage($sheet)
    $font = [Drawing.Font]::new('Microsoft YaHei', 13, [Drawing.FontStyle]::Regular, [Drawing.GraphicsUnit]::Pixel)
    try {
        $graphics.Clear([Drawing.Color]::FromArgb(24, 35, 46))
        $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
        for ($i = 0; $i -lt $Views.Count; $i++) {
            $image = [Drawing.Image]::FromFile((Join-Path $ViewsDir ($Views[$i] + '.png')))
            try {
                $x = $width * ($i % 3) + 5
                $y = $height * [int][Math]::Floor($i / 3) + 5
                $imageHeight = [int](($width - 10) * $image.Height / $image.Width)
                $graphics.DrawImage($image, $x, $y, $width - 10, $imageHeight)
                $graphics.DrawString($Labels[$i], $font, [Drawing.Brushes]::WhiteSmoke, $x + 7, $y + $height - 33)
            } finally {
                $image.Dispose()
            }
        }
        $output = Join-Path (Split-Path $ViewsDir -Parent) ($Name + '.jpg')
        $sheet.Save($output, [Drawing.Imaging.ImageFormat]::Jpeg)
        Write-Output $output
    } finally {
        $font.Dispose()
        $graphics.Dispose()
        $sheet.Dispose()
    }
}

Write-ViewSheet 'views-overview' `
    @('01-front','02-front-45','03-right','14-front-135','04-rear','15-front-225','05-left','16-front-315','06-overhead') `
    @('正面 0°','侧前方 45°','右侧 90°','后侧 135°','背面 180°','后侧 225°','左侧 270°','侧前方 315°','俯视')
Write-ViewSheet 'views-details' `
    @('17-hall-reference','07-low-eaves','08-finial','09-roof-tiles','10-dougong-and-paint','11-plaque','12-doors-and-columns','13-platform-and-ramp','18-ramp-relief') `
    @('殿身正面','低角度仰视','鎏金宝顶','琉璃瓦','斗拱和彩绘','祈年殿牌匾','朱柱和门窗','汉白玉台基和台阶','上层御路浮雕')
