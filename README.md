LifeGuard AI 🏥

ICU Patient Monitoring & AI-Assisted Risk Assessment Dashboard

LifeGuard AI is a healthcare monitoring dashboard prototype designed to
demonstrate how ICU patient vitals, ECG visualisation, risk indicators,
alerts, and clinical data workflows can be brought together in one
interface.

The project contains a React-based frontend and a Node.js/Express
backend. The current repository implementation uses mock patient
records and simulated vital-sign data to demonstrate the monitoring
and prediction workflows. It is an educational prototype, not a
clinically validated medical device.

Table of Contents

Overview

Core Features

Technology Stack

How the System Works

Project Structure

Getting Started

Available API Endpoints

Current Implementation and
Limitations

Future Improvements

Contributing

Medical Disclaimer

License

Overview

Intensive Care Units require continuous observation of patient
parameters and timely attention to abnormal readings. LifeGuard AI
explores a dashboard-based approach to presenting patient information
and highlighting potential risk indicators.

The application brings together:

An ICU overview dashboard

Patient vital-sign monitoring

12-lead ECG waveform visualisation

Risk assessment and AI-prognostics interface

Alert management and acknowledgement

Analytics and model-management views

Clinical data and ECG file-upload interfaces

The goal is to demonstrate a centralised monitoring experience that can
help users explore patient data and identify readings that may need
attention.

Core Features

1. ICU Dashboard

Patient overview and monitoring counts

Normal, warning, and critical status distribution

Active alert summary

Risk-category overview and analytics

2. Patient Monitoring

Patient records with ICU bed and diagnosis information

Heart rate (bpm)

Blood oxygen saturation (SpO₂)

Blood pressure (mmHg)

Body temperature (°C)

Periodic updates to simulated vital readings

Recent vital-sign history for chart visualisation

3. ECG Visualisation

12-lead ECG display interface

Simulated ECG waveform data

ECG file-upload interface for demonstration

4. Risk Assessment

Risk score calculated from submitted vital-sign values

Risk indicators for mortality, cardiac arrest, and organ failure

Risk-based status categories

Demonstration recommendations based on the calculated score

5. Alert Center

Critical and warning alert records

Alert priority and patient association

Alert acknowledgement

Duplicate-alert suppression within a short time window

6. Analytics

Patient risk distribution

Monitoring and alert summaries

Model validation and analytics interface

Training-metric visualisation interface

7. Data Management

Clinical CSV upload interface

ECG file upload interface

API-based patient and monitoring data access

8. Model Management and Settings

Dedicated model-management view

System settings and calibration interface

Technology Stack

Area                                Technology

Frontend framework                  React 18

Frontend tooling                    Vite 5

Backend runtime                     Node.js

Backend framework                   Express 4

Charts                              Recharts

UI icons                            Lucide React

Animations                          Framer Motion

File uploads                        Multer

Cross-origin requests               CORS

How the System Works

The user opens the LifeGuard AI landing page and enters the
dashboard.

The React frontend requests patient, dashboard, alert, ECG, and
analytics data from the backend.

The backend provides demonstration patient records and periodically
updates simulated vital readings.

The backend calculates a rule-based risk score from available vital
parameters.

When configured thresholds are crossed, the backend can create
warning or critical alerts.

The dashboard displays patient status, vital trends, risk
indicators, and alerts.

Users can acknowledge alerts and explore the monitoring, ECG,
prediction, analytics, data, and model-management screens.

Project Structure

LifeGuard/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header
│   │   │   └── Sidebar
│   │   ├── pages/
│   │   │   ├── LandingPage
│   │   │   ├── Dashboard
│   │   │   ├── PatientMonitoring
│   │   │   ├── EcgVisualization
│   │   │   ├── AiPrediction
│   │   │   ├── Analytics
│   │   │   ├── AlertCenter
│   │   │   ├── DataManagement
│   │   │   ├── ModelManagement
│   │   │   └── Settings
│   │   └── App.jsx
│   └── package.json
├── server/
│   ├── server.js
│   └── package.json
├── .node/                 # Local Node runtime (if included)
├── .vscode/
├── dev-runner.js          # Starts frontend and backend together
├── start.bat              # Windows launcher (if included)
└── README.md

