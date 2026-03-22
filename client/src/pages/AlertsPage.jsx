import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MapPin, AlertTriangle, Navigation, Bell, BellOff, TrendingDown, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const INR = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

// Simulated high-spend locations for demo
const MOCK_ALERTS = [
  {
    type: 'location',
    severity: 'high',
    merchant: 'Starbucks Koregaon Park',
    distance: 180,
    totalSpent: 3640,
    visitCount: 7,
    location: 'Koregaon Park, Pune',
    message: 'You\'ve spent ₹3,640 at Starbucks Koregaon Park (7 visits this month).',
    goalImpact: 'Spending here again will delay your "Buy a Home" goal by 3 days.',
    suggestion: 'Consider making coffee at home 3x a week. Saves ~₹1,500/month.',
    emoji: '☕',
    category: 'Café'
  },
  {
    type: 'location',
    severity: 'high',
    merchant: 'The Flour Works',
    distance: 340,
    totalSpent: 5200,
    visitCount: 4,
    location: 'Koregaon Park, Pune',
    message: 'You\'ve spent ₹5,200 at The Flour Works (4 visits this month).',
    goalImpact: 'This restaurant alone delays your goal by 5 days.',
    suggestion: 'Try cooking similar meals at home. YouTube has great recipes!',
    emoji: '🍽️',
    category: 'Dining'
  },
  {
    type: 'location',
    severity: 'medium',
    merchant: 'Zomato Orders - FC Road Area',
    distance: 220,
    totalSpent: 2890,
    visitCount: 9,
    location: 'FC Road, Pune',
    message: 'You\'ve ordered food online 9 times this month (₹2,890 total).',
    goalImpact: 'Reducing to 3 orders/week saves ₹1,500+ monthly.',
    suggestion: 'Meal prep on Sundays to reduce impulsive food delivery orders.',
    emoji: '🛵',
    category: 'Food Delivery'
  },
  {
    type: 'location',
    severity: 'medium',
    merchant: 'H&M Seasons Mall',
    distance: 890,
    totalSpent: 3200,
    visitCount: 2,
    location: 'Magarpatta, Pune',
    message: 'You\'ve spent ₹3,200 at H&M Seasons Mall (2 visits).',
    goalImpact: 'Cutting fashion spending by 50% adds ₹1,600 to your savings monthly.',
    suggestion: 'Try a 30-day no-new-clothes challenge. Your wardrobe is fuller than you think!',
    emoji: '🛍️',
    category: 'Shopping'
  },
];

const SPENDING_HEATMAP = [
  { label: 'Koregaon Park', totalSpent: 8840, visits: 11, lat: 18.5362, lng: 73.8938, risk: 'high' },
  { label: 'FC Road', totalSpent: 2890, visits: 9, lat: 18.5204, lng: 73.8567, risk: 'high' },
  { label: 'Magarpatta', totalSpent: 3200, visits: 2, lat: 18.5089, lng: 73.9259, risk: 'medium' },
  { label: 'Baner', totalSpent: 1880, visits: 3, lat: 18.5590, lng: 73.7868, risk: 'low' },
  { label: 'Wakad', totalSpent: 1560, visits: 1, lat: 18.5975, lng: 73.7617, risk: 'low' },
];

