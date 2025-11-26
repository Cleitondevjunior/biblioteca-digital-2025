# 🎯 GUIA VISUAL - COMO USAR O SISTEMA

## 📸 Fluxo Visual do Sistema

### 1️⃣ TELA DE LOGIN
```
┌─────────────────────────────────────────┐
│         🔐 Biblioteca Digital           │
│                                         │
│   Email:    [___________________]       │
│   Senha:    [___________________]       │
│                                         │
│          [ Entrar ]                     │
│                                         │
│   Não tem conta? Cadastre-se            │
└─────────────────────────────────────────┘
```

**Credenciais:**
- Admin: `admin@biblioteca.com` / `admin123`
- Bibliotecário: `bibliotecario@biblioteca.com` / `biblio123`
- Usuário: `joao@email.com` / `user123`

---

### 2️⃣ CATÁLOGO DE LIVROS (Página Principal)
```
┌─────────────────────────────────────────────────────────┐
│ 📚 Biblioteca Digital  |  Catálogo  Empréstimos  Sair  │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  Buscar: [__________]    Categoria: [Todas ▼]          │
└─────────────────────────────────────────────────────────┘

┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  Fundação    │  │ Harry Potter │  │  1984        │
│              │  │              │  │              │
│ Isaac Asimov │  │ J.K. Rowling │  │ G. Orwell    │
│              │  │              │  │              │
│ 5 disponível │  │ 10 disponível│  │ 8 disponível │
│ [Emprestar]  │  │ [Emprestar]  │  │ [Emprestar]  │
└──────────────┘  └──────────────┘  └──────────────┘
```

---

### 3️⃣ MODAL DE EMPRÉSTIMO
```
┌─────────────────────────────────────────┐
│  Emprestar: Fundação              [X]   │
├─────────────────────────────────────────┤
│                                         │
│  Data de Devolução Prevista:           │
│  [📅 DD/MM/YYYY]                        │
│                                         │
│         [Cancelar] [Confirmar]          │
└─────────────────────────────────────────┘
```

---

### 4️⃣ MEUS EMPRÉSTIMOS
```
┌─────────────────────────────────────────────────────────┐
│  [Ativos]  [Histórico]  [Todos]                        │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  📖 Fundação                               [Devolver]   │
│  Autores: Isaac Asimov                                  │
│  Emprestado em: 25/11/2025 14:30                       │
│  Status: Ativo                                          │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  📖 1984                                                │
│  Autores: George Orwell                                 │
│  Emprestado em: 20/11/2025 10:15                       │
│  Devolvido em: 24/11/2025 16:45                        │
│  Status: Devolvido                                      │
└─────────────────────────────────────────────────────────┘
```

---

### 5️⃣ LOGS DE ACESSO (ADMIN APENAS) ⭐
```
┌─────────────────────────────────────────────────────────┐
│  📊 LOGS DE ACESSO                                      │
└─────────────────────────────────────────────────────────┘

┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ 1,234        │ │   45         │ │   890        │ │   234        │
│ Acessos      │ │ Usuários     │ │ Logins       │ │ Empréstimos  │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘

┌─────────────────────────────────────────────────────────┐
│  👥 USUÁRIOS RECENTES                                   │
├─────────────────────────────────────────────────────────┤
│  João Silva         | joao@email.com    | 25/11 14:30  │
│  Bibliotecário      | biblio@...        | 25/11 13:15  │
│  Administrador      | admin@...         | 25/11 09:00  │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  📋 HISTÓRICO DE AÇÕES                                          │
├─────────────┬──────────────┬──────────────┬──────────────────┤
│ Data/Hora   │ Usuário      │ Ação         │ IP              │
├─────────────┼──────────────┼──────────────┼──────────────────┤
│ 25/11 14:30 │ João Silva   │ LOGIN        │ 192.168.1.100   │
│ 25/11 14:31 │ João Silva   │ VISUALIZAR_  │ 192.168.1.100   │
│             │              │ CATALOGO     │                 │
│ 25/11 14:32 │ João Silva   │ CRIAR_       │ 192.168.1.100   │
│             │              │ EMPRESTIMO   │                 │
│ 25/11 13:15 │ Bibliotecá.. │ ATUALIZAR_   │ 192.168.1.50    │
│             │              │ LIVRO        │                 │
└─────────────┴──────────────┴──────────────┴──────────────────┘

                [ ← Anterior ]  Página 1  [ Próxima → ]
```

