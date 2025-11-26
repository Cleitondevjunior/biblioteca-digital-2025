# 📚 SISTEMA DE BIBLIOTECA DIGITAL - PROJETO COMPLETO

![Status](https://img.shields.io/badge/Status-Completo-success)
![Node](https://img.shields.io/badge/Node.js-18+-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12+-blue)
![React](https://img.shields.io/badge/React-18-blue)

Sistema full-stack de gerenciamento de biblioteca digital com **sistema de logs de acesso** para auditoria administrativa.

---

## 🚀 INÍCIO RÁPIDO

### Opção 1: Script Automatizado (Recomendado)

```powershell
# Na pasta raiz do projeto
.\start-all.ps1
```

Este script irá:
- ✅ Verificar PostgreSQL
- ✅ Verificar/criar banco de dados
- ✅ Iniciar backend automaticamente
- ✅ Iniciar frontend automaticamente
- ✅ Abrir duas janelas do PowerShell

### Opção 2: Manual

**Terminal 1 - Backend:**
```powershell
cd backend
npm install
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm install
npm run dev
```

**URLs:**
- 🌐 Frontend: http://localhost:3000
- 📡 Backend: http://localhost:5000

---

## 📋 DOCUMENTAÇÃO DISPONÍVEL

| Arquivo | Descrição |
|---------|-----------|
| **README.md** | Documentação técnica completa |
| **INICIO-RAPIDO.md** | Guia de setup passo a passo |
| **SISTEMA-COMPLETO.md** | Visão geral do que foi implementado |
| **GUIA-VISUAL.md** | Fluxos visuais e demonstração de telas |
| **CHECKLIST.md** | Lista de verificação funcional (120+ itens) |

---

## 🔑 CREDENCIAIS DE ACESSO

| Tipo | Email | Senha | Acesso aos Logs |
|------|-------|-------|-----------------|
| **Admin** | admin@biblioteca.com | admin123 | ✅ SIM |
| **Bibliotecário** | bibliotecario@biblioteca.com | biblio123 | ❌ NÃO |
| **Usuário** | joao@email.com | user123 | ❌ NÃO |

---

## ⭐ FUNCIONALIDADE PRINCIPAL: LOGS DE ACESSO

O sistema possui um **sistema completo de auditoria** que registra todas as ações importantes:

### 📊 O que é registrado:
- ⏰ **Timestamp exato** de cada ação
- 👤 **Usuário** que realizou (ID, nome, email)
- 🔧 **Tipo de ação** (LOGIN, CRIAR_EMPRESTIMO, DEVOLVER_LIVRO, etc.)
- 🌐 **Endereço IP** de origem
- 🖥️ **User-Agent** (navegador/dispositivo)

### 🔍 Como acessar:
1. Faça login como **admin@biblioteca.com**
2. Clique em **"Logs de Acesso"** no menu
3. Visualize:
   - Estatísticas do sistema
   - Usuários ativos recentemente
   - Histórico completo de ações com paginação

### 📈 Estatísticas disponíveis:
- Total de acessos ao sistema
- Número de usuários ativos
- Total de logins realizados
- Quantidade de empréstimos (via logs)

---

## 🛠️ TECNOLOGIAS UTILIZADAS

### Backend
- Node.js + Express
- PostgreSQL com pool de conexões
- JWT para autenticação
- bcryptjs para hash de senhas
- express-validator para validação

### Frontend
- React 18 + Vite
- React Router DOM v6
- Tailwind CSS
- Axios com interceptors
- Context API para estado global

### Banco de Dados
- PostgreSQL com 8 tabelas
- Relacionamentos N:N
- Índices otimizados
- Transações ACID

---

## 📁 ESTRUTURA DO PROJETO

```
biblioteca-digital-pg/
├── backend/                 # API Node.js + Express
│   ├── src/
│   │   ├── config/         # Conexão PostgreSQL
│   │   ├── controllers/    # Lógica de negócio
│   │   ├── middleware/     # Auth, logging
│   │   ├── routes/         # Rotas da API
│   │   ├── utils/          # Helpers
│   │   └── server.js       # Entry point
│   ├── .env                # Configurações (criado)
│   ├── generate-hash.js    # Gerar senhas
│   ├── start-backend.ps1   # Script de início
│   └── package.json
│
├── frontend/               # React + Vite
│   ├── src/
│   │   ├── components/    # Componentes reutilizáveis
│   │   ├── context/       # AuthContext
│   │   ├── pages/         # Páginas
│   │   │   ├── admin/     # Páginas admin
│   │   │   └── ...
│   │   ├── services/      # API client
│   │   └── main.jsx       # Entry point
│   ├── start-frontend.ps1 # Script de início
│   └── package.json
│
├── database/
│   └── init.sql           # Script de criação do banco
│
├── start-all.ps1          # Script master
├── README.md              # Este arquivo
├── INICIO-RAPIDO.md       # Setup detalhado
├── SISTEMA-COMPLETO.md    # Documentação técnica
├── GUIA-VISUAL.md         # Demonstração visual
└── CHECKLIST.md           # Verificação funcional
```

---

## ✨ FUNCIONALIDADES IMPLEMENTADAS

### Para Todos
- [x] Navegação pelo catálogo de livros
- [x] Busca e filtros por categoria
- [x] Visualização de disponibilidade

### Para Usuários Autenticados
- [x] Cadastro e login
- [x] Realizar empréstimos com data de devolução
- [x] Visualizar histórico de empréstimos
- [x] Devolver livros
- [x] Perfil pessoal

### Para Bibliotecários
- [x] Gerenciar livros (CRUD completo)
- [x] Gerenciar autores
- [x] Gerenciar categorias
- [x] Ver todos os empréstimos

### Para Administradores
- [x] Todas as funcionalidades acima
- [x] **Sistema completo de logs de acesso** ⭐
- [x] Estatísticas do sistema
- [x] Gerenciar usuários
- [x] Controle total

---

## 🔒 SEGURANÇA

- ✅ Senhas hasheadas com bcrypt (salt 10)
- ✅ JWT com expiração configurável
- ✅ Validação de input no backend
- ✅ Proteção contra SQL injection (queries parametrizadas)
- ✅ CORS configurado
- ✅ Middleware de autenticação
- ✅ Verificação de roles (admin, bibliotecário)
- ✅ Logout automático em token inválido

---

## 📊 BANCO DE DADOS

### Tabelas Principais:
- **usuarios** - Usuários com permissões
- **livros** - Catálogo com controle de estoque
- **autores** - Informações dos autores
- **categorias** - Classificações
- **emprestimos** - Registro de empréstimos
- **logs_acesso** - Sistema de auditoria ⭐

### Relacionamentos:
- Livro N:N Autor (livro_autor)
- Livro N:N Categoria (categorias_livros)

---

## 🧪 TESTES

Execute o checklist completo:

```powershell
# Abra CHECKLIST.md e siga os 120+ testes
```

Teste rápido de backend:
```powershell
curl http://localhost:5000/api/health
```

Teste rápido de logs:
```powershell
# 1. Faça login como admin
# 2. Acesse http://localhost:3000/admin/logs
# 3. Veja os logs sendo registrados
```

---

## 🐛 TROUBLESHOOTING

### PostgreSQL não conecta
```powershell
# Verificar se está rodando
pg_isready

# Iniciar serviço
net start postgresql-x64-14

# Verificar credenciais no backend/.env
```

### Porta já em uso
```
# Backend: Altere PORT no .env
# Frontend: Altere port em vite.config.js
```

### Erro ao criar empréstimo
```
# Verifique se há quantidade disponível
# Verifique se a data é futura
# Verifique se não tem empréstimo ativo do mesmo livro
```

---

## 📞 SUPORTE

- 📖 Leia a documentação completa em **README.md**
- 🚀 Siga o **INICIO-RAPIDO.md** para setup
- ✅ Use o **CHECKLIST.md** para verificar funcionamento
- 👀 Veja o **GUIA-VISUAL.md** para entender as telas

---

## 📈 ESTATÍSTICAS DO PROJETO

- **Linhas de código:** ~3000+
- **Arquivos criados:** 40+
- **Endpoints API:** 20+
- **Páginas frontend:** 7
- **Componentes:** 6
- **Tabelas no banco:** 8
- **Documentação:** 5 arquivos

---

## 🎯 DIFERENCIAL DESTE PROJETO

### ⭐ Sistema de Logs de Acesso
O grande diferencial é o **sistema completo de auditoria** que permite ao administrador:
- Rastrear todas as ações dos usuários
- Identificar padrões de uso
- Detectar acessos suspeitos
- Gerar relatórios de atividade
- Ter visibilidade total do sistema

**Tecnicamente implementado com:**
- Middleware de logging automático
- Captura de IP e User-Agent
- Armazenamento em tabela dedicada
- Interface visual completa
- Paginação e filtros
- Estatísticas em tempo real

---

## 📝 LICENÇA

MIT License - Livre para uso educacional e pessoal

---

## 👨‍💻 DESENVOLVIMENTO

**Status:** ✅ COMPLETO E FUNCIONAL

**Última atualização:** Novembro 2025

**Desenvolvido para:** Projeto Integrador

---

## 🚀 PRÓXIMOS PASSOS (OPCIONAL)

Para expandir o sistema:
- [ ] Renovação automática de empréstimos
- [ ] Sistema de multas por atraso
- [ ] Upload de capas de livros
- [ ] Sistema de reservas
- [ ] Notificações por email
- [ ] Relatórios em PDF
- [ ] Dashboard com gráficos
- [ ] Export de logs para CSV
- [ ] API de busca avançada
- [ ] Integração com ISBN API

---

<div align="center">

**🎉 Sistema pronto para uso! Explore todas as funcionalidades! 🎉**

[📚 Documentação](./README.md) | [🚀 Início Rápido](./INICIO-RAPIDO.md) | [✅ Checklist](./CHECKLIST.md)

</div>
