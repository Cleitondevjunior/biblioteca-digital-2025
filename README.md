# 📚 Sistema de Biblioteca Digital

Sistema completo de gerenciamento de biblioteca digital com empréstimos de livros, controle de estoque e sistema de logs de acesso para administradores.

## 👨‍💻 Desenvolvedor

**Cleiton Andrade**  
Sistema desenvolvido para gerenciamento completo de biblioteca digital.

## 🚀 Tecnologias Utilizadas

### Backend
- **Node.js** + **Express** - Framework web
- **PostgreSQL** - Banco de dados relacional
- **JWT** - Autenticação segura
- **bcryptjs** - Criptografia de senhas
- **express-validator** - Validação de dados

### Frontend
- **React 18** + **Vite** - Interface moderna e rápida
- **React Router DOM** - Navegação SPA
- **Tailwind CSS** - Estilização responsiva
- **Axios** - Cliente HTTP
- **date-fns** - Manipulação de datas

## 📋 Funcionalidades

### Para Todos os Usuários
- ✅ Cadastro e login com autenticação JWT
- ✅ Navegação pelo catálogo de livros
- ✅ Filtros por título, ISBN e categoria
- ✅ Visualização de disponibilidade em tempo real

### Para Usuários Autenticados
- ✅ Realizar empréstimos de livros com data de devolução
- ✅ Visualizar histórico de empréstimos (ativos e devolvidos)
- ✅ Devolver livros online
- ✅ Controle automático de quantidade disponível

### Para Bibliotecários
- ✅ Gerenciar catálogo de livros (CRUD completo)
- ✅ Gerenciar autores e categorias
- ✅ Visualizar todos os empréstimos do sistema
- ✅ Processar devoluções

### Para Administradores
- ✅ Todas as funcionalidades de bibliotecário
- ✅ Gerenciar usuários do sistema
- ✅ **Visualizar logs de acesso** com:
  - Data/hora de cada ação
  - Usuário que realizou a ação
  - Tipo de ação (login, empréstimo, etc.)
  - Endereço IP
  - User-Agent do navegador
- ✅ Estatísticas do sistema (total de acessos, usuários ativos, etc.)

## 🗄️ Estrutura do Banco de Dados

O sistema utiliza PostgreSQL com as seguintes tabelas:

- **usuarios** - Dados dos usuários com permissões (admin, bibliotecário)
- **livros** - Catálogo de livros com controle de quantidade
- **autores** - Informações dos autores
- **categorias** - Classificações dos livros
- **emprestimos** - Registro de todos os empréstimos
- **logs_acesso** - Sistema de auditoria (IP, user-agent, ação)
- **livro_autor** - Relacionamento N:N entre livros e autores
- **categorias_livros** - Relacionamento N:N entre categorias e livros

## 📦 Instalação e Configuração

### Pré-requisitos

- **Node.js** 18+ instalado
- **PostgreSQL** 12+ instalado e rodando
- **npm** ou **yarn**

### Passo 1: Clonar o repositório

```powershell
git clone <url-do-repositorio>
cd biblioteca-digital-pg
```

### Passo 2: Configurar o banco de dados PostgreSQL

1. Acesse o PostgreSQL:
```powershell
psql -U postgres
```

2. Execute o script de inicialização:
```sql
\i database/init.sql
```

Ou importe manualmente:
```powershell
psql -U postgres -f database/init.sql
```

### Passo 3: Configurar o Backend

```powershell
cd backend
npm install
```

Crie o arquivo `.env` baseado no `.env.example`:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=sua_senha_postgres
DB_NAME=biblioteca_digital

JWT_SECRET=seu_secret_muito_seguro_aqui
JWT_EXPIRES_IN=7d
```

Inicie o servidor:

```powershell
npm run dev
```

O backend estará rodando em `http://localhost:5000`

### Passo 4: Configurar o Frontend

```powershell
cd frontend
npm install
```

Verifique o arquivo `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Inicie o frontend:

```powershell
npm run dev
```

O frontend estará rodando em `http://localhost:3000`

