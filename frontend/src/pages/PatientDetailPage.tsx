import { useParams, useOutletContext } from "react-router-dom";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowLeft, Edit, FileText, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Patient } from "@/types/patient";
import PatientDetailDisplay from "@/components/patient/PatientDetailDisplay";
import PatientDetailEditForm from "@/components/patient/PatientDetailEditForm";
import PatientAuditLog from "@/components/patient/PatientAuditLog"; // Import the new component
import { generatePatientPdf } from "@/utils/pdfGenerator";
import { showError, showSuccess } from "@/utils/toast";
import { updatePatient } from "@/services/patientService";

interface OutletContextType {
  patients: Patient[];
  onUpdatePatient: (updatedPatient: Patient) => void;
}

const PatientDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { patients, onUpdatePatient } = useOutletContext<OutletContextType>();

  const [patient, setPatient] = useState<Patient | undefined>(
    patients.find((p) => p.id === id)
  );
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setPatient(patients.find((p) => p.id === id));
  }, [id, patients]);

  if (!patient) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-2xl font-bold">Patient Not Found</h2>
        </CardHeader>
        <CardContent>
          <p>The patient with ID "{id}" could not be found.</p>
          <Button onClick={() => navigate("/dashboard/patients")} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Patients
          </Button>
        </CardContent>
      </Card>
    );
  }

  const handleSave = async (updatedData: Partial<Patient>) => {
    if (!patient) return;

    try {
      const updatedPatient = await updatePatient(patient.id, updatedData);
      onUpdatePatient(updatedPatient);
      setPatient(updatedPatient);
      setIsEditing(false);
      showSuccess("Patient details updated successfully!");
    } catch (error) {
      console.error("Failed to update patient:", error);
      showError("Failed to update patient. Please try again.");
    }
  };

  const handleGeneratePdf = async () => {
    try {
      await generatePatientPdf("patient-detail-content", patient.name);
      showSuccess("PDF report generated successfully!");
    } catch (error) {
      showError("Failed to generate PDF report.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center no-print">
        <Button variant="outline" onClick={() => navigate("/dashboard/patients")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Patients
        </Button>
        <div className="flex gap-2">
          <Button onClick={handleGeneratePdf}>
            <FileText className="mr-2 h-4 w-4" /> Generate PDF
          </Button>
          <Button variant="secondary" onClick={() => setIsEditing(!isEditing)}>
            <Edit className="mr-2 h-4 w-4" /> {isEditing ? "Cancel Edit" : "Edit Patient"}
          </Button>
        </div>
      </div>

      <Card id="patient-detail-content"> {/* ID for PDF generation */}
        <CardContent className="p-6">
          {isEditing ? (
            <PatientDetailEditForm patient={patient} onSave={handleSave} onCancel={() => setIsEditing(false)} />
          ) : (
            <PatientDetailDisplay patient={patient} />
          )}
        </CardContent>
      </Card>

      {/* Audit Log Section */}
      <PatientAuditLog auditLog={patient.auditLog} />
    </div>
  );
};

export default PatientDetailPage;