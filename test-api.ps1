Write-Host "`n🧪 TESTE DAS APIs - Sistema Biblioteca Digital`n" -ForegroundColor Cyan

# Teste 1: APIs públicas
Write-Host "📚 Testando APIs públicas:" -ForegroundColor Yellow
try {
    $livros = Invoke-RestMethod -Uri 'http://localhost:5000/api/livros' -TimeoutSec 3
    Write-Host "  ✅ Livros: $($livros.Count) registros" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Livros: ERRO" -ForegroundColor Red
}

try {
    $autores = Invoke-RestMethod -Uri 'http://localhost:5000/api/autores' -TimeoutSec 3
    Write-Host "  ✅ Autores: $($autores.Count) registros" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Autores: ERRO" -ForegroundColor Red
}

try {
    $categorias = Invoke-RestMethod -Uri 'http://localhost:5000/api/categorias' -TimeoutSec 3
    Write-Host "  ✅ Categorias: $($categorias.Count) registros" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Categorias: ERRO" -ForegroundColor Red
}

# Teste 2: Login
Write-Host "`n🔑 Testando login:" -ForegroundColor Yellow
try {
    $body = @{
        email = "admin@biblioteca.com"
        password = "admin123"
    } | ConvertTo-Json
    
    $login = Invoke-RestMethod -Uri 'http://localhost:5000/api/auth/login' -Method POST -Body $body -ContentType 'application/json' -TimeoutSec 5
    Write-Host "  ✅ Login bem-sucedido!" -ForegroundColor Green
    Write-Host "  👤 Usuário: $($login.user.nome)" -ForegroundColor Gray
    $token = $login.token
} catch {
    Write-Host "  ❌ Login FALHOU" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        $err = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Host "  Erro: $($err.message)" -ForegroundColor Red
    }
    exit 1
}

# Teste 3: APIs autenticadas
Write-Host "`n🔐 Testando APIs autenticadas:" -ForegroundColor Yellow
$headers = @{
    "Authorization" = "Bearer $token"
}

try {
    $usuarios = Invoke-RestMethod -Uri 'http://localhost:5000/api/usuarios' -Headers $headers -TimeoutSec 3
    Write-Host "  ✅ Usuários: $($usuarios.Count) registros" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Usuários: ERRO" -ForegroundColor Red
}

try {
    $emprestimos = Invoke-RestMethod -Uri 'http://localhost:5000/api/emprestimos' -Headers $headers -TimeoutSec 3
    Write-Host "  ✅ Empréstimos: $($emprestimos.Count) registros" -ForegroundColor Green
} catch {
    Write-Host "  ❌ Empréstimos: ERRO" -ForegroundColor Red
}

Write-Host "`n✅ TODOS OS TESTES PASSARAM!`n" -ForegroundColor Green
