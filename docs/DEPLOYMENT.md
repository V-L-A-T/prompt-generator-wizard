# 🚀 Guida al Deployment

Questa guida ti aiuterà a deployare il Prompt Generator Wizard su diverse piattaforme.

## 📋 Indice

- [Build di Produzione](#build-di-produzione)
- [Vercel (Consigliato)](#vercel)
- [Netlify](#netlify)
- [GitHub Pages](#github-pages)
- [Docker](#docker)
- [Server Personalizzato](#server-personalizzato)
- [Variabili d'Ambiente](#variabili-dambiente)

## 🏗️ Build di Produzione

### Preparazione

```bash
# Installa le dipendenze
npm install

# Crea build ottimizzata
npm run build

# Preview locale della build
npm run preview
```

### Verifica Build

```bash
# Controlla dimensioni bundle
npm run build -- --analyze

# Test build locale
npm run preview
# Apri http://localhost:4173
```

## ▲ Vercel

### Deploy Automatico (Consigliato)

1. **Connetti Repository**
   - Vai su [vercel.com](https://vercel.com)
   - Clicca "New Project"
   - Importa il tuo repository GitHub

2. **Configurazione Automatica**
   - Vercel rileva automaticamente Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

3. **Deploy**
   - Clicca "Deploy"
   - Il sito sarà disponibile su `https://your-project.vercel.app`

### Deploy Manuale

```bash
# Installa Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy in produzione
vercel --prod
```

### Configurazione vercel.json

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

## 🌐 Netlify

### Deploy da Git

1. **Connetti Repository**
   - Vai su [netlify.com](https://netlify.com)
   - Clicca "New site from Git"
   - Seleziona il tuo repository

2. **Configurazione Build**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node version: `18`

3. **Deploy**
   - Clicca "Deploy site"

### Deploy Manuale

```bash
# Installa Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Build e deploy
npm run build
netlify deploy --prod --dir=dist
```

### Configurazione netlify.toml

```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

## 📄 GitHub Pages

### Setup GitHub Actions

Crea `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout
      uses: actions/checkout@v4
      
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Build
      run: npm run build
      
    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      if: github.ref == 'refs/heads/main'
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

### Configurazione Repository

1. Vai su Settings → Pages
2. Source: "Deploy from a branch"
3. Branch: `gh-pages`
4. Folder: `/ (root)`

### Configurazione Base URL

Se il sito non è su dominio root, aggiorna `vite.config.ts`:

```typescript
export default defineConfig({
  base: '/repository-name/',
  // ... resto della configurazione
});
```

## 🐳 Docker

### Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

# Copia build
COPY --from=builder /app/dist /usr/share/nginx/html

# Configurazione Nginx per SPA
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # Handle client-side routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Build e Run

```bash
# Build immagine
docker build -t prompt-generator-wizard .

# Run container
docker run -p 8080:80 prompt-generator-wizard

# Con docker-compose
docker-compose up -d
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "8080:80"
    restart: unless-stopped
    
  # Opzionale: reverse proxy
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx-proxy.conf:/etc/nginx/conf.d/default.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
```

## 🖥️ Server Personalizzato

### Con Express

```javascript
const express = require('express');
const path = require('path');
const app = express();

// Serve static files
app.use(express.static(path.join(__dirname, 'dist')));

// Handle client-side routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
```

### Con Apache

Crea `.htaccess` nella cartella `dist`:

```apache
RewriteEngine On
RewriteBase /

# Handle client-side routing
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]

# Cache static assets
<FilesMatch "\.(css|js|png|jpg|jpeg|gif|ico|svg)$">
    ExpiresActive On
    ExpiresDefault "access plus 1 year"
</FilesMatch>
```

## 🔧 Variabili d'Ambiente

### File .env

```bash
# Ambiente
VITE_NODE_ENV=production

# API URLs (se necessario in futuro)
VITE_API_URL=https://api.your-domain.com

# Analytics (se necessario)
VITE_GA_ID=G-XXXXXXXXXX

# Feature flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_FEEDBACK=true
```

### Configurazione per Piattaforma

**Vercel:**
- Dashboard → Settings → Environment Variables

**Netlify:**
- Dashboard → Site settings → Environment variables

**GitHub Actions:**
- Repository → Settings → Secrets and variables → Actions

## 📊 Monitoraggio

### Analytics

```typescript
// utils/analytics.ts
export const trackEvent = (event: string, data?: any) => {
  if (import.meta.env.VITE_ENABLE_ANALYTICS === 'true') {
    // Implementa tracking
    gtag('event', event, data);
  }
};
```

### Error Tracking

```typescript
// utils/error-tracking.ts
export const reportError = (error: Error, context?: any) => {
  if (import.meta.env.PROD) {
    // Invia a servizio di error tracking
    console.error('Error:', error, context);
  }
};
```

## 🔍 Troubleshooting

### Problemi Comuni

**Build fallisce:**
```bash
# Pulisci cache
rm -rf node_modules package-lock.json
npm install

# Verifica versione Node
node --version  # Deve essere 18+
```

**Routing non funziona:**
- Verifica configurazione server per SPA
- Controlla che `vercel.json` o `netlify.toml` siano configurati

**Assets non caricano:**
- Verifica `base` in `vite.config.ts`
- Controlla percorsi relativi vs assoluti

**Performance lenta:**
- Abilita compressione gzip
- Configura cache headers
- Ottimizza immagini

## 📈 Ottimizzazioni

### Bundle Analysis

```bash
# Analizza bundle size
npm run build -- --analyze

# Visualizza con bundle-analyzer
npx vite-bundle-analyzer dist
```

### Performance Tips

1. **Lazy Loading**: Carica componenti on-demand
2. **Code Splitting**: Dividi bundle per route
3. **Asset Optimization**: Comprimi immagini e fonts
4. **CDN**: Usa CDN per assets statici
5. **Caching**: Configura cache headers appropriati

---

Per supporto aggiuntivo, consulta la [documentazione ufficiale](https://docs.your-domain.com) o apri un [issue](https://github.com/your-username/prompt-generator-wizard/issues).