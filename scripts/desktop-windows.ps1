# Makes Vampi-windows-x86_64.zip here, from the IR of scripts/desktop-windows-ir.sh and the web client. Needs Visual Studio's C++ tools and LLVM.
param([string]$ir, [string]$web)
$ErrorActionPreference = 'Stop'
$here = Get-Location
# lld-link reads LINK. The script of the IR names only the C runtime's libraries, so these are the ones the `ui` and `ui.desktop`
# manifests list, and no console opens beside the window.
$env:LINK = '/SUBSYSTEM:WINDOWS /ENTRY:mainCRTStartup d3d12.lib dxgi.lib dwrite.lib dcomp.lib dwmapi.lib imm32.lib ' +
  'ole32.lib oleaut32.lib dxguid.lib user32.lib gdi32.lib shell32.lib advapi32.lib uuid.lib'
$out = New-Item -ItemType Directory -Force "$ir/packed"
& "./$ir/bootstrap.ps1"
# The script leaves the shell in its own folder.
Set-Location $here
Move-Item "$ir/blood0.exe" "$out/Vampi.exe"
& "./$ir/server/bootstrap.ps1"
Set-Location $here
Move-Item "$ir/server/blood0.exe" "$out/vampi-server.exe"
Move-Item "$ir/vampi.pack" "$out/vampi.pack"
Move-Item "$ir/fonts" "$out/fonts"
Copy-Item -Recurse $web "$out/web"
# Both programs need this file of the C runtime, and a PC without developer tools may not have it.
# Microsoft allows it to be shipped beside a program.
$vs = & "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe" -latest -products * -property installationPath
$runtime = Get-ChildItem "$vs\VC\Redist\MSVC\*\x64\Microsoft.VC*.CRT\vcruntime140.dll" | Select-Object -Last 1
if (-not $runtime) { throw 'No vcruntime140.dll to ship' }
Copy-Item $runtime.FullName $out
Compress-Archive -Force "$out/*" Vampi-windows-x86_64.zip
