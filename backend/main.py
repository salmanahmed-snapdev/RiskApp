from fastapi import FastAPI, Request, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from .database import ping_server, db
from .models import User, Patient
from .auth import create_access_token, get_current_user
import logging
from typing import Dict, List
from google.oauth2 import id_token
from bson import ObjectId
from google.auth.transport import requests
import os

load_dotenv()

app = FastAPI(root_path="/api/v1")

# CORS configuration
origins = [
    "http://localhost:5173",
    "http://localhost:5174",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

async def verify_google_token(token: str) -> Dict:
    try:
        # Specify the CLIENT_ID of the app that accesses the backend:
        CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
        idinfo = id_token.verify_oauth2_token(token, requests.Request(), CLIENT_ID)
        return idinfo
    except ValueError:
        # Invalid token
        raise HTTPException(status_code=401, detail="Invalid Google token")

@app.post("/auth/google")
async def google_auth(request: Request):
    body = await request.json()
    token = body.get("token")

    if not token:
        raise HTTPException(status_code=400, detail="Token not provided")

    try:
        payload = await verify_google_token(token)
        google_id = payload.get("sub")

        users_collection = db.get_collection("users")
        user = await users_collection.find_one({"google_id": google_id})

        if user:
            # User exists, return user data
            user_model = User(**user)
        else:
            # New user, create and insert into DB
            new_user = User(
                google_id=google_id,
                email=payload.get("email"),
                name=payload.get("name")
            )
            await users_collection.insert_one(new_user.model_dump(by_alias=True))
            user_model = new_user

        access_token = create_access_token(data={"id": str(user_model.id)})
        return {"token": access_token, "user": user_model.model_dump(by_alias=True)}

    except HTTPException as e:
        raise e
    except Exception as e:
        logging.error(f"An error occurred during Google authentication: {e}")
        raise HTTPException(status_code=500, detail="Authentication failed")

@app.get("/healthz")
async def health_check():
    if await ping_server():
        return {"status": "ok", "database": "connected"}
    else:
        logging.error("Database connection failed")
        return {"status": "ok", "database": "disconnected"}

@app.get("/patients", response_model=List[Patient])
async def get_patients(current_user: User = Depends(get_current_user)):
    patients_collection = db.get_collection("patients")
    patients = await patients_collection.find().to_list(100)
    return patients

@app.get("/patients/{patient_id}", response_model=Patient)
async def get_patient(patient_id: str, current_user: User = Depends(get_current_user)):
    patients_collection = db.get_collection("patients")
    patient = await patients_collection.find_one({"_id": ObjectId(patient_id)})
    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient
from .risk_calculator import calculate_asa, calculate_stop_bang, calculate_rcri, calculate_mets
from datetime import datetime

@app.post("/patients", response_model=Patient)
async def create_patient(patient: Patient, current_user: User = Depends(get_current_user)):
    patient_dict = patient.model_dump(by_alias=True)

    # Calculate risk scores
    patient_dict["asaScore"] = calculate_asa(patient_dict)
    patient_dict["stopBangScore"] = calculate_stop_bang(patient_dict)
    patient_dict["rcriScore"] = calculate_rcri(patient_dict)
    patient_dict["metsScore"] = calculate_mets(patient_dict)

    # Create audit log entry
    audit_entry = {
        "timestamp": datetime.utcnow(),
        "user": current_user.email,
        "action": "Patient Created",
        "details": "Initial patient record created"
    }
    patient_dict["auditLog"] = [audit_entry]

    # Insert into database
    patients_collection = db.get_collection("patients")
    result = await patients_collection.insert_one(patient_dict)

    # Fetch and return the created patient
    created_patient = await patients_collection.find_one({"_id": result.inserted_id})
    if created_patient is None:
        raise HTTPException(status_code=500, detail="Failed to create patient")
    return created_patient

@app.put("/patients/{patient_id}", response_model=Patient)
async def update_patient(patient_id: str, patient_update: Patient, current_user: User = Depends(get_current_user)):
    patients_collection = db.get_collection("patients")
    
    existing_patient = await patients_collection.find_one({"_id": ObjectId(patient_id)})
    if existing_patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")

    patient_dict = patient_update.model_dump(by_alias=True, exclude_unset=True)

    # Recalculate risk scores if relevant data has changed
    patient_dict["asaScore"] = calculate_asa(patient_dict)
    patient_dict["stopBangScore"] = calculate_stop_bang(patient_dict)
    patient_dict["rcriScore"] = calculate_rcri(patient_dict)
    patient_dict["metsScore"] = calculate_mets(patient_dict)

    # Add audit log entry for the update
    audit_entry = {
        "timestamp": datetime.utcnow(),
        "user": current_user.email,
        "action": "Patient details updated",
        "details": f"Patient record updated by {current_user.email}"
    }
    
    if "auditLog" not in patient_dict:
        patient_dict["auditLog"] = []
    patient_dict["auditLog"].append(audit_entry)

    await patients_collection.update_one(
        {"_id": ObjectId(patient_id)},
        {"$set": patient_dict}
    )

    updated_patient = await patients_collection.find_one({"_id": ObjectId(patient_id)})
    if updated_patient is None:
        raise HTTPException(status_code=500, detail="Failed to update patient")

    return updated_patient
