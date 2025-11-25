# Backend Development Plan: Anesthesia Risk Score 2.0

### 1️⃣ Executive Summary
- This document outlines the plan to build a FastAPI backend for the "Anesthesia Risk Score 2.0" application.
- The backend will support the frontend by managing patient data, calculating risk scores, handling authentication, and generating PDF reports.
- Key constraints include using FastAPI with Python 3.13, MongoDB Atlas with Motor, Pydantic v2 for data modeling, no Docker, a single `main` git branch, and manual testing after every task.
- The development will follow a dynamic sprint plan (S0...Sn) to cover all frontend features.

### 2️⃣ In-Scope & Success Criteria
- **In-Scope Features:**
  - Secure user authentication via **Google Login**.
  - Patient list view with search/filter capabilities.
  - Detailed patient view.
  - Patient data creation and updates (including intake form uploads).
  - Automated risk score calculations (ASA, STOP-Bang, RCRI, METs).
  - Generation and download of patient summary PDFs.
  - Audit trail for patient data changes.
- **Success Criteria:**
  - All frontend features are fully functional end-to-end, powered by the backend.
  - All manual, task-level tests pass successfully via the UI.
  - Code for each completed sprint is pushed to the `main` branch after verification.

### 3️⃣ API Design
- **Base Path:** `/api/v1`
- **Error Envelope:** `{ "error": "message" }`
- **Endpoints:**
  - **Auth:**
    - `POST /api/v1/auth/google`
      - **Purpose:** Authenticate a user via a Google OAuth token and return a JWT.
      - **Request:** `{ "token": "..." }` (Google ID token)
      - **Response:** `{ "token": "...", "user": { "id": "...", "email": "...", "name": "..." } }`
    - `GET /api/v1/auth/me`
      - **Purpose:** Get the currently authenticated user's details.
      - **Request:** (Requires JWT)
      - **Response:** `{ "id": "...", "email": "...", "name": "..." }`
  - **Patients:**
    - `GET /api/v1/patients`
      - **Purpose:** Fetch a list of all patients.
      - **Request:** (Protected)
      - **Response:** `[{ "id": "...", "name": "...", "dob": "...", ... }]`
    - `GET /api/v1/patients/{patient_id}`
      - **Purpose:** Fetch details for a single patient.
      - **Request:** (Protected)
      - **Response:** `{ "id": "...", "name": "...", "dob": "...", "auditLog": [...] }`
    - `POST /api/v1/patients`
      - **Purpose:** Create a new patient record from uploaded data.
      - **Request:** (Protected) `{ "name": "...", "dob": "...", ... }`
      - **Response:** `{ "id": "...", "name": "...", ... }`
    - `PUT /api/v1/patients/{patient_id}`
      - **Purpose:** Update an existing patient's details.
      - **Request:** (Protected) `{ "name": "...", "clinicianNotes": "...", ... }`
      - **Response:** `{ "id": "...", "name": "...", ... }`

### 4️⃣ Data Model (MongoDB Atlas)
- **`users` collection:**
  - `_id`: ObjectId
  - `email`: string (required, unique)
  - `name`: string
  - `google_id`: string (required)
  - *Example:* `{ "_id": ObjectId("..."), "email": "dr.smith@example.com", "name": "Dr. Smith", "google_id": "..." }`
