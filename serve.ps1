$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8123

Push-Location (Join-Path $root "web")
try {
  & "C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt\dependencies\python\python.exe" `
    -m http.server $port --bind 0.0.0.0
} finally {
  Pop-Location
}
