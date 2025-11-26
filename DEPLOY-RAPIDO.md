# 🚀 Deploy Rápido - Biblioteca Digital

## Opção Mais Simples: Render.com (5 minutos)

### 1️⃣ Preparar Código
```bash
# No seu terminal
git init
git add .
git commit -m "Sistema completo"

# Crie repositório no GitHub e faça push
git remote add origin https://github.com/SEU_USUARIO/biblioteca-digital.git
git push -u origin main
```

### 2️⃣ Deploy Automático
1. Acesse: https://render.com/deploy
2. Clique em "Get Started for Free"
3. Conecte com GitHub
4. Selecione seu repositório

### 3️⃣ Configuração Automática
Render detectará o arquivo `render.yaml` e criará:
- ✅ Backend (Node.js)
- ✅ Frontend (Static Site)
- ✅ Database (MySQL)

### 4️⃣ Adicionar Variáveis Manualmente
No painel de cada serviço:

**Backend:**
```
FRONTEND_URL=https://biblioteca-frontend.onrender.com
```

**Frontend:**
```
VITE_API_URL=https://biblioteca-backend.onrender.com
```

### 5️⃣ Inicializar Database
Após deploy, execute no Dashboard do Backend → Shell:
```bash
npm run init-db
```

### ✅ Pronto!
Acesse: `https://biblioteca-frontend.onrender.com`

---

## Alternativa: Vercel + Railway (Mais Rápido)

### Frontend (Vercel)
1. Acesse: https://vercel.com
2. "Import Project"
3. Conecte GitHub → Selecione repositório
4. Configure:
   - **Root Directory:** `frontend`
   - **Framework:** Vite
   - **Build:** `npm run build`
   - **Output:** `dist`
5. Adicione variável:
   ```
   VITE_API_URL=sua-url-backend
   ```

### Backend + DB (Railway)
1. Acesse: https://railway.app
2. "New Project" → "Deploy from GitHub"
3. Adicione MySQL: "+ New" → "Database" → "MySQL"
4. Configure:
   - **Root Path:** `backend`
   - **Start Command:** `npm start`
5. Execute comando para inicializar:
   ```bash
   npm run init-db
   ```

---

## 📱 Acessar de Qualquer Lugar

Depois do deploy, você terá:
- 📱 URL pública (ex: `biblioteca.onrender.com`)
- 🔒 HTTPS automático
- 🌐 Acessível de qualquer dispositivo
- 💾 Database na nuvem

---

## 💡 Dicas Importantes

1. **Primeiro acesso demora:** ~30 segundos (servidor dormindo)
2. **Free tier:** Suficiente para testes e projetos acadêmicos
3. **Custom domain:** Pode adicionar seu próprio domínio depois
4. **Backups:** Faça backup manual do database periodicamente

---

## 🆘 Problemas?

### "Cannot connect to database"
- Verifique variáveis de ambiente
- Aguarde 2-3 minutos após deploy

### "CORS Error"
- Verifique `FRONTEND_URL` no backend
- Verifique `VITE_API_URL` no frontend

### "500 Error"
- Veja logs no painel do Render/Railway
- Execute `npm run init-db` se database vazio

---

## 📞 Suporte Rápido

- Render: https://render.com/docs
- Railway: https://docs.railway.app
- Vercel: https://vercel.com/docs

**Lembre-se:** O arquivo `DEPLOY.md` tem o guia completo detalhado!
