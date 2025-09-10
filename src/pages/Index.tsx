import { PromptGeneratorWizard } from "@/components/PromptGeneratorWizard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Bug } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 transition-colors duration-200">
      {/* Header con toggle tema */}
      <div className="border-b border-green-800 bg-gray-800 transition-colors duration-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🧠</span>
              <h1 className="text-xl font-bold text-green-400">
                Prompt Generator Wizard
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm" className="border-green-700 text-green-400 hover:bg-green-900 hover:text-green-300">
                <a
                  href="mailto:valentino.laterra@gmail.com?subject=Bug%20Report%20for%20Prompt%20Generator"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2"
                >
                  <Bug className="w-4 h-4" />
                  <span className="hidden sm:inline">Segnala un bug</span>
                </a>
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>

      {/* Contenuto principale */}
      <div className="container mx-auto py-8 px-6">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-green-400 mb-4">
            Crea Prompt Professionali per l'IA
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Utilizza il mio wizard guidato per creare prompt ottimizzati che sfruttano 
            le tecniche avanzate di prompting per ottenere risultati migliori dall'intelligenza artificiale.
          </p>
        </div>
        
        <PromptGeneratorWizard />
      </div>
    </div>
  );
};

export default Index;