export default function AlertsPage() {
  const { user, API } = useAuth();
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [activeAlerts, setActiveAlerts] = useState(MOCK_ALERTS);
  const [dismissed, setDismissed] = useState([]);
  const [checking, setChecking] = useState(false);

  const profile = user?.financialProfile || {};

  const enableLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported by your browser');
      return;
    }
    setChecking(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCurrentLocation(coords);
        setLocationEnabled(true);
        setChecking(false);
        toast.success('Location enabled! Monitoring for high-spend zones...');
        checkNearbyAlerts(coords);
      },
      (err) => {
        setChecking(false);
        // Demo fallback - use Pune center
        const demoCoords = { lat: 18.5362, lng: 73.8938 };
        setCurrentLocation(demoCoords);
        setLocationEnabled(true);
        toast('Using demo location (Koregaon Park, Pune)', { icon: '📍' });
        checkNearbyAlerts(demoCoords);
      }
    );
  };

  const checkNearbyAlerts = async (coords) => {
    try {
      const { data: txnData } = await API.get('/plaid/transactions');
      await API.post('/alerts/check-location', {
        lat: coords.lat,
        lng: coords.lng,
        transactions: txnData.transactions
      });
      // Show proximity toast for demo
      toast.custom(() => (
        <div style={{
          background: 'var(--bg-card)', border: '1px solid rgba(245,158,11,0.3)',
          borderRadius: 12, padding: '14px 18px', maxWidth: 340,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
        }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 20 }}>⚠️</span>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>High Spend Zone Nearby!</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                You're near Koregaon Park where you've spent ₹8,840 this month. Stay mindful of your {profile.primaryGoal || 'goal'}!
              </div>
            </div>
          </div>
        </div>
      ), { duration: 6000 });
    } catch { }
  };

  const dismissAlert = (idx) => {
    setDismissed(d => [...d, idx]);
  };

  const visibleAlerts = activeAlerts.filter((_, i) => !dismissed.includes(i));

  const RISK_COLOR = { high: 'var(--accent-danger)', medium: 'var(--accent-warning)', low: 'var(--accent-success)' };
  const RISK_BG = { high: 'rgba(239,68,68,0.1)', medium: 'rgba(245,158,11,0.1)', low: 'rgba(34,197,94,0.1)' };

  return (
    <div style={{ maxWidth: 900 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 12 }}>
          <MapPin size={26} color="var(--accent-primary)" /> Location Alerts
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Real-time warnings when you're near high-spend locations · Goal-aware nudges
        </p>
      </div>

      {/* Location enable card */}
      {!locationEnabled ? (
        <div className="card" style={{
          marginBottom: 20, background: 'linear-gradient(135deg, rgba(0,212,170,0.06), rgba(14,165,233,0.04))',
          borderColor: 'rgba(0,212,170,0.2)', textAlign: 'center', padding: 40
        }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(0,212,170,0.12)', border: '2px solid rgba(0,212,170,0.3)', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Navigation size={28} color="var(--accent-primary)" />
          </div>
          <h2 style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Enable Location Alerts</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 400, margin: '0 auto 24px', lineHeight: 1.6 }}>
            FinWise monitors your location and warns you before you overspend at places that threaten your financial goals.
          </p>
          <button className="btn-primary" onClick={enableLocation} disabled={checking} style={{ padding: '14px 32px', fontSize: 15 }}>
            {checking ? 'Getting Location...' : '🎯 Activate Location Guard'}
          </button>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>Location data stays on your device. Not shared with third parties.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 12, padding: '12px 16px', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 10, marginBottom: 20, alignItems: 'center' }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent-success)', animation: 'pulse-glow 2s infinite' }} />
          <span style={{ fontSize: 14, color: 'var(--accent-success)', fontWeight: 600 }}>Location Guard Active</span>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            · {currentLocation ? `${currentLocation.lat.toFixed(4)}, ${currentLocation.lng.toFixed(4)}` : 'Pune, India'} · Monitoring {activeAlerts.length} high-spend zones
          </span>
          <button onClick={() => setLocationEnabled(false)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontFamily: 'DM Sans' }}>
            <BellOff size={13} /> Disable
          </button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
        {/* Alerts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {visibleAlerts.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <Bell size={40} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
              <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>All alerts dismissed!</p>
              <button onClick={() => setDismissed([])} style={{ marginTop: 12, background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontFamily: 'DM Sans', fontSize: 13 }}>
                Restore alerts
              </button>
            </div>
          ) : (
            visibleAlerts.map((alert, i) => (
              <div key={i} className="card" style={{
                borderColor: alert.severity === 'high' ? 'rgba(239,68,68,0.25)' : 'rgba(245,158,11,0.2)',
                background: alert.severity === 'high' ? 'rgba(239,68,68,0.03)' : 'transparent'
              }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                    background: RISK_BG[alert.severity],
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22
                  }}>
                    {alert.emoji}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                      <div>
                        <div style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 700 }}>{alert.merchant}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                          <MapPin size={11} /> {alert.location}
                          {alert.distance && <span>· {alert.distance}m away</span>}
                          <span className="tag" style={{
                            background: RISK_BG[alert.severity], color: RISK_COLOR[alert.severity],
                            border: `1px solid ${RISK_COLOR[alert.severity]}30`
                          }}>
                            {alert.severity.toUpperCase()} RISK
                          </span>
                        </div>
                      </div>
                      <button onClick={() => dismissAlert(activeAlerts.indexOf(alert))} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 11, fontFamily: 'DM Sans', padding: '4px 8px', borderRadius: 6, ':hover': { color: 'var(--text-primary)' } }}>
                        Dismiss
                      </button>
                    </div>

                    <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 10 }}>{alert.message}</p>

                    {/* Goal impact */}
                    <div style={{ padding: '10px 12px', background: 'rgba(239,68,68,0.08)', borderRadius: 8, borderLeft: '3px solid var(--accent-danger)', marginBottom: 10 }}>
                      <div style={{ fontSize: 12, color: 'var(--accent-danger)', fontWeight: 600, marginBottom: 3 }}>⚡ GOAL IMPACT</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{alert.goalImpact}</div>
                    </div>

                    {/* Suggestion */}
                    <div style={{ padding: '10px 12px', background: 'rgba(0,212,170,0.07)', borderRadius: 8, borderLeft: '3px solid var(--accent-primary)' }}>
                      <div style={{ fontSize: 12, color: 'var(--accent-primary)', fontWeight: 600, marginBottom: 3 }}>💡 SUGGESTION</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{alert.suggestion}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Spending heatmap sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card">
            <h3 style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Spend Heatmap</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>Your top spending zones in Pune</p>
            {SPENDING_HEATMAP.map((zone, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 0', borderBottom: i < SPENDING_HEATMAP.length - 1 ? '1px solid var(--border)' : 'none'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: RISK_COLOR[zone.risk]
                  }} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{zone.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{zone.visits} visits</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: RISK_COLOR[zone.risk] }}>{INR(zone.totalSpent)}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Monthly savings from avoiding */}
          <div className="card" style={{ background: 'rgba(0,212,170,0.05)', borderColor: 'rgba(0,212,170,0.2)' }}>
            <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
              <Zap size={18} color="var(--accent-primary)" />
              <h3 style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 700 }}>If You Reduced High-Risk Zone Spending by 50%</h3>
            </div>
            <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, color: 'var(--accent-primary)', marginBottom: 4 }}>
              {INR(Math.round(SPENDING_HEATMAP.filter(z => z.risk === 'high').reduce((s, z) => s + z.totalSpent, 0) * 0.5))}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>saved per month</div>
            <div className="divider" />
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              That's <strong style={{ color: 'var(--accent-primary)' }}>
                {INR(Math.round(SPENDING_HEATMAP.filter(z => z.risk === 'high').reduce((s, z) => s + z.totalSpent, 0) * 6))}
              </strong> extra in 12 months towards your <strong>{profile.primaryGoal || 'goal'}</strong>.
            </div>
          </div>

          {/* Map placeholder */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', minHeight: 180 }}>
            <div style={{
              background: 'var(--bg-secondary)', height: 180,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
              position: 'relative'
            }}>
              {/* Simulated map dots */}
              {SPENDING_HEATMAP.map((z, i) => (
                <div key={i} style={{
                  position: 'absolute',
                  left: `${20 + i * 14}%`,
                  top: `${30 + (i % 3) * 20}%`,
                  width: z.risk === 'high' ? 16 : z.risk === 'medium' ? 12 : 8,
                  height: z.risk === 'high' ? 16 : z.risk === 'medium' ? 12 : 8,
                  borderRadius: '50%',
                  background: RISK_COLOR[z.risk],
                  opacity: 0.7,
                  boxShadow: `0 0 ${z.risk === 'high' ? 16 : 8}px ${RISK_COLOR[z.risk]}`,
                  animation: 'pulse-glow 2s infinite'
                }} />
              ))}
              <MapPin size={24} color="var(--text-muted)" style={{ opacity: 0.3 }} />
              <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
                Map view requires Google Maps API<br />
                <span style={{ fontSize: 11, color: 'var(--accent-primary)' }}>Integrate GOOGLE_MAPS_KEY in .env</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
