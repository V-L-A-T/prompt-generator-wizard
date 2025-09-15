import { useState } from "react";
import { PromptForm } from "@/components/PromptForm";
import { PromptPreview } from "@/components/PromptPreview";
import { ExportOptions } from "@/components/ExportOptions";
import { FormData } from "@/types/prompt";

export function PromptGeneratorWizard() {
  const [formData, setFormData] = useState<FormData>({
    role: "",
    context: "",
    task: "",
    format: "",
    constraints: "",
  });

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="w-full lg:w-1/2">
        <PromptForm formData={formData} setFormData={setFormData} />
      </div>
      <div className="w-full lg:w-1/2 space-y-6">
        <PromptPreview formData={formData} />
        <ExportOptions formData={formData} />
      </div>
    </div>
  );
}