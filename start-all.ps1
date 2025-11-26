# Script Master de Inicialização
# Execute da pasta raiz: .\start-all.ps1

Write-Host "========================================" -ForegroundColor Magenta
Write-Host "   BIBLIOTECA DIGITAL - FULL STACK" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
Write-Host ""

# Verificar PostgreSQL
Write-Host "🔍 Verificando PostgreSQL..." -ForegroundColor Yellow
$pgStatus = pg_isready 2>$null

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ PostgreSQL não está rodando!" -ForegroundColor Red
    Write-Host "   Inicie o PostgreSQL e tente novamente" -ForegroundColor Yellow
    Write-Host "   Comando: net start postgresql-x64-14" -ForegroundColor Cyan
    pause
    exit 1
}

Write-Host "✅ PostgreSQL está ativo" -ForegroundColor Green
Write-Host ""

# Verificar banco de dados
Write-Host "🔍 Verificando banco de dados..." -ForegroundColor Yellow
$dbExists = psql -U postgres -lqt 2>$null | Select-String -Pattern "biblioteca_digital"

if (-Not $dbExists) {
    Write-Host "⚠️  Banco 'biblioteca_digital' não encontrado!" -ForegroundColor Yellow
    Write-Host "📝 Execute o script de inicialização:" -ForegroundColor Cyan
    Write-Host "   psql -U postgres -f database\init.sql" -ForegroundColor White
    Write-Host ""
    $resposta = Read-Host "Deseja executar agora? (s/n)"
    
    if ($resposta -eq "s") {
        Write-Host "🔧 Criando banco de dados..." -ForegroundColor Yellow
        psql -U postgres -f ".\database\init.sql"
        Write-Host "✅ Banco criado!" -ForegroundColor Green
    } else {
        Write-Host "❌ Banco de dados é necessário para continuar" -ForegroundColor Red
        pause
        exit 1
    }
}

Write-Host "✅ Banco de dados OK" -ForegroundColor Green
Write-Host ""

# Iniciar backend em nova janela
Write-Host "🚀 Iniciando BACKEND..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend' ; Write-Host '🔧 BACKEND' -ForegroundColor Green ; npm run dev"

Start-Sleep -Seconds 3

# Iniciar frontend em nova janela
Write-Host "🚀 Iniciando FRONTEND..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend' ; Write-Host '🎨 FRONTEND' -ForegroundColor Blue ; npm run dev"

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "✅ SISTEMA INICIADO COM SUCESSO!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "📡 Backend:  http://localhost:5000" -ForegroundColor Cyan
Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "📚 Credenciais de teste:" -ForegroundColor Yellow
Write-Host "   Admin:        admin@biblioteca.com / admin123" -ForegroundColor White
Write-Host "   Bibliotecário: bibliotecario@biblioteca.com / biblio123" -ForegroundColor White
Write-Host "   Usuário:      joao@email.com / user123" -ForegroundColor White
Write-Host ""
Write-Host "🔒 Para ver os LOGS DE ACESSO:" -ForegroundColor Magenta
Write-Host "   1. Faça login como admin" -ForegroundColor White
Write-Host "   2. Acesse o menu 'Logs de Acesso'" -ForegroundColor White
Write-Host ""
Write-Host "Para fechar tudo, feche as janelas do PowerShell abertas" -ForegroundColor Yellow
Write-Host ""

pause
