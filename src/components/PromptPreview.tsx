import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PromptPreviewProps {
  formData: {
    role: string;
    context: string;
    task: string;
    format: string[];
    constraints: string;
  };
}

export function PromptPreview({ formData }: PromptPreviewProps) {
  const generatePrompt = () => {
    let prompt = "";
    
    if (formData.role) {
      prompt += `Sei un ${formData.role}. `;
    }
    
    if (formData.context) {
      prompt += `${formData.context} `;
    }
    
    if (formData.task) {
      prompt += `Il tuo compito è: ${formData.task} `;
    }
    
    if (formData.format && formData.format.length > 0) {
      prompt += `Formatta la risposta come: ${formData.format.join(", ")}. `;
    }
    
    if (formData.constraints) {
      prompt += `Vincoli: ${formData.constraints} `;
    }
    
    return prompt.trim();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Anteprima Prompt</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border p-4 font-mono text-sm bg-muted">
          {generatePrompt() || "Compila i campi sopra per generare un prompt."}
        </div>
      </CardContent>
    </Card>
  );
}