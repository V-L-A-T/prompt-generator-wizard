# Report dei test — Prompt Generator Wizard

Tutti i valori in questo documento sono **output reali** raccolti durante la verifica
sulla copia locale del progetto. Nessun valore è stimato.

| Voce | Valore |
|---|---|
| Data verifica | 9 dicembre 2026 |
| Sistema | Windows 11 Pro |
| Node / pnpm | `v22.23.2` / `10.10.0` |
| Browser dei test runtime | Chromium headless (desktop app) su `http://localhost:8080` |
| Commit verificato | `a9b959f` su `improvements/tecniche-esempi-quickwin` |
| Base | `aeac4e1` (`main`) |

---

## 1. Controlli statici

| # | Comando | Output reale | Esito |
|---|---|---|---|
| 1 | `npx tsc --noEmit -p tsconfig.app.json` | `TSC_EXIT=0` (nessuna diagnostica) | ✅ |
| 2 | `pnpm lint` | `✖ 2 problems (0 errors, 2 warnings)` · `LINT_EXIT=0` | ✅ |
| 3 | `pnpm install --frozen-lockfile --offline` | `Done in 751ms using pnpm v10.10.0` | ✅ lockfile in sync |
| 4 | `(Invoke-WebRequest http://localhost:8080/).StatusCode` | `200` | ✅ |
| 5 | grep `generatePromptText\|window.location.reload\|key={index}` in `src/components/*.tsx`, `src/lib/*.ts` | `0` occorrenze | ✅ |
| 6 | grep dipendenze rimosse in `pnpm-lock.yaml` | `recharts=0`, `@tanstack/react-query=0`, `react-hook-form=0`, `cmdk=0`, `date-fns=0`, `zod=0` | ✅ |
| 7 | `Get-ChildItem src/components/ui -Name \| Measure-Object` | `12` | ✅ (da 49) |
| 8 | `Test-Path dist` | `False` | ✅ nessun artefatto generato |

I 2 warning residui sono `react-refresh/only-export-components` su
`src/components/ui/badge.tsx:36` e `src/components/ui/button.tsx:56`: file shadcn
originali, che esportano anche costanti (`badgeVariants`, `buttonVariants`) accanto al
componente. Non sono errori e non sono stati introdotti da queste modifiche.

---

## 2. Non-regressione dell'output del prompt

Metodo: cattura del prompt con form vuoto **prima** del refactor che ha estratto
`buildPrompt`, poi confronto carattere per carattere dopo il refactor.

| Misura | Prima | Dopo |
|---|---|---|
| Lunghezza | 564 caratteri | 564 caratteri |
| Confronto stringa | — | `equal: true` |
| Token spuri (`undefined`, `[object Object]`, `null`, `NaN`) | 0 | 0 |

Verifica estesa con un template reale ("Email Marketing") applicato dallo step 1:

| Sezione attesa | Presente |
|---|---|
| DEFINIZIONE DEL RUOLO | ✅ |
| CONTESTO OPERATIVO | ✅ |
| FORMATO DELLA RISPOSTA | ✅ |
| STILE E TONO | ✅ |
| TECNICHE E ISTRUZIONI OPERATIVE | ✅ |
| CHECKLIST DI VERIFICA FINALE | ✅ |
| COMPITO / VINCOLI / ESEMPI | assenti **correttamente** (campi non compilati dal template) |

Lunghezza con template: **1415** caratteri. Token spuri: `[]` (nessuno).
La nota runtime compare sulle tecniche multi-step:
`1. Usa gli esempi forniti come modello: …  2. Assumi il ruolo indicato …`.

---

## 3. Strutture del prompt (3 stili)

| Stile selezionato | Risultato osservato | Lunghezza |
|---|---|---|
| Testo (plain) | titoli in maiuscolo, `PARAMETRI TECNICI DEL MODELLO` in testa | 564 / 1415 |
| Delimitatori XML | inizia con `<prompt>`, contiene `<ruolo>`, `<tecniche>` | 1406 |
| Markdown | inizia con `# PROMPT COMPLETO`, contiene `## Definizione del ruolo` | 1441 |

Selettore raggiungibile e attivo (`aria-pressed`), cambio stile riflesso
immediatamente in anteprima. Errori console dopo i cambi: **0**.

---

## 4. Bozza automatica (autosave + ripristino)

| Passo | Azione | Risultato reale |
|---|---|---|
| 1 | form vuoto al primo caricamento | nessun banner bozza (corretto: non si salva un form vuoto) |
| 2 | digitato ruolo `analista finanziario senior` | banner: **"Bozza salvata automaticamente alle 23:20"**; `localStorage["promptGeneratorDraft.v1"]` presente |
| 3 | `reload` | step `Passo 1 di 9`, campo ruolo = `analista finanziario senior`, banner presente |
| 4 | avanzato a step 3, poi `reload` | step ripristinato: **`Passo 3 di 9`** |
| 5 | "Scarta bozza" / reset confermato | `localStorage["promptGeneratorDraft.v1"]` = `null` |

Nota: al ripristino sullo step 3 il campo `#role` non è nel DOM (step 1 non
renderizzato), quindi la lettura del ruolo dà `null`: è il comportamento atteso, non
una perdita di dati (il valore ricompare tornando allo step 1).

