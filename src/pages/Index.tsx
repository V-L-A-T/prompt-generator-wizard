import { PromptGeneratorWizard } from "@/components/PromptGeneratorWizard";
import { Button } from "@/components/ui/button";

export default function Index() {
  return (
    <div className="flex-1 w-full px-4 py-12 md:px-6 md:py-16 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-12">
        <div className="flex flex-col items-center space-y-4 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Prompt Generator Wizard
          </h1>
          <p className="text-lg text-muted-foreground md:text-xl">
            Create effective prompts for AI models with our step-by-step wizard.
          </p>
        </div>
        <PromptGeneratorWizard />
      </div>
    </div>
  );
}