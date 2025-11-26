# Sistema de Biblioteca Digital - Guia de Deploy

## 🚀 Opção 1: Render.com (RECOMENDADO)

### Passo 1: Preparar o Código
1. Crie um repositório no GitHub com seu código
2. Faça commit de tudo

### Passo 2: Configurar Backend
1. Acesse https://render.com e crie conta
2. Clique "New +" → "Web Service"
3. Conecte seu repositório GitHub
4. Configurações:
   - **Name:** biblioteca-backend
   - **Root Directory:** backend
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free

5. Variáveis de Ambiente (Environment Variables):
```
NODE_ENV=production
PORT=5000
DB_HOST=<seu-host-mysql>
DB_PORT=3306
DB_NAME=biblioteca
DB_USER=<seu-usuario>
DB_PASSWORD=<sua-senha>
JWT_SECRET=sua-chave-secreta-aqui
JWT_EXPIRES_IN=7d
```

### Passo 3: Configurar Database MySQL
1. No Render, "New +" → "MySQL"
2. Copie as credenciais geradas
3. Cole nas variáveis de ambiente do backend

### Passo 4: Configurar Frontend
1. "New +" → "Static Site"
2. Configurações:
   - **Name:** biblioteca-frontend
   - **Root Directory:** frontend
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** dist

3. Variável de Ambiente:
```
VITE_API_URL=https://biblioteca-backend.onrender.com
```

### Passo 5: Testar
- Backend: https://biblioteca-backend.onrender.com/api/health
- Frontend: https://biblioteca-frontend.onrender.com

---

## 🚀 Opção 2: Railway.app

### Passo 1: Deploy Backend + Database
1. Acesse https://railway.app
2. "Start a New Project"
3. "Deploy from GitHub repo"
4. Selecione seu repositório
5. Adicione MySQL: "New" → "Database" → "Add MySQL"

### Passo 2: Configurar Variáveis
Railway detecta automaticamente as variáveis do MySQL.
Adicione:
```
NODE_ENV=production
JWT_SECRET=sua-chave-secreta
JWT_EXPIRES_IN=7d
```

### Passo 3: Deploy Frontend
1. Use Vercel: https://vercel.com
2. "Import Project" → Selecione repositório
3. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** frontend
   - **Build Command:** `npm run build`
   - **Output Directory:** dist

4. Variável:
```
VITE_API_URL=https://seu-backend.up.railway.app
```

---

## 🚀 Opção 3: PlanetScale (Database) + Render (Backend) + Vercel (Frontend)

### Database - PlanetScale (MySQL Grátis)
1. https://planetscale.com
2. Crie database gratuita
3. Copie connection string

### Backend - Render
Siga passos da Opção 1, usando connection string do PlanetScale

### Frontend - Vercel
Siga passos da Opção 2

---

## 📝 Checklist Pré-Deploy

- [ ] Código no GitHub
- [ ] Arquivo `.env.example` criado (sem senhas reais)
- [ ] Scripts de build funcionando localmente
- [ ] Database inicializada
- [ ] CORS configurado para aceitar domínio de produção
- [ ] Frontend configurado para usar URL do backend em produção

---

## 🔧 Configurações Importantes

### backend/package.json
Adicione script `start`:
```json
"scripts": {
  "dev": "nodemon src/server.js",
  "start": "node src/server.js"
}
```

### frontend/.env.production
```
VITE_API_URL=https://seu-backend.onrender.com
```

### backend CORS
Atualize para aceitar seu domínio:
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000'
}));
```

---

## 💡 Dicas

1. **Primeiro deploy demora:** 5-10 minutos
2. **Free tier hiberna:** Primeira requisição demora ~30s
3. **Logs importantes:** Monitore logs no painel
4. **Database backups:** Configure backups manuais
5. **Custom domain:** Pode adicionar domínio próprio depois

---

## 🆘 Problemas Comuns

### Backend não conecta ao database
- Verifique variáveis de ambiente
- Confira se IP do Render está liberado no database

### Frontend não carrega
- Verifique VITE_API_URL
- Confira CORS no backend

### Erro 500 no backend
- Veja logs: Dashboard → Service → Logs
- Verifique se database foi inicializado

---

## 📞 Suporte

- Render Docs: https://render.com/docs
- Railway Docs: https://docs.railway.app
- Vercel Docs: https://vercel.com/docs