**Informações capturadas em cada log:**
- ⏰ **Data/Hora** - Timestamp preciso
- 👤 **Usuário** - Nome e email
- 🔧 **Ação** - Tipo de operação realizada
- 🌐 **IP** - Endereço IP de origem
- 🖥️ **User-Agent** - Navegador/dispositivo (visível ao passar mouse)

---

## 🎮 AÇÕES DISPONÍVEIS POR TIPO DE USUÁRIO

### 👤 Usuário Comum
- ✅ Ver catálogo de livros
- ✅ Emprestar livros
- ✅ Ver seus empréstimos
- ✅ Devolver livros
- ❌ Gerenciar livros
- ❌ Ver logs de acesso

### 📚 Bibliotecário
- ✅ Tudo do usuário comum
- ✅ Gerenciar livros (adicionar, editar, excluir)
- ✅ Gerenciar autores
- ✅ Gerenciar categorias
- ✅ Ver todos os empréstimos do sistema
- ❌ Ver logs de acesso
- ❌ Gerenciar usuários

### 👑 Administrador
- ✅ Tudo do bibliotecário
- ✅ **Ver logs de acesso completos** ⭐
- ✅ Gerenciar usuários
- ✅ Ver estatísticas do sistema
- ✅ Acesso total ao sistema

---

## 🔍 COMO TESTAR O SISTEMA DE LOGS

### Passo a Passo:

1. **Acesse o sistema**
   ```
   http://localhost:3000
   ```

2. **Faça login como ADMIN**
   ```
   Email: admin@biblioteca.com
   Senha: admin123
   ```

3. **No menu superior, clique em "Logs de Acesso"**
   - Verá 4 cards com estatísticas
   - Tabela de usuários recentes
   - Histórico completo de ações

4. **Faça algumas ações para gerar logs:**
   - Navegue pelo catálogo
   - Faça um empréstimo
   - Devolva um livro
   - Faça logout e login novamente

5. **Volte aos Logs de Acesso**
   - Veja suas ações registradas
   - Observe o IP capturado
   - Veja a data/hora exata

---

## 🔥 TIPOS DE LOGS REGISTRADOS

| Ação | Quando ocorre |
|------|---------------|
| `LOGIN` | Usuário faz login |
| `REGISTRO_NOVO_USUARIO` | Novo cadastro |
| `CRIAR_EMPRESTIMO` | Empréstimo realizado |
| `DEVOLVER_LIVRO` | Devolução de livro |
| `VISUALIZAR_MEUS_EMPRESTIMOS` | Acessa página de empréstimos |
| `CRIAR_LIVRO` | Bibliotecário adiciona livro |
| `ATUALIZAR_LIVRO` | Edição de livro |
| `DELETAR_LIVRO` | Remoção de livro |
| `CRIAR_AUTOR` | Adiciona novo autor |
| `CRIAR_CATEGORIA` | Adiciona categoria |
| `VISUALIZAR_TODOS_EMPRESTIMOS` | Staff acessa todos empréstimos |
| `VISUALIZAR_USUARIOS` | Admin acessa gestão de usuários |

---

## 💡 DICAS DE USO

### Para Estudantes/Professores:
- Use como exemplo de **sistema de auditoria**
- Demonstre **rastreabilidade** de ações
- Mostre **segurança** através dos logs
- Apresente **estatísticas** do sistema

### Para Desenvolvimento:
- Logs ajudam a **debugar** problemas
- Identifique **padrões de uso**
- Detecte **acessos suspeitos**
- Gere **relatórios** de atividade

---

## 📱 RESPONSIVIDADE

O sistema é totalmente responsivo:
- 💻 Desktop (layout completo)
- 📱 Tablet (menu adaptado)
- 📱 Mobile (navegação otimizada)

---

## 🎨 PALETA DE CORES

- **Primary:** Azul (#0ea5e9)
- **Success:** Verde (empréstimos ativos)
- **Warning:** Amarelo (alertas)
- **Danger:** Vermelho (devoluções, erros)
- **Info:** Cinza (informações)

---

**Sistema pronto para uso! Explore todas as funcionalidades! 🚀**
