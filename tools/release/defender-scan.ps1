# Scans the built Windows files with Microsoft Defender and fails if it finds anything.
# Used by .github/workflows/desktop.yml before a release is published.
# Usage: ./tools/release/defender-scan.ps1 <file or folder> [...]
param([Parameter(Mandatory, ValueFromRemainingArguments)][string[]]$Paths)
$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $false

# The newest engine lives in a versioned folder; fall back to the one in Program Files.
# Looked up each time, because Defender can replace itself while this runs.
function Get-Scanner {
  $mp = Get-ChildItem "$env:ProgramData\Microsoft\Windows Defender\Platform\*\MpCmdRun.exe" -ErrorAction SilentlyContinue |
    Where-Object { $_.Directory.Name -match '^\d+(\.\d+)+' } |
    Sort-Object { [version]($_.Directory.Name -replace '-.*$') } | Select-Object -Last 1 -ExpandProperty FullName
  if ($mp) { $mp } else { "$env:ProgramFiles\Windows Defender\MpCmdRun.exe" }
}

# Fresh build machines sometimes update Defender in the background. Its service is down
# while that installs and reports engine 0.0.0.0, so wait for it to answer.
function Wait-Defender {
  $deadline = (Get-Date).AddMinutes(5)
  while ($true) {
    $s = Get-MpComputerStatus -ErrorAction SilentlyContinue
    if ($s -and $s.AMEngineVersion -and $s.AMEngineVersion -ne "0.0.0.0") { return $s }
    if ((Get-Date) -gt $deadline) { throw "Defender's service didn't start within 5 minutes, so nothing was scanned." }
    Write-Host "Waiting for Defender's service..."
    Start-Sleep -Seconds 10
  }
}

$tries = 5

$null = Wait-Defender
for ($i = 1; $i -le $tries; $i++) {
  & (Get-Scanner) -SignatureUpdate | Out-Host
  if ($LASTEXITCODE -eq 0) { break }
  if ($i -eq $tries) { Write-Host "::warning::Couldn't update Defender's definitions; scanning with the ones on this machine."; break }
  Start-Sleep -Seconds 20
}
$s = Wait-Defender
Write-Host "Defender engine $($s.AMEngineVersion), definitions $($s.AntivirusSignatureVersion) from $($s.AntivirusSignatureLastUpdated)"

$bad = @()
foreach ($p in $Paths) {
  $full = (Resolve-Path $p).Path
  for ($i = 1; $i -le $tries; $i++) {
    Write-Host "Scanning $full"
    $out = & (Get-Scanner) -Scan -ScanType 3 -File $full -DisableRemediation | Out-String
    $code = $LASTEXITCODE
    Write-Host $out
    if ($code -eq 0) { break }
    # Exit code 2 means a threat, or that the scan never ran. Only the second prints an
    # error code, and only that is worth another go.
    if ($out -match 'found \d+ threat' -or $out -notmatch 'Failed with hr') { $bad += "$full (flagged, exit code $code)"; break }
    if ($i -eq $tries) { $bad += "$full (couldn't be scanned, exit code $code)"; break }
    Start-Sleep -Seconds 20
    $null = Wait-Defender
  }
}
if ($bad) { throw "Not safe to publish: $($bad -join '; ')" }
Write-Host "Defender found nothing in $($Paths.Count) item(s)."
