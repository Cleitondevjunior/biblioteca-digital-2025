# 🚀 Guia Rápido de Inicialização

## Senhas Corretas para Usuários de Teste

As senhas no arquivo `init.sql` precisam ser geradas com bcrypt. Use o script abaixo para gerar novas senhas:

### Gerar Senhas Hasheadas

Crie um arquivo `generate-hash.js` na pasta backend:

```javascript
import bcrypt from 'bcryptjs';

async function gerarHashes() {
  const senhas = {
    admin: 'admin123',
    bibliotecario: 'biblio123',
    usuario: 'user123'
  };

  console.log('Hashes gerados:');
  for (const [tipo, senha] of Object.entries(senhas)) {
    const hash = await bcrypt.hash(senha, 10);
    console.log(`\n${tipo}: ${senha}`);
    console.log(`Hash: ${hash}`);
  }
}

gerarHashes();
```

Execute: `node generate-hash.js`

### Ou use estas senhas já hasheadas (bcrypt):

**Administrador:**
- Email: admin@biblioteca.com
- Senha: admin123

**Bibliotecário:**
- Email: bibliotecario@biblioteca.com  
- Senha: biblio123

**Usuário Comum:**
- Email: joao@email.com
- Senha: user123

## ⚡ Comandos para Iniciar o Sistema

### 1. Instalar PostgreSQL (se ainda não tiver)

**Windows:**
```powershell
# Baixe e instale: https://www.postgresql.org/download/windows/
# Ou via Chocolatey:
choco install postgresql
```

### 2. Criar o Banco de Dados

```powershell
# Acesse o PostgreSQL
psql -U postgres

# Execute o script (dentro do psql)
\i 'C:/Users/EMPREENDEDOR/OneDrive/Documentos/PI/biblioteca-digital-pg/database/init.sql'

# Ou execute diretamente
psql -U postgres -f database/init.sql
```

### 3. Configurar e Iniciar o Backend

```powershell
cd backend

# Instalar dependências
npm install

# Copiar arquivo de ambiente
copy .env.example .env

# EDITE o arquivo .env com suas credenciais PostgreSQL!

# Iniciar servidor
npm run dev
```

O backend estará em: http://localhost:5000

### 4. Configurar e Iniciar o Frontend

**Em outro terminal:**

```powershell
cd frontend

# Instalar dependências
npm install

# Iniciar aplicação
npm run dev
```

O frontend estará em: http://localhost:3000

## 🎯 Testar o Sistema

1. Acesse http://localhost:3000
2. Clique em "Cadastre-se" ou use um usuário de teste
3. Navegue pelo catálogo
4. Faça um empréstimo de livro
5. Acesse "Meus Empréstimos"
6. **Admin:** Acesse `/admin/logs` para ver os logs de acesso

## 📊 Verificar se está tudo funcionando

### Teste do Backend

```powershell
# Health check
curl http://localhost:5000/api/health

# Teste de login
curl -X POST http://localhost:5000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"admin@biblioteca.com","password":"admin123"}'
```

### Verificar Banco de Dados

```sql
-- Conecte ao banco
\c biblioteca_digital

-- Verificar dados
SELECT * FROM usuarios;
SELECT * FROM livros;
SELECT * FROM logs_acesso;
```

## 🐛 Problemas Comuns

### "Connection refused" no PostgreSQL

```powershell
# Verificar se PostgreSQL está rodando
pg_isready

# Iniciar serviço (se parado)
net start postgresql-x64-14
```

### Porta 5000 ou 3000 já em uso

**Backend (.env):**
```env
PORT=5001
```

**Frontend (vite.config.js):**
```javascript
server: {
  port: 3001,
}
```

### Erro de permissão no PostgreSQL

Certifique-se de que o usuário tem permissões:

```sql
GRANT ALL PRIVILEGES ON DATABASE biblioteca_digital TO postgres;
```

## 📝 Estrutura de Pastas

```
biblioteca-digital-pg/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuração do banco
│   │   ├── controllers/     # Lógica de negócio
│   │   ├── middleware/      # Auth, logging
│   │   ├── routes/          # Rotas da API
│   │   ├── utils/           # Helpers
│   │   └── server.js        # Entrada
│   ├── .env                 # Variáveis de ambiente
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Componentes reutilizáveis
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # Páginas
│   │   │   └── admin/       # Páginas admin
│   │   ├── services/        # API client
│   │   └── main.jsx         # Entrada
│   └── package.json
├── database/
│   └── init.sql             # Script de criação
└── README.md
```

## 🎓 Fluxo de Desenvolvimento

1. **Backend rodando:** Terminal 1 - `cd backend && npm run dev`
2. **Frontend rodando:** Terminal 2 - `cd frontend && npm run dev`
3. **PostgreSQL ativo:** Serviço em background
4. **Teste no navegador:** http://localhost:3000

## 📞 Contato

Dúvidas? Abra uma issue no repositório ou entre em contato.

---

**Boa sorte com o projeto! 🚀**
