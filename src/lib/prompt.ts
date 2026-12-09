import { FormData } from "@/types/prompt";
import { getTechnique, type Technique } from "@/data/techniques";

/**
 * Costruisce il testo del prompt a partire dai dati del wizard.
 * Funzione pura: nessun accesso a stato React o al DOM.
 */
export const buildPrompt = (formData: FormData): string => {
  const sections: Array<{ tag: string; title: string; body: string }> = [];

  if (formData.role) {
    sections.push({
      tag: "ruolo",
      title: "Definizione del ruolo",
      body: `Sei un/una ${formData.role}. Questo ruolo definisce la tua expertise e il punto di vista da cui affronterai il compito.`,
    });
  }

  if (formData.context) {
    sections.push({
      tag: "contesto",
      title: "Contesto operativo",
      body: `L'attività si svolge nel seguente scenario: ${formData.context}. È importante che tu comprenda questo ambiente per fornire risposte pertinenti e contestualizzate.`,
    });
  }

  if (formData.task) {
    sections.push({
      tag: "compito",
      title: "Compito principale",
      body: `Il tuo compito specifico è: ${formData.task}. Concentrati su questo obiettivo principale e assicurati che ogni parte della tua risposta contribuisca al suo raggiungimento.`,
    });
  }

  if (formData.format.length > 0) {
    sections.push({
      tag: "formato",
      title: "Formato della risposta",
      body: `La tua risposta deve seguire questi formati:\n${formData.format.map((f, i) => `${i + 1}. ${f}`).join("\n")}`,
    });
  }

  if (formData.style.length > 0 || formData.tone.length > 0) {
    const styleAndTone = [
      ...formData.style.map((s) => `- Stile: ${s}`),
      ...formData.tone.map((t) => `- Linguaggio: ${t}`),
    ].join("\n");
    sections.push({
      tag: "stile_e_tono",
      title: "Stile e tono",
      body: `Adotta le seguenti caratteristiche stilistiche:\n${styleAndTone}`,
    });
  }

  const constraints = [
    formData.length ? `Lunghezza richiesta: ${formData.length}` : "",
    formData.mustInclude
      ? `Elementi da includere obbligatoriamente: ${formData.mustInclude}`
      : "",
    formData.avoid ? `Evita assolutamente: ${formData.avoid}` : "",
    formData.consider ? `Tieni presente che: ${formData.consider}` : "",
  ].filter(Boolean);

  if (constraints.length > 0) {
    sections.push({
      tag: "vincoli",
      title: "Vincoli e requisiti specifici",
      body: constraints.join("\n"),
    });
  }

  const parameters = [
    `Temperature impostata a ${formData.temperature}`,
    `Lunghezza massima: ${formData.maxTokens} token`,
    formData.topP !== 1 ? `Top P: ${formData.topP}` : "",
    formData.stopSequences ? `Sequenze di stop: ${formData.stopSequences}` : "",
  ].filter(Boolean);

  sections.push({
    tag: "parametri",
    title: "Parametri tecnici del modello",
    body: parameters.join("\n"),
  });

  const selectedTechniques = formData.techniques
    .map((id) => getTechnique(id))
    .filter((technique): technique is Technique => Boolean(technique));

  if (selectedTechniques.length > 0) {
    const instructions = selectedTechniques.map((technique, index) => {
      const runtimeNote = technique.requiresRuntime
        ? " (nota: richiede più esecuzioni; qui emulata)"
        : "";
      return `${index + 1}. ${technique.fragment}${runtimeNote}`;
    });
    sections.push({
      tag: "tecniche",
      title: "Tecniche e istruzioni operative",
      body: instructions.join("\n"),
    });
  }

  const examples = [
    formData.exampleInput ? `Esempio di input: ${formData.exampleInput}` : "",
    formData.exampleOutput ? `Esempio di output atteso: ${formData.exampleOutput}` : "",
  ].filter(Boolean);

  if (examples.length > 0) {
    sections.push({
      tag: "esempi",
      title: "Esempi di riferimento",
      body: examples.join("\n"),
    });
  }

  if (formData.verificationChecks.length > 0) {
    sections.push({
      tag: "verifica",
      title: "Checklist di verifica finale",
      body: `Prima di fornire la tua risposta, verifica che:\n${formData.verificationChecks
        .map((check) => `- ${check}`)
        .join("\n")}`,
    });
  }

  sections.push({
    tag: "istruzioni_finali",
    title: "Istruzioni finali",
    body: "Ora procedi con il compito richiesto, tenendo conto di tutte le indicazioni fornite.\nSe un'informazione non è disponibile o non sei sicuro, dichiaralo esplicitamente invece di inventarla.",
  });

  const style = formData.promptStyle ?? "plain";
  const intro = "PROMPT COMPLETO PER INTELLIGENZA ARTIFICIALE";

  if (style === "xml") {
    return `<prompt>\n${sections
      .map((section) => `<${section.tag}>\n${section.body}\n</${section.tag}>`)
      .join("\n\n")}\n</prompt>`;
  }

  if (style === "markdown") {
    return `# ${intro}\n\n${sections
      .map((section) => `## ${section.title}\n${section.body}`)
      .join("\n\n")}`;
  }

  return `${intro}\n\n${sections
    .map((section) => `${section.title.toUpperCase()}\n${section.body}`)
    .join("\n\n")}`;
};
