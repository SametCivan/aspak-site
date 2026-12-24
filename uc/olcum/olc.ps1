# Akicilik olcumu: gecici profille Chrome acar, sayfayi olcer, sonucu JSON yazar, actigi Chrome'u kapatir.
# Once bilgisayarin $Bos saniye kullanilmadan durmasini bekler (en cok $BekleDk dakika).
# olc.ps1 -Sayfa <index.html yolu> -Betik <olc.js yolu> -Cikti <sonuc.json yolu>
param([string]$Sayfa, [string]$Betik, [string]$Cikti, [int]$Bos = 180, [int]$BekleDk = 120)
$ErrorActionPreference = 'Stop'
Add-Type @'
using System; using System.Runtime.InteropServices;
public static class Bosta { [StructLayout(LayoutKind.Sequential)] struct L { public uint b; public uint t; } [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref L l);
public static double Saniye() { L l = new L(); l.b = 8; GetLastInputInfo(ref l); return unchecked((uint)Environment.TickCount - l.t) / 1000.0; } }
'@
$son = (Get-Date).AddMinutes($BekleDk); while (([Bosta]::Saniye() -lt $Bos -or (Get-Process LogonUI -ErrorAction SilentlyContinue)) -and (Get-Date) -lt $son) { Start-Sleep 5 }
if (Get-Process LogonUI -ErrorAction SilentlyContinue) { 'KILITLI'; exit 2 }
if ([Bosta]::Saniye() -lt $Bos) { 'KULLANIMDA'; exit 3 }
$chrome = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
$prof = Join-Path $env:TEMP ('aspak-olcum-' + [guid]::NewGuid().ToString('N').Substring(0, 8)); $kapi = 9347; $adres = ([Uri]$Sayfa).AbsoluteUri
$p = Start-Process $chrome -PassThru -ArgumentList @("--user-data-dir=`"$prof`"", "--remote-debugging-port=$kapi", '--no-first-run', '--no-default-browser-check', '--disable-sync', '--start-maximized', "`"$adres`"")
try {
  $h = $null; for ($i = 0; $i -lt 40 -and -not $h; $i++) { Start-Sleep 1; try { $h = (Invoke-RestMethod "http://127.0.0.1:$kapi/json") | Where-Object { $_.type -eq 'page' -and $_.url -like 'file*' } | Select-Object -First 1 } catch { } }
  if (-not $h) { throw 'Chrome sayfasi bulunamadi' }
  $ws = New-Object System.Net.WebSockets.ClientWebSocket; $yok = [Threading.CancellationToken]::None; $ws.ConnectAsync([Uri]$h.webSocketDebuggerUrl, $yok).Wait(); $script:no = 0; $tam = New-Object byte[] 1048576
  function Gonder($yontem, $par) {
    $script:no++; $k = $script:no; $j = @{ id = $k; method = $yontem; params = $par } | ConvertTo-Json -Depth 8 -Compress; $b = [Text.Encoding]::UTF8.GetBytes($j)
    $ws.SendAsync((New-Object ArraySegment[byte] (, $b)), 'Text', $true, $yok).Wait()
    while ($true) { $o = New-Object IO.MemoryStream; do { $r = $ws.ReceiveAsync((New-Object ArraySegment[byte] (, $tam)), $yok).Result; $o.Write($tam, 0, $r.Count) } until ($r.EndOfMessage); $c = [Text.Encoding]::UTF8.GetString($o.ToArray()) | ConvertFrom-Json; if ($c.id -eq $k) { return $c.result } }
  }
  function Js($kod, $bekle = $false) { (Gonder 'Runtime.evaluate' @{ expression = $kod; awaitPromise = $bekle; returnByValue = $true }).result.value }
  function Teker($adet, $d, $ara) { for ($i = 0; $i -lt $adet; $i++) { [void](Gonder 'Input.dispatchMouseEvent' @{ type = 'mouseWheel'; x = 700; y = 520; deltaX = 0; deltaY = $d }); Start-Sleep -Milliseconds $ara } }
  Start-Sleep 5; [void](Js ([IO.File]::ReadAllText($Betik))); [void](Js 'OLC.hepsi(); 1')
  for ($i = 0; $i -lt 40; $i++) { Start-Sleep 3; if (Js 'window.__sonuc && window.__sonuc.bitti ? 1 : 0') { break } }
  $s = [ordered]@{ hepsi = (Js 'JSON.stringify(window.__sonuc)'); teker = @(); filmsonu = @(); filmsonu_kalp = @() }
  # uc bolumun ustunden gercek tekerlekle gecis, asagi ve yukari
  [void](Js 'OLC.git("kisaca", -500)'); Start-Sleep 2
  foreach ($d in 120, 120, 120, 120, 120, 120, -120, -120, -120, -120, -120, -120) { [void](Js 'OLC.baslat(); 1'); Teker 6 $d 70; Start-Sleep -Milliseconds 900; $s.teker += (Js 'JSON.stringify(OLC.bitir())'); Start-Sleep -Milliseconds 600 }
  # filmin sonundan cikis ve geri donus; sonra kosede kipirdayan 2 piksellik noktayla aynisi
  foreach ($ad in 'filmsonu', 'filmsonu_kalp') {
    if ($ad -eq 'filmsonu_kalp') { [void](Js 'OLC.kalp()') }
    foreach ($t in 1..4) { [void](Js 'OLC.filmSon(-700)'); Start-Sleep -Milliseconds 1500; [void](Js 'OLC.baslat(); 1'); Teker 10 120 80; Start-Sleep -Milliseconds 700; Teker 10 -120 80; Start-Sleep -Milliseconds 900; $s.$ad += (Js 'JSON.stringify(OLC.bitir())') }
  }
  $s | ConvertTo-Json -Depth 5 | Set-Content -Encoding UTF8 $Cikti; Get-Content $Cikti -Raw
} finally {
  try { [void](Gonder 'Browser.close' @{}) } catch { }
  Start-Sleep 2; if (-not $p.HasExited) { try { $p.CloseMainWindow() | Out-Null; Start-Sleep 2 } catch { } }
  Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.CommandLine -like "*$prof*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Start-Sleep 1; if ($prof -like '*aspak-olcum-*') { Remove-Item $prof -Recurse -Force -ErrorAction SilentlyContinue }
}
