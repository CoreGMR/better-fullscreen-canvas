param(
    [Parameter(Mandatory=$true)]
    [ValidateSet('ToSpotify','ToRepo')]
    [string]$Direction
)
$ErrorActionPreference = 'Stop'
$config = & spicetify -c | Select-Object -Last 1
if ($LASTEXITCODE -ne 0 -or -not $config) { throw 'Spicetify configuration missing.' }
$installed = Join-Path (Split-Path -Parent $config.Trim()) 'Extensions/triple-canvas.js'
$repo = Join-Path $PSScriptRoot 'src/triple-canvas.js'
if ($Direction -eq 'ToSpotify') { $from = $repo; $to = $installed }
else { $from = $installed; $to = $repo }
if (-not (Test-Path -LiteralPath $from -PathType Leaf)) { throw "Source file missing: $from" }
if (Test-Path -LiteralPath $to -PathType Leaf) {
    if ((Get-FileHash -LiteralPath $from).Hash -eq (Get-FileHash -LiteralPath $to).Hash) {
        Write-Host 'Files are already identical.'
        if ($Direction -eq 'ToRepo') { return }
    } else {
        $backup = "$to.backup-$(Get-Date -Format 'yyyyMMdd-HHmmss-ffff')"
        Copy-Item -LiteralPath $to -Destination $backup
        Write-Host "Backup: $backup"
    }
}
Copy-Item -LiteralPath $from -Destination $to -Force
if ($Direction -eq 'ToSpotify') {
    & spicetify -n apply
    if ($LASTEXITCODE -ne 0) { throw 'Spicetify apply failed.' }
    Write-Host 'Fully close and reopen Spotify.'
} else { Write-Host 'Project file updated. Review the Git changes.' }
