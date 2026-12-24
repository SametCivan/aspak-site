# Uc bolum taslagi: su ustunde yuzen tekstil. 8 karede bir ekran karti 20 sn dinlenir.
param([int]$ilk = 0, [int]$son = 71, [int]$top = 72, [double]$dongu = 6, [int]$en = 1280, [int]$boy = 688, [int]$ornek = 64, [string]$cik = 'kare')
$ErrorActionPreference = 'Continue'; $k = Split-Path -Parent $MyInvocation.MyCommand.Path; Set-Location $k
$b = (Get-ChildItem 'C:\Program Files\Blender Foundation\*\blender.exe' -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1).FullName
if (-not $b) { 'Blender bulunamadi'; exit 1 }
for ($i = $ilk; $i -le $son; $i += 8) { $j = [Math]::Min($i + 7, $son); & $b -b --factory-startup -P (Join-Path $k 'yuzen2.py') -- $en $boy $ornek (Join-Path $k $cik) "$i-$j" $top $dongu 2>&1 | Select-String -Pattern '^kare|^kurulum|Error|Traceback|Hata' | ForEach-Object { $_.Line }; if ($j -lt $son) { Start-Sleep -Seconds 20 } }