---

## 5. Libreria prompt

| Azione | Risultato |
|---|---|
| "Salva nella Libreria" sullo step 9 | contatore aggiornato a **`Prompt Salvati: 1`** senza ricaricare la pagina |
| "Visualizza Libreria" | intestazione **`Libreria Prompt (1)`** |
| click sul cestino | dialog con titolo **"Eliminare questo prompt?"** e il nome del prompt |
| "Elimina" | **`Libreria Prompt (0)`** + messaggio "Nessun prompt salvato ancora" |

---

## 6. Reset ("Ricomincia")

| Azione | Risultato |
|---|---|
| "🔄 Ricomincia" | dialog **"Ricominciare da zero?"** |
| "Annulla" | resta su `Passo 9 di 9`, dati intatti |
| "Sì, ricomincia" | `Passo 1 di 9`, ruolo vuoto, banner bozza assente, `localStorage` draft = `null` |

Nessun `window.location.reload()` nel codice (grep = 0 occorrenze).

---

## 7. Condivisione annullata (quick win 6)

| Verifica | Esito |
|---|---|
| Codice: `AbortError` intercettato e `return` prima del fallback | ✅ `src/components/ExportOptions.tsx:154` |
| `tsc` / `eslint` sul ramo modificato | ✅ 0 errori |
| `typeof navigator.share` nel browser di test | `"undefined"` |
| `window.isSecureContext` | `true` |
| Percorso esercitabile a runtime | **solo fallback copia** (la Web Share API non esiste nel browser di test) |

Conclusione onesta: la logica è verificata staticamente; il ramo nativo non è
eseguibile in questo ambiente. Vedi `docs/IMPLEMENTAZIONI.md` §5.6 per il dettaglio e
per il debito residuo (`instanceof Error` → `error?.name`).

---

## 8. Coerenza del filesystem e del repository

| Controllo | Output reale |
|---|---|
| File eliminati vs `aeac4e1` | **41** (`37` in `src/components/ui` + `Footer.tsx` + `App.css` + `hooks/use-toast.ts` + `hooks/use-mobile.tsx`) |
| Riferimenti residui ai file eliminati | **0** |
| File aggiunti | `src/data/techniques.ts`, `src/lib/clipboard.ts`, `src/lib/draft.ts`, `src/lib/prompt.ts` |
| File modificati | 15 |
| Dipendenze | 49 → 18: **31 rimosse**, **0 aggiunte** |
| `git status` prima del commit | 4 file `??`, nessun `dist/` |
| Commit | `a9b959f` — *Improve prompting techniques, prompt structure and wizard UX* |
| Working tree dopo il commit | pulito (`DIRTY=0`) |

---

## 9. Verifica dell'export (patch e bundle)

Eseguita su un clone temporaneo del repo, ripartendo dalla base dichiarata:

| Comando | Output reale |
|---|---|
| `git clone <repo> $tmp && git checkout aeac4e1` | `BASE=aeac4e1` |
| `git apply --check 0001-*.patch` | `PATCH_CHECK_EXIT=0` |
| `git fetch <bundle> improvements:from-bundle` | `FETCH_EXIT=0` |
| `git log --oneline -1 from-bundle` | `a9b959f Improve prompting techniques, prompt structure and wizard UX` |
| `git diff --stat aeac4e1 from-bundle` | `60 files changed, 5023 insertions(+), 9531 deletions(-)` |
| `git bundle verify` | `is okay` |
| Pulizia temp | `TMP_CLEANED=True` |

---

## 10. Verifiche indipendenti

| Ruolo | Esito | Note |
|---|---|---|
| **Tester** (subagent, 12 check) | **PASS** | primo tentativo non valido: ha risposto `NON ESEGUITO` su tutti i punti senza eseguire comandi; rilanciato con comandi espliciti e criteri misurabili, tutti i 12 check PASS |
| **Auditor** (subagent, gate finale) | **APPROVED** | ha segnalato 3 difetti risultato **falsi**, verificati da misure dirette: (a) "lockfile non aggiornato" → 0 occorrenze delle dipendenze rimosse; (b) "porta Docker sbagliata" → `8080:80` è corretto (host 8080 → container 80); (c) "`BrowserRouter` non usato" → è usato, `src/App.tsx:7-13` |

Affidabilità dei subagent: un tester ha in precedenza prodotto un hash di commit e
verdetti non reali, quindi **ogni affermazione dei subagent è stata ricontrollata con
comandi diretti** dell'orchestratore; in questo documento compaiono solo misure
proprie.

---

## 11. Riproduzione della verifica

```powershell
cd <repo>
npx tsc --noEmit -p tsconfig.app.json      # atteso: exit 0
pnpm lint                                   # atteso: 0 errori, 2 warning
pnpm install --frozen-lockfile --offline    # atteso: "Lockfile is up to date"
(Invoke-WebRequest http://localhost:8080/ -UseBasicParsing).StatusCode   # atteso: 200
Test-Path dist                              # atteso: False
```

Test funzionali in browser: seguire la checklist di `docs/IMPLEMENTAZIONI.md` §8
(bozza, ripristino step, cambio struttura, libreria, eliminazione con conferma,
reset).
