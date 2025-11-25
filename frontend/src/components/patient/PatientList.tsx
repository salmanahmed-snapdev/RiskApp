import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Patient } from "@/types/patient";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

interface PatientListProps {
  patients: Patient[];
}

const PatientList: React.FC<PatientListProps> = ({ patients }) => {
  const getRiskBadgeVariant = (riskCategory: Patient["riskCategory"]) => {
    switch (riskCategory) {
      case "Low":
        return "default"; // Green-ish by default
      case "Moderate":
        return "secondary"; // Yellow-ish
      case "High":
        return "destructive"; // Red
      default:
        return "default";
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {patients.length === 0 ? (
        <p className="col-span-full text-center text-muted-foreground">No patients found. Upload an intake form to get started.</p>
      ) : (
        patients.map((patient) => (
          <Link to={`/dashboard/patient/${patient.id}`} key={patient.id}>
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  {patient.name}
                  <Badge variant={getRiskBadgeVariant(patient.riskCategory)}>
                    {patient.riskCategory} Risk
                  </Badge>
                </CardTitle>
                <CardDescription>DOB: {patient.dob}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">ASA Score: {patient.asaScore}</p>
                <p className="text-sm text-muted-foreground">STOP-Bang: {patient.stopBangScore}</p>
                <p className="text-sm text-muted-foreground">RCRI: {patient.rcriScore}</p>
                <p className="text-sm text-muted-foreground">METs: {patient.metsScore}</p>
              </CardContent>
            </Card>
          </Link>
        ))
      )}
    </div>
  );
};

export default PatientList;