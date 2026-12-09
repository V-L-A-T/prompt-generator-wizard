# Prompt Generator Wizard

Wizard interattivo per costruire prompt ottimizzati per i modelli linguistici: 9 step guidati, 19 tecniche di prompting, libreria locale ed export in testo, JSON e Markdown.

![React](https://img.shields.io/badge/React-18.3.1-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-blue?logo=tailwindcss)
![Vite](https://img.shields.io/badge/Vite-6.3-purple?logo=vite)

## Caratteristiche

### Wizard in 9 step
1. **Ruolo & Contesto** — expertise del modello e scenario operativo
2. **Compito & Formato** — obiettivo e struttura dell'output
3. **Stile & Tono** — registro comunicativo
4. **Vincoli** — lunghezza, elementi obbligatori, divieti
5. **Parametri Modello** — temperature, max token, Top P, stop sequences
6. **Tecniche** — 19 tecniche di prompting con istruzioni reali
7. **Esempi** — coppie input/output (few-shot)
8. **Verifica** — checklist di autovalutazione
9. **Export** — anteprima, copia, download, libreria

### Tecniche di prompting incluse
19 tecniche raggruppate in quattro categorie:

- **Ragionamento**: Chain-of-Thought, Step-by-Step, Step-back, Least-to-Most, Plan-and-Solve, Complexity-Based
- **Struttura**: Few-Shot, Zero-Shot, Role-Playing, Output JSON strutturato
- **Qualità**: Self-Refine, Chain-of-Verification, Generated Knowledge, Grounding anti-allucinazione, Guardrail e divieti espliciti, Calibrazione sull'audience
- **Multi-step** (emulate nel prompt, richiedono più chiamate al modello per il comportamento reale): Self-Consistency, Tree of Thoughts, Retrieval Augmented

Ogni tecnica include un suggerimento d'uso e le combinazioni consigliate con le altre.

### Struttura del prompt
Il prompt generato può essere impaginato in tre modi, selezionabili nello step 6:

| Struttura | Quando usarla |
|---|---|
| Testo semplice | chat generiche, modelli piccoli, prompt brevi |
| Delimitatori XML | Claude e modelli che rispettano i tag, prompt lunghi, istruzioni ignorate |
| Markdown | output da leggere o pubblicare, note, documentazione |

### Funzionalità
- **Anteprima live** del prompt durante la compilazione
- **Bozza automatica** in `localStorage` con ripresa dallo step in cui eri
- **Libreria prompt** con ricerca, export JSON ed eliminazione con conferma
- **Export** in testo, JSON completo (metadati + parametri) e Markdown
- **Condivisione** nativa (Web Share) con fallback negli appunti
- **Tema** chiaro/scuro/sistema
- **Accessibilità**: etichette ARIA su controlli, slider e prompt generato

Tutti i dati restano nel browser: nessun backend, nessuna chiamata di rete.

## Installazione

Requisiti: Node.js 18+ e pnpm.

```bash
git clone https://github.com/V-L-A-T/prompt-generator-wizard.git
cd prompt-generator-wizard

pnpm install
pnpm dev          # http://localhost:8080
```

### Script

| Comando | Descrizione |
|---|---|
| `pnpm dev` | server di sviluppo su porta 8080 |
| `pnpm typecheck` | controllo dei tipi (`tsc --noEmit`) |
| `pnpm build` | typecheck + build di produzione in `dist/` |
| `pnpm preview` | anteprima della build |
| `pnpm lint` | ESLint |

### Build Docker

```bash
docker build -f Dockerfile.apache -t prompt-generator-wizard .
docker run -p 8080:80 prompt-generator-wizard
```

## Documentazione

| Documento | Contenuto |
|---|---|
| [`docs/TECNICHE.md`](docs/TECNICHE.md) | guida dettagliata delle 19 tecniche: cosa fa, quando usarla, frammento esatto iniettato nel prompt, esempio, combinazioni, trappole, mappa di scelta rapida e come aggiungerne una nuova |
| [`docs/IMPLEMENTAZIONI.md`](docs/IMPLEMENTAZIONI.md) | dettaglio tecnico di ogni modifica: bugfix, catalogo tecniche, strutture del prompt, suggerimenti ed esempi, quick win (inclusa la gestione della condivisione annullata), pulizia di file e dipendenze, compatibilità dello storage, debiti noti |
| [`docs/TEST-REPORT.md`](docs/TEST-REPORT.md) | dati reali dei test: comandi eseguiti con output, verifiche runtime in browser, non-regressione dell'output (564 caratteri identici), export patch/bundle, esiti delle verifiche indipendenti |

## Stack

- React 18 + TypeScript + Vite 6
- Tailwind CSS + componenti shadcn/ui
- localStorage per libreria e bozza
- Lucide React per le icone

```
src/
├── components/
│   ├── ExportOptions.tsx
│   ├── PromptGeneratorWizard.tsx
│   ├── PromptPreview.tsx
│   ├── TemplateSelector.tsx
│   ├── ThemeToggle.tsx
│   ├── VersionManager.tsx
│   └── ui/
├── data/
│   ├── techniques.ts        # 19 tecniche di prompting
│   └── templates.ts         # 6 template predefiniti
├── lib/
│   ├── clipboard.ts         # copia con fallback
│   ├── draft.ts             # bozza automatica versionata
│   ├── prompt.ts            # builder del prompt
│   └── utils.ts
├── pages/
├── types/
└── utils/

docs/
├── TECNICHE.md              # guida dettagliata delle 19 tecniche
├── IMPLEMENTAZIONI.md       # dettaglio tecnico delle modifiche
└── TEST-REPORT.md           # dati reali dei test
```

## Licenza

MIT — vedi [LICENSE](LICENSE).

## Autore

Valentino La Terra — [@V-L-A-T](https://github.com/V-L-A-T)
