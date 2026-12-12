param([Parameter(Mandatory=$true)][string]$ProjectRoot)
$ErrorActionPreference = 'Stop'
$ProjectRoot = (Resolve-Path -LiteralPath $ProjectRoot).Path
$patch = Join-Path $PSScriptRoot 'FR42-Assistant-Update.patch'
if (-not (Test-Path -LiteralPath (Join-Path $ProjectRoot 'src\erp-assistant.jsx'))) { throw 'ERP project folder not found.' }
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'Git is required to apply the checked patch.' }
$oldPreference = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
try {
    & git -C $ProjectRoot apply --reverse --check -- $patch 2>$null
    $alreadyApplied = $LASTEXITCODE -eq 0
    if ($alreadyApplied) { Write-Host 'FR42 already applied. Redeploy the Edge Function if needed.' -ForegroundColor Green; exit 0 }
    & git -C $ProjectRoot apply --check -- $patch
    $checkExit = $LASTEXITCODE
} finally { $ErrorActionPreference = $oldPreference }
if ($checkExit -ne 0) { throw 'FR41 baseline does not match, or local edits conflict. No files changed. Do not force the patch.' }
$backup = Join-Path ([System.IO.Path]::GetTempPath()) ('DFAB-FR42-backup-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $backup | Out-Null
$manifest = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'SHA256.json') | ConvertFrom-Json
foreach ($item in $manifest.PSObject.Properties) {
    $relative = $item.Name
    $source = Join-Path $ProjectRoot $relative
    if (Test-Path -LiteralPath $source -PathType Leaf) {
        $target = Join-Path $backup $relative
        New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
        Copy-Item -LiteralPath $source -Destination $target
    }
}
& git -C $ProjectRoot apply -- $patch
if ($LASTEXITCODE -ne 0) { throw "Patch failed. Backup: $backup. Inspect git status before retrying." }
Write-Host 'FR42 assistant-only update installed successfully.' -ForegroundColor Green
Write-Host "Backup of changed existing files: $backup"
Write-Host 'Next: redeploy erp-assistant-intent, then restart the ERP frontend.'
