import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertTriangle, Download, BrainCircuit } from 'lucide-react';

const AiPrediction = () => {
  // Input fields
  const [formData, setFormData] = useState({
    age: 65,
    gender: 'Male',
    hr: 85,
    spo2: 95,
    sysBP: 120,
    temp: 37.0,
    notes: ''
  });

  const [ecgFile, setEcgFile] = useState(null);
  const [csvFile, setCsvFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [step, setStep] = useState(0); // 0 = Idle, 1 = Uploading, 2 = Parsing, 3 = AI Model Inference, 4 = Done
  const [result, setResult] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEcgUpload = (e) => {
    if (e.target.files.length > 0) {
      setEcgFile(e.target.files[0]);
    }
  };

  const handleCsvUpload = (e) => {
    if (e.target.files.length > 0) {
      setCsvFile(e.target.files[0]);
    }
  };

  const executeInference = async (e) => {
    e.preventDefault();
    setIsAnalyzing(true);
    setResult(null);

    // Simulate stepping through pipeline steps
    setStep(1); // Uploading
    await new Promise(r => setTimeout(r, 600));
    setStep(2); // Parsing
    await new Promise(r => setTimeout(r, 600));
    setStep(3); // running neural net
    await new Promise(r => setTimeout(r, 800));

    try {
      // POST form data to Express API
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      setResult(data);
      setStep(4); // Done
    } catch (err) {
      console.error(err);
      alert("AI Inference failed. Please check backend connection.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadReport = () => {
    if (!result) return;
    // Generate text content representing medical report
    const reportText = `LIFEGUARD AI SYSTEM - DIAGNOSTIC REPORT
==================================================
Timestamp: ${new Date(result.timestamp).toLocaleString()}
Accuracy Confidence: ${result.confidencePercentage}%

PATIENT CLINICAL VITAL INPUTS:
-----------------------------
Age: ${formData.age} | Gender: ${formData.gender}
Heart Rate: ${formData.hr} bpm
Oxygen Level (SpO2): ${formData.spo2}%
Systolic BP: ${formData.sysBP} mmHg
Temperature: ${formData.temp} °C
Clinical Notes: ${formData.notes || "None"}

AI CLASSIFIER PREDICTIONS:
--------------------------
Overall Patient Severity Risk: ${result.patientRisk}%
Mortality Risk Probability: ${result.risks.mortality}%
Cardiac Arrest Probability: ${result.risks.cardiacArrest}%
Organ Failure Probability: ${result.risks.organFailure}%

SYSTEM ASSESSMENT RECOMMENDATION:
---------------------------------
${result.aiRecommendation}

==================================================
Certified by LifeGuard AI MDS Decision Support Engine`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lifeguard_report_${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getSeverityColor = (val) => {
    if (val >= 80) return 'var(--critical-red)';
    if (val >= 50) return 'var(--warning-amber)';
    return 'var(--neon-cyan)';
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
      
      {/* Inputs Column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Files Upload Box */}
        <div className="glass-card">
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
            Multimodal Data Upload
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            
            {/* ECG File Drop */}
            <div style={{
              border: '1px dashed rgba(0, 240, 255, 0.2)',
              borderRadius: '10px',
              padding: '1.25rem',
              textAlign: 'center',
              background: 'rgba(255,255,255,0.01)',
              position: 'relative',
              cursor: 'pointer'
            }}>
              <input 
                type="file" 
                accept=".xml,.edf,.dat,.txt,.csv" 
                onChange={handleEcgUpload} 
                style={{ opacity: 0, position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', cursor: 'pointer' }}
              />
              <Upload size={24} color="var(--neon-blue)" style={{ margin: '0 auto 0.5rem auto', opacity: 0.8 }} />
              <span style={{ fontSize: '0.75rem', display: 'block', color: '#fff', fontWeight: 500 }}>
                {ecgFile ? ecgFile.name : 'Upload ECG File'}
              </span>
              <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                Supports .dat, .xml, .edf
              </span>
            </div>

            {/* Clinical CSV Drop */}
            <div style={{
              border: '1px dashed rgba(0, 240, 255, 0.2)',
              borderRadius: '10px',
              padding: '1.25rem',
              textAlign: 'center',
              background: 'rgba(255,255,255,0.01)',
              position: 'relative',
              cursor: 'pointer'
            }}>
              <input 
                type="file" 
                accept=".csv" 
                onChange={handleCsvUpload} 
                style={{ opacity: 0, position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', cursor: 'pointer' }}
              />
              <FileText size={24} color="var(--neon-cyan)" style={{ margin: '0 auto 0.5rem auto', opacity: 0.8 }} />
              <span style={{ fontSize: '0.75rem', display: 'block', color: '#fff', fontWeight: 500 }}>
                {csvFile ? csvFile.name : 'Upload Clinical CSV'}
              </span>
              <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                Supports patient metrics .csv
              </span>
            </div>

          </div>
        </div>

        {/* Manual Vitals Entry Card */}
        <form onSubmit={executeInference} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.5rem' }}>
            Clinical Parameters Override
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            
            {/* Age */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Patient Age (years)</label>
              <input 
                type="number" name="age" value={formData.age} onChange={handleInputChange} required min="1" max="120"
                style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '6px', color: '#fff', outline: 'none' }}
              />
            </div>

            {/* Gender */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Gender</label>
              <select 
                name="gender" value={formData.gender} onChange={handleInputChange}
                style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '6px', color: '#fff', outline: 'none' }}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Heart Rate */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Heart Rate (BPM)</label>
              <input 
                type="number" name="hr" value={formData.hr} onChange={handleInputChange} required min="30" max="250"
                style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '6px', color: '#fff', outline: 'none' }}
              />
            </div>

            {/* SpO2 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>SpO2 (%)</label>
              <input 
                type="number" name="spo2" value={formData.spo2} onChange={handleInputChange} required min="50" max="100"
                style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '6px', color: '#fff', outline: 'none' }}
              />
            </div>

            {/* Systolic BP */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Systolic BP (mmHg)</label>
              <input 
                type="number" name="sysBP" value={formData.sysBP} onChange={handleInputChange} required min="40" max="250"
                style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '6px', color: '#fff', outline: 'none' }}
              />
            </div>

            {/* Temperature */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Temperature (°C)</label>
              <input 
                type="number" step="0.1" name="temp" value={formData.temp} onChange={handleInputChange} required min="30" max="45"
                style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '6px', color: '#fff', outline: 'none' }}
              />
            </div>

          </div>

          {/* Notes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Diagnostic Notes / Comorbidities</label>
            <textarea 
              name="notes" value={formData.notes} onChange={handleInputChange} rows="2"
              placeholder="e.g. Type II Diabetes, history of congestive heart failure..."
              style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '6px', color: '#fff', outline: 'none', resize: 'none', fontFamily: 'var(--font-main)', fontSize: '0.8rem' }}
            />
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={isAnalyzing}
            className="btn-neon" 
            style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}
          >
            {isAnalyzing ? 'RUNNING AI CLASSIFIER...' : 'RUN PREDICTIVE INFERENCE'}
          </button>
        </form>

      </div>

      {/* Results Column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Analyzing / Done Card */}
        <div className="glass-card glow-blue" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '380px' }}>
          
          {/* Diagnostic stepper status while analyzing */}
          {isAnalyzing && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                <BrainCircuit size={48} color="var(--neon-blue)" className="heart-pulse" />
              </div>
              <h3 className="medical-font" style={{ fontSize: '1rem', color: '#fff', textAlign: 'center' }}>PROCESSING ICU DATA PACKETS</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { stepId: 1, label: 'Uploading Multimodal Data streams...' },
                  { stepId: 2, label: 'Standardizing raw clinical indicators...' },
                  { stepId: 3, label: 'Executing ResNet-MDS neural nodes...' }
                ].map((s) => (
                  <div key={s.stepId} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', opacity: step >= s.stepId ? 1 : 0.25 }}>
                    <div style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      background: step > s.stepId ? 'var(--neon-cyan)' : 'var(--bg-light-dark)',
                      border: '1px solid var(--neon-blue)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.6rem',
                      fontWeight: 800,
                      color: '#000'
                    }}>
                      {step > s.stepId ? '✓' : s.stepId}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#fff' }}>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Results readout */}
          {!isAnalyzing && result && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Card Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <BrainCircuit size={18} color="var(--neon-cyan)" />
                  <h3 style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 700 }}>INFERENCE RESULTS</h3>
                </div>
                <span className="medical-font" style={{ fontSize: '0.75rem', color: 'var(--neon-cyan)' }}>
                  ACCURACY: {result.confidencePercentage}%
                </span>
              </div>

              {/* Gauge Meter */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Overall MDS Severity Risk
                </span>
                
                {/* Circular indicator */}
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  border: `6px solid rgba(255,255,255,0.03)`,
                  borderTopColor: getSeverityColor(result.patientRisk),
                  borderRightColor: getSeverityColor(result.patientRisk),
                  transform: 'rotate(-45deg)',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  boxShadow: `0 0 20px rgba(255,255,255,0.01)`
                }}>
                  <div style={{
                    transform: 'rotate(45deg)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                  }}>
                    <span className="medical-font" style={{ fontSize: '1.8rem', fontWeight: 900, color: getSeverityColor(result.patientRisk) }}>
                      {result.patientRisk}%
                    </span>
                    <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                      {result.patientRisk >= 80 ? 'CRITICAL' : result.patientRisk >= 50 ? 'WARNING' : 'NORMAL'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Risk category bars */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                
                {/* Mortality Risk */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '0.25rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Mortality Risk</span>
                    <span className="medical-font" style={{ color: getSeverityColor(result.risks.mortality), fontWeight: 700 }}>
                      {result.risks.mortality}%
                    </span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${result.risks.mortality}%`, height: '100%', background: getSeverityColor(result.risks.mortality) }} />
                  </div>
                </div>

                {/* Cardiac Arrest Risk */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '0.25rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Cardiac Arrest Risk</span>
                    <span className="medical-font" style={{ color: getSeverityColor(result.risks.cardiacArrest), fontWeight: 700 }}>
                      {result.risks.cardiacArrest}%
                    </span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${result.risks.cardiacArrest}%`, height: '100%', background: getSeverityColor(result.risks.cardiacArrest) }} />
                  </div>
                </div>

                {/* Organ Failure Risk */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '0.25rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Organ Failure Risk</span>
                    <span className="medical-font" style={{ color: getSeverityColor(result.risks.organFailure), fontWeight: 700 }}>
                      {result.risks.organFailure}%
                    </span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${result.risks.organFailure}%`, height: '100%', background: getSeverityColor(result.risks.organFailure) }} />
                  </div>
                </div>

              </div>

              {/* AI clinical recommendation details */}
              <div style={{
                background: result.patientRisk >= 50 ? 'rgba(239, 68, 68, 0.03)' : 'rgba(16, 185, 129, 0.03)',
                border: result.patientRisk >= 50 ? '1px solid rgba(239, 68, 68, 0.15)' : '1px solid rgba(16, 185, 129, 0.15)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                display: 'flex',
                gap: '0.5rem',
                alignItems: 'flex-start'
              }}>
                {result.patientRisk >= 50 ? (
                  <AlertTriangle size={16} color="var(--critical-red)" style={{ flexShrink: 0, marginTop: '2px' }} />
                ) : (
                  <CheckCircle2 size={16} color="var(--neon-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
                )}
                <span style={{ fontSize: '0.75rem', color: result.patientRisk >= 50 ? 'var(--critical-red)' : 'var(--neon-cyan)', lineHeight: '1.4' }}>
                  {result.aiRecommendation}
                </span>
              </div>

              {/* Download Report Button */}
              <button 
                onClick={handleDownloadReport}
                className="btn-neon" 
                style={{ width: '100%', justifyContent: 'center', border: '1px dashed var(--neon-blue)', background: 'transparent' }}
              >
                <Download size={16} /> Download Diagnostic Report
              </button>

            </div>
          )}

          {/* Idle screen */}
          {!isAnalyzing && !result && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 2rem', color: 'var(--text-muted)', gap: '1rem', textAlign: 'center' }}>
              <BrainCircuit size={48} color="var(--text-muted)" style={{ opacity: 0.5 }} />
              <div>
                <h4 style={{ color: '#fff', fontSize: '0.9rem', marginBottom: '0.25rem' }}>AI Decision Support Idle</h4>
                <p style={{ fontSize: '0.75rem', maxWidth: '250px' }}>Upload diagnostic files or fill out patient vitals, then run predictive inference.</p>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};

export default AiPrediction;
