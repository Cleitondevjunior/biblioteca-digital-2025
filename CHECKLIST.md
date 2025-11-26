# ✅ CHECKLIST DE VERIFICAÇÃO DO SISTEMA

Use este checklist para garantir que o sistema está funcionando corretamente.

## 🔧 PRÉ-REQUISITOS

- [ ] Node.js 18+ instalado
- [ ] PostgreSQL 12+ instalado
- [ ] PostgreSQL rodando (teste: `pg_isready`)
- [ ] Usuário postgres configurado
- [ ] Porta 5000 disponível (backend)
- [ ] Porta 3000 disponível (frontend)

## 📦 INSTALAÇÃO

### Backend
- [ ] Pasta `backend` criada
- [ ] `npm install` executado com sucesso
- [ ] Arquivo `.env` configurado com credenciais corretas
- [ ] 139 pacotes instalados (verifique com `npm list --depth=0`)

### Frontend
- [ ] Pasta `frontend` criada
- [ ] `npm install` executado com sucesso
- [ ] 202 pacotes instalados

### Banco de Dados
- [ ] Script `database/init.sql` executado
- [ ] Banco `biblioteca_digital` criado
- [ ] 8 tabelas criadas (usuarios, livros, autores, categorias, emprestimos, logs_acesso, livro_autor, categorias_livros)
- [ ] 3 usuários de teste inseridos
- [ ] 5 livros de exemplo inseridos

## 🚀 INICIALIZAÇÃO

### Teste Manual

#### Backend
```powershell
cd backend
npm run dev
```

Verificações:
- [ ] Mensagem "🚀 Servidor rodando na porta 5000"
- [ ] Mensagem "✅ Conectado ao PostgreSQL"
- [ ] Sem erros de conexão
- [ ] Acesso a http://localhost:5000/api/health retorna `{"status":"OK"}`

#### Frontend
```powershell
cd frontend
npm run dev
```

