$ErrorActionPreference="Stop"
Set-Location -LiteralPath $PSScriptRoot
Add-Type -AssemblyName System.IO.Compression.FileSystem
$out=(Resolve-Path -LiteralPath ..\..\outputs).Path
$exe=Join-Path $out '云岬物语.exe'
$zip=Join-Path $out '云岬物语-Windows-x64.zip'
$post=Join-Path $PSScriptRoot 'package'
$dir=Join-Path $post '云岬物语'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$readme=(Get-Content -LiteralPath 'guide.txt' -Raw -Encoding UTF8) -replace "\r?\n",[Environment]::NewLine
[IO.File]::WriteAllText((Join-Path $dir '开始游戏.txt'),$readme,[Text.UTF8Encoding]::new($true))
Copy-Item -LiteralPath 'CloudCape.exe' -Destination (Join-Path $dir '云岬物语.exe')
Copy-Item -LiteralPath '.build\notices.txt' -Destination (Join-Path $dir '第三方许可.txt')
Copy-Item -LiteralPath (Join-Path $out 'Cloud-Cape-Adventure.html') -Destination (Join-Path $dir '云岬物语-备用网页版.html')
$check=Get-ChildItem -LiteralPath $post -Recurse -File -Force
if($check.Count -ne 4){throw 'Unexpected number of files'}
$entry=Join-Path $PSScriptRoot ('release-'+(Get-Date -Format 'HHmmssfff')+'.zip')
[IO.Compression.ZipFile]::CreateFromDirectory($dir,$entry,[IO.Compression.CompressionLevel]::Optimal,$true,[Text.Encoding]::UTF8)
$unpack=Join-Path $PSScriptRoot ('verify-'+(Get-Date -Format 'HHmmssfff'))
[IO.Compression.ZipFile]::ExtractToDirectory($entry,$unpack)
foreach($item in $check){
 $dest=Join-Path $unpack ('云岬物语\'+$item.Name)
 if((Get-FileHash -LiteralPath $item.FullName).Hash -ne (Get-FileHash -LiteralPath $dest).Hash){throw "checksum mismatch"}
 Write-Output ("Verified "+$item.Name+"  "+$item.Length)
}
Copy-Item -LiteralPath $entry -Destination $zip
Copy-Item -LiteralPath 'CloudCape.exe' -Destination $exe
Get-Item -LiteralPath $exe,$zip | Select-Object Name,Length
Write-Output ("Extracted "+$unpack)
