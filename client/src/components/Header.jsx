import React, { useState, useEffect } from 'react';
import { Bell, HeartPulse, Shield, Wifi, WifiOff } from 'lucide-react';

const Header = ({ title, activePatientCount, criticalAlertCount }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (t) => {
    return t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (t) => {
    return t.toLocaleDateString([], { weekday: 'short', month: 'short', day: '2-digit', year: 'numeric' });
  };

  return (
    <header className="glass-card" style={{
      margin: '1rem 1rem 0 1rem',
      padding: '0.75rem 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderRadius: '16px',
      border: '1px solid rgba(0, 240, 255, 0.08)',
      flexShrink: 0
    }}>
      {/* Page Title */}
      <div>
        <h1 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 700, 
          textTransform: 'uppercase', 
          letterSpacing: '0.05em',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <span style={{ color: 'var(--neon-blue)', width: '4px', height: '18px', background: 'var(--neon-blue)', display: 'inline-block', borderRadius: '2px' }}></span>
          {title}
        </h1>
      </div>

      {/* Vitals and Metrics */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        {/* Connection Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Wifi size={16} className="text-glow-green" style={{ color: 'var(--neon-cyan)' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            AI Engine: <span style={{ color: 'var(--neon-cyan)' }}>Online</span>
          </span>
        </div>

        {/* Separator */}
        <div style={{ width: '1px', height: '20px', background: 'rgba(255, 255, 255, 0.1)' }}></div>

        {/* Monitoring Counter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <HeartPulse size={16} style={{ color: 'var(--neon-blue)' }} className="heart-pulse" />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Active Monitoring: <span className="medical-font" style={{ color: 'var(--neon-blue)', fontSize: '0.85rem' }}>{activePatientCount}/10</span>
          </span>
        </div>

        {/* Separator */}
        <div style={{ width: '1px', height: '20px', background: 'rgba(255, 255, 255, 0.1)' }}></div>

        {/* Alarm Banner */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bell size={16} style={{ color: criticalAlertCount > 0 ? 'var(--critical-red)' : 'var(--text-muted)' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Unresolved Alarms: <span className="medical-font" style={{ color: criticalAlertCount > 0 ? 'var(--critical-red)' : 'var(--text-muted)', fontSize: '0.85rem' }}>{criticalAlertCount}</span>
          </span>
        </div>

        {/* Separator */}
        <div style={{ width: '1px', height: '20px', background: 'rgba(255, 255, 255, 0.1)' }}></div>

        {/* System Clock */}
        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column' }}>
          <span className="medical-font" style={{ fontSize: '1rem', color: '#ffffff', fontWeight: 600, letterSpacing: '0.05em' }}>
            {formatTime(time)}
          </span>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
            {formatDate(time)}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
