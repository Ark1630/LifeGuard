import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area
} from 'recharts';
import { Target, Activity, ShieldAlert, Cpu } from 'lucide-react';

const Analytics = () => {
  const [metricsData, setMetricsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('auroc'); // 'auroc', 'aupr', 'loss', 'accuracy'

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await fetch('/api/metrics');
        const data = await res.json();
        setMetricsData(data);
        setLoading(false);
      } catch (e) {
        console.error(e);
      }
    };
    fetchMetrics();
  }, []);

  if (loading || !metricsData) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', width: '100%' }}>
        <div className="glass-card skeleton" style={{ height: '300px' }} />
        <div className="glass-card skeleton" style={{ height: '300px' }} />
      </div>
    );
  }

  const { metrics, curves } = metricsData;

  // Configuration for stats cards
  const statsList = [
    { label: 'AUROC Score', value: metrics.auroc, desc: 'Discrimination threshold power', icon: Target, color: 'var(--neon-blue)' },
    { label: 'AUPR Score', value: metrics.aupr, desc: 'Imbalanced dataset recall metrics', icon: Activity, color: 'var(--neon-cyan)' },
    { label: 'Sensitivity (Recall)', value: `${(metrics.sensitivity * 100).toFixed(1)}%`, desc: 'True positive rate detection', icon: ShieldAlert, color: 'var(--warning-amber)' },
    { label: 'Specificity', value: `${(metrics.specificity * 100).toFixed(1)}%`, desc: 'True negative rate rejection', icon: Cpu, color: 'var(--medical-green)' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Metric Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
        {statsList.map((st, idx) => {
          const Icon = st.icon;
          return (
            <div key={idx} className="glass-card glow-blue" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{st.label}</span>
                <span className="medical-font" style={{ fontSize: '1.8rem', fontWeight: 800, color: st.color }}>
                  {st.value}
                </span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{st.desc}</span>
              </div>
              <div style={{ color: st.color, padding: '0.5rem', borderRadius: '8px', background: 'rgba(255,255,255,0.02)' }}>
                <Icon size={24} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Curves Chart Panel */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minHeight: '400px' }}>
        
        {/* Tab Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.75rem' }}>
          <div>
            <h3 style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 700 }}>NEURAL NET VALIDATION CURVES</h3>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Select chart view to analyze predictive boundaries and loss models</span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {[
              { id: 'auroc', label: 'AUROC Curve' },
              { id: 'aupr', label: 'AUPR Curve' },
              { id: 'loss', label: 'Loss Convergence' },
              { id: 'accuracy', label: 'Accuracy Trend' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: activeTab === tab.id ? 'linear-gradient(135deg, rgba(0, 240, 255, 0.15) 0%, rgba(0, 255, 204, 0.05) 100%)' : 'rgba(255,255,255,0.02)',
                  border: activeTab === tab.id ? '1px solid var(--neon-blue)' : '1px solid rgba(255,255,255,0.05)',
                  color: activeTab === tab.id ? '#fff' : 'var(--text-secondary)',
                  borderRadius: '6px',
                  padding: '0.4rem 1rem',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'var(--transition-smooth)'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Charts Plotting Area */}
        <div style={{ flex: 1, height: '320px', width: '100%' }}>
          
          {/* AUROC Graph */}
          {activeTab === 'auroc' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={curves.auroc} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="aurocGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--neon-blue)" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="var(--neon-blue)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                <XAxis dataKey="fpr" type="number" domain={[0, 1]} tickCount={6} label={{ value: 'False Positive Rate (1 - Specificity)', position: 'insideBottom', offset: -5, fill: 'var(--text-muted)', fontSize: 10 }} stroke="var(--text-muted)" fontSize={10} />
                <YAxis dataKey="tpr" type="number" domain={[0, 1]} tickCount={6} label={{ value: 'True Positive Rate (Sensitivity)', angle: -90, position: 'insideLeft', offset: 10, fill: 'var(--text-muted)', fontSize: 10 }} stroke="var(--text-muted)" fontSize={10} />
                <Tooltip contentStyle={{ background: 'var(--bg-light-dark)', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Area type="monotone" dataKey="tpr" stroke="var(--neon-blue)" fillOpacity={1} fill="url(#colorAdmissions)" strokeWidth={2} name="TPR (Sensitivity)" />
                {/* Reference diagonal line (chance) */}
                <Line type="monotone" dataKey="fpr" stroke="rgba(255, 255, 255, 0.15)" strokeWidth={1} strokeDasharray="5 5" name="Random Classifier (0.50)" legendType="none" />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {/* AUPR Graph */}
          {activeTab === 'aupr' && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={curves.aupr} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                <XAxis dataKey="recall" type="number" domain={[0, 1]} tickCount={6} label={{ value: 'Recall (Sensitivity)', position: 'insideBottom', offset: -5, fill: 'var(--text-muted)', fontSize: 10 }} stroke="var(--text-muted)" fontSize={10} />
                <YAxis dataKey="precision" type="number" domain={[0, 1]} tickCount={6} label={{ value: 'Precision (Positive Predictive Value)', angle: -90, position: 'insideLeft', offset: 10, fill: 'var(--text-muted)', fontSize: 10 }} stroke="var(--text-muted)" fontSize={10} />
                <Tooltip contentStyle={{ background: 'var(--bg-light-dark)', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Area type="monotone" dataKey="precision" stroke="var(--neon-cyan)" fill="rgba(0, 255, 204, 0.05)" strokeWidth={2} name="Precision" />
              </AreaChart>
            </ResponsiveContainer>
          )}

          {/* Loss Convergence */}
          {activeTab === 'loss' && (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={curves.trainingProgress} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                <XAxis dataKey="epoch" stroke="var(--text-muted)" fontSize={10} label={{ value: 'Training Epochs', position: 'insideBottom', offset: -5, fill: 'var(--text-muted)', fontSize: 10 }} />
                <YAxis stroke="var(--text-muted)" fontSize={10} label={{ value: 'Binary Cross-Entropy Loss', angle: -90, position: 'insideLeft', offset: 10, fill: 'var(--text-muted)', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-light-dark)', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '0.75rem' }} />
                <Line type="monotone" dataKey="loss" stroke="var(--neon-blue)" strokeWidth={2} name="Training Loss" dot={false} />
                <Line type="monotone" dataKey="valLoss" stroke="var(--critical-red)" strokeWidth={2} name="Validation Loss" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}

          {/* Accuracy Trend */}
          {activeTab === 'accuracy' && (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={curves.trainingProgress} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                <XAxis dataKey="epoch" stroke="var(--text-muted)" fontSize={10} label={{ value: 'Training Epochs', position: 'insideBottom', offset: -5, fill: 'var(--text-muted)', fontSize: 10 }} />
                <YAxis stroke="var(--text-muted)" fontSize={10} domain={[60, 100]} label={{ value: 'Classification Accuracy (%)', angle: -90, position: 'insideLeft', offset: 10, fill: 'var(--text-muted)', fontSize: 10 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-light-dark)', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '0.75rem' }} />
                <Line type="monotone" dataKey="accuracy" stroke="var(--neon-cyan)" strokeWidth={2} name="Training Accuracy" dot={false} />
                <Line type="monotone" dataKey="valAccuracy" stroke="var(--warning-amber)" strokeWidth={2} name="Validation Accuracy" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}

        </div>

      </div>

    </div>
  );
};

export default Analytics;
