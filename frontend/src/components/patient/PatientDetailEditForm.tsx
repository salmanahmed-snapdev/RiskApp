import React, { useState, useEffect } from "react";
import { Patient } from "@/types/patient";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { calculatePatientRisk } from "@/utils/patientCalculations";
import { getUsername } from "@/lib/auth";

interface PatientDetailEditFormProps {
  patient: Patient;
  onSave: (updatedPatient: Patient) => void;
  onCancel: () => void;
}

const PatientDetailEditForm: React.FC<PatientDetailEditFormProps> = ({ patient, onSave, onCancel }) => {
  const [editedPatient, setEditedPatient] = useState<Patient>(patient);
  const [acknowledgedRecommendations, setAcknowledgedRecommendations] = useState<string[]>(patient.recommendationsAcknowledged || []);

  useEffect(() => {
    setEditedPatient(patient);
    setAcknowledgedRecommendations(patient.recommendationsAcknowledged || []);
  }, [patient]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setEditedPatient((prev) => ({ ...prev, [id]: value }));
  };

  const handleRecommendationToggle = (recommendation: string, checked: boolean) => {
    setAcknowledgedRecommendations((prev) =>
      checked ? [...prev, recommendation] : prev.filter((r) => r !== recommendation)
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedPatientWithCalculations = calculatePatientRisk(
      {
        ...editedPatient,
        recommendationsAcknowledged: acknowledgedRecommendations, // Save acknowledged recommendations
        updatedBy: getUsername() || "Unknown User",
      },
      patient // Pass existing patient to preserve and append to audit log
    );
    onSave(updatedPatientWithCalculations);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="mallampati">Mallampati Score</Label>
          <Input
            id="mallampati"
            value={editedPatient.mallampati}
            onChange={handleChange}
            placeholder="e.g., Class II"
          />
        </div>
        <div>
          <Label htmlFor="airwayExam">Airway Exam Findings</Label>
          <Input
            id="airwayExam"
            value={editedPatient.airwayExam}
            onChange={handleChange}
            placeholder="e.g., Normal, Short neck"
          />
        </div>
      </div>

      <Separator />

      <div>
        <Label htmlFor="clinicianNotes">Clinician Notes</Label>
        <Textarea
          id="clinicianNotes"
          value={editedPatient.clinicianNotes}
          onChange={handleChange}
          placeholder="Add any relevant clinician notes here..."
          rows={5}
        />
      </div>

      <Separator />

      <div>
        <h3 className="text-xl font-semibold mb-3">Recommendations</h3>
        {editedPatient.recommendations && editedPatient.recommendations.length > 0 ? (
          <div className="grid gap-2">
            {editedPatient.recommendations.map((rec, i) => (
              <div key={i} className="flex items-center space-x-2">
                <Checkbox
                  id={`rec-${i}`}
                  checked={acknowledgedRecommendations.includes(rec)}
                  onCheckedChange={(checked) => handleRecommendationToggle(rec, checked as boolean)}
                />
                <Label htmlFor={`rec-${i}`}>{rec}</Label>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No specific recommendations generated.</p>
        )}
      </div>

      <div className="flex justify-end gap-2 no-print">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save Changes</Button>
      </div>
    </form>
  );
};

export default PatientDetailEditForm;