#requires -Version 5.1
param([switch]$TestBuild)
$ErrorActionPreference = 'Stop'

function Get-CloudCapeKits {
    # Prefer the SDK chosen by the Developer PowerShell, then installed kit roots.
    $roots = @($env:WindowsSdkDir)
    foreach ($key in @(
        'HKLM:\SOFTWARE\Microsoft\Windows Kits\Installed Roots',
        'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows Kits\Installed Roots'
    )) {
        $roots += (Get-ItemProperty -LiteralPath $key -Name KitsRoot10 -ErrorAction SilentlyContinue).KitsRoot10
    }
    foreach ($root in ($roots | Where-Object { $_ } | Select-Object -Unique)) {
        $bin = Join-Path $root 'bin'
        if (!(Test-Path -LiteralPath $bin)) { continue }
        $versions = @(([string]$env:WindowsSDKVersion).TrimEnd('\'))
        $versions += Get-ChildItem -LiteralPath $bin -Directory |
            Where-Object { $_.Name -match '^10\.\d+\.\d+\.\d+$' } |
            Sort-Object -Property { [version]$_.Name } -Descending | Select-Object -ExpandProperty Name
        foreach ($v in ($versions | Where-Object { $_ } | Select-Object -Unique)) {
            $rc = Join-Path $bin "$v\x64\rc.exe"
            $inc = Join-Path $root "Include\$v"
            $lib = Join-Path $root "Lib\$v"
            if ((Test-Path -LiteralPath $rc) -and
                (Test-Path -LiteralPath "$inc\um\Windows.h") -and
                (Test-Path -LiteralPath "$inc\winrt\wrl.h") -and
                (Test-Path -LiteralPath "$lib\um\x64\kernel32.lib") -and
                (Test-Path -LiteralPath "$lib\ucrt\x64\libucrt.lib")) {
                return @{ RC=$rc; Include=$inc; Lib=$lib; Version=$v }
            }
        }
    }
    throw 'Install the Windows 10 or 11 SDK with x64 desktop C++ support.'
}

function Get-CloudCapeWebView {
    $version = '1.0.4370.26'
    $digest = '1C0DACAC84B70109B3FD42F90C53A0BA942ABC3A87590D7A4E0CCD86E4A06CF4'
    $filename = "microsoft.web.webview2.$version.nupkg"
    $url = "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/$filename"
    $cache = Join-Path $PSScriptRoot '.build'
    $package = Join-Path $cache $filename
    $sdk = Join-Path $cache 'sdk'
    [void][IO.Directory]::CreateDirectory($sdk)
    if (!(Test-Path -LiteralPath $package -PathType Leaf)) {
        Write-Host "Downloading Microsoft.Web.WebView2 $version from NuGet..."
        $ProgressPreference = 'SilentlyContinue'
        $temp = Join-Path $cache ([IO.Path]::GetRandomFileName())
        try {
            Invoke-WebRequest -Uri $url -OutFile $temp -UseBasicParsing
            if ((Get-FileHash -LiteralPath $temp -Algorithm SHA256).Hash -ne $digest) {
                throw "SHA256 mismatch for $filename. Refusing to unpack it."
            }
            Move-Item -LiteralPath $temp -Destination $package
        } finally {
            if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp }
        }
    }
    if ((Get-FileHash -LiteralPath $package -Algorithm SHA256).Hash -ne $digest) {
        throw "SHA256 mismatch. Remove the cached $package and run the build again."
    }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = [IO.Compression.ZipFile]::OpenRead($package)
    try {
        # Recreate all build inputs from the verified package, even on cache hits.
        foreach ($name in @('LICENSE.txt','NOTICE.txt','build/native/include/WebView2.h','build/native/x64/WebView2LoaderStatic.lib')) {
            $entry = $archive.GetEntry($name)
            if (!$entry) { throw "Missing $name in the SDK package" }
            $dest = Join-Path $sdk $name
            [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($dest))
            [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$dest,$true)
        }
    } finally { $archive.Dispose() }
}

$oldPath = $env:PATH
$oldLib = $env:LIB
$oldInclude = $env:INCLUDE
Push-Location -LiteralPath $PSScriptRoot
try {
    if (!(Test-Path -LiteralPath '..\..\outputs\Cloud-Cape-Adventure.html' -PathType Leaf)) {
        throw 'Build outputs/Cloud-Cape-Adventure.html from the repository root first.'
    }
    if (!(Get-Command node.exe -ErrorAction SilentlyContinue)) { throw 'Install Node.js first.' }
    $tools = $env:VCToolsInstallDir
    if (!$tools) {
        $cl = Get-Command cl.exe -ErrorAction SilentlyContinue
        if (!$cl) { throw 'Run this script from Developer PowerShell for VS 2022 with the Desktop development with C++ workload.' }
        $tools = (Resolve-Path -LiteralPath ((Split-Path -Parent $cl.Source) + '\..\..\..')).Path
    }
    $bin = Join-Path $tools 'bin\Hostx64\x64'
    $compiler = Join-Path $bin 'cl.exe'
    if (!(Test-Path -LiteralPath $compiler)) { throw 'Install the Visual Studio x64 MSVC tools.' }
    $kit = Get-CloudCapeKits
    $inc = $kit.Include
    $lib = $kit.Lib
    # Do not accidentally link against x86 libraries in the default VS shell.
    $env:PATH = "$bin;$oldPath"
    $env:INCLUDE = "$tools\include;$inc\ucrt;$inc\shared;$inc\um;$inc\winrt"
    $env:LIB = "$tools\lib\x64;$lib\ucrt\x64;$lib\um\x64"
    Write-Host "Building x64 with Windows SDK $($kit.Version)"
    Get-CloudCapeWebView
    & node.exe prepare.cjs
    if ($LASTEXITCODE -ne 0) { throw 'Preparation failed' }
    & $kit.RC /nologo /fo .build\game.res game.rc
    if ($LASTEXITCODE -ne 0) { throw 'Resource compilation failed' }
    $out = 'CloudCape'
    $flags = @()
    if ($TestBuild) { $out = 'TestCape'; $flags += '/DTEST_CLOUDCAPE=1' }
    $compile = @(
        '/nologo','/EHsc','/utf-8','/std:c++17','/MT','/O2','/W4','/GS','/guard:cf',
        '/DUNICODE','/D_UNICODE','/DNOMINMAX','/DWIN32_LEAN_AND_MEAN','/D_WIN32_WINNT=0x0A00',
        '/I.build\sdk\build\native\include','main.cpp',"/Fo.build\$out.obj","/Fe$out.exe"
    )
    $link = @(
        '/link','/MACHINE:X64','/INCREMENTAL:NO','/SUBSYSTEM:WINDOWS','/MANIFEST:NO',
        '/OPT:REF','/OPT:ICF','/DYNAMICBASE','/NXCOMPAT','/guard:cf','.build\game.res',
        '.build\sdk\build\native\x64\WebView2LoaderStatic.lib','ole32.lib','shell32.lib',
        'shlwapi.lib','version.lib','user32.lib','gdi32.lib','advapi32.lib','comdlg32.lib',
        'uuid.lib','oleaut32.lib'
    )
    & $compiler @flags @compile @link
    if ($LASTEXITCODE -ne 0) { throw 'Compilation failed' }
    Get-Item -LiteralPath "$out.exe" | Select-Object Name,Length
} finally {
    $env:PATH = $oldPath
    $env:INCLUDE = $oldInclude
    $env:LIB = $oldLib
    Pop-Location
}
