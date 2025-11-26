# Script de Inicialização do Frontend
# Execute: .\start-frontend.ps1

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  BIBLIOTECA DIGITAL - FRONTEND" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se está na pasta correta
if (-Not (Test-Path ".\src\main.jsx")) {
    Write-Host "❌ Execute este script da pasta frontend!" -ForegroundColor Red
    Write-Host "   Comando: cd frontend ; .\start-frontend.ps1" -ForegroundColor Yellow
    exit 1
}

# Verificar node_modules
if (-Not (Test-Path ".\node_modules")) {
    Write-Host "📦 Instalando dependências..." -ForegroundColor Yellow
    npm install
}

Write-Host ""
Write-Host "🚀 Iniciando aplicação React..." -ForegroundColor Green
Write-Host "🌐 Aplicação rodará em: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  IMPORTANTE: Certifique-se de que o backend está rodando!" -ForegroundColor Yellow
Write-Host "   Backend deve estar em: http://localhost:5000" -ForegroundColor Yellow
Write-Host ""
Write-Host "Para parar a aplicação, pressione Ctrl+C" -ForegroundColor Yellow
Write-Host ""

npm run dev
