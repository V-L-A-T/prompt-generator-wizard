"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Sparkles,
  Info,
  Lightbulb,
  Copy,
  Check,
  BookOpen,
  Save,
  Settings,
  Target,
  Palette,
  Shield,
  Sliders,
  Zap,
  TestTube,
  CheckCircle,
  Edit3,
  Eye,
  EyeOff,
} from "lucide-react";

import { VersionManager } from "@/components/VersionManager";
import { TemplateSelector } from "@/components/TemplateSelector";
import { ExportOptions } from "@/components/ExportOptions";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FormData, EMPTY_FORM_DATA } from "@/types/prompt";
import { PromptTemplate } from "@/data/templates";
import {
  TECHNIQUES,
  TECHNIQUE_CATEGORY_LABELS,
  TECHNIQUE_CATEGORY_ORDER,
  getTechnique,
  type Technique,
} from "@/data/techniques";
import { showSuccess, showError } from "@/utils/toast";
import { copyText } from "@/lib/clipboard";
import { buildPrompt } from "@/lib/prompt";
import { clearDraft, formatDraftTime, isFormDataEmpty, loadDraft, saveDraft } from "@/lib/draft";
import { PromptPreview } from "@/components/PromptPreview";

const makeId = (): string =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const PromptGeneratorWizard = () => {
  const [initialDraft] = useState(() => loadDraft());
  const [currentStep, setCurrentStep] = useState(() => initialDraft?.currentStep ?? 1);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [appliedTemplate, setAppliedTemplate] = useState<PromptTemplate | null>(null);
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(() =>
    initialDraft ? formatDraftTime(initialDraft.savedAt) : null
  );
  const [libraryVersion, setLibraryVersion] = useState(0);
  const [formData, setFormData] = useState<FormData>(() =>
    initialDraft?.formData ?? {
      ...EMPTY_FORM_DATA,
      verificationChecks: [...EMPTY_FORM_DATA.verificationChecks],
    }
  );
  const [checkIds, setCheckIds] = useState<string[]>(() =>
    (initialDraft?.formData ?? EMPTY_FORM_DATA).verificationChecks.map(() => makeId())
  );

  const promptText = useMemo(() => buildPrompt(formData), [formData]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (isFormDataEmpty(formData)) {
        clearDraft();
        setDraftSavedAt(null);
        return;
      }
      const savedAt = saveDraft(currentStep, formData);
      if (savedAt) setDraftSavedAt(formatDraftTime(savedAt));
    }, 600);
    return () => window.clearTimeout(timer);
  }, [currentStep, formData]);

  useEffect(() => {
    const length = formData.verificationChecks.length;
    setCheckIds((prev) => {
      if (prev.length === length) return prev;
      if (prev.length > length) return prev.slice(0, length);
      return [...prev, ...Array.from({ length: length - prev.length }, () => makeId())];
    });
  }, [formData.verificationChecks.length]);

  const steps = [
    "Ruolo & Contesto",
    "Compito & Formato",
    "Stile & Tono",
    "Vincoli",
    "Parametri Modello",
    "Tecniche",
    "Esempi",
    "Verifica",
    "Export",
  ];

  const formatOptions = [
    "Testo libero",
    "Lista puntata",
    "Lista numerata",
    "Tabella",
    "JSON",
    "Markdown",
    "HTML",
    "CSV",
    "Paragrafi strutturati",
    "Q&A",
  ];

  const styleOptions = [
    "Professionale",
    "Creativo",
    "Informativo",
    "Persuasivo",
    "Accademico",
    "Giornalistico",
    "Narrativo",
    "Tecnico",
  ];

  const toneOptions = [
    "Formale",
    "Amichevole",
    "Entusiasta",
    "Neutrale",
    "Autorevole",
    "Empatico",
    "Diretto",
    "Semplice",
    "Tecnico",
    "Divulgativo",
  ];

  const promptStyleOptions: Array<{ value: FormData["promptStyle"]; label: string }> = [
    { value: "plain", label: "Testo" },
    { value: "xml", label: "Delimitatori XML" },
    { value: "markdown", label: "Markdown" },
  ];

  const promptStyleHelp: Array<{
    value: FormData["promptStyle"];
    title: string;
    when: string;
    pro: string;
    contro: string;
    example: string;
    exampleLabel: string;
  }> = [
    {
      value: "plain",
      title: "Testo semplice",
      when: "chat generiche, modelli piccoli, prompt brevi",
      pro: "massima compatibilità",
      contro: "le sezioni lunghe si perdono",
      example:
        "DEFINIZIONE DEL RUOLO\nSei un analista finanziario senior con 10 anni di esperienza in PMI manifatturiere.",
      exampleLabel: "Esempio di prompt in testo semplice",
    },
    {
      value: "xml",
      title: "Delimitatori XML",
      when: "Claude e modelli che rispettano i tag, prompt lunghi con molte sezioni, quando il modello ignora le istruzioni",
      pro: "sezioni non ambigue, parsing affidabile",
      contro: "più verboso, alcuni modelli piccoli lo ignorano",
      example:
        "<ruolo>\nSei un analista finanziario senior con 10 anni di esperienza in PMI manifatturiere.\n</ruolo>\n<compito>\nAnalizza il bilancio e indica i 3 rischi principali.\n</compito>",
      exampleLabel: "Esempio di prompt con delimitatori XML",
    },
    {
      value: "markdown",
      title: "Markdown",
      when: "output da leggere o pubblicare, note, documentazione, wiki",
      pro: "leggibile da umani e modelli",
      contro: "meno rigoroso dell'XML nel delimitare i blocchi",
      example:
        "## Definizione del ruolo\nSei un analista finanziario senior con 10 anni di esperienza in PMI manifatturiere.",
      exampleLabel: "Esempio di prompt in Markdown",
    },
  ];

  const handleCopyToClipboard = async () => {
    const success = await copyText(promptText);
    if (success) {
      setCopied(true);
      showSuccess("Prompt copiato negli appunti!");
      setTimeout(() => setCopied(false), 2000);
    } else {
      showError("Errore durante la copia negli appunti");
    }
  };

  const handleSaveToLibrary = () => {
    try {
      const promptName = formData.role 
        ? `${formData.role} - ${new Date().toLocaleDateString()}`
        : `Prompt - ${new Date().toLocaleDateString()}`;
      
      const savedPrompts = JSON.parse(localStorage.getItem('promptLibrary') || '[]');
      const newPrompt = {
        id: Date.now().toString(),
        name: promptName,
        data: formData,
        prompt: promptText,
        createdAt: new Date().toISOString(),
        tags: [
          ...formData.techniques,
          ...formData.format,
          ...formData.style,
          ...formData.tone
        ].filter(Boolean)
      };
      
      savedPrompts.push(newPrompt);
      localStorage.setItem('promptLibrary', JSON.stringify(savedPrompts));
      
      showSuccess(`Prompt salvato nella libreria come "${promptName}"`);
      setLibraryVersion((version) => version + 1);
    } catch (err) {
      showError("Errore durante il salvataggio nella libreria");
    }
  };

  const handleSelectTemplate = (template: PromptTemplate) => {
    setAppliedTemplate(template);
    setFormData({
      ...EMPTY_FORM_DATA,
      verificationChecks: [...EMPTY_FORM_DATA.verificationChecks],
      ...template.presets,
    });
  };

  const clearTemplate = () => {
    setAppliedTemplate(null);
    setFormData({
      ...EMPTY_FORM_DATA,
      verificationChecks: [...EMPTY_FORM_DATA.verificationChecks],
    });
  };

  const nextStep = () => setCurrentStep((s) => Math.min(s + 1, steps.length));
  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 1));

  const resetWizard = () => {
    clearDraft();
    setFormData({
      ...EMPTY_FORM_DATA,
      verificationChecks: [...EMPTY_FORM_DATA.verificationChecks],
    });
    setAppliedTemplate(null);
    setCurrentStep(1);
    setDraftSavedAt(null);
    showSuccess("Wizard azzerato: puoi ricominciare da zero");
  };

  const toggleArrayItem = (array: string[], item: string, fieldName: keyof FormData) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: array.includes(item) 
        ? array.filter(i => i !== item)
        : [...array, item]
    }));
  };

  // Componente per i pulsanti di navigazione
  const NavigationButtons = () => (
    <div className="flex justify-between items-center">
      <Button
        onClick={prevStep}
        disabled={currentStep === 1}
        variant="outline"
        size="lg"
        className="flex items-center gap-2"
      >
        <ChevronLeft className="w-4 h-4" />
        Indietro
      </Button>

      {currentStep < steps.length ? (
        <Button
          onClick={nextStep}
          size="lg"
          className="flex items-center gap-2"
        >
          Avanti
          <ChevronRight className="w-4 h-4" />
        </Button>
      ) : (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              size="lg"
              variant="outline"
              className="flex items-center gap-2"
            >
              🔄 Ricomincia
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Ricominciare da zero?</AlertDialogTitle>
              <AlertDialogDescription>
                Tutte le risposte inserite e la bozza salvata automaticamente verranno
                cancellate. I prompt già salvati nella libreria restano disponibili.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annulla</AlertDialogCancel>
              <AlertDialogAction onClick={resetWizard}>
                Sì, ricomincia
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">👤</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Ruolo & Contesto
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Definisci chi sei e in quale ambiente operi
              </p>
            </div>

            <Card className="border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-900/20 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                      💡 Perché è importante?
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Il ruolo definisce l'expertise e la prospettiva dell'IA. Il contesto fornisce 
                      l'ambiente operativo necessario per risposte pertinenti e accurate.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 transition-colors duration-200 hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-800 dark:text-purple-200">
                  <FileText className="w-5 h-5" />
                  Template Predefiniti
                </CardTitle>
              </CardHeader>
              <CardContent>
                {appliedTemplate ? (
                  <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg border transition-colors duration-200">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{appliedTemplate.icon}</span>
                      <div>
                        <h4 className="font-medium">{appliedTemplate.name}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {appliedTemplate.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowTemplateSelector(true)}
                        className="hover:bg-purple-50 dark:hover:bg-purple-900/20"
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Cambia
                      </Button>
                      <Button variant="outline" size="sm" onClick={clearTemplate}>
                        Rimuovi
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 border-2 border-dashed border-purple-300 dark:border-purple-700 rounded-lg hover:border-purple-400 dark:hover:border-purple-600 transition-colors cursor-pointer" onClick={() => setShowTemplateSelector(true)}>
                    <Sparkles className="w-12 h-12 mx-auto text-purple-400 mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Inizia rapidamente con un template ottimizzato per il tuo caso d'uso
                    </p>
                    <Button onClick={() => setShowTemplateSelector(true)} className="bg-purple-600 hover:bg-purple-700">
                      <FileText className="w-4 h-4 mr-2" />
                      Scegli Template
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="group">
                <Label htmlFor="role" className="flex items-center gap-2 text-base font-medium mb-2">
                  <Edit3 className="w-4 h-4 text-blue-500" />
                  Ruolo
                </Label>
                <input
                  id="role"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 transition-all duration-200 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 hover:border-gray-400 dark:hover:border-gray-500"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, role: e.target.value }))
                  }
                  placeholder="Es. copywriter senior, data analyst, consulente marketing"
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1">📝 Esempi di ruoli efficaci:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• <strong>Copywriter senior</strong> specializzato in email marketing</li>
                    <li>• <strong>Data scientist</strong> esperto in machine learning</li>
                    <li>• <strong>Consulente SEO</strong> con 10 anni di esperienza</li>
                    <li>• <strong>Product manager</strong> per app mobile</li>
                  </ul>
                </div>
              </div>
              <div className="group">
                <Label htmlFor="context" className="flex items-center gap-2 text-base font-medium mb-2">
                  <Edit3 className="w-4 h-4 text-green-500" />
                  Contesto
                </Label>
                <textarea
                  id="context"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 transition-all duration-200 focus:border-green-500 dark:focus:border-green-400 focus:ring-2 focus:ring-green-200 dark:focus:ring-green-800 hover:border-gray-400 dark:hover:border-gray-500"
                  rows={3}
                  value={formData.context}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      context: e.target.value,
                    }))
                  }
                  placeholder="Descrivi l'ambiente operativo, il settore, il target..."
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1">🎯 Elementi da includere:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Settore di riferimento (es. e-commerce, SaaS, fintech)</li>
                    <li>• Target audience (es. PMI, millennials, professionisti)</li>
                    <li>• Obiettivi business (es. aumentare conversioni, brand awareness)</li>
                    <li>• Vincoli specifici (es. budget limitato, mercato competitivo)</li>
                  </ul>
                </div>
              </div>
            </div>

            <Card className="border-l-4 border-l-green-500 bg-green-50 dark:bg-green-900/20 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">
                  ✅ Ruolo debole vs ruolo efficace
                </h4>
                <ul className="space-y-2 text-sm text-green-700 dark:text-green-300">
                  <li>• <strong>“esperto”</strong> → “analista finanziario senior, 10 anni in PMI manifatturiere”</li>
                  <li>• <strong>“insegnante”</strong> → “docente di matematica per la scuola secondaria, focus su studenti con DSA”</li>
                  <li>• <strong>“programmatore”</strong> → “sviluppatore backend Go, manutentore di API ad alto traffico”</li>
                </ul>
                <p className="mt-3 text-sm text-green-700 dark:text-green-300">
                  Un ruolo efficace combina dominio, seniority e contesto d'uso: più è specifico, più la risposta resta pertinente.
                </p>
              </CardContent>
            </Card>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Compito & Formato
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Specifica il compito dettagliato e il formato della risposta
              </p>
            </div>

            <Card className="border-l-4 border-l-green-500 bg-green-50 dark:bg-green-900/20 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Target className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">
                      🎯 Definizione del Compito
                    </h4>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Un compito ben definito include: obiettivo specifico, input atteso, 
                      output desiderato e criteri di successo. Più dettagli fornisci, 
                      migliore sarà il risultato.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="group">
              <Label htmlFor="task-detailed" className="flex items-center gap-2 text-base font-medium mb-2">
                <Edit3 className="w-4 h-4 text-blue-500" />
                Descrizione Dettagliata del Compito
              </Label>
              <textarea
                id="task-detailed"
                className="w-full p-3 border-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 transition-all duration-200 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 hover:border-gray-400 dark:hover:border-gray-500"
                rows={4}
                value={formData.task}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, task: e.target.value }))
                }
                placeholder="Descrivi in dettaglio cosa deve fare l'IA, includendo obiettivi, vincoli e aspettative..."
              />
              <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                <p className="font-medium mb-2">📋 Struttura consigliata per il compito:</p>
                <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                  <li>• <strong>Obiettivo:</strong> Cosa vuoi ottenere?</li>
                  <li>• <strong>Input:</strong> Che tipo di dati/informazioni fornirai?</li>
                  <li>• <strong>Output:</strong> Che risultato ti aspetti?</li>
                  <li>• <strong>Criteri:</strong> Come valuterai la qualità del risultato?</li>
                </ul>
              </div>
            </div>

            <div className="group">
              <Label className="flex items-center gap-2 text-base font-medium mb-3">
                <Sparkles className="w-4 h-4 text-purple-500" />
                Formato della Risposta
              </Label>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Seleziona uno o più formati per strutturare la risposta dell'IA
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 border-2 border-dashed border-purple-200 dark:border-purple-800 rounded-lg bg-purple-50/30 dark:bg-purple-900/10">
                {formatOptions.map((format) => (
                  <div key={format} className="flex items-center space-x-2 p-2 rounded hover:bg-white dark:hover:bg-gray-800 transition-colors">
                    <Checkbox
                      id={`format-${format}`}
                      checked={formData.format.includes(format)}
                      onCheckedChange={() => 
                        toggleArrayItem(formData.format, format, 'format')
                      }
                      className="data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                    />
                    <Label 
                      htmlFor={`format-${format}`}
                      className="text-sm cursor-pointer hover:text-purple-700 dark:hover:text-purple-300"
                    >
                      {format}
                    </Label>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded text-sm transition-colors duration-200">
                <p className="font-medium mb-2 text-blue-800 dark:text-blue-200">💡 Suggerimenti per i formati:</p>
                <ul className="text-blue-700 dark:text-blue-300 space-y-1">
                  <li>• <strong>Lista puntata:</strong> Ideale per elenchi e riassunti</li>
                  <li>• <strong>Tabella:</strong> Perfetta per confronti e dati strutturati</li>
                  <li>• <strong>JSON:</strong> Per dati che verranno elaborati da sistemi</li>
                  <li>• <strong>Markdown:</strong> Per contenuti che verranno pubblicati</li>
                </ul>
              </div>
            </div>

            <div className="group">
              <Label htmlFor="length" className="flex items-center gap-2 text-base font-medium mb-2">
                <Edit3 className="w-4 h-4 text-green-500" />
                Lunghezza Desiderata
              </Label>
              <input
                id="length"
                className="w-full p-3 border-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 transition-all duration-200 focus:border-green-500 dark:focus:border-green-400 focus:ring-2 focus:ring-green-200 dark:focus:ring-green-800 hover:border-gray-400 dark:hover:border-gray-500"
                value={formData.length}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, length: e.target.value }))
                }
                placeholder="Es. 200-300 parole, 5 punti, 1 pagina, breve riassunto..."
              />
              <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                <p className="font-medium mb-1">📏 Esempi di specifiche di lunghezza:</p>
                <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                  <li>• <strong>Breve:</strong> 50-100 parole, 3-5 punti</li>
                  <li>• <strong>Medio:</strong> 200-500 parole, 1-2 paragrafi</li>
                  <li>• <strong>Dettagliato:</strong> 500-1000 parole, analisi approfondita</li>
                  <li>• <strong>Completo:</strong> 1000+ parole, guida esaustiva</li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">🎨</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Stile & Tono
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Definisci lo stile di scrittura e il tono di comunicazione
              </p>
            </div>

            <Card className="border-l-4 border-l-purple-500 bg-purple-50 dark:bg-purple-900/20 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Palette className="w-5 h-5 text-purple-600 dark:text-purple-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-purple-800 dark:text-purple-200 mb-2">
                      🎨 Importanza di Stile e Tono
                    </h4>
                    <p className="text-sm text-purple-700 dark:text-purple-300">
                      Lo stile determina come viene presentata l'informazione, mentre il tono 
                      influenza la percezione emotiva del messaggio. Insieme creano l'identità 
                      comunicativa del tuo prompt.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="group">
                <Label className="flex items-center gap-2 text-base font-medium mb-3">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  Stile di Scrittura
                </Label>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Come deve essere strutturata e presentata l'informazione
                </p>
                <div className="space-y-2 p-4 border-2 border-dashed border-blue-200 dark:border-blue-800 rounded-lg bg-blue-50/30 dark:bg-blue-900/10">
                  {styleOptions.map((style) => (
                    <div key={style} className="flex items-center space-x-2 p-2 rounded hover:bg-white dark:hover:bg-gray-800 transition-colors">
                      <Checkbox
                        id={`style-${style}`}
                        checked={formData.style.includes(style)}
                        onCheckedChange={() => 
                          toggleArrayItem(formData.style, style, 'style')
                        }
                        className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                      />
                      <Label 
                        htmlFor={`style-${style}`}
                        className="text-sm cursor-pointer hover:text-blue-700 dark:hover:text-blue-300"
                      >
                        {style}
                      </Label>
                    </div>
                  ))}
                </div>
                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1">📝 Guida agli stili:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• <strong>Professionale:</strong> Formale, preciso, orientato al business</li>
                    <li>• <strong>Creativo:</strong> Originale, coinvolgente, fuori dagli schemi</li>
                    <li>• <strong>Informativo:</strong> Chiaro, educativo, ricco di dettagli</li>
                    <li>• <strong>Persuasivo:</strong> Convincente, orientato all'azione</li>
                  </ul>
                </div>
              </div>

              <div className="group">
                <Label className="flex items-center gap-2 text-base font-medium mb-3">
                  <Sparkles className="w-4 h-4 text-green-500" />
                  Tono di Comunicazione
                </Label>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  L'atteggiamento emotivo e il registro linguistico
                </p>
                <div className="space-y-2 p-4 border-2 border-dashed border-green-200 dark:border-green-800 rounded-lg bg-green-50/30 dark:bg-green-900/10">
                  {toneOptions.map((tone) => (
                    <div key={tone} className="flex items-center space-x-2 p-2 rounded hover:bg-white dark:hover:bg-gray-800 transition-colors">
                      <Checkbox
                        id={`tone-${tone}`}
                        checked={formData.tone.includes(tone)}
                        onCheckedChange={() => 
                          toggleArrayItem(formData.tone, tone, 'tone')
                        }
                        className="data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
                      />
                      <Label 
                        htmlFor={`tone-${tone}`}
                        className="text-sm cursor-pointer hover:text-green-700 dark:hover:text-green-300"
                      >
                        {tone}
                      </Label>
                    </div>
                  ))}
                </div>
                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1">🗣️ Guida ai toni:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• <strong>Formale:</strong> Rispettoso, istituzionale, distaccato</li>
                    <li>• <strong>Amichevole:</strong> Caloroso, accessibile, personale</li>
                    <li>• <strong>Entusiasta:</strong> Energico, motivante, positivo</li>
                    <li>• <strong>Autorevole:</strong> Esperto, sicuro, credibile</li>
                  </ul>
                </div>
              </div>
            </div>

            <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-yellow-800 dark:text-yellow-200 mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  ✅ Combinazioni efficaci
                </h4>
                <ul className="space-y-2 text-sm text-yellow-700 dark:text-yellow-300">
                  <li>
                    <strong>📊 Report aziendale</strong> → Stile: Tecnico · Tono: Formale, Autorevole
                  </li>
                  <li>
                    <strong>🎧 Supporto clienti</strong> → Tono: Divulgativo, Empatico, Semplice
                  </li>
                  <li>
                    <strong>💻 Documentazione dev</strong> → Stile: Tecnico · Tono: Diretto, Neutrale
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">🛡️</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Vincoli e Requisiti
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Definisci cosa includere, cosa evitare e considerazioni speciali
              </p>
            </div>

            <Card className="border-l-4 border-l-red-500 bg-red-50 dark:bg-red-900/20 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-red-800 dark:text-red-200 mb-2">
                      🛡️ Perché i Vincoli sono Cruciali
                    </h4>
                    <p className="text-sm text-red-700 dark:text-red-300">
                      I vincoli guidano l'IA verso risultati più precisi e appropriati, 
                      evitando contenuti indesiderati e garantendo conformità ai tuoi standard.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6">
              <div className="group">
                <Label htmlFor="mustInclude" className="flex items-center gap-2 text-base font-medium mb-2">
                  <Edit3 className="w-4 h-4 text-green-500" />
                  Elementi da Includere Obbligatoriamente
                </Label>
                <textarea
                  id="mustInclude"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 transition-all duration-200 focus:border-green-500 dark:focus:border-green-400 focus:ring-2 focus:ring-green-200 dark:focus:ring-green-800 hover:border-gray-400 dark:hover:border-gray-500"
                  rows={3}
                  value={formData.mustInclude}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, mustInclude: e.target.value }))
                  }
                  placeholder="Specifica informazioni, sezioni o elementi che devono essere sempre presenti..."
                />
                <div className="mt-2 p-3 bg-green-50 dark:bg-green-900/20 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-green-800 dark:text-green-200">✅ Esempi di elementi da includere:</p>
                  <ul className="text-green-700 dark:text-green-300 space-y-1">
                    <li>• Call-to-action specifiche (es. "Contattaci oggi")</li>
                    <li>• Informazioni legali o disclaimer</li>
                    <li>• Dati specifici o statistiche</li>
                    <li>• Riferimenti a brand, prodotti o servizi</li>
                  </ul>
                </div>
              </div>

              <div className="group">
                <Label htmlFor="avoid" className="flex items-center gap-2 text-base font-medium mb-2">
                  <Edit3 className="w-4 h-4 text-red-500" />
                  Cosa Evitare Assolutamente
                </Label>
                <textarea
                  id="avoid"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 transition-all duration-200 focus:border-red-500 dark:focus:border-red-400 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-800 hover:border-gray-400 dark:hover:border-gray-500"
                  rows={3}
                  value={formData.avoid}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, avoid: e.target.value }))
                  }
                  placeholder="Specifica contenuti, toni o approcci da evitare completamente..."
                />
                <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-red-800 dark:text-red-200">❌ Esempi di cosa evitare:</p>
                  <ul className="text-red-700 dark:text-red-300 space-y-1">
                    <li>• Linguaggio offensivo o controverso</li>
                    <li>• Riferimenti a competitor specifici</li>
                    <li>• Informazioni mediche o legali non verificate</li>
                    <li>• Promesse irrealistiche o fuorvianti</li>
                  </ul>
                </div>
              </div>

              <div className="group">
                <Label htmlFor="consider" className="flex items-center gap-2 text-base font-medium mb-2">
                  <Edit3 className="w-4 h-4 text-blue-500" />
                  Considerazioni Speciali
                </Label>
                <textarea
                  id="consider"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 transition-all duration-200 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 hover:border-gray-400 dark:hover:border-gray-500"
                  rows={3}
                  value={formData.consider}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, consider: e.target.value }))
                  }
                  placeholder="Aggiungi contesto importante, limitazioni o fattori da tenere in considerazione..."
                />
                <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-blue-800 dark:text-blue-200">💭 Esempi di considerazioni:</p>
                  <ul className="text-blue-700 dark:text-blue-300 space-y-1">
                    <li>• Pubblico target specifico (età, cultura, expertise)</li>
                    <li>• Limitazioni di budget o risorse</li>
                    <li>• Scadenze o tempistiche particolari</li>
                    <li>• Normative o standard di settore</li>
                  </ul>
                </div>
              </div>
            </div>

            <Card className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-orange-200 dark:border-orange-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-orange-800 dark:text-orange-200 mb-3 flex items-center gap-2">
                  <Info className="w-5 h-5" />
                  🎯 Suggerimenti per Vincoli Efficaci
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>🎯 Sii Specifico:</strong></p>
                    <p className="text-orange-700 dark:text-orange-300">Invece di "sii professionale", scrivi "usa un tono formale senza gergo tecnico"</p>
                    
                    <p className="mt-2"><strong>📏 Quantifica:</strong></p>
                    <p className="text-orange-700 dark:text-orange-300">Specifica numeri esatti: "massimo 3 punti", "almeno 2 esempi"</p>
                  </div>
                  <div>
                    <p><strong>🔍 Pensa al Contesto:</strong></p>
                    <p className="text-orange-700 dark:text-orange-300">Considera chi leggerà e in quale situazione</p>
                    
                    <p className="mt-2"><strong>⚖️ Bilancia:</strong></p>
                    <p className="text-orange-700 dark:text-orange-300">Non essere troppo restrittivo, lascia spazio alla creatività dell'IA</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-emerald-800 dark:text-emerald-200 mb-3 flex items-center gap-2">
                  <Info className="w-5 h-5" />
                  📋 Esempi pronti da copiare
                </h4>
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-emerald-800 dark:text-emerald-200">Da includere</p>
                    <ul className="mt-1 space-y-1 text-emerald-700 dark:text-emerald-300">
                      <li>• “almeno 3 esempi concreti”</li>
                      <li>• “una tabella riassuntiva finale”</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium text-emerald-800 dark:text-emerald-200">Da evitare</p>
                    <ul className="mt-1 space-y-1 text-emerald-700 dark:text-emerald-300">
                      <li>• “gergo tecnico non spiegato”</li>
                      <li>• “disclaimer generici”</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium text-emerald-800 dark:text-emerald-200">Da considerare</p>
                    <ul className="mt-1 space-y-1 text-emerald-700 dark:text-emerald-300">
                      <li>• “il lettore è un non esperto”</li>
                      <li>• “il documento sarà pubblicato sul sito”</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">⚙️</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Parametri del Modello
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Configura i parametri tecnici per ottimizzare le prestazioni dell'IA
              </p>
            </div>

            <Card className="border-l-4 border-l-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Sliders className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-indigo-800 dark:text-indigo-200 mb-2">
                      ⚙️ Controllo Fine del Comportamento
                    </h4>
                    <p className="text-sm text-indigo-700 dark:text-indigo-300">
                      Questi parametri influenzano direttamente la creatività, coerenza e 
                      lunghezza delle risposte dell'IA. Regolali in base alle tue esigenze specifiche.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6">
              <div className="group p-4 border-2 border-dashed border-blue-200 dark:border-blue-800 rounded-lg bg-blue-50/30 dark:bg-blue-900/10 hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <Label htmlFor="temperature" className="flex items-center gap-2 text-base font-medium">
                    <Sliders className="w-4 h-4 text-blue-500" />
                    Temperature
                  </Label>
                  <span className="text-lg font-bold text-blue-600 dark:text-blue-400 bg-white dark:bg-gray-800 px-3 py-1 rounded-full">
                    {formData.temperature}
                  </span>
                </div>
                <Slider
                  id="temperature"
                  aria-label="Temperatura"
                  min={0}
                  max={2}
                  step={0.1}
                  value={[formData.temperature]}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, temperature: value[0] }))
                  }
                  className="w-full"
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1">🌡️ Guida alla Temperature:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• <strong>0.0-0.3:</strong> Molto conservativo, risposte prevedibili</li>
                    <li>• <strong>0.4-0.7:</strong> Bilanciato, buon mix di coerenza e creatività</li>
                    <li>• <strong>0.8-1.2:</strong> Creativo, risposte più varie e originali</li>
                    <li>• <strong>1.3-2.0:</strong> Molto creativo, può essere incoerente</li>
                  </ul>
                  <p className="mt-2 font-medium mb-1">🌡️ Esempi di temperatura per uso:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• <strong>0.0-0.3:</strong> estrazione di dati, classificazione, risposte fattuali</li>
                    <li>• <strong>0.4-0.7:</strong> uso bilanciato, quasi tutti i compiti quotidiani</li>
                    <li>• <strong>0.8-1.2:</strong> brainstorming, creatività, varianti di copy</li>
                  </ul>
                </div>
              </div>

              <div className="group p-4 border-2 border-dashed border-green-200 dark:border-green-800 rounded-lg bg-green-50/30 dark:bg-green-900/10 hover:border-green-300 dark:hover:border-green-700 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <Label htmlFor="maxTokens" className="flex items-center gap-2 text-base font-medium">
                    <Sliders className="w-4 h-4 text-green-500" />
                    Lunghezza Massima (Token)
                  </Label>
                  <span className="text-lg font-bold text-green-600 dark:text-green-400 bg-white dark:bg-gray-800 px-3 py-1 rounded-full">
                    {formData.maxTokens}
                  </span>
                </div>
                <Slider
                  id="maxTokens"
                  aria-label="Max tokens"
                  min={50}
                  max={4000}
                  step={50}
                  value={[formData.maxTokens]}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, maxTokens: value[0] }))
                  }
                  className="w-full"
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1">📏 Riferimento Token:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• <strong>100-300:</strong> Risposta breve (1-2 paragrafi)</li>
                    <li>• <strong>500-1000:</strong> Risposta media (articolo breve)</li>
                    <li>• <strong>1500-3000:</strong> Risposta lunga (articolo dettagliato)</li>
                    <li>• <strong>3000+:</strong> Risposta molto lunga (guida completa)</li>
                  </ul>
                </div>
              </div>

              <div className="group p-4 border-2 border-dashed border-purple-200 dark:border-purple-800 rounded-lg bg-purple-50/30 dark:bg-purple-900/10 hover:border-purple-300 dark:hover:border-purple-700 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <Label htmlFor="topP" className="flex items-center gap-2 text-base font-medium">
                    <Sliders className="w-4 h-4 text-purple-500" />
                    Top P (Nucleus Sampling)
                  </Label>
                  <span className="text-lg font-bold text-purple-600 dark:text-purple-400 bg-white dark:bg-gray-800 px-3 py-1 rounded-full">
                    {formData.topP}
                  </span>
                </div>
                <Slider
                  id="topP"
                  aria-label="Top P"
                  min={0.1}
                  max={1}
                  step={0.1}
                  value={[formData.topP]}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, topP: value[0] }))
                  }
                  className="w-full"
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1">🎯 Guida al Top P:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• <strong>0.1-0.3:</strong> Molto focalizzato, scelte conservative</li>
                    <li>• <strong>0.4-0.7:</strong> Bilanciato, buona varietà controllata</li>
                    <li>• <strong>0.8-0.9:</strong> Più varietà, risposte diverse</li>
                    <li>• <strong>1.0:</strong> Massima varietà (default)</li>
                  </ul>
                </div>
              </div>

              <div className="group">
                <Label htmlFor="stopSequences" className="flex items-center gap-2 text-base font-medium mb-2">
                  <Edit3 className="w-4 h-4 text-orange-500" />
                  Sequenze di Stop (opzionale)
                </Label>
                <input
                  id="stopSequences"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 transition-all duration-200 focus:border-orange-500 dark:focus:border-orange-400 focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-800 hover:border-gray-400 dark:hover:border-gray-500"
                  value={formData.stopSequences}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, stopSequences: e.target.value }))
                  }
                  placeholder="Es. ###, [FINE], ---"
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1">🛑 Sequenze di Stop:</p>
                  <p className="text-gray-600 dark:text-gray-400">
                    Testo che indica all'IA di fermarsi. Utile per controllare 
                    esattamente dove termina la risposta. Separa multiple sequenze con virgole.
                  </p>
                  <p className="mt-2 text-gray-600 dark:text-gray-400">
                    Esempio: <code className="rounded bg-gray-200 px-1 font-mono text-xs dark:bg-gray-700">{"\n\n---"}</code> per fermarsi prima di un separatore.
                  </p>
                  <p className="mt-1 text-gray-600 dark:text-gray-400">
                    Temperatura, Top P e sequenze di stop sono impostazioni del runtime: nel prompt generato viaggiano solo come informazione.
                  </p>
                </div>
              </div>
            </div>

            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-blue-800 dark:text-blue-200 mb-3 flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  🎛️ Configurazioni Consigliate
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>📝 Contenuti Creativi:</strong></p>
                    <p className="text-blue-700 dark:text-blue-300">Temperature: 0.8-1.0, Top P: 0.9</p>
                    
                    <p className="mt-2"><strong>📊 Analisi Dati:</strong></p>
                    <p className="text-blue-700 dark:text-blue-300">Temperature: 0.2-0.4, Top P: 0.5</p>
                  </div>
                  <div>
                    <p><strong>📧 Email Business:</strong></p>
                    <p className="text-blue-700 dark:text-blue-300">Temperature: 0.5-0.7, Top P: 0.8</p>
                    
                    <p className="mt-2"><strong>🔍 Ricerca Tecnica:</strong></p>
                    <p className="text-blue-700 dark:text-blue-300">Temperature: 0.1-0.3, Top P: 0.6</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">⚡</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Tecniche di Prompting
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Seleziona tecniche avanzate per migliorare la qualità delle risposte
              </p>
            </div>

            <Card className="border-l-4 border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Zap className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                      ⚡ Tecniche Avanzate di Prompting
                    </h4>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300">
                      Queste tecniche guidano l'IA verso ragionamenti più strutturati e 
                      risultati più accurati. Ogni tecnica è ottimizzata per specifici tipi di compiti.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="group">
              <Label className="flex items-center gap-2 text-base font-medium mb-4">
                <Sparkles className="w-4 h-4 text-purple-500" />
                Tecniche Disponibili
              </Label>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Seleziona una o più tecniche che si adattano al tuo compito
              </p>
              <div className="space-y-6 p-4 border-2 border-dashed border-purple-200 dark:border-purple-800 rounded-lg bg-purple-50/30 dark:bg-purple-900/10">
                {TECHNIQUE_CATEGORY_ORDER.map((category) => (
                  <div key={category} className="space-y-3">
                    <h4 className="text-sm font-semibold uppercase tracking-wide text-purple-700 dark:text-purple-300">
                      {TECHNIQUE_CATEGORY_LABELS[category]}
                    </h4>
                    <div className="grid gap-4">
                      {TECHNIQUES.filter((technique) => technique.category === category).map((technique) => {
                        const isSelected = formData.techniques.includes(technique.id);
                        const combinesWith = (technique.combinesWith ?? [])
                          .map((id) => getTechnique(id)?.label)
                          .filter((label): label is string => Boolean(label));
                        return (
                        <Card 
                          key={technique.id}
                          role="button"
                          tabIndex={0}
                          aria-pressed={isSelected}
                          className={`cursor-pointer transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                            isSelected 
                              ? 'border-2 border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md' 
                              : 'border hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800'
                          }`}
                          onClick={() => toggleArrayItem(formData.techniques, technique.id, 'techniques')}
                          onKeyDown={(e) => {
                            if (e.target !== e.currentTarget) return;
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              toggleArrayItem(formData.techniques, technique.id, 'techniques');
                            }
                          }}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={() => toggleArrayItem(formData.techniques, technique.id, 'techniques')}
                                onClick={(e) => e.stopPropagation()}
                                aria-label={technique.label}
                                className={`mt-1 ${isSelected ? 'data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : ''}`}
                              />
                              <div className="flex-1">
                                <h4 className="font-medium mb-1 flex items-center gap-2">
                                  <Zap className="w-4 h-4 text-yellow-500" />
                                  {technique.label}
                                  {technique.requiresRuntime && (
                                    <Badge variant="secondary" className="text-xs">
                                      Multi-step
                                    </Badge>
                                  )}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {technique.description}
                                </p>
                                <div className="mt-2 text-xs text-gray-500 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 p-2 rounded">
                                  <strong>Ideale per:</strong> {technique.useCase}
                                </div>
                                {technique.tip && (
                                  <p className="mt-2 text-xs font-medium italic text-purple-700 dark:text-purple-300 bg-purple-100/60 dark:bg-purple-900/30 p-2 rounded">
                                    💡 {technique.tip}
                                  </p>
                                )}
                                {combinesWith.length > 0 && (
                                  <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                                    <strong>Combina con:</strong> {combinesWith.join(", ")}
                                  </p>
                                )}
                                {technique.requiresRuntime && technique.runtimeNote && (
                                  <p className="mt-2 text-xs italic text-amber-700 dark:text-amber-300">
                                    {technique.runtimeNote}
                                  </p>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Card className="border-2 border-purple-200 dark:border-purple-800 transition-colors duration-200">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-500" />
                  Struttura del prompt
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Scegli come impaginare il prompt generato: testo semplice, delimitatori XML o Markdown.
                </p>
                <div
                  role="group"
                  aria-label="Struttura del prompt"
                  className="flex flex-wrap gap-2"
                >
                  {promptStyleOptions.map((option) => (
                    <Button
                      key={option.value}
                      type="button"
                      variant={formData.promptStyle === option.value ? "default" : "outline"}
                      aria-pressed={formData.promptStyle === option.value}
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, promptStyle: option.value }))
                      }
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  {promptStyleHelp.map((item) => {
                    const isActive = formData.promptStyle === item.value;
                    return (
                      <div
                        key={item.value}
                        className={`rounded-lg border p-3 text-sm transition-colors ${
                          isActive
                            ? "border-purple-400 bg-purple-50 dark:border-purple-500 dark:bg-purple-900/30"
                            : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
                        }`}
                      >
                        <p className="font-medium flex flex-wrap items-center gap-2">
                          {item.title}
                          {isActive && (
                            <span className="text-xs font-normal text-purple-700 dark:text-purple-300">
                              (selezionata)
                            </span>
                          )}
                        </p>
                        <p className="mt-1 text-xs text-gray-700 dark:text-gray-300">
                          <strong>Quando usarla:</strong> {item.when}
                        </p>
                        <p className="mt-1 text-xs text-gray-700 dark:text-gray-300">
                          <strong>Pro:</strong> {item.pro}
                        </p>
                        <p className="text-xs text-gray-700 dark:text-gray-300">
                          <strong>Contro:</strong> {item.contro}
                        </p>
                        <pre
                          aria-label={item.exampleLabel}
                          className="mt-2 overflow-x-auto rounded bg-gray-100 p-2 text-xs text-gray-800 dark:bg-gray-900 dark:text-gray-100"
                        >
                          <code>{item.example}</code>
                        </pre>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                  Se il modello ignora le sezioni → passa a XML. Se l'output va pubblicato o riletto da umani → Markdown.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 border-green-200 dark:border-green-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-green-800 dark:text-green-200 mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  💡 Combinazioni Efficaci
                </h4>
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p><strong>🧠 Problemi complessi:</strong></p>
                    <p className="text-green-700 dark:text-green-300">Step-back + Chain-of-Thought</p>
                  </div>
                  <div>
                    <p><strong>🪜 Compiti lunghi:</strong></p>
                    <p className="text-green-700 dark:text-green-300">Least-to-Most + Plan-and-Solve</p>
                  </div>
                  <div>
                    <p><strong>✅ Massima accuratezza:</strong></p>
                    <p className="text-green-700 dark:text-green-300">Chain-of-Verification + Self-Refine</p>
                  </div>
                  <div>
                    <p><strong>🤖 Output per software:</strong></p>
                    <p className="text-green-700 dark:text-green-300">Output JSON strutturato + Guardrail e divieti espliciti</p>
                  </div>
                  <div>
                    <p><strong>📚 Dati incerti o fonti esterne:</strong></p>
                    <p className="text-green-700 dark:text-green-300">Grounding anti-allucinazione + Retrieval Augmented (multi-step)</p>
                  </div>
                  <div>
                    <p><strong>🎨 Contenuti creativi:</strong></p>
                    <p className="text-green-700 dark:text-green-300">Few-Shot + Role-Playing</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 7:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">🧪</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Esempi di Input/Output
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Fornisci esempi per guidare l'IA verso il risultato desiderato
              </p>
            </div>

            <Card className="border-l-4 border-l-teal-500 bg-teal-50 dark:bg-teal-900/20 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <TestTube className="w-5 h-5 text-teal-600 dark:text-teal-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-teal-800 dark:text-teal-200 mb-2">
                      🧪 Potenza degli Esempi
                    </h4>
                    <p className="text-sm text-teal-700 dark:text-teal-300">
                      Gli esempi sono uno dei modi più efficaci per comunicare le tue aspettative all'IA. 
                      Mostrano il formato, lo stile e il livello di dettaglio desiderato.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6">
              <div className="group">
                <Label htmlFor="exampleInput" className="flex items-center gap-2 text-base font-medium mb-2">
                  <Edit3 className="w-4 h-4 text-blue-500" />
                  Esempio di Input
                </Label>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Mostra un esempio del tipo di input che fornirai all'IA
                </p>
                <textarea
                  id="exampleInput"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 transition-all duration-200 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 hover:border-gray-400 dark:hover:border-gray-500"
                  rows={4}
                  value={formData.exampleInput}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, exampleInput: e.target.value }))
                  }
                  placeholder="Inserisci un esempio rappresentativo dell'input che fornirai..."
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1">📥 Suggerimenti per l'input di esempio:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Usa dati realistici ma non sensibili</li>
                    <li>• Includi la varietà di casi che potresti avere</li>
                    <li>• Mostra la struttura e il formato tipico</li>
                    <li>• Evidenzia elementi chiave o problematici</li>
                  </ul>
                </div>
              </div>

              <div className="group">
                <Label htmlFor="exampleOutput" className="flex items-center gap-2 text-base font-medium mb-2">
                  <Edit3 className="w-4 h-4 text-green-500" />
                  Esempio di Output Atteso
                </Label>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Mostra esattamente come dovrebbe essere la risposta ideale
                </p>
                <textarea
                  id="exampleOutput"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 transition-all duration-200 focus:border-green-500 dark:focus:border-green-400 focus:ring-2 focus:ring-green-200 dark:focus:ring-green-800 hover:border-gray-400 dark:hover:border-gray-500"
                  rows={4}
                  value={formData.exampleOutput}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, exampleOutput: e.target.value }))
                  }
                  placeholder="Mostra la risposta perfetta che ti aspetti dall'IA..."
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1">📤 Suggerimenti per l'output di esempio:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Mostra il formato esatto desiderato</li>
                    <li>• Includi il livello di dettaglio appropriato</li>
                    <li>• Evidenzia lo stile e il tono corretti</li>
                    <li>• Dimostra come gestire casi particolari</li>
                  </ul>
                </div>
              </div>
            </div>

            <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border-purple-200 dark:border-purple-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-purple-800 dark:text-purple-200 mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  ✨ Esempi per Diversi Casi d'Uso
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>📧 Email Marketing:</strong></p>
                    <p className="text-purple-700 dark:text-purple-300 mb-2">
                      Input: "Prodotto: Corso online di fotografia, Target: Principianti"
                    </p>
                    <p className="text-purple-700 dark:text-purple-300">
                      Output: Email con oggetto accattivante, benefici chiari, call-to-action
                    </p>
                    
                    <p className="mt-3"><strong>📊 Analisi Dati:</strong></p>
                    <p className="text-purple-700 dark:text-purple-300 mb-2">
                      Input: "Vendite Q1: 150k, Q2: 180k, Q3: 165k, Q4: 200k"
                    </p>
                    <p className="text-purple-700 dark:text-purple-300">
                      Output: Trend identificati, insights chiave, raccomandazioni
                    </p>
                  </div>
                  <div>
                    <p><strong>📱 Social Media:</strong></p>
                    <p className="text-purple-700 dark:text-purple-300 mb-2">
                      Input: "Evento: Lancio prodotto, Piattaforma: Instagram"
                    </p>
                    <p className="text-purple-700 dark:text-purple-300">
                      Output: Post con hashtag, caption coinvolgente, emoji
                    </p>
                    
                    <p className="mt-3"><strong>📚 Documentazione:</strong></p>
                    <p className="text-purple-700 dark:text-purple-300 mb-2">
                      Input: "Funzione: login utente, Parametri: email, password"
                    </p>
                    <p className="text-purple-700 dark:text-purple-300">
                      Output: Guida step-by-step, esempi di codice, troubleshooting
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 8:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Checklist di Verifica
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Definisci i criteri per valutare la qualità della risposta
              </p>
            </div>

            <Card className="border-l-4 border-l-green-500 bg-green-50 dark:bg-green-900/20 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">
                      ✅ Controllo Qualità Automatico
                    </h4>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      La checklist guida l'IA nell'auto-valutazione, migliorando la qualità 
                      e riducendo errori. È come avere un editor interno che verifica ogni risposta.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="group">
              <Label className="flex items-center gap-2 text-base font-medium mb-4">
                <Sparkles className="w-4 h-4 text-green-500" />
                Criteri di Verifica
              </Label>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Personalizza o aggiungi criteri specifici per il tuo caso d'uso
              </p>
              
              <div className="space-y-3 p-4 border-2 border-dashed border-green-200 dark:border-green-800 rounded-lg bg-green-50/30 dark:bg-green-900/10">
                {formData.verificationChecks.map((check, index) => (
                  <div key={checkIds[index] ?? `check-${index}`} className="flex items-center gap-3 p-3 border-2 rounded-lg bg-white dark:bg-gray-800 transition-all duration-200 hover:border-green-300 dark:hover:border-green-700 group">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <input
                      aria-label={`Verifica ${index + 1}`}
                      className="flex-1 bg-transparent border-none outline-none text-gray-900 dark:text-gray-100 focus:ring-0"
                      value={check}
                      onChange={(e) => {
                        const newChecks = [...formData.verificationChecks];
                        newChecks[index] = e.target.value;
                        setFormData((prev) => ({ ...prev, verificationChecks: newChecks }));
                      }}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const newChecks = formData.verificationChecks.filter((_, i) => i !== index);
                        setFormData((prev) => ({ ...prev, verificationChecks: newChecks }));
                      }}
                      className="text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ✕
                    </Button>
                  </div>
                ))}
              </div>

              <Button
                variant="outline"
                onClick={() => {
                  setFormData((prev) => ({
                    ...prev,
                    verificationChecks: [...prev.verificationChecks, "Nuovo criterio di verifica"]
                  }));
                }}
                className="mt-3 w-full border-2 border-dashed border-green-300 dark:border-green-700 hover:border-green-400 dark:hover:border-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
              >
                + Aggiungi Criterio
              </Button>
            </div>

            <Card className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 border-blue-200 dark:border-blue-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-blue-800 dark:text-blue-200 mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  💡 Esempi di Criteri Efficaci
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>📝 Contenuti:</strong></p>
                    <ul className="text-blue-700 dark:text-blue-300 space-y-1 mt-1">
                      <li>• Informazioni accurate e aggiornate</li>
                      <li>• Linguaggio appropriato al target</li>
                      <li>• Struttura logica e coerente</li>
                      <li>• Call-to-action chiare</li>
                    </ul>
                    
                    <p className="mt-3"><strong>📊 Analisi:</strong></p>
                    <ul className="text-blue-700 dark:text-blue-300 space-y-1 mt-1">
                      <li>• Dati citati correttamente</li>
                      <li>• Conclusioni supportate da evidenze</li>
                      <li>• Trend identificati chiaramente</li>
                      <li>• Raccomandazioni actionable</li>
                    </ul>
                  </div>
                  <div>
                    <p><strong>🎨 Creativi:</strong></p>
                    <ul className="text-blue-700 dark:text-blue-300 space-y-1 mt-1">
                      <li>• Tono coerente con il brand</li>
                      <li>• Messaggio chiaro e memorabile</li>
                      <li>• Elementi visivi descritti</li>
                      <li>• Engagement potenziale alto</li>
                    </ul>
                    
                    <p className="mt-3"><strong>🔧 Tecnici:</strong></p>
                    <ul className="text-blue-700 dark:text-blue-300 space-y-1 mt-1">
                      <li>• Sintassi corretta</li>
                      <li>• Esempi funzionanti</li>
                      <li>• Best practices seguite</li>
                      <li>• Documentazione completa</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-yellow-800 dark:text-yellow-200 mb-3 flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  🎯 Suggerimenti per Criteri Efficaci
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>🎯 Sii Specifico:</strong></p>
                    <p className="text-yellow-700 dark:text-yellow-300">
                      Invece di "buona qualità", scrivi "massimo 2 errori grammaticali"
                    </p>
                    
                    <p className="mt-2"><strong>📏 Quantifica:</strong></p>
                    <p className="text-yellow-700 dark:text-yellow-300">
                      "Almeno 3 fonti citate", "Massimo 500 parole"
                    </p>
                  </div>
                  <div>
                    <p><strong>🔍 Verifica Obiettiva:</strong></p>
                    <p className="text-yellow-700 dark:text-yellow-300">
                      Criteri che possono essere verificati oggettivamente
                    </p>
                    
                    <p className="mt-2"><strong>⚖️ Priorità:</strong></p>
                    <p className="text-yellow-700 dark:text-yellow-300">
                      Metti i criteri più importanti per primi
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 9:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Il Tuo Prompt è Pronto!
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Ecco il prompt completo generato con tutte le tue specifiche
              </p>
            </div>

            <Card className="border-2 border-blue-200 dark:border-blue-800 transition-colors duration-200">
              <CardHeader>
                <CardTitle className="text-blue-800 dark:text-blue-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Prompt Generato
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyToClipboard}
                      className="flex items-center gap-2 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-green-600" />
                          Copiato!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copia negli Appunti
                        </>
                      )}
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre
                  aria-label="Prompt generato completo"
                  className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900 p-4 rounded border max-h-96 overflow-y-auto transition-colors duration-200"
                >
                  {promptText}
                </pre>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-2 border-green-200 dark:border-green-800 transition-colors duration-200 hover:shadow-md">
                <CardHeader>
                  <CardTitle className="text-green-800 dark:text-green-200 flex items-center gap-2">
                    <Copy className="w-5 h-5" />
                    Condividi & Copia
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
                    Struttura consigliata: Testo per chat generiche, XML per Claude e prompt complessi, Markdown per documenti da pubblicare.
                  </p>
                  <ExportOptions
                    prompt={promptText}
                    formData={formData}
                  />
                </CardContent>
              </Card>

              <Card className="border-2 border-purple-200 dark:border-purple-800 transition-colors duration-200 hover:shadow-md">
                <CardHeader>
                  <CardTitle className="text-purple-800 dark:text-purple-200 flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    Gestione Versioni
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={handleSaveToLibrary}
                    className="w-full flex items-center gap-2 bg-purple-600 hover:bg-purple-700"
                  >
                    <Save className="w-4 h-4" />
                    Salva nella Libreria
                  </Button>
                  
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <VersionManager
                      currentFormData={formData}
                      refreshToken={libraryVersion}
                      onLoadVersion={(data) =>
                        setFormData({
                          ...EMPTY_FORM_DATA,
                          ...data,
                          promptStyle: data.promptStyle ?? "plain",
                        })
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {selectedRuntimeTechniques.length > 0 && (
              <div
                role="status"
                className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-200"
              >
                ⚠️ Tecniche Multi-step selezionate: {selectedRuntimeTechniques.map((technique) => technique.label).join(", ")}. Il prompt contiene la loro emulazione in una sola risposta; per il comportamento reale servono più chiamate al modello (campionamenti, ricerca ad albero o documenti da recuperare).
              </div>
            )}

            <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800 transition-colors duration-200">
              <CardContent className="p-6">
                <h4 className="font-bold text-yellow-800 dark:text-yellow-200 mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  🎯 Prossimi Passi Suggeriti
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>🧪 Testa il prompt:</strong></p>
                    <p className="text-yellow-700 dark:text-yellow-300">Provalo su 2-3 input diversi, non solo quello di esempio</p>
                  </div>
                  <div>
                    <p><strong>🧱 Scegli la struttura:</strong></p>
                    <p className="text-yellow-700 dark:text-yellow-300">Testo per chat generiche, XML per modelli che seguono bene i tag, Markdown per documenti leggibili</p>
                  </div>
                  <div>
                    <p><strong>🎯 Sfrutta le istruzioni operative:</strong></p>
                    <p className="text-yellow-700 dark:text-yellow-300">Le tecniche selezionate ora iniettano istruzioni reali, non solo etichette</p>
                  </div>
                  <div>
                    <p><strong>📎 Aggiungi esempi (few-shot):</strong></p>
                    <p className="text-yellow-700 dark:text-yellow-300">1-3 coppie input/output migliorano formato e stile</p>
                  </div>
                  <div>
                    <p><strong>🔬 Confronta varianti:</strong></p>
                    <p className="text-yellow-700 dark:text-yellow-300">Salva due versioni e confronta gli output (A/B manuale)</p>
                  </div>
                  <div>
                    <p><strong>📚 Salva e versiona:</strong></p>
                    <p className="text-yellow-700 dark:text-yellow-300">Mantieni una libreria di prompt testati</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return <div>Step non implementato</div>;
    }
  };

  const selectedRuntimeTechniques = formData.techniques
    .map((id) => getTechnique(id))
    .filter((technique): technique is Technique => Boolean(technique) && technique.requiresRuntime);

  const isPreviewVisible = showPreview && currentStep < steps.length;

  return (
    <div className="max-w-7xl mx-auto">
      {showTemplateSelector && (
        <Dialog open={showTemplateSelector} onOpenChange={setShowTemplateSelector}>
          <DialogContent className="max-w-7xl max-h-[90vh] overflow-hidden p-0">
            <DialogTitle className="sr-only">Scegli un Template</DialogTitle>
            <TemplateSelector
              onSelectTemplate={handleSelectTemplate}
              onClose={() => setShowTemplateSelector(false)}
            />
          </DialogContent>
        </Dialog>
      )}

      <div className="mb-8">
        <Progress
          value={(currentStep / steps.length) * 100}
          className="mb-4 h-3"
        />
        <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
          <div className="flex-1">
            <span>Passo {currentStep} di {steps.length}</span>
            <span className="hidden sm:inline"> - {steps[currentStep - 1]}</span>
          </div>
          {currentStep < steps.length && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-2"
            >
              {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="hidden sm:inline">{showPreview ? "Nascondi Anteprima" : "Mostra Anteprima"}</span>
            </Button>
          )}
        </div>
      </div>

      {draftSavedAt && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
          <span>💾 Bozza salvata automaticamente alle {draftSavedAt}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetWizard}
            className="h-7 px-2 text-xs"
          >
            Scarta bozza
          </Button>
        </div>
      )}

      {/* Pulsanti di navigazione superiori */}
      <div className="mb-6">
        <NavigationButtons />
      </div>

      <div className={`grid grid-cols-1 lg:gap-8 ${isPreviewVisible ? 'lg:grid-cols-3' : ''}`}>
        {/* Colonna principale del Wizard */}
        <div className={isPreviewVisible ? 'lg:col-span-2' : ''}>
          <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg mb-8 border border-gray-200 dark:border-gray-700 transition-colors duration-200">
            {renderStep()}
          </div>
        </div>

        {/* Colonna Anteprima */}
        {isPreviewVisible && (
          <div className="hidden lg:block lg:col-span-1">
            <PromptPreview promptText={promptText} />
          </div>
        )}
      </div>

      {/* Pulsanti di navigazione inferiori */}
      <NavigationButtons />
    </div>
  );
};