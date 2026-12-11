$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$url = 'https://raw.githubusercontent.com/mhdstk/gst-master-data/main/data/hsn.json'
$target = Join-Path $PSScriptRoot 'public/hsn-directory.json'
New-Item -ItemType Directory -Path (Split-Path $target) -Force | Out-Null
$temp = "$target.tmp"
try {
  Invoke-WebRequest -Uri $url -OutFile $temp -UseBasicParsing
  $data = Get-Content -LiteralPath $temp -Raw -Encoding UTF8 | ConvertFrom-Json
  $valid = @($data | Where-Object { $_.type -eq 'goods' -and $_.code -match '^(\d{4}|\d{6}|\d{8})$' -and $_.desc })
  if ($valid.Count -lt 10000) { throw 'Unexpectedly small HSN dataset; import aborted.' }
  Move-Item -LiteralPath $temp -Destination $target -Force
  Write-Host "Downloaded $($valid.Count) product entries to $target. Review against GST portal before use."
} finally { if (Test-Path $temp) { Remove-Item -LiteralPath $temp -Force } }
