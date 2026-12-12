param([Parameter(Mandatory=$true)][string]$ProjectRoot)
$ErrorActionPreference = 'Stop'
$ProjectRoot = (Resolve-Path -LiteralPath $ProjectRoot).Path
$patch = Join-Path $PSScriptRoot 'FR44-Assistant-Controls.patch'
if (-not (Test-Path -LiteralPath (Join-Path $ProjectRoot 'src\erp-assistant.jsx') -PathType Leaf)) { throw 'ERP project folder not found.' }
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'Git is required for this checked patch.' }
if ((Get-FileHash -LiteralPath $patch -Algorithm SHA256).Hash -ne 'C5995ED5E7FA8966CCB11ABA4C684361D4AF9CD46176D93BFAA0F49E314BFB19') { throw 'FR44 patch integrity check failed. Extract the original ZIP again.' }
$oldPreference = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
try {
    & git -C $ProjectRoot apply --reverse --check -- $patch 2>$null
    $alreadyApplied = $LASTEXITCODE -eq 0
    if ($alreadyApplied) { Write-Host 'FR44 is already installed. Redeploy the assistant Edge Function.' -ForegroundColor Green; exit 0 }
    & git -C $ProjectRoot apply --check -- $patch
    $checkExit = $LASTEXITCODE
} finally { $ErrorActionPreference = $oldPreference }
if ($checkExit -ne 0) { throw 'FR43 baseline does not match or local edits conflict. No files changed. Do not force the patch.' }
$backup = Join-Path ([System.IO.Path]::GetTempPath()) ('DFAB-FR44-backup-' + [guid]::NewGuid().ToString('N'))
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
Write-Host 'FR44 assistant-only update installed successfully.' -ForegroundColor Green
Write-Host "Backup of existing updated files: $backup"
Write-Host 'MANDATORY: redeploy erp-assistant-intent, then restart the frontend.'
