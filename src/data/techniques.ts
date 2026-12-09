export type TechniqueCategory = "reasoning" | "structure" | "quality" | "runtime";

export interface Technique {
  id: string;
  label: string;
  category: TechniqueCategory;
  description: string;
  useCase: string;
  fragment: string;
  requiresRuntime: boolean;
  runtimeNote?: string;
  tip?: string;
  combinesWith?: string[];
}

export const TECHNIQUE_CATEGORY_LABELS: Record<TechniqueCategory, string> = {
  reasoning: "Ragionamento",
  structure: "Struttura",
  quality: "Qualità",
  runtime: "Multi-step",
};

export const TECHNIQUE_CATEGORY_ORDER: TechniqueCategory[] = [
  "reasoning",
  "structure",
  "quality",
  "runtime",
];

export const TECHNIQUES: Technique[] = [
  {
    id: "Chain-of-Thought",
    label: "Chain-of-Thought",
    category: "reasoning",
    description: "Rende espliciti i passaggi di ragionamento prima della risposta.",
    useCase: "Problemi logici, matematici e decisioni complesse.",
    fragment: "Ragiona passo dopo passo: esplicita i passaggi intermedi prima della risposta finale.",
    requiresRuntime: false,
    tip: "Usala quando vuoi vedere il ragionamento e ridurre salti logici, ma evita se ti serve solo la risposta finale.",
    combinesWith: ["Step-by-Step", "Chain-of-Verification"],
  },
  {
    id: "Few-Shot",
    label: "Few-Shot",
    category: "structure",
    description: "Guida il modello con esempi input/output nel formato desiderato.",
    useCase: "Stili e formati specifici difficili da descrivere a parole.",
    fragment:
      "Usa gli esempi forniti come modello: imita struttura, stile e livello di dettaglio senza copiarne il contenuto.",
    requiresRuntime: false,
    tip: "Aggiungi 2-3 esempi rappresentativi: bastano pochi casi ben scelti per fissare formato e stile.",
    combinesWith: ["Role-Playing", "Output JSON strutturato"],
  },
  {
    id: "Zero-Shot",
    label: "Zero-Shot",
    category: "structure",
    description: "Chiede la risposta basandosi solo sulle istruzioni, senza esempi.",
    useCase: "Compiti generali quando non ci sono esempi disponibili.",
    fragment:
      "Esegui il compito basandoti esclusivamente sulle istruzioni fornite, senza assumere esempi o contesti non indicati.",
    requiresRuntime: false,
    tip: "Parti da qui per compiti semplici e aggiungi vincoli espliciti prima di passare a esempi.",
    combinesWith: ["Guardrail e divieti espliciti", "Step-by-Step"],
  },
  {
    id: "Role-Playing",
    label: "Role-Playing",
    category: "structure",
    description: "Il modello assume esplicitamente un ruolo e una prospettiva.",
    useCase: "Consulenze, pareri esperti e punti di vista specialistici.",
    fragment:
      "Assumi il ruolo indicato e rispondi mantenendo coerentemente competenze, lessico e prospettiva di quel ruolo.",
    requiresRuntime: false,
    tip: "Specifica ruolo, livello di esperienza e prospettiva: più il ruolo è preciso, più la risposta resta coerente.",
    combinesWith: ["Calibrazione sull'audience", "Few-Shot"],
  },
  {
    id: "Self-Consistency",
    label: "Self-Consistency",
    category: "runtime",
    description: "Confronta più ragionamenti e sceglie la risposta più coerente.",
    useCase: "Compiti critici dove l'accuratezza conta più della velocità.",
    fragment:
      "Genera mentalmente più ragionamenti alternativi, confrontali e fornisci la risposta su cui converge la maggioranza.",
    requiresRuntime: true,
    runtimeNote:
      "Richiede più campionamenti e un voto di maggioranza; qui viene emulata in una sola risposta.",
    tip: "Riservala a decisioni critiche: costa più esecuzioni, quindi non usarla per compiti banali.",
    combinesWith: ["Chain-of-Verification", "Grounding anti-allucinazione"],
  },
  {
    id: "Generated Knowledge",
    label: "Generated Knowledge",
    category: "quality",
    description: "Recupera prima le conoscenze utili, poi le usa per rispondere.",
    useCase: "Ricerca, analisi e contenuti informativi.",
    fragment:
      "Prima di rispondere, elenca le conoscenze rilevanti sull'argomento e usale come base per la risposta.",
    requiresRuntime: false,
    tip: "Chiedi prima un elenco di conoscenze rilevanti e controlla che non contenga presupposti errati.",
    combinesWith: ["Retrieval Augmented", "Chain-of-Verification"],
  },
  {
    id: "Complexity-Based",
    label: "Complexity-Based",
    category: "reasoning",
    description: "Adatta la profondità della risposta alla complessità del compito.",
    useCase: "Compiti di difficoltà variabile e audience eterogenee.",
    fragment:
      "Valuta la complessità del compito e calibra profondità e dettaglio della risposta di conseguenza.",
    requiresRuntime: false,
    tip: "Dichiara il livello di difficoltà atteso così il modello calibra sintesi e dettaglio.",
    combinesWith: ["Calibrazione sull'audience", "Least-to-Most"],
  },
  {
    id: "Tree of Thoughts",
    label: "Tree of Thoughts",
    category: "runtime",
    description: "Esplora più linee di ragionamento e sceglie la migliore.",
    useCase: "Pianificazione strategica e problem solving creativo.",
    fragment:
      "Esplora almeno due linee di ragionamento alternative, valuta i pro e i contro di ciascuna e scegli la più solida.",
    requiresRuntime: true,
    runtimeNote:
      "Richiede l'esplorazione reale di più rami e una selezione; qui viene descritta come procedura in un solo passaggio.",
    tip: "Usala per scelte con più alternative; con una sola risposta il modello può solo descrivere i rami, non esplorarli davvero.",
    combinesWith: ["Plan-and-Solve", "Self-Refine"],
  },
  {
    id: "Retrieval Augmented",
    label: "Retrieval Augmented",
    category: "runtime",
    description: "Combina la conoscenza del modello con fonti esterne.",
    useCase: "Informazioni aggiornate o dati specifici di dominio.",
    fragment:
      "Basa la risposta sulle fonti fornite o disponibili e cita esplicitamente da dove proviene ogni informazione.",
    requiresRuntime: true,
    runtimeNote:
      "Richiede accesso a una fonte esterna o a un indice documentale; qui può solo invitare a citare le fonti disponibili.",
    tip: "Fornisci tu documenti o estratti: senza fonti disponibili la tecnica resta un semplice invito a citare.",
    combinesWith: ["Grounding anti-allucinazione", "Generated Knowledge"],
  },
  {
    id: "Step-by-Step",
    label: "Step-by-Step",
    category: "reasoning",
    description: "Suddivide il compito in passaggi sequenziali.",
    useCase: "Tutorial, procedure e processi complessi.",
    fragment:
      "Suddividi il compito in passaggi numerati e seguili in ordine, mostrando il risultato di ciascun passaggio.",
    requiresRuntime: false,
    tip: "Funziona bene per procedure e tutorial, dove ogni passaggio deve essere verificabile.",
    combinesWith: ["Chain-of-Thought", "Plan-and-Solve"],
  },
  {
    id: "Step-back",
    label: "Step-back",
    category: "reasoning",
    description: "Trova prima il principio generale, poi applicalo al caso.",
    useCase: "Problemi nuovi o ambigui che richiedono un inquadramento.",
    fragment:
      "Prima di risolvere, formula il principio generale che governa il problema e poi applicalo al caso specifico.",
    requiresRuntime: false,
    tip: "Usala quando il problema è nuovo o ambiguo: il principio generale evita soluzioni improvvisate.",
    combinesWith: ["Chain-of-Thought", "Least-to-Most"],
  },
  {
    id: "Least-to-Most",
    label: "Least-to-Most",
    category: "reasoning",
    description: "Risolve sotto-problemi dal più semplice al più complesso.",
    useCase: "Problemi articolati scomponibili in parti.",
    fragment:
      "Ordina i sotto-problemi dal più semplice al più complesso e risolvili in quest'ordine riusando i risultati precedenti.",
    requiresRuntime: false,
    tip: "Elenca prima i sotto-problemi e risolvili davvero in ordine, senza saltare i passaggi semplici.",
    combinesWith: ["Plan-and-Solve", "Step-by-Step"],
  },
  {
    id: "Plan-and-Solve",
    label: "Plan-and-Solve",
    category: "reasoning",
    description: "Pianifica, esegue e verifica rispetto al piano.",
    useCase: "Compiti multi-fase con criteri di successo.",
    fragment:
      "Scrivi un piano numerato, eseguilo in sequenza, poi verifica il risultato rispetto al piano.",
    requiresRuntime: false,
    tip: "Chiedi esplicitamente piano e verifica finale: senza il controllo il piano resta decorativo.",
    combinesWith: ["Least-to-Most", "Self-Refine"],
  },
  {
    id: "Self-Refine",
    label: "Self-Refine",
    category: "quality",
    description: "Bozza, critica e riscrittura finale.",
    useCase: "Contenuti dove la qualità della prima stesura non basta.",
    fragment:
      "Produci una bozza, criticane i difetti rispetto ai requisiti, poi riscrivi la versione finale.",
    requiresRuntime: false,
    tip: "Utile su testi lunghi; su risposte brevi la bozza critica aggiunge soprattutto latenza.",
    combinesWith: ["Chain-of-Verification", "Guardrail e divieti espliciti"],
  },
  {
    id: "Chain-of-Verification",
    label: "Chain-of-Verification",
    category: "quality",
    description: "Elenca e verifica i fatti prima di rispondere.",
    useCase: "Risposte fattuali e dati sensibili alla correttezza.",
    fragment:
      "Elenca i fatti su cui si basa la risposta, verifica ciascuno, correggi ciò che non è supportato, poi rispondi.",
    requiresRuntime: false,
    tip: "Usala quando i fatti contano più della velocità e accetta che la risposta sia più lunga.",
    combinesWith: ["Grounding anti-allucinazione", "Self-Refine"],
  },
  {
    id: "Output JSON strutturato",
    label: "Output JSON strutturato",
    category: "structure",
    description: "Impone un output JSON valido e conforme a uno schema.",
    useCase: "Integrazioni software e output machine-readable.",
    fragment:
      "Restituisci esclusivamente JSON valido conforme allo schema indicato, senza testo fuori dal JSON.",
    requiresRuntime: false,
    tip: "Definisci lo schema o un esempio di struttura: senza schema il JSON resta valido ma imprevedibile.",
    combinesWith: ["Guardrail e divieti espliciti", "Few-Shot"],
  },
  {
    id: "Guardrail e divieti espliciti",
    label: "Guardrail e divieti espliciti",
    category: "quality",
    description: "Rende operativi i divieti e i limiti dichiarati.",
    useCase: "Contenuti regolamentati o con vincoli di brand.",
    fragment:
      "Rispetta i divieti espliciti: nessuna sezione, disclaimer o contenuto non richiesto.",
    requiresRuntime: false,
    tip: "Scrivi i divieti in forma esplicita e verificabile, non come preferenze generiche.",
    combinesWith: ["Output JSON strutturato", "Self-Refine"],
  },
  {
    id: "Grounding anti-allucinazione",
    label: "Grounding anti-allucinazione",
    category: "quality",
    description: "Vincola le affermazioni a dati verificabili.",
    useCase: "Dati incerti o incompleti.",
    fragment:
      "Ogni affermazione deve essere verificabile; se un dato manca o non sei sicuro scrivi 'non disponibile' invece di inventarlo.",
    requiresRuntime: false,
    tip: "Abbinala a fonti concrete: senza dati disponibili il modello deve dichiarare i vuoti.",
    combinesWith: ["Chain-of-Verification", "Retrieval Augmented"],
  },
  {
    id: "Calibrazione sull'audience",
    label: "Calibrazione sull'audience",
    category: "quality",
    description: "Adatta lessico e profondità al destinatario.",
    useCase: "Pubblici con competenze molto diverse.",
    fragment:
      "Calibra lessico e profondità sul livello di competenza del destinatario indicato nel contesto.",
    requiresRuntime: false,
    tip: "Indica nel contesto chi legge e con quale competenza: lessico e profondità seguiranno.",
    combinesWith: ["Role-Playing", "Complexity-Based"],
  },
];

export const getTechnique = (id: string): Technique | undefined =>
  TECHNIQUES.find((technique) => technique.id === id);
