import { Patient, AuditEntry } from "@/types/patient";

// Mock scoring rules - these would be much more complex in a real application
const calculateASAScore = (medicalHistory: string[]): number => {
  let score = 1; // Healthy patient
  if (medicalHistory.some(h => ["Hypertension", "Diabetes", "Asthma"].includes(h))) score = 2; // Mild systemic disease
  if (medicalHistory.some(h => ["Coronary Artery Disease", "Obstructive Sleep Apnea", "COPD"].includes(h))) score = 3; // Severe systemic disease
  // Add more complex rules as needed
  return score;
};

const calculateSTOPBangScore = (medicalHistory: string[]): number => {
  let score = 0;
  // S: Snoring (not in medical history, assume based on OSA)
  if (medicalHistory.includes("Obstructive Sleep Apnea")) score += 1;
  // T: Tiredness (not in medical history)
  // O: Observed apnea (not in medical history)
  // P: High blood Pressure (Hypertension)
  if (medicalHistory.includes("Hypertension")) score += 1;
  // B: BMI > 35 (not in medical history)
  // A: Age > 50 (not in medical history)
  // N: Neck circumference > 16 inches (not in medical history)
  // G: Gender male (not in medical history)
  // This is highly simplified. A real STOP-Bang would require more detailed intake data.
  return score;
};

const calculateRCRIScore = (medicalHistory: string[]): number => {
  let score = 0;
  if (medicalHistory.includes("Coronary Artery Disease")) score += 1;
  if (medicalHistory.includes("Congestive Heart Failure")) score += 1;
  if (medicalHistory.includes("Cerebrovascular Disease")) score += 1;
  if (medicalHistory.includes("Diabetes")) score += 1;
  if (medicalHistory.includes("Renal Insufficiency")) score += 1;
  // High-risk surgery (not in medical history, assume based on context)
  return score;
};

const calculateMETsScore = (medicalHistory: string[]): number => {
  // METs score is usually based on exercise capacity.
  // For a mock, we'll simplify:
  if (medicalHistory.includes("Coronary Artery Disease") || medicalHistory.includes("COPD")) return 2; // Low capacity
  if (medicalHistory.includes("Asthma")) return 4; // Moderate capacity
  return 6; // Good capacity
};

const determineRiskCategory = (asa: number, stopBang: number, rcri: number, mets: number): Patient["riskCategory"] => {
  if (asa >= 3 || stopBang >= 5 || rcri >= 2 || mets <= 3) {
    return "High";
  }
  if (asa === 2 || stopBang >= 3 || rcri === 1 || mets <= 5) {
    return "Moderate";
  }
  return "Low";
};

const generateRecommendations = (patient: Partial<Patient>): string[] => {
  const recs: Set<string> = new Set();
  if (patient.medicalHistory?.includes("Hypertension") || patient.medicalHistory?.includes("Coronary Artery Disease")) {
    recs.add("EKG");
  }
  if (patient.medicalHistory?.includes("Diabetes")) {
    recs.add("HbA1c");
  }
  if (patient.medications?.some(m => m.toLowerCase().includes("warfarin") || m.toLowerCase().includes("rivaroxaban"))) {
    recs.add("INR");
  }
  if (patient.medicalHistory?.includes("Obstructive Sleep Apnea") || (patient.stopBangScore && patient.stopBangScore >= 5)) {
    recs.add("Sleep Study");
  }
  // Add more rules for CBC, CMP, OB clearance etc.
  return Array.from(recs);
};

const generateAlerts = (patient: Partial<Patient>): string[] => {
  const alerts: Set<string> = new Set();
  if (patient.medications?.some(m => ["Warfarin", "Rivaroxaban", "Apixaban", "Dabigatran", "Clopidogrel"].some(anticoag => m.toLowerCase().includes(anticoag.toLowerCase())))) {
    alerts.add("Anticoagulants in use - assess bleeding risk.");
  }
  if (patient.allergies && patient.allergies.length > 0) {
    alerts.add(`Known allergies: ${patient.allergies.join(", ")}.`);
  }
  if (patient.medicalHistory?.includes("Obstructive Sleep Apnea") || (patient.stopBangScore && patient.stopBangScore >= 5)) {
    alerts.add("High risk for Obstructive Sleep Apnea - consider airway management plan.");
  }
  if (patient.airwayExam?.toLowerCase().includes("difficult") || patient.mallampati?.toLowerCase().includes("class iv")) {
    alerts.add("Potential difficult airway - prepare for advanced airway techniques.");
  }
  return Array.from(alerts);
};

export const calculatePatientRisk = (patientData: Partial<Patient>, existingPatient?: Patient): Patient => {
  const asaScore = calculateASAScore(patientData.medicalHistory || []);
  const stopBangScore = calculateSTOPBangScore(patientData.medicalHistory || []);
  const rcriScore = calculateRCRIScore(patientData.medicalHistory || []);
  const metsScore = calculateMETsScore(patientData.medicalHistory || []);
  const riskCategory = determineRiskCategory(asaScore, stopBangScore, rcriScore, metsScore);

  const recommendations = generateRecommendations({ ...patientData, asaScore, stopBangScore, rcriScore, metsScore });
  const alerts = generateAlerts({ ...patientData, asaScore, stopBangScore, rcriScore, metsScore });

  const currentUser = patientData.updatedBy || "System";
  const currentTimestamp = new Date().toISOString();

  const newAuditEntry: AuditEntry = {
    timestamp: currentTimestamp,
    user: currentUser,
    action: existingPatient ? "Patient details updated" : "Patient created",
    details: existingPatient ? "Mallampati, Airway Exam, Clinician Notes, and Recommendations Acknowledged updated." : "Initial patient data uploaded and processed.",
  };

  return {
    id: patientData.id || `pat-${Date.now()}`,
    name: patientData.name || "Unknown Patient",
    dob: patientData.dob || "YYYY-MM-DD",
    gender: patientData.gender || "Other",
    medicalHistory: patientData.medicalHistory || [],
    medications: patientData.medications || [],
    allergies: patientData.allergies || [],
    surgicalHistory: patientData.surgicalHistory || [],
    asaScore,
    stopBangScore,
    rcriScore,
    metsScore,
    mallampati: patientData.mallampati || "N/A",
    airwayExam: patientData.airwayExam || "N/A",
    riskCategory,
    recommendations,
    recommendationsAcknowledged: patientData.recommendationsAcknowledged || [], // Preserve or initialize
    alerts,
    clinicianNotes: patientData.clinicianNotes || "",
    lastUpdated: currentTimestamp,
    updatedBy: currentUser,
    auditLog: existingPatient ? [...existingPatient.auditLog, newAuditEntry] : [newAuditEntry],
  };
};