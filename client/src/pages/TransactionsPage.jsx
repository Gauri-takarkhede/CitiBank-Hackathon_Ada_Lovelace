import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, Filter, TrendingDown, CheckCircle, XCircle, MapPin, Calendar } from 'lucide-react';

const INR = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

const CATEGORY_ICONS = {
  'Food & Beverage': '☕', 'Groceries': '🛒', 'Entertainment': '🎬',
  'Food Delivery': '🛵', 'Health': '💊', 'Shopping': '🛍️',
  'Travel': '✈️', 'Dining': '🍽️', 'Health & Fitness': '💪',
  'Transport': '⛽', 'Utilities': '⚡', 'Other': '💳'
};

export default function TransactionsPage() {
  const { API } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | necessary | unnecessary
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => { fetchTxns(); }, []);

  const fetchTxns = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/plaid/transactions');
      setTransactions(data.transactions || []);
    } catch { } finally { setLoading(false); }
  };

  const filtered = transactions
    .filter(t => {
      const matchSearch = t.name?.toLowerCase().includes(search.toLowerCase()) ||
        t.category?.[0]?.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === 'all' ? true : filter === 'necessary' ? t.necessary : !t.necessary;
      return matchSearch && matchFilter;
    })
    .sort((a, b) => sortBy === 'amount' ? b.amount - a.amount : new Date(b.date) - new Date(a.date));

  const totalShown = filtered.reduce((s, t) => s + t.amount, 0);
  const unnecessaryShown = filtered.filter(t => !t.necessary).reduce((s, t) => s + t.amount, 0);

  return (
    <div style={{ maxWidth: 1000 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Transactions</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Last 30 days · AI-flagged for necessity · {transactions.length} transactions
        </p>
      </div>

      {/* Summary strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Spend', value: INR(totalShown), color: 'var(--text-primary)' },
          { label: 'Unnecessary', value: INR(unnecessaryShown), color: 'var(--accent-danger)' },
          { label: 'Could Save', value: INR(unnecessaryShown * 0.7), color: 'var(--accent-primary)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
            <span style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 700, color }}>{value}</span>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="input-field" placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', 'necessary', 'unnecessary'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '10px 16px', borderRadius: 8, border: '1px solid',
              borderColor: filter === f ? 'var(--accent-primary)' : 'var(--border)',
              background: filter === f ? 'rgba(0,212,170,0.1)' : 'transparent',
              color: filter === f ? 'var(--accent-primary)' : 'var(--text-secondary)',
              fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'DM Sans',
              textTransform: 'capitalize'
            }}>
              {f === 'all' ? '📋 All' : f === 'necessary' ? '✅ Necessary' : '⚠️ Avoidable'}
            </button>
          ))}
        </div>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input-field" style={{ width: 'auto' }}>
          <option value="date">Sort: Latest</option>
          <option value="amount">Sort: Amount</option>
        </select>
      </div>

      {/* Transactions list */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
            <div className="loader" />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
            <TrendingDown size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
            <p>No transactions found</p>
          </div>
        ) : (
          filtered.map((txn, i) => {
            const catIcon = CATEGORY_ICONS[txn.category?.[0]] || '💳';
            const isLast = i === filtered.length - 1;
            return (
              <div key={txn.transaction_id || i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 16,
                padding: '16px 20px',
                borderBottom: isLast ? 'none' : '1px solid var(--border)',
                transition: 'background 0.15s',
                cursor: 'default'
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {/* Icon */}
                <div style={{
                  width: 42, height: 42, borderRadius: 10,
                  background: txn.necessary ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.08)',
                  border: `1px solid ${txn.necessary ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.15)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, flexShrink: 0
                }}>
                  {catIcon}
                </div>

                {/* Main info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{txn.name}</div>
                    <div style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700, flexShrink: 0, marginLeft: 16 }}>
                      {INR(txn.amount)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={11} /> {txn.date}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{txn.category?.[0]}</span>
                    {txn.location?.address && txn.location.address !== 'Online' && (
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={11} /> {txn.location.address}
                      </span>
                    )}
                  </div>

                  {/* Necessity reason */}
                  <div style={{
                    marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 6,
                    padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                    background: txn.necessary ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
                    color: txn.necessary ? 'var(--accent-success)' : 'var(--accent-danger)',
                    border: `1px solid ${txn.necessary ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)'}`,
                  }}>
                    {txn.necessary
                      ? <><CheckCircle size={11} /> {txn.necessityReason}</>
                      : <><XCircle size={11} /> {txn.necessityReason}</>
                    }
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer insight */}
      {!loading && filtered.length > 0 && unnecessaryShown > 0 && (
        <div style={{
          marginTop: 16, padding: '14px 20px',
          background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: 12, fontSize: 14, color: 'var(--text-secondary)',
          display: 'flex', alignItems: 'center', gap: 12
        }}>
          <span style={{ fontSize: 20 }}>💡</span>
          <span>
            If you had avoided the {filtered.filter(t => !t.necessary).length} unnecessary transactions shown above ({INR(unnecessaryShown)}),
            you could have reached your savings goal <strong style={{ color: 'var(--accent-primary)' }}>
              {Math.ceil(unnecessaryShown / ((parseInt(filter === 'all' ? totalShown : 0) / 30) || 1))} days faster
            </strong>.
          </span>
        </div>
      )}
    </div>
  );
}
