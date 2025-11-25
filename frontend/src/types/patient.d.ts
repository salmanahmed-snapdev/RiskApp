export interface AuditEntry {
  timestamp: string; // ISO string
  user: string;
  action: string; // e.g., "Patient created", "Patient details updated", "Recommendations acknowledged"
  details?: string; // Optional details about the change
}

export interface Patient {
  id: string;
  name: string;
  dob: string; // YYYY-MM-DD
  gender: "Male" | "Female" | "Other";
  medicalHistory: string[];
  medications: string[];
  allergies: string[];
  surgicalHistory: string[];
  asaScore: number;
  stopBangScore: number;
  rcriScore: number;
  metsScore: number;
  mallampati: string;
  airwayExam: string;
  riskCategory: "Low" | "Moderate" | "High";
  recommendations: string[];
  recommendationsAcknowledged: string[]; // New field to track acknowledged recommendations
  alerts: string[];
  clinicianNotes: string;
  lastUpdated: string; // ISO string
  updatedBy: string;
  auditLog: AuditEntry[]; // New field for audit trail
}