import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { showSuccess, showError } from "@/utils/toast";

interface PatientUploadFormProps {
  onUploadSuccess: (patientData: any) => void;
}

const PatientUploadForm: React.FC<PatientUploadFormProps> = ({ onUploadSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setFile(event.target.files[0]);
    } else {
      setFile(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!file) {
      showError("Please select a JSON file to upload.");
      return;
    }

    setIsLoading(true);
    try {
      // Simulate file reading and parsing
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const patientData = JSON.parse(content);
          // In a real app, this would involve sending data to a backend API
          // For frontend-only, we'll just pass it up.
          showSuccess("Patient intake form uploaded and parsed successfully!");
          onUploadSuccess(patientData);
        } catch (parseError) {
          showError("Failed to parse JSON file. Please ensure it's a valid JSON.");
          console.error("JSON parse error:", parseError);
        } finally {
          setIsLoading(false);
          setFile(null); // Clear file input after processing
        }
      };
      reader.readAsText(file);
    } catch (error) {
      showError("An error occurred during file upload.");
      console.error("File upload error:", error);
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Upload Patient Intake Form</CardTitle>
        <CardDescription>Upload a JSON file containing patient intake data.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor="intake-form">JSON Intake File</Label>
            <Input
              id="intake-form"
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="file:text-primary file:bg-primary-foreground"
            />
            {file && <p className="text-sm text-muted-foreground mt-1">Selected: {file.name}</p>}
          </div>
          <Button type="submit" disabled={isLoading || !file}>
            {isLoading ? "Uploading..." : "Upload & Process"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default PatientUploadForm;