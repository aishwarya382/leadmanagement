import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { leadApi } from '../api';

const STATUSES = ['NEW', 'CONTACTED', 'INTERESTED', 'FOLLOW_UP', 'CONVERTED', 'DROPPED'];
const STATUS_COLORS = {
  NEW: '#1565c0', CONTACTED: '#6a1b9a', INTERESTED: '#2e7d32',
  FOLLOW_UP: '#e65100', CONVERTED: '#1b5e20', DROPPED: '#757575'
};

export default function Pipeline() {
  const [leads, setLeads] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    leadApi.getAll().then(res => setLeads(res.data)).catch(() => {});
  }, []);

  const grouped = STATUSES.reduce((acc, s) => {
    acc[s] = leads.filter(l => l.status === s);
    return acc;
  }, {});

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Admission Pipeline</h2>
      <div style={styles.board}>
        {STATUSES.map(status => (
          <div key={status} style={styles.column}>
            <div style={{ ...styles.columnHeader, background: STATUS_COLORS[status] }}>
              {status} <span style={styles.count}>{grouped[status].length}</span>
            </div>
            <div style={styles.cards}>
              {grouped[status].map(lead => (
                <div key={lead.id} style={styles.card} onClick={() => navigate(`/leads/${lead.id}`)}>
                  <div style={styles.cardName}>{lead.studentName}</div>
                  <div style={styles.cardInfo}>{lead.course || 'No course'}</div>
                  <div style={styles.cardInfo}>{lead.phone}</div>
                  <div style={{ ...styles.catBadge, background: lead.category === 'HOT' ? '#b71c1c' : lead.category === 'WARM' ? '#e65100' : '#1565c0' }}>
                    {lead.category}
                  </div>
                </div>
              ))}
              {grouped[status].length === 0 && <div style={styles.empty}>No leads</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '24px' },
  heading: { color: '#1a237e', marginBottom: '20px' },
  board: { display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '16px' },
  column: { minWidth: '200px', flex: '0 0 200px', background: '#f5f5f5', borderRadius: '8px', overflow: 'hidden' },
  columnHeader: { padding: '10px 14px', color: '#fff', fontWeight: '600', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  count: { background: 'rgba(255,255,255,0.3)', borderRadius: '10px', padding: '1px 8px', fontSize: '12px' },
  cards: { padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px', minHeight: '100px' },
  card: { background: '#fff', padding: '12px', borderRadius: '6px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', cursor: 'pointer' },
  cardName: { fontWeight: '600', fontSize: '13px', color: '#333', marginBottom: '4px' },
  cardInfo: { fontSize: '12px', color: '#777', marginBottom: '2px' },
  catBadge: { display: 'inline-block', marginTop: '6px', padding: '2px 8px', borderRadius: '10px', color: '#fff', fontSize: '11px', fontWeight: '600' },
  empty: { fontSize: '12px', color: '#bbb', textAlign: 'center', padding: '16px' },
};
