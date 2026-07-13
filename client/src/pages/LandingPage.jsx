import React, { useState, useEffect } from 'react';
import { ShieldAlert, Activity, Heart, ArrowRight, BrainCircuit, ActivitySquare, Terminal } from 'lucide-react';

const LandingPage = ({ onEnterSystem }) => {
  // Counters animation state
  const [accuracy, setAccuracy] = useState(0);
  const [latency, setLatency] = useState(100);

  useEffect(() => {
    // Animate statistics counters on load
    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      setAccuracy(prev => {
        const target = 98.4;
        const next = (target / steps) * currentStep;
        return next >= target ? target : parseFloat(next.toFixed(1));
      });
      setLatency(prev => {
        const target = 12;
        const next = 100 - ((100 - target) / steps) * currentStep;
        return next <= target ? target : Math.round(next);
      });

      if (currentStep >= steps) {
        clearInterval(timer);
      }
    }, interval);

    return () => clearInterval(timer);
  }, []);

  // Generate particles
  const particles = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    size: `${Math.random() * 5 + 3}px`,
    left: `${Math.random() * 100}%`,
    duration: `${Math.random() * 10 + 10}s`,
    opacity: Math.random() * 0.4 + 0.1,
  }));

  return (
    <div style={{ position: 'relative', minHeight: '100vh', background: 'var(--bg-darker)', display: 'flex', flexDirection: 'column' }}>
      {/* Particle Background */}
      <div className="particles-bg">
        {particles.map(p => (
          <div
            key={p.id}
            className="particle"
            style={{
              '--size': p.size,
              '--left': p.left,
              '--duration': p.duration,
              '--opacity': p.opacity
            }}
          />
        ))}
      </div>

      {/* Grid Content */}
      <div className="landing-grid" style={{ flex: 1 }}>
        
        {/* Left: Branding and Features */}
        <div className="landing-left" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              background: 'linear-gradient(135deg, #00f0ff 0%, #00ffcc 100%)',
              borderRadius: '12px',
              padding: '0.6rem',
              boxShadow: '0 0 15px var(--neon-blue-glow)'
            }}>
              <ShieldAlert size={32} color="#040810" strokeWidth={2.5} />
            </div>
            <div>
              <h1 style={{ 
                fontFamily: 'var(--font-medical)', 
                fontSize: '2rem', 
                fontWeight: 900, 
                letterSpacing: '0.1em',
                background: 'linear-gradient(to right, #ffffff, #00ffcc)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                LIFEGUARD AI
              </h1>
              <p style={{ color: 'var(--neon-blue)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                MDS ICU Monitoring & Prediction System
              </p>
            </div>
          </div>

          {/* Heading */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1.1, color: '#ffffff' }}>
              Predictive Critical Care <br />
              <span style={{ background: 'linear-gradient(to right, var(--neon-blue), var(--neon-cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Powered by AI</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: '1.6', maxWidth: '540px', marginTop: '0.5rem' }}>
              LifeGuard AI is an advanced multi-organ dysfunction syndrome (MDS) ICU telemetry platform. It visualizes high-frequency 12-lead ECG signals and executes deep learning inference to forecast cardiac arrest, mortality, and organ failure risk in real time.
            </p>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginTop: '0.5rem' }}>
            <button className="btn-neon" onClick={onEnterSystem}>
              Access Terminal <ArrowRight size={18} />
            </button>
            <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={onEnterSystem}>
              <Terminal size={18} /> Run Diagnostics
            </button>
          </div>

          {/* Statistics Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', maxWidth: '450px', marginTop: '1.5rem' }}>
            <div className="glass-card glow-blue" style={{ padding: '1rem 1.5rem', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Inference Accuracy
              </span>
              <h3 className="medical-font" style={{ fontSize: '2rem', color: 'var(--neon-cyan)', fontWeight: 800, marginTop: '0.25rem' }}>
                {accuracy}%
              </h3>
            </div>
            <div className="glass-card glow-blue" style={{ padding: '1rem 1.5rem', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Prediction Latency
              </span>
              <h3 className="medical-font" style={{ fontSize: '2rem', color: 'var(--neon-blue)', fontWeight: 800, marginTop: '0.25rem' }}>
                {latency}ms
              </h3>
            </div>
          </div>

        </div>

        {/* Right: SVG Heartbeat + 3D Hologram AI Brain */}
        <div className="landing-right" style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          
          {/* Hologram Box */}
          <div className="holo-container">
            <div className="holo-circle" style={{ '--size': '320px', '--duration': '20s' }} />
            <div className="holo-circle-rev" style={{ '--size': '260px', '--duration': '15s' }} />
            <div className="holo-circle" style={{ '--size': '200px', '--duration': '8s' }} />
            
            {/* SVG Brain hologram */}
            <div className="holo-core">
              <svg width="200" height="200" viewBox="0 0 100 100" fill="none" style={{ filter: 'drop-shadow(0 0 12px var(--neon-blue))' }}>
                <path d="M50 15C33.4 15 20 28.4 20 45C20 52.8 23 59.8 27.9 65C28.4 65.5 28.7 66.2 28.5 66.8L26 75L35 72C35.5 71.8 36.1 71.9 36.6 72.2C40.6 74 45.2 75 50 75C66.6 75 80 61.6 80 45C80 28.4 66.6 15 50 15Z" stroke="#00f0ff" strokeWidth="1.5" strokeDasharray="3 3"/>
                <path d="M50 20C36.2 20 25 31.2 25 45C25 50.8 27 56.1 30.3 60.3L28 68L36 65.3L39.7 67.2C42.8 68.3 46.3 69 50 69C63.8 69 75 57.8 75 45C75 31.2 63.8 20 50 20Z" stroke="#00ffcc" strokeWidth="2" />
                {/* Internal neural node structure */}
                <circle cx="50" cy="30" r="2.5" fill="#00f0ff" />
                <circle cx="38" cy="40" r="2" fill="#00ffcc" />
                <circle cx="62" cy="40" r="2" fill="#00f0ff" />
                <circle cx="34" cy="52" r="2.5" fill="#00f0ff" />
                <circle cx="66" cy="52" r="2.5" fill="#00ffcc" />
                <circle cx="48" cy="48" r="3" fill="#ffffff" />
                <circle cx="58" cy="60" r="2" fill="#00f0ff" />
                <circle cx="42" cy="60" r="2" fill="#00ffcc" />
                {/* Neural connections */}
                <line x1="50" y1="30" x2="38" y2="40" stroke="rgba(0,240,255,0.4)" strokeWidth="1" />
                <line x1="50" y1="30" x2="62" y2="40" stroke="rgba(0,240,255,0.4)" strokeWidth="1" />
                <line x1="38" y1="40" x2="34" y2="52" stroke="rgba(0,255,204,0.4)" strokeWidth="1" />
                <line x1="38" y1="40" x2="48" y2="48" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                <line x1="62" y1="40" x2="66" y2="52" stroke="rgba(0,240,255,0.4)" strokeWidth="1" />
                <line x1="62" y1="40" x2="48" y2="48" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                <line x1="34" y1="52" x2="42" y2="60" stroke="rgba(0,255,204,0.4)" strokeWidth="1" />
                <line x1="66" y1="52" x2="58" y2="60" stroke="rgba(0,240,255,0.4)" strokeWidth="1" />
                <line x1="48" y1="48" x2="42" y2="60" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
                <line x1="48" y1="48" x2="58" y2="60" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
              </svg>
            </div>
          </div>

          {/* SVG Heartbeat ECG Line */}
          <div className="glass-card" style={{ width: '100%', maxWidth: '420px', padding: '1rem 1.5rem', borderRadius: '16px', border: '1px solid rgba(0, 240, 255, 0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Heart size={16} color="var(--critical-red)" className="heart-pulse" />
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>LIVE WAVEFORM INTERFACE</span>
              </div>
              <span className="medical-font" style={{ fontSize: '0.75rem', color: 'var(--neon-cyan)' }}>78 BPM</span>
            </div>
            
            <svg width="100%" height="60" viewBox="0 0 300 60" style={{ display: 'block' }}>
              {/* Grid background */}
              <defs>
                <pattern id="ecg-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(0, 240, 255, 0.04)" strokeWidth="0.5"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#ecg-grid)" />
              
              {/* ECG Line Path */}
              <path 
                className="ecg-svg-path"
                d="M 0 30 L 30 30 L 40 30 L 45 25 L 50 35 L 55 30 L 75 30 L 80 20 L 85 30 L 105 30 L 110 30 L 113 22 L 117 50 L 123 5 L 127 38 L 132 30 L 152 30 L 158 24 L 165 30 L 195 30 L 205 30 L 210 25 L 215 35 L 220 30 L 240 30 L 245 20 L 250 30 L 270 30 L 275 30 L 278 22 L 282 50 L 288 5 L 292 38 L 297 30 L 300 30"
                fill="none"
              />
            </svg>
          </div>

        </div>

      </div>

      {/* Footer Branding */}
      <footer style={{
        padding: '1.5rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        textAlign: 'center',
        fontSize: '0.8rem',
        color: 'var(--text-muted)',
        zIndex: 10
      }}>
        LifeGuard AI Monitoring Dashboard • B.Tech Final Year Capstone Project
      </footer>
    </div>
  );
};

export default LandingPage;
