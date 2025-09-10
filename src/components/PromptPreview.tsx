import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, Check, FileText } from "lucide-react";
import { showSuccess, showError } from "@/utils/toast";

interface PromptPreviewProps {
  promptText: string;
}

export const PromptPreview = ({ promptText }: PromptPreviewProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      showSuccess("Prompt copiato negli appunti!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      showError("Errore durante la copia negli appunti");
    }
  };

  return (
    <Card className="sticky top-8 border-green-800">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-lg text-green-300">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-yellow-400" />
            Anteprima Prompt
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="flex items-center gap-2 border-green-700 text-green-400 hover:bg-green-900 hover:text-green-300"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-400" />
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
        <pre className="whitespace-pre-wrap text-sm text-green-300 bg-gray-800 p-4 rounded border max-h-[60vh] overflow-y-auto">
          {promptText}
        </pre>
      </CardContent>
    </Card>
  );
};