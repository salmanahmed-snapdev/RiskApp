from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class User(BaseModel):
    id: Optional[str] = Field(alias="_id", default=None)
    email: str
    name: str
    google_id: str

    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "email": "user@example.com",
                "name": "Test User",
                "google_id": "1234567890"
            }
        }

class AuditEntry(BaseModel):
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    user: str
    action: str
    details: str

class Patient(BaseModel):
    id: Optional[str] = Field(alias="_id", default=None)
    name: str
    dob: str
    gender: Optional[str] = None
    medicalHistory: Optional[List[str]] = None
    medications: Optional[List[str]] = None
    allergies: Optional[List[str]] = None
    surgicalHistory: Optional[List[str]] = None
    asaScore: Optional[int] = None
    stopBangScore: Optional[int] = None
    rcriScore: Optional[int] = None
    metsScore: Optional[int] = None
    mallampati: Optional[str] = None
    airwayExam: Optional[str] = None
    riskCategory: Optional[str] = None
    recommendations: Optional[List[str]] = None
    recommendationsAcknowledged: Optional[List[str]] = None
    alerts: Optional[List[str]] = None
    clinicianNotes: Optional[str] = None
    lastUpdated: Optional[datetime] = None
    updatedBy: Optional[str] = None
    auditLog: Optional[List[AuditEntry]] = None

    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "name": "John Doe",
                "dob": "1980-01-15",
                "gender": "Male",
                "medicalHistory": ["Hypertension"],
                "medications": ["Lisinopril"],
                "allergies": ["Penicillin"],
                "surgicalHistory": ["Appendectomy"],
                "asaScore": 2,
                "stopBangScore": 3,
                "rcriScore": 1,
                "metsScore": 5,
                "riskCategory": "Moderate",
                "clinicianNotes": "Patient is a pleasant 44-year-old male."
            }
        }