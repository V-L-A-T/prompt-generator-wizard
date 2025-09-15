import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface PromptFormProps {
  formData: {
    role: string;
    context: string;
    task: string;
    format: string[];
    constraints: string;
  };
  setFormData: (data: any) => void;
}

export function PromptForm({ formData, setFormData }: PromptFormProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="role">Ruolo</Label>
        <Input
          id="role"
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
          placeholder="Es. esperto di marketing"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="context">Contesto</Label>
        <Textarea
          id="context"
          value={formData.context}
          onChange={(e) => setFormData({ ...formData, context: e.target.value })}
          placeholder="Descrivi il contesto..."
          rows={4}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="task">Compito</Label>
        <Textarea
          id="task"
          value={formData.task}
          onChange={(e) => setFormData({ ...formData, task: e.target.value })}
          placeholder="Descrivi il compito..."
          rows={4}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="format">Formato</Label>
        <Input
          id="format"
          value={formData.format.join(", ")}
          onChange={(e) => setFormData({ ...formData, format: e.target.value.split(",").map(f => f.trim()) })}
          placeholder="Es. paragrafo, elenco puntato, tabella"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="constraints">Vincoli</Label>
        <Textarea
          id="constraints"
          value={formData.constraints}
          onChange={(e) => setFormData({ ...formData, constraints: e.target.value })}
          placeholder="Eventuali vincoli o requisiti..."
          rows={4}
        />
      </div>
    </div>
  );
}