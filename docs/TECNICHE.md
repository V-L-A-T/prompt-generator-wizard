# Tecniche avanzate di prompting

Guida di riferimento per le **19 tecniche** incluse nel wizard
(`src/data/techniques.ts`). Per ognuna: cosa fa, quando usarla, il frammento
esatto iniettato nel prompt, un esempio d'uso, le combinazioni consigliate e le
trappole da evitare.

---

## 1. Come le tecniche finiscono dentro il prompt

Non sono etichette decorative: ogni tecnica porta un **frammento di istruzione**
(`fragment`) che viene numerato e inserito nella sezione
`Tecniche e istruzioni operative` (`src/lib/prompt.ts:85-101`).

```ts
const instructions = selectedTechniques.map((technique, index) => {
  const runtimeNote = technique.requiresRuntime
    ? " (nota: richiede più esecuzioni; qui emulata)"
    : "";
  return `${index + 1}. ${technique.fragment}${runtimeNote}`;
});
```

Conseguenze pratiche:

- Le istruzioni sono **imperative e verificabili**, non descrittive: "Ragiona passo
  dopo passo…" invece di "Usa la tecnica Chain-of-Thought".
- L'ordine è quello di selezione nel wizard.
- Le tre tecniche `requiresRuntime` portano una nota esplicita: il prompt **non
  finge** di eseguire ciò che richiede più chiamate al modello.
- La sezione è omessa se non è selezionata alcuna tecnica: nessun titolo vuoto.

Modello dati completo:

```ts
export interface Technique {
  id: string;                  // identificatore stabile (usato in localStorage)
  label: string;
  category: "reasoning" | "structure" | "quality" | "runtime";
  description: string;         // cosa fa
  useCase: string;             // quando usarla
  fragment: string;            // istruzione iniettata nel prompt
  requiresRuntime: boolean;    // richiede più chiamate al modello
  runtimeNote?: string;
  tip?: string;                // suggerimento d'uso mostrato nella card
  combinesWith?: string[];     // tecniche complementari
}
```

---

## 2. Mappa di scelta rapida

| Se il compito… | Tecniche da selezionare |
|---|---|
| richiede un ragionamento tracciabile | Chain-of-Thought + Chain-of-Verification |
| è una procedura da seguire | Step-by-Step + Plan-and-Solve |
| è nuovo e ambiguo | Step-back + Chain-of-Thought |
| ha molte parti di difficoltà diversa | Least-to-Most + Plan-and-Solve |
| deve replicare uno stile preciso | Few-Shot + Role-Playing |
| è un output per un programma | Output JSON strutturato + Guardrail e divieti espliciti |
| riguarda fatti e dati sensibili | Grounding anti-allucinazione + Chain-of-Verification |
| deve citare fonti esterne | Retrieval Augmented + Generated Knowledge |
| ha un pubblico non tecnico | Calibrazione sull'audience + Complexity-Based |
| è una decisione critica | Self-Consistency + Tree of Thoughts (multi-step) |

---

## 3. Ragionamento (6 tecniche)

### 3.1 Chain-of-Thought

**Cosa fa** — Rende espliciti i passaggi intermedi prima della risposta finale.
È la tecnica che riduce i "salti logici": se il modello deve mostrare come arriva
alla conclusione, gli errori diventano visibili e correggibili.

**Quando usarla** — Problemi logici, matematici, decisioni con più criteri.
Sconsigliata quando serve *solo* il risultato: allunga la risposta e, con modelli
piccoli, può produrre ragionamenti plausibili ma sbagliati.

**Frammento iniettato**

> Ragiona passo dopo passo: esplicita i passaggi intermedi prima della risposta finale.

**Esempio**

```
… Compito principale: valutare se conviene rinnovare il contratto di manutenzione.
Ragiona passo dopo passo: esplicita i passaggi intermedi prima della risposta finale.
```

**Combina con** — Step-by-Step, Chain-of-Verification.
**Attenzione** — Con output destinati a un programma, il ragionamento testuale
sporco va escluso: in quel caso preferisci Output JSON strutturato.