Verificações:
- [ ] Vite inicia sem erros
- [ ] Mensagem com URL local (http://localhost:3000)
- [ ] Navegador abre automaticamente
- [ ] Página carrega sem erro 404

## 🧪 TESTES FUNCIONAIS

### 1. Autenticação

#### Registro de Novo Usuário
- [ ] Acessar http://localhost:3000
- [ ] Clicar em "Cadastre-se"
- [ ] Preencher formulário com dados válidos
- [ ] Cadastro concluído com sucesso
- [ ] Redirecionamento para o catálogo
- [ ] **LOG GERADO:** `REGISTRO_NOVO_USUARIO`

#### Login
- [ ] Fazer logout
- [ ] Fazer login com `admin@biblioteca.com` / `admin123`
- [ ] Login bem-sucedido
- [ ] Nome aparece no header
- [ ] Badge "Admin" visível
- [ ] **LOG GERADO:** `LOGIN`

#### Outras Credenciais
- [ ] Login com `bibliotecario@biblioteca.com` / `biblio123` funciona
- [ ] Login com `joao@email.com` / `user123` funciona
- [ ] Login com credenciais inválidas é rejeitado

### 2. Catálogo de Livros

- [ ] Catálogo carrega com 5 livros
- [ ] Busca por título funciona (ex: "Harry")
- [ ] Filtro por categoria funciona
- [ ] Informações completas dos livros são exibidas:
  - [ ] Título
  - [ ] Autores
  - [ ] ISBN
  - [ ] Ano de publicação
  - [ ] Quantidade disponível
  - [ ] Categorias (tags)

### 3. Sistema de Empréstimos

#### Criar Empréstimo
- [ ] Fazer login como usuário comum
- [ ] Clicar em "Emprestar" em um livro
- [ ] Modal abre
- [ ] Selecionar data futura de devolução
- [ ] Confirmar empréstimo
- [ ] Mensagem de sucesso aparece
- [ ] Quantidade disponível diminui em 1
- [ ] **LOG GERADO:** `CRIAR_EMPRESTIMO`

#### Ver Meus Empréstimos
- [ ] Acessar "Meus Empréstimos" no menu
- [ ] Empréstimo aparece na lista
- [ ] Status "Ativo" visível
- [ ] Data de empréstimo correta
- [ ] **LOG GERADO:** `VISUALIZAR_MEUS_EMPRESTIMOS`

#### Devolver Livro
- [ ] Clicar em "Devolver"
- [ ] Confirmação de devolução aparece
- [ ] Confirmar devolução
- [ ] Status muda para "Devolvido"
- [ ] Quantidade disponível aumenta em 1
- [ ] **LOG GERADO:** `DEVOLVER_LIVRO`

#### Validações
- [ ] Não é possível emprestar livro indisponível
- [ ] Não é possível emprestar mesmo livro duas vezes (ativo)
- [ ] Data de devolução não pode ser no passado

### 4. Logs de Acesso (FUNCIONALIDADE PRINCIPAL) ⭐

#### Acesso
- [ ] Fazer login como `admin@biblioteca.com`
- [ ] Menu "Logs de Acesso" visível
- [ ] Clicar em "Logs de Acesso"
- [ ] Página carrega sem erros

#### Estatísticas
- [ ] 4 cards de estatísticas aparecem:
  - [ ] Total de Acessos
  - [ ] Usuários Ativos
  - [ ] Total de Logins
  - [ ] Empréstimos (Log)
- [ ] Números são maiores que zero

#### Usuários Recentes
- [ ] Tabela de usuários recentes aparece
- [ ] Mostra nome, email e último acesso
- [ ] Últimos 10 usuários listados
- [ ] Datas formatadas corretamente (DD/MM/YYYY HH:mm)

#### Histórico de Ações
- [ ] Tabela completa de logs aparece
- [ ] Colunas visíveis:
  - [ ] Data/Hora
  - [ ] Usuário (nome + email)
  - [ ] Ação (badge colorido)
  - [ ] IP Address
- [ ] Logs ordenados por data decrescente (mais recentes primeiro)
- [ ] Informações corretas e completas

#### Paginação
- [ ] Botões "Anterior" e "Próxima" presentes
- [ ] Navegação entre páginas funciona
- [ ] Número da página atual exibido

#### Verificar Logs Específicos
Faça as seguintes ações e verifique se aparecem nos logs:

1. [ ] **LOGIN** - Faça logout e login novamente
2. [ ] **VISUALIZAR_MEUS_EMPRESTIMOS** - Acesse "Meus Empréstimos"
3. [ ] **CRIAR_EMPRESTIMO** - Faça um novo empréstimo
4. [ ] **DEVOLVER_LIVRO** - Devolva um livro

Volte aos logs e confirme:
- [ ] Todas as 4 ações aparecem
- [ ] IP está capturado
- [ ] Timestamps estão corretos
- [ ] Seu nome de usuário aparece em todas

### 5. Permissões de Acesso

#### Usuário Comum
- [ ] Fazer login como `joao@email.com`
- [ ] NÃO ver menu "Logs de Acesso"
- [ ] NÃO ver menu "Gerenciar Livros"
- [ ] NÃO ver menu "Usuários"
- [ ] Pode ver catálogo
- [ ] Pode fazer empréstimos

#### Bibliotecário
- [ ] Fazer login como `bibliotecario@biblioteca.com`
- [ ] NÃO ver menu "Logs de Acesso"
- [ ] NÃO ver menu "Usuários"
- [ ] Ver badge "Bibliotecário"
- [ ] (Se implementado) Ver menu "Gerenciar Livros"

#### Administrador
- [ ] Fazer login como `admin@biblioteca.com`
- [ ] Ver menu "Logs de Acesso" ✅
- [ ] Ver todos os menus administrativos
- [ ] Ver badge "Admin"

### 6. Proteção de Rotas

Tente acessar diretamente (sem ser admin):
- [ ] http://localhost:3000/admin/logs
- [ ] Deve redirecionar para "/" (catálogo)
- [ ] Ou mostrar mensagem de "Acesso negado"

### 7. API Backend

#### Health Check
```powershell
curl http://localhost:5000/api/health
```
- [ ] Retorna: `{"status":"OK","message":"API Biblioteca Digital funcionando!"}`

#### Login via API
```powershell
curl -X POST http://localhost:5000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"admin@biblioteca.com","password":"admin123"}'
```
- [ ] Retorna status 200
- [ ] Retorna token JWT
- [ ] Retorna dados do usuário

#### Listar Livros
```powershell
curl http://localhost:5000/api/livros
```
- [ ] Retorna array com 5 livros
- [ ] Cada livro tem: id, titulo, isbn, autores, categorias, quantidade

## 🔒 TESTES DE SEGURANÇA

### Senhas
- [ ] Senhas são hasheadas no banco (verificar com `SELECT password_hash FROM usuarios`)
- [ ] Não é possível ver senhas em plain text

### JWT
- [ ] Token é gerado no login
- [ ] Token é salvo no localStorage
- [ ] Requisições autenticadas incluem token no header
- [ ] Token inválido resulta em logout automático

### SQL Injection
- [ ] Busca com `'OR'1'='1` não retorna todos os livros
- [ ] Queries são parametrizadas (proteção nativa)

## 📊 VERIFICAÇÃO DO BANCO DE DADOS

Conecte ao PostgreSQL e execute:

```sql
\c biblioteca_digital

-- Verificar tabelas
\dt

-- Contar registros
SELECT 
  (SELECT COUNT(*) FROM usuarios) as usuarios,
  (SELECT COUNT(*) FROM livros) as livros,
  (SELECT COUNT(*) FROM autores) as autores,
  (SELECT COUNT(*) FROM categorias) as categorias,
  (SELECT COUNT(*) FROM emprestimos) as emprestimos,
  (SELECT COUNT(*) FROM logs_acesso) as logs;

-- Ver últimos logs
SELECT * FROM logs_acesso ORDER BY data_hora DESC LIMIT 10;
```

Resultados esperados:
- [ ] 8 tabelas existem
- [ ] Pelo menos 3 usuários
- [ ] 5 livros
- [ ] 5 autores
- [ ] 8 categorias
- [ ] Logs sendo criados (número cresce com uso)

## 🎯 TESTES DE INTEGRAÇÃO

### Fluxo Completo de Usuário

1. [ ] Novo usuário se cadastra
2. [ ] Faz login
3. [ ] Navega pelo catálogo
4. [ ] Busca um livro específico
5. [ ] Faz empréstimo
6. [ ] Acessa "Meus Empréstimos"
7. [ ] Devolve o livro
8. [ ] Faz logout

### Fluxo Admin

1. [ ] Admin faz login
2. [ ] Acessa "Logs de Acesso"
3. [ ] Visualiza estatísticas
4. [ ] Navega pelas páginas de logs
5. [ ] Vê todos os logs do fluxo anterior
6. [ ] Confirma que IPs estão capturados

## 🐛 PROBLEMAS CONHECIDOS

### Warnings npm audit
- [ ] 2 vulnerabilidades moderadas no frontend são conhecidas
- [ ] São de dependências de desenvolvimento (não afetam produção)
- [ ] Podem ser ignoradas ou corrigidas com `npm audit fix`

### CSS Lint Warnings
- [ ] Warnings de `@tailwind` no VSCode são normais
- [ ] São falsos positivos (Tailwind é válido)
- [ ] Sistema funciona corretamente

## ✅ RESULTADO FINAL

Se todos os itens acima estiverem marcados, o sistema está **100% FUNCIONAL**!

### Pontuação:
- Total de itens: ~120
- Marcados: ____
- Porcentagem: ____%

### Funcionalidades Principais Validadas:
- [ ] ✅ Autenticação JWT
- [ ] ✅ Sistema de Empréstimos
- [ ] ✅ Controle de Estoque
- [ ] ✅ **Sistema de Logs de Acesso** ⭐
- [ ] ✅ Permissões por Role
- [ ] ✅ Interface Responsiva

---

## 📝 OBSERVAÇÕES

**Data do teste:** _____________

**Testado por:** _____________

**Ambiente:**
- OS: Windows ___
- Node: v____
- PostgreSQL: v____

**Comentários adicionais:**
_________________________________
_________________________________
_________________________________

---

**Sistema aprovado para demonstração/apresentação: [ ] SIM [ ] NÃO**

Se NÃO, listar problemas encontrados:
_________________________________
_________________________________
