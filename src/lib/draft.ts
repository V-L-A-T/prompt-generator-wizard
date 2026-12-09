import { EMPTY_FORM_DATA, FormData } from "@/types/prompt";

const DRAFT_KEY = "promptGeneratorDraft.v1";
const DRAFT_VERSION = 1;

export interface WizardDraft {
  version: number;
  savedAt: string;
  currentStep: number;
  formData: FormData;
}

const asStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

const clampNumber = (value: unknown, fallback: number, min: number, max: number): number => {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
};

/**
 * Ripulisce e normalizza una bozza letta da localStorage, tollerando
 * campi mancanti, tipi errati o bozze create da versioni precedenti.
 */
export const sanitizeFormData = (raw: unknown): FormData => {
  const source = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const promptStyle =
    source.promptStyle === "xml" || source.promptStyle === "markdown"
      ? source.promptStyle
      : "plain";
  const verificationChecks = asStringArray(source.verificationChecks);
  const customFields = Array.isArray(source.customFields)
    ? source.customFields
        .filter((field): field is Record<string, unknown> => Boolean(field) && typeof field === "object")
        .map((field) => ({
          name: typeof field.name === "string" ? field.name : "",
          value: typeof field.value === "string" ? field.value : "",
        }))
    : [];

  return {
    role: typeof source.role === "string" ? source.role : "",
    context: typeof source.context === "string" ? source.context : "",
    task: typeof source.task === "string" ? source.task : "",
    format: asStringArray(source.format),
    style: asStringArray(source.style),
    tone: asStringArray(source.tone),
    length: typeof source.length === "string" ? source.length : "",
    mustInclude: typeof source.mustInclude === "string" ? source.mustInclude : "",
    avoid: typeof source.avoid === "string" ? source.avoid : "",
    consider: typeof source.consider === "string" ? source.consider : "",
    temperature: clampNumber(source.temperature, EMPTY_FORM_DATA.temperature, 0, 2),
    maxTokens: Math.round(clampNumber(source.maxTokens, EMPTY_FORM_DATA.maxTokens, 1, 128000)),
    stopSequences: typeof source.stopSequences === "string" ? source.stopSequences : "",
    topP: clampNumber(source.topP, EMPTY_FORM_DATA.topP, 0, 1),
    techniques: asStringArray(source.techniques),
    promptStyle,
    exampleInput: typeof source.exampleInput === "string" ? source.exampleInput : "",
    exampleOutput: typeof source.exampleOutput === "string" ? source.exampleOutput : "",
    verificationChecks:
      verificationChecks.length > 0
        ? verificationChecks
        : [...EMPTY_FORM_DATA.verificationChecks],
    customFields,
  };
};

export const loadDraft = (): WizardDraft | null => {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WizardDraft> | null;
    if (!parsed || parsed.version !== DRAFT_VERSION) return null;
    return {
      version: DRAFT_VERSION,
      savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : new Date().toISOString(),
      currentStep: Math.round(clampNumber(parsed.currentStep, 1, 1, 9)),
      formData: sanitizeFormData(parsed.formData),
    };
  } catch {
    return null;
  }
};

export const saveDraft = (currentStep: number, formData: FormData): string | null => {
  try {
    const savedAt = new Date().toISOString();
    const draft: WizardDraft = { version: DRAFT_VERSION, savedAt, currentStep, formData };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return savedAt;
  } catch {
    return null;
  }
};

export const clearDraft = (): void => {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // localStorage non disponibile (modalità privata o quota): nessuna azione
  }
};

/**
 * Vero quando il wizard non contiene ancora nessun dato inserito dall'utente:
 * in quel caso è inutile conservare una bozza.
 */
export const isFormDataEmpty = (formData: FormData): boolean =>
  !formData.role &&
  !formData.context &&
  !formData.task &&
  !formData.length &&
  !formData.mustInclude &&
  !formData.avoid &&
  !formData.consider &&
  !formData.stopSequences &&
  !formData.exampleInput &&
  !formData.exampleOutput &&
  formData.format.length === 0 &&
  formData.style.length === 0 &&
  formData.tone.length === 0 &&
  formData.techniques.length === 0 &&
  formData.customFields.length === 0;

export const formatDraftTime = (isoDate: string): string => {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
};
