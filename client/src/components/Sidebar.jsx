import React from 'react';
import { 
  LayoutDashboard, 
  Activity, 
  Heart, 
  BrainCircuit, 
  LineChart, 
  Bell, 
  Database, 
  Cpu, 
  Settings, 
  LogOut,
  ShieldAlert
} from 'lucide-react';

const Sidebar = ({ activePage, setActivePage, setInSystem, criticalAlertCount }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'monitoring', label: 'Patient Monitoring', icon: Activity },
    { id: 'ecg', label: 'ECG Visualization', icon: Heart },
    { id: 'prediction', label: 'AI Prediction', icon: BrainCircuit },
    { id: 'analytics', label: 'Analytics', icon: LineChart },
    { id: 'alerts', label: 'Alert Center', icon: Bell, badge: criticalAlertCount },
    { id: 'data', label: 'Data Management', icon: Database },
    { id: 'models', label: 'Model Management', icon: Cpu },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <aside className="glass-card" style={{
      width: '280px',
      height: 'calc(100vh - 2rem)',
      margin: '1rem',
      display: 'flex',
      flexDirection: 'column',
      borderRadius: '20px',
      flexShrink: 0
    }}>
      {/* Brand Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        paddingBottom: '1.5rem',
        borderBottom: '1px solid rgba(0, 240, 255, 0.1)',
        marginBottom: '1.5rem'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #00f0ff 0%, #00ffcc 100%)',
          borderRadius: '10px',
          padding: '0.5rem',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          boxShadow: '0 0 10px rgba(0, 240, 255, 0.3)'
        }}>
          <ShieldAlert size={24} color="#040810" strokeWidth={2.5} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '0.05em', background: 'linear-gradient(to right, #f8fafc, #00ffcc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            LIFEGUARD AI
          </h2>
          <span style={{ fontSize: '0.65rem', color: 'var(--neon-blue)', fontWeight: 600, letterSpacing: '0.1em' }}>
            MDS ICU SYSTEM
          </span>
        </div>
      </div>

      {/* Nav Menu */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1, overflowY: 'auto' }}>
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: 'none',
                background: isActive 
                  ? 'linear-gradient(90deg, rgba(0, 240, 255, 0.15) 0%, rgba(0, 255, 204, 0.03) 100%)' 
                  : 'transparent',
                color: isActive ? '#ffffff' : 'var(--text-secondary)',
                cursor: 'pointer',
                textAlign: 'left',
                fontWeight: isActive ? 600 : 400,
                borderLeft: isActive ? '3px solid var(--neon-blue)' : '3px solid transparent',
                transition: 'var(--transition-smooth)',
                position: 'relative'
              }}
              className={isActive ? 'text-glow-blue' : ''}
            >
              <Icon size={18} style={{ color: isActive ? 'var(--neon-blue)' : 'var(--text-muted)' }} />
              <span style={{ fontSize: '0.9rem' }}>{item.label}</span>
              
              {item.badge > 0 && (
                <span style={{
                  position: 'absolute',
                  right: '12px',
                  background: 'var(--critical-red)',
                  color: 'white',
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  animation: 'pulse-border 2.5s infinite',
                  boxShadow: '0 0 8px rgba(239, 68, 68, 0.6)'
                }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Exit */}
      <div style={{
        marginTop: 'auto',
        paddingTop: '1.5rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)'
      }}>
        <button
          onClick={() => setInSystem(false)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            width: '100%',
            padding: '0.75rem 1rem',
            borderRadius: '10px',
            border: '1px solid rgba(239, 68, 68, 0.15)',
            background: 'rgba(239, 68, 68, 0.05)',
            color: 'var(--critical-red)',
            cursor: 'pointer',
            fontWeight: 500,
            transition: 'var(--transition-smooth)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)';
            e.currentTarget.style.boxShadow = '0 0 10px rgba(239, 68, 68, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <LogOut size={18} />
          <span style={{ fontSize: '0.9rem' }}>Exit Terminal</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
