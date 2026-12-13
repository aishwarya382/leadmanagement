import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { leadApi } from '../api';

export default function FollowUps() {
  const [leads, setLeads] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leadApi.getAll()
      .then(res => setLeads((res.data || []).filter(l => l.followUpDate || l.status === 'FOLLOW_UP')))
      .catch(() => setLeads([]))
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const filtered = leads.filter(l => {
    const d = l.followUpDate ? l.followUpDate.slice(0, 10) : '';
    if (filter === 'TODAY') return d === today;
    if (filter === 'OVERDUE') return d && d < today;
    if (filter === 'UPCOMING') return d && d > today;
    return true;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Follow-ups</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          {['ALL', 'TODAY', 'OVERDUE', 'UPCOMING'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #cbd5e1', background: filter === f ? '#2563eb' : '#fff', color: filter === f ? '#fff' : '#0f172a', cursor: 'pointer', fontSize: 13 }}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <div style={{ background: '#fff', borderRadius: 10, padding: 18, boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}>
        {loading ? <p style={{ color: '#64748b' }}>Loading follow-ups...</p> : filtered.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: 24 }}>No follow-ups found.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                <th style={{ padding: 10 }}>Student</th>
                <th style={{ padding: 10 }}>Status</th>
                <th style={{ padding: 10 }}>Follow-up Date</th>
                <th style={{ padding: 10 }}>Counselor</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(l => (
                <tr key={l.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: 10 }}><Link to={`/leads/${l.id}`} style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>{l.studentName}</Link></td>
                  <td style={{ padding: 10 }}>{l.status}</td>
                  <td style={{ padding: 10 }}>{l.followUpDate ? l.followUpDate.replace('T', ' ').slice(0, 16) : '-'}</td>
                  <td style={{ padding: 10 }}>{l.assignedTo || 'Unassigned'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
