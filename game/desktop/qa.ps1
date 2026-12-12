param([switch]$Again)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$mode=if($Again){'reopen'}else{'fresh'}
$exe=Join-Path $PSScriptRoot 'TestCape.exe'
$check=Start-Process -FilePath $exe -WindowStyle Hidden -WorkingDirectory $PSScriptRoot -ArgumentList $mode -PassThru
if(!$check.WaitForExit(56500)){throw 'Verification timed out'}
"Exit $($check.ExitCode)"
Get-Content -Encoding utf8 -LiteralPath "probe-$mode.txt" -Tail 14
