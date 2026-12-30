param([string]$Community = '', [string]$Paczka = 'mod787-efb-tablet', [switch]$Odinstaluj, [switch]$Dodatek, [switch]$TylkoGsx, [string]$Gsx = '')
$ErrorActionPreference = 'Stop'
# profil GSX: ruszamy tylko plik, ktory sami wgralismy i ktorego nikt potem nie zmienil
function Update-ProfilGsx([bool]$Usun) {
  if (-not $Gsx) { $script:Gsx = Join-Path $env:APPDATA 'Virtuali' }
  if (-not (Test-Path -LiteralPath $Gsx)) { return }
  $nowy = Join-Path $PSScriptRoot 'gsx\gsx.cfg'
  foreach ($k in 'Airplanes\asobo_b787', 'Airplanes\asobo_b787\10') {
    $f = Join-Path $Gsx $k; $c = Join-Path $f 'gsx.cfg'; $slad = Join-Path $f 'mod787.txt'
    if (Test-Path -LiteralPath $c) {
      $nasz = (Test-Path -LiteralPath $slad) -and ((Get-Content -LiteralPath $slad -TotalCount 1) -eq (Get-FileHash -LiteralPath $c).Hash)
      if (-not $nasz) { Write-Host "Zostawiam Twoj wlasny profil GSX: $c"; continue }
      if ($Usun) { Remove-Item -LiteralPath $c, $slad; Write-Host 'Usunieto profil GSX.'; continue }
    } elseif ($Usun) { continue }
    New-Item -ItemType Directory -Force -Path $f | Out-Null
    Copy-Item -LiteralPath $nowy -Destination $c -Force
    Set-Content -LiteralPath $slad -Value (Get-FileHash -LiteralPath $c).Hash -Encoding ascii
    Write-Host "Profil GSX wgrany: $c"
  }
}
if ($TylkoGsx) { Update-ProfilGsx $false; exit 0 }
$z = Join-Path $PSScriptRoot "paczka\$Paczka"
if (-not $Community) {
  $cfg = Join-Path $env:APPDATA 'Microsoft Flight Simulator 2024\UserCfg.opt'
  if (-not (Test-Path $cfg)) { Write-Host 'Nie znalazlem MSFS 2024 na tym komputerze.'; exit 1 }
  $m = Select-String -Path $cfg -Pattern 'InstalledPackagesPath\s+"([^"]+)"' | Select-Object -First 1
  $Community = Join-Path $m.Matches[0].Groups[1].Value 'Community'
}
if (-not (Test-Path $Community)) { Write-Host "Brak folderu: $Community"; exit 1 }
if (Get-Process FlightSimulator2024 -ErrorAction SilentlyContinue) { Write-Host 'Gra jest wlaczona. Zamknij ja i uruchom ten plik jeszcze raz.'; exit 1 }
# usuwamy tylko foldery tego moda, po pelnych nazwach
$nazwy = 'mod787-ulepszony', 'mod787-efb-tablet', 'mod787-efb-wbudowany', 'mod787-efb-klawisze', 'mod787-test-samolot', 'mod787-proba-dzwigni', 'mod787-malowanie-gold-wave'
if ($Dodatek) { $nazwy = @($Paczka) } elseif ($Odinstaluj) { $nazwy += 'mod787-klapy-proba' }
foreach ($n in $nazwy) {
  $stary = Join-Path $Community $n
  if (Test-Path -LiteralPath $stary) { Remove-Item -LiteralPath $stary -Recurse -Force; Write-Host "Usunieto: $n" }
}
if (-not $Dodatek) { Update-ProfilGsx ([bool]$Odinstaluj) }
if ($Odinstaluj -and $Dodatek) { Write-Host 'Klapy probne usuniete, reszta moda zostala.'; exit 0 }
if ($Odinstaluj) { Write-Host 'Mod odinstalowany. Zwykly 787 wraca do oryginalu.'; exit 0 }
$cel = Join-Path $Community $Paczka
Copy-Item -LiteralPath $z -Destination $cel -Recurse
$mal = Join-Path $PSScriptRoot 'paczka\mod787-malowanie-gold-wave'
if (-not $Dodatek -and (Test-Path -LiteralPath $mal)) { Copy-Item -LiteralPath $mal -Destination (Join-Path $Community 'mod787-malowanie-gold-wave') -Recurse; Write-Host 'Malowanie pianoweave wgrane.' }
$wer = (Get-Content -LiteralPath (Join-Path $cel 'manifest.json') -Raw | ConvertFrom-Json).package_version
Write-Host "Gotowe. Wersja $wer zainstalowana w: $cel"
