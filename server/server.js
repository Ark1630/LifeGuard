const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Set up file upload middleware
const upload = multer({ dest: 'uploads/' });

// Ensure uploads folder exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// ----------------------------------------------------
// Mock Database
// ----------------------------------------------------
let patients = [
  {
    id: "PT-001",
    name: "John Doe",
    age: 68,
    gender: "Male",
    bed: "ICU-A1",
    diagnosis: "Septic Shock / MDS",
    status: "Critical",
    riskScore: 84,
    vitals: { hr: 110, spo2: 91, bp: { sys: 88, dia: 56 }, temp: 38.6 },
    history: { hr: [], spo2: [], bpSys: [], temp: [], timestamps: [] }
  },
  {
    id: "PT-002",
    name: "Jane Smith",
    age: 45,
    gender: "Female",
    bed: "ICU-A2",
    diagnosis: "Post-Op Cardiac Bypass",
    status: "Normal",
    riskScore: 22,
    vitals: { hr: 75, spo2: 98, bp: { sys: 118, dia: 76 }, temp: 37.1 },
    history: { hr: [], spo2: [], bpSys: [], temp: [], timestamps: [] }
  },
  {
    id: "PT-003",
    name: "Robert Johnson",
    age: 72,
    gender: "Male",
    bed: "ICU-A3",
    diagnosis: "Acute Myocardial Infarction",
    status: "Critical",
    riskScore: 92,
    vitals: { hr: 125, spo2: 89, bp: { sys: 145, dia: 92 }, temp: 36.8 },
    history: { hr: [], spo2: [], bpSys: [], temp: [], timestamps: [] }
  },
  {
    id: "PT-004",
    name: "Emily Davis",
    age: 58,
    gender: "Female",
    bed: "ICU-B1",
    diagnosis: "Severe Pneumonia / ARDS",
    status: "Warning",
    riskScore: 65,
    vitals: { hr: 95, spo2: 92, bp: { sys: 105, dia: 65 }, temp: 38.9 },
    history: { hr: [], spo2: [], bpSys: [], temp: [], timestamps: [] }
  },
  {
    id: "PT-005",
    name: "Michael Brown",
    age: 63,
    gender: "Male",
    bed: "ICU-B2",
    diagnosis: "Traumatic Brain Injury",
    status: "Normal",
    riskScore: 40,
    vitals: { hr: 82, spo2: 96, bp: { sys: 128, dia: 82 }, temp: 37.4 },
    history: { hr: [], spo2: [], bpSys: [], temp: [], timestamps: [] }
  },
  {
    id: "PT-006",
    name: "Sarah Wilson",
    age: 50,
    gender: "Female",
    bed: "ICU-B3",
    diagnosis: "Diabetic Ketoacidosis Recovery",
    status: "Normal",
    riskScore: 18,
    vitals: { hr: 78, spo2: 99, bp: { sys: 122, dia: 78 }, temp: 36.9 },
    history: { hr: [], spo2: [], bpSys: [], temp: [], timestamps: [] }
  },
  {
    id: "PT-007",
    name: "David Taylor",
    age: 77,
    gender: "Male",
    bed: "ICU-C1",
    diagnosis: "Acute Renal Failure / MDS",
    status: "Critical",
    riskScore: 89,
    vitals: { hr: 98, spo2: 90, bp: { sys: 90, dia: 52 }, temp: 38.2 },
    history: { hr: [], spo2: [], bpSys: [], temp: [], timestamps: [] }
  },
  {
    id: "PT-008",
    name: "Lisa Anderson",
    age: 39,
    gender: "Female",
    bed: "ICU-C2",
    diagnosis: "Pulmonary Embolism Recovery",
    status: "Normal",
    riskScore: 28,
    vitals: { hr: 80, spo2: 97, bp: { sys: 115, dia: 74 }, temp: 37.0 },
    history: { hr: [], spo2: [], bpSys: [], temp: [], timestamps: [] }
  },
  {
    id: "PT-009",
    name: "James Thomas",
    age: 81,
    gender: "Male",
    bed: "ICU-C3",
    diagnosis: "Chronic Heart Failure Exacerbation",
    status: "Warning",
    riskScore: 60,
    vitals: { hr: 88, spo2: 94, bp: { sys: 148, dia: 88 }, temp: 36.7 },
    history: { hr: [], spo2: [], bpSys: [], temp: [], timestamps: [] }
  },
  {
    id: "PT-010",
    name: "Patricia White",
    age: 55,
    gender: "Female",
    bed: "ICU-D1",
    diagnosis: "Post-op Resection Observation",
    status: "Normal",
    riskScore: 15,
    vitals: { hr: 72, spo2: 99, bp: { sys: 110, dia: 70 }, temp: 36.6 },
    history: { hr: [], spo2: [], bpSys: [], temp: [], timestamps: [] }
  }
];

