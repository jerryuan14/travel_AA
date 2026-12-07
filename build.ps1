$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$cache = Join-Path $env:TEMP "emscripten_cache"
New-Item -ItemType Directory -Force -Path $cache | Out-Null

$env:EMSDK = "F:/codex/.tools/emsdk"
$env:EMSDK_NODE = "F:\codex\.tools\emsdk\node\24.19.0_64bit\node.exe"
$env:EMSDK_PYTHON = "F:\codex\.tools\emsdk\python\3.13.3_64bit\python.exe"
$env:EM_CACHE = $cache
$env:PATH = "F:\codex\.tools\emsdk;F:\codex\.tools\emsdk\upstream\emscripten;" + $env:PATH

Push-Location $root
try {
  & "F:\codex\.tools\emsdk\upstream\emscripten\em++.exe" `
    core/bindings.cpp core/settlement.cpp `
    -I core -O2 -lembind `
    -s MODULARIZE=1 `
    -s EXPORT_NAME=createCore `
    -s ALLOW_MEMORY_GROWTH=1 `
    -o web/core.js
} finally {
  Pop-Location
}