---

### 3.2 Step-by-Step

**Cosa fa** — Impone una sequenza numerata e la esegue in ordine, mostrando il
risultato di ogni passaggio.

**Quando usarla** — Tutorial, procedure operative, onboarding, troubleshooting:
tutti i casi in cui l'ordine è parte del valore.

**Frammento iniettato**

> Suddividi il compito in passaggi numerati e seguili in ordine, mostrando il risultato di ciascun passaggio.

**Esempio**

```
… Compito principale: guidare il reset di un dispositivo.
Suddividi il compito in passaggi numerati e seguili in ordine, mostrando il risultato di ciascun passaggio.
```

**Combina con** — Chain-of-Thought, Plan-and-Solve.
**Attenzione** — "Numerato" non significa verificato: se i passaggi devono essere
controllati, aggiungi Plan-and-Solve o Chain-of-Verification.

---

### 3.3 Step-back

**Cosa fa** — Prima formula il **principio generale** che governa il problema,
poi lo applica al caso concreto. È l'opposto dell'improvvisazione: inquadra, poi
scende nel dettaglio.

**Quando usarla** — Problemi nuovi, ambigui o mal formulati, dove il rischio è
applicare la soluzione sbagliata perché la domanda è stata letta male.

**Frammento iniettato**

> Prima di risolvere, formula il principio generale che governa il problema e poi applicalo al caso specifico.

**Esempio**

```
… Compito principale: definire i criteri di scelta di un database per un caso inusuale.
Prima di risolvere, formula il principio generale che governa il problema e poi applicalo al caso specifico.
```

**Combina con** — Chain-of-Thought, Least-to-Most.
**Attenzione** — Il principio generale può essere ovvio: se lo è, la risposta guadagna
struttura ma non contenuto. Utile soprattutto in fase di analisi.

---

### 3.4 Least-to-Most

**Cosa fa** — Ordina i sotto-problemi dal più semplice al più complesso e li risolve
riusando i risultati precedenti. Ogni passo poggia sul precedente.

**Quando usarla** — Problemi scomponibili in parti con difficoltà crescente: piani
di migrazione, analisi di bilancio, refactoring in più fasi.

**Frammento iniettato**

> Ordina i sotto-problemi dal più semplice al più complesso e risolvili in quest'ordine riusando i risultati precedenti.

**Esempio**

```
… Compito principale: pianificare la migrazione di 12 servizi.
Ordina i sotto-problemi dal più semplice al più complesso e risolvili in quest'ordine riusando i risultati precedenti.
```

**Combina con** — Plan-and-Solve, Step-by-Step.
**Attenzione** — Se l'ordine non è dichiarato, il modello "salta" i passaggi semplici:
specifica i sotto-problemi nel contesto o nel compito.

---

### 3.5 Plan-and-Solve

**Cosa fa** — Tre fasi esplicite: piano numerato → esecuzione → verifica rispetto
al piano. Aggiunge il controllo finale che manca a un semplice elenco puntato.

**Quando usarla** — Compiti multi-fase con criteri di successo verificabili.

**Frammento iniettato**

> Scrivi un piano numerato, eseguilo in sequenza, poi verifica il risultato rispetto al piano.

**Esempio**

```
… Compito principale: produrre un report trimestrale in 4 sezioni.
Scrivi un piano numerato, eseguilo in sequenza, poi verifica il risultato rispetto al piano.
```

**Combina con** — Least-to-Most, Self-Refine.
**Attenzione** — Senza la fase di verifica il piano diventa decorativo; non rimuoverla
per "accorciare" il prompt.

---

### 3.6 Complexity-Based

**Cosa fa** — Chiede al modello di valutare la difficoltà del compito e di calibrare
profondità e dettaglio. Evita sia la risposta telegrafica su un problema complesso,
sia il trattato su una domanda banale.

**Quando usarla** — Compiti di difficoltà variabile o richieste eterogenee che
arrivano dallo stesso prompt.

