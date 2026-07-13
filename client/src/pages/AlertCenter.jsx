import React, { useState, useEffect } from 'react';
import { Bell, ShieldAlert, CheckCircle2, Volume2, VolumeX, AlertTriangle, AlertCircle } from 'lucide-react';

const AlertCenter = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterPriority, setFilterPriority] = useState('All'); // 'All', 'Critical', 'Warning'
  const [filterStatus, setFilterStatus] = useState('Active'); // 'Active', 'All', 'Acknowledged'
  const [audioEnabled, setAudioEnabled] = useState(false);

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/alerts');
      const data = await res.json();
      setAlerts(data);
      setLoading(false);

      // Simple audio simulation: beep if audio enabled and new critical alarm comes
      if (audioEnabled && data.length > 0 && !data[0].acknowledged && data[0].priority === 'Critical') {
        playBeepSound();
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 3000);
    return () => clearInterval(interval);
  }, [audioEnabled]);

  const acknowledgeAlert = async (id) => {
    try {
      const res = await fetch(`/api/alerts/acknowledge/${id}`, { method: 'POST' });
      if (res.ok) {
        fetchAlerts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const playBeepSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // High pitched beep
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      console.log("Audio not supported yet, needs interaction", e);
    }
  };

  if (loading && alerts.length === 0) {
    return (
      <div className="glass-card skeleton" style={{ height: '400px' }} />
    );
  }

  // Filter alerts
  const filteredAlerts = alerts.filter(a => {
    const matchesPriority = filterPriority === 'All' || a.priority === filterPriority;
    const matchesStatus = filterStatus === 'All' || 
                          (filterStatus === 'Active' && !a.acknowledged) ||
                          (filterStatus === 'Acknowledged' && a.acknowledged);
    return matchesPriority && matchesStatus;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Filters & Control card */}
      <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Left Side: Priority and Status Filters */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          
          {/* Priority filter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>PRIORITY</span>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              {['All', 'Critical', 'Warning'].map(prio => (
                <button
                  key={prio}
                  onClick={() => setFilterPriority(prio)}
                  style={{
                    background: filterPriority === prio ? 'var(--bg-light-dark)' : 'transparent',
                    border: filterPriority === prio ? '1px solid var(--neon-blue)' : '1px solid rgba(255,255,255,0.05)',
                    color: filterPriority === prio ? '#fff' : 'var(--text-secondary)',
                    borderRadius: '6px',
                    padding: '0.3rem 0.8rem',
                    fontSize: '0.7rem',
                    cursor: 'pointer',
                    fontWeight: 600
                  }}
                >
                  {prio}
                </button>
              ))}
            </div>
          </div>

          {/* Status filter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>STATUS</span>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              {['Active', 'Acknowledged', 'All'].map(stat => (
                <button
                  key={stat}
                  onClick={() => setFilterStatus(stat)}
                  style={{
                    background: filterStatus === stat ? 'var(--bg-light-dark)' : 'transparent',
                    border: filterStatus === stat ? '1px solid var(--neon-blue)' : '1px solid rgba(255,255,255,0.05)',
                    color: filterStatus === stat ? '#fff' : 'var(--text-secondary)',
                    borderRadius: '6px',
                    padding: '0.3rem 0.8rem',
                    fontSize: '0.7rem',
                    cursor: 'pointer',
                    fontWeight: 600
                  }}
                >
                  {stat}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Audio Toggle */}
        <button
          onClick={() => setAudioEnabled(!audioEnabled)}
          style={{
            background: audioEnabled ? 'rgba(0, 240, 255, 0.1)' : 'transparent',
            border: audioEnabled ? '1px solid var(--neon-blue)' : '1px solid rgba(255,255,255,0.1)',
            color: audioEnabled ? 'var(--neon-blue)' : 'var(--text-secondary)',
            borderRadius: '8px',
            padding: '0.5rem 1.25rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.75rem',
            fontWeight: 600,
            transition: 'var(--transition-smooth)'
          }}
        >
          {audioEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          {audioEnabled ? 'ALARM SOUND ON' : 'ALARM SOUND SILENT'}
        </button>

      </div>

      {/* Alarms Feed List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredAlerts.length === 0 ? (
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <CheckCircle2 size={32} color="var(--neon-cyan)" style={{ margin: '0 auto 1rem auto' }} />
            <p style={{ fontSize: '0.85rem' }}>No telemetry alarms match the current filters.</p>
          </div>
        ) : (
          filteredAlerts.map(alert => {
            const isCritical = alert.priority === 'Critical';
            const itemGlow = (!alert.acknowledged && isCritical) ? 'glow-red' : '';
            
            return (
              <div 
                key={alert.id}
                className={`glass-card ${itemGlow}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto',
                  alignItems: 'center',
                  gap: '1.5rem',
                  padding: '1.25rem',
                  border: alert.acknowledged 
                    ? '1px solid rgba(255,255,255,0.03)' 
                    : isCritical 
                    ? '1px solid rgba(239, 68, 68, 0.25)' 
                    : '1px solid rgba(245, 158, 11, 0.25)',
                  background: alert.acknowledged 
                    ? 'rgba(0, 0, 0, 0.1)' 
                    : isCritical 
                    ? 'rgba(239, 68, 68, 0.04)' 
                    : 'rgba(245, 158, 11, 0.04)'
                }}
              >
                
                {/* Emergency Indicator */}
                <div style={{
                  background: alert.acknowledged 
                    ? 'rgba(255,255,255,0.02)' 
                    : isCritical 
                    ? 'rgba(239, 68, 68, 0.1)' 
                    : 'rgba(245, 158, 11, 0.1)',
                  padding: '0.75rem',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {alert.acknowledged ? (
                    <CheckCircle2 size={24} color="var(--text-muted)" />
                  ) : isCritical ? (
                    <ShieldAlert size={24} color="var(--critical-red)" className="heart-pulse" />
                  ) : (
                    <AlertTriangle size={24} color="var(--warning-amber)" />
                  )}
                </div>

                {/* Alarm Details */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: alert.acknowledged ? 'var(--text-secondary)' : '#fff' }}>
                      {alert.patientName} ({alert.patientId})
                    </h4>
                    <span style={{ fontSize: '0.65rem', color: 'var(--neon-blue)', background: 'rgba(0,240,255,0.05)', padding: '0.1rem 0.4rem', borderRadius: '4px', fontFamily: 'var(--font-medical)' }}>
                      {alert.id}
                    </span>
                  </div>
                  
                  <p style={{ fontSize: '0.85rem', color: alert.acknowledged ? 'var(--text-muted)' : '#ffffff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontWeight: 600, color: alert.acknowledged ? 'var(--text-muted)' : isCritical ? 'var(--critical-red)' : 'var(--warning-amber)' }}>
                      {alert.type}
                    </span>
                    <span>• Reading: {alert.value}</span>
                  </p>
                  
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.25rem' }}>
                    Dispatched: {new Date(alert.timestamp).toLocaleString()}
                  </span>
                </div>

                {/* Action button */}
                <div>
                  {alert.acknowledged ? (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Acknowledged
                    </span>
                  ) : (
                    <button
                      onClick={() => acknowledgeAlert(alert.id)}
                      style={{
                        background: isCritical ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                        border: isCritical ? '1px solid var(--critical-red)' : '1px solid var(--warning-amber)',
                        color: isCritical ? 'var(--critical-red)' : 'var(--warning-amber)',
                        padding: '0.5rem 1rem',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        transition: 'var(--transition-smooth)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = isCritical ? 'var(--critical-red)' : 'var(--warning-amber)';
                        e.currentTarget.style.color = '#000';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = isCritical ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)';
                        e.currentTarget.style.color = isCritical ? 'var(--critical-red)' : 'var(--warning-amber)';
                      }}
                    >
                      Acknowledge Alarm
                    </button>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};

export default AlertCenter;
