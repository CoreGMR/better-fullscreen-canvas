$ErrorActionPreference = 'Stop'
$cli = Get-Command spicetify -ErrorAction Stop
$configOutput = & $cli.Source -c | Select-Object -Last 1
if (-not $configOutput) { throw 'Spicetify configuration not found.' }
$configFile = $configOutput.Trim()
if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $configFile -PathType Leaf)) {
    throw 'Spicetify configuration not found.'
}
$extensionsDir = Join-Path (Split-Path -Parent $configFile) 'Extensions'
New-Item -ItemType Directory -Force -Path $extensionsDir | Out-Null
$target = Join-Path $extensionsDir 'triple-canvas.js'
if (Test-Path -LiteralPath $target -PathType Leaf) {
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss-ffff'
    Copy-Item -LiteralPath $target -Destination "$target.backup-$stamp"
}
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'src/triple-canvas.js') -Destination $target -Force
& $cli.Source config extensions triple-canvas.js
if ($LASTEXITCODE -ne 0) { throw 'Spicetify configuration failed.' }
$backupFile = Join-Path (Split-Path -Parent $configFile) 'Backup/xpui.spa'
if (Test-Path -LiteralPath $backupFile -PathType Leaf) {
    & $cli.Source -n apply
} else {
    & $cli.Source -n backup apply
}
if ($LASTEXITCODE -ne 0) { throw 'Spicetify could not apply the changes.' }
Write-Host 'Done. Fully close and reopen Spotify.'