let alerts = [
  { id: "ALT-001", patientId: "PT-003", patientName: "Robert Johnson", type: "Tachycardia Alert", value: "125 bpm", priority: "Critical", timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), acknowledged: false },
  { id: "ALT-002", patientId: "PT-007", patientName: "David Taylor", type: "Hypotension Alert", value: "90/52 mmHg", priority: "Critical", timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), acknowledged: false },
  { id: "ALT-003", patientId: "PT-004", patientName: "Emily Davis", type: "Fever Warning", value: "38.9 °C", priority: "Warning", timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(), acknowledged: false }
];

// Initialize history with 20 starting data points
patients.forEach(p => {
  const time = Date.now();
  for (let i = 19; i >= 0; i--) {
    const t = new Date(time - i * 10 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    p.history.timestamps.push(t);
    p.history.hr.push(Math.round(p.vitals.hr + (Math.random() * 6 - 3)));
    p.history.spo2.push(Math.min(100, Math.max(80, Math.round(p.vitals.spo2 + (Math.random() * 2 - 1)))));
    p.history.bpSys.push(Math.round(p.vitals.bp.sys + (Math.random() * 8 - 4)));
    p.history.temp.push(parseFloat((p.vitals.temp + (Math.random() * 0.4 - 0.2)).toFixed(1)));
  }
});

// ----------------------------------------------------
// Real-time Simulation Engine
// ----------------------------------------------------
setInterval(() => {
  patients = patients.map(p => {
    // Generate slight vital fluctuations based on status
    let hrChange = Math.round((Math.random() * 4 - 2));
    let spo2Change = Math.round((Math.random() * 2 - 1));
    let bpSysChange = Math.round((Math.random() * 6 - 3));
    let tempChange = parseFloat((Math.random() * 0.2 - 0.1).toFixed(1));

    // Custom behaviors for critical patients
    if (p.id === "PT-001") { // John Doe: Septic Shock / MDS
      // High HR, borderline SpO2, Low BP
      p.vitals.hr = Math.min(130, Math.max(95, p.vitals.hr + hrChange));
      p.vitals.spo2 = Math.min(95, Math.max(86, p.vitals.spo2 + spo2Change));
      p.vitals.bp.sys = Math.min(100, Math.max(78, p.vitals.bp.sys + bpSysChange));
      p.vitals.temp = parseFloat(Math.min(39.5, Math.max(38.0, p.vitals.temp + tempChange)).toFixed(1));
    } else if (p.id === "PT-003") { // Robert Johnson: AMI
      // Extremely fluctuating heart rate and BP
      hrChange = Math.round((Math.random() * 8 - 4));
      p.vitals.hr = Math.min(150, Math.max(90, p.vitals.hr + hrChange));
      p.vitals.spo2 = Math.min(99, Math.max(85, p.vitals.spo2 + spo2Change));
      p.vitals.bp.sys = Math.min(170, Math.max(120, p.vitals.bp.sys + bpSysChange));
    } else if (p.id === "PT-004") { // Emily Davis: Pneumonia
      // High temperature, low SpO2
      p.vitals.spo2 = Math.min(95, Math.max(88, p.vitals.spo2 + spo2Change));
      p.vitals.temp = parseFloat(Math.min(40.0, Math.max(38.2, p.vitals.temp + tempChange)).toFixed(1));
      p.vitals.hr = Math.min(115, Math.max(80, p.vitals.hr + hrChange));
    } else {
      // Normal patients fluctuate around normal
      p.vitals.hr = Math.min(95, Math.max(60, p.vitals.hr + hrChange));
      p.vitals.spo2 = Math.min(100, Math.max(95, p.vitals.spo2 + Math.abs(spo2Change)));
      p.vitals.bp.sys = Math.min(135, Math.max(105, p.vitals.bp.sys + bpSysChange));
      p.vitals.temp = parseFloat(Math.min(37.6, Math.max(36.2, p.vitals.temp + tempChange)).toFixed(1));
    }
    p.vitals.bp.dia = Math.round(p.vitals.bp.sys * 0.65 + (Math.random() * 4 - 2));

    // Dynamic risk score calculation
    let calculatedRisk = 10;
    if (p.vitals.hr > 120 || p.vitals.hr < 50) calculatedRisk += 30;
    else if (p.vitals.hr > 100 || p.vitals.hr < 60) calculatedRisk += 15;

    if (p.vitals.spo2 < 90) calculatedRisk += 40;
    else if (p.vitals.spo2 < 94) calculatedRisk += 20;

    if (p.vitals.bp.sys < 90 || p.vitals.bp.sys > 160) calculatedRisk += 30;
    else if (p.vitals.bp.sys < 100 || p.vitals.bp.sys > 140) calculatedRisk += 15;

    if (p.vitals.temp > 38.5 || p.vitals.temp < 35.5) calculatedRisk += 20;

    p.riskScore = Math.min(99, Math.max(5, calculatedRisk + Math.round(Math.random() * 6 - 3)));
    
    if (p.riskScore >= 80) p.status = "Critical";
    else if (p.riskScore >= 50) p.status = "Warning";
    else p.status = "Normal";

    // Update history arrays (keep length = 20)
    p.history.hr.push(p.vitals.hr);
    p.history.spo2.push(p.vitals.spo2);
    p.history.bpSys.push(p.vitals.bp.sys);
    p.history.temp.push(p.vitals.temp);
    p.history.timestamps.push(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

    p.history.hr.shift();
    p.history.spo2.shift();
    p.history.bpSys.shift();
    p.history.temp.shift();
    p.history.timestamps.shift();

    // Trigger Alarm Events dynamically
    checkAndTriggerAlerts(p);

    return p;
  });
}, 3000);

function checkAndTriggerAlerts(p) {
  let priority = "";
  let alertType = "";
  let valStr = "";

  if (p.vitals.hr > 130) {
    priority = "Critical";
    alertType = "Extreme Tachycardia";
    valStr = `${p.vitals.hr} bpm`;
  } else if (p.vitals.spo2 < 88) {
    priority = "Critical";
    alertType = "Severe Hypoxia";
    valStr = `${p.vitals.spo2}% SpO2`;
  } else if (p.vitals.bp.sys < 85) {
    priority = "Critical";
    alertType = "Severe Hypotension";
    valStr = `${p.vitals.bp.sys}/${p.vitals.bp.dia} mmHg`;
  } else if (p.vitals.hr > 115) {
    priority = "Warning";
    alertType = "Mild Tachycardia";
    valStr = `${p.vitals.hr} bpm`;
  } else if (p.vitals.spo2 < 92) {
    priority = "Warning";
    alertType = "Mild Hypoxia";
    valStr = `${p.vitals.spo2}% SpO2`;
  }

  if (priority && alertType) {
    // Avoid duplicate alarms inside the last 30 seconds for the same patient and type
    const recentAlert = alerts.find(a => a.patientId === p.id && a.type === alertType && (Date.now() - new Date(a.timestamp).getTime()) < 30000);
    if (!recentAlert) {
      alerts.unshift({
        id: `ALT-${Math.floor(1000 + Math.random() * 9000)}`,
        patientId: p.id,
        patientName: p.name,
        type: alertType,
        value: valStr,
        priority: priority,
        timestamp: new Date().toISOString(),
        acknowledged: false
      });
      // Cap alerts at 50 records
      if (alerts.length > 50) {
        alerts.pop();
      }
    }
  }
}

// ----------------------------------------------------
// API Routes
// ----------------------------------------------------

// Patients List Endpoint
app.get('/api/patients', (req, res) => {
  res.json(patients);
});

// Acknowledge Alert Endpoint
app.post('/api/alerts/acknowledge/:id', (req, res) => {
  const { id } = req.params;
  const alertIndex = alerts.findIndex(a => a.id === id);
  if (alertIndex !== -1) {
    alerts[alertIndex].acknowledged = true;
    res.json({ success: true, alert: alerts[alertIndex] });
  } else {
    res.status(404).json({ success: false, message: "Alert not found" });
  }
});

// Dashboard Analytics Summary Endpoint
app.get('/api/dashboard', (req, res) => {
  const criticalCount = patients.filter(p => p.status === 'Critical').length;
  const warningCount = patients.filter(p => p.status === 'Warning').length;
  const normalCount = patients.filter(p => p.status === 'Normal').length;
  const activeAlerts = alerts.filter(a => !a.acknowledged).length;

  res.json({
    totalPatients: patients.length,
    activeMonitoring: patients.length,
    criticalAlerts: activeAlerts,
    modelAccuracy: 98.4,
    systemStatus: activeAlerts > 4 ? "Degraded" : activeAlerts > 1 ? "Warning" : "Optimal",
    distribution: { critical: criticalCount, warning: warningCount, normal: normalCount },
    admissionsTrend: [
      { name: "08:00", count: 4 },
      { name: "10:00", count: 6 },
      { name: "12:00", count: 7 },
      { name: "14:00", count: 9 },
      { name: "16:00", count: 10 }
    ],
    riskCategories: [
      { category: "High Risk (>=80)", count: criticalCount },
      { category: "Mod Risk (50-79)", count: warningCount },
      { category: "Low Risk (<50)", count: normalCount }
    ]
  });
});

// 12-lead ECG Waveform Generation
app.get('/api/ecg', (req, res) => {
  // Generate a mock 12-lead ECG voltage signal
  // Time array: 1000 samples (representing ~4 seconds at 250Hz)
  const length = 500;
  const leads = ["I", "II", "III", "aVR", "aVL", "aVF", "V1", "V2", "V3", "V4", "V5", "V6"];
  const ecgData = {};

  leads.forEach((lead, leadIdx) => {
    const signal = [];
    // Lead-specific shapes
    let amplitudeScale = 1.0;
    if (lead === "aVR") amplitudeScale = -1.0; // Inverted QRS in aVR
    if (lead.startsWith("V")) amplitudeScale = 1.2 + (leadIdx * 0.1);

    for (let t = 0; t < length; t++) {
      // Basic ECG simulation: P wave + QRS complex + T wave + noise
      const phase = (t % 125) / 125; // 125 samples per beat (~1.2s at 100Hz, i.e., 80bpm)
      
      let base = 0;
      // P wave: small bump
      if (phase > 0.05 && phase < 0.15) {
        base += 0.12 * Math.sin((phase - 0.05) / 0.1 * Math.PI);
      }
      // PR interval: flat
      
      // QRS Complex
      if (phase >= 0.20 && phase <= 0.28) {
        const qrsPhase = (phase - 0.20) / 0.08;
        if (qrsPhase < 0.2) {
          base -= 0.15 * (qrsPhase / 0.2); // Q wave
        } else if (qrsPhase < 0.6) {
          base += 1.5 * ((qrsPhase - 0.2) / 0.4); // R wave
        } else if (qrsPhase < 0.8) {
          base -= 1.8 * (1 - (qrsPhase - 0.6) / 0.2); // S wave
        } else {
          base += 0.3 * (1 - (qrsPhase - 0.8) / 0.2); // S-T transition
        }
      }

      // T wave: medium bump
      if (phase > 0.40 && phase < 0.60) {
        base += 0.28 * Math.sin((phase - 0.40) / 0.2 * Math.PI);
      }

      // Add baseline wander (slow drift)
      const drift = 0.1 * Math.sin(t / 100 * Math.PI);

      // Add slight noise
      const noise = (Math.random() - 0.5) * 0.02;

      signal.push(parseFloat(((base * amplitudeScale) + drift + noise).toFixed(3)));
    }
    ecgData[lead] = signal;
  });

  res.json({
    sampleRate: 125,
    durationSeconds: 4,
    points: length,
    leads: ecgData
  });
});

// AI Predict Endpoint
app.post('/api/predict', (req, res) => {
  const { hr, spo2, sysBP, temp, age, gender, diagnosticNotes } = req.body;

  // Process a mock neural network prediction
  // Higher risk values computed if input vitals are out of bounds
  let riskFactor = 0;
  if (hr && (hr > 120 || hr < 50)) riskFactor += 35;
  if (spo2 && (spo2 < 90)) riskFactor += 45;
  if (sysBP && (sysBP < 90 || sysBP > 165)) riskFactor += 30;
  if (temp && (temp > 38.8 || temp < 35.2)) riskFactor += 20;
  if (age && age > 70) riskFactor += 15;

  const overallScore = Math.min(99, Math.max(8, riskFactor + Math.round(Math.random() * 10 - 5)));
  
  // Predict different risks
  const mortalityRisk = Math.min(99, Math.max(5, Math.round(overallScore * 0.85 + (Math.random() * 8 - 4))));
  const cardiacRisk = Math.min(99, Math.max(4, Math.round(overallScore * 0.90 + (Math.random() * 6 - 3))));
  const failureRisk = Math.min(99, Math.max(5, Math.round(overallScore * 0.75 + (Math.random() * 10 - 5))));
  const confidence = parseFloat((92.4 + (Math.random() * 6)).toFixed(1));

  res.json({
    success: true,
    patientRisk: overallScore,
    risks: {
      mortality: mortalityRisk,
      cardiacArrest: cardiacRisk,
      organFailure: failureRisk
    },
    confidencePercentage: confidence,
    timestamp: new Date().toISOString(),
    aiRecommendation: overallScore >= 80 
      ? "CRITICAL ALERT: Recommend immediate critical care review. Prepare arterial line, fluid resuscitation, and check mechanical ventilator settings."
      : overallScore >= 50
      ? "WARNING: Continuous monitoring indicated. Re-evaluate laboratory markers (lactate, ABG, CBC) within 2 hours. Notify attending physician."
      : "STABLE: Standard ICU protocol monitoring. Keep continuous ECG and telemetry."
  });
});

// ECG file upload
app.post('/api/upload-ecg', upload.single('ecgFile'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  // Generate a random analysis summary
  const abnormalities = ["ST-segment Elevation", "Frequent PVCs", "Atrial Fibrillation", "Normal Sinus Rhythm"];
  const chosenAbnormality = abnormalities[Math.floor(Math.random() * abnormalities.length)];

  res.json({
    success: true,
    fileName: req.file.originalname,
    fileSize: req.file.size,
    leadCount: 12,
    durationSeconds: 10,
    heartRate: Math.round(65 + Math.random() * 45),
    primaryFinding: chosenAbnormality,
    confidence: parseFloat((90.8 + Math.random() * 7).toFixed(1)),
    arrhythmiaDetected: chosenAbnormality !== "Normal Sinus Rhythm"
  });
});

// Clinical CSV Upload
app.post('/api/upload-clinical-data', upload.single('csvFile'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  res.json({
    success: true,
    fileName: req.file.originalname,
    fileSize: req.file.size,
    parsedRecords: Math.round(15 + Math.random() * 45),
    columnsDetected: ["patient_id", "age", "heart_rate", "spo2", "sys_bp", "dia_bp", "lactate", "creatinine"],
    status: "Import Successful"
  });
});

// Training metrics graphs
app.get('/api/metrics', (req, res) => {
  // Return arrays for charting validation performance
  const epochs = [];
  const loss = [];
  const valLoss = [];
  const accuracy = [];
  const valAccuracy = [];

  for (let i = 1; i <= 50; i++) {
    epochs.push(i);
    // Smooth curves for loss and accuracy
    loss.push(parseFloat((1.2 * Math.exp(-i / 12) + Math.random() * 0.03 + 0.05).toFixed(3)));
    valLoss.push(parseFloat((1.3 * Math.exp(-i / 15) + Math.random() * 0.04 + 0.08).toFixed(3)));
    accuracy.push(parseFloat((75 + (24 * (1 - Math.exp(-i / 10))) + Math.random() * 1).toFixed(2)));
    valAccuracy.push(parseFloat((73 + (23 * (1 - Math.exp(-i / 12))) + Math.random() * 1.5).toFixed(2)));
  }

  // Generate ROC curve coords (TPR, FPR)
  const aurocPoints = [];
  for (let fpr = 0; fpr <= 1; fpr += 0.05) {
    // TPR = FPR^(1-x) to show curved line above diagonal
    const tpr = parseFloat((Math.pow(fpr, 0.15) + (1 - Math.pow(fpr, 0.15)) * 0.05 * Math.random()).toFixed(3));
    aurocPoints.push({ fpr: parseFloat(fpr.toFixed(2)), tpr: Math.min(1.0, tpr) });
  }
  aurocPoints.push({ fpr: 1.0, tpr: 1.0 });

  // Generate Precision-Recall Curve points
  const auprPoints = [];
  for (let recall = 0; recall <= 1; recall += 0.05) {
    // High precision initially, dropping at high recall
    const precision = parseFloat((1 - 0.45 * Math.pow(recall, 3) + (Math.random() * 0.05 - 0.025)).toFixed(3));
    auprPoints.push({ recall: parseFloat(recall.toFixed(2)), precision: Math.min(1.0, Math.max(0, precision)) });
  }
  auprPoints.push({ recall: 1.0, precision: 0.52 });

  res.json({
    metrics: {
      auroc: 0.962,
      aupr: 0.941,
      f1Score: 0.923,
      sensitivity: 0.935,
      specificity: 0.952
    },
    curves: {
      trainingProgress: epochs.map((ep, idx) => ({
        epoch: ep,
        loss: loss[idx],
        valLoss: valLoss[idx],
        accuracy: accuracy[idx],
        valAccuracy: valAccuracy[idx]
      })),
      auroc: aurocPoints,
      aupr: auprPoints
    }
  });
});

// System Alerts Feed Endpoint
app.get('/api/alerts', (req, res) => {
  res.json(alerts);
});

// Start server
app.listen(PORT, () => {
  console.log(`LifeGuard AI MDS Server running on port ${PORT}`);
});
