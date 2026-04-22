import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Bot, Send, Search, AlertTriangle, CheckCircle, Info } from 'lucide-react';

const FORM_FIELDS = [
  { key: 'Age', label: 'Age', type: 'number', val: 35 },
  { key: 'Make', label: 'Vehicle Make', type: 'text', val: 'Honda' },
  { key: 'AccidentArea', label: 'Accident Area', type: 'text', val: 'Urban' },
  { key: 'Sex', label: 'Sex', type: 'text', val: 'Male' },
  { key: 'MaritalStatus', label: 'Marital Status', type: 'text', val: 'Single' },
  { key: 'Deductible', label: 'Deductible', type: 'number', val: 400 },
  { key: 'DriverRating', label: 'Driver Rating', type: 'number', val: 2 },
  { key: 'VehicleCategory', label: 'Vehicle Category', type: 'text', val: 'Sport' },
  { key: 'VehiclePrice', label: 'Vehicle Price', type: 'text', val: 'more than 69000' },
  { key: 'PastNumberOfClaims', label: 'Past Claims', type: 'text', val: 'none' },
  { key: 'PolicyType', label: 'Policy Type', type: 'text', val: 'Sport - Collision' },
  { key: 'Fault', label: 'Fault', type: 'text', val: 'Policy Holder' },
  { key: 'Days_Policy_Accident', label: 'Days to Accident', type: 'text', val: '15 to 30' },
  { key: 'PoliceReportFiled', label: 'Police Report', type: 'text', val: 'No' }
];

