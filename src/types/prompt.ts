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
  exampleInput: string;
  exampleOutput: string;
  verificationChecks: string[];
  customFields: Array<{
    name: string;
    value: string;
  }>;
}

export interface SavedPrompt {
  id: string;
  name: string;
  data: FormData;
  prompt: string;
  createdAt: string;
  tags: string[];
}