**Frammento iniettato**

> Valuta la complessità del compito e calibra profondità e dettaglio della risposta di conseguenza.

**Esempio**

```
… Compito principale: rispondere a domande di supporto di difficoltà variabile.
Valuta la complessità del compito e calibra profondità e dettaglio della risposta di conseguenza.
```

**Combina con** — Calibrazione sull'audience, Least-to-Most.
**Attenzione** — "Complessità" è un giudizio del modello: dichiarare il livello atteso
nel contesto rende la calibrazione più prevedibile.

---

## 4. Struttura (4 tecniche)

### 4.1 Few-Shot

**Cosa fa** — Fornisce esempi input/output e chiede di imitarne struttura, stile e
livello di dettaglio. È il modo più efficace per fissare un formato difficile da
descrivere a parole.

**Quando usarla** — Output con uno stile riconoscibile: email, schede prodotto,
verbali, risposte di supporto.

**Frammento iniettato**

> Usa gli esempi forniti come modello: imita struttura, stile e livello di dettaglio senza copiarne il contenuto.

**Esempio** (step 7 del wizard: 1 coppia input/output)

```
Esempio di input: "Cliente chiede rimborso per ordine danneggiato"
Esempio di output atteso: "Gentile cliente, abbiamo aperto la pratica RMA-… "
```

**Combina con** — Role-Playing, Output JSON strutturato.
**Attenzione** — 2-3 esempi ben scelti battono 10 esempi casuali; esempi incoerenti
tra loro insegnano l'incoerenza.

---

### 4.2 Zero-Shot

**Cosa fa** — Chiede la risposta basandosi solo sulle istruzioni, senza esempi e
senza assumere contesti non dichiarati.

**Quando usarla** — Compiti generali, quando non hai esempi rappresentativi o quando
gli esempi rischiano di "incanalare" troppo la risposta.

**Frammento iniettato**

> Esegui il compito basandoti esclusivamente sulle istruzioni fornite, senza assumere esempi o contesti non indicati.

**Esempio**

```
… Compito principale: spiegare la differenza tra due concetti.
Esegui il compito basandoti esclusivamente sulle istruzioni fornite, senza assumere esempi o contesti non indicati.
```

**Combina con** — Guardrail e divieti espliciti, Step-by-Step.
**Attenzione** — È la tecnica più fragile: se il risultato è troppo generico, il
problema è nelle istruzioni, non nella tecnica.

---

### 4.3 Role-Playing

**Cosa fa** — Il modello assume un ruolo e mantiene coerentemente competenze,
lessico e prospettiva. Il ruolo è già nello step 1 (`Sei un/una …`); questa tecnica
lo rende un vincolo operativo.

**Quando usarla** — Pareri esperti, consulenze, revisioni critiche, simulazioni di
interlocutore.

**Frammento iniettato**

> Assumi il ruolo indicato e rispondi mantenendo coerentemente competenze, lessico e prospettiva di quel ruolo.

**Esempio**

```
… Definizione del ruolo: Sei un/una revisore contabile senior …
Assumi il ruolo indicato e rispondi mantenendo coerentemente competenze, lessico e prospettiva di quel ruolo.
```

**Combina con** — Calibrazione sull'audience, Few-Shot.
**Attenzione** — Un ruolo vago ("esperto") non vincola nulla. Servono dominio e
livello di esperienza.

---

### 4.4 Output JSON strutturato

**Cosa fa** — Impone un output JSON valido, senza testo fuori dal JSON.

**Quando usarla** — Integrazioni software, pipeline dati, output che verranno
parsati.

**Frammento iniettato**

> Restituisci esclusivamente JSON valido conforme allo schema indicato, senza testo fuori dal JSON.

**Esempio**

```
… Formato della risposta: JSON
… Elementi obbligatori: schema {"cliente": string, "importo": number, "motivo": string}
Restituisci esclusivamente JSON valido conforme allo schema indicato, senza testo fuori dal JSON.
```

