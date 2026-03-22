import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ChevronRight, ChevronLeft, Check, Zap } from 'lucide-react';

const STEPS = [
  {
    id: 'basics',
    title: 'Financial Basics',
    subtitle: 'Let\'s understand your current situation',
    fields: [
      { key: 'monthlyIncome', label: 'Monthly Income (₹)', type: 'number', placeholder: '75000' },
      { key: 'currentSavings', label: 'Current Total Savings (₹)', type: 'number', placeholder: '200000' },
      { key: 'monthlyExpenses', label: 'Avg Monthly Expenses (₹)', type: 'number', placeholder: '45000' },
      { key: 'emergencyFund', label: 'Emergency Fund (₹)', type: 'number', placeholder: '50000' },
    ]
  },
  {
    id: 'goals',
    title: 'Your Goals',
    subtitle: 'What are you working towards?',
    fields: [
      { key: 'primaryGoal', label: 'Primary Financial Goal', type: 'select', options: ['Buy a Home', 'Retire Early', 'Travel Fund', 'Emergency Fund', 'Child Education', 'Start a Business', 'Buy a Car', 'Wedding Fund', 'Debt Payoff'] },
      { key: 'savingsGoalAmount', label: 'Target Amount (₹)', type: 'number', placeholder: '500000' },
      { key: 'savingsGoalDeadline', label: 'Target Date', type: 'date' },
      { key: 'existingDebts', label: 'Total Existing Debts (₹)', type: 'number', placeholder: '0' },
    ]
  },
  {
    id: 'risk',
    title: 'Risk Profile',
    subtitle: 'How comfortable are you with investment risk?',
    type: 'risk'
  },
  {
    id: 'investments',
    title: 'Investment Preferences',
    subtitle: 'Which investment avenues interest you?',
    type: 'multiselect',
    key: 'investmentPreference',
    options: [
      '📈 Equity Mutual Funds', '🏛️ Fixed Deposits', '📊 Index Funds / ETFs',
      '🏠 Real Estate', '💛 Gold / SGBs', '📋 PPF / EPF',
      '🔐 NPS (Pension)', '💼 Direct Stocks', '🌿 ELSS (Tax Saving)',
      '🌐 International Funds', '₿ Crypto (Small %)', '📄 Bonds / Debt Funds'
    ]
  },
  {
    id: 'personal',
    title: 'Personal Details',
    subtitle: 'A few more details for better advice',
    fields: [
      { key: 'dependents', label: 'Number of Dependents', type: 'number', placeholder: '0' },
      { key: 'taxBracket', label: 'Tax Bracket', type: 'select', options: ['NIL (< ₹2.5L)', '5% (₹2.5L - ₹5L)', '20% (₹5L - ₹10L)', '30% (> ₹10L)'] },
    ],
    booleans: [
      { key: 'insuranceCoverage', label: 'Do you have health insurance?' },
    ]
  }
];

