import React, { useState, useEffect, useRef } from 'react';
import { Brain, Mic, MicOff, Volume2, VolumeX, Send, Sparkles, CheckSquare, AlertCircle } from 'lucide-react';

const AiAssistantPanel = ({ patients }) => {
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || 'PT-001');
  const [chatLog, setChatLog] = useState([
    { sender: 'ai', text: 'Hello, I am your LifeGuard clinical copilot. Select a patient above to analyze their state, or ask me a diagnostic question.' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const chatEndRef = useRef(null);
  
  const recognitionRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatLog]);

  // Initialize Web Speech API Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setInputValue(transcript);
        handleSendQuery(transcript);
      };

      rec.onerror = (e) => {
        console.error("Speech Recognition Error", e);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0];

  // Generate patient AI assessment
  const generateAIAssessment = (p) => {
    if (!p) return null;
    const isHigh = p.riskScore >= 80;
    const isWarning = p.riskScore >= 50 && p.riskScore < 80;
    
    // Calculate Mean Arterial Pressure (MAP)
    const map = Math.round(p.vitals.bp.dia + (p.vitals.bp.sys - p.vitals.bp.dia) / 3);

    return {
      summary: `${p.name} (${p.id}), age ${p.age}, bed ${p.bed}, diagnosed with ${p.diagnosis}. Vitals indicate ${p.vitals.hr} bpm HR, ${p.vitals.spo2}% SpO2, and a blood pressure of ${p.vitals.bp.sys}/${p.vitals.bp.dia} mmHg.`,
      suggestedRisk: isHigh ? 'Critical (High Sepsis/Cardiac Risk)' : isWarning ? 'Warning (Moderate Instability)' : 'Normal (Hemodynamically Stable)',
      actions: isHigh 
        ? [
            "Initiate immediate fluid challenge (30mL/kg crystalloid).",
            "Prepare arterial line for continuous arterial pressure readings.",
            "Draw serial blood lactates and check broad-spectrum antibiotic infusion.",
            "Prepare vasoactive support (titrate norepinephrine for MAP >= 65)."
          ]
        : isWarning
        ? [
            "Increase monitoring frequency to every 15 minutes.",
            "Perform arterial blood gas (ABG) evaluation.",
            "Notify attending critical care fellow of trend shifts."
          ]
        : [
            "Continue standard ICU protocol telemetry.",
            "Routine checks at scheduled shifts."
          ],
      insights: [
        `Mean Arterial Pressure (MAP): ${map} mmHg (${map < 65 ? 'Hypertensive Risk' : 'Adequate perfusion'})`,
        `Shock Index: ${(p.vitals.hr / p.vitals.bp.sys).toFixed(2)} (Normal: 0.5 - 0.7)`,
        `Temperature trend: ${p.vitals.temp} °C (${p.vitals.temp > 38.3 ? 'SIRS Criteria Met' : 'Stable temperature'})`
      ]
    };
  };

  const assessment = generateAIAssessment(selectedPatient);

  // Trigger speech synthesis
  const speakText = (text) => {
    if (isMuted) return;
    try {
      window.speechSynthesis.cancel(); // Cancel current audio
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error(e);
    }
  };

  // Toggle voice recognition
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Voice speech recognition is not supported in this browser. Please type your query.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleSendQuery = (textQuery) => {
    const query = textQuery || inputValue;
    if (!query.trim()) return;

    // Add user message to log
    const updatedLog = [...chatLog, { sender: 'user', text: query }];
    setChatLog(updatedLog);
    setInputValue('');

    // Generate intelligent AI response based on keywords
    setTimeout(() => {
      let responseText = "";
      const q = query.toLowerCase();

      if (q.includes('summary') || q.includes('who is') || q.includes('bed') || q.includes('status')) {
        responseText = `Here is the clinical summary for ${selectedPatient.name}: They are currently in bed ${selectedPatient.bed} under monitoring for ${selectedPatient.diagnosis}. The overall MDS risk score is calculated at ${selectedPatient.riskScore}%, placing them in a ${selectedPatient.status} status. Current heart rate is ${selectedPatient.vitals.hr} beats per minute and oxygen saturation is ${selectedPatient.vitals.spo2} percent.`;
      } else if (q.includes('risk') || q.includes('score') || q.includes('danger')) {
        responseText = `The suggested risk level for ${selectedPatient.name} is ${assessment.suggestedRisk}. The predictive classifier confidence is high, and the main driver is their current ${selectedPatient.vitals.spo2 < 90 ? 'hypoxia' : selectedPatient.vitals.hr > 110 ? 'tachycardia' : 'unstable blood pressure'}.`;
      } else if (q.includes('action') || q.includes('do next') || q.includes('recommend') || q.includes('treatment')) {
        responseText = `For a patient with ${selectedPatient.name}'s severity score, recommended actions are: First, ${assessment.actions[0]}. Second, ${assessment.actions[1]}. Make sure to monitor vitals and lactate levels closely.`;
      } else if (q.includes('insight') || q.includes('map') || q.includes('vitals')) {
        responseText = `Physiological analysis shows a Mean Arterial Pressure of ${Math.round(selectedPatient.vitals.bp.dia + (selectedPatient.vitals.bp.sys - selectedPatient.vitals.bp.dia)/3)} mmHg. Their Shock Index is ${(selectedPatient.vitals.hr / selectedPatient.vitals.bp.sys).toFixed(2)}. SIRS criteria markers indicate ${selectedPatient.vitals.temp > 38.3 ? 'systemic infection signs' : 'no active febrile shifts'}.`;
      } else {
        responseText = `I processed your question about "${query}". In the context of ${selectedPatient.name} (${selectedPatient.bed}), their current risk category is ${selectedPatient.status}. I suggest reviewing the recommended clinical action list: ${assessment.actions[0]}. Let me know if you would like me to explain their ECG parameters.`;
      }

      setChatLog(prev => [...prev, { sender: 'ai', text: responseText }]);
      speakText(responseText);
    }, 800);
  };

  return (
    <div className="glass-card glow-blue" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
      
      {/* Panel Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Brain size={18} color="var(--neon-blue)" className="heart-pulse" />
          <h3 style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            LifeGuard AI Copilot
          </h3>
        </div>
        
        {/* Patient Selection Dropdown */}
        <select
          value={selectedPatientId}
          onChange={(e) => setSelectedPatientId(e.target.value)}
          style={{
            background: 'var(--bg-light-dark)',
            border: '1px solid var(--glass-border)',
            color: '#fff',
            padding: '0.2rem 0.5rem',
            borderRadius: '6px',
            fontSize: '0.75rem',
            outline: 'none',
            fontFamily: 'var(--font-main)',
            maxWidth: '130px'
          }}
        >
          {patients.map(p => (
            <option key={p.id} value={p.id}>{p.name} ({p.bed})</option>
          ))}
        </select>
      </div>

      {/* Narrative Summary and Suggested Risk */}
      {assessment && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid rgba(255, 255, 255, 0.03)', padding: '0.75rem', borderRadius: '10px' }}>
          <div>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', textTransform: 'uppercase' }}>
              Patient AI Narrative
            </span>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.4', marginTop: '0.15rem' }}>
              {assessment.summary}
            </p>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '0.5rem' }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>SUGGESTED RISK CATEGORY</span>
            <span className="medical-font" style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: selectedPatient.status === 'Critical' ? 'var(--critical-red)' : selectedPatient.status === 'Warning' ? 'var(--warning-amber)' : 'var(--neon-cyan)'
            }}>
              {assessment.suggestedRisk.split(' ')[0]}
            </span>
          </div>
        </div>
      )}

      {/* Recommended Actions */}
      {assessment && (
        <div>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
            AI Suggested Action Plan
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {assessment.actions.map((act, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', background: 'rgba(0, 240, 255, 0.02)', border: '1px solid rgba(0, 240, 255, 0.05)', padding: '0.4rem 0.6rem', borderRadius: '6px' }}>
                <CheckSquare size={12} color="var(--neon-blue)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ fontSize: '0.7rem', color: '#fff', lineHeight: '1.3' }}>{act}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Physiological Insights Panel */}
      {assessment && (
        <div>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
            Physiological Insights
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {assessment.insights.map((ins, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.7rem', color: 'var(--neon-cyan)' }}>
                <Sparkles size={10} style={{ flexShrink: 0 }} />
                <span>{ins}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Voice-Enabled Chatbot UI */}
      <div style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem', flex: 1, minHeight: '180px' }}>
        
        {/* Chat Log Window */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          background: 'rgba(0,0,0,0.2)',
          borderRadius: '8px',
          padding: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          maxHeight: '140px',
          border: '1px solid rgba(255,255,255,0.02)',
          marginBottom: '0.5rem'
        }}>
          {chatLog.map((chat, idx) => (
            <div 
              key={idx} 
              style={{
                alignSelf: chat.sender === 'user' ? 'flex-end' : 'flex-start',
                background: chat.sender === 'user' ? 'rgba(0, 240, 255, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                border: chat.sender === 'user' ? '1px solid rgba(0, 240, 255, 0.2)' : '1px solid rgba(255,255,255,0.05)',
                borderRadius: '8px',
                padding: '0.4rem 0.6rem',
                maxWidth: '85%',
                fontSize: '0.75rem',
                color: chat.sender === 'user' ? '#fff' : 'var(--text-secondary)',
                lineHeight: '1.4'
              }}
            >
              {chat.text}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Chat input box */}
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          
          {/* Audio toggle Mute */}
          <button
            onClick={() => {
              setIsMuted(!isMuted);
              window.speechSynthesis.cancel();
            }}
            title={isMuted ? "Unmute Voice Answers" : "Mute Voice Answers"}
            style={{
              background: isMuted ? 'transparent' : 'rgba(16, 185, 129, 0.1)',
              border: isMuted ? '1px solid rgba(255,255,255,0.08)' : '1px solid var(--medical-green)',
              borderRadius: '6px',
              padding: '0.4rem',
              cursor: 'pointer',
              color: isMuted ? 'var(--text-muted)' : 'var(--neon-cyan)',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>

          {/* Voice Input Button */}
          <button
            onClick={toggleListening}
            title="Voice Command Recognition"
            style={{
              background: isListening ? 'rgba(239, 68, 68, 0.15)' : 'rgba(0, 240, 255, 0.1)',
              border: isListening ? '1px solid var(--critical-red)' : '1px solid var(--neon-blue)',
              borderRadius: '6px',
              padding: '0.4rem',
              cursor: 'pointer',
              color: isListening ? 'var(--critical-red)' : 'var(--neon-blue)',
              display: 'flex',
              alignItems: 'center',
              animation: isListening ? 'pulse-border 1.5s infinite' : 'none'
            }}
          >
            {isListening ? <MicOff size={14} /> : <Mic size={14} />}
          </button>

          {/* Text Input */}
          <input
            type="text"
            placeholder={isListening ? "Listening..." : "Ask copilot: summary, action, risks..."}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendQuery()}
            style={{
              flex: 1,
              background: 'var(--bg-light-dark)',
              border: '1px solid var(--glass-border)',
              borderRadius: '6px',
              padding: '0.4rem 0.6rem',
              color: '#fff',
              fontSize: '0.75rem',
              outline: 'none'
            }}
          />

          {/* Send Button */}
          <button
            onClick={() => handleSendQuery()}
            style={{
              background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.15) 0%, rgba(0, 255, 204, 0.05) 100%)',
              border: '1px solid var(--neon-blue)',
              borderRadius: '6px',
              padding: '0.4rem',
              cursor: 'pointer',
              color: '#fff',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <Send size={14} />
          </button>

        </div>

      </div>

    </div>
  );
};

export default AiAssistantPanel;
