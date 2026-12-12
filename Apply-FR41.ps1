param([Parameter(Mandatory=$true)][string]$ProjectRoot)
$ErrorActionPreference = 'Stop'
$ProjectRoot = (Resolve-Path -LiteralPath $ProjectRoot).Path
if (-not (Test-Path -LiteralPath (Join-Path $ProjectRoot 'src\erp-assistant.jsx'))) { throw 'ERP project folder not found.' }
foreach ($version in @(40,39,38,37)) {
    $patch = Join-Path $PSScriptRoot "FR41-from-FR$version.patch"
    # Do not alter any files unless the complete patch matches first.
    $previousPreference = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try { & git -C $ProjectRoot apply --check -- $patch 2>$null; $checkExit = $LASTEXITCODE }
    finally { $ErrorActionPreference = $previousPreference }
    if ($checkExit -eq 0) {
        & git -C $ProjectRoot apply -- $patch
        if ($LASTEXITCODE -ne 0) { throw 'Patch failed. Review git status before retrying.' }
        Write-Host "FR41 installed successfully (FR$version baseline)." -ForegroundColor Green
        exit 0
    }
}
throw 'No compatible FR37, FR38, FR39 or FR40 baseline found. No files were changed. Do not force the patch.'
