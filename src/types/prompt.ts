export interface FormData {
  role: string;
  context: string;
  task: string;
  format: string[];
  style: string[];
  tone: string[];
  length: string;
  mustInclude: string;
  avoid: string;
  consider: string;
  temperature: number;
  maxTokens: number;
  stopSequences: string;
  topP: number;
  techniques: string[];
  promptStyle: "plain" | "xml" | "markdown";
  exampleInput: string;
  exampleOutput: string;
  verificationChecks: string[];
  customFields: Array<{
    name: string;
    value: string;
  }>;
}

export const EMPTY_FORM_DATA: FormData = {
  role: "",
  context: "",
  task: "",
  format: [],
  style: [],
  tone: [],
  length: "",
  mustInclude: "",
  avoid: "",
  consider: "",
  temperature: 0.7,
  maxTokens: 1000,
  stopSequences: "",
  topP: 1,
  techniques: [],
  promptStyle: "plain",
  exampleInput: "",
  exampleOutput: "",
  verificationChecks: [
    "Hai compreso il testo/compito",
    "Hai rispettato vincoli e formato output",
    "Il risultato è coerente e pulito",
    "Non ci sono errori o allucinazioni",
  ],
  customFields: [],
};

export interface SavedPrompt {
  id: string;
  name: string;
  data: FormData;
  prompt: string;
  createdAt: string;
  tags: string[];
}