- **`patients` collection:**
  - `_id`: ObjectId
  - `name`: string (required)
  - `dob`: string (required)
  - `gender`: string
  - `medicalHistory`: array of strings
  - `medications`: array of strings
  - `allergies`: array of strings
  - `surgicalHistory`: array of strings
  - `asaScore`: number
  - `stopBangScore`: number
  - `rcriScore`: number
  - `metsScore`: number
  - `mallampati`: string
  - `airwayExam`: string
  - `riskCategory`: string
  - `recommendations`: array of strings
  - `recommendationsAcknowledged`: array of strings
  - `alerts`: array of strings
  - `clinicianNotes`: string
  - `lastUpdated`: datetime (ISO string)
  - `updatedBy`: string (user's email or ID)
  - `auditLog`: array of embedded documents (`{ timestamp: datetime, user: string, action: string, details: string }`)
  - *Example:* `{ "_id": ObjectId("..."), "name": "John Doe", "dob": "1980-01-15", "riskCategory": "Moderate", ... }`

### 5️⃣ Frontend Audit & Feature Map
- **`/login` (LoginPage):**
  - **Purpose:** User authentication via Google Login.
  - **Endpoint:** `POST /api/v1/auth/google`
- **`/dashboard/patients` (PatientsPage):**
  - **Purpose:** Display list of patients, allow new patient upload.
  - **Endpoints:** `GET /api/v1/patients`, `POST /api/v1/patients`
  - **Models:** `Patient` (list)
- **`/dashboard/patient/{id}` (PatientDetailPage):**
  - **Purpose:** Display and edit patient details, view audit log, generate PDF.
  - **Endpoints:** `GET /api/v1/patients/{id}`, `PUT /api/v1/patients/{id}`
  - **Models:** `Patient` (single)

### 6️⃣ Configuration & ENV Vars
- `APP_ENV`: `development` or `production`
- `PORT`: `8000`
- `MONGODB_URI`: (MongoDB Atlas connection string)
- `JWT_SECRET`: (Secret key for signing JWTs)
- `JWT_EXPIRES_IN`: `3600` (in seconds, e.g., 1 hour)
- `CORS_ORIGINS`: (URL of the deployed frontend, e.g., `http://localhost:5173`)
- `GOOGLE_CLIENT_ID`: (Your Google Cloud project's client ID)

### 7️⃣ Testing Strategy (Manual via Frontend)
- All backend functionality will be validated exclusively through the frontend UI.
- Each development task will include a specific **Manual Test Step** and a **User Test Prompt**.
- After all tasks in a sprint are completed and have passed their manual tests, the code will be committed and pushed to the `main` branch.
- If any test fails, the issue must be fixed and re-tested before pushing.

### 8️⃣ Dynamic Sprint Plan & Backlog

---

#### S0 – Environment Setup & Frontend Connection

- **Objectives:**
  - Initialize a FastAPI project skeleton with `/api/v1` base path and a `/healthz` endpoint.
  - Establish a connection to MongoDB Atlas using the `MONGODB_URI`.
  - Implement the `/healthz` endpoint to perform a database ping and return a JSON status.
  - Configure CORS to allow requests from the frontend application.
  - Replace all mock data API calls in the frontend with live backend API URLs.
  - Initialize a Git repository at the project root, set the default branch to `main`, and push to GitHub.
  - Create a single `.gitignore` file at the root to exclude common Python and environment files (`__pycache__/`, `.env`, `*.pyc`).
- **Definition of Done:**
  - The FastAPI backend runs locally and successfully connects to the MongoDB Atlas instance.
  - The `/healthz` endpoint returns a `200 OK` response with a successful database connection status.
  - The frontend application successfully fetches and displays live data from the backend, replacing mock data.
  - The project repository is live on GitHub with the initial commit on the `main` branch.
- **Manual Test Step:**
  - Run the backend server.
  - Open the frontend application in a browser.
  - Open the browser's developer tools, go to the Network tab, and verify that a request to `/healthz` returns a `200 OK` status with the expected DB status in the response body.
- **User Test Prompt:**
  > "Start the backend server and refresh the frontend application. Confirm that the patient list now loads data from the database and that the system status indicates a successful database connection."

---

#### S1 – Google Authentication

- **Objectives:**
  - Implement JWT-based authentication using Google Login.
  - Protect the patient-related backend routes.
  - Ensure the frontend login page correctly authenticates via Google and manages the user session.
- **User Stories:**
  - As a clinician, I can log in to the application using my Google account to securely access patient data.
- **Tasks:**
  - **Task 1: Create User Model and Google Auth Endpoint.**
    - Implement a `User` model and a MongoDB collection to store user profiles fetched from Google.
    - Create the `POST /api/v1/auth/google` endpoint that accepts a Google ID token, verifies it, creates or finds a user, and issues a session JWT.
    - **Manual Test Step:** Use an API client to send a valid Google ID token to the `/api/v1/auth/google` endpoint. Verify that a session JWT is returned and a user is created in the database.
    - **User Test Prompt:** "Using a valid Google ID token, test the `/auth/google` endpoint via an API client. Do you successfully receive a JWT and is a new user created in the database?"
  - **Task 2: Protect Backend Routes.**
    - Implement a dependency in FastAPI that verifies the session JWT for all `/api/v1/patients/*` routes.
    - **Manual Test Step:** Attempt to access `GET /api/v1/patients` without a valid JWT. Verify a `401 Unauthorized` error. Then, try again with a valid JWT in the Authorization header and confirm a `200 OK` response.
    - **User Test Prompt:** "Try to fetch patient data via the API without logging in. Confirm access is denied. Then, log in and try again to confirm access is granted."
  - **Task 3: Integrate Google Login with Frontend.**
    - Add the Google Login button to the `LoginPage`.
    - On successful Google sign-in, send the Google ID token to the backend `/api/v1/auth/google` endpoint.
    - Store the received session JWT securely and redirect to the dashboard.
    - **Manual Test Step:** Open the application, click the "Sign in with Google" button, and complete the Google auth flow. Verify you are redirected to the dashboard and patient data loads.
    - **User Test Prompt:** "Log in through the UI using the Google Login button. Do you get redirected to the dashboard, and does it load the patient list?"
- **Definition of Done:**
  - The Google Login flow is fully functional from the frontend to the backend.
  - Protected routes are inaccessible without a valid session JWT.
- **Post-sprint:**
  - Commit and push all changes to the `main` branch.

---

#### S2 – Patient Data Management (CRUD)

- **Objectives:**
  - Implement full CRUD (Create, Read, Update) functionality for patient records.
  - Enable data ingestion to create new patient records.
  - Ensure all changes are logged in the audit trail with the correct user identity.
- **User Stories:**
  - As a nurse, I can upload a new patient's intake form to create their record.
  - As an oral surgeon, I can view and update a patient's details and notes.
- **Tasks:**
  - **Task 1: Implement Patient List and Detail Views.**
    - Create the `GET /api/v1/patients` and `GET /api/v1/patients/{id}` endpoints.
    - **Manual Test Step:** Seed the database with patient records. Start the backend/frontend. Verify the patient list populates. Click a patient and confirm their details display correctly.
    - **User Test Prompt:** "Check the main patient list. Is it showing the correct records? Click on a patient. Are their full details displayed?"
  - **Task 2: Implement Patient Creation.**
    - Create the `POST /api/v1/patients` endpoint that accepts patient data.
    - This endpoint should also perform the initial risk score calculation and create the first audit log entry, linking it to the logged-in user.
    - **Manual Test Step:** Use the "Upload New Patient" form on the frontend to create a patient. Verify the new patient appears in the list.
    - **User Test Prompt:** "Upload a new patient using the form. Does the new patient appear in the list immediately?"
  - **Task 3: Implement Patient Update.**
    - Create the `PUT /api/v1/patients/{id}` endpoint.
    - This endpoint should update patient fields, recalculate risk scores if necessary, and add an entry to the `auditLog` with the current user's ID.
    - **Manual Test Step:** Go to a patient's detail page, click "Edit," change a value (e.g., clinician notes), and save. Verify the change is persisted and a new entry appears in the "Audit Log" section with your username.
    - **User Test Prompt:** "Edit a patient's notes and save. Does the new information appear correctly? Is the change recorded in the audit log with your name?"
- **Definition of Done:**
  - Users can view, create, and update patient records through the UI.
  - All data modifications are correctly logged against the authenticated user.
- **Post-sprint:**
  - Commit and push all changes to the `main` branch.
