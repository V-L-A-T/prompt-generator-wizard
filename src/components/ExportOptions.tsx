import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Copy, Download, Share2, Check, FileText, Code } from "lucide-react";
import { FormData } from "@/types/prompt";
import { showSuccess, showError } from "@/utils/toast";
import { copyText } from "@/lib/clipboard";

const slugify = (text: string) => {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
  return slug || "prompt";
};

const timestamp = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
};

const PROMPT_STYLE_LABELS: Record<FormData["promptStyle"], string> = {
  plain: "Testo",
  xml: "Delimitatori XML",
  markdown: "Markdown",
};

interface ExportOptionsProps {
  prompt: string;
  formData: FormData;
}

export const ExportOptions = ({ prompt, formData }: ExportOptionsProps) => {
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  const buildFilename = (extension: string) => {
    const source = formData.role || formData.task;
    const slug = source ? slugify(source) : "";
    return `prompt-${slug ? `${slug}-` : ""}${timestamp()}.${extension}`;
  };

  const handleCopy = async (text: string, format: string) => {
    const success = await copyText(text);
    if (success) {
      setCopiedFormat(format);
      showSuccess(`${format} copiato negli appunti!`);
      setTimeout(() => setCopiedFormat(null), 2000);
    } else {
      showError("Errore durante la copia negli appunti");
    }
  };

  const handleDownload = (content: string, filename: string, mimeType: string) => {
    try {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showSuccess(`File ${filename} scaricato!`);
    } catch (err) {
      showError("Errore durante il download");
    }
  };

  const generateJSON = () => {
    return JSON.stringify({
      prompt: prompt,
      metadata: {
        role: formData.role,
        context: formData.context,
        task: formData.task,
        format: formData.format,
        style: formData.style,
        tone: formData.tone,
        length: formData.length,
        mustInclude: formData.mustInclude,
        avoid: formData.avoid,
        consider: formData.consider,
        techniques: formData.techniques,
        promptStyle: formData.promptStyle,
        customFields: formData.customFields,
        parameters: {
          temperature: formData.temperature,
          maxTokens: formData.maxTokens,
          topP: formData.topP,
          stopSequences: formData.stopSequences
        },
        examples: {
          input: formData.exampleInput,
          output: formData.exampleOutput
        },
        verificationChecks: formData.verificationChecks,
        createdAt: new Date().toISOString()
      }
    }, null, 2);
  };

  const generateMarkdown = () => {
    return `# Prompt Generato

## Informazioni Generali
- **Ruolo**: ${formData.role || 'Non specificato'}
- **Contesto**: ${formData.context || 'Non specificato'}
- **Data Creazione**: ${new Date().toLocaleDateString()}

## Compito
${formData.task || 'Non specificato'}

## Configurazione
- **Formato**: ${formData.format.join(', ') || 'Non specificato'}
- **Stile**: ${formData.style.join(', ') || 'Non specificato'}
- **Tono**: ${formData.tone.join(', ') || 'Non specificato'}
- **Tecniche**: ${formData.techniques.join(', ') || 'Nessuna'}
- **Struttura prompt**: ${PROMPT_STYLE_LABELS[formData.promptStyle] ?? 'Testo'}

## Parametri Modello
- **Temperature**: ${formData.temperature}
- **Max Tokens**: ${formData.maxTokens}
- **Top P**: ${formData.topP}

## Prompt Completo
\`\`\`
${prompt}
\`\`\`

## Esempi
${formData.exampleInput ? `**Input**: ${formData.exampleInput}` : ''}
${formData.exampleOutput ? `**Output**: ${formData.exampleOutput}` : ''}

## Checklist di Verifica
${formData.verificationChecks.map(check => `- [ ] ${check}`).join('\n')}
`;
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Prompt Generato',
          text: prompt
        });
        showSuccess("Condivisione completata!");
        return;
      } catch (error) {
        // Se l'utente annulla il dialogo di condivisione non si copia nulla.
        if (error instanceof Error && error.name === "AbortError") return;
        // Per altri errori si prova il fallback: copia negli appunti.
      }
    }
    await handleCopy(prompt, "Prompt");
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3">
        <Card className="p-3">
          <CardContent className="p-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <span className="font-medium">Prompt Testo</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(prompt, "Prompt")}
                className="flex items-center gap-2"
              >
                {copiedFormat === "Prompt" ? (
                  <>
                    <Check className="w-4 h-4 text-green-600" />
                    Copiato!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copia
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="p-3">
          <CardContent className="p-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-green-600" />
                <span className="font-medium">JSON Completo</span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(generateJSON(), "JSON")}
                >
                  {copiedFormat === "JSON" ? (
                    <>
                      <Check className="w-4 h-4 text-green-600" />
                      Copiato!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copia
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(generateJSON(), buildFilename('json'), 'application/json')}
                >
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="p-3">
          <CardContent className="p-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-600" />
                <span className="font-medium">Markdown</span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(generateMarkdown(), "Markdown")}
                >
                  {copiedFormat === "Markdown" ? (
                    <>
                      <Check className="w-4 h-4 text-green-600" />
                      Copiato!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copia
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(generateMarkdown(), buildFilename('md'), 'text/markdown')}
                >
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Button
        onClick={handleShare}
        className="w-full flex items-center gap-2"
        variant="outline"
      >
        <Share2 className="w-4 h-4" />
        Condividi
      </Button>
    </div>
  );
};