const RISK_OPTIONS = [
  { value: 'conservative', emoji: '🛡️', label: 'Conservative', desc: 'Capital preservation over growth. FDs, bonds, government securities.', color: '#22c55e' },
  { value: 'moderate', emoji: '⚖️', label: 'Moderate', desc: 'Balanced approach. Mix of equity and debt for steady growth.', color: '#f59e0b' },
  { value: 'aggressive', emoji: '🚀', label: 'Aggressive', desc: 'Maximum growth potential. Primarily equity, higher volatility.', color: '#ef4444' },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    monthlyIncome: '', currentSavings: '', monthlyExpenses: '', emergencyFund: '',
    primaryGoal: '', savingsGoalAmount: '', savingsGoalDeadline: '', existingDebts: '',
    riskAppetite: 'moderate', investmentPreference: [],
    dependents: '', taxBracket: '', insuranceCoverage: false
  });
  const [loading, setLoading] = useState(false);
  const { updateProfile } = useAuth();
  const navigate = useNavigate();

  const currentStep = STEPS[step];
  const progress = ((step + 1) / STEPS.length) * 100;

  const toggleInvestment = (opt) => {
    setForm(f => ({
      ...f,
      investmentPreference: f.investmentPreference.includes(opt)
        ? f.investmentPreference.filter(x => x !== opt)
        : [...f.investmentPreference, opt]
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await updateProfile(form);
      navigate('/dashboard');
    } catch { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 640 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={20} color="#000" fill="#000" />
            </div>
            <span style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800 }}>FinWise Setup</span>
          </div>
          
          {/* Progress */}
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 8 }}>
            {STEPS.map((s, i) => (
              <div key={s.id} style={{
                height: 4, flex: 1, maxWidth: 80, borderRadius: 4,
                background: i <= step ? 'var(--accent-primary)' : 'var(--border)',
                transition: 'background 0.4s ease'
              }} />
            ))}
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Step {step + 1} of {STEPS.length}</p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 40 }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 700, marginBottom: 6 }}>{currentStep.title}</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>{currentStep.subtitle}</p>

          {/* Standard fields */}
          {currentStep.fields && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {currentStep.fields.map(field => (
                <div key={field.key}>
                  <label className="label">{field.label}</label>
                  {field.type === 'select' ? (
                    <select className="input-field" value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })}>
                      <option value="">Select...</option>
                      {field.options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input className="input-field" type={field.type} placeholder={field.placeholder} value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} />
                  )}
                </div>
              ))}
              {currentStep.booleans?.map(b => (
                <div key={b.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{b.label}</span>
                  <button onClick={() => setForm({ ...form, [b.key]: !form[b.key] })} style={{
                    width: 48, height: 26, borderRadius: 13, border: 'none', cursor: 'pointer',
                    background: form[b.key] ? 'var(--accent-primary)' : 'var(--text-muted)',
                    position: 'relative', transition: 'background 0.3s'
                  }}>
                    <div style={{
                      position: 'absolute', width: 20, height: 20, borderRadius: '50%', background: '#000',
                      top: 3, left: form[b.key] ? 25 : 3, transition: 'left 0.3s'
                    }} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Risk selection */}
          {currentStep.type === 'risk' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {RISK_OPTIONS.map(opt => (
                <div key={opt.value} onClick={() => setForm({ ...form, riskAppetite: opt.value })} style={{
                  padding: '18px 20px', borderRadius: 12, cursor: 'pointer',
                  border: `2px solid ${form.riskAppetite === opt.value ? opt.color : 'var(--border)'}`,
                  background: form.riskAppetite === opt.value ? `${opt.color}12` : 'var(--bg-secondary)',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 16
                }}>
                  <div style={{ fontSize: 28 }}>{opt.emoji}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4, color: form.riskAppetite === opt.value ? opt.color : 'var(--text-primary)' }}>{opt.label}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{opt.desc}</div>
                  </div>
                  {form.riskAppetite === opt.value && <Check size={20} color={opt.color} />}
                </div>
              ))}
            </div>
          )}

          {/* Multi-select */}
          {currentStep.type === 'multiselect' && (
            <div>
              <div className="chip-select">
                {currentStep.options.map(opt => (
                  <div key={opt} className={`chip ${form.investmentPreference.includes(opt) ? 'selected' : ''}`} onClick={() => toggleInvestment(opt)}>
                    {opt}
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>Select all that apply</p>
            </div>
          )}

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 36 }}>
            <button className="btn-secondary" onClick={() => setStep(s => s - 1)} disabled={step === 0} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ChevronLeft size={16} /> Back
            </button>

            {step < STEPS.length - 1 ? (
              <button className="btn-primary" onClick={() => setStep(s => s + 1)} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button className="btn-primary" onClick={handleSubmit} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {loading ? 'Setting up...' : <>Launch Dashboard <Zap size={16} /></>}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
