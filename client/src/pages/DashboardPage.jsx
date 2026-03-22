// import { useState, useEffect } from 'react';
// import { useAuth, API } from '../context/AuthContext';
// import { TrendingUp, TrendingDown, Target, AlertTriangle, CreditCard, PiggyBank, Flame, Link } from 'lucide-react';
// import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
// import toast from 'react-hot-toast';

// const mockSpendingTrend = [
//   { month: 'Aug', income: 75000, expenses: 48000, savings: 27000 },
//   { month: 'Sep', income: 75000, expenses: 52000, savings: 23000 },
//   { month: 'Oct', income: 80000, expenses: 45000, savings: 35000 },
//   { month: 'Nov', income: 75000, expenses: 55000, savings: 20000 },
//   { month: 'Dec', income: 90000, expenses: 62000, savings: 28000 },
//   { month: 'Jan', income: 75000, expenses: 44000, savings: 31000 },
// ];

// const COLORS = ['#00d4aa', '#0ea5e9', '#a855f7', '#f59e0b', '#ef4444'];

// const INR = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

// export default function DashboardPage() {
//   const { user, API } = useAuth();
//   const profile = user?.financialProfile || {};
//   const [transactions, setTransactions] = useState([]);
//   const [loadingTxns, setLoadingTxns] = useState(false);
//   const [plaidLinked, setPlaidLinked] = useState(false);

//   useEffect(() => { fetchTransactions(); }, []);

//   const fetchTransactions = async () => {
//     setLoadingTxns(true);
//     try {
//       const { data } = await API.get('/plaid/transactions');
//       setTransactions(data.transactions || []);
//       setPlaidLinked(!data.demo);
//     } catch { } finally { setLoadingTxns(false); }
//   };

//   const linkPlaid = async () => {
//     toast('Plaid linking requires real API keys. Using demo data.', { icon: '🔗' });
//     setPlaidLinked(true);
//   };

//   const totalSpend = transactions.reduce((s, t) => s + t.amount, 0);
//   const unnecessarySpend = transactions.filter(t => !t.necessary).reduce((s, t) => s + t.amount, 0);
//   const necessarySpend = totalSpend - unnecessarySpend;

//   const savingsProgress = profile.savingsGoalAmount ? Math.min(100, (profile.currentSavings / profile.savingsGoalAmount) * 100) : 0;

//   const spendByCategory = transactions.reduce((acc, t) => {
//     const cat = t.category?.[0] || 'Other';
//     acc[cat] = (acc[cat] || 0) + t.amount;
//     return acc;
//   }, {});
//   const pieData = Object.entries(spendByCategory).slice(0, 5).map(([name, value]) => ({ name, value }));

//   const unnecessaryPct = totalSpend ? Math.round((unnecessarySpend / totalSpend) * 100) : 0;

//   const statCards = [
//     { label: 'Monthly Income', value: INR(profile.monthlyIncome), icon: TrendingUp, color: 'var(--accent-primary)', bg: 'rgba(0,212,170,0.1)', delta: '+2.3%' },
//     { label: 'Total Spend (30d)', value: INR(totalSpend), icon: CreditCard, color: 'var(--accent-secondary)', bg: 'rgba(14,165,233,0.1)', delta: `${unnecessaryPct}% avoidable` },
//     { label: 'Current Savings', value: INR(profile.currentSavings), icon: PiggyBank, color: 'var(--accent-purple)', bg: 'rgba(168,85,247,0.1)', delta: `${savingsProgress.toFixed(0)}% of goal` },
//     { label: 'Unnecessary Spend', value: INR(unnecessarySpend), icon: Flame, color: 'var(--accent-danger)', bg: 'rgba(239,68,68,0.1)', delta: 'This month' },
//   ];

//   const CustomTooltip = ({ active, payload, label }) => {
//     if (!active || !payload?.length) return null;
//     return (
//       <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', fontSize: 13 }}>
//         <p style={{ fontWeight: 600, marginBottom: 8 }}>{label}</p>
//         {payload.map(p => (
//           <p key={p.name} style={{ color: p.color }}>
//             {p.name.charAt(0).toUpperCase() + p.name.slice(1)}: {INR(p.value)}
//           </p>
//         ))}
//       </div>
//     );
//   };

