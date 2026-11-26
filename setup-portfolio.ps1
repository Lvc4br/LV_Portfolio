# Setup local — Luca Toniolo Portfolio
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root
Write-Host "== Portfolio setup ==" -ForegroundColor Cyan
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw "Git não encontrado. Instale Git for Windows e reabra o terminal." }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw "Node.js/npm não encontrado. Instale Node.js LTS e reabra o terminal." }
if (-not (Test-Path "package-lock.json")) { throw "package-lock.json não encontrado." }
npm ci
if ($LASTEXITCODE -ne 0) { throw "npm ci falhou." }
New-Item -ItemType Directory -Force -Path "public/models/inbox","public/models/optimized" | Out-Null
Write-Host "Setup concluído. Abrindo projeto e iniciando servidor." -ForegroundColor Green
if (Get-Command code -ErrorAction SilentlyContinue) { code . } else { Write-Host "Abra esta pasta no VS Code." -ForegroundColor Yellow }
npm run dev
