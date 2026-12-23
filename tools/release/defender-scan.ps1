# Scans the built Windows files with Microsoft Defender and fails if it finds anything.
# Used by .github/workflows/desktop.yml before a release is published.
# Usage: ./tools/release/defender-scan.ps1 <file or folder> [...]
param([Parameter(Mandatory, ValueFromRemainingArguments)][string[]]$Paths)
$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $false

# The newest engine lives in a versioned folder; fall back to the one in Program Files.
$mp = Get-ChildItem "$env:ProgramData\Microsoft\Windows Defender\Platform\*\MpCmdRun.exe" -ErrorAction SilentlyContinue |
  Where-Object { $_.Directory.Name -match '^\d+(\.\d+)+' } |
  Sort-Object { [version]($_.Directory.Name -replace '-.*$') } | Select-Object -Last 1 -ExpandProperty FullName
if (-not $mp) { $mp = "$env:ProgramFiles\Windows Defender\MpCmdRun.exe" }

& $mp -SignatureUpdate
if ($LASTEXITCODE -ne 0) { Write-Host "::warning::Couldn't update Defender's definitions; scanning with the ones on this machine." }
$s = Get-MpComputerStatus
Write-Host "Defender engine $($s.AMEngineVersion), definitions $($s.AntivirusSignatureVersion) from $($s.AntivirusSignatureLastUpdated)"

$bad = @()
foreach ($p in $Paths) {
  $full = (Resolve-Path $p).Path
  Write-Host "Scanning $full"
  & $mp -Scan -ScanType 3 -File $full -DisableRemediation | Out-Host
  # 0 = clean, 2 = threat found or the scan failed
  if ($LASTEXITCODE -ne 0) { $bad += "$full (exit code $LASTEXITCODE)" }
}
if ($bad) { throw "Defender flagged, or couldn't scan: $($bad -join '; ')" }
Write-Host "Defender found nothing in $($Paths.Count) item(s)."
