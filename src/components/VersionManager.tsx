import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  History, 
  Trash2, 
  Download, 
  Search, 
  Calendar,
  Tag,
  FileText
} from "lucide-react";
import { FormData, SavedPrompt } from "@/types/prompt";
import { showSuccess, showError } from "@/utils/toast";

interface VersionManagerProps {
  currentFormData: FormData;
  onLoadVersion: (data: FormData) => void;
  /** Cambiando questo valore la libreria viene riletta da localStorage. */
  refreshToken?: number;
}

export const VersionManager = ({ currentFormData, onLoadVersion, refreshToken = 0 }: VersionManagerProps) => {
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showLibrary, setShowLibrary] = useState(false);
  const [promptToDelete, setPromptToDelete] = useState<SavedPrompt | null>(null);

  useEffect(() => {
    loadSavedPrompts();
  }, [refreshToken]);

  const loadSavedPrompts = () => {
    try {
      const saved = localStorage.getItem('promptLibrary');
      if (saved) {
        const prompts = JSON.parse(saved);
        setSavedPrompts(prompts.sort((a: SavedPrompt, b: SavedPrompt) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
      }
    } catch (err) {
      showError("Errore nel caricamento della libreria");
    }
  };

  const deletePrompt = (id: string) => {
    try {
      const updated = savedPrompts.filter(p => p.id !== id);
      localStorage.setItem('promptLibrary', JSON.stringify(updated));
      setSavedPrompts(updated);
      showSuccess("Prompt eliminato dalla libreria");
    } catch (err) {
      showError("Errore durante l'eliminazione");
    }
  };

  const loadPrompt = (prompt: SavedPrompt) => {
    onLoadVersion(prompt.data);
    showSuccess(`Prompt "${prompt.name}" caricato`);
    setShowLibrary(false);
  };

  const exportPrompt = (prompt: SavedPrompt) => {
    try {
      const dataStr = JSON.stringify(prompt, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${prompt.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showSuccess("Prompt esportato");
    } catch (err) {
      showError("Errore durante l'esportazione");
    }
  };

  const filteredPrompts = savedPrompts.filter(prompt =>
    prompt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prompt.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (!showLibrary) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Prompt Salvati: {savedPrompts.length}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowLibrary(true)}
            className="flex items-center gap-2"
          >
            <History className="w-4 h-4" />
            Visualizza Libreria
          </Button>
        </div>
        
        {savedPrompts.length > 0 && (
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Ultimo salvato: {new Date(savedPrompts[0]?.createdAt).toLocaleDateString()}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium flex items-center gap-2">
          <History className="w-5 h-5" />
          Libreria Prompt ({savedPrompts.length})
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowLibrary(false)}
        >
          Chiudi
        </Button>
      </div>

      {savedPrompts.length > 0 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Cerca nella libreria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      )}

      <div className="max-h-96 overflow-y-auto space-y-3">
        {filteredPrompts.length > 0 ? (
          filteredPrompts.map(prompt => (
            <Card key={prompt.id} className="border hover:shadow-sm transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-sm font-medium">{prompt.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
                      <Calendar className="w-3 h-3" />
                      {new Date(prompt.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => loadPrompt(prompt)}
                      className="h-8 w-8 p-0"
                      title="Carica prompt"
                    >
                      <FileText className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => exportPrompt(prompt)}
                      className="h-8 w-8 p-0"
                      title="Esporta prompt"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPromptToDelete(prompt)}
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                      title="Elimina prompt"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {prompt.data.role && (
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                    <strong>Ruolo:</strong> {prompt.data.role}
                  </p>
                )}
                {prompt.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    <Tag className="w-3 h-3 text-gray-400" />
                    {prompt.tags.slice(0, 3).map((tag, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs px-1 py-0">
                        {tag}
                      </Badge>
                    ))}
                    {prompt.tags.length > 3 && (
                      <span className="text-xs text-gray-500">+{prompt.tags.length - 3}</span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        ) : savedPrompts.length > 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Nessun prompt trovato per "{searchTerm}"</p>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Nessun prompt salvato ancora</p>
            <p className="text-xs mt-1">Salva il tuo primo prompt per iniziare!</p>
          </div>
        )}
      </div>

      <AlertDialog
        open={Boolean(promptToDelete)}
        onOpenChange={(open) => {
          if (!open) setPromptToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminare questo prompt?</AlertDialogTitle>
            <AlertDialogDescription>
              {promptToDelete
                ? `"${promptToDelete.name}" verrà rimosso dalla libreria. L'operazione non è reversibile.`
                : "Il prompt verrà rimosso dalla libreria. L'operazione non è reversibile."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annulla</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (promptToDelete) deletePrompt(promptToDelete.id);
                setPromptToDelete(null);
              }}
            >
              Elimina
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};