//   return (
//     <div style={{ maxWidth: 1200 }}>
//       {/* Header */}
//       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
//         <div>
//           <h1 style={{ fontFamily: 'Syne', fontSize: 30, fontWeight: 800, marginBottom: 6 }}>
//             Good morning, {user?.name?.split(' ')[0]} 👋
//           </h1>
//           <p style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
//             Here's your financial snapshot for today
//           </p>
//         </div>
//         <button onClick={linkPlaid} style={{
//           display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
//           background: plaidLinked ? 'rgba(34,197,94,0.1)' : 'rgba(0,212,170,0.1)',
//           border: `1px solid ${plaidLinked ? 'rgba(34,197,94,0.3)' : 'var(--border-accent)'}`,
//           borderRadius: 10, cursor: 'pointer', color: plaidLinked ? 'var(--accent-success)' : 'var(--accent-primary)',
//           fontSize: 13, fontWeight: 600, fontFamily: 'DM Sans'
//         }}>
//           <Link size={14} />
//           {plaidLinked ? 'Bank Connected' : 'Connect Bank'}
//         </button>
//       </div>

//       {/* Stat cards */}
//       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
//         {statCards.map(({ label, value, icon: Icon, color, bg, delta }) => (
//           <div key={label} className="card" style={{ padding: '20px' }}>
//             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
//               <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
//               <div style={{ width: 34, height: 34, borderRadius: 8, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
//                 <Icon size={16} color={color} />
//               </div>
//             </div>
//             <div className="stat-number" style={{ marginBottom: 6 }}>{value}</div>
//             <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{delta}</div>
//           </div>
//         ))}
//       </div>

//       {/* Charts row */}
//       <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
//         {/* Spending trend */}
//         <div className="card">
//           <h3 style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Cash Flow Trend</h3>
//           <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Income vs expenses over 6 months</p>
//           <ResponsiveContainer width="100%" height={220}>
//             <AreaChart data={mockSpendingTrend}>
//               <defs>
//                 <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
//                   <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.15} />
//                   <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
//                 </linearGradient>
//                 <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
//                   <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
//                   <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
//                 </linearGradient>
//               </defs>
//               <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
//               <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
//               <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => '₹' + (v / 1000) + 'k'} />
//               <Tooltip content={<CustomTooltip />} />
//               <Area type="monotone" dataKey="income" stroke="#00d4aa" strokeWidth={2} fill="url(#colorIncome)" name="income" />
//               <Area type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} fill="url(#colorExpenses)" name="expenses" />
//             </AreaChart>
//           </ResponsiveContainer>
//         </div>

//         {/* Category pie */}
//         <div className="card">
//           <h3 style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Spend by Category</h3>
//           <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>This month's breakdown</p>
//           {pieData.length > 0 ? (
//             <>
//               <ResponsiveContainer width="100%" height={150}>
//                 <PieChart>
//                   <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
//                     {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
//                   </Pie>
//                 </PieChart>
//               </ResponsiveContainer>
//               <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
//                 {pieData.map((d, i) => (
//                   <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
//                     <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//                       <div style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i % COLORS.length] }} />
//                       <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.name}</span>
//                     </div>
//                     <span style={{ fontSize: 12, fontWeight: 600 }}>{INR(d.value)}</span>
//                   </div>
//                 ))}
//               </div>
//             </>
//           ) : <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: 13 }}>Loading data...</div>}
//         </div>
//       </div>

