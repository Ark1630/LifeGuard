import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import PatientMonitoring from './pages/PatientMonitoring';
import EcgVisualization from './pages/EcgVisualization';
import AiPrediction from './pages/AiPrediction';
import Analytics from './pages/Analytics';
import AlertCenter from './pages/AlertCenter';
import DataManagement from './pages/DataManagement';
import ModelManagement from './pages/ModelManagement';
import Settings from './pages/Settings';

function App() {
  const [inSystem, setInSystem] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [criticalAlertCount, setCriticalAlertCount] = useState(0);
  const [patientCount, setPatientCount] = useState(10);

  // Poll alerts count and active patients count to show in header/sidebar badges
  const fetchGlobalMetrics = async () => {
    try {
      const alertsRes = await fetch('/api/alerts');
      const alertsData = await alertsRes.json();
      const activeAlarms = alertsData.filter(a => !a.acknowledged).length;
      setCriticalAlertCount(activeAlarms);

      const patientsRes = await fetch('/api/patients');
      const patientsData = await patientsRes.json();
      setPatientCount(patientsData.length);
    } catch (e) {
      console.error("Global polling failed", e);
    }
  };

  useEffect(() => {
    fetchGlobalMetrics();
    const interval = setInterval(fetchGlobalMetrics, 3000);
    return () => clearInterval(interval);
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard setActivePage={setActivePage} />;
      case 'monitoring':
        return <PatientMonitoring />;
      case 'ecg':
        return <EcgVisualization />;
      case 'prediction':
        return <AiPrediction />;
      case 'analytics':
        return <Analytics />;
      case 'alerts':
        return <AlertCenter />;
      case 'data':
        return <DataManagement />;
      case 'models':
        return <ModelManagement />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard setActivePage={setActivePage} />;
    }
  };

  const getPageTitle = () => {
    switch (activePage) {
      case 'dashboard': return 'ICU Overview & Telemetry';
      case 'monitoring': return 'Real-time Patient Vitals Matrix';
      case 'ecg': return '12-lead ECG Signal Oscilloscope';
      case 'prediction': return 'AI Prognostics Decision Portal';
      case 'analytics': return 'Model Validation & Analytics';
      case 'alerts': return 'Critical Alarm Dispatcher';
      case 'data': return 'ICU Database Management';
      case 'models': return 'GPU Retraining Lifecycle Console';
      case 'settings': return 'System Preferences & Calibration';
      default: return 'LifeGuard AI';
    }
  };

  // Switch between Landing and Dashboard Shell
  if (!inSystem) {
    return <LandingPage onEnterSystem={() => setInSystem(true)} />;
  }

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        setInSystem={setInSystem}
        criticalAlertCount={criticalAlertCount}
      />

      {/* Main Content Area */}
      <div className="app-content">
        {/* Header toolbar */}
        <Header 
          title={getPageTitle()} 
          activePatientCount={patientCount}
          criticalAlertCount={criticalAlertCount}
        />

        {/* Dynamic View container */}
        <main className="main-view">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default App;
