# White City - opens the game on this PC every time a new version is published.
# Checks the site's service worker version once a minute (no account, no GitHub API).
$url   = 'https://amitagiv.github.io/white-city/'
$dir   = Join-Path $env:APPDATA 'WhiteCity'
$state = Join-Path $dir 'last-version.txt'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
function Get-Ver {
  try {
    $s = (Invoke-WebRequest ($url + 'sw.js?t=' + [DateTime]::Now.Ticks) -UseBasicParsing -TimeoutSec 20 -Headers @{ 'Cache-Control' = 'no-cache' }).Content
    if ($s -match "const V='([^']+)'") { return $matches[1] }
  } catch {}
  return $null
}
function Open-Game {
  $cands = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
             "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
             "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")
  $exe = $cands | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
  if ($exe) { Start-Process $exe "--app=$url" } else { Start-Process $url }
}
$last = if (Test-Path $state) { (Get-Content $state -Raw).Trim() } else { $null }
while ($true) {
  $v = Get-Ver
  if ($v -and $v -ne $last) {
    if ($last) { Open-Game }
    $last = $v; Set-Content -Path $state -Value $v
  }
  Start-Sleep -Seconds 60
}