//       {/* Bottom row */}
//       <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
//         {/* Goal tracker */}
//         <div className="card">
//           <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
//             <div>
//               <h3 style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700 }}>Goal Progress</h3>
//               <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{profile.primaryGoal || 'Set your goal →'}</p>
//             </div>
//             <Target size={20} color="var(--accent-primary)" />
//           </div>
//           <div style={{ marginBottom: 12 }}>
//             <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
//               <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Current</span>
//               <span style={{ fontSize: 13, fontWeight: 600 }}>{INR(profile.currentSavings)}</span>
//             </div>
//             <div className="progress-bar">
//               <div className="progress-fill" style={{ width: `${savingsProgress}%` }} />
//             </div>
//             <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
//               <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{savingsProgress.toFixed(1)}% achieved</span>
//               <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Goal: {INR(profile.savingsGoalAmount)}</span>
//             </div>
//           </div>
//           {profile.savingsGoalDeadline && (
//             <div style={{ padding: '10px 14px', background: 'rgba(0,212,170,0.07)', borderRadius: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
//               🎯 Target: {new Date(profile.savingsGoalDeadline).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
//             </div>
//           )}
//         </div>

//         {/* Unnecessary spending alert */}
//         <div className="card" style={{ border: unnecessaryPct > 40 ? '1px solid rgba(239,68,68,0.3)' : '1px solid var(--border)', background: unnecessaryPct > 40 ? 'rgba(239,68,68,0.03)' : 'var(--bg-card)' }}>
//           <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
//             <div>
//               <h3 style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700 }}>Spend Analysis</h3>
//               <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>Necessary vs avoidable</p>
//             </div>
//             <AlertTriangle size={20} color={unnecessaryPct > 40 ? 'var(--accent-danger)' : 'var(--accent-warning)'} />
//           </div>
//           <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
//             <div style={{ flex: 1, padding: '12px', background: 'rgba(34,197,94,0.08)', borderRadius: 10, border: '1px solid rgba(34,197,94,0.15)' }}>
//               <div style={{ fontSize: 11, color: 'var(--accent-success)', fontWeight: 600, marginBottom: 4 }}>✓ NECESSARY</div>
//               <div style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 700 }}>{INR(necessarySpend)}</div>
//             </div>
//             <div style={{ flex: 1, padding: '12px', background: 'rgba(239,68,68,0.08)', borderRadius: 10, border: '1px solid rgba(239,68,68,0.15)' }}>
//               <div style={{ fontSize: 11, color: 'var(--accent-danger)', fontWeight: 600, marginBottom: 4 }}>✗ AVOIDABLE</div>
//               <div style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 700 }}>{INR(unnecessarySpend)}</div>
//             </div>
//           </div>
//           {unnecessaryPct > 30 && (
//             <div style={{ padding: '10px 14px', background: 'rgba(239,68,68,0.08)', borderRadius: 8, fontSize: 13, color: 'var(--accent-danger)', borderLeft: '3px solid var(--accent-danger)' }}>
//               ⚠️ {unnecessaryPct}% of your spending this month was avoidable. Saving it could accelerate your {profile.primaryGoal || 'goal'} by weeks!
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import { useAuth, API } from "../context/AuthContext";
import {
  TrendingUp,
  Target,
  AlertTriangle,
  CreditCard,
  PiggyBank,
  Flame,
  Link,
  RefreshCw,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { usePlaidLink } from "react-plaid-link";
import toast from "react-hot-toast";

const mockSpendingTrend = [
  { month: "Aug", income: 75000, expenses: 48000, savings: 27000 },
  { month: "Sep", income: 75000, expenses: 52000, savings: 23000 },
  { month: "Oct", income: 80000, expenses: 45000, savings: 35000 },
  { month: "Nov", income: 75000, expenses: 55000, savings: 20000 },
  { month: "Dec", income: 90000, expenses: 62000, savings: 28000 },
  { month: "Jan", income: 75000, expenses: 44000, savings: 31000 },
];

const COLORS = ["#00d4aa", "#0ea5e9", "#a855f7", "#f59e0b", "#ef4444"];
const INR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

// ── Plaid Link Button ─────────────────────────────────────────────────────────
function PlaidLinkButton({ onSuccess, style, isLinked }) {
  const [linkToken, setLinkToken] = useState(null);
  const [fetchingToken, setFetchingToken] = useState(false);
  const [isDemo, setIsDemo] = useState(false);

  // STEP 1: Call /api/plaid/create-link-token on mount
  useEffect(() => {
    const getLinkToken = async () => {
      setFetchingToken(true);
      try {
        console.log("Calling /api/plaid/create-link-token...");
        const { data } = await API.post("/plaid/create-link-token");
        console.log("Link token response:", data);

        if (data.demo) {
          setIsDemo(true);
          setLinkToken("demo");
        } else {
          setLinkToken(data.link_token);
        }
      } catch (err) {
        console.error("Failed to get Plaid link token:", err);
        setIsDemo(true);
        setLinkToken("demo");
      } finally {
        setFetchingToken(false);
      }
    };
    getLinkToken();
  }, []);

  // STEP 2: Plaid Link SDK with the token
  const { open, ready } = usePlaidLink({
    token: isDemo ? null : linkToken || null,
    onSuccess: async (public_token, metadata) => {
      // STEP 3: Exchange public_token for access_token
      try {
        toast.loading("Connecting your bank...", { id: "plaid" });
        console.log("Exchanging public token:", public_token);
        await API.post("/plaid/exchange-token", { public_token });
        toast.success("Bank connected successfully!", { id: "plaid" });
        onSuccess?.();
      } catch (err) {
        console.error("Token exchange error:", err);
        toast.error("Failed to connect bank. Check server logs.", {
          id: "plaid",
        });
      }
    },
    onExit: (err) => {
      if (err) {
        console.error("Plaid exit error:", err);
        toast.error("Bank connection cancelled.");
      }
    },
  });

  const handleClick = () => {
    if (isDemo) {
      toast(
        "🔗 Demo Mode: Add PLAID_CLIENT_ID & PLAID_SECRET to server/.env for real bank linking.\n\nSandbox test: username=user_good, password=pass_good",
        {
          duration: 6000,
          style: { maxWidth: 400 },
        },
      );
      onSuccess?.(); // Refresh so demo transactions load
      return;
    }
    if (ready && linkToken) {
      open(); // Opens Plaid Link modal
    } else {
      toast.error("Plaid not ready yet. Please wait...");
    }
  };

  return (
    <button onClick={handleClick} disabled={fetchingToken} style={style}>
      {fetchingToken ? (
        <RefreshCw size={14} style={{ animation: "spin 1s linear infinite" }} />
      ) : (
        <Link size={14} />
      )}
      {isLinked
        ? "Bank Connected"
        : fetchingToken
          ? "Initialising..."
          : "Connect Bank"}
    </button>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user } = useAuth();
  const profile = user?.financialProfile || {};
  const [transactions, setTransactions] = useState([]);
  const [loadingTxns, setLoadingTxns] = useState(false);
  const [plaidLinked, setPlaidLinked] = useState(false);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setLoadingTxns(true);
    try {
      const { data } = await API.get("/plaid/transactions");
      setTransactions(data.transactions || []);
      setPlaidLinked(!data.demo);
    } catch {
    } finally {
      setLoadingTxns(false);
    }
  };

  const totalSpend = transactions.reduce((s, t) => s + t.amount, 0);
  const unnecessarySpend = transactions
    .filter((t) => !t.necessary)
    .reduce((s, t) => s + t.amount, 0);
  const necessarySpend = totalSpend - unnecessarySpend;
  const savingsProgress = profile.savingsGoalAmount
    ? Math.min(100, (profile.currentSavings / profile.savingsGoalAmount) * 100)
    : 0;
  const unnecessaryPct = totalSpend
    ? Math.round((unnecessarySpend / totalSpend) * 100)
    : 0;

  const spendByCategory = transactions.reduce((acc, t) => {
    const cat = t.category?.[0] || "Other";
    acc[cat] = (acc[cat] || 0) + t.amount;
    return acc;
  }, {});
  const pieData = Object.entries(spendByCategory)
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  const statCards = [
    {
      label: "Monthly Income",
      value: INR(profile.monthlyIncome),
      icon: TrendingUp,
      color: "var(--accent-primary)",
      bg: "rgba(0,212,170,0.1)",
      delta: "From onboarding",
    },
    {
      label: "Total Spend (30d)",
      value: INR(totalSpend),
      icon: CreditCard,
      color: "var(--accent-secondary)",
      bg: "rgba(14,165,233,0.1)",
      delta: `${unnecessaryPct}% avoidable`,
    },
    {
      label: "Current Savings",
      value: INR(profile.currentSavings),
      icon: PiggyBank,
      color: "var(--accent-purple)",
      bg: "rgba(168,85,247,0.1)",
      delta: `${savingsProgress.toFixed(0)}% of goal`,
    },
    {
      label: "Unnecessary Spend",
      value: INR(unnecessarySpend),
      icon: Flame,
      color: "var(--accent-danger)",
      bg: "rgba(239,68,68,0.1)",
      delta: "This month",
    },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: 10,
          padding: "12px 16px",
          fontSize: 13,
        }}
      >
        <p style={{ fontWeight: 600, marginBottom: 8 }}>{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }}>
            {p.name.charAt(0).toUpperCase() + p.name.slice(1)}: {INR(p.value)}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div style={{ maxWidth: 1200 }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 32,
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "Syne",
              fontSize: 30,
              fontWeight: 800,
              marginBottom: 6,
            }}
          >
            Good morning, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 15 }}>
            Here's your financial snapshot for today
          </p>
        </div>

        {/* ── Real Plaid Link Button ── */}
        <PlaidLinkButton
          isLinked={plaidLinked}
          onSuccess={fetchTransactions}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 18px",
            background: plaidLinked
              ? "rgba(34,197,94,0.1)"
              : "rgba(0,212,170,0.1)",
            border: `1px solid ${plaidLinked ? "rgba(34,197,94,0.3)" : "var(--border-accent)"}`,
            borderRadius: 10,
            cursor: "pointer",
            color: plaidLinked
              ? "var(--accent-success)"
              : "var(--accent-primary)",
            fontSize: 13,
            fontWeight: 600,
            fontFamily: "DM Sans",
          }}
        />
      </div>

      {/* Stat cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 16,
          marginBottom: 24,
        }}
      >
        {statCards.map(({ label, value, icon: Icon, color, bg, delta }) => (
          <div key={label} className="card" style={{ padding: "20px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 16,
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                {label}
              </span>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  background: bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon size={16} color={color} />
              </div>
            </div>
            <div className="stat-number" style={{ marginBottom: 6 }}>
              {value}
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
              {delta}
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <div className="card">
          <h3
            style={{
              fontFamily: "Syne",
              fontSize: 16,
              fontWeight: 700,
              marginBottom: 4,
            }}
          >
            Cash Flow Trend
          </h3>
          <p
            style={{
              fontSize: 12,
              color: "var(--text-muted)",
              marginBottom: 20,
            }}
          >
            Income vs expenses over 6 months
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={mockSpendingTrend}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.04)"
              />
              <XAxis
                dataKey="month"
                tick={{ fill: "#64748b", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#64748b", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => "₹" + v / 1000 + "k"}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="income"
                stroke="#00d4aa"
                strokeWidth={2}
                fill="url(#colorIncome)"
                name="income"
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke="#ef4444"
                strokeWidth={2}
                fill="url(#colorExpenses)"
                name="expenses"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3
            style={{
              fontFamily: "Syne",
              fontSize: 16,
              fontWeight: 700,
              marginBottom: 4,
            }}
          >
            Spend by Category
          </h3>
          <p
            style={{
              fontSize: 12,
              color: "var(--text-muted)",
              marginBottom: 16,
            }}
          >
            This month's breakdown
          </p>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {pieData.map((d, i) => (
                  <div
                    key={d.name}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 2,
                          background: COLORS[i % COLORS.length],
                        }}
                      />
                      <span
                        style={{ fontSize: 12, color: "var(--text-secondary)" }}
                      >
                        {d.name}
                      </span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>
                      {INR(d.value)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div
              style={{
                textAlign: "center",
                color: "var(--text-muted)",
                padding: "40px 0",
                fontSize: 13,
              }}
            >
              {loadingTxns ? "Loading..." : "No transaction data"}
            </div>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 20,
            }}
          >
            <div>
              <h3 style={{ fontFamily: "Syne", fontSize: 16, fontWeight: 700 }}>
                Goal Progress
              </h3>
              <p
                style={{
                  fontSize: 12,
                  color: "var(--text-secondary)",
                  marginTop: 2,
                }}
              >
                {profile.primaryGoal || "Set your goal →"}
              </p>
            </div>
            <Target size={20} color="var(--accent-primary)" />
          </div>
          <div style={{ marginBottom: 12 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                Current
              </span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>
                {INR(profile.currentSavings)}
              </span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${savingsProgress}%` }}
              />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 8,
              }}
            >
              <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                {savingsProgress.toFixed(1)}% achieved
              </span>
              <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                Goal: {INR(profile.savingsGoalAmount)}
              </span>
            </div>
          </div>
          {profile.savingsGoalDeadline && (
            <div
              style={{
                padding: "10px 14px",
                background: "rgba(0,212,170,0.07)",
                borderRadius: 8,
                fontSize: 13,
                color: "var(--text-secondary)",
              }}
            >
              🎯 Target:{" "}
              {new Date(profile.savingsGoalDeadline).toLocaleDateString(
                "en-IN",
                { month: "long", year: "numeric" },
              )}
            </div>
          )}
        </div>

        <div
          className="card"
          style={{
            border:
              unnecessaryPct > 40
                ? "1px solid rgba(239,68,68,0.3)"
                : "1px solid var(--border)",
            background:
              unnecessaryPct > 40 ? "rgba(239,68,68,0.03)" : "var(--bg-card)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <div>
              <h3 style={{ fontFamily: "Syne", fontSize: 16, fontWeight: 700 }}>
                Spend Analysis
              </h3>
              <p
                style={{
                  fontSize: 12,
                  color: "var(--text-secondary)",
                  marginTop: 2,
                }}
              >
                Necessary vs avoidable
              </p>
            </div>
            <AlertTriangle
              size={20}
              color={
                unnecessaryPct > 40
                  ? "var(--accent-danger)"
                  : "var(--accent-warning)"
              }
            />
          </div>
          <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
            <div
              style={{
                flex: 1,
                padding: "12px",
                background: "rgba(34,197,94,0.08)",
                borderRadius: 10,
                border: "1px solid rgba(34,197,94,0.15)",
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: "var(--accent-success)",
                  fontWeight: 600,
                  marginBottom: 4,
                }}
              >
                ✓ NECESSARY
              </div>
              <div
                style={{ fontFamily: "Syne", fontSize: 20, fontWeight: 700 }}
              >
                {INR(necessarySpend)}
              </div>
            </div>
            <div
              style={{
                flex: 1,
                padding: "12px",
                background: "rgba(239,68,68,0.08)",
                borderRadius: 10,
                border: "1px solid rgba(239,68,68,0.15)",
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: "var(--accent-danger)",
                  fontWeight: 600,
                  marginBottom: 4,
                }}
              >
                ✗ AVOIDABLE
              </div>
              <div
                style={{ fontFamily: "Syne", fontSize: 20, fontWeight: 700 }}
              >
                {INR(unnecessarySpend)}
              </div>
            </div>
          </div>
          {unnecessaryPct > 30 && (
            <div
              style={{
                padding: "10px 14px",
                background: "rgba(239,68,68,0.08)",
                borderRadius: 8,
                fontSize: 13,
                color: "var(--accent-danger)",
                borderLeft: "3px solid var(--accent-danger)",
              }}
            >
              ⚠️ {unnecessaryPct}% of your spending this month was avoidable.
              Saving it could accelerate your {profile.primaryGoal || "goal"} by
              weeks!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