Getting Started

Prerequisites

Node.js (use a version compatible with the dependencies)

npm

Git

The repository includes a dev-runner.js script that expects a local
Node runtime at .node/node.exe. If you do not have that runtime in the
repository, use your system Node.js and npm commands as shown below.

1. Clone the repository

git clone https://github.com/Ark1630/LifeGuard.git
cd LifeGuard

2. Install frontend dependencies

cd client
npm install
cd ..

3. Install backend dependencies

cd server
npm install
cd ..

4. Start the backend

Open a terminal in the project root:

cd server
npm run dev

The Express server uses port 5000 by default.

5. Start the frontend

Open a second terminal:

cd client
npm run dev

Vite will print the local development URL in the terminal (commonly
http://localhost:5173).

Optional: Start both services together

The root package.json defines a development script:

npm run dev

The dev-runner.js script launches the backend and frontend together.
It is configured to use the repository's local Windows Node executable
under .node/node.exe.

Available API Endpoints

The following endpoints are implemented in the Express backend.

Method                  Endpoint                        Purpose

GET                     /api/patients                 Return patient records
and current simulated
vitals

GET                     /api/alerts                   Return alert records

POST                    /api/alerts/acknowledge/:id   Acknowledge an alert

GET                     /api/dashboard                Return dashboard
summary and risk
distribution

GET                     /api/ecg                      Generate demonstration
12-lead ECG waveform
data

POST                    /api/predict                  Calculate a
demonstration risk
score from submitted
values

POST                    /api/upload-ecg               Accept an ECG file and
return a simulated
analysis summary

POST                    /api/upload-clinical-data     Accept a clinical CSV
and return a
demonstration import
summary

The backend runs on port 5000 by default. Configure a frontend
development proxy if required so requests to /api are forwarded to the
backend.

Current Implementation and Limitations

Transparency matters for healthcare-related software. The current
codebase is a prototype and has important limitations:

Patient records are held in in-memory mock data; they are not loaded
from a production database.

Vital signs are simulated periodically by the backend.

The prediction endpoint uses threshold-based calculations and random
variation. It does not currently load or run a trained
machine-learning model.

The ECG endpoint generates synthetic waveforms. The ECG upload
endpoint returns a randomly selected demonstration finding rather
than performing clinical ECG interpretation.

The clinical CSV upload endpoint returns a demonstration import
summary; it does not currently persist imported clinical records.

The displayed model metrics and confidence values are demonstration
values, not verified model-performance results.

Restarting the backend resets its in-memory patient and alert state.

Do not use the sample records or outputs to make medical decisions.

Future Improvements

Potential next steps for the project include:

Integrate a persistent database for patient records and alert
history.

Connect approved medical devices or validated data feeds for real
patient monitoring.

Implement and evaluate trained prediction models using documented
clinical datasets.

Add authentication, role-based access control, and audit logging.

Improve secure handling of uploaded clinical files and sensitive
patient information.

Add automated tests, API documentation, and deployment
configuration.

Validate the system with qualified healthcare professionals before
any real-world clinical use.

Contributing

Contributions, suggestions, and bug reports are welcome. Please open an
issue to discuss a significant change before submitting a pull request.

Medical Disclaimer

LifeGuard AI is an educational and demonstration project. It is not
a medical device, diagnostic system, or substitute for qualified medical
professionals, hospital monitoring equipment, or emergency services.

All patient data and prediction outputs in the current implementation
are simulated. Never use this application to diagnose, treat, monitor,
or make decisions about a real patient.

License

No license is currently specified in the repository. Unless a license is
added, the source code remains subject to the default copyright rules.
Contact the repository owner for permission to reuse or distribute it.

<p align="center">

<strong>{=html}LifeGuard AI</strong>{=html}<br>{=html} Exploring
smarter, more accessible ICU monitoring through software.

</p>
