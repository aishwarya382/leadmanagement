import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { leadApi } from '../api';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leadApi.getAll()
      .then(res => {
        const today = new Date().toISOString().slice(0, 10);
        const due = (res.data || []).filter(l => l.followUpDate && l.followUpDate.slice(0, 10) <= today);
        setItems(due);
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 style={{ margin: '0 0 16px', fontSize: 22, fontWeight: 700 }}>Notifications</h2>
      <div style={{ background: '#fff', borderRadius: 10, padding: 18, boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}>
        {loading ? <p style={{ color: '#64748b' }}>Loading notifications...</p> : items.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: 24 }}>You're all caught up! No due follow-ups.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {items.map(l => (
              <li key={l.id} style={{ padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 13 }}>
                🔔 Follow-up due for <Link to={`/leads/${l.id}`} style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>{l.studentName}</Link>
                {' '}({l.followUpDate.replace('T', ' ').slice(0, 16)})
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
