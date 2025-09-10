"use client";

import { useState } from "react";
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
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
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
import { FormData } from "@/types/prompt";
import { PromptTemplate } from "@/data/templates";
import { showSuccess, showError } from "@/utils/toast";
import { PromptPreview } from "@/components/PromptPreview";

export const PromptGeneratorWizard = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [appliedTemplate, setAppliedTemplate] = useState<PromptTemplate | null>(null);
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [formData, setFormData] = useState<FormData>({
    role: "",
    context: "",
    task: "",
    format: [],
    style: [],
    tone: [],
    length: "",
    mustInclude: "",
    avoid: "",
    consider: "",
    temperature: 0.7,
    maxTokens: 1000,
    stopSequences: "",
    topP: 1,
    techniques: [],
    exampleInput: "",
    exampleOutput: "",
    verificationChecks: [
      "Hai compreso il testo/compito",
      "Hai rispettato vincoli e formato output",
      "Il risultato è coerente e pulito",
      "Non ci sono errori o allucinazioni",
    ],
    customFields: [],
  });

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

  const techniqueOptions = [
    "Chain-of-Thought",
    "Few-Shot",
    "Zero-Shot",
    "Role-Playing",
    "Self-Consistency",
    "Generated Knowledge",
    "Complexity-Based",
    "Tree of Thoughts",
    "Retrieval Augmented",
    "Step-by-Step",
  ];

  const generatePromptText = () => {
    return `PROMPT COMPLETO PER INTELLIGENZA ARTIFICIALE

DEFINIZIONE DEL RUOLO
Sei un/una ${formData.role || '[RUOLO NON SPECIFICATO]'}. Questo ruolo definisce la tua expertise e il punto di vista da cui affronterai il compito.

CONTESTO OPERATIVO
L'attività si svolge nel seguente scenario: ${formData.context || '[CONTESTO NON SPECIFICATO]'}. È importante che tu comprenda questo ambiente per fornire risposte pertinenti e contestualizzate.

COMPITO PRINCIPALE
Il tuo compito specifico è: ${formData.task || '[COMPITO NON SPECIFICATO]'}. Concentrati su questo obiettivo principale e assicurati che ogni parte della tua risposta contribuisca al suo raggiungimento.

FORMATO DELLA RISPOSTA
${formData.format.length > 0 ? `La tua risposta deve seguire questi formati:\n${formData.format.map((f, i) => `${i + 1}. ${f}`).join('\n')}` : 'Non è stato specificato un formato particolare per la risposta.'}

STILE E TONO
${formData.style.length > 0 || formData.tone.length > 0 ? `Adotta le seguenti caratteristiche stilistiche:\n${formData.style.map(s => `- Stile: ${s}`).join('\n')}\n${formData.tone.map(t => `- Linguaggio: ${t}`).join('\n')}` : 'Non sono state specificate preferenze particolari per stile e tono.'}

VINCOLI E REQUISITI SPECIFICI
${formData.length ? `Lunghezza richiesta: ${formData.length}` : ''}
${formData.mustInclude ? `\nElementi da includere obbligatoriamente: ${formData.mustInclude}` : ''}
${formData.avoid ? `\nEvita assolutamente: ${formData.avoid}` : ''}
${formData.consider ? `\nTieni presente che: ${formData.consider}` : ''}

PARAMETRI TECNICI DEL MODELLO
Temperature impostata a ${formData.temperature}
Lunghezza massima: ${formData.maxTokens} token
${formData.topP !== 1 ? `Top P: ${formData.topP}` : ''}
${formData.stopSequences ? `Sequenze di stop: ${formData.stopSequences}` : ''}

TECNICHE DI PROMPTING APPLICATE
${formData.techniques.length > 0 ? `Questo prompt utilizza le seguenti tecniche:\n${formData.techniques.map(tech => `- ${tech}`).join('\n')}` : 'Non sono state specificate tecniche particolari di prompting.'}

ESEMPI DI RIFERIMENTO
${formData.exampleInput ? `Esempio di input: ${formData.exampleInput}` : 'Nessun esempio di input fornito.'}
${formData.exampleOutput ? `Esempio di output atteso: ${formData.exampleOutput}` : 'Nessun esempio di output fornito.'}

CHECKLIST DI VERIFICA FINALE
Prima di fornire la tua risposta, verifica che:
${formData.verificationChecks.map(check => `- ${check}`).join('\n')}

ISTRUZIONI FINALI
Ora procedi con il compito richiesto, tenendo conto di tutte le indicazioni fornite.`;
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatePromptText());
      setCopied(true);
      showSuccess("Prompt copiato negli appunti!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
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
        prompt: generatePromptText(),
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
    } catch (err) {
      showError("Errore durante il salvataggio nella libreria");
    }
  };

  const handleSelectTemplate = (template: PromptTemplate) => {
    setAppliedTemplate(template);
    setFormData((prev) => ({
      ...prev,
      ...template.presets,
      verificationChecks: [
        "Hai compreso il testo/compito",
        "Hai rispettato vincoli e formato output",
        "Il risultato è coerente e pulito",
        "Non ci sono errori o allucinazioni",
      ],
    }));
  };

  const clearTemplate = () => {
    setAppliedTemplate(null);
    setFormData((prev) => ({
      ...prev,
      role: "",
      context: "",
      task: "",
      format: [],
      style: [],
      tone: [],
      length: "",
      mustInclude: "",
      avoid: "",
      consider: "",
      temperature: 0.7,
      maxTokens: 1000,
      techniques: [],
    }));
  };

  const nextStep = () => setCurrentStep((s) => Math.min(s + 1, steps.length));
  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 1));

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
        className="flex items-center gap-2 border-black text-black hover:bg-gray-100 hover:text-black dark:border-white dark:text-white dark:hover:bg-gray-800 dark:hover:text-white"
      >
        <ChevronLeft className="w-4 h-4" />
        Indietro
      </Button>

      {currentStep < steps.length ? (
        <Button
          onClick={nextStep}
          size="lg"
          className="flex items-center gap-2 bg-black text-white hover:bg-gray-100 hover:text-black dark:bg-white dark:text-black dark:hover:bg-gray-800 dark:hover:text-white"
        >
          Avanti
          <ChevronRight className="w-4 h-4" />
        </Button>
      ) : (
        <Button
          onClick={() => window.location.reload()}
          size="lg"
          variant="outline"
          className="flex items-center gap-2 border-black text-black hover:bg-gray-100 hover:text-black dark:border-white dark:text-white dark:hover:bg-gray-800 dark:hover:text-white"
        >
          🔄 Ricomincia
        </Button>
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
              <h3 className="text-2xl font-bold text-black dark:text-white mb-2">
                Ruolo & Contesto
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Definisci chi sei e in quale ambiente operi
              </p>
            </div>

            <Card className="border-l-4 border-l-black bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-black dark:text-white mt-0.5" />
                  <div>
                    <h4 className="font-medium text-black dark:text-white mb-2">
                      💡 Perché è importante?
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Il ruolo definisce l'expertise e la prospettiva dell'IA. Il contesto fornisce 
                      l'ambiente operativo necessario per risposte pertinenti e accurate.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-gray-200 bg-white dark:bg-black transition-colors duration-200 hover:shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-black dark:text-white">
                  <FileText className="w-5 h-5" />
                  Template Predefiniti
                </CardTitle>
              </CardHeader>
              <CardContent>
                {appliedTemplate ? (
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 transition-colors duration-200">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{appliedTemplate.icon}</span>
                      <div>
                        <h4 className="font-medium text-black dark:text-white">{appliedTemplate.name}</h4>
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
                        className="hover:bg-gray-100 hover:text-black dark:hover:bg-gray-800 dark:hover:text-white border-black dark:border-white text-black dark:text-white"
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Cambia
                      </Button>
                      <Button variant="outline" size="sm" onClick={clearTemplate} className="border-black dark:border-white text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-white">
                        Rimuovi
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg hover:border-gray-300 dark:hover:border-gray-700 transition-colors cursor-pointer" onClick={() => setShowTemplateSelector(true)}>
                    <Sparkles className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-500 mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Inizia rapidamente con un template ottimizzato per il tuo caso d'uso
                    </p>
                    <Button onClick={() => setShowTemplateSelector(true)} className="bg-black text-white hover:bg-gray-100 hover:text-black dark:bg-white dark:text-black dark:hover:bg-gray-800 dark:hover:text-white">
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
                  <Edit3 className="w-4 h-4 text-black dark:text-white" />
                  Ruolo
                </Label>
                <input
                  id="role"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-black text-black dark:text-white border-gray-200 dark:border-gray-800 transition-all duration-200 focus:border-black dark:focus:border-white focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-800 hover:border-gray-300 dark:hover:border-gray-700"
                  value={formData.role}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, role: e.target.value }))
                  }
                  placeholder="Es. copywriter senior, data analyst, consulente marketing"
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">📝 Esempi di ruoli efficaci:</p>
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
                  <Edit3 className="w-4 h-4 text-black dark:text-white" />
                  Contesto
                </Label>
                <textarea
                  id="context"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-black text-black dark:text-white border-gray-200 dark:border-gray-800 transition-all duration-200 focus:border-gray-400 dark:focus:border-gray-500 focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-800 hover:border-gray-300 dark:hover:border-gray-700"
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
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">🎯 Elementi da includere:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Settore di riferimento (es. e-commerce, SaaS, fintech)</li>
                    <li>• Target audience (es. PMI, millennials, professionisti)</li>
                    <li>• Obiettivi business (es. aumentare conversioni, brand awareness)</li>
                    <li>• Vincoli specifici (es. budget limitato, mercato competitivo)</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="group">
              <Label htmlFor="task" className="flex items-center gap-2 text-base font-medium mb-2">
                <Edit3 className="w-4 h-4 text-black dark:text-white" />
                Compito
              </Label>
              <textarea
                id="task"
                className="w-full p-3 border-2 rounded-lg bg-white dark:bg-black text-black dark:text-white border-gray-200 dark:border-gray-800 transition-all duration-200 focus:border-gray-400 dark:focus:border-gray-500 focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-800 hover:border-gray-300 dark:hover:border-gray-700"
                rows={3}
                value={formData.task}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, task: e.target.value }))
                }
                placeholder="Cosa deve fare l'IA? Sii specifico e dettagliato..."
              />
              <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                <p className="font-medium mb-1 text-black dark:text-white">✅ Esempi di compiti ben definiti:</p>
                <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                  <li>• Scrivi una email di follow-up per clienti che hanno abbandonato il carrello</li>
                  <li>• Analizza i dati di vendita Q3 e identifica 3 trend principali</li>
                  <li>• Crea un piano di content marketing per il lancio di un nuovo prodotto</li>
                  <li>• Ottimizza questa landing page per migliorare il tasso di conversione</li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-2xl font-bold text-black dark:text-white mb-2">
                Compito & Formato
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Specifica il compito dettagliato e il formato della risposta
              </p>
            </div>

            <Card className="border-l-4 border-l-black bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Target className="w-5 h-5 text-black dark:text-white mt-0.5" />
                  <div>
                    <h4 className="font-medium text-black dark:text-white mb-2">
                      🎯 Definizione del Compito
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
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
                <Edit3 className="w-4 h-4 text-black dark:text-white" />
                Descrizione Dettagliata del Compito
              </Label>
              <textarea
                id="task-detailed"
                className="w-full p-3 border-2 rounded-lg bg-white dark:bg-black text-black dark:text-white border-gray-200 dark:border-gray-800 transition-all duration-200 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 hover:border-gray-300 dark:hover:border-gray-700"
                rows={4}
                value={formData.task}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, task: e.target.value }))
                }
                placeholder="Descrivi in dettaglio cosa deve fare l'IA, includendo obiettivi, vincoli e aspettative..."
              />
              <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                <p className="font-medium mb-2 text-black dark:text-white">📋 Struttura consigliata per il compito:</p>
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
                <Sparkles className="w-4 h-4 text-black dark:text-white" />
                Formato della Risposta
              </Label>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Seleziona uno o più formati per strutturare la risposta dell'IA
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900">
                {formatOptions.map((format) => (
                  <div key={format} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <Checkbox
                      id={`format-${format}`}
                      checked={formData.format.includes(format)}
                      onCheckedChange={() => 
                        toggleArrayItem(formData.format, format, 'format')
                      }
                      className="data-[state=checked]:bg-black data-[state=checked]:border-black dark:data-[state=checked]:bg-white dark:data-[state=checked]:border-white"
                    />
                    <Label 
                      htmlFor={`format-${format}`}
                      className="text-sm cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                    >
                      {format}
                    </Label>
                  </div>
                ))}
              </div>
              <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                <p className="font-medium mb-2 text-black dark:text-white">💡 Suggerimenti per i formati:</p>
                <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                  <li>• <strong>Lista puntata:</strong> Ideale per elenchi e riassunti</li>
                  <li>• <strong>Tabella:</strong> Perfetta per confronti e dati strutturati</li>
                  <li>• <strong>JSON:</strong> Per dati che verranno elaborati da sistemi</li>
                  <li>• <strong>Markdown:</strong> Per contenuti che verranno pubblicati</li>
                </ul>
              </div>
            </div>

            <div className="group">
              <Label htmlFor="length" className="flex items-center gap-2 text-base font-medium mb-2">
                <Edit3 className="w-4 h-4 text-black dark:text-white" />
                Lunghezza Desiderata
              </Label>
              <input
                id="length"
                className="w-full p-3 border-2 rounded-lg bg-white dark:bg-black text-black dark:text-white border-gray-200 dark:border-gray-800 transition-all duration-200 focus:border-black dark:focus:border-white focus:ring-2 focus:ring-gray-200 dark:focus:ring-gray-800 hover:border-gray-300 dark:hover:border-gray-700"
                value={formData.length}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, length: e.target.value }))
                }
                placeholder="Es. 200-300 parole, 5 punti, 1 pagina, breve riassunto..."
              />
              <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                <p className="font-medium mb-1 text-black dark:text-white">📏 Esempi di specifiche di lunghezza:</p>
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
              <h3 className="text-2xl font-bold text-black dark:text-white mb-2">
                Stile & Tono
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Definisci lo stile di scrittura e il tono di comunicazione
              </p>
            </div>

            <Card className="border-l-4 border-l-black bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Palette className="w-5 h-5 text-black dark:text-white mt-0.5" />
                  <div>
                    <h4 className="font-medium text-black dark:text-white mb-2">
                      🎨 Importanza di Stile e Tono
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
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
                  <Sparkles className="w-4 h-4 text-black dark:text-white" />
                  Stile di Scrittura
                </Label>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Come deve essere strutturata e presentata l'informazione
                </p>
                <div className="space-y-2 p-4 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900">
                  {styleOptions.map((style) => (
                    <div key={style} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                      <Checkbox
                        id={`style-${style}`}
                        checked={formData.style.includes(style)}
                        onCheckedChange={() => 
                          toggleArrayItem(formData.style, style, 'style')
                        }
                        className="data-[state=checked]:bg-black data-[state=checked]:border-black dark:data-[state=checked]:bg-white dark:data-[state=checked]:border-white"
                      />
                      <Label 
                        htmlFor={`style-${style}`}
                        className="text-sm cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                      >
                        {style}
                      </Label>
                    </div>
                  ))}
                </div>
                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">📝 Guida agli stili:</p>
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
                  <Sparkles className="w-4 h-4 text-black dark:text-white" />
                  Tono di Comunicazione
                </Label>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  L'atteggiamento emotivo e il registro linguistico
                </p>
                <div className="space-y-2 p-4 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900">
                  {toneOptions.map((tone) => (
                    <div key={tone} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                      <Checkbox
                        id={`tone-${tone}`}
                        checked={formData.tone.includes(tone)}
                        onCheckedChange={() => 
                          toggleArrayItem(formData.tone, tone, 'tone')
                        }
                        className="data-[state=checked]:bg-black data-[state=checked]:border-black dark:data-[state=checked]:bg-white dark:data-[state=checked]:border-white"
                      />
                      <Label 
                        htmlFor={`tone-${tone}`}
                        className="text-sm cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                      >
                        {tone}
                      </Label>
                    </div>
                  ))}
                </div>
                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">🗣️ Guida ai toni:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• <strong>Formale:</strong> Rispettoso, istituzionale, distaccato</li>
                    <li>• <strong>Amichevole:</strong> Caloroso, accessibile, personale</li>
                    <li>• <strong>Entusiasta:</strong> Energico, motivante, positivo</li>
                    <li>• <strong>Autorevole:</strong> Esperto, sicuro, credibile</li>
                  </ul>
                </div>
              </div>
            </div>

            <Card className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-black dark:text-white mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  💡 Combinazioni Efficaci
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>📧 Email Marketing:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Persuasivo + Amichevole + Entusiasta</p>
                    
                    <p className="mt-2"><strong>📊 Report Aziendale:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Professionale + Informativo + Formale</p>
                  </div>
                  <div>
                    <p><strong>📱 Social Media:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Creativo + Amichevole + Semplice</p>
                    
                    <p className="mt-2"><strong>📚 Documentazione:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Tecnico + Informativo + Divulgativo</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">🛡️</div>
              <h3 className="text-2xl font-bold text-black dark:text-white mb-2">
                Vincoli e Requisiti
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Definisci cosa includere, cosa evitare e considerazioni speciali
              </p>
            </div>

            <Card className="border-l-4 border-l-red-500 bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-red-500 dark:text-red-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-black dark:text-white mb-2">
                      🛡️ Perché i Vincoli sono Cruciali
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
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
                  <Edit3 className="w-4 h-4 text-black dark:text-white" />
                  Elementi da Includere Obbligatoriamente
                </Label>
                <textarea
                  id="mustInclude"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-black text-black dark:text-white border-gray-200 dark:border-gray-800 transition-all duration-200 focus:border-green-500 dark:focus:border-green-400 focus:ring-2 focus:ring-green-200 dark:focus:ring-green-800 hover:border-gray-300 dark:hover:border-gray-700"
                  rows={3}
                  value={formData.mustInclude}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, mustInclude: e.target.value }))
                  }
                  placeholder="Specifica informazioni, sezioni o elementi che devono essere sempre presenti..."
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">✅ Esempi di elementi da includere:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Call-to-action specifiche (es. "Contattaci oggi")</li>
                    <li>• Informazioni legali o disclaimer</li>
                    <li>• Dati specifici o statistiche</li>
                    <li>• Riferimenti a brand, prodotti o servizi</li>
                  </ul>
                </div>
              </div>

              <div className="group">
                <Label htmlFor="avoid" className="flex items-center gap-2 text-base font-medium mb-2">
                  <Edit3 className="w-4 h-4 text-red-500 dark:text-red-400" />
                  Cosa Evitare Assolutamente
                </Label>
                <textarea
                  id="avoid"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-black text-red-500 dark:text-red-400 border-red-200 dark:border-red-800 transition-all duration-200 focus:border-red-500 dark:focus:border-red-400 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-800 hover:border-gray-300 dark:hover:border-gray-700"
                  rows={3}
                  value={formData.avoid}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, avoid: e.target.value }))
                  }
                  placeholder="Specifica contenuti, toni o approcci da evitare completamente..."
                />
                <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-red-600 dark:text-red-400">❌ Esempi di cosa evitare:</p>
                  <ul className="text-red-600 dark:text-red-400 space-y-1">
                    <li>• Linguaggio offensivo o controverso</li>
                    <li>• Riferimenti a competitor specifici</li>
                    <li>• Informazioni mediche o legali non verificate</li>
                    <li>• Promesse irrealistiche o fuorvianti</li>
                  </ul>
                </div>
              </div>

              <div className="group">
                <Label htmlFor="consider" className="flex items-center gap-2 text-base font-medium mb-2">
                  <Edit3 className="w-4 h-4 text-black dark:text-white" />
                  Considerazioni Speciali
                </Label>
                <textarea
                  id="consider"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-black text-black dark:text-white border-gray-200 dark:border-gray-800 transition-all duration-200 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 hover:border-gray-300 dark:hover:border-gray-700"
                  rows={3}
                  value={formData.consider}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, consider: e.target.value }))
                  }
                  placeholder="Aggiungi contesto importante, limitazioni o fattori da tenere in considerazione..."
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">💭 Esempi di considerazioni:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Pubblico target specifico (età, cultura, expertise)</li>
                    <li>• Limitazioni di budget o risorse</li>
                    <li>• Scadenze o tempistiche particolari</li>
                    <li>• Normative o standard di settore</li>
                  </ul>
                </div>
              </div>
            </div>

            <Card className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-black dark:text-white mb-3 flex items-center gap-2">
                  <Info className="w-5 h-5" />
                  🎯 Suggerimenti per Vincoli Efficaci
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>🎯 Sii Specifico:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Invece di "sii professionale", scrivi "usa un tono formale senza gergo tecnico"</p>
                    
                    <p className="mt-2"><strong>📏 Quantifica:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Specifica numeri esatti: "massimo 3 punti", "almeno 2 esempi"</p>
                  </div>
                  <div>
                    <p><strong>🔍 Pensa al Contesto:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Considera chi leggerà e in quale situazione</p>
                    
                    <p className="mt-2"><strong>⚖️ Bilancia:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Non essere troppo restrittivo, lascia spazio alla creatività dell'IA</p>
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
              <h3 className="text-2xl font-bold text-black dark:text-white mb-2">
                Parametri del Modello
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Configura i parametri tecnici per ottimizzare le prestazioni dell'IA
              </p>
            </div>

            <Card className="border-l-4 border-l-indigo-500 bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Sliders className="w-5 h-5 text-indigo-500 dark:text-indigo-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-black dark:text-white mb-2">
                      ⚙️ Controllo Fine del Comportamento
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Questi parametri influenzano direttamente la creatività, coerenza e 
                      lunghezza delle risposte dell'IA. Regolali in base alle tue esigenze specifiche.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6">
              <div className="group p-4 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <Label htmlFor="temperature" className="flex items-center gap-2 text-base font-medium">
                    <Sliders className="w-4 h-4 text-black dark:text-white" />
                    Temperature
                  </Label>
                  <span className="text-lg font-bold text-black dark:text-white bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                    {formData.temperature}
                  </span>
                </div>
                <Slider
                  id="temperature"
                  min={0}
                  max={2}
                  step={0.1}
                  value={[formData.temperature]}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, temperature: value[0] }))
                  }
                  className="w-full"
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">🌡️ Guida alla Temperature:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• <strong>0.0-0.3:</strong> Molto conservativo, risposte prevedibili</li>
                    <li>• <strong>0.4-0.7:</strong> Bilanciato, buon mix di coerenza e creatività</li>
                    <li>• <strong>0.8-1.2:</strong> Creativo, risposte più varie e originali</li>
                    <li>• <strong>1.3-2.0:</strong> Molto creativo, può essere incoerente</li>
                  </ul>
                </div>
              </div>

              <div className="group p-4 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <Label htmlFor="maxTokens" className="flex items-center gap-2 text-base font-medium">
                    <Sliders className="w-4 h-4 text-black dark:text-white" />
                    Lunghezza Massima (Token)
                  </Label>
                  <span className="text-lg font-bold text-black dark:text-white bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                    {formData.maxTokens}
                  </span>
                </div>
                <Slider
                  id="maxTokens"
                  min={50}
                  max={4000}
                  step={50}
                  value={[formData.maxTokens]}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, maxTokens: value[0] }))
                  }
                  className="w-full"
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">📏 Riferimento Token:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• <strong>100-300:</strong> Risposta breve (1-2 paragrafi)</li>
                    <li>• <strong>500-1000:</strong> Risposta media (articolo breve)</li>
                    <li>• <strong>1500-3000:</strong> Risposta lunga (articolo dettagliato)</li>
                    <li>• <strong>3000+:</strong> Risposta molto lunga (guida completa)</li>
                  </ul>
                </div>
              </div>

              <div className="group p-4 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <Label htmlFor="topP" className="flex items-center gap-2 text-base font-medium">
                    <Sliders className="w-4 h-4 text-black dark:text-white" />
                    Top P (Nucleus Sampling)
                  </Label>
                  <span className="text-lg font-bold text-black dark:text-white bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                    {formData.topP}
                  </span>
                </div>
                <Slider
                  id="topP"
                  min={0.1}
                  max={1}
                  step={0.1}
                  value={[formData.topP]}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, topP: value[0] }))
                  }
                  className="w-full"
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">🎯 Guida al Top P:</p>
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
                  <Edit3 className="w-4 h-4 text-orange-400" />
                  Sequenze di Stop (opzionale)
                </Label>
                <input
                  id="stopSequences"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-black text-orange-500 dark:text-orange-400 border-orange-200 dark:border-orange-800 transition-all duration-200 focus:border-orange-500 dark:focus:border-orange-400 focus:ring-2 focus:ring-orange-200 dark:focus:ring-orange-800 hover:border-gray-300 dark:hover:border-gray-700"
                  value={formData.stopSequences}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, stopSequences: e.target.value }))
                  }
                  placeholder="Es. ###, [FINE], ---"
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">🛑 Sequenze di Stop:</p>
                  <p className="text-gray-600 dark:text-gray-400">
                    Testo che indica all'IA di fermarsi. Utile per controllare 
                    esattamente dove termina la risposta. Separa multiple sequenze con virgole.
                  </p>
                </div>
              </div>
            </div>

            <Card className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-black dark:text-white mb-3 flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  🎛️ Configurazioni Consigliate
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>📝 Contenuti Creativi:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Temperature: 0.8-1.0, Top P: 0.9</p>
                    
                    <p className="mt-2"><strong>📊 Analisi Dati:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Temperature: 0.2-0.4, Top P: 0.5</p>
                  </div>
                  <div>
                    <p><strong>📧 Email Business:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Temperature: 0.5-0.7, Top P: 0.8</p>
                    
                    <p className="mt-2"><strong>🔍 Ricerca Tecnica:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Temperature: 0.1-0.3, Top P: 0.6</p>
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
              <h3 className="text-2xl font-bold text-black dark:text-white mb-2">
                Tecniche di Prompting
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Seleziona tecniche avanzate per migliorare la qualità delle risposte
              </p>
            </div>

            <Card className="border-l-4 border-l-yellow-500 bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Zap className="w-5 h-5 text-yellow-500 dark:text-yellow-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-black dark:text-white mb-2">
                      ⚡ Tecniche Avanzate di Prompting
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Queste tecniche guidano l'IA verso ragionamenti più strutturati e 
                      risultati più accurati. Ogni tecnica è ottimizzata per specifici tipi di compiti.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="group">
              <Label className="flex items-center gap-2 text-base font-medium mb-4">
                <Sparkles className="w-4 h-4 text-black dark:text-white" />
                Tecniche Disponibili
              </Label>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Seleziona una o più tecniche che si adattano al tuo compito
              </p>
              <div className="grid gap-4 p-4 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900">
                {techniqueOptions.map((technique) => (
                  <Card 
                    key={technique} 
                    className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                      formData.techniques.includes(technique) 
                        ? 'border-2 border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 shadow-md' 
                        : 'border hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                    onClick={() => toggleArrayItem(formData.techniques, technique, 'techniques')}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={formData.techniques.includes(technique)}
                          onChange={() => {}}
                          className={`mt-1 ${formData.techniques.includes(technique) ? 'data-[state=checked]:bg-yellow-500 data-[state=checked]:border-yellow-500 dark:data-[state=checked]:bg-yellow-400 dark:data-[state=checked]:border-yellow-400' : ''}`}
                        />
                        <div className="flex-1">
                          <h4 className="font-medium mb-1 flex items-center gap-2">
                            <Zap className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />
                            {technique}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {getTechniqueDescription(technique)}
                          </p>
                          <div className="mt-2 text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 p-2 rounded">
                            <strong>Ideale per:</strong> {getTechniqueUseCase(technique)}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <Card className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-black dark:text-white mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  💡 Combinazioni Efficaci
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>🧮 Problemi Complessi:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Chain-of-Thought + Step-by-Step</p>
                    
                    <p className="mt-2"><strong>📝 Contenuti Creativi:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Few-Shot + Role-Playing</p>
                  </div>
                  <div>
                    <p><strong>📊 Analisi Accurate:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Self-Consistency + Generated Knowledge</p>
                    
                    <p className="mt-2"><strong>🎯 Compiti Nuovi:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Zero-Shot + Complexity-Based</p>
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
              <h3 className="text-2xl font-bold text-black dark:text-white mb-2">
                Esempi di Input/Output
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Fornisci esempi per guidare l'IA verso il risultato desiderato
              </p>
            </div>

            <Card className="border-l-4 border-l-teal-500 bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <TestTube className="w-5 h-5 text-teal-500 dark:text-teal-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-black dark:text-white mb-2">
                      🧪 Potenza degli Esempi
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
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
                  <Edit3 className="w-4 h-4 text-black dark:text-white" />
                  Esempio di Input
                </Label>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Mostra un esempio del tipo di input che fornirai all'IA
                </p>
                <textarea
                  id="exampleInput"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-black text-black dark:text-white border-gray-200 dark:border-gray-800 transition-all duration-200 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800 hover:border-gray-300 dark:hover:border-gray-700"
                  rows={4}
                  value={formData.exampleInput}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, exampleInput: e.target.value }))
                  }
                  placeholder="Inserisci un esempio rappresentativo dell'input che fornirai..."
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">📥 Suggerimenti per l'input di esempio:</p>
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
                  <Edit3 className="w-4 h-4 text-black dark:text-white" />
                  Esempio di Output Atteso
                </Label>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Mostra esattamente come dovrebbe essere la risposta ideale
                </p>
                <textarea
                  id="exampleOutput"
                  className="w-full p-3 border-2 rounded-lg bg-white dark:bg-black text-black dark:text-white border-gray-200 dark:border-gray-800 transition-all duration-200 focus:border-green-500 dark:focus:border-green-400 focus:ring-2 focus:ring-green-200 dark:focus:ring-green-800 hover:border-gray-300 dark:hover:border-gray-700"
                  rows={4}
                  value={formData.exampleOutput}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, exampleOutput: e.target.value }))
                  }
                  placeholder="Mostra la risposta perfetta che ti aspetti dall'IA..."
                />
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm transition-colors duration-200">
                  <p className="font-medium mb-1 text-black dark:text-white">📤 Suggerimenti per l'output di esempio:</p>
                  <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• Mostra il formato esatto desiderato</li>
                    <li>• Includi il livello di dettaglio appropriato</li>
                    <li>• Evidenzia lo stile e il tono corretti</li>
                    <li>• Dimostra come gestire casi particolari</li>
                  </ul>
                </div>
              </div>
            </div>

            <Card className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-black dark:text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  ✨ Esempi per Diversi Casi d'Uso
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>📧 Email Marketing:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      Input: "Prodotto: Corso online di fotografia, Target: Principianti"
                    </p>
                    <p className="text-gray-600 dark:text-gray-400">
                      Output: Email con oggetto accattivante, benefici chiari, call-to-action
                    </p>
                    
                    <p className="mt-3"><strong>📊 Analisi Dati:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      Input: "Vendite Q1: 150k, Q2: 180k, Q3: 165k, Q4: 200k"
                    </p>
                    <p className="text-gray-600 dark:text-gray-400">
                      Output: Trend identificati, insights chiave, raccomandazioni
                    </p>
                  </div>
                  <div>
                    <p><strong>📱 Social Media:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      Input: "Evento: Lancio prodotto, Piattaforma: Instagram"
                    </p>
                    <p className="text-gray-600 dark:text-gray-400">
                      Output: Post con hashtag, caption coinvolgente, emoji
                    </p>
                    
                    <p className="mt-3"><strong>📚 Documentazione:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      Input: "Funzione: login utente, Parametri: email, password"
                    </p>
                    <p className="text-gray-600 dark:text-gray-400">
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
              <h3 className="text-2xl font-bold text-black dark:text-white mb-2">
                Checklist di Verifica
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Definisci i criteri per valutare la qualità della risposta
              </p>
            </div>

            <Card className="border-l-4 border-l-green-500 bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 dark:text-green-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-black dark:text-white mb-2">
                      ✅ Controllo Qualità Automatico
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      La checklist guida l'IA nell'auto-valutazione, migliorando la qualità 
                      e riducendo errori. È come avere un editor interno che verifica ogni risposta.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="group">
              <Label className="flex items-center gap-2 text-base font-medium mb-4">
                <Sparkles className="w-4 h-4 text-black dark:text-white" />
                Criteri di Verifica
              </Label>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Personalizza o aggiungi criteri specifici per il tuo caso d'uso
              </p>
              
              <div className="space-y-3 p-4 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900">
                {formData.verificationChecks.map((check, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 border-2 rounded-lg bg-white dark:bg-black transition-all duration-200 hover:border-gray-300 dark:hover:border-gray-700 group">
                    <CheckCircle className="w-5 h-5 text-green-500 dark:text-green-400 flex-shrink-0" />
                    <input
                      className="flex-1 bg-transparent border-none outline-none text-black dark:text-white focus:ring-0"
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
                className="mt-3 w-full border-2 border-dashed border-gray-300 hover:border-gray-400 hover:bg-gray-100 dark:border-gray-700 dark:hover:border-gray-600 dark:hover:bg-gray-800"
              >
                + Aggiungi Criterio
              </Button>
            </div>

            <Card className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-blue-600 dark:text-blue-400 mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  💡 Esempi di Criteri Efficaci
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>📝 Contenuti:</strong></p>
                    <ul className="text-gray-600 dark:text-gray-400 space-y-1 mt-1">
                      <li>• Informazioni accurate e aggiornate</li>
                      <li>• Linguaggio appropriato al target</li>
                      <li>• Struttura logica e coerente</li>
                      <li>• Call-to-action chiare</li>
                    </ul>
                    
                    <p className="mt-3"><strong>📊 Analisi:</strong></p>
                    <ul className="text-gray-600 dark:text-gray-400 space-y-1 mt-1">
                      <li>• Dati citati correttamente</li>
                      <li>• Conclusioni supportate da evidenze</li>
                      <li>• Trend identificati chiaramente</li>
                      <li>• Raccomandazioni actionable</li>
                    </ul>
                  </div>
                  <div>
                    <p><strong>🎨 Creativi:</strong></p>
                    <ul className="text-gray-600 dark:text-gray-400 space-y-1 mt-1">
                      <li>• Tono coerente con il brand</li>
                      <li>• Messaggio chiaro e memorabile</li>
                      <li>• Elementi visivi descritti</li>
                      <li>• Engagement potenziale alto</li>
                    </ul>
                    
                    <p className="mt-3"><strong>🔧 Tecnici:</strong></p>
                    <ul className="text-gray-600 dark:text-gray-400 space-y-1 mt-1">
                      <li>• Sintassi corretta</li>
                      <li>• Esempi funzionanti</li>
                      <li>• Best practices seguite</li>
                      <li>• Documentazione completa</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 transition-colors duration-200">
              <CardContent className="p-4">
                <h4 className="font-bold text-yellow-600 dark:text-yellow-400 mb-3 flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  🎯 Suggerimenti per Criteri Efficaci
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>🎯 Sii Specifico:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">
                      Invece di "buona qualità", scrivi "massimo 2 errori grammaticali"
                    </p>
                    
                    <p className="mt-2"><strong>📏 Quantifica:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">
                      "Almeno 3 fonti citate", "Massimo 500 parole"
                    </p>
                  </div>
                  <div>
                    <p><strong>🔍 Verifica Obiettiva:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">
                      Criteri che possono essere verificati oggettivamente
                    </p>
                    
                    <p className="mt-2"><strong>⚖️ Priorità:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">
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
              <h3 className="text-2xl font-bold text-black dark:text-white mb-2">
                Il Tuo Prompt è Pronto!
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Ecco il prompt completo generato con tutte le tue specifiche
              </p>
            </div>

            <Card className="border-2 border-gray-200 dark:border-gray-800 transition-colors duration-200">
              <CardHeader>
                <CardTitle className="text-black dark:text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Prompt Generato
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyToClipboard}
                      className="flex items-center gap-2 hover:bg-gray-100 hover:text-black dark:hover:bg-gray-800 dark:hover:text-white border-black dark:border-white text-black dark:text-white"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-green-500" />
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
                <pre className="whitespace-pre-wrap text-sm text-black dark:text-white bg-gray-50 dark:bg-gray-900 p-4 rounded border max-h-96 overflow-y-auto transition-colors duration-200">
                  {generatePromptText()}
                </pre>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-2 border-gray-200 dark:border-gray-800 transition-colors duration-200 hover:shadow-md">
                <CardHeader>
                  <CardTitle className="text-black dark:text-white flex items-center gap-2">
                    <Copy className="w-5 h-5" />
                    Condividi & Copia
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ExportOptions
                    prompt={generatePromptText()}
                    formData={formData}
                  />
                </CardContent>
              </Card>

              <Card className="border-2 border-gray-200 dark:border-gray-800 transition-colors duration-200 hover:shadow-md">
                <CardHeader>
                  <CardTitle className="text-black dark:text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    Gestione Versioni
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={handleSaveToLibrary}
                    className="w-full flex items-center gap-2 bg-black text-white hover:bg-gray-100 hover:text-black dark:bg-white dark:text-black dark:hover:bg-gray-800 dark:hover:text-white"
                  >
                    <Save className="w-4 h-4" />
                    Salva nella Libreria
                  </Button>
                  
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                    <VersionManager
                      currentFormData={formData}
                      onLoadVersion={(data) => setFormData(data)}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 transition-colors duration-200">
              <CardContent className="p-6">
                <h4 className="font-bold text-black dark:text-white mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  🎯 Prossimi Passi Suggeriti
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <p><strong>🧪 Testa il Prompt:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Prova il prompt con diversi input per verificarne l'efficacia</p>
                    
                    <p><strong>📊 Analizza i Risultati:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Valuta la qualità degli output e identifica aree di miglioramento</p>
                  </div>
                  <div className="space-y-2">
                    <p><strong>🔄 Itera e Migliora:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Affina il prompt basandoti sui risultati ottenuti</p>
                    
                    <p><strong>📚 Salva le Versioni:</strong></p>
                    <p className="text-gray-600 dark:text-gray-400">Mantieni una libreria di prompt testati e funzionanti</p>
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

  // Funzioni helper per le descrizioni delle tecniche
  const getTechniqueDescription = (technique: string): string => {
    const descriptions: Record<string, string> = {
      "Chain-of-Thought": "L'IA mostra il ragionamento passo-passo, migliorando la logica e riducendo errori",
      "Few-Shot": "Fornisce esempi specifici per guidare l'IA verso il formato e stile desiderato",
      "Zero-Shot": "L'IA lavora senza esempi, basandosi solo sulle istruzioni fornite",
      "Role-Playing": "L'IA assume un ruolo specifico per rispondere con expertise e prospettiva appropriate",
      "Self-Consistency": "Genera multiple risposte e seleziona la più coerente per maggiore accuratezza",
      "Generated Knowledge": "L'IA genera prima conoscenza rilevante, poi la usa per rispondere",
      "Complexity-Based": "Adatta la complessità della risposta al livello richiesto dal compito",
      "Tree of Thoughts": "Esplora multiple linee di ragionamento prima di scegliere la migliore",
      "Retrieval Augmented": "Combina conoscenza interna con informazioni esterne recuperate",
      "Step-by-Step": "Suddivide compiti complessi in passaggi sequenziali e gestibili"
    };
    return descriptions[technique] || "Tecnica avanzata di prompting";
  };

  const getTechnipeUseCase = (technique: string): string => {
    const useCases: Record<string, string> = {
      "Chain-of-Thought": "Problemi matematici, analisi logiche, decisioni complesse",
      "Few-Shot": "Formati specifici, stili creativi, compiti con esempi chiari",
      "Zero-Shot": "Compiti generali, quando non hai esempi disponibili",
      "Role-Playing": "Consulenze, expertise specifiche, prospettive particolari",
      "Self-Consistency": "Compiti critici dove l'accuratezza è fondamentale",
      "Generated Knowledge": "Ricerca, analisi approfondite, contenuti informativi",
      "Complexity-Based": "Adattamento a diversi livelli di audience",
      "Tree of Thoughts": "Pianificazione strategica, problem solving creativo",
      "Retrieval Augmented": "Informazioni aggiornate, dati specifici",
      "Step-by-Step": "Tutorial, guide, processi complessi"
    };
    return useCases[technique] || "Vari casi d'uso";
  };

  const isPreviewVisible = showPreview && currentStep < steps.length;

  return (
    <div className="max-w-7xl mx-auto">
      {showTemplateSelector && (
        <Dialog open={showTemplateSelector} onOpenChange={setShowTemplateSelector}>
          <DialogContent className="max-w-7xl max-h-[90vh] overflow-hidden p-0">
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
              className="flex items-center gap-2 border-black text-black hover:bg-gray-100 hover:text-black dark:border-white dark:text-white dark:hover:bg-gray-800 dark:hover:text-white"
            >
              {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="hidden sm:inline">{showPreview ? "Nascondi Anteprima" : "Mostra Anteprima"}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Pulsanti di navigazione superiori */}
      <div className="mb-6">
        <NavigationButtons />
      </div>

      <div className={`grid grid-cols-1 lg:gap-8 ${isPreviewVisible ? 'lg:grid-cols-3' : ''}`}>
        {/* Colonna principale del Wizard */}
        <div className={isPreviewVisible ? 'lg:col-span-2' : ''}>
          <div className="bg-white dark:bg-black p-8 rounded-xl shadow-lg mb-8 border border-gray-200 dark:border-gray-800 transition-colors duration-200">
            {renderStep()}
          </div>
        </div>

        {/* Colonna Anteprima */}
        {isPreviewVisible && (
          <div className="hidden lg:block lg:col-span-1">
            <PromptPreview promptText={generatePromptText()} />
          </div>
        )}
      </div>

      {/* Pulsanti di navigazione inferiori */}
      <NavigationButtons />
    </div>
  );
};