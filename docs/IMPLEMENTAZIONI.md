# Implementazioni — Prompt Generator Wizard

Documentazione tecnica delle modifiche applicate al repo
[`V-L-A-T/prompt-generator-wizard`](https://github.com/V-L-A-T/prompt-generator-wizard).

| Voce | Valore |
|---|---|
| Base | `bdd541d` — *docs: remove outdated roadmap section from README* (branch `main`) |
| Branch | `improvements/tecniche-esempi-quickwin` |
| Ampiezza | 7 file nuovi (4 sorgente + 3 documenti), 15 modificati, 41 eliminati |
| Dipendenze | 49 → 18 (31 rimosse, 0 aggiunte) |
| Verifica | `tsc` e `eslint` puliti, test runtime in browser (vedi `docs/TEST-REPORT.md`) |

---

## 0. Perimetro e criteri

L'intervento è stato eseguito su una copia locale usa-e-getta del repository, con tre
vincoli: nessuna modifica fuori dalla cartella del progetto, nessuna installazione
globale, nessun push fino ad approvazione esplicita.

Tre criteri hanno guidato ogni scelta:

1. **Nessuna regressione di output.** Il testo del prompt generato doveva restare
   identico per gli stessi dati in ingresso. Verificato con confronto byte-per-byte
   (564 caratteri, `equal: true`) prima e dopo l'estrazione del builder.
2. **Nessun dato inventato.** Il prompt finale non deve contenere segnaposto tipo
   `[NON SPECIFICATO]` né sezioni vuote: le sezioni senza contenuto vengono omesse.
3. **Compatibilità dello storage.** Gli id delle tecniche e la forma di `FormData`
   sono rimasti invariati, così le librerie già salvate in `localStorage` continuano
   a caricarsi.

---

## 1. Bugfix (incremento 0)

| Difetto | Comportamento precedente | Correzione | File |
|---|---|---|---|
| Copia negli appunti | `navigator.clipboard` è `undefined` fuori da secure context (l'app gira anche in HTTP su LAN) → nessuna copia | `copyText()`: API moderna solo se disponibile **e** in secure context, altrimenti fallback `textarea` + `execCommand('copy')` | `src/lib/clipboard.ts` |
| Condivisione | veniva condiviso un testo generico, non il prompt | `navigator.share({ title, text: prompt })` con fallback alla copia | `src/components/ExportOptions.tsx:143-159` |
| Nomi file | tutti i download si sovrascrivevano (`prompt.txt`) | slug del ruolo + timestamp: `prompt-<slug>-<YYYYMMDD-HHmmss>.txt` | `src/components/ExportOptions.tsx` |
| Export JSON | mancavano metadati e parametri | export completo: dati del form, prompt, parametri, struttura, data | `src/components/ExportOptions.tsx` |
| Campo `task` duplicato | l'obiettivo veniva chiesto due volte e reso due volte | un solo campo `task`, reso una sola volta in "Compito principale" | `src/types/prompt.ts`, `src/lib/prompt.ts:27-33` |
| Accessibilità | dialog senza titolo leggibile, card cliccabili senza ruolo, slider senza etichetta | `DialogTitle`, card tecniche/template con `role="button"` + `tabIndex` + `onKeyDown`, `aria-label` su slider e checklist, `aria-label="Prompt generato completo"` sulla preview | `src/components/*.tsx` |
| Reset | campi svuotati a mano, facilmente incompleti | `EMPTY_FORM_DATA` come unica fonte di verità per l'azzeramento | `src/types/prompt.ts` |
| Segnaposto nel prompt | righe vuote e `[NON SPECIFICATO]` finivano nel testo | sezioni condizionali: si emettono solo se valorizzate | `src/lib/prompt.ts` |
| Lingua e titolo | `lang` errato, titolo generico | `lang="it"`, `<title>` descrittivo | `index.html` |
| Branding | logo esterno `ricca-it.com` e dicitura "Arianna" | rimossi; header = "Prompt Generator Wizard" | `src/pages/Index.tsx` |

---

## 2. Catalogo delle tecniche

Prima: 10 voci descrittive, senza istruzioni utilizzabili nel prompt.
Ora: **19 tecniche** in `src/data/techniques.ts`, ognuna con un *frammento* di
istruzione reale che finisce dentro il prompt generato.

```ts
export interface Technique {
  id: string;                  // invariato rispetto alla v1 (compatibilità localStorage)
  label: string;
  category: "reasoning" | "structure" | "quality" | "runtime";
  description: string;         // cosa fa, in una riga
  useCase: string;             // quando usarla
  fragment: string;            // istruzione iniettata nel prompt
  requiresRuntime: boolean;    // richiede più chiamate al modello
  runtimeNote?: string;
  tip?: string;                // suggerimento d'uso
  combinesWith?: string[];     // tecniche complementari
}
```

Ripartizione (6 / 4 / 6 / 3):

| Categoria | Tecniche |
|---|---|
| **Ragionamento** (6) | Chain-of-Thought, Step-by-Step, Step-back, Least-to-Most, Plan-and-Solve, Complexity-Based |
| **Struttura** (4) | Few-Shot, Zero-Shot, Role-Playing, Output JSON strutturato |
| **Qualità** (6) | Self-Refine, Chain-of-Verification, Generated Knowledge, Grounding anti-allucinazione, Guardrail e divieti espliciti, Calibrazione sull'audience |
| **Multi-step** (3, `requiresRuntime: true`) | Self-Consistency, Tree of Thoughts, Retrieval Augmented |

Le tre tecniche multi-step non sono emulate in modo fittizio: nel prompt compare la
loro istruzione **con una nota esplicita** che dichiara la necessità di più
esecuzioni (`src/lib/prompt.ts:91-93`):

```ts
const runtimeNote = technique.requiresRuntime
  ? " (nota: richiede più esecuzioni; qui emulata)"
  : "";
return `${index + 1}. ${technique.fragment}${runtimeNote}`;
```

Nello step 6 le tecniche sono raggruppate per categoria, con badge e avviso
condizionato (`role="status"`) che appare solo se è selezionata almeno una tecnica
multi-step.

Per il dettaglio tecnica per tecnica (cosa fa, quando usarla, frammento esatto,
esempio, combinazioni, errori comuni) vedi [`docs/TECNICHE.md`](TECNICHE.md).

---

## 3. Struttura del prompt (Testo / XML / Markdown)

Il prompt non è più una stringa costruita a mano: è una lista di sezioni
`{ tag, title, body }` e la resa dipende dallo stile scelto (`src/lib/prompt.ts:132-149`).

| Stile | Resa | Quando conviene |
|---|---|---|
| `plain` | titoli in maiuscolo, sezioni separate da riga vuota | chat generiche, modelli piccoli, prompt brevi |
| `xml` | `<prompt><ruolo>…</ruolo><compito>…</compito>…</prompt>` | Claude e modelli sensibili ai delimitatori, prompt lunghi, istruzioni ignorate |
| `markdown` | `# PROMPT COMPLETO` + `## Sezione` | output da leggere, condividere o pubblicare |

Sezioni emesse, nell'ordine, solo se valorizzate:
`ruolo`, `contesto`, `compito`, `formato`, `stile_e_tono`, `vincoli`, `parametri`,
`tecniche`, `esempi`, `verifica`, più `istruzioni_finali` sempre presente.

La sezione finale contiene la riga anti-allucinazione
(`src/lib/prompt.ts:129`):

> Se un'informazione non è disponibile o non sei sicuro, dichiaralo esplicitamente
> invece di inventarla.

Lo stile è persistito in `FormData.promptStyle` (`src/types/prompt.ts`), selezionabile
nello step 6 con un gruppo di pulsanti `aria-pressed` e tre schede di confronto
(`src/components/PromptGeneratorWizard.tsx:174-219`).

---

## 4. Suggerimenti ed esempi

### 4.1 Suggerimenti per tecnica

Ogni tecnica ha `tip` (quando usarla) e `combinesWith` (con cosa funziona meglio).
La card mostra il suggerimento e la riga "Combina con: …"
(`PromptGeneratorWizard.tsx:1225-1233`). Verifica di completezza: 19/19 tecniche con
`tip`, 0 tecniche senza almeno una combinazione.

### 4.2 Combinazioni efficaci (step 6)

| Scenario | Combinazione |
|---|---|
| Problemi complessi | Step-back + Chain-of-Thought |
| Compiti lunghi | Least-to-Most + Plan-and-Solve |
| Massima accuratezza | Chain-of-Verification + Self-Refine |
| Output per software | Output JSON strutturato + Guardrail e divieti espliciti |
| Dati incerti o fonti esterne | Grounding anti-allucinazione + Retrieval Augmented (multi-step) |
| Contenuti creativi | Few-Shot + Role-Playing |

### 4.3 Esempi contestuali

Aggiunti esempi concreti dove l'utente deve *scegliere* qualcosa:

- **Step 1** — esempi di ruolo (`Es. copywriter senior, data analyst, consulente marketing`),
  cosa scrivere nel contesto, cosa mettere nel compito, come indicare la lunghezza.
- **Step 3** — combinazioni consigliate stile/tono per report aziendale, supporto
  clienti, documentazione tecnica (`PromptGeneratorWizard.tsx:746-764`).
- **Step 4** — esempi per "elementi obbligatori", "da evitare", "da tenere presente".
- **Step 5** — esempio di sequenze di stop (`###`, `[FINE]`, `---`).
- **Step 6** — tre schede di confronto tra strutture con *quando usarla*, pro, contro
  e snippet `<pre>` reale, con evidenza della scelta attiva.
- **Step 9** — "Prossimi passi" riscritti e riferiti a cosa fare dopo l'export.

---

## 5. Quick win (incremento 4)

### 5.1 Builder estratto e memoizzato

Il prompt veniva ricalcolato **5 volte per render** (anteprima, copia, salvataggio,
export, condivisione). Ora vive in una funzione pura e viene calcolato una volta:

```ts
// src/components/PromptGeneratorWizard.tsx:101
const promptText = useMemo(() => buildPrompt(formData), [formData]);
```

`buildPrompt` (`src/lib/prompt.ts:8`) non tocca React né il DOM: è testabile e
riutilizzabile. Prova di non-regressione: stesso input → stesso output, 564
caratteri, confronto con il baseline registrato prima del refactor.

### 5.2 Chiavi stabili nella checklist

`key={index}` causava il riuso dello stato sbagliato quando si aggiungeva o
rimuoveva una voce. Ora ogni riga ha un id stabile (`checkIds`, con fallback
`crypto.randomUUID`), sincronizzato per lunghezza con la checklist:

```ts
// PromptGeneratorWizard.tsx:1544
<div key={checkIds[index] ?? `check-${index}`} …>
```

### 5.3 Reset con conferma

`window.location.reload()` buttava via tutto senza avviso e senza modo di annullare.
Ora: `AlertDialog` con titolo "Ricominciare da zero?", descrizione che spiega cosa
si perde, "Annulla" e "Sì, ricomincia"; la conferma chiama `resetWizard()`
(`PromptGeneratorWizard.tsx:283-293`) che azzera form, step, template applicato,
cancella la bozza e mostra un toast.

### 5.4 Bozza automatica

`src/lib/draft.ts` salva lo stato 600 ms dopo l'ultima modifica e lo ripristina al
montaggio:

| Funzione | Ruolo |
|---|---|
| `saveDraft(step, formData)` | serializza `{ version, savedAt, currentStep, formData }` |
| `loadDraft()` | valida versione, sanifica e restituisce la bozza |
| `clearDraft()` | rimuove la chiave |
| `sanitizeFormData(raw)` | ricostruisce un `FormData` valido da dati arbitrari |
| `isFormDataEmpty(formData)` | evita di salvare un form vuoto |
| `formatDraftTime(iso)` | `HH:MM` per il banner |

- Chiave: `promptGeneratorDraft.v1`, con `version: 1` verificata al caricamento.
- Sanitizzazione: clamp numerico `temperature 0–2`, `topP 0–1`,
  `maxTokens 1–128000`, `currentStep 1–9`; array e stringhe coerciti.
- `localStorage` non disponibile (Safari privato, quota piena) → `try/catch`, il
  wizard funziona lo stesso.
- Banner "💾 Bozza salvata automaticamente alle HH:MM" con azione "Scarta bozza".
- Ripristino anche dello **step** in cui si era: ricaricando si torna dove si era.

### 5.5 Libreria e cancellazione

`VersionManager` riceve `refreshToken` (incrementato dal padre a ogni salvataggio)
e lo usa nelle dipendenze dell'effetto: la lista si aggiorna subito, senza reload:

```tsx
// PromptGeneratorWizard.tsx:257 → VersionManager.tsx:31-43
useEffect(() => { … }, [refreshToken]);
```

L'eliminazione ora chiede conferma con `AlertDialog` ("Eliminare questo prompt?")
mostrando il nome del prompt, invece di cancellare al primo click.

### 5.6 Condivisione annullata — dettaglio

**Contesto.** `navigator.share()` (Web Share API) apre il pannello di condivisione
del sistema e restituisce una Promise. Se l'utente chiude il pannello senza
scegliere nulla, la Promise viene **rifiutata con un `DOMException` di nome
`AbortError`**. È un esito normale, non un errore applicativo.

**Difetto.** Il codice precedente aveva un `try/catch` che trattava *qualsiasi*
eccezione come "condivisione non disponibile" e proseguiva con la copia negli
appunti:

```ts
// prima
try { await navigator.share({ … }); showSuccess(…); return; }
catch { /* qualunque errore → fallback */ }
await handleCopy(prompt, "Prompt");
```

Conseguenza: annullare la condivisione scriveva comunque il prompt negli appunti e
mostrava "Prompt copiato negli appunti!". Due problemi reali: un effetto collaterale
che l'utente non ha chiesto (in alcuni browser la scrittura in clipboard è
permesso-sensibile) e un messaggio di successo falso per un'azione annullata.

**Correzione** (`src/components/ExportOptions.tsx:143-159`):

```ts
const handleShare = async () => {
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Prompt Generato', text: prompt });
      showSuccess("Condivisione completata!");
      return;
    } catch (error) {
      // Se l'utente annulla il dialogo di condivisione non si copia nulla.
      if (error instanceof Error && error.name === "AbortError") return;
      // Per altri errori si prova il fallback: copia negli appunti.
    }
  }
  await handleCopy(prompt, "Prompt");
};
```

Tre scelte motivate:

1. **`return` silenzioso su `AbortError`**: annullare è un'azione legittima, non un
   guasto. Nessun toast di errore, nessuna copia.
2. **Fallback solo per errori veri** (`NotAllowedError` per policy del browser,
   `DataError` per payload non valido, `TypeError`): in questi casi la copia è un
   ripiego utile e coerente.
3. **`return` dopo la condivisione riuscita**: senza, si sarebbe copiato negli
   appunti *anche* dopo una condivisione completata, duplicando l'azione.

**Verifica.** Statica: `tsc --noEmit` exit 0, `eslint` 0 errori; il ramo è raggiungibile
solo dove esiste `navigator.share`. Runtime: nel browser di test
`typeof navigator.share === "undefined"` (desktop Chromium headless), quindi la
condivisione nativa **non** è esercitabile lì e il percorso verificato a runtime è il
fallback (copia). Limite dichiarato, non un esito mancante.

**Debito residuo.** Il controllo usa `error instanceof Error`: nei browser moderni
`DOMException` eredita da `Error`, quindi funziona; per robustezza massima si può
leggere direttamente la proprietà:

```ts
if ((error as { name?: string })?.name === "AbortError") return;
```

### 5.7 Pulizia di file e dipendenze

| Intervento | Quantità |
|---|---|
| Componenti `src/components/ui` eliminati | 37 (da 49 a 12) |
| Altri file eliminati | `src/components/Footer.tsx`, `src/hooks/use-toast.ts`, `src/hooks/use-mobile.tsx`, `src/App.css` |
| Totale file rimossi | **41** |
| Dipendenze rimosse | **31** (49 → 18), 0 aggiunte |

Dipendenze rimosse (tutte verificate non importate):

```
@hookform/resolvers
@radix-ui/react-accordion, react-aspect-ratio, react-avatar, react-collapsible,
react-context-menu, react-hover-card, react-menubar, react-navigation-menu,
react-popover, react-radio-group, react-scroll-area, react-select,
react-separator, react-switch, react-tabs, react-toast, react-toggle,
react-toggle-group, react-tooltip
@tanstack/react-query
cmdk, date-fns, embla-carousel-react, input-otp,
react-day-picker, react-hook-form, react-resizable-panels,
recharts, vaul, zod
```

Verifiche eseguite: 0 riferimenti residui ai 41 file eliminati nel codice
sorgente; 0 occorrenze delle dipendenze rimosse in `pnpm-lock.yaml`;
`pnpm install --frozen-lockfile --offline` → *Lockfile is up to date*.

`src/App.tsx` è stato ridotto al routing più il `Toaster` di **sonner** (quello di
Radix, insieme a `use-toast`, era codice morto: i toast reali usano
`src/utils/toast.ts` → `sonner`).

### 5.8 Configurazione e build

| File | Prima | Dopo |
|---|---|---|
| `package.json` | nessun controllo dei tipi, `name: vite_react_shadcn_ts` | `"typecheck": "tsc --noEmit -p tsconfig.app.json"`, `build` = `typecheck && vite build`, `name: prompt-generator-wizard` |
| `Dockerfile.apache` | `node:18` + `npm ci --only=production` (incompatibile con il lockfile pnpm, e `--only=production` esclude le devDependencies necessarie a Vite) | `node:20` + `corepack` + `pnpm install --frozen-lockfile` + `pnpm build` |
| `tailwind.config.ts` | `plugins: [require("tailwindcss-animate")]` (errore ESLint) | `import animate from "tailwindcss-animate"` + `plugins: [animate]` |
| `README.md` | mojibake, `npm`, link a `docs/` inesistenti, riferimenti a un footer rimosso | riscritto: pnpm, 9 step, 19 tecniche, 3 strutture, tabella script, build Docker, struttura cartelle |

---

## 6. Compatibilità e persistenza

| Chiave `localStorage` | Forma | Compatibilità |
|---|---|---|
| `promptLibrary` | `[{ id, name, data: FormData, prompt, createdAt }]` | `FormData` ha solo campi aggiunti (`promptStyle`, checklist), tutti con fallback (`data.promptStyle ?? "plain"`) |
| `promptGeneratorDraft.v1` | `{ version, savedAt, currentStep, formData }` | nuova, versionata: versioni diverse scartate da `loadDraft` |
| `theme` | `'light' \| 'dark' \| 'system'` | invariata |

Gli id delle tecniche sono gli stessi 10 originali più 9 nuovi: un prompt salvato
con `["Few-Shot", "Role-Playing"]` continua a risolversi correttamente
(`getTechnique(id)` ignora gli id sconosciuti invece di rompere).

---

## 7. Debiti tecnici noti

| Debito | Impatto | Nota |
|---|---|---|
| Nessuna suite di test automatica nel repo | regressioni non intercettate in CI | verifiche attuali: `tsc`, `eslint` e test runtime scriptati in browser |
| `isFormDataEmpty` ignora `temperature`, `maxTokens`, `topP`, `verificationChecks` | una bozza con sole modifiche a parametri non viene salvata | scelta conservativa: evita di ripristinare un form "vuoto" con soli default |
| `checkIds` con fallback posizionale `check-${index}` | se `crypto.randomUUID` manca, si torna al comportamento precedente | accettabile per browser moderni |
| `handleShare` usa `instanceof Error` per `AbortError` | teoricamente fragile su implementazioni non conformi | fix suggerito in §5.6 |
| `clipboard.ts` non gestisce `document.body` nullo | scenario teorico (script in `<head>` prima del body) | non raggiungibile nell'app reale |
| Markdown export usa `'Non specificato'` nei metadati | cosmetico, non riguarda il prompt | il *prompt* non contiene mai segnaposto |
| `pnpm build` non eseguito in fase di sviluppo | nessun `dist/` verificato | eseguito solo `typecheck`; la build Docker resta da provare |
| Branch pubblicato | il lavoro vive su branch, non su `main` | `main` ha solo la rimozione della Roadmap; istruzioni nel `README.md` dell'export |

---

## 8. Riproduzione

```bash
git -c core.autocrlf=false clone https://github.com/V-L-A-T/prompt-generator-wizard.git
cd prompt-generator-wizard
git checkout -b improvements main          # base: bdd541d
git -c core.autocrlf=false apply --whitespace=nowarn 0001-*.patch 0002-*.patch 0003-*.patch
git -c core.autocrlf=false add -A
git -c core.autocrlf=false commit -m "Improve prompting techniques, prompt structure and wizard UX"
pnpm install
pnpm typecheck
pnpm lint
pnpm dev                                 # http://localhost:8080
```

> **Nota sui fine riga.** Il repository memorizza i file con **CRLF**. Con
> `-c core.autocrlf=false` su clone, `apply` e `commit` l'albero risultante è
> **byte-identico** al branch (verificato: `git diff --stat FETCH_HEAD HEAD` vuoto).
> Con `autocrlf=true` il contenuto è identico ma 6 file differiscono nei fine riga
> (`--ignore-cr-at-eol` → nessuna differenza).
>
> Le patch vanno applicate con `git apply` (verificato, exit 0) e **non** con `git am`,
> che passa dall'indice e rifiuta i file con terminazioni miste
> (`error: patch failed: Dockerfile.apache:1` → `patch does not apply`, exit `128`).
> In alternativa si usa il bundle, verificato con `git bundle verify` → *is okay*.
>
> **Non applicare le patch due volte.** Su un albero già patchato `git apply`
> restituisce ~60 errori (`error: patch failed: src/components/TemplateSelector.tsx:79`,
> `src/pages/Index.tsx:1`, …). È il sintomo di un clone non pulito o di patch già
> applicate: prima di iniziare, `git status --porcelain` deve essere vuoto e
> `git log -1 --oneline` deve mostrare `bdd541d`.

Checklist funzionale rapida (dettaglio e output in `docs/TEST-REPORT.md`):

1. Step 1: compilare il ruolo → dopo 0,6 s compare il banner della bozza.
2. Ricaricare: ruolo, altri campi e **step corrente** vengono ripristinati.
3. Step 6: cambiare struttura in XML → l'anteprima inizia con `<prompt>` e usa `<ruolo>`, `<tecniche>`.
4. Step 9: "Salva nella Libreria" → il contatore si aggiorna senza reload.
5. Libreria: cestino → dialog di conferma con il nome → "Elimina" → lista vuota.
6. "🔄 Ricomincia" → "Annulla" non cambia nulla; "Sì, ricomincia" azzera e cancella la bozza.