const Dashboard = () => {
  const [formData, setFormData] = useState(
    FORM_FIELDS.reduce((acc, f) => ({ ...acc, [f.key]: f.val }), {})
  );
  
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [chatLog, setChatLog] = useState([
    { type: 'bot', text: 'Hello! I am your AI Fraud Detection Assistant. Test the predictor or ask me how the model works.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatLog]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const predict = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setPrediction(null);
    try {
      const res = await axios.post('http://localhost:3000/api/predict', formData);
      setPrediction(res.data);
      const isFraud = res.data.prob >= 0.15;
      const pct = Math.round(res.data.prob * 100);
      const msg = isFraud 
        ? `🔥 HIGH RISK: Prediction is FRAUD with ${pct}% probability.` 
        : `✅ LOW RISK: Prediction is LEGITIMATE with ${pct}% probability.`;
      
      setChatLog(prev => [...prev, { type: 'user', text: '*Ran prediction form*' }, { type: isFraud ? 'bot-fraud' : 'bot-safe', text: msg }]);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const sendChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const txt = chatInput;
    setChatLog(prev => [...prev, { type: 'user', text: txt }]);
    setChatInput('');
    setIsTyping(true);
    try {
      const res = await axios.post('http://localhost:3000/api/chat', { query: txt });
      setChatLog(prev => [...prev, { type: 'bot', text: res.data.response }]);
    } catch (err) {
      setChatLog(prev => [...prev, { type: 'bot', text: 'Sorry, my server is unreachable right now.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickAsk = async (text) => {
    setChatLog(prev => [...prev, { type: 'user', text }]);
    setIsTyping(true);
    try {
      const res = await axios.post('http://localhost:3000/api/chat', { query: text });
      setChatLog(prev => [...prev, { type: 'bot', text: res.data.response }]);
    } catch (err) {
      setChatLog(prev => [...prev, { type: 'bot', text: 'Sorry, my server is unreachable right now.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const loadRisk = (type) => {
    let vals = {};
    if (type === 'high') {
      vals = { Month: 'Jan', WeekOfMonth: 1, DayOfWeek: 'Monday', Make: 'Chevrolet', AccidentArea: 'Urban', DayOfWeekClaimed: 'Monday', MonthClaimed: 'Jan', WeekOfMonthClaimed: 1, Sex: 'Male', MaritalStatus: 'Single', Age: 35, Fault: 'Policy Holder', PolicyType: 'Sedan - Collision', VehicleCategory: 'Sedan', VehiclePrice: '20000 to 29000', Deductible: 400, DriverRating: 2, Days_Policy_Accident: '15 to 30', Days_Policy_Claim: '15 to 30', PastNumberOfClaims: '2 to 4', AgeOfVehicle: '3 years', AgeOfPolicyHolder: '31 to 35', PoliceReportFiled: 'No', WitnessPresent: 'No', AgentType: 'External', NumberOfSuppliments: 'none', AddressChange_Claim: 'no change', NumberOfCars: '1 vehicle', Year: 1994, BasePolicy: 'Collision' };
    } else {
      vals = { Month: 'Dec', WeekOfMonth: 1, DayOfWeek: 'Friday', Make: 'Honda', AccidentArea: 'Urban', DayOfWeekClaimed: 'Monday', MonthClaimed: 'Jan', WeekOfMonthClaimed: 1, Sex: 'Male', MaritalStatus: 'Single', Age: 28, Fault: 'Policy Holder', PolicyType: 'Sport - Collision', VehicleCategory: 'Sport', VehiclePrice: 'more than 69000', Deductible: 400, DriverRating: 4, Days_Policy_Accident: 'more than 30', Days_Policy_Claim: 'more than 30', PastNumberOfClaims: 'none', AgeOfVehicle: '3 years', AgeOfPolicyHolder: '26 to 30', PoliceReportFiled: 'No', WitnessPresent: 'No', AgentType: 'External', NumberOfSuppliments: 'none', AddressChange_Claim: 'no change', NumberOfCars: '1 vehicle', Year: 1994, BasePolicy: 'Collision' };
    }
    setFormData(vals);
    setChatLog(prev => [...prev, { type: 'user', text: `*Loaded ${type} risk preset*` }, { type: 'bot', text: 'Values mapped strictly to model parameters. Click Predict!' }]);
  };

  return (
    <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
      
      {/* Left: Chatbot */}
      <div className="glass-card" style={{ flex: 1, height: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '20px', background: 'var(--glass-overlay)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Bot size={24} color="var(--accent)" />
          <h3 style={{ margin: 0 }}>AI Assistant</h3>
        </div>
        
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {chatLog.map((msg, i) => (
            <div key={i} style={{
              alignSelf: msg.type === 'user' ? 'flex-end' : 'flex-start',
              background: msg.type === 'user' ? 'var(--accent)' : (msg.type === 'bot-fraud' ? 'rgba(239, 68, 68, 0.2)' : msg.type === 'bot-safe' ? 'rgba(16, 185, 129, 0.2)' : 'var(--glass-overlay)'),
              border: msg.type.includes('bot') ? '1px solid var(--border)' : 'none',
              color: msg.type === 'user' ? 'var(--btn-text)' : 'var(--text-main)',
              padding: '12px 16px',
              borderRadius: '12px',
              borderBottomRightRadius: msg.type === 'user' ? '4px' : '12px',
              borderBottomLeftRadius: msg.type.includes('bot') ? '4px' : '12px',
              maxWidth: '85%',
              lineHeight: '1.5'
            }}>
              {msg.type === 'bot-fraud' && <AlertTriangle size={16} color="var(--danger)" style={{ marginBottom: '-3px', marginRight: '6px' }} />}
              {msg.type === 'bot-safe' && <CheckCircle size={16} color="var(--success)" style={{ marginBottom: '-3px', marginRight: '6px' }} />}
              <span dangerouslySetInnerHTML={{ __html: msg.text }}></span>
            </div>
          ))}
          {isTyping && (
            <div style={{
              alignSelf: 'flex-start',
              background: 'var(--glass-overlay)',
              border: '1px solid var(--border)',
              color: 'var(--text-main)',
              padding: '12px 16px',
              borderRadius: '12px',
              borderBottomLeftRadius: '4px',
              maxWidth: '85%',
              lineHeight: '1.5',
              fontStyle: 'italic',
              opacity: 0.7
            }}>
              typing...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
        
        <div style={{ padding: '10px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: '10px', overflowX: 'auto', whiteSpace: 'nowrap' }}>
           <button onClick={() => loadRisk('high')} style={{ background: 'rgba(239, 68, 68, 0.2)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.5)', padding: '6px 12px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', whiteSpace: 'nowrap' }}>🚨 High Risk Claim</button>
           <button onClick={() => loadRisk('low')} style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--success)', border: '1px solid rgba(16, 185, 129, 0.5)', padding: '6px 12px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', whiteSpace: 'nowrap' }}>✅ Low Risk Claim</button>
           <button onClick={() => quickAsk('What are the top fraud indicators?')} style={{ background: 'rgba(56, 189, 248, 0.2)', color: 'var(--accent)', border: '1px solid rgba(56, 189, 248, 0.5)', padding: '6px 12px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', whiteSpace: 'nowrap' }}>📊 Top Indicators</button>
           <button onClick={() => quickAsk('What is SMOTE?')} style={{ background: 'rgba(56, 189, 248, 0.2)', color: 'var(--accent)', border: '1px solid rgba(56, 189, 248, 0.5)', padding: '6px 12px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', whiteSpace: 'nowrap' }}>🤔 Explain SMOTE</button>
           <button onClick={() => quickAsk('Tell me about XGBoost')} style={{ background: 'rgba(56, 189, 248, 0.2)', color: 'var(--accent)', border: '1px solid rgba(56, 189, 248, 0.5)', padding: '6px 12px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', whiteSpace: 'nowrap' }}>🤖 XGBoost Model</button>
        </div>

        <form onSubmit={sendChat} style={{ display: 'flex', padding: '16px', borderTop: '1px solid var(--border)' }}>
          <input 
            type="text" 
            value={chatInput} 
            onChange={e => setChatInput(e.target.value)} 
            placeholder="Ask about the ML model..." 
            style={{ flex: 1, borderRadius: '8px 0 0 8px', borderRight: 'none' }}
          />
          <button type="submit" className="btn-primary" style={{ borderRadius: '0 8px 8px 0', padding: '10px 20px' }}>
            <Send size={18} />
          </button>
        </form>
      </div>

      {/* Right: Predictor */}
      <div className="glass-card" style={{ width: '450px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px', background: 'var(--glass-overlay)', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Search size={20} color="var(--accent)" /> Live Predictor
          </h3>
        </div>
        
        <div style={{ padding: '20px', overflowY: 'auto', maxHeight: '500px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            {FORM_FIELDS.map(f => (
              <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{f.label}</label>
                <input 
                  type={f.type} 
                  name={f.key} 
                  value={formData[f.key]} 
                  onChange={handleChange} 
                  style={{ fontSize: '14px' }}
                />
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '20px', borderTop: '1px solid var(--border)' }}>
          <button onClick={predict} className="btn-primary" style={{ width: '100%', fontSize: '16px', display: 'flex', justifyContent: 'center', gap: '8px' }}>
            {loading ? 'Predicting...' : 'Predict Fraud Score'}
          </button>
        </div>

        {prediction && (
          <div className="animate-fade-in" style={{ padding: '20px', borderTop: '1px solid var(--border)', background: prediction.prob >= 0.15 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
               <h4 style={{ color: prediction.prob >= 0.15 ? 'var(--danger)' : 'var(--success)' }}>
                  {prediction.prob >= 0.15 ? 'FRAUD DETECTED' : 'LEGITIMATE CLAIM'}
               </h4>
               <span style={{ fontSize: '24px', fontWeight: 900 }}>{Math.round(prediction.prob * 100)}%</span>
             </div>
             
             <div style={{ height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
               <div style={{ width: `${Math.round(prediction.prob * 100)}%`, height: '100%', background: prediction.prob >= 0.15 ? 'var(--danger)' : 'var(--success)', transition: '0.5s' }}></div>
             </div>
             <p style={{ marginTop: '10px', fontSize: '12px', color: 'var(--text-muted)' }}>
               Based on {prediction.samples} matched records in the training dataset.
             </p>
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;
