import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

export function BugReportButton() {
  const [showModal, setShowModal] = useState(false);
  const [bugDescription, setBugDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would send the bug report to a server
    console.log("Bug report submitted:", bugDescription);
    setBugDescription("");
    setShowModal(false);
  };

  return (
    <div>
      <Button 
        variant="outline" 
        size="sm"
        onClick={() => setShowModal(true)}
      >
        Segnala Bug
      </Button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-background rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">Segnala un Bug</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Textarea
                value={bugDescription}
                onChange={(e) => setBugDescription(e.target.value)}
                placeholder="Descrivi il bug che hai incontrato..."
                required
                rows={5}
              />
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowModal(false)}
                >
                  Annulla
                </Button>
                <Button type="submit">Invia</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}