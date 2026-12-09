import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, Check, FileText } from "lucide-react";
import { showSuccess, showError } from "@/utils/toast";
import { copyText } from "@/lib/clipboard";

interface PromptPreviewProps {
  promptText: string;
}

export const PromptPreview = ({ promptText }: PromptPreviewProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await copyText(promptText);
    if (success) {
      setCopied(true);
      showSuccess("Prompt copiato negli appunti!");
      setTimeout(() => setCopied(false), 2000);
    } else {
      showError("Errore durante la copia negli appunti");
    }
  };

  return (
    <Card className="sticky top-8">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-lg">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" />
            Anteprima Prompt
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="flex items-center gap-2"
          >
            {copied ? (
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
        </CardTitle>
      </CardHeader>
      <CardContent>
        <pre
          aria-label="Anteprima del prompt generato"
          className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 p-4 rounded-md border max-h-[60vh] overflow-y-auto"
        >
          {promptText}
        </pre>
      </CardContent>
    </Card>
  );
};