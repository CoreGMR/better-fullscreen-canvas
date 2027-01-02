$ErrorActionPreference = 'Stop'
$cli = Get-Command spicetify -ErrorAction Stop
if (Get-Process -Name Spotify -ErrorAction SilentlyContinue) { throw 'Close Spotify completely before installing the extension.' }
# Spicetify prints UTF-8. Decode it as such so that user names with umlauts survive.
$previousEncoding = $null
try { $previousEncoding = [Console]::OutputEncoding; [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }
try { $configOutput = & $cli.Source -c | Select-Object -Last 1 }
finally { if ($previousEncoding) { try { [Console]::OutputEncoding = $previousEncoding } catch { } } }
if ($LASTEXITCODE -ne 0 -or -not $configOutput) { throw 'Spicetify configuration not found.' }
$configFile = $configOutput.Trim()
if (-not (Test-Path -LiteralPath $configFile -PathType Leaf)) {
    # "spicetify -c" only prints the path. Running it without arguments creates the file.
    & $cli.Source | Out-Null
    if (-not (Test-Path -LiteralPath $configFile -PathType Leaf)) { throw 'Spicetify configuration could not be created.' }
}
$extensionsDir = Join-Path (Split-Path -Parent $configFile) 'Extensions'
New-Item -ItemType Directory -Force -Path $extensionsDir | Out-Null
$target = Join-Path $extensionsDir 'triple-canvas.js'
$source = Join-Path $PSScriptRoot 'src/triple-canvas.js'
if ((Test-Path -LiteralPath $target -PathType Leaf) -and
    (Get-FileHash -LiteralPath $source).Hash -ne (Get-FileHash -LiteralPath $target).Hash) {
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss-ffff'
    Copy-Item -LiteralPath $target -Destination "$target.backup-$stamp"
}
Copy-Item -LiteralPath $source -Destination $target -Force
& $cli.Source config extensions triple-canvas.js
if ($LASTEXITCODE -ne 0) { throw 'Spicetify configuration failed.' }
& $cli.Source -n apply
if ($LASTEXITCODE -ne 0) {
    Write-Host 'No usable Spicetify backup for this Spotify version. Creating one.'
    & $cli.Source -n backup apply
}
if ($LASTEXITCODE -ne 0) { throw 'Spicetify could not apply the changes. Try "spicetify restore backup apply".' }
Write-Host 'Done. Fully close and reopen Spotify.'
