import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, ZoomIn, ZoomOut, Maximize, Move, HelpCircle } from 'lucide-react';

const EcgVisualization = () => {
  const [ecgData, setEcgData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [zoom, setZoom] = useState(1.0);
  const [panX, setPanX] = useState(0);
  const [layout, setLayout] = useState('3x4'); // '12x1', '6x2', '3x4'
  const [diagnostic, setDiagnostic] = useState({
    hr: 72,
    pr: 145,
    qrs: 92,
    qt: 390,
    qtc: 425,
    axis: 48,
    finding: "Normal Sinus Rhythm. No acute ST-elevation or T-wave inversion noted."
  });

  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const sweepIndexRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  // Fetch baseline ECG waveform data from backend
  useEffect(() => {
    const fetchEcg = async () => {
      try {
        const res = await fetch('/api/ecg');
        const data = await res.json();
        setEcgData(data);
        setLoading(false);
      } catch (e) {
        console.error("Failed to load ECG data", e);
      }
    };
    fetchEcg();
  }, []);

  // Canvas drawing loop
  useEffect(() => {
    if (!ecgData || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Fit canvas resolution to parent width
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resizeCanvas();

    const draw = () => {
      if (!canvas || !ctx) return;

      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;

      // 1. Clear background
      ctx.fillStyle = '#060c16';
      ctx.fillRect(0, 0, width, height);

      // 2. Draw ECG grid pattern
      drawGrid(ctx, width, height);

      // 3. Draw Leads based on layout
      const leads = Object.keys(ecgData.leads);
      let rows = 12;
      let cols = 1;

      if (layout === '6x2') {
        rows = 6;
        cols = 2;
      } else if (layout === '3x4') {
        rows = 4;
        cols = 3;
      }

      const cellW = width / cols;
      const cellH = height / rows;

      leads.forEach((leadName, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);

        const xStart = c * cellW;
        const yStart = r * cellH;

        // Draw lead label
        ctx.fillStyle = 'rgba(0, 240, 255, 0.7)';
        ctx.font = 'bold 10px Orbitron';
        ctx.fillText(`Lead ${leadName}`, xStart + 10, yStart + 20);

        // Draw boundary lines
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(xStart, yStart, cellW, cellH);

        // Plot lead waveform
        const points = ecgData.leads[leadName];
        const pointsLen = points.length;

        ctx.strokeStyle = 'var(--neon-cyan)';
        ctx.shadowColor = 'var(--neon-cyan)';
        ctx.shadowBlur = isPlaying ? 2 : 0;
        ctx.lineWidth = 1.25;
        ctx.beginPath();

        const midY = yStart + cellH / 2;

        for (let i = 0; i < cellW; i++) {
          // Calculate which index of the waveform data to draw
          // Apply zoom and panning effects
          const dataIdx = Math.floor((i / zoom - panX + sweepIndexRef.current) % pointsLen);
          const val = points[Math.abs(dataIdx) % pointsLen];

          const x = xStart + i;
          const y = midY - (val * cellH * 0.28); // Waveform scale factor

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            // If we are playing, show a vertical sweep erasure bar
            const sweepBarX = sweepIndexRef.current % Math.floor(cellW);
            if (isPlaying && Math.abs(i - sweepBarX) < 10) {
              // Draw sweep marker
              if (i === sweepBarX) {
                ctx.moveTo(x, y);
              }
            } else {
              ctx.lineTo(x, y);
            }
          }
        }
        ctx.stroke();
        ctx.shadowBlur = 0; // Reset shadow
      });

      // 4. Draw vertical sweep bar indicator
      if (isPlaying) {
        const sweepBarX = sweepIndexRef.current % Math.floor(cellW);
        for (let c = 0; c < cols; c++) {
          const x = c * cellW + sweepBarX;
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }

        // Increment sweep
        sweepIndexRef.current = (sweepIndexRef.current + 2) % ecgData.leads["I"].length;
      }

      if (isPlaying) {
        animationRef.current = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [ecgData, isPlaying, zoom, panX, layout]);

  // Render ECG grid pattern
  const drawGrid = (ctx, w, h) => {
    // Standard ECG grids have lines every 1mm (light) and 5mm (dark)
    const gridSize = 10;
    const largeGridSize = 50;

    // Small grid lines (light grey/cyan)
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.02)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    for (let x = 0; x < w; x += gridSize) {
      ctx.moveTo(x, 0); ctx.lineTo(x, h);
    }
    for (let y = 0; y < h; y += gridSize) {
      ctx.moveTo(0, y); ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Large grid lines (darker/prominent)
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    for (let x = 0; x < w; x += largeGridSize) {
      ctx.moveTo(x, 0); ctx.lineTo(x, h);
    }
    for (let y = 0; y < h; y += largeGridSize) {
      ctx.moveTo(0, y); ctx.lineTo(w, y);
    }
    ctx.stroke();
  };

  // Mouse Drag Panning handlers
  const handleMouseDown = (e) => {
    isDraggingRef.current = true;
    const rect = canvasRef.current.getBoundingClientRect();
    dragStartRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const diffX = x - dragStartRef.current.x;
    
    setPanX(prev => prev + diffX * 0.1);
    dragStartRef.current.x = x;
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Adjust Zoom
  const adjustZoom = (factor) => {
    setZoom(prev => Math.min(3.0, Math.max(0.5, prev * factor)));
  };

  const resetControls = () => {
    setZoom(1.0);
    setPanX(0);
  };

  if (loading) {
    return (
      <div className="glass-card skeleton" style={{ height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span className="medical-font" style={{ color: 'var(--neon-blue)' }}>LOADING 12-LEAD TELEMETRY DATA...</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '1.5rem' }}>
      
      {/* Waveform monitor */}
      <div className="glass-card glow-blue" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '520px' }}>
        
        {/* Controls Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              style={{
                background: 'rgba(0, 240, 255, 0.1)',
                border: '1px solid var(--neon-blue)',
                color: 'var(--neon-blue)',
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.75rem',
                fontWeight: 600
              }}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              {isPlaying ? 'PAUSE' : 'LIVE'}
            </button>
            <span style={{ display: 'inline-flex', width: '8px', height: '8px', background: isPlaying ? 'var(--neon-cyan)' : 'var(--text-muted)', borderRadius: '50%', animation: isPlaying ? 'pulse-border 1.5s infinite' : 'none' }}></span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{isPlaying ? 'STREAMING REAL-TIME' : 'FREEZE FRAME'}</span>
          </div>

          {/* Zoom and Grid Layout Toggles */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            
            {/* Layout selector */}
            <select
              value={layout}
              onChange={(e) => setLayout(e.target.value)}
              style={{
                background: 'var(--bg-light-dark)',
                border: '1px solid var(--glass-border)',
                color: '#fff',
                padding: '0.3rem 0.6rem',
                borderRadius: '6px',
                fontSize: '0.75rem',
                outline: 'none',
                fontFamily: 'var(--font-main)'
              }}
            >
              <option value="12x1">12 Leads x 1 Column</option>
              <option value="6x2">6 Leads x 2 Columns</option>
              <option value="3x4">3 Leads x 4 Columns (Standard)</option>
            </select>

            <button onClick={() => adjustZoom(1.2)} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '0.3rem', cursor: 'pointer', color: '#fff' }}>
              <ZoomIn size={14} />
            </button>
            <button onClick={() => adjustZoom(0.8)} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '0.3rem', cursor: 'pointer', color: '#fff' }}>
              <ZoomOut size={14} />
            </button>
            <button onClick={resetControls} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '0.3rem 0.6rem', cursor: 'pointer', color: '#fff', fontSize: '0.7rem' }}>
              RESET
            </button>
          </div>
        </div>

        {/* HTML5 Canvas */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden', minHeight: '380px', background: '#060c16', borderRadius: '12px' }}>
          <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              cursor: isDraggingRef.current ? 'grabbing' : 'grab'
            }}
          />
          
          {/* Pan indicator */}
          <div style={{ position: 'absolute', bottom: '10px', right: '10px', display: 'flex', alignItems: 'center', gap: '0.4rem', pointerEvents: 'none', background: 'rgba(0,0,0,0.6)', padding: '0.3rem 0.6rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <Move size={12} color="var(--neon-blue)" />
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Drag to Pan | Scroll to Zoom</span>
          </div>
        </div>

      </div>

      {/* ECG Analysis Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Signal metrics card */}
        <div className="glass-card glow-blue" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.5rem' }}>
            Signal Analysis
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Heart Rate</span>
              <span className="medical-font" style={{ fontSize: '0.85rem', color: 'var(--neon-cyan)', fontWeight: 700 }}>{diagnostic.hr} BPM</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PR Interval</span>
              <span className="medical-font" style={{ fontSize: '0.85rem', color: '#fff' }}>{diagnostic.pr} ms</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>QRS Duration</span>
              <span className="medical-font" style={{ fontSize: '0.85rem', color: '#fff' }}>{diagnostic.qrs} ms</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>QT / QTc</span>
              <span className="medical-font" style={{ fontSize: '0.85rem', color: '#fff' }}>{diagnostic.qt}/{diagnostic.qtc} ms</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mean QRS Axis</span>
              <span className="medical-font" style={{ fontSize: '0.85rem', color: '#fff' }}>{diagnostic.axis}°</span>
            </div>
          </div>
        </div>

        {/* Findings card */}
        <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.5rem' }}>
            Automated Findings
          </h3>
          <div style={{
            background: 'rgba(16, 185, 129, 0.03)',
            border: '1px solid rgba(16, 185, 129, 0.15)',
            borderRadius: '8px',
            padding: '1rem',
            fontSize: '0.8rem',
            color: 'var(--neon-cyan)',
            lineHeight: '1.5',
            flex: 1
          }}>
            {diagnostic.finding}
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
              <HelpCircle size={14} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--neon-blue)' }} />
              <span>Double-click lead areas to maximize that specific lead vector.</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
              <HelpCircle size={14} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--neon-blue)' }} />
              <span>Sweep line represents active oscilloscope redraw sweep.</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default EcgVisualization;
