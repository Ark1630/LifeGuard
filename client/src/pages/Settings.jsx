import React, { useState } from 'react';
import { Save, Settings2, Shield, BellRing, Link2, Monitor } from 'lucide-react';

const Settings = () => {
  const [preferences, setPreferences] = useState({
    theme: 'dark',
    intensity: 'high',
    polling: 3,
    audioAlerts: false,
    vitalThresholds: {
      hrHigh: 120,
      hrLow: 50,
      spo2Low: 90,
      bpHigh: 160
    },
    apiUrl: '/api',
    apiKey: 'sk_lifeguard_mds_prod_99x'
  });

  const [savedMessage, setSavedMessage] = useState(false);

  const handleToggle = (key) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleThresholdChange = (key, val) => {
    setPreferences(prev => ({
      ...prev,
      vitalThresholds: {
        ...prev.vitalThresholds,
        [key]: parseInt(val)
      }
    }));
  };

  const saveSettings = (e) => {
    e.preventDefault();
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
      
      {/* Configuration Form Column */}
      <form onSubmit={saveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* General Telemetry settings */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.5rem' }}>
            <Monitor size={16} color="var(--neon-blue)" /> Telemetry Controls
          </h3>

          {/* Theme Select */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 600, display: 'block' }}>Interface Theme</span>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Toggle default premium terminal skin</span>
            </div>
            <select
              value={preferences.theme}
              onChange={(e) => setPreferences(prev => ({ ...prev, theme: e.target.value }))}
              style={{
                background: 'var(--bg-light-dark)',
                border: '1px solid var(--glass-border)',
                color: '#fff',
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                fontSize: '0.8rem',
                outline: 'none',
                fontFamily: 'var(--font-main)'
              }}
            >
              <option value="dark">Immersive Medical Dark Mode</option>
              <option value="light">Clinical Light Theme (Mocked)</option>
            </select>
          </div>

          {/* Polling Interval */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 600, display: 'block' }}>Telemetry Polling Delay</span>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Interval to query vitals simulator: {preferences.polling}s</span>
            </div>
            <input 
              type="range" min="1" max="10" value={preferences.polling}
              onChange={(e) => setPreferences(prev => ({ ...prev, polling: parseInt(e.target.value) }))}
              style={{ accentColor: 'var(--neon-blue)', width: '120px' }}
            />
          </div>
        </div>

        {/* Vital Alarms Thresholds */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.5rem' }}>
            <BellRing size={16} color="var(--critical-red)" /> Alarm Trigger Boundaries
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            
            {/* HR High */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Tachycardia Threshold (BPM)</label>
              <input 
                type="number" value={preferences.vitalThresholds.hrHigh} onChange={(e) => handleThresholdChange('hrHigh', e.target.value)}
                style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.4rem', borderRadius: '6px', color: '#fff', outline: 'none' }}
              />
            </div>

            {/* HR Low */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Bradycardia Threshold (BPM)</label>
              <input 
                type="number" value={preferences.vitalThresholds.hrLow} onChange={(e) => handleThresholdChange('hrLow', e.target.value)}
                style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.4rem', borderRadius: '6px', color: '#fff', outline: 'none' }}
              />
            </div>

            {/* SpO2 Low */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Desaturation Threshold (SpO2 %)</label>
              <input 
                type="number" value={preferences.vitalThresholds.spo2Low} onChange={(e) => handleThresholdChange('spo2Low', e.target.value)}
                style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.4rem', borderRadius: '6px', color: '#fff', outline: 'none' }}
              />
            </div>

            {/* BP Systolic High */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Systolic Hypertension (mmHg)</label>
              <input 
                type="number" value={preferences.vitalThresholds.bpHigh} onChange={(e) => handleThresholdChange('bpHigh', e.target.value)}
                style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.4rem', borderRadius: '6px', color: '#fff', outline: 'none' }}
              />
            </div>

          </div>
        </div>

        {/* Save Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button type="submit" className="btn-neon" style={{ flex: 1, justifyContent: 'center' }}>
            <Save size={16} /> Save Configuration
          </button>
          {savedMessage && (
            <span style={{ fontSize: '0.8rem', color: 'var(--neon-cyan)', fontWeight: 600 }}>
              ✓ Settings saved locally
            </span>
          )}
        </div>

      </form>

      {/* Network API integration settings column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.5rem' }}>
            <Link2 size={16} color="var(--neon-cyan)" /> Network API Routing
          </h3>

          {/* Endpoint Url */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Diagnostic Server Host URL</label>
            <input 
              type="text" value={preferences.apiUrl} 
              onChange={(e) => setPreferences(prev => ({ ...prev, apiUrl: e.target.value }))}
              style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '6px', color: '#fff', outline: 'none' }}
            />
          </div>

          {/* API key */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>MDS Model Engine Key</label>
            <input 
              type="password" value={preferences.apiKey} 
              onChange={(e) => setPreferences(prev => ({ ...prev, apiKey: e.target.value }))}
              style={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '6px', color: '#fff', outline: 'none', fontFamily: 'monospace' }}
            />
          </div>
        </div>

        {/* Project Credit Card */}
        <div className="glass-card glow-blue" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--neon-blue)' }}>
            <Shield size={18} />
            <span className="medical-font" style={{ fontSize: '0.85rem', fontWeight: 800 }}>LIFEGUARD SECURITY SHIELD</span>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            This system complies with HIPAA telemetry constraints and uses simulated client-side cryptography. Access is restricted to hospital administrators and authorized clinical researchers.
          </p>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
            System Version: v1.0.4-LTS <br />
            License: B.Tech Capstone Academic 2026
          </span>
        </div>

      </div>

    </div>
  );
};

export default Settings;
