import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { leadApi } from '../api';

export default function Appointments() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leadApi.getAll()
      .then(res => setLeads((res.data || []).filter(l => l.followUpDate)))
      .catch(() => setLeads([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 style={{ margin: '0 0 16px', fontSize: 22, fontWeight: 700 }}>Appointments</h2>
      <div style={{ background: '#fff', borderRadius: 10, padding: 18, boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}>
        {loading ? <p style={{ color: '#64748b' }}>Loading appointments...</p> : leads.length === 0 ? (
          <p style={{ color: '#94a3b8', textAlign: 'center', padding: 24 }}>No scheduled appointments yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                <th style={{ padding: 10 }}>Applicant</th>
                <th style={{ padding: 10 }}>Date & Time</th>
                <th style={{ padding: 10 }}>Course</th>
                <th style={{ padding: 10 }}>Counselor</th>
              </tr>
            </thead>
            <tbody>
              {leads.map(l => (
                <tr key={l.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: 10 }}><Link to={`/leads/${l.id}`} style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>{l.studentName}</Link></td>
                  <td style={{ padding: 10 }}>{l.followUpDate.replace('T', ' ').slice(0, 16)}</td>
                  <td style={{ padding: 10 }}>{l.course || '-'}</td>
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
