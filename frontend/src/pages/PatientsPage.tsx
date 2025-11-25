import { useState, useEffect } from "react";
import PatientUploadForm from "@/components/patient/PatientUploadForm";
import PatientList from "@/components/patient/PatientList";
import { Patient } from "@/types/patient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Outlet, useOutletContext } from "react-router-dom";
import { getPatients, createPatient } from "@/services/patientService";

const PatientsPage = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        setLoading(true);
        const data = await getPatients();
        setPatients(data);
      } catch (err) {
        setError("Failed to fetch patients");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  const handleNewPatientUpload = async (newPatientData: Omit<Patient, "id">) => {
    try {
      const newPatient = await createPatient(newPatientData);
      setPatients((prevPatients) => [...prevPatients, newPatient]);
    } catch (error) {
      console.error("Failed to create patient:", error);
      setError("Failed to create patient. Please try again.");
    }
  };

  const handleUpdatePatient = (updatedPatient: Patient) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === updatedPatient.id ? updatedPatient : p))
    );
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Patient Management</h1>

      <Card>
        <CardHeader>
          <CardTitle>Upload New Patient</CardTitle>
        </CardHeader>
        <CardContent>
          <PatientUploadForm onUploadSuccess={handleNewPatientUpload} />
        </CardContent>
      </Card>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Existing Patients</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <p>Loading patients...</p>}
          {error && <p className="text-red-500">{error}</p>}
          {!loading && !error && <PatientList patients={patients} />}
        </CardContent>
      </Card>
      {/* Outlet for nested routes like PatientDetailPage, passing context */}
      <Outlet context={{ patients, onUpdatePatient: handleUpdatePatient }} />
    </div>
  );
};

export default PatientsPage;