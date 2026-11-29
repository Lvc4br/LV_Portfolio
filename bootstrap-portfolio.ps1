$ErrorActionPreference = "Stop"
$RepoUrl = "https://github.com/Lvc4br/LV_Portfolio.git"
$RepoDir = Join-Path $env:USERPROFILE "LV_Portfolio"
Write-Host "Preparando o portfolio..." -ForegroundColor Cyan

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  if (Get-Command winget -ErrorAction SilentlyContinue) { winget install --id Git.Git --exact --accept-source-agreements --accept-package-agreements; throw "Git instalado. Feche e reabra o PowerShell e execute novamente." }
  throw "Instale Git for Windows: https://git-scm.com/download/win"
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  if (Get-Command winget -ErrorAction SilentlyContinue) { winget install --id OpenJS.NodeJS.LTS --exact --accept-source-agreements --accept-package-agreements; throw "Node.js instalado. Feche e reabra o PowerShell e execute novamente." }
  throw "Instale Node.js LTS: https://nodejs.org"
}
if (-not (Test-Path $RepoDir)) { git clone $RepoUrl $RepoDir; if ($LASTEXITCODE -ne 0) { throw "Clone falhou. Verifique sua conexão com a internet e a disponibilidade do GitHub." } }
else { git -C $RepoDir pull --ff-only; if ($LASTEXITCODE -ne 0) { throw "Atualização falhou. Verifique sua conexão com a internet e se há alterações locais conflitantes." } }
Set-Location $RepoDir
npm install
if ($LASTEXITCODE -ne 0) { throw "Instalacao de dependencias falhou." }
New-Item -ItemType Directory -Force -Path "public/models/inbox","public/models/optimized" | Out-Null
Write-Host "Projeto pronto. O site local sera aberto no navegador." -ForegroundColor Green
npm run dev -- --open
