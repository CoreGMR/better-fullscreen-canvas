param(
    [Parameter(Mandatory=$true)]
    [ValidateSet('ToSpotify','ToRepo')]
    [string]$Direction
)
$ErrorActionPreference = 'Stop'
# Spicetify prints UTF-8. Decode it as such so that user names with umlauts survive.
$previousEncoding = $null
try { $previousEncoding = [Console]::OutputEncoding; [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }
try { $config = & spicetify -c | Select-Object -Last 1 }
finally { if ($previousEncoding) { try { [Console]::OutputEncoding = $previousEncoding } catch { } } }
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
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $to) | Out-Null
Copy-Item -LiteralPath $from -Destination $to -Force
if ($Direction -eq 'ToSpotify') {
    & spicetify config extensions triple-canvas.js
    if ($LASTEXITCODE -ne 0) { throw 'Spicetify configuration failed.' }
    & spicetify -n apply
    if ($LASTEXITCODE -ne 0) {
        if (Get-Process -Name Spotify -ErrorAction SilentlyContinue) {
            throw 'Spicetify apply failed. Close Spotify completely and run this script again.'
        }
        Write-Host 'No usable Spicetify backup for this Spotify version. Creating one.'
        & spicetify -n backup apply
    }
    if ($LASTEXITCODE -ne 0) { throw 'Spicetify apply failed. Try "spicetify restore backup apply".' }
    Write-Host 'Fully close and reopen Spotify.'
} else { Write-Host 'Project file updated. Review the Git changes.' }
