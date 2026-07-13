import React, { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import { Users, Activity, Bell, CheckCircle, ShieldAlert, TrendingUp } from 'lucide-react';
import AiAssistantPanel from '../components/AiAssistantPanel';

const Dashboard = ({ setActivePage }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [patients, setPatients] = useState([]);

  // Fetch dashboard summary and recent alerts
  const fetchData = async () => {
    try {
      const dashboardRes = await fetch('/api/dashboard');
      const dashboardData = await dashboardRes.json();
      setStats(dashboardData);

      const alertsRes = await fetch('/api/alerts');
      const alertsData = await alertsRes.json();
      // Only keep unacknowledged alerts or top 5
      setRecentAlerts(alertsData.slice(0, 5));

      const patientsRes = await fetch('/api/patients');
      const patientsData = await patientsRes.json();
      setPatients(patientsData);

      setLoading(false);
    } catch (e) {
      console.error("Error loading dashboard data", e);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll data every 3 seconds
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const acknowledgeAlert = async (id) => {
    try {
      const res = await fetch(`/api/alerts/acknowledge/${id}`, { method: 'POST' });
      if (res.ok) {
        fetchData(); // Reload stats
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading || !stats) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', width: '100%' }}>
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="glass-card skeleton" style={{ height: '140px' }} />
        ))}
      </div>
    );
  }

  // Stat Card Config
  const statCards = [
    { 
      label: 'Total ICU Patients', 
      value: stats.totalPatients, 
      sub: 'Bed Occupancy: 100%', 
      icon: Users, 
      color: 'var(--neon-blue)', 
      class: 'glow-blue',
      link: 'monitoring' 
    },
    { 
      label: 'Active Monitoring', 
      value: stats.activeMonitoring, 
      sub: 'High-Freq Telemetry', 
      icon: Activity, 
      color: 'var(--neon-cyan)', 
      class: 'glow-green',
      link: 'monitoring' 
    },
    { 
      label: 'Critical Alerts', 
      value: stats.criticalAlerts, 
      sub: 'Require Attention', 
      icon: Bell, 
      color: stats.criticalAlerts > 0 ? 'var(--critical-red)' : 'var(--text-muted)', 
      class: stats.criticalAlerts > 0 ? 'glow-red' : '',
      link: 'alerts' 
    },
    { 
      label: 'Model Accuracy', 
      value: `${stats.modelAccuracy}%`, 
      sub: 'MDS Classifier', 
      icon: CheckCircle, 
      color: 'var(--neon-cyan)', 
      class: 'glow-green',
      link: 'analytics' 
    },
    { 
      label: 'System Status', 
      value: stats.systemStatus, 
      sub: 'Optimal Node Load', 
      icon: ShieldAlert, 
      color: stats.systemStatus === 'Optimal' ? 'var(--neon-cyan)' : 'var(--warning-amber)', 
      class: stats.systemStatus === 'Optimal' ? 'glow-green' : 'glow-yellow',
      link: 'settings' 
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Stat Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1.5rem'
      }}>
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx} 
              className={`glass-card ${card.class}`}
              onClick={() => setActivePage(card.link)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  {card.label}
                </span>
                <span className="medical-font" style={{ fontSize: '2rem', fontWeight: 800, color: card.color }}>
                  {card.value}
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {card.sub}
                </span>
              </div>
              <div style={{
                color: card.color,
                opacity: 0.8,
                alignSelf: 'flex-start',
                padding: '0.5rem',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.02)'
              }}>
                <Icon size={24} className={card.label === 'Active Monitoring' ? 'heart-pulse' : ''} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Analytics Area */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.7fr 1fr 1.3fr',
        gap: '1.5rem',
        minHeight: '400px'
      }}>
        
        {/* Charts Container */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Admissions Trend */}
          <div className="glass-card" style={{ flex: 1, minHeight: '220px' }}>
            <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={16} color="var(--neon-blue)" /> Patient Admission Load (24 Hours)
            </h3>
            <div style={{ width: '100%', height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.admissionsTrend} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAdmissions" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--neon-blue)" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="var(--neon-blue)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: '#fff' }}
                    labelClassName="medical-font"
                  />
                  <Area type="monotone" dataKey="count" stroke="var(--neon-blue)" fillOpacity={1} fill="url(#colorAdmissions)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Risk Distribution Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            
            {/* Risk Categories */}
            <div className="glass-card">
              <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
                MDS Severity Distribution
              </h3>
              <div style={{ width: '100%', height: '160px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.riskCategories} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="category" stroke="var(--text-muted)" fontSize={9} tickLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={9} tickLine={false} allowDecimals={false} />
                    <Tooltip 
                      contentStyle={{ background: 'var(--bg-light-dark)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: '#fff' }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {stats.riskCategories.map((entry, index) => {
                        const colors = ['var(--critical-red)', 'var(--warning-amber)', 'var(--neon-cyan)'];
                        return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Performance summaries */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1rem' }}>
              <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Real-time Statistics
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: 1, padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>MORTALITY AUROC</span>
                  <div className="medical-font" style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 700 }}>0.962</div>
                </div>
                <div style={{ flex: 1, padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>CARDIAC AUPR</span>
                  <div className="medical-font" style={{ fontSize: '1.25rem', color: '#fff', fontWeight: 700 }}>0.941</div>
                </div>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                The MDS system executes inference on multi-modal clinical history and 12-lead waveforms. Accuracy parameters are validated against MIMIC-IV benchmarking databases.
              </p>
            </div>

          </div>

        </div>

        {/* Right: Real-time Alert Center Panel */}
        <div className="glass-card glow-red" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ background: 'var(--critical-red)', width: '6px', height: '6px', borderRadius: '50%', display: 'inline-block', animation: 'pulse-border 1s infinite' }}></span>
              Critical Telemetry Alarms
            </h3>
            <span className="badge badge-critical" style={{ fontSize: '0.65rem' }}>
              LIVE
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1, overflowY: 'auto', maxHeight: '350px' }}>
            {recentAlerts.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', gap: '0.5rem', padding: '2rem 0' }}>
                <CheckCircle size={32} color="var(--neon-cyan)" />
                <span style={{ fontSize: '0.8rem' }}>No critical alarms active</span>
              </div>
            ) : (
              recentAlerts.map(alert => (
                <div 
                  key={alert.id}
                  style={{
                    padding: '0.75rem 1rem',
                    background: alert.acknowledged ? 'rgba(255,255,255,0.02)' : 'rgba(239, 68, 68, 0.05)',
                    border: alert.acknowledged ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(239, 68, 68, 0.25)',
                    borderRadius: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: alert.acknowledged ? 'var(--text-secondary)' : '#ffffff' }}>
                        {alert.patientName} ({alert.id})
                      </h4>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <span className={`badge ${alert.priority === 'Critical' ? 'badge-critical' : 'badge-warning'}`} style={{ fontSize: '0.55rem', padding: '0.15rem 0.4rem' }}>
                      {alert.priority}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: alert.acknowledged ? 'var(--text-muted)' : 'var(--critical-red)', fontWeight: 500 }}>
                      {alert.type}: {alert.value}
                    </span>
                    {!alert.acknowledged && (
                      <button
                        onClick={() => acknowledgeAlert(alert.id)}
                        style={{
                          background: 'rgba(0, 240, 255, 0.1)',
                          border: '1px solid rgba(0, 240, 255, 0.3)',
                          borderRadius: '4px',
                          color: 'var(--neon-blue)',
                          fontSize: '0.65rem',
                          padding: '0.2rem 0.5rem',
                          cursor: 'pointer',
                          fontWeight: 600
                        }}
                      >
                        ACK
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI Assistant Copilot Panel */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <AiAssistantPanel patients={patients} />
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