## 👥 Usuários Padrão

Após executar o script SQL, os seguintes usuários estarão disponíveis:

| Email | Senha | Tipo |
|-------|-------|------|
| admin@biblioteca.com | admin123 | Administrador |
| bibliotecario@biblioteca.com | biblio123 | Bibliotecário |
| joao@email.com | user123 | Usuário Comum |

**⚠️ IMPORTANTE:** As senhas acima são hashs de exemplo. Para gerar novas senhas hasheadas, use:

```javascript
const bcrypt = require('bcryptjs');
const senha = await bcrypt.hash('sua_senha', 10);
console.log(senha);
```

## 🔒 Sistema de Logs de Acesso

O sistema registra automaticamente todas as ações importantes:

- **LOGIN** - Quando um usuário faz login
- **REGISTRO_NOVO_USUARIO** - Cadastro de novos usuários
- **CRIAR_EMPRESTIMO** - Empréstimos realizados
- **DEVOLVER_LIVRO** - Devoluções de livros
- **CRIAR_LIVRO**, **ATUALIZAR_LIVRO**, **DELETAR_LIVRO** - Gestão do catálogo
- **CRIAR_AUTOR**, **ATUALIZAR_AUTOR**, **DELETAR_AUTOR** - Gestão de autores
- **CRIAR_CATEGORIA**, **ATUALIZAR_CATEGORIA**, **DELETAR_CATEGORIA** - Gestão de categorias

Cada log contém:
- ⏰ Data e hora exata
- 👤 Usuário que realizou a ação
- 🔧 Tipo de ação
- 🌐 Endereço IP
- 🖥️ User-Agent (navegador/dispositivo)

### Acessar Logs de Acesso

Apenas administradores podem acessar:

1. Faça login como admin
2. Navegue para `/admin/logs`
3. Visualize estatísticas e histórico completo

## 📱 Endpoints da API

### Autenticação
- `POST /api/auth/register` - Criar conta
- `POST /api/auth/login` - Fazer login
- `GET /api/auth/profile` - Ver perfil (autenticado)

### Livros
- `GET /api/livros` - Listar livros (público)
- `GET /api/livros/:id` - Detalhes do livro
- `POST /api/livros` - Criar livro (staff)
- `PUT /api/livros/:id` - Atualizar livro (staff)
- `DELETE /api/livros/:id` - Deletar livro (staff)

### Empréstimos
- `POST /api/emprestimos` - Criar empréstimo (autenticado)
- `GET /api/emprestimos/meus` - Meus empréstimos
- `GET /api/emprestimos` - Todos os empréstimos (staff)
- `PUT /api/emprestimos/:id/devolver` - Devolver livro

### Logs (Admin apenas)
- `GET /api/logs` - Listar logs com paginação
- `GET /api/logs/stats` - Estatísticas do sistema

### Outros
- `GET /api/autores` - Listar autores
- `GET /api/categorias` - Listar categorias
- `GET /api/usuarios` - Listar usuários (admin)

## 🛠️ Scripts Úteis

### Backend
```powershell
npm run dev      # Desenvolvimento com hot reload
npm start        # Produção
```

### Frontend
```powershell
npm run dev      # Desenvolvimento
npm run build    # Build para produção
npm run preview  # Preview do build
```

## 🔧 Troubleshooting

### Erro de conexão com PostgreSQL

Verifique se:
1. O PostgreSQL está rodando: `pg_isready`
2. As credenciais no `.env` estão corretas
3. O banco `biblioteca_digital` foi criado

### Erro "Cannot find module"

Execute:
```powershell
cd backend
npm install
cd ../frontend
npm install
```

### Porta já em uso

Altere as portas no `.env` (backend) e `vite.config.js` (frontend)

## 📄 Licença

MIT License - sinta-se livre para usar este projeto para estudos e projetos pessoais.

## 👨‍💻 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues e pull requests.

---

**Desenvolvido com ❤️ para o projeto integrador**
