$ErrorActionPreference = 'Stop'

function Confirm-SetupStep([string]$Question) {
    return (Read-Host "$Question [y/N]") -match '^(y|yes)$'
}

function Install-SetupPackage([string]$PackageId) {
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        throw 'WinGet is unavailable. Install App Installer from Microsoft, or install Spotify and Spicetify manually using the README.'
    }
    if (-not (Confirm-SetupStep "Install $PackageId using WinGet?")) { throw 'Installation cancelled.' }
    & winget install --id $PackageId --exact --source winget
    if ($LASTEXITCODE -ne 0) { throw "WinGet could not install $PackageId. See the README for manual installation." }
}

function Update-SetupPath {
    $env:Path = $env:Path + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') + ';' + [Environment]::GetEnvironmentVariable('Path', 'Machine')
    foreach ($directory in @((Join-Path $env:LOCALAPPDATA 'spicetify'), (Join-Path $HOME '.spicetify'))) {
        if (Test-Path -LiteralPath (Join-Path $directory 'spicetify.exe')) { $env:Path = "$env:Path;$directory" }
    }
}

if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'src/triple-canvas.js'))) {
    throw 'Extract the complete project first.'
}
$identity = [Security.Principal.WindowsIdentity]::GetCurrent()
$principal = [Security.Principal.WindowsPrincipal]::new($identity)
if ($principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    throw 'Run this script in a normal PowerShell window, without administrator privileges.'
}
$spotifyExe = Join-Path $env:APPDATA 'Spotify\Spotify.exe'
$localSpotifyExe = Join-Path $env:LOCALAPPDATA 'Spotify\Spotify.exe'
if (-not (Test-Path -LiteralPath $spotifyExe) -and -not (Test-Path -LiteralPath $localSpotifyExe)) {
    if (Get-AppxPackage -Name '*Spotify*') {
        throw 'Microsoft Store Spotify detected. See the README for the standalone Spotify installer.'
    }
    Install-SetupPackage 'Spotify.Spotify'
}
# Spicetify may have been installed after this window was opened.
if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) { Update-SetupPath }
if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) {
    Install-SetupPackage 'Spicetify.Spicetify'
    Update-SetupPath
}
if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) { throw 'Open a new PowerShell window and run setup again.' }
$prefs = Join-Path $env:APPDATA 'Spotify\prefs'
if (-not (Test-Path -LiteralPath $prefs)) {
    Write-Host 'Open Spotify, sign in, leave it open for at least 60 seconds, then close it completely.'
    Read-Host 'Press Enter when ready' | Out-Null
    if (-not (Test-Path -LiteralPath $prefs)) { throw 'Spotify preferences not found. Finish the first sign-in and retry.' }
}
if (-not (Confirm-SetupStep 'Close Spotify completely, then apply Triple Canvas now?')) { throw 'Apply cancelled.' }
if (Get-Process -Name Spotify -ErrorAction SilentlyContinue) { throw 'Spotify is still running. Close it completely and retry.' }
& (Join-Path $PSScriptRoot 'install.ps1')
