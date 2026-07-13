import React, { useState, useEffect, useRef } from 'react';
import { Cpu, Play, Terminal, CheckCircle2, RefreshCw } from 'lucide-react';

const ModelManagement = () => {
  const [activeModel, setActiveModel] = useState('resnet');
  const [isTraining, setIsTraining] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState(0.85);
  const [valAcc, setValAcc] = useState(74.5);
  const [logs, setLogs] = useState([]);
  const terminalEndRef = useRef(null);

  const models = [
    {
      id: 'resnet',
      name: 'ResNet-MDS Telemetry Classifier',
      type: '1D Convolutional Neural Network',
      status: 'Active',
      accuracy: '98.4%',
      f1: '0.923',
      backbone: 'ResNet-50 1D Variant',
      parameters: '14.2 Million',
      inputs: '12-lead high frequency ECG array + numerical vitals sequence'
    },
    {
      id: 'lstm',
      name: 'LSTM-MDS Vitals Predictor',
      type: 'Long Short-Term Memory RNN',
      status: 'Active',
      accuracy: '95.1%',
      f1: '0.892',
      backbone: 'Bi-Directional LSTM (3 Layers)',
      parameters: '4.8 Million',
      inputs: 'Static demographics + historical vitals time-series (20 steps)'
    },
    {
      id: 'vit',
      name: 'Multi-Modal ViT ICU Fusion',
      type: 'Vision Transformer Encoder',
      status: 'Standby',
      accuracy: '98.9%',
      f1: '0.945',
      backbone: 'ViT-Base Patch-16',
      parameters: '86.1 Million',
      inputs: 'Raw waveforms (ST-segments) + Clinical laboratory matrices'
    }
  ];

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  const runTrainingSimulation = () => {
    setIsTraining(true);
    setEpoch(0);
    setLoss(0.85);
    setValAcc(74.5);
    setLogs([
      "Initializing training parameters...",
      "Connecting to local GPU cluster (CUDA v12.1 detected)...",
      "Loading ICU training dataset (24,500 profiles)...",
      "Model weights initialized from IMAGENET-1D weights.",
      "--------------------------------------------------",
    ]);

    let currentEpoch = 0;
    let currentLoss = 0.85;
    let currentAcc = 74.5;

    const timer = setInterval(() => {
      currentEpoch++;
      // Decay loss, increase accuracy
      currentLoss = parseFloat((currentLoss * 0.93 + (Math.random() * 0.03 - 0.015)).toFixed(4));
      currentAcc = parseFloat((currentAcc + (100 - currentAcc) * 0.08 + (Math.random() * 0.4 - 0.2)).toFixed(2));

      setEpoch(currentEpoch);
      setLoss(currentLoss);
      setValAcc(currentAcc);

      setLogs(prev => [
        ...prev,
        `[EPOCH ${currentEpoch}/20] loss: ${currentLoss.toFixed(4)} - val_accuracy: ${currentAcc.toFixed(2)}% - learning_rate: 1e-4`
      ]);

      if (currentEpoch >= 20) {
        clearInterval(timer);
        setIsTraining(false);
        setLogs(prev => [
          ...prev,
          "--------------------------------------------------",
          "Retraining Completed Successfully!",
          "Saving model weights to /models/checkpoint_latest.pth...",
          "Validating new parameters... AUROC improved to 0.965 (+0.003).",
          "Model updated in production buffer."
        ]);
      }
    }, 1000);
  };

  const selectedModel = models.find(m => m.id === activeModel);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
      
      {/* Models List Column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Header/Summary */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Active AI Engine Configurator
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            LifeGuard AI uses specialized neural architectures to compute risk scores. Models are automatically parsed and selected depending on telemetry upload modes.
          </p>
        </div>

        {/* Model Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {models.map(model => {
            const isSelected = activeModel === model.id;
            return (
              <div
                key={model.id}
                onClick={() => !isTraining && setActiveModel(model.id)}
                className={`glass-card ${isSelected ? 'glow-blue' : ''}`}
                style={{
                  cursor: isTraining ? 'not-allowed' : 'pointer',
                  border: isSelected ? '1px solid var(--neon-blue)' : '1px solid var(--glass-border)',
                  background: isSelected ? 'rgba(0, 240, 255, 0.03)' : 'var(--glass-bg)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  opacity: isTraining && !isSelected ? 0.4 : 1,
                  transition: 'var(--transition-smooth)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="medical-font" style={{ fontSize: '0.65rem', color: 'var(--neon-blue)', fontWeight: 700 }}>
                    {model.type}
                  </span>
                  <span className={`badge ${model.status === 'Active' ? 'badge-normal' : 'badge-warning'}`}>
                    {model.status}
                  </span>
                </div>

                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>{model.name}</h4>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Inputs: {model.inputs}</span>
                </div>

                <div style={{ display: 'flex', gap: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '0.75rem' }}>
                  <div>
                    <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', display: 'block' }}>VAL ACCURACY</span>
                    <span className="medical-font" style={{ fontSize: '0.85rem', color: 'var(--neon-cyan)', fontWeight: 700 }}>{model.accuracy}</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', display: 'block' }}>F1-SCORE</span>
                    <span className="medical-font" style={{ fontSize: '0.85rem', color: 'var(--neon-cyan)', fontWeight: 700 }}>{model.f1}</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', display: 'block' }}>PARAMETERS</span>
                    <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 600 }}>{model.parameters}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Training Console Column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Retraining console card */}
        <div className="glass-card glow-blue" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem', minHeight: '420px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Cpu size={16} color="var(--neon-cyan)" />
              <h3 style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 700 }}>EPOCH RETRAINING PANEL</h3>
            </div>
            {isTraining && (
              <span className="badge badge-warning" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.6rem' }}>
                <RefreshCw size={10} className="heart-pulse" /> RETRAINING
              </span>
            )}
          </div>

          {/* Model info details */}
          <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '8px', padding: '0.75rem' }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>SELECTED BACKBONE</span>
            <div style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 600, marginTop: '0.15rem' }}>
              {selectedModel.backbone}
            </div>
          </div>

          {/* Retrain Button & Progress */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button
              onClick={runTrainingSimulation}
              disabled={isTraining}
              className="btn-neon"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {isTraining ? 'OPTIMIZING NEURAL WEIGHTS...' : 'TRIGGER RETRAINING CYCLE'}
            </button>

            {isTraining && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '0.35rem' }}>
                  <span>Epoch {epoch}/20</span>
                  <span>Loss: {loss.toFixed(4)} | Accuracy: {valAcc}%</span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${(epoch / 20) * 100}%`, height: '100%', background: 'var(--neon-blue)', transition: 'width 0.3s ease' }} />
                </div>
              </div>
            )}
          </div>

          {/* Logs terminal */}
          <div style={{
            background: '#040810',
            border: '1px solid rgba(0, 240, 255, 0.1)',
            borderRadius: '8px',
            flex: 1,
            padding: '1rem',
            fontFamily: 'Consolas, Monaco, monospace',
            fontSize: '0.75rem',
            color: 'var(--neon-cyan)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.4rem',
            overflowY: 'auto',
            maxHeight: '200px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid rgba(0,240,255,0.1)', paddingBottom: '0.5rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>
              <Terminal size={12} />
              <span>Diagnostic Console Stream</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
              {logs.length === 0 ? (
                <span style={{ color: 'var(--text-muted)' }}>Console idle. Awaiting instruction.</span>
              ) : (
                logs.map((log, idx) => (
                  <span key={idx}>{log}</span>
                ))
              )}
              <div ref={terminalEndRef} />
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default ModelManagement;
