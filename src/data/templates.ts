export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  presets: Partial<{
    role: string;
    context: string;
    task: string;
    format: string[];
    style: string[];
    tone: string[];
    techniques: string[];
  }>;
}

export const promptTemplates: PromptTemplate[] = [
  {
    id: "email-marketing",
    name: "Email Marketing",
    description: "Template per creare email di marketing efficaci",
    icon: "📧",
    category: "Marketing",
    presets: {
      role: "copywriter senior specializzato in email marketing",
      context: "Campagne email per e-commerce e SaaS, target B2C e B2B",
      format: ["Testo libero"],
      style: ["Professionale"],
      tone: ["Amichevole"],
      techniques: ["Few-Shot", "Role-Playing"]
    }
  },
  {
    id: "content-creation",
    name: "Creazione Contenuti",
    description: "Per blog post, articoli e contenuti web",
    icon: "✍️",
    category: "Content",
    presets: {
      role: "content creator esperto in SEO e storytelling",
      context: "Creazione contenuti per blog aziendali e siti web",
      format: ["Markdown", "Lista puntata"],
      style: ["Creativo", "Informativo"],
      tone: ["Divulgativo"],
      techniques: ["Chain-of-Thought", "Generated Knowledge"]
    }
  },
  {
    id: "data-analysis",
    name: "Analisi Dati",
    description: "Per analizzare dati e generare report",
    icon: "📊",
    category: "Analytics",
    presets: {
      role: "data analyst senior con expertise in business intelligence",
      context: "Analisi dati aziendali per supporto decisionale",
      format: ["Tabella", "Lista puntata"],
      style: ["Professionale", "Informativo"],
      tone: ["Tecnico"],
      techniques: ["Chain-of-Thought", "Self-Consistency"]
    }
  },
  {
    id: "social-media",
    name: "Social Media",
    description: "Per post e contenuti social",
    icon: "📱",
    category: "Marketing",
    presets: {
      role: "social media manager creativo",
      context: "Gestione social media per brand e aziende",
      format: ["Testo libero"],
      style: ["Creativo"],
      tone: ["Amichevole", "Semplice"],
      techniques: ["Few-Shot", "Complexity-Based"]
    }
  },
  {
    id: "technical-writing",
    name: "Documentazione Tecnica",
    description: "Per guide, manuali e documentazione",
    icon: "📚",
    category: "Technical",
    presets: {
      role: "technical writer esperto in documentazione software",
      context: "Creazione documentazione per sviluppatori e utenti finali",
      format: ["Markdown", "Lista puntata"],
      style: ["Informativo"],
      tone: ["Tecnico", "Divulgativo"],
      techniques: ["Chain-of-Thought", "Few-Shot"]
    }
  },
  {
    id: "customer-support",
    name: "Customer Support",
    description: "Per risposte di supporto clienti",
    icon: "🎧",
    category: "Support",
    presets: {
      role: "customer success manager esperto",
      context: "Supporto clienti per prodotti SaaS e servizi digitali",
      format: ["Testo libero"],
      style: ["Professionale"],
      tone: ["Amichevole", "Semplice"],
      techniques: ["Role-Playing", "Few-Shot"]
    }
  }
];