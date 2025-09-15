import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";

interface ExportOptionsProps {
  formData: {
    role: string;
    context: string;
    task: string;
    format: string[];
    constraints: string;
  };
}

export function ExportOptions({ formData }: ExportOptionsProps) {
  const [copied, setCopied] = useState(false);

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

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatePrompt());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Esporta</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={copyToClipboard} className="w-full">
          {copied ? "Copiato!" : "Copia Prompt"}
        </Button>
      </CardContent>
    </Card>
  );
}