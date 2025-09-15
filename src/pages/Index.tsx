import { PromptGeneratorWizard } from "@/components/PromptGeneratorWizard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Bug } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-white text-black transition-colors duration-200 dark:bg-black dark:text-white">
      {/* Header con toggle tema */}
      <div className="border-b border-gray-200 bg-white dark:bg-black dark:border-gray-800 transition-colors duration-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🧠</span>
              <h1 className="text-xl font-bold text-black dark:text-white">
                Prompt Generator Wizard
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm" className="border-black text-black hover:bg-gray-100 hover:text-black dark:border-white dark:text-white dark:hover:bg-gray-800 dark:hover:text-white">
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
          <h2 className="text-3xl font-bold text-black dark:text-white mb-4">
            Crea Prompt Professionali per l'IA
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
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