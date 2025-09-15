export interface FormData {
  role: string;
  context: string;
  task: string;
  format: string[];
  constraints: string;
}

export interface SavedPrompt {
  id: string;
  name: string;
  data: FormData;
  createdAt: string;
  updatedAt: string;
  tags: string[];
}