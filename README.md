# 🧠 Prompt Generator Wizard

Un wizard interattivo e professionale per creare prompt ottimizzati per l'intelligenza artificiale, utilizzando tecniche avanzate di prompting per ottenere risultati superiori.

![Prompt Generator Wizard](https://img.shields.io/badge/React-18.3.1-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.11-blue?logo=tailwindcss)
![Vite](https://img.shields.io/badge/Vite-6.3.4-purple?logo=vite)

## ✨ Caratteristiche Principali

### 🎯 **Wizard Guidato in 9 Step**
- **Ruolo & Contesto**: Definisci expertise e ambiente operativo
- **Compito & Formato**: Specifica obiettivi e struttura output
- **Stile & Tono**: Personalizza comunicazione e linguaggio
- **Vincoli**: Imposta requisiti e limitazioni
- **Parametri Modello**: Configura temperature, tokens, Top P
- **Tecniche Avanzate**: Applica 10+ tecniche di prompting
- **Esempi**: Fornisci input/output di riferimento
- **Verifica**: Crea checklist di controllo qualità
- **Export**: Genera e condividi il prompt finale

### 🎨 **Template Predefiniti**
- 📧 **Email Marketing**: Campagne efficaci e coinvolgenti
- ✍️ **Content Creation**: Blog post e contenuti web
- 📊 **Data Analysis**: Report e analisi dati
- 📱 **Social Media**: Post ottimizzati per engagement
- 📚 **Technical Writing**: Documentazione e guide
- 🎧 **Customer Support**: Risposte di supporto clienti

### ⚡ **Tecniche Avanzate di Prompting**
- **Chain-of-Thought**: Ragionamento passo-passo
- **Few-Shot**: Apprendimento da esempi
- **Role-Playing**: Assunzione di ruoli specifici
- **Self-Consistency**: Verifica coerenza multipla
- **Generated Knowledge**: Generazione conoscenza preliminare
- **Tree of Thoughts**: Esplorazione percorsi multipli
- E molte altre...

### 🛠️ **Funzionalità Avanzate**
- 🌙 **Dark/Light Mode**: Tema personalizzabile
- 💾 **Libreria Prompt**: Salvataggio e gestione versioni
- 📤 **Export Multipli**: Testo, JSON, Markdown
- 🔍 **Ricerca Avanzata**: Filtri per categoria e tag
- 📱 **Design Responsive**: Ottimizzato per tutti i dispositivi
- ⚡ **Performance**: Caricamento veloce e fluido

## 🚀 Demo Live

[**Prova il Prompt Generator Wizard →**](https://prompt-generator-wizard.vercel.app)

## 📸 Screenshots

### Wizard Guidato
![Wizard Step 1](docs/images/step1-role-context.png)
*Step 1: Definizione ruolo e contesto*

### Template Selector
![Template Selector](docs/images/template-selector.png)
*Selezione template predefiniti*

### Prompt Finale
![Final Prompt](docs/images/final-prompt.png)
*Generazione prompt completo*

## 🛠️ Installazione

### Prerequisiti
- Node.js 18+ 
- npm o yarn

### Setup Locale

```bash
# Clona il repository
git clone https://github.com/valentinolaterra/prompt-generator-wizard.git
cd prompt-generator-wizard

# Installa le dipendenze
npm install

# Avvia il server di sviluppo
npm run dev

# Apri http://localhost:8080
```

### Build per Produzione

```bash
# Crea build ottimizzata
npm run build

# Preview build locale
npm run preview
```

## 🏗️ Architettura

### Stack Tecnologico
- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Build Tool**: Vite
- **State Management**: React Hooks
- **Storage**: localStorage (client-side)
- **Icons**: Lucide React

### Struttura Progetto
```
src/
├── components/           # Componenti React
│   ├── ui/              # Componenti UI base (shadcn)
│   ├── PromptGeneratorWizard.tsx
│   ├── TemplateSelector.tsx
│   ├── ExportOptions.tsx
│   ├── VersionManager.tsx
│   └── ThemeToggle.tsx
├── data/                # Dati statici
│   └── templates.ts     # Template predefiniti
├── types/               # Definizioni TypeScript
│   └── prompt.ts
├── utils/               # Utility functions
│   └── toast.ts
├── pages/               # Pagine dell'app
│   └── Index.tsx
└── hooks/               # Custom hooks
    └── use-mobile.tsx
```

## 🎯 Casi d'Uso

### 📧 Marketing & Comunicazione
- Email campaigns e newsletter
- Copy per landing page
- Post social media
- Comunicati stampa

### 📊 Business & Analytics
- Report di analisi dati
- Presentazioni executive
- Ricerche di mercato
- KPI dashboards

### 🔧 Sviluppo & Documentazione
- Guide tecniche
- API documentation
- Tutorial step-by-step
- Code reviews

### 🎓 Educazione & Training
- Materiali didattici
- Quiz e valutazioni
- Corsi online
- Manuali formativi

## 🤝 Contribuire

Contributi, issues e feature requests sono benvenuti!

### Come Contribuire

1. **Fork** il progetto
2. **Crea** un branch per la tua feature (`git checkout -b feature/AmazingFeature`)
3. **Commit** le tue modifiche (`git commit -m 'Add some AmazingFeature'`)
4. **Push** al branch (`git push origin feature/AmazingFeature`)
5. **Apri** una Pull Request

### Linee Guida

- Segui le convenzioni di codice esistenti
- Aggiungi test per nuove funzionalità
- Aggiorna la documentazione se necessario
- Usa commit messages descrittivi

### Roadmap

- [ ] 🔐 Autenticazione utenti
- [ ] ☁️ Sincronizzazione cloud
- [ ] 🤖 Integrazione API AI
- [ ] 📊 Analytics e metriche
- [ ] 🌍 Internazionalizzazione
- [ ] 📱 App mobile
- [ ] 🔌 Plugin per editor
- [ ] 🎨 Temi personalizzati

## 📝 Licenza

Questo progetto è rilasciato sotto licenza MIT. Vedi il file [LICENSE](LICENSE) per i dettagli.

## 👥 Autore

- **Valentino La Terra** - *Full Stack Developer & AI Enthusiast* - [@valentinolaterra](https://github.com/valentinolaterra)
- 💼 LinkedIn: [Valentino La Terra](https://www.linkedin.com/in/valentino-la-terra/)
- 🌐 Portfolio: [valentinolaterra.dev](https://valentinolaterra.dev)

## 🙏 Ringraziamenti

- [shadcn/ui](https://ui.shadcn.com/) per i componenti UI
- [Tailwind CSS](https://tailwindcss.com/) per il sistema di styling
- [Lucide](https://lucide.dev/) per le icone
- [Vite](https://vitejs.dev/) per il build tool
- [Vercel](https://vercel.com/) per l'hosting

## 📞 Supporto

- 📧 Email: valentino.laterra@gmail.com
- 💼 LinkedIn: [Valentino La Terra](https://www.linkedin.com/in/valentino-la-terra/)
- 🐛 Issues: [GitHub Issues](https://github.com/valentinolaterra/prompt-generator-wizard/issues)
- 🌐 Portfolio: [valentinolaterra.dev](https://valentinolaterra.dev)

## 🔗 Link Utili

- [Demo Live](https://prompt-generator-wizard.vercel.app)
- [Documentazione Completa](docs/)
- [Guida Contributi](docs/CONTRIBUTING.md)
- [Guida Deployment](docs/DEPLOYMENT.md)

---

<div align="center">

**[⭐ Metti una stella se ti piace il progetto!](https://github.com/valentinolaterra/prompt-generator-wizard)**

Made with ❤️ by [Valentino La Terra](https://github.com/valentinolaterra)

</div>