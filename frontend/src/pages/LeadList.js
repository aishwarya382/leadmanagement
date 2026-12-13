import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { leadApi } from '../api';
import { useAuth } from '../context/AuthContext';

const STATUSES = ['NEW', 'CONTACTED', 'INTERESTED', 'APPLICATION_STARTED', 'FOLLOW_UP', 'CONVERTED', 'LOST', 'DROPPED'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
const PAGE_SIZE = 10;

export default function LeadList() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'MANAGER';
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [counselorFilter, setCounselorFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const loadLeads = () => {
    setLoading(true);
    leadApi.getAll()
      .then(res => setLeads(res.data || []))
      .catch(() => setLeads([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete lead "${name}"?`)) return;
    await leadApi.delete(id);
    loadLeads();
  };

  const handleExport = async () => {
    const res = await leadApi.exportCsv();
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'leads.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return leads
      .filter(l => {
        if (q && !(
          (l.studentName || '').toLowerCase().includes(q) ||
          (l.email || '').toLowerCase().includes(q) ||
          (l.phone || '').toLowerCase().includes(q)
        )) return false;
        if (statusFilter && l.status !== statusFilter) return false;
        if (priorityFilter && l.priority !== priorityFilter) return false;
        if (courseFilter && !(l.course || '').toLowerCase().includes(courseFilter.toLowerCase())) return false;
        if (counselorFilter && !(l.assignedTo || '').toLowerCase().includes(counselorFilter.toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => {
        const da = new Date(a.createdAt || 0).getTime();
        const db = new Date(b.createdAt || 0).getTime();
        return sortOrder === 'desc' ? db - da : da - db;
      });
  }, [leads, search, statusFilter, priorityFilter, courseFilter, counselorFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <div style={styles.header}>
        <h2 style={styles.heading}>Leads ({filtered.length})</h2>
        <div style={styles.actions}>
          <button onClick={handleExport} style={styles.btnSecondary}>Export Excel (CSV)</button>
          <Link to="/leads/new" className="crm-btn-primary">+ Add Lead</Link>
        </div>
      </div>

      <div style={styles.filters}>
        <input style={styles.input} placeholder="Search name, email, phone..." value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }} />
        <select style={styles.input} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select style={styles.input} value={priorityFilter} onChange={e => { setPriorityFilter(e.target.value); setPage(1); }}>
          <option value="">All Priorities</option>
          {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <input style={styles.input} placeholder="Filter course..." value={courseFilter}
          onChange={e => { setCourseFilter(e.target.value); setPage(1); }} />
        {isAdmin && (
          <input style={styles.input} placeholder="Filter counselor..." value={counselorFilter}
            onChange={e => { setCounselorFilter(e.target.value); setPage(1); }} />
        )}
        <select style={styles.input} value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      <div style={styles.card}>
        {loading ? (
          <div style={styles.empty}>Loading leads...</div>
        ) : paged.length === 0 ? (
          <div style={styles.empty}>No leads found.</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Contact</th>
                <th style={styles.th}>Course</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Priority</th>
                <th style={styles.th}>Counselor</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.map(l => (
                <tr key={l.id} style={styles.tr}>
                  <td style={styles.td}>
                    <Link to={`/leads/${l.id}`} style={styles.link}>{l.studentName}</Link>
                  </td>
                  <td style={styles.td}>{l.email}<br /><small style={{ color: '#64748b' }}>{l.phone}</small></td>
                  <td style={styles.td}>{l.course || '-'}</td>
                  <td style={styles.td}><span style={styles.badge}>{l.status}</span></td>
                  <td style={styles.td}><span style={styles.priorityBadge}>{l.priority || 'MEDIUM'}</span></td>
                  <td style={styles.td}>{l.assignedTo || 'Unassigned'}</td>
                  <td style={styles.td}>
                    <Link to={`/leads/${l.id}/edit`} style={styles.actionLink}>Edit</Link>
                    {isAdmin && (
                      <button onClick={() => handleDelete(l.id, l.studentName)} style={styles.deleteBtn}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {totalPages > 1 && (
          <div style={styles.pagination}>
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={styles.pageBtn}>Prev</button>
            <span style={{ fontSize: 13, color: '#64748b' }}>Page {page} of {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} style={styles.pageBtn}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  heading: { margin: 0, fontSize: 22, fontWeight: 700, color: '#0f172a' },
  actions: { display: 'flex', gap: 10 },
  btnSecondary: { background: '#fff', border: '1px solid #cbd5e1', borderRadius: 6, padding: '8px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', color: '#0f172a' },
  filters: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 16 },
  input: { padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 13, background: '#fff' },
  card: { background: '#fff', borderRadius: 10, boxShadow: '0 1px 4px rgba(15,23,42,0.06)', overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th: { textAlign: 'left', padding: '12px 14px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 600 },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '12px 14px', verticalAlign: 'middle' },
  link: { color: '#2563eb', fontWeight: 600, textDecoration: 'none' },
  badge: { background: '#eff6ff', color: '#1d4ed8', padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600 },
  priorityBadge: { background: '#fef3c7', color: '#92400e', padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600 },
  actionLink: { color: '#2563eb', marginRight: 10, textDecoration: 'none', fontWeight: 500 },
  deleteBtn: { background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer', fontWeight: 500, fontSize: 13 },
  empty: { padding: 40, textAlign: 'center', color: '#94a3b8' },
  pagination: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, padding: 14, borderTop: '1px solid #f1f5f9' },
  pageBtn: { padding: '6px 12px', border: '1px solid #cbd5e1', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 13 },
};
