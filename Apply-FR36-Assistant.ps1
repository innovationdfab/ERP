# Apply only the assistant-scoped FR36 files. Refuse unexpected local edits.
param([Parameter(Mandatory=$true)][string]$ProjectRoot)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $ProjectRoot).Path
if (-not (Test-Path -LiteralPath (Join-Path $root 'package.json') -PathType Leaf)) { throw 'Select the existing ERP project folder containing package.json.' }
$manifest = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'FR36-manifest.json') -Raw | ConvertFrom-Json
function Get-TextHash([string]$Path) {
    $text = [IO.File]::ReadAllText($Path).Replace("`r`n", "`n")
    $sha = [Security.Cryptography.SHA256]::Create()
    try { return ([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($text)))).Replace('-', '').ToLowerInvariant() }
    finally { $sha.Dispose() }
}
$changes = @()
$conflicts = @()
foreach ($item in $manifest) {
    $source = Join-Path $PSScriptRoot $item.path
    $dest = Join-Path $root $item.path
    if (-not (Test-Path -LiteralPath $source -PathType Leaf) -or (Get-TextHash $source) -ne $item.updated) { throw "Missing or modified update file: $($item.path)" }
    $exists = Test-Path -LiteralPath $dest -PathType Leaf
    if ($exists) {
        $hash = Get-TextHash $dest
        if ($hash -eq $item.updated) { continue }
        if ($item.baseline -notcontains $hash) { $conflicts += $item.path; continue }
    } elseif (@($item.baseline).Count -gt 0) { $conflicts += "$($item.path) (FR35 source missing)"; continue }
    $changes += [pscustomobject]@{ Relative=$item.path; Source=$source; Destination=$dest; Exists=$exists; Updated=$item.updated }
}
if ($conflicts.Count) {
    Write-Host 'No project files were changed. Local files differ from the expected FR35 baseline:' -ForegroundColor Yellow
    $conflicts | ForEach-Object { Write-Host " - $_" }
    throw 'Merge these files separately. Do not replace the complete existing project.'
}
if (-not $changes.Count) { Write-Host 'FR36 assistant files are already installed.' -ForegroundColor Green; exit 0 }
$backup = Join-Path (Split-Path -Parent $root) ((Split-Path -Leaf $root) + '-FR36-backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
New-Item -ItemType Directory -Path $backup | Out-Null
foreach ($item in $changes) {
    if ($item.Exists) {
        $copy = Join-Path $backup $item.Relative
        New-Item -ItemType Directory -Path (Split-Path -Parent $copy) -Force | Out-Null
        Copy-Item -LiteralPath $item.Destination -Destination $copy -Force
    }
}
$applied = @()
try {
    foreach ($item in $changes) {
        $applied += $item
        New-Item -ItemType Directory -Path (Split-Path -Parent $item.Destination) -Force | Out-Null
        Copy-Item -LiteralPath $item.Source -Destination $item.Destination -Force
        if ((Get-TextHash $item.Destination) -ne $item.Updated) { throw "Verification failed: $($item.Relative)" }
    }
} catch {
    foreach ($item in $applied) {
        if ($item.Exists) { Copy-Item -LiteralPath (Join-Path $backup $item.Relative) -Destination $item.Destination -Force }
        elseif (Test-Path -LiteralPath $item.Destination -PathType Leaf) { Remove-Item -LiteralPath $item.Destination -Force }
    }
    throw
}
Write-Host "FR36 assistant update installed. Backup: $backup" -ForegroundColor Green
Write-Host 'Next: redeploy only erp-assistant-intent. No new SQL if FR34 and FR35 migrations are installed.'
