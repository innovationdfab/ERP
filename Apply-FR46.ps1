param([Parameter(Mandatory=$true)][string]$ProjectRoot)
$ErrorActionPreference = 'Stop'
$ProjectRoot = (Resolve-Path -LiteralPath $ProjectRoot).Path
$patch = Join-Path $PSScriptRoot 'FR46-Wake-Voice.patch'
if (-not (Test-Path -LiteralPath (Join-Path $ProjectRoot 'src\erp-assistant.jsx') -PathType Leaf)) { throw 'ERP project folder not found.' }
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'Git is required for this checked patch.' }
if ((Get-FileHash -LiteralPath $patch -Algorithm SHA256).Hash -ne 'E07370475D0F9A43632C9FFF4165F72DBCD736ACDDE1F67CFE4DAAFB12651114') { throw 'FR46 patch integrity check failed. Extract the original ZIP again.' }
$oldPreference = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
try {
    & git -C $ProjectRoot apply --reverse --check -- $patch 2>$null
    $alreadyApplied = $LASTEXITCODE -eq 0
    if ($alreadyApplied) { Write-Host 'FR46 is already installed. Restart the frontend.' -ForegroundColor Green; exit 0 }
    & git -C $ProjectRoot apply --check -- $patch
    $checkExit = $LASTEXITCODE
} finally { $ErrorActionPreference = $oldPreference }
if ($checkExit -ne 0) { throw 'FR45 baseline does not match or local edits conflict. No files changed. Do not force the patch.' }
$backup = Join-Path ([System.IO.Path]::GetTempPath()) ('DFAB-FR46-backup-' + [guid]::NewGuid().ToString('N'))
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
Write-Host 'FR46 assistant-only update installed successfully.' -ForegroundColor Green
Write-Host "Backup of existing updated files: $backup"
Write-Host 'Restart the frontend. FR45 backend must already be deployed; FR46 does not modify it.'