**Combina con** — Guardrail e divieti espliciti, Few-Shot.
**Attenzione** — Senza schema il JSON è valido ma imprevedibile: metti lo schema in
"Elementi da includere obbligatoriamente".

---

## 5. Qualità (6 tecniche)

### 5.1 Self-Refine

**Cosa fa** — Bozza → critica dei difetti rispetto ai requisiti → riscrittura finale.

**Quando usarla** — Testi dove la prima stesura non basta: documenti lunghi, lettere
delicate, specifiche tecniche.

**Frammento iniettato**

> Produci una bozza, criticane i difetti rispetto ai requisiti, poi riscrivi la versione finale.

**Esempio**

```
… Compito principale: redigere una risposta formale a un reclamo.
Produci una bozza, criticane i difetti rispetto ai requisiti, poi riscrivi la versione finale.
```

**Combina con** — Chain-of-Verification, Guardrail e divieti espliciti.
**Attenzione** — Su risposte brevi aggiunge soprattutto latenza.

---

### 5.2 Chain-of-Verification

**Cosa fa** — Elenca i fatti su cui si basa la risposta, verifica ciascuno, corregge
ciò che non è supportato e solo allora risponde.

**Quando usarla** — Risposte fattuali, numeri, nomi, date, riferimenti normativi.

**Frammento iniettato**

> Elenca i fatti su cui si basa la risposta, verifica ciascuno, correggi ciò che non è supportato, poi rispondi.

**Esempio**

```
… Compito principale: riassumere i vincoli di un bando.
Elenca i fatti su cui si basa la risposta, verifica ciascuno, correggi ciò che non è supportato, poi rispondi.
```

**Combina con** — Grounding anti-allucinazione, Self-Refine.
**Attenzione** — La verifica è interna al modello: non sostituisce una fonte esterna.
Abbinala a Retrieval Augmented quando i dati devono essere aggiornati.

---

### 5.3 Generated Knowledge

**Cosa fa** — Prima di rispondere, il modello elenca le conoscenze rilevanti e le usa
come base. Rende esplicite le premesse, che altrimenti restano implicite e non
contestabili.

**Quando usarla** — Ricerca, analisi, contenuti informativi in cui le premesse
contano.

**Frammento iniettato**

> Prima di rispondere, elenca le conoscenze rilevanti sull'argomento e usale come base per la risposta.

**Esempio**

```
… Compito principale: confrontare due approcci di caching.
Prima di rispondere, elenca le conoscenze rilevanti sull'argomento e usale come base per la risposta.
```

**Combina con** — Retrieval Augmented, Chain-of-Verification.
**Attenzione** — L'elenco può contenere presupposti errati: controllalo prima di
fidarti della risposta che ne deriva.

---

### 5.4 Grounding anti-allucinazione

**Cosa fa** — Vincola ogni affermazione a qualcosa di verificabile e impone di
dichiarare i vuoti invece di riempirli.

**Quando usarla** — Dati incerti, incompleti o sensibili; ogni volta che un dato
inventato costerebbe più di un "non disponibile".

**Frammento iniettato**

> Ogni affermazione deve essere verificabile; se un dato manca o non sei sicuro scrivi 'non disponibile' invece di inventarlo.

**Esempio**

```
… Compito principale: riassumere i dati di vendita forniti.
Ogni affermazione deve essere verificabile; se un dato manca o non sei sicuro scrivi 'non disponibile' invece di inventarlo.
```

**Combina con** — Chain-of-Verification, Retrieval Augmented.
**Attenzione** — La stessa regola è già nelle *Istruzioni finali* di ogni prompt
(`src/lib/prompt.ts:129`): senza dati disponibili, questa tecnica rende il vincolo
più esplicito ma non crea informazione.

---

### 5.5 Guardrail e divieti espliciti

**Cosa fa** — Trasforma i divieti in istruzioni operative: nessuna sezione non
richiesta, nessun disclaimer, nessun contenuto extra.

