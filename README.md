# 🌉 MemoryBridge

<div align="center">

**AI-Powered Cognitive Prosthetic & Comprehensive Ambient Safety Companion for Alzheimer’s & Dementia Care**

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React 19](https://img.shields.io/badge/Frontend-React%2019-61DAFB.svg?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript%205.9-3178C6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Python](https://img.shields.io/badge/Python-3.10%20%7C%203.13-3776AB.svg?logo=python&logoColor=white)](https://python.org)
[![Deepgram](https://img.shields.io/badge/STT-Deepgram%20Nova--2-13EF95.svg?logo=deepgram&logoColor=black)](https://deepgram.com)
[![Google Gemini](https://img.shields.io/badge/LLM-Gemini%20Flash-4285F4.svg?logo=google&logoColor=white)](https://ai.google.dev)
[![Groq](https://img.shields.io/badge/Fallback-Groq%20LLaMA--3-F55036.svg)](https://groq.com)
[![PyTorch](https://img.shields.io/badge/Biometrics-FaceNet%20InceptionResnetV1-EE4C2C.svg?logo=pytorch&logoColor=white)](https://pytorch.org)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%20%2B%20pgvector-336791.svg?logo=postgresql&logoColor=white)](https://neon.tech)
[![Twilio](https://img.shields.io/badge/Alerts-Twilio%20SMS%20%26%20WhatsApp-F22F46.svg?logo=twilio&logoColor=white)](https://twilio.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

## 📖 Table of Contents
1. [Overview & Clinical Mission](#-overview--clinical-mission)
2. [Complete System Architecture](#-complete-system-architecture)
   - [High-Level Architectural Topology](#high-level-architectural-topology)
   - [Emergency Safety & Multi-Channel Alert Sequence](#emergency-safety--multi-channel-alert-sequence)
   - [Biometric Face Verification & Contextual Memory Flow](#biometric-face-verification--contextual-memory-flow)
   - [Database Entity-Relationship Diagram](#database-entity-relationship-diagram)
3. [Key Capabilities & Subsystems](#-key-capabilities--subsystems)
   - [1. Real-Time Face Recognition & Identity Verification](#1-real-time-face-recognition--identity-verification)
   - [2. Live Conversation Streaming & Speech-to-Text](#2-live-conversation-streaming--speech-to-text)
   - [3. Stop-Triggered Post-Conversation Clinical Summarization](#3-stop-triggered-post-conversation-clinical-summarization)
   - [4. Daily Routine & Medication Schedules](#4-daily-routine--medication-schedules)
   - [5. GPS Geofencing & Continuous Buzzer Alarm](#5-gps-geofencing--continuous-buzzer-alarm)
   - [6. One-Touch "I Need Help" SOS Emergency System](#6-one-touch-i-need-help-sos-emergency-system)
   - [7. Inactivity & Sudden Fall Detection](#7-inactivity--sudden-fall-detection)
   - [8. Instant Multi-Channel Alerts (Email, SMS & WhatsApp)](#8-instant-multi-channel-alerts-email-sms--whatsapp)
   - [9. Dual-Experience Interfaces (Patient Mode vs Caregiver Portal)](#9-dual-experience-interfaces)
4. [Tech Stack Breakdown](#-tech-stack-breakdown)
5. [Repository Structure](#-repository-structure)
6. [Prerequisites & Environment Configuration](#-prerequisites--environment-configuration)
   - [Server `.env` Configuration](#server-env-configuration)
   - [Client `.env` Configuration](#client-env-configuration)
7. [Installation & Getting Started](#-installation--getting-started)
   - [Backend Installation](#1-backend-setup)
   - [Frontend Installation](#2-frontend-setup)
   - [Running Both Concurrently](#3-running-both-services)
8. [Comprehensive API Endpoint Catalog](#-comprehensive-api-endpoint-catalog)
9. [Feature Verification & Testing Guide](#-feature-verification--testing-guide)
10. [Security, Privacy & Ethics](#-security-privacy--ethics)
11. [License](#-license)

---

## 🎯 Overview & Clinical Mission

**MemoryBridge** is an intelligent assistive companion designed to alleviate the cognitive load, social anxiety, and safety risks experienced by individuals living with Alzheimer's disease and other forms of progressive dementia.

By functioning as a discreet, ambient **"cognitive prosthetic"** in the patient's living environment, MemoryBridge provides:
* **Familiarity Without Awkwardness:** Identifies visiting family, friends, and caregivers in real time via on-device biometrics, eliminating the emotional friction of asking *"Who are you?"*.
* **Contextual Conversation Memory:** Ingests live dialogue with zero perceptual latency and automatically generates structured clinical notes (emotional state, key decisions, action items) once conversations finish.
* **Auditory Routine & Medication Guidance:** Gently reminds patients of daily routines using pleasant audio chimes, synthesized speech, and interactive visual popups.
* **Perimeter Safety & Active Alarming:** Monitors patient GPS breadcrumbs against a configured safe radius and sounds an unmistakable **continuous dual-tone buzzer alarm** that loops until manually stopped.
* **One-Touch Crisis Support:** Offers a prominent, accessible **SOS Help Button** with an interactive 5-second countdown to prevent false alarms while ensuring immediate emergency escalation.
* **Sudden Fall & Inactivity Protection:** Monitors device motion acceleration vectors for high-$G$ impact drops followed by immobility, automatically dispatching SMS, WhatsApp, and Email alerts if the patient is unresponsive for 20 seconds.

---

## 🏛️ Complete System Architecture

### High-Level Architectural Topology

```mermaid
flowchart TD
    subgraph ClientLayer["Frontend Application (React 19 + TypeScript + Vite)"]
        UI["Patient Mode & Caregiver Dashboard"]
        Cam["Webcam Video Feed"]
        Mic["Microphone Audio Stream"]
        AudioAlert["Web Audio Synthesizer (Sawtooth Buzzer + Chime)"]
        Sensors["Device Motion Accelerometer (devicemotion)"]
        GeoTracker["HTML5 Geolocation Watcher"]
        LeafletMap["Interactive Leaflet GPS Map"]
    end

    subgraph GatewayLayer["FastAPI ASGI Gateway (Uvicorn + Socket.IO)"]
        AuthR["Auth Router (JWT / Refresh Tokens)"]
        PatientR["Patient Router & Scoped Kiosk Sessions"]
        RecogR["Face Recognition Router"]
        TransR["Transcription & Ingestion Router"]
        RoutineR["Routine & Medication Scheduler Router"]
        TrackR["GPS Geofence & Crisis Router (/sos, /fall-detected, /test-alert)"]
    end

    subgraph AIPipelines["AI & Processing Pipelines"]
        MTCNN["MTCNN Face Detection & Alignment"]
        FaceNet["FaceNet InceptionResnetV1 (512-D Vectors)"]
        LangChainPipe["LangChain Summary Engine (Gemini Flash + Groq LLaMA-3 Fallback)"]
        HaversineCalc["Haversine Geofencing Engine"]
        FallAlgorithm["Impact & Inactivity Detection Algorithm"]
    end

    subgraph ExternalGateways["Third-Party Cloud Services"]
        DeepgramWS["Deepgram Nova-2 (Live STT WebSocket)"]
        CloudinaryCDN["Cloudinary CDN (Visitor Photo Storage)"]
        GeminiAPI["Google Gemini 1.5/2.0 Flash"]
        GroqAPI["Groq LLaMA-3 70B (Failover LLM)"]
        SMTPMail["SMTP Server (Gmail TLS)"]
        TwilioAPI["Twilio REST API (SMS & WhatsApp Alerts)"]
    end

    subgraph PersistenceLayer["Database (PostgreSQL + pgvector)"]
        UsersTable[("users")]
        PatientsTable[("patients (Safe Radius, GPS, Emergency Phone)")]
        PersonsTable[("persons (Known / Family Contacts)")]
        EmbeddingsTable[("face_embeddings (512-D Vectors)")]
        ConversationsTable[("conversations & transcripts")]
        SummariesTable[("summaries (Structured Clinical Notes)")]
        RoutinesTable[("patient_routines (Daily / Once Recurrence)")]
        LocationsTable[("locations (Breadcrumbs, Speed, Timestamps)")]
    end

    ClientLayer <-->|"REST APIs / JSON / FormData"| GatewayLayer
    Mic <-->|"Direct WebSocket PCM Audio Stream"| DeepgramWS
    GatewayLayer --> AIPipelines
    AIPipelines --> ExternalGateways
    GatewayLayer --> PersistenceLayer
    Sensors -->|"Acceleration Spikes"| FallAlgorithm
    GeoTracker -->|"Periodic Coordinates"| TrackR
    TrackR --> HaversineCalc
    HaversineCalc -->|"Perimeter Breach"| AudioAlert
```

---

### Emergency Safety & Multi-Channel Alert Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Patient as 👴 Patient
    participant Browser as 📱 Patient Companion Mode
    participant Backend as ⚙️ FastAPI Backend
    participant Audio as 🔊 Web Audio Siren
    participant Twilio as 📱 Twilio REST API
    participant SMTP as 📧 SMTP Mail Server
    actor Caregiver as 👩‍⚕️ Caregiver / Family Member

    alt One-Touch SOS Pressed
        Patient->>Browser: Taps "SOS Help" Button
        Browser->>Patient: Displays 5-second countdown + Voice "Help requested..."
        Note over Patient,Browser: Patient can cancel if false alarm
        Browser->>Backend: POST /tracking/patients/{id}/sos
    else Sudden Fall Detected
        Browser->>Browser: Accelerometer detects >24 m/s² spike followed by stillness
        Browser->>Patient: Displays 20-second safety check + Spoken "Are you okay?"
        Note over Patient,Browser: If unresponsive for 20s or taps "Need Help"
        Browser->>Backend: POST /tracking/patients/{id}/fall-detected
    else Safe Boundary Breached
        Browser->>Backend: POST /tracking/locations (Coordinates outside safe radius)
        Backend-->>Browser: geofence_alert: true
    end

    Backend->>Audio: startContinuousBuzzer() (Alternating 960Hz ↔ 720Hz siren)
    Audio-->>Patient: 🚨 LOUD BUZZER LOOPS PERSISTENTLY UNTIL MANUALLY STOPPED

    par SMS & WhatsApp Dispatch
        Backend->>Twilio: POST /Messages.json (SMS + WhatsApp)
        Twilio-->>Caregiver: 📲 "🚨 MEMORYBRIDGE ALERT: Patient location & Google Maps link"
    and Email Alert Dispatch
        Backend->>SMTP: Dispatches responsive HTML alert email
        SMTP-->>Caregiver: 📧 Branded Alert Email with GPS coordinates and Map directions
    end

    Caregiver->>Browser: Clicks "🛑 Stop Buzzer" (Silences audio alarm)
    Browser->>Audio: stopContinuousBuzzer()
```

---

### Biometric Face Verification & Contextual Memory Flow

```mermaid
sequenceDiagram
    autonumber
    actor Visitor as 👤 Visiting Person
    participant Cam as 📷 Client Webcam
    participant Recog as 🔍 Face Recognition Engine
    participant DB as 🗄️ PostgreSQL (pgvector)
    participant UI as 🖥️ Patient Companion Screen
    participant SMTP as 📧 Family Email Dispatcher

    Visitor->>Cam: Steps in front of camera
    Cam->>Recog: Transmits base64 frame (POST /recognition/match)
    Recog->>Recog: MTCNN detects bounding box & aligns facial landmarks
    Recog->>Recog: FaceNet generates 512-dimensional embedding
    Recog->>DB: Cosine similarity vector search against enrolled persons
    
    alt Recognized as Known Family Member
        DB-->>Recog: Match found (e.g. "Sarah, Daughter", confidence 94%)
        Recog-->>UI: Returns identity details, relationship & photo
        UI->>UI: Displays visitor card & soft chime
        Recog->>SMTP: Dispatches arrival notification email to family contacts
        Note over UI: Patient sees: "Sarah · Daughter · Visited Sunday"
    else Unknown Face Detected
        DB-->>Recog: No vector match below distance threshold
        Recog->>DB: Automatically logs as "Unknown Face #N" for caregiver review
        UI->>UI: Offers "Continue as Unknown" or "Suggest Name"
    end
```

---

### Database Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ PATIENTS : "manages / owns"
    PATIENTS ||--o{ PERSONS : "recognizes"
    PATIENTS ||--o{ PATIENT_ROUTINES : "scheduled for"
    PATIENTS ||--o{ CONVERSATIONS : "engages in"
    PATIENTS ||--o{ LOCATIONS : "tracks"
    PERSONS ||--o{ FACE_EMBEDDINGS : "has biometric vectors"
    PERSONS ||--o{ CONVERSATIONS : "participates in"
    CONVERSATIONS ||--o{ TRANSCRIPTS : "contains utterances"
    CONVERSATIONS ||--o| SUMMARIES : "summarized into"

    USERS {
        int id PK
        string name
        string email UK
        string password
        string role
        string refresh_token_hash
    }

    PATIENTS {
        int id PK
        int owner_id FK
        string name
        int age
        string diagnosis_level
        string home_latitude
        string home_longitude
        int safe_radius_meters
        string emergency_phone
        boolean show_history_on_moderate
        timestamp created_at
    }

    PERSONS {
        int id PK
        int patient_id FK
        string name
        string relation
        boolean is_known
        boolean is_family
        string family_member_email
        string family_member_phone
        string image_url
        boolean pending_verification
        timestamp last_seen
    }

    FACE_EMBEDDINGS {
        int id PK
        int person_id FK
        vector_512 embedding
        timestamp created_at
    }

    CONVERSATIONS {
        int id PK
        int patient_id FK
        int person_id FK
        timestamp started_at
        timestamp ended_at
    }

    TRANSCRIPTS {
        int id PK
        int conversation_id FK
        string speaker "patient | visitor"
        text text
        timestamp timestamp
    }

    SUMMARIES {
        int id PK
        int conversation_id FK
        text text "Structured Markdown Clinical Notes"
        timestamp generated_at
    }

    PATIENT_ROUTINES {
        int id PK
        int patient_id FK
        string title
        string category "medication | meal | activity | general"
        string time "HH:MM (24-hr)"
        string dosage
        string instructions
        string days_of_week "daily | once"
        boolean is_active
        timestamp last_completed_at
    }

    LOCATIONS {
        int id PK
        int patient_id FK
        float latitude
        float longitude
        timestamp timestamp
    }
```

> [!NOTE]
> All relationships originating from `patients` (`locations`, `conversations`, `transcripts`, `summaries`, `persons`, `face_embeddings`, `patient_routines`) feature **`ON DELETE CASCADE`** at the database level and `passive_deletes=True` in SQLAlchemy ORM. Deleting a patient cleanly purges all dependent history without orphan rows or foreign key violations.

---

## ⚡ Key Capabilities & Subsystems

### 1. Real-Time Face Recognition & Identity Verification
* **Biometric Stack:** Uses MTCNN for face crop alignment and PyTorch FaceNet (InceptionResnetV1 pretrained on VGGFace2) to generate 512-dimensional facial embeddings.
* **Vector Similarity Search:** Evaluates Euclidean and Cosine distances against stored vector embeddings in PostgreSQL.
* **Encounter Logging:** Automatically updates `last_seen` timestamps and uploads visitor snapshots to Cloudinary.
* **Automated Visitor Notifications:** Dispatches branded notification emails via SMTP to registered family contacts whenever a loved one arrives.

### 2. Live Conversation Streaming & Speech-to-Text
* **Direct Browser-to-Deepgram WebSocket:** Captures microphone audio using the HTML5 `MediaRecorder` / Web Audio API and streams 16-bit linear PCM directly to Deepgram's Nova-2 model.
* **Instant Word-by-Word Captioning:** Displays live transcripts in Patient Mode with 0ms perceptual latency, allowing hard-of-hearing dementia patients to follow speech effortlessly.

### 3. Stop-Triggered Post-Conversation Clinical Summarization
* **Zero Lag During Conversation:** Spoken dialogue is ingested with zero latency. Summarization only triggers when the caregiver or patient clicks **"Stop Recording"**.
* **LangChain Resilient LLM Pipeline:**
  * **Primary:** Google Gemini 1.5/2.0 Flash for structured clinical analysis.
  * **Automated Failover:** Groq LLaMA-3 70B runs seamlessly if Gemini encounters rate limits or API outages.
* **Clinical Categorization:** Summarizes conversations into:
  1. *Overall Mood & Emotional State*
  2. *Key Topics Discussed*
  3. *Decisions & Commitments Made*
  4. *Medical Concerns & Follow-Up Reminders*

### 4. Daily Routine & Medication Schedules
* **Recurrence Modes (`daily` vs `once`):**
  * `daily`: Persists indefinitely on the patient companion and caregiver dashboard, resetting daily status.
  * `once`: Designed for one-time appointments or single-dose medications. Automatically expires and is cleanly removed after Day 1.
* **Multi-Modal Reminders:** Synthesizes gentle audio chimes (Web Audio C5 $\to$ E5 $\to$ G5 sine notes) accompanied by calm, slow-paced Text-to-Speech instructions. Includes interactive **"Take Medication"** and **"Snooze 5 Mins"** controls.

### 5. GPS Geofencing & Continuous Buzzer Alarm
* **Haversine Boundary Calculation:** Calculates the great-circle distance between the patient's companion device and their designated home coordinates.
* **Continuous Looping Siren:**
  * Synthesizes an unmistakable emergency buzzer timbred with alternating high/low sawtooth frequencies (960 Hz $\leftrightarrow$ 720 Hz) at high volume ($0.65$ gain).
  * **Does NOT stop automatically** after a few beeps: it loops continuously until explicitly silenced by pressing the **"🛑 Stop Buzzer"** button.
* **Interactive Map HUD:** Displays real-time speed ($\text{m/s}$), distance from home ($\text{m}$ or $\text{km}$), and visual boundary circles on an interactive Leaflet map.

### 6. One-Touch "I Need Help" SOS Emergency System
* **Accessible Patient Button:** High-contrast glowing red SOS button on the companion screen.
* **5-Second False-Alarm Cancellation:** Displays a prominent countdown overlay with spoken audio (*"Emergency help requested. Tap cancel if this is a mistake"*).
* **Automatic Escalation:** Once the countdown reaches zero, the continuous buzzer sounds, reassuring voice prompts play (*"Stay calm. Help is on the way"*), and live coordinates are transmitted to emergency contacts.

### 7. Inactivity & Sudden Fall Detection
* **Hardware Accelerometer Tracking:** Uses `window.devicemotion` to identify physical fall signatures (sudden high-$G$ impact $\ge 24\,\text{m/s}^2$ followed by prolonged stillness $\ge 2.5\,\text{s}$).
* **20-Second Safety Verification:** Displays a prominent safety check dialog with spoken voice (*"A fall was detected. Are you okay?"*). Patients can tap **"I Am Okay"** to cancel.
* **Unresponsive Auto-Trigger:** If the patient is unconscious or immobilized and cannot respond within 20 seconds, the system activates the continuous buzzer and dispatches critical alerts to family and caregivers.

### 8. Instant Multi-Channel Alerts (Email, SMS & WhatsApp)
* **Email:** Sends branded HTML emergency templates detailing incident type, detected time, GPS coordinates, and a direct Google Maps button.
* **SMS:** Sends instant SMS messages via Twilio Messages API directly to caregiver and family phone numbers.
* **WhatsApp:** Dispatches instant WhatsApp notifications via Twilio WhatsApp API.
* **Simulated Development Mode:** If Twilio credentials are not provided, simulated SMS and WhatsApp payloads are safely logged to the console without interrupting operations.

### 9. Dual-Experience Interfaces
* **Caregiver Portal (`/patients/:id`):** Full administrative control—configure safe radius, set home coordinates, manage routines, review conversation summaries, inspect GPS tracks, and test alarms.
* **Patient Mode (`/patient-mode`):** A simplified, ambient kiosk mode designed for wall-mounted tablets or bedside companion devices. Securely operated via scoped session tokens without exposing caregiver account passwords.

---

## 🛠️ Tech Stack Breakdown

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19.2, TypeScript 5.9, Vite 8 | High-performance SPA with strict type safety |
| **Styling & Icons** | Tailwind CSS v4, Lucide React | Modern, responsive, high-legibility UI components |
| **State & API Cache** | Redux Toolkit (RTK), RTK Query | Reactive store with automated tag invalidation |
| **Maps & Audio** | Leaflet, React-Leaflet, HTML5 Web Audio API | GPS path visualization & synthesized buzzer alarms |
| **Backend Framework** | FastAPI (ASGI), Uvicorn, Python 3.10/3.13 | High-throughput asynchronous REST gateway |
| **Database & ORM** | PostgreSQL (Neon Cloud), SQLAlchemy 2.0, pgvector | Relational data, cascade constraints & vector embeddings |
| **Biometric Vision** | MTCNN, PyTorch FaceNet (InceptionResnetV1) | 512-dimensional face recognition and landmark alignment |
| **Speech-to-Text** | Deepgram Nova-2 (WebSocket) | Real-time low-latency voice streaming |
| **LLM Summarization** | LangChain, Google Gemini 1.5/2.0 Flash, Groq LLaMA-3 | Post-conversation clinical insight generation |
| **Emergency Alerts** | Python `smtplib`, Twilio REST API (SMS & WhatsApp) | Multi-channel crisis dispatch |
| **Cloud Storage** | Cloudinary API | Secure image asset and visitor snapshot hosting |

---

## 📂 Repository Structure

```text
MemoryBridge/
├── README.md                      # Unified Master Documentation
├── package.json                   # Root scripts & workspace definitions
│
├── client/                        # Frontend Web Application (React 19 + Vite)
│   ├── index.html                 # Single page application HTML entrypoint
│   ├── package.json               # Frontend dependencies & scripts
│   ├── vite.config.ts             # Vite 8 configuration & path aliases
│   └── src/
│       ├── components/            # Reusable UI & Modal components
│       │   ├── EmergencyCrisisModal.tsx   # 5s SOS & 20s Fall safety countdowns
│       │   ├── RoutineReminderAlert.tsx   # Auditory routine chime + voice modal
│       │   ├── PatientDailyScheduleCard.tsx # Daily schedule popover card
│       │   └── ui/                        # Radix UI primitives
│       ├── pages/                 # Route Views
│       │   ├── auth/              # Login & Registration views
│       │   ├── patient-mode/      # PatientModePage.tsx (The Ambient Kiosk)
│       │   └── patients/          # Caregiver Dashboard, Tracking Map, Routines
│       ├── services/              # RTK Query API slice (patientApi.ts)
│       ├── store/                 # Redux Toolkit slices (authSlice, sessionSlice)
│       ├── utils/                 # Utility helpers
│       │   ├── audioAlert.ts      # Web Audio synthesizer (continuous buzzer & chime)
│       │   └── useFallDetection.ts # Accelerometer sensor fall detection hook
│       └── types/                 # TypeScript type contracts
│
└── server/                        # Backend Application (FastAPI + PyTorch)
    ├── main.py                    # FastAPI entrypoint, ASGI middleware & Socket.IO
    ├── requirements.txt           # Python backend dependencies
    ├── .env                       # Environment credentials & configuration
    ├── ai/                        # AI & LLM Pipelines
    │   ├── face_pipeline.py       # MTCNN + FaceNet InceptionResnetV1 embeddings
    │   └── summary_pipeline.py    # LangChain Gemini Flash + Groq LLaMA-3 fallback
    ├── config/                    # Database engine & pgvector configuration
    ├── models/                    # SQLAlchemy ORM models (cascade delete configured)
    │   ├── user.py                # Caregiver / User entity
    │   ├── patient.py             # Patient profile & emergency contacts
    │   ├── person.py              # Known / Unknown face contacts
    │   ├── routine.py             # patient_routines table
    │   ├── location.py            # GPS breadcrumbs table
    │   └── conversation.py        # Conversations, transcripts & summaries
    ├── routers/                   # API endpoint controllers
    │   ├── auth.py                # Caregiver login, register, token refresh
    │   ├── patient.py             # Patient CRUD & scoped kiosk sessions
    │   ├── recognition.py         # Face enrollment & webcam matching
    │   ├── routine.py             # Routine schedule & completion endpoints
    │   ├── tracking.py            # GPS tracking, buzzer test, SOS & Fall alerts
    │   └── transcription.py       # Speech persistence & summary generation
    └── services/                  # Business logic & integrations
        ├── email_service.py       # HTML email builder & SMTP dispatcher
        ├── sms_service.py         # Twilio SMS & WhatsApp emergency dispatcher
        ├── patient.py             # Patient & Person service operations
        └── routine.py             # Routine recurrence & auto-expiration logic
```

---

## ⚙️ Prerequisites & Environment Configuration

### System Prerequisites
* **Node.js:** v18.0.0 or later (v20+ recommended)
* **Package Manager:** `pnpm` (recommended) or `npm`
* **Python:** v3.10.x through v3.13.x
* **Database:** PostgreSQL (Neon Cloud or local PostgreSQL 15+ with `pgvector` extension)
* **Webcam & Microphone:** Required for biometric face recognition and speech transcription.

---

### Server `.env` Configuration
Create a `.env` file inside the `server/` directory:

```ini
# ── Database Connection (PostgreSQL with pgvector) ───────────────────────────
DATABASE_URL=postgresql://neondb_owner:password@ep-sample.us-east-1.aws.neon.tech/neondb?sslmode=require

# ── JWT Authentication Secrets ────────────────────────────────────────────────
SECRET_KEY=generate_a_secure_random_hex_string_here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=43200        # 30 days for caregiver convenience
REFRESH_TOKEN_EXPIRE_MINUTES=129600      # 90 days
PATIENT_SESSION_EXPIRE_MINUTES=480       # 8 hours for patient kiosk mode

# ── Speech-to-Text (Deepgram) ─────────────────────────────────────────────────
DEEPGRAM_API_KEY=your_deepgram_api_key_here

# ── LLM Conversation Summarizers ─────────────────────────────────────────────
# Primary: Google Gemini 1.5/2.0 Flash
GEMINI_API_KEY=your_google_gemini_api_key_here

# Fallback: Groq LLaMA-3 70B (Failover when Gemini quota is exceeded)
GROQ_API_KEY=your_groq_api_key_here

# ── Cloudinary (Visitor Photograph Storage) ──────────────────────────────────
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# ── Email / SMTP (Visit Notifications & Emergency Alerts) ─────────────────────
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_gmail_app_specific_password
SMTP_FROM=your_email@gmail.com

# ── Twilio (Instant Emergency SMS & WhatsApp Alerts) ──────────────────────────
# Leave blank to enable safe console simulation mode during development
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
DEFAULT_EMERGENCY_PHONE=+1234567890
```

---

### Client `.env` Configuration
Create a `.env` file inside the `client/` directory:

```ini
# FastAPI Backend URL (no trailing slash)
VITE_API_BASE_URL=http://localhost:8000

# Deepgram API Key (Client connects directly via secure WebSockets)
VITE_DEEPGRAM_API_KEY=your_deepgram_api_key_here
```

---

## 🚀 Installation & Getting Started

### 1. Backend Setup

```bash
# 1. Navigate to server directory
cd server

# 2. Create and activate a Python virtual environment
# Windows (PowerShell):
python -m venv .venv
.venv\Scripts\Activate.ps1

# macOS / Linux:
python3 -m venv .venv
source .venv/bin/activate

# 3. Upgrade pip and install dependencies
pip install --upgrade pip
pip install -r requirements.txt

# 4. Start the FastAPI ASGI backend server
uvicorn server.main:application --host 0.0.0.0 --port 8000 --reload
```
The backend API documentation is now live at `http://localhost:8000/docs`.

---

### 2. Frontend Setup

```bash
# 1. Navigate to client directory
cd client

# 2. Install frontend dependencies
pnpm install

# 3. Verify TypeScript build
pnpm run build

# 4. Start the development server
pnpm run dev
```
The application will launch at `http://localhost:5173`.

---

### 3. Running Both Services

Open two terminal windows:
* **Terminal 1 (Backend):** `cd server && .venv\Scripts\activate && uvicorn server.main:application --port 8000 --reload`
* **Terminal 2 (Frontend):** `cd client && pnpm run dev`

---

## 📡 Comprehensive API Endpoint Catalog

### Authentication (`/auth`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/auth/register` | Register a new caregiver account |
| `POST` | `/auth/login` | Login and obtain JWT access & refresh tokens |
| `POST` | `/auth/refresh` | Refresh an expired access token |
| `POST` | `/auth/logout` | Invalidate current session and refresh token hash |

### Patients (`/patients`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/patients` | List all patients under authenticated caregiver |
| `POST` | `/patients` | Create a new patient profile (sets safe radius & coordinates) |
| `GET` | `/patients/{id}` | Retrieve patient profile details |
| `PUT` | `/patients/{id}` | Update patient home location, safe zone, or emergency phone |
| `DELETE` | `/patients/{id}` | Cascade delete patient and all related history |
| `POST` | `/patients/{id}/session` | Issue a scoped token to launch Patient Mode kiosk |

### Biometrics & Face Recognition (`/recognition`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/recognition/match` | Match webcam base64 frame against enrolled embeddings |
| `POST` | `/patients/{id}/persons` | Enroll known family contact with photograph |
| `GET` | `/patients/{id}/persons` | List all known and unknown visitors |
| `PUT` | `/persons/{id}` | Update visitor relationship or verify unknown face |
| `DELETE` | `/persons/{id}` | Delete person and associated biometric vectors |

### Transcription & Summarization (`/transcription`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/transcription/utterances` | Ingest live utterance from speech stream |
| `POST` | `/transcription/conversations/{id}/finish` | Conclude conversation and generate clinical AI summary |
| `GET` | `/transcription/conversations/{id}/summary` | Retrieve structured Markdown summary |

### Routines & Medication Schedules (`/patients/{id}/routines`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/patients/{id}/routines` | List 24-hr routines (auto-expires Day 1 'once' items) |
| `POST` | `/patients/{id}/routines` | Create routine (medication, meal, activity) with recurrence |
| `PATCH` | `/patients/{id}/routines/{r_id}` | Edit title, time, dosage, or active status |
| `POST` | `/patients/{id}/routines/{r_id}/complete` | Mark routine as taken / completed |
| `DELETE` | `/patients/{id}/routines/{r_id}` | Delete scheduled routine |

### Tracking & Emergency Crisis Response (`/tracking`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/tracking/locations` | Record GPS ping; triggers geofence alert if outside safe zone |
| `GET` | `/tracking/patients/{id}/locations`| Fetch chronological GPS breadcrumb memory |
| `POST` | `/tracking/patients/{id}/test-alert` | Test buzzer and dispatch test emails + SMS + WhatsApp |
| `POST` | `/tracking/patients/{id}/sos` | Broadcast One-Touch Emergency SOS (SMS, WhatsApp, Email) |
| `POST` | `/tracking/patients/{id}/fall-detected` | Broadcast Sudden Fall Alert (SMS, WhatsApp, Email) |

---

## 🧪 Feature Verification & Testing Guide

### 1. Testing Safety Geofencing & Continuous Buzzer
1. Open the Caregiver Portal and navigate to **Live Tracking Map**.
2. Click **`⚡ Simulate Breach`**:
   * The GPS coordinates update beyond the configured safe radius.
   * The continuous dual-tone emergency buzzer starts sounding immediately.
   * Notice that the buzzer **does not stop** on its own.
   * Emergency breach alert emails, SMS, and WhatsApp messages are dispatched.
3. Click **`🛑 Stop Buzzer`** or **`Set at Home`** to silence the alarm.

### 2. Testing One-Touch Emergency SOS Button
1. Launch **Patient Mode** (`/patient-mode`).
2. Click the glowing red **`SOS Help`** button in the top header.
3. Observe the 5-second countdown overlay and listen to the voice guidance:
   * Click **"Cancel False Alarm"** to verify false-alarm abort.
   * Let the countdown reach 0: the continuous buzzer begins sounding, reassuring speech plays, and emergency alerts are dispatched via SMS, WhatsApp, and Email.
4. Click **"Silence Buzzer & Dismiss"** to restore normal operation.

### 3. Testing Inactivity & Sudden Fall Detection
1. In **Patient Mode**, click the **`Simulate Fall`** button (or tilt/shake a mobile device rapidly).
2. The 20-second safety check modal appears, and the system speaks: *"A fall was detected. Are you okay?"*.
3. Click **"I Am Okay"** to verify that false alarms are safely dismissed.
4. Trigger it again and allow the 20 seconds to elapse: the continuous buzzer activates, and urgent fall notifications are sent to the caregiver and family.

---

## 🔒 Security, Privacy & Ethics

* **Scoped Patient Sessions:** Patient Mode operates under a restricted session token that can only access biometric matching and location recording. Caregiver account credentials, passwords, and billing information are never exposed on patient-facing devices.
* **Biometric Privacy:** Facial images can be stored on secure CDN infrastructure, while raw biometric embeddings are stored as mathematical vector floating-point arrays that cannot be reverse-engineered into original photographs.
* **Edge-First Voice Processing:** Real-time audio streams are transcribed ephemerally via secure WebSockets and are not archived as raw audio files, preserving sensitive patient conversations.
* **Responsible Failover:** If primary AI services experience downtime, the backend automatically transitions to local models or alternative cloud providers to ensure uninterrupted patient safety.

---

## 📄 License

This project is licensed under the **MIT License**. Feel free to adapt, extend, and deploy MemoryBridge for personal caregiving or clinical research.
