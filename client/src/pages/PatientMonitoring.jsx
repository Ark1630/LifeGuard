import React, { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Heart, Activity, Thermometer, ChevronRight, User, Search, Filter } from 'lucide-react';

const PatientMonitoring = () => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  // Fetch ICU patients
  const fetchPatients = async () => {
    try {
      const res = await fetch('/api/patients');
      const data = await res.json();
      setPatients(data);
      
      // Keep selected patient reference up-to-date with new simulated vitals
      if (selectedPatient) {
        const updated = data.find(p => p.id === selectedPatient.id);
        if (updated) setSelectedPatient(updated);
      }
      setLoading(false);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPatients();
    // Poll updates every 3 seconds
    const interval = setInterval(fetchPatients, 3000);
    return () => clearInterval(interval);
  }, [selectedPatient]);

  if (loading && patients.length === 0) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', width: '100%' }}>
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="glass-card skeleton" style={{ height: '200px' }} />
        ))}
      </div>
    );
  }

  // Filter patients
  const filteredPatients = patients.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.diagnosis.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  // Helper to color vitals based on thresholds
  const getVitalColor = (type, val) => {
    if (type === 'hr') {
      if (val > 120 || val < 50) return 'var(--critical-red)';
      if (val > 100 || val < 60) return 'var(--warning-amber)';
      return 'var(--neon-cyan)';
    }
    if (type === 'spo2') {
      if (val < 90) return 'var(--critical-red)';
      if (val < 94) return 'var(--warning-amber)';
      return 'var(--neon-cyan)';
    }
    if (type === 'bp') {
      if (val < 90 || val > 160) return 'var(--critical-red)';
      if (val < 100 || val > 140) return 'var(--warning-amber)';
      return 'var(--neon-cyan)';
    }
    if (type === 'temp') {
      if (val > 38.5 || val < 35.5) return 'var(--critical-red)';
      if (val > 37.6 || val < 36.0) return 'var(--warning-amber)';
      return 'var(--neon-cyan)';
    }
    return '#ffffff';
  };

  // Compile history chart data
  const getChartData = (patient) => {
    if (!patient || !patient.history) return [];
    return patient.history.timestamps.map((t, idx) => ({
      time: t,
      hr: patient.history.hr[idx],
      spo2: patient.history.spo2[idx],
      bp: patient.history.bpSys[idx],
      temp: patient.history.temp[idx],
    }));
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: selectedPatient ? '1.5fr 1fr' : '1fr', gap: '1.5rem', transition: 'var(--transition-smooth)' }}>
      
      {/* Patients Grid Column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Filters Toolbar */}
        <div className="glass-card" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', padding: '1rem' }}>
          <div style={{ display: 'flex', itemsAlign: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '0.5rem 1rem', flex: 1, minWidth: '200px', gap: '0.5rem' }}>
            <Search size={18} color="var(--text-muted)" style={{ marginTop: '2px' }} />
            <input 
              type="text" 
              placeholder="Search patients by name, ID, diagnosis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', width: '100%', fontSize: '0.85rem' }}
            />
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['All', 'Normal', 'Warning', 'Critical'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                style={{
                  background: statusFilter === status ? 'linear-gradient(135deg, rgba(0, 240, 255, 0.15) 0%, rgba(0, 255, 204, 0.05) 100%)' : 'rgba(255,255,255,0.02)',
                  border: statusFilter === status ? '1px solid var(--neon-blue)' : '1px solid rgba(255,255,255,0.05)',
                  color: statusFilter === status ? '#fff' : 'var(--text-secondary)',
                  borderRadius: '6px',
                  padding: '0.4rem 1rem',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'var(--transition-smooth)'
                }}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Grid of Patient Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.5rem'
        }}>
          {filteredPatients.map(p => {
            const isSelected = selectedPatient?.id === p.id;
            const cardGlow = p.status === 'Critical' ? 'glow-red' : p.status === 'Warning' ? 'glow-amber' : '';
            
            return (
              <div 
                key={p.id}
                className={`glass-card ${cardGlow}`}
                onClick={() => setSelectedPatient(p)}
                style={{
                  cursor: 'pointer',
                  border: isSelected ? '1px solid var(--neon-blue)' : '1px solid var(--glass-border)',
                  background: isSelected ? 'rgba(0, 240, 255, 0.04)' : 'var(--glass-bg)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.25rem',
                  padding: '1.25rem',
                  position: 'relative'
                }}
              >
                {/* Bed and Status */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--neon-blue)', fontWeight: 700, letterSpacing: '0.1em', fontFamily: 'var(--font-medical)' }}>
                    {p.bed}
                  </span>
                  <span className={`badge ${p.status === 'Critical' ? 'badge-critical' : p.status === 'Warning' ? 'badge-warning' : 'badge-normal'}`} style={{ fontSize: '0.6rem' }}>
                    {p.status}
                  </span>
                </div>

                {/* Patient Profile */}
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>
                    {p.name}
                  </h3>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    ID: {p.id} • {p.gender}, {p.age} y/o • {p.diagnosis}
                  </span>
                </div>

                {/* Vitals Readout Grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0.75rem',
                  background: 'rgba(0,0,0,0.15)',
                  borderRadius: '10px',
                  padding: '0.75rem',
                  border: '1px solid rgba(255, 255, 255, 0.02)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Heart size={14} color="var(--critical-red)" className="heart-pulse" />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>HR</span>
                      <span className="medical-font" style={{ fontSize: '1rem', fontWeight: 700, color: getVitalColor('hr', p.vitals.hr) }}>
                        {p.vitals.hr} <span style={{ fontSize: '0.65rem', fontWeight: 400 }}>bpm</span>
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Activity size={14} color="var(--neon-blue)" />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>SpO2</span>
                      <span className="medical-font" style={{ fontSize: '1rem', fontWeight: 700, color: getVitalColor('spo2', p.vitals.spo2) }}>
                        {p.vitals.spo2} <span style={{ fontSize: '0.65rem', fontWeight: 400 }}>%</span>
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Activity size={14} color="var(--neon-cyan)" />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>BP</span>
                      <span className="medical-font" style={{ fontSize: '1.0rem', fontWeight: 700, color: getVitalColor('bp', p.vitals.bp.sys) }}>
                        {p.vitals.bp.sys}/{p.vitals.bp.dia} <span style={{ fontSize: '0.55rem', fontWeight: 400 }}>mmHg</span>
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Thermometer size={14} color="var(--warning-amber)" />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>TEMP</span>
                      <span className="medical-font" style={{ fontSize: '1rem', fontWeight: 700, color: getVitalColor('temp', p.vitals.temp) }}>
                        {p.vitals.temp} <span style={{ fontSize: '0.65rem', fontWeight: 400 }}>°C</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Risk score footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>MDS Risk Indicator</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '60px', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ 
                        width: `${p.riskScore}%`, 
                        height: '100%', 
                        background: p.status === 'Critical' ? 'var(--critical-red)' : p.status === 'Warning' ? 'var(--warning-amber)' : 'var(--neon-cyan)'
                      }} />
                    </div>
                    <span className="medical-font" style={{ fontSize: '0.85rem', fontWeight: 700, color: p.status === 'Critical' ? 'var(--critical-red)' : p.status === 'Warning' ? 'var(--warning-amber)' : 'var(--neon-cyan)' }}>
                      {p.riskScore}%
                    </span>
                  </div>
                </div>

                {/* Select chevron */}
                <ChevronRight 
                  size={16} 
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: isSelected ? 'var(--neon-blue)' : 'var(--text-muted)',
                    opacity: isSelected ? 1 : 0.3
                  }}
                />

              </div>
            );
          })}
        </div>
      </div>

      {/* Patient Details Side Panel Column */}
      {selectedPatient && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Main Info Card */}
          <div className="glass-card glow-blue" style={{ position: 'sticky', top: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '1rem' }}>
              <div>
                <span className="medical-font" style={{ fontSize: '0.75rem', color: 'var(--neon-blue)', fontWeight: 700, letterSpacing: '0.15rem' }}>
                  {selectedPatient.bed}
                </span>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginTop: '0.25rem' }}>
                  {selectedPatient.name}
                </h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  ID: {selectedPatient.id} • {selectedPatient.gender}, {selectedPatient.age} years old
                </span>
              </div>
              <button 
                onClick={() => setSelectedPatient(null)}
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  borderRadius: '50%',
                  width: '28px',
                  height: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: '0.8rem'
                }}
              >
                ✕
              </button>
            </div>

            {/* AI Diagnostics Assessment */}
            <div style={{
              background: selectedPatient.status === 'Critical' ? 'rgba(239, 68, 68, 0.04)' : 'rgba(0, 240, 255, 0.02)',
              border: selectedPatient.status === 'Critical' ? '1px solid rgba(239, 68, 68, 0.15)' : '1px solid rgba(0, 240, 255, 0.1)',
              borderRadius: '12px',
              padding: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>
                  CLINICAL EVALUATION
                </span>
                <span className={`badge ${selectedPatient.status === 'Critical' ? 'badge-critical' : 'badge-normal'}`}>
                  MDS: {selectedPatient.riskScore}%
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#ffffff', lineHeight: '1.5' }}>
                <strong>Diagnosis:</strong> {selectedPatient.diagnosis}. <br />
                {selectedPatient.riskScore >= 80 
                  ? "AI Classifier projects high probability of respiratory failure or myocardial injury within 4 hours. Continuous assessment and critical care support recommended."
                  : selectedPatient.riskScore >= 50
                  ? "Telemetry indicates moderate instability. Monitor vitals closely. Scheduled arterial blood gas evaluation indicated."
                  : "Patient is hemodynamically stable. Resume standard recovery schedule."}
              </p>
            </div>

            {/* Sparkline Charts */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* HR Trend */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Heart Rate Trend</span>
                  <span className="medical-font" style={{ fontSize: '0.8rem', color: getVitalColor('hr', selectedPatient.vitals.hr), fontWeight: 700 }}>
                    {selectedPatient.vitals.hr} bpm
                  </span>
                </div>
                <div style={{ width: '100%', height: '80px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getChartData(selectedPatient)} margin={{ top: 5, right: 5, left: -45, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                      <YAxis domain={['dataMin - 10', 'dataMax + 10']} />
                      <Tooltip contentStyle={{ background: 'var(--bg-light-dark)', border: '1px solid rgba(255,255,255,0.1)' }} />
                      <Area type="monotone" dataKey="hr" stroke={getVitalColor('hr', selectedPatient.vitals.hr)} fill="rgba(0, 240, 255, 0.03)" strokeWidth={1.5} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* SpO2 Trend */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Oxygen Level (SpO2)</span>
                  <span className="medical-font" style={{ fontSize: '0.8rem', color: getVitalColor('spo2', selectedPatient.vitals.spo2), fontWeight: 700 }}>
                    {selectedPatient.vitals.spo2} %
                  </span>
                </div>
                <div style={{ width: '100%', height: '80px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getChartData(selectedPatient)} margin={{ top: 5, right: 5, left: -45, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                      <YAxis domain={[80, 100]} />
                      <Tooltip contentStyle={{ background: 'var(--bg-light-dark)', border: '1px solid rgba(255,255,255,0.1)' }} />
                      <Area type="monotone" dataKey="spo2" stroke={getVitalColor('spo2', selectedPatient.vitals.spo2)} fill="rgba(16, 185, 129, 0.03)" strokeWidth={1.5} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Systolic BP Trend */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Systolic BP Trend</span>
                  <span className="medical-font" style={{ fontSize: '0.8rem', color: getVitalColor('bp', selectedPatient.vitals.bp.sys), fontWeight: 700 }}>
                    {selectedPatient.vitals.bp.sys} mmHg
                  </span>
                </div>
                <div style={{ width: '100%', height: '80px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getChartData(selectedPatient)} margin={{ top: 5, right: 5, left: -45, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                      <YAxis domain={['dataMin - 10', 'dataMax + 10']} />
                      <Tooltip contentStyle={{ background: 'var(--bg-light-dark)', border: '1px solid rgba(255,255,255,0.1)' }} />
                      <Area type="monotone" dataKey="bp" stroke={getVitalColor('bp', selectedPatient.vitals.bp.sys)} fill="rgba(0, 255, 204, 0.03)" strokeWidth={1.5} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default PatientMonitoring;