**Quando usarla** — Contenuti regolamentati, vincoli di brand, output che verranno
usati così come sono.

**Frammento iniettato**

> Rispetta i divieti espliciti: nessuna sezione, disclaimer o contenuto non richiesto.

**Esempio**

```
… Evita assolutamente: emoji, superlativi, promesse di risultato, riferimenti a prezzi.
Rispetta i divieti espliciti: nessuna sezione, disclaimer o contenuto non richiesto.
```

**Combina con** — Output JSON strutturato, Self-Refine.
**Attenzione** — I divieti devono essere verificabili ("niente emoji" sì, "tono
professionale" no: quello è lo stile).

---

### 5.6 Calibrazione sull'audience

**Cosa fa** — Adatta lessico e profondità al destinatario dichiarato nel contesto.

**Quando usarla** — Pubblici con competenze molto diverse: cliente finale vs team
tecnico, direzione vs operatività.

**Frammento iniettato**

> Calibra lessico e profondità sul livello di competenza del destinatario indicato nel contesto.

**Esempio**

```
… Contesto operativo: documento per il consiglio di amministrazione, nessuna competenza tecnica.
Calibra lessico e profondità sul livello di competenza del destinatario indicato nel contesto.
```

**Combina con** — Role-Playing, Complexity-Based.
**Attenzione** — Se il destinatario non è nel contesto, la tecnica non ha appigli:
scrivilo esplicitamente.

---

## 6. Multi-step (3 tecniche, `requiresRuntime: true`)

Queste tecniche, per funzionare davvero, richiedono **più chiamate al modello** o
strumenti esterni. Il wizard le include perché il prompt è comunque utile, ma
aggiunge una nota che impedisce di scambiarle per un'esecuzione reale.

### 6.1 Self-Consistency

**Cosa fa** — Genera più ragionamenti indipendenti e sceglie la risposta su cui
converge la maggioranza. Riduce la varianza su compiti critici.

**Quando usarla** — Decisioni dove l'accuratezza conta più del costo.

**Frammento iniettato**

> Genera mentalmente più ragionamenti alternativi, confrontali e fornisci la risposta su cui converge la maggioranza. (nota: richiede più esecuzioni; qui emulata)

**Perché è multi-step** — Nel prompt reale serve campionare N volte
(`temperature > 0`) e votare. In una sola risposta il modello può solo *descrivere*
di averlo fatto: l'emulazione è dichiarata, non simulata.

**Combina con** — Chain-of-Verification, Grounding anti-allucinazione.

---

### 6.2 Tree of Thoughts

**Cosa fa** — Esplora più linee di ragionamento, valuta pro e contro di ciascuna e
sceglie la più solida.

**Quando usarla** — Pianificazione strategica, problem solving con più alternative
plausibili.

**Frammento iniettato**

> Esplora almeno due linee di ragionamento alternative, valuta i pro e i contro di ciascuna e scegli la più solida. (nota: richiede più esecuzioni; qui emulata)

**Perché è multi-step** — L'esplorazione reale richiede rami separati e una ricerca
(anche solo best-first) sui risultati. In un solo passaggio si ottiene una procedura
descritta, non esplorata.

**Combina con** — Plan-and-Solve, Self-Refine.

---

### 6.3 Retrieval Augmented

**Cosa fa** — Ancora la risposta a fonti fornite, chiedendo di citare la provenienza
di ogni informazione.

**Quando usarla** — Informazioni aggiornate, normative, documentazione interna.

**Frammento iniettato**

> Basa la risposta sulle fonti fornite o disponibili e cita esplicitamente da dove proviene ogni informazione. (nota: richiede più esecuzioni; qui emulata)

**Perché è multi-step** — Senza un indice documentale o un accesso a fonti, resta un
invito a citare. Funziona davvero se incolli i documenti nel contesto o colleghi un
sistema di retrieval.

**Combina con** — Grounding anti-allucinazione, Generated Knowledge.

---

## 7. Combinazioni consigliate

Le stesse mostrate nello step 6:

| Scenario | Combinazione | Perché |
|---|---|---|
| Problemi complessi | Step-back + Chain-of-Thought | prima il principio, poi il ragionamento tracciato |
| Compiti lunghi | Least-to-Most + Plan-and-Solve | scomposizione ordinata e verifica finale |
| Massima accuratezza | Chain-of-Verification + Self-Refine | verifica dei fatti e riscrittura |
| Output per software | Output JSON strutturato + Guardrail e divieti espliciti | formato rigido e niente testo extra |
| Dati incerti o fonti esterne | Grounding anti-allucinazione + Retrieval Augmented | vincolo di verificabilità + fonti |
| Contenuti creativi | Few-Shot + Role-Playing | stile per imitazione + prospettiva |

Regola pratica: **massimo 3 tecniche per prompt**. Ogni frammento in più è
un'istruzione in più che compete con le altre; oltre tre, le tecniche iniziano a
neutralizzarsi.

---

## 8. Errori comuni

| Errore | Effetto | Correzione |
|---|---|---|
| Accumulare tecniche "per sicurezza" | istruzioni contraddittorie, risposte più lente e meno prevedibili | 2-3 tecniche scelte per il compito |
| Usare Chain-of-Thought per output JSON | il ragionamento finisce dentro o attorno al JSON | Chain-of-Thought solo se il ragionamento è il prodotto; altrimenti Output JSON strutturato + Guardrail |
| Chiedere Self-Consistency in una sola chiamata | il modello dice di aver confrontato, ma non l'ha fatto | usa la tecnica in una pipeline con più campionamenti |
| Divieti formulati come preferenze | vengono ignorati | divieti espliciti e verificabili |
| Esempi few-shot incoerenti | il modello imita l'incoerenza | 2-3 esempi coerenti tra loro |
| Nessun destinatario dichiarato | lessico casuale | scrivi chi legge nel contesto + Calibrazione sull'audience |
| Tecniche multi-step senza nota | aspettative sbagliate | la nota runtime è già iniettata: non rimuoverla |

---

## 9. Aggiungere una nuova tecnica

1. Apri `src/data/techniques.ts`.
2. Aggiungi una voce a `TECHNIQUES`:

```ts
{
  id: "Nome-Technica",              // stabile: finisce in localStorage
  label: "Nome Technica",
  category: "reasoning",            // reasoning | structure | quality | runtime
  description: "Cosa fa, in una riga.",
  useCase: "Quando usarla.",
  fragment: "Istruzione imperativa che verrà iniettata nel prompt.",
  requiresRuntime: false,           // true solo se serve più di una chiamata
  tip: "Suggerimento d'uso mostrato nella card.",
  combinesWith: ["Chain-of-Thought"],
}
```

3. Il wizard la mostra automaticamente nello step 6, raggruppata per categoria.
4. Verifica: `pnpm typecheck`, poi selezionala nello step 6 e controlla che compaia
   numerata nella sezione `TECNICHE E ISTRUZIONI OPERATIVE` dell'anteprima.
5. Non rinominare `id` esistenti: romperebbe i prompt salvati in `localStorage`
   (`getTechnique` ignora gli id sconosciuti, quindi la tecnica sparirebbe in
   silenzio).

---

## 10. Riferimenti nel codice

| File | Contenuto |
|---|---|
| `src/data/techniques.ts` | le 19 tecniche, categorie, `getTechnique` |
| `src/lib/prompt.ts:85-101` | iniezione dei frammenti e nota runtime |
| `src/components/PromptGeneratorWizard.tsx` (step 6) | raggruppamento, card con `tip` e "Combina con", avviso multi-step |
| `src/components/PromptGeneratorWizard.tsx` (step 6, in fondo) | box "Combinazioni Efficaci" |
| `docs/IMPLEMENTAZIONI.md` §2 | sintesi delle scelte di catalogo |
| `docs/TEST-REPORT.md` | verifiche runtime su tecniche e strutture |
