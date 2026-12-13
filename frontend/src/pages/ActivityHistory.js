import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { leadApi } from '../api';

export default function ActivityHistory() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leadApi.getAll()
      .then(res => setLeads((res.data || []).slice(0, 20)))
      .catch(() => setLeads([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 style={{ margin: '0 0 16px', fontSize: 22, fontWeight: 700 }}>Activity History</h2>
      <div style={{ background: '#fff', borderRadius: 10, padding: 18, boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}>
        {loading ? <p style={{ color: '#64748b' }}>Loading activity history...</p> : leads.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: 24 }}>No recent activity.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {leads.map(l => (
              <li key={l.id} style={{ padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13, display: 'flex', justifyContent: 'space-between' }}>
                <span>
                  <Link to={`/leads/${l.id}`} style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>{l.studentName}</Link>
                  {' '}— Status: <strong>{l.status}</strong>
                </span>
                <span style={{ color: '#64748b' }}>{l.updatedAt ? l.updatedAt.replace('T', ' ').slice(0, 16) : ''}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
