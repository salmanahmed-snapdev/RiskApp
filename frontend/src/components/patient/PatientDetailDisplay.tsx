import React from "react";
import { Patient } from "@/types/patient";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check } from "lucide-react";

interface PatientDetailDisplayProps {
  patient: Patient;
}

const PatientDetailDisplay: React.FC<PatientDetailDisplayProps> = ({ patient }) => {
  const getRiskBadgeVariant = (riskCategory: Patient["riskCategory"]) => {
    switch (riskCategory) {
      case "Low":
        return "default";
      case "Moderate":
        return "secondary";
      case "High":
        return "destructive";
      default:
        return "default";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">{patient.name}</h2>
        <Badge variant={getRiskBadgeVariant(patient.riskCategory)} className="text-lg px-4 py-1">
          {patient.riskCategory} Risk
        </Badge>
      </div>
      <p className="text-muted-foreground">DOB: {patient.dob} | Gender: {patient.gender}</p>
      <p className="text-sm text-muted-foreground">Last Updated: {new Date(patient.lastUpdated).toLocaleString()} by {patient.updatedBy}</p>
      <Separator />

      {patient.alerts && patient.alerts.length > 0 && (
        <>
          <h3 className="text-xl font-semibold text-red-600">Critical Alerts</h3>
          <ul className="list-disc list-inside space-y-1 text-red-500">
            {patient.alerts.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
          <Separator />
        </>
      )}

      <h3 className="text-xl font-semibold">Risk Scores</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div><span className="font-medium">ASA:</span> {patient.asaScore}</div>
        <div><span className="font-medium">STOP-Bang:</span> {patient.stopBangScore}</div>
        <div><span className="font-medium">RCRI:</span> {patient.rcriScore}</div>
        <div><span className="font-medium">METs:</span> {patient.metsScore}</div>
      </div>
      <Separator />

      <h3 className="text-xl font-semibold">Airway Assessment</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><span className="font-medium">Mallampati:</span> {patient.mallampati}</div>
        <div><span className="font-medium">Airway Exam:</span> {patient.airwayExam}</div>
      </div>
      <Separator />

      <h3 className="text-xl font-semibold">Medical History</h3>
      <ul className="list-disc list-inside space-y-1">
        {patient.medicalHistory.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
      <h3 className="text-xl font-semibold mt-4">Medications</h3>
      <ul className="list-disc list-inside space-y-1">
        {patient.medications.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
      <h3 className="text-xl font-semibold mt-4">Allergies</h3>
      <ul className="list-disc list-inside space-y-1">
        {patient.allergies.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
      <h3 className="text-xl font-semibold mt-4">Surgical History</h3>
      <ul className="list-disc list-inside space-y-1">
        {patient.surgicalHistory.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
      <Separator />

      <h3 className="text-xl font-semibold">Recommendations</h3>
      {patient.recommendations && patient.recommendations.length > 0 ? (
        <ul className="list-disc list-inside space-y-1">
          {patient.recommendations.map((item, i) => (
            <li key={i} className="flex items-center">
              {patient.recommendationsAcknowledged?.includes(item) && (
                <Check className="h-4 w-4 mr-2 text-green-500 flex-shrink-0" />
              )}
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">No specific recommendations at this time.</p>
      )}
      <Separator />

      <h3 className="text-xl font-semibold">Clinician Notes</h3>
      <p className="text-muted-foreground italic">{patient.clinicianNotes || "No notes."}</p>
    </div>
  );
};

export default PatientDetailDisplay;