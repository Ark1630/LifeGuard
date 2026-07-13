import React, { useState, useEffect } from 'react';
import { Search, Download, Upload, Plus, FileSpreadsheet, Check, Database } from 'lucide-react';

const DataManagement = () => {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [importStatus, setImportStatus] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  const fetchPatients = async () => {
    try {
      const res = await fetch('/api/patients');
      const data = await res.json();
      setPatients(data);
      setLoading(false);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleExportCSV = () => {
    // Construct CSV header
    let csvContent = "Patient ID,Name,Age,Gender,Bed,Diagnosis,Severity Status,MDS Risk Score,HR,SpO2,BP Systolic,BP Diastolic,Temp\n";
    
    // Add row details
    patients.forEach(p => {
      csvContent += `${p.id},"${p.name}",${p.age},${p.gender},${p.bed},"${p.diagnosis}",${p.status},${p.riskScore},${p.vitals.hr},${p.vitals.spo2},${p.vitals.bp.sys},${p.vitals.bp.dia},${p.vitals.temp}\n`;
    });

    // Create file trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lifeguard_icu_records_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJSON = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(patients, null, 2))}`;
    const link = document.createElement('a');
    link.href = jsonString;
    link.download = `lifeguard_database_dump_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportCSV = async (e) => {
    if (e.target.files.length === 0) return;
    setIsImporting(true);
    setImportStatus('Uploading batch CSV to Express engine...');

    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('csvFile', file);

    try {
      const res = await fetch('/api/upload-clinical-data', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        setImportStatus(`Success: Imported ${data.parsedRecords} patient profiles successfully!`);
        fetchPatients(); // Reload
      } else {
        setImportStatus('Error: Failed to parse CSV headers.');
      }
    } catch (err) {
      setImportStatus('Connection Error: Express endpoint unreachable.');
      console.error(err);
    } finally {
      setIsImporting(false);
      setTimeout(() => setImportStatus(''), 6000);
    }
  };

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.bed.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Top action cards toolbar */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '1.5rem' }}>
        
        {/* Search & Export options */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Telemetry Database Exporters
          </h3>
          
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '0.5rem 1rem', flex: 1, gap: '0.5rem' }}>
              <Search size={16} color="var(--text-muted)" />
              <input 
                type="text" 
                placeholder="Search patient records database..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', width: '100%', fontSize: '0.85rem' }}
              />
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={handleExportCSV} className="btn-neon" style={{ fontSize: '0.75rem', padding: '0.5rem 1rem', gap: '0.4rem' }}>
                <FileSpreadsheet size={14} /> CSV
              </button>
              <button onClick={handleExportJSON} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Download size={14} /> JSON Dump
              </button>
            </div>
          </div>
        </div>

        {/* Batch Loader */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.75rem', position: 'relative' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Batch ICU CSV Importer
          </h3>
          
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <div style={{
              background: 'rgba(0, 240, 255, 0.05)',
              border: '1px dashed var(--neon-blue)',
              borderRadius: '8px',
              padding: '0.4rem 1rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'var(--neon-blue)',
              position: 'relative'
            }}>
              <Upload size={14} /> Select Batch CSV File
              <input 
                type="file" 
                accept=".csv" 
                onChange={handleImportCSV} 
                style={{ opacity: 0, position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', cursor: 'pointer' }}
                disabled={isImporting}
              />
            </div>
          </div>

          {importStatus && (
            <div style={{ fontSize: '0.7rem', color: importStatus.startsWith('Error') || importStatus.startsWith('Connection') ? 'var(--critical-red)' : 'var(--neon-cyan)', display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
              <Database size={12} />
              <span>{importStatus}</span>
            </div>
          )}
        </div>

      </div>

      {/* Main Records Table Card */}
      <div className="glass-card glow-blue" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Patient ID</th>
              <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Name</th>
              <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Bed</th>
              <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Age/Sex</th>
              <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Diagnosis</th>
              <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Vitals (HR/SpO2/BP)</th>
              <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Risk Score</th>
              <th style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Loading database records...
                </td>
              </tr>
            ) : filteredPatients.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No patients match the search query.
                </td>
              </tr>
            ) : (
              filteredPatients.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', color: '#fff', fontSize: '0.85rem', transition: 'var(--transition-smooth)' }} 
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.01)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td className="medical-font" style={{ padding: '1rem', fontWeight: 600, color: 'var(--neon-blue)' }}>{p.id}</td>
                  <td style={{ padding: '1rem', fontWeight: 600 }}>{p.name}</td>
                  <td className="medical-font" style={{ padding: '1rem', fontWeight: 600 }}>{p.bed}</td>
                  <td style={{ padding: '1rem' }}>{p.age} y/o ({p.gender[0]})</td>
                  <td style={{ padding: '1rem', maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={p.diagnosis}>
                    {p.diagnosis}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ color: p.vitals.hr > 100 || p.vitals.hr < 60 ? 'var(--warning-amber)' : 'var(--neon-cyan)' }}>{p.vitals.hr} bpm</span> •{' '}
                    <span style={{ color: p.vitals.spo2 < 94 ? 'var(--warning-amber)' : 'var(--neon-cyan)' }}>{p.vitals.spo2}% O2</span> •{' '}
                    <span>{p.vitals.bp.sys}/{p.vitals.bp.dia}</span>
                  </td>
                  <td className="medical-font" style={{ padding: '1rem', fontWeight: 700, color: p.status === 'Critical' ? 'var(--critical-red)' : p.status === 'Warning' ? 'var(--warning-amber)' : 'var(--neon-cyan)' }}>
                    {p.riskScore}%
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span className={`badge ${p.status === 'Critical' ? 'badge-critical' : p.status === 'Warning' ? 'badge-warning' : 'badge-normal'}`} style={{ fontSize: '0.55rem', padding: '0.15rem 0.45rem' }}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default DataManagement;
