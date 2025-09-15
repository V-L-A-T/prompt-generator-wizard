import { FormData } from "@/types/prompt";

export interface SavedPrompt {
  id: string;
  name: string;
  data: FormData;
  tags: string[];
  createdAt: string;
}