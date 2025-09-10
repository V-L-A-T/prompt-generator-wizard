# 🤝 Guida per Contribuire

Grazie per il tuo interesse nel contribuire al Prompt Generator Wizard! Questa guida ti aiuterà a iniziare.

## 📋 Indice

- [Codice di Condotta](#codice-di-condotta)
- [Come Contribuire](#come-contribuire)
- [Setup Ambiente di Sviluppo](#setup-ambiente-di-sviluppo)
- [Linee Guida per il Codice](#linee-guida-per-il-codice)
- [Process di Review](#process-di-review)
- [Tipi di Contributi](#tipi-di-contributi)

## 📜 Codice di Condotta

Questo progetto aderisce al [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). Partecipando, ti impegni a rispettare questo codice.

## 🚀 Come Contribuire

### 1. Fork e Clone

```bash
# Fork il repository su GitHub, poi clona il tuo fork
git clone https://github.com/YOUR-USERNAME/prompt-generator-wizard.git
cd prompt-generator-wizard

# Aggiungi il repository originale come remote
git remote add upstream https://github.com/valentinolaterra/prompt-generator-wizard.git
```

### 2. Setup Ambiente

```bash
# Installa le dipendenze
npm install

# Avvia il server di sviluppo
npm run dev
```

### 3. Crea un Branch

```bash
# Crea e passa a un nuovo branch
git checkout -b feature/nome-della-tua-feature

# O per bug fix
git checkout -b fix/descrizione-del-fix
```

### 4. Sviluppa e Testa

```bash
# Fai le tue modifiche
# Testa le modifiche
npm run build
npm run preview

# Verifica il linting
npm run lint
```

### 5. Commit e Push

```bash
# Aggiungi i file modificati
git add .

# Commit con messaggio descrittivo
git commit -m "feat: aggiungi nuova funzionalità X"

# Push al tuo fork
git push origin feature/nome-della-tua-feature
```

### 6. Crea Pull Request

1. Vai al repository originale su GitHub
2. Clicca "New Pull Request"
3. Seleziona il tuo branch
4. Compila il template della PR
5. Invia la Pull Request

## 🛠️ Setup Ambiente di Sviluppo

### Prerequisiti

- Node.js 18+
- npm 9+
- Git
- Editor con supporto TypeScript (consigliato: VS Code)

### Estensioni VS Code Consigliate

```json
{
  "recommendations": [
    "bradlc.vscode-tailwindcss",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-typescript-next",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense"
  ]
}
```

### Configurazione Prettier

Il progetto include configurazione Prettier. Assicurati che sia abilitato nel tuo editor.

## 📝 Linee Guida per il Codice

### Convenzioni di Naming

```typescript
// Componenti: PascalCase
const PromptGeneratorWizard = () => { ... }

// Hooks: camelCase con prefisso "use"
const usePromptGenerator = () => { ... }

// Variabili e funzioni: camelCase
const generatePrompt = () => { ... }
const promptData = { ... }

// Costanti: UPPER_SNAKE_CASE
const MAX_PROMPT_LENGTH = 4000;

// File: kebab-case per utility, PascalCase per componenti
// utils/format-prompt.ts
// components/PromptGenerator.tsx
```

### Struttura Componenti

```typescript
// 1. Imports
import { useState } from "react";
import { Button } from "@/components/ui/button";

// 2. Types/Interfaces
interface Props {
  title: string;
  onSave: (data: FormData) => void;
}

// 3. Component
export const MyComponent = ({ title, onSave }: Props) => {
  // 4. State
  const [isLoading, setIsLoading] = useState(false);

  // 5. Handlers
  const handleSave = () => {
    // logic
  };

  // 6. Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
};
```

### Gestione Stato

```typescript
// Usa useState per stato locale
const [formData, setFormData] = useState<FormData>(initialData);

// Usa useEffect per side effects
useEffect(() => {
  // cleanup function se necessario
  return () => {
    // cleanup
  };
}, [dependencies]);

// Evita mutazioni dirette
// ❌ Non fare così
formData.title = "nuovo titolo";

// ✅ Fai così
setFormData(prev => ({
  ...prev,
  title: "nuovo titolo"
}));
```

### Styling con Tailwind

```typescript
// Usa classi Tailwind semantiche
<div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg border">

// Raggruppa classi logicamente
<button className={`
  px-4 py-2 rounded-md font-medium
  bg-blue-600 hover:bg-blue-700
  text-white
  transition-colors duration-200
  disabled:opacity-50 disabled:cursor-not-allowed
`}>

// Usa cn() utility per classi condizionali
import { cn } from "@/lib/utils";

<div className={cn(
  "base-classes",
  isActive && "active-classes",
  variant === "primary" && "primary-classes"
)}>
```

## 🔍 Process di Review

### Checklist Pre-Review

- [ ] Il codice compila senza errori
- [ ] Tutti i test passano
- [ ] Il linting è pulito
- [ ] La funzionalità è testata manualmente
- [ ] La documentazione è aggiornata
- [ ] I commit sono ben strutturati

### Cosa Cerchiamo

- **Funzionalità**: Il codice fa quello che dovrebbe fare?
- **Leggibilità**: Il codice è chiaro e ben documentato?
- **Performance**: Ci sono ottimizzazioni evidenti?
- **Sicurezza**: Ci sono vulnerabilità potenziali?
- **Consistenza**: Segue le convenzioni del progetto?

### Feedback

- Sii costruttivo e specifico
- Suggerisci alternative quando possibile
- Riconosci il buon lavoro
- Fai domande per chiarire

## 🎯 Tipi di Contributi

### 🐛 Bug Reports

Usa il template per bug reports e includi:
- Descrizione del problema
- Passi per riprodurre
- Comportamento atteso vs attuale
- Screenshots se applicabili
- Informazioni ambiente (browser, OS)

### ✨ Feature Requests

Usa il template per feature requests e includi:
- Descrizione della funzionalità
- Motivazione e casi d'uso
- Possibili implementazioni
- Mockups o esempi se disponibili

### 📚 Documentazione

- Migliora README e guide
- Aggiungi esempi di codice
- Correggi typos e errori
- Traduci in altre lingue

### 🎨 Design e UX

- Migliora l'interfaccia utente
- Ottimizza l'esperienza utente
- Aggiungi animazioni e transizioni
- Migliora l'accessibilità

### ⚡ Performance

- Ottimizza bundle size
- Migliora tempi di caricamento
- Riduci re-renders inutili
- Ottimizza immagini e assets

## 🏷️ Convenzioni Commit

Usa [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: aggiungi supporto per template personalizzati
fix: risolvi problema con salvataggio prompt
docs: aggiorna guida installazione
style: migliora spacing nei componenti
refactor: semplifica logica generazione prompt
test: aggiungi test per TemplateSelector
chore: aggiorna dipendenze
```

### Scopes Comuni

- `wizard`: Wizard principale
- `templates`: Sistema template
- `export`: Funzionalità export
- `ui`: Componenti interfaccia
- `docs`: Documentazione
- `build`: Sistema build

## 🆘 Hai Bisogno di Aiuto?

- 📧 Email: valentino.laterra@gmail.com
- 💼 LinkedIn: [Valentino La Terra](https://www.linkedin.com/in/valentino-la-terra/)
- 🐛 Issues: [GitHub Issues](https://github.com/valentinolaterra/prompt-generator-wizard/issues)
- 🌐 Portfolio: [valentinolaterra.dev](https://valentinolaterra.dev)

## 🎉 Riconoscimenti

Tutti i contributori saranno aggiunti al file [CONTRIBUTORS.md](CONTRIBUTORS.md) e menzionati nelle release notes.

Grazie per aver contribuito al Prompt Generator Wizard! 🚀

---

<div align="center">

Made with ❤️ by [Valentino La Terra](https://github.com/valentinolaterra)

</div>