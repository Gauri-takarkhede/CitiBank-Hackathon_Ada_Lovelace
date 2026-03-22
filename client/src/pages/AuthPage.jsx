import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, Eye, EyeOff, TrendingUp, Shield, Brain } from 'lucide-react';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        await register(form.name, form.email, form.password);
      }
      navigate(isLogin ? '/dashboard' : '/onboarding');
    } catch { } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: TrendingUp, text: 'AI-powered financial insights' },
    { icon: Shield, text: 'Plaid-secured bank integration' },
    { icon: Brain, text: 'Smart spending analysis' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Left panel */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 48, background: 'linear-gradient(135deg, rgba(0,212,170,0.08), rgba(14,165,233,0.05))',
        borderRight: '1px solid var(--border)',
        flexDirection: 'column', gap: 40
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={24} color="#000" fill="#000" />
            </div>
            <span style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800 }}>
              Fin<span style={{ color: 'var(--accent-primary)' }}>Wise</span>
            </span>
          </div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 40, fontWeight: 800, lineHeight: 1.2, marginBottom: 16 }}>
            Your money,<br />
            <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              smarter.
            </span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 17, lineHeight: 1.6, maxWidth: 380 }}>
            AI-powered financial management that learns your habits, tracks your goals, and alerts you before you overspend.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', maxWidth: 380 }}>
          {features.map(({ icon: Icon, text }) => (
            <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(0,212,170,0.12)', border: '1px solid rgba(0,212,170,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={16} color="var(--accent-primary)" />
              </div>
              <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{text}</span>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 32, width: '100%', maxWidth: 380 }}>
          {[['₹2.4L', 'Avg savings tracked'], ['94%', 'Goal success rate'], ['15min', 'Setup time']].map(([val, lab]) => (
            <div key={lab}>
              <div style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 700, color: 'var(--accent-primary)' }}>{val}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{lab}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ width: 480, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 48 }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          <h2 style={{ fontFamily: 'Syne', fontSize: 26, fontWeight: 700, marginBottom: 8 }}>
            {isLogin ? 'Welcome back' : 'Create account'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 32 }}>
            {isLogin ? 'Sign in to your FinWise account' : 'Start your financial journey today'}
          </p>

          <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {!isLogin && (
              <div>
                <label className="label">Full Name</label>
                <input className="input-field" placeholder="Arjun Sharma" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
            )}
            <div>
              <label className="label">Email</label>
              <input className="input-field" type="email" placeholder="arjun@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="label">Password</label>
              <div style={{ position: 'relative' }}>
                <input className="input-field" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: 8, width: '100%', padding: '14px', fontSize: 15 }}>
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--text-secondary)' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => setIsLogin(!isLogin)} style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
              {isLogin ? 'Sign up free' : 'Sign in'}
            </button>
          </div>

          <div style={{ marginTop: 28, padding: 16, background: 'rgba(0,212,170,0.05)', border: '1px solid rgba(0,212,170,0.15)', borderRadius: 10 }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
              🔒 Demo mode — works without real API keys. All data is simulated for hackathon evaluation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
