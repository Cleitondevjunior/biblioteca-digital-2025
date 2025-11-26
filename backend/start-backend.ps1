# Script de Inicialização do Backend
# Execute: .\start-backend.ps1

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  BIBLIOTECA DIGITAL - BACKEND" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se está na pasta correta
if (-Not (Test-Path ".\src\server.js")) {
    Write-Host "❌ Execute este script da pasta backend!" -ForegroundColor Red
    Write-Host "   Comando: cd backend ; .\start-backend.ps1" -ForegroundColor Yellow
    exit 1
}

# Verificar .env
if (-Not (Test-Path ".\.env")) {
    Write-Host "⚠️  Arquivo .env não encontrado!" -ForegroundColor Yellow
    Write-Host "📝 Criando .env a partir do .env.example..." -ForegroundColor Yellow
    Copy-Item ".\.env.example" ".\.env"
    Write-Host "✅ Arquivo .env criado!" -ForegroundColor Green
    Write-Host "🔧 IMPORTANTE: Edite o .env com suas credenciais PostgreSQL" -ForegroundColor Red
    Write-Host ""
    pause
}

# Verificar node_modules
if (-Not (Test-Path ".\node_modules")) {
    Write-Host "📦 Instalando dependências..." -ForegroundColor Yellow
    npm install
}

Write-Host ""
Write-Host "🚀 Iniciando servidor backend..." -ForegroundColor Green
Write-Host "📡 API rodará em: http://localhost:5000" -ForegroundColor Cyan
Write-Host "📊 Health check: http://localhost:5000/api/health" -ForegroundColor Cyan
Write-Host ""
Write-Host "Para parar o servidor, pressione Ctrl+C" -ForegroundColor Yellow
Write-Host ""

npm run dev
