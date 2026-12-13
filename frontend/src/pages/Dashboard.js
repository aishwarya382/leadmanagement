import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { leadApi } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
  Legend, ResponsiveContainer, LineChart, Line, CartesianGrid
} from 'recharts';

const STATUS_COLORS = {
  NEW: '#2563eb', CONTACTED: '#7c3aed', INTERESTED: '#0d9488',
  APPLICATION_STARTED: '#0284c7', FOLLOW_UP: '#ea580c',
  CONVERTED: '#16a34a', NOT_INTERESTED: '#dc2626',
  DROPPED: '#64748b', LOST: '#94a3b8'
};
const CATEGORY_COLORS = { HOT: '#dc2626', WARM: '#f59e0b', COLD: '#2563eb' };

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    leadApi.getDashboard()
      .then(res => setData(res.data))
      .catch(err => {
        const msg = err.response?.data?.message || err.response?.statusText || err.message;
        setError(`Failed to load dashboard: ${msg}`);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return (
    <div style={styles.page}>
      <div style={styles.skeletonGrid}>
        {[1,2,3,4,5,6,7,8].map(i => <div key={i} style={styles.skeleton} />)}
      </div>
    </div>
  );

  if (error) return (
    <div style={styles.page}>
      <div style={styles.errorBox}>
        <span style={{ fontSize: 32 }}>⚠️</span>
        <p style={{ color: '#dc2626', margin: '8px 0' }}>{error}</p>
        <button onClick={load} style={styles.btn}>Retry</button>
      </div>
    </div>
  );

  if (!data || data.totalLeads === 0) return (
    <div style={styles.page}>
      <div style={styles.emptyBox}>
        <span style={{ fontSize: 48 }}>📋</span>
        <h3 style={{ margin: '12px 0 4px', color: '#0f172a' }}>No leads yet</h3>
        <p style={{ color: '#64748b', marginBottom: 16 }}>Start by adding your first admission lead</p>
        <Link to="/leads/new" style={styles.btnLink}>+ Add New Lead</Link>
      </div>
    </div>
  );

  // Build chart data from exact backend field names
  const statusChartData = Object.entries(data.byStatus || {})
    .map(([name, value]) => ({ name, value }));

  const categoryChartData = Object.entries(data.byCategory || {})
    .map(([name, value]) => ({ name, value }));

  const sourceChartData = Object.entries(data.bySource || {})
    .map(([name, value]) => ({ name, value }));

  const monthlyChartData = Object.entries(data.monthlyLeads || {})
    .map(([month, count]) => ({ month, count }));

  const counselorData = Object.entries(data.counselorPerformance || {})
    .map(([name, m]) => ({ name, total: m.total, converted: m.converted }));

  const isAdminOrManager = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  return (
    <div style={styles.page}>
      <div style={styles.topBar}>
        <h2 style={styles.heading}>Dashboard</h2>
        <Link to="/leads/new" style={styles.btnLink}>+ New Lead</Link>
      </div>

      {/* KPI Cards */}
      <div style={styles.kpiGrid}>
        <KpiCard label="Total Leads"       value={data.totalLeads}        color="#2563eb" icon="👥" />
        <KpiCard label="New"               value={data.newLeads}           color="#0284c7" icon="🆕" />
        <KpiCard label="Contacted"         value={data.contactedLeads}     color="#7c3aed" icon="📞" />
        <KpiCard label="Interested"        value={data.interestedLeads}    color="#0d9488" icon="⭐" />
        <KpiCard label="Converted"         value={data.convertedLeads}     color="#16a34a" icon="✅" />
        <KpiCard label="Lost / Dropped"    value={data.lostLeads}          color="#dc2626" icon="❌" danger />
        <KpiCard label="Pending Follow-ups" value={data.pendingFollowUps}  color="#ea580c" icon="🔔" />
        <KpiCard label="Today's Appointments" value={data.todaysAppointments} color="#0d9488" icon="📅" />
      </div>

      {/* Charts Row 1 */}
      <div style={styles.chartsGrid}>
        <ChartCard title="Leads by Status">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={statusChartData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[4,4,0,0]}>
                {statusChartData.map(entry => (
                  <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#64748b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Leads by Category">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={categoryChartData} dataKey="value" nameKey="name"
                cx="50%" cy="50%" innerRadius={50} outerRadius={80} label>
                {categoryChartData.map(entry => (
                  <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#64748b'} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Leads by Source">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={sourceChartData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#7c3aed" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div style={styles.chartsGrid}>
        <ChartCard title="Monthly Lead Trend">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyChartData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {isAdminOrManager && counselorData.length > 0 && (
          <ChartCard title="Counsellor Performance">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={counselorData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#2563eb" radius={[4,4,0,0]} name="Total" />
                <Bar dataKey="converted" fill="#16a34a" radius={[4,4,0,0]} name="Converted" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>

      {/* Tables Row */}
      <div style={styles.tablesGrid}>
        <TableCard title="Recent Leads" emptyMsg="No recent leads">
          {(data.recentLeads || []).length > 0 && (
            <table style={styles.table}>
              <thead>
                <tr>
                  <Th>Student</Th><Th>Course</Th><Th>Status</Th><Th>Category</Th>
                </tr>
              </thead>
              <tbody>
                {data.recentLeads.map(l => (
                  <tr key={l.id} style={styles.tr}>
                    <td style={styles.td}>
                      <Link to={`/leads/${l.id}`} style={styles.tableLink}>{l.studentName}</Link>
                    </td>
                    <td style={styles.td}>{l.course || '—'}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, background: STATUS_COLORS[l.status] || '#64748b' }}>
                        {l.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, background: CATEGORY_COLORS[l.category] || '#64748b' }}>
                        {l.category}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </TableCard>

        <TableCard title="Today's Follow-ups" emptyMsg="No follow-ups today">
          {(data.todaysFollowUps || []).length > 0 && (
            <table style={styles.table}>
              <thead>
                <tr><Th>Student</Th><Th>Phone</Th><Th>Assigned To</Th></tr>
              </thead>
              <tbody>
                {data.todaysFollowUps.map(l => (
                  <tr key={l.id} style={styles.tr}>
                    <td style={styles.td}>
                      <Link to={`/leads/${l.id}`} style={styles.tableLink}>{l.studentName}</Link>
                    </td>
                    <td style={styles.td}>{l.phone}</td>
                    <td style={styles.td}>{l.assignedTo || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </TableCard>

        <TableCard title="Upcoming Appointments" emptyMsg="No upcoming appointments">
          {(data.upcomingAppointments || []).length > 0 && (
            <table style={styles.table}>
              <thead>
                <tr><Th>Student</Th><Th>Follow-up Date</Th><Th>Status</Th></tr>
              </thead>
              <tbody>
                {data.upcomingAppointments.map(l => (
                  <tr key={l.id} style={styles.tr}>
                    <td style={styles.td}>
                      <Link to={`/leads/${l.id}`} style={styles.tableLink}>{l.studentName}</Link>
                    </td>
                    <td style={styles.td}>
                      {l.followUpDate ? l.followUpDate.replace('T', ' ').slice(0, 16) : '—'}
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, background: STATUS_COLORS[l.status] || '#64748b' }}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </TableCard>

        <TableCard title="Recently Converted" emptyMsg="No conversions yet">
          {(data.recentlyConverted || []).length > 0 && (
            <table style={styles.table}>
              <thead>
                <tr><Th>Student</Th><Th>Course</Th><Th>Assigned To</Th></tr>
              </thead>
              <tbody>
                {data.recentlyConverted.map(l => (
                  <tr key={l.id} style={styles.tr}>
                    <td style={styles.td}>
                      <Link to={`/leads/${l.id}`} style={styles.tableLink}>{l.studentName}</Link>
                    </td>
                    <td style={styles.td}>{l.course || '—'}</td>
                    <td style={styles.td}>{l.assignedTo || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </TableCard>
      </div>
    </div>
  );
}

function KpiCard({ label, value, color, icon, danger }) {
  return (
    <div style={{ ...styles.kpiCard, borderTop: `4px solid ${color}`, background: danger ? '#fef2f2' : '#fff' }}>
      <div style={styles.kpiTop}>
        <span style={styles.kpiIcon}>{icon}</span>
        <span style={{ ...styles.kpiValue, color: danger ? '#dc2626' : '#0f172a' }}>{value ?? 0}</span>
      </div>
      <div style={styles.kpiLabel}>{label}</div>
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <div style={styles.card}>
      <h3 style={styles.cardTitle}>{title}</h3>
      {children}
    </div>
  );
}

function TableCard({ title, children, emptyMsg }) {
  return (
    <div style={styles.card}>
      <h3 style={styles.cardTitle}>{title}</h3>
      {children || <div style={styles.emptyText}>{emptyMsg}</div>}
    </div>
  );
}

function Th({ children }) {
  return <th style={styles.th}>{children}</th>;
}

const styles = {
  page: { padding: '24px' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  heading: { margin: 0, fontSize: 22, fontWeight: 700, color: '#0f172a' },
  btnLink: { padding: '8px 18px', background: '#2563eb', color: '#fff', borderRadius: 6, textDecoration: 'none', fontSize: 14, fontWeight: 600 },
  btn: { padding: '8px 18px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14 },
  skeletonGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 },
  skeleton: { height: 84, borderRadius: 10, background: '#e2e8f0', animation: 'pulse 1.5s infinite' },
  errorBox: { background: '#fff', borderRadius: 10, padding: 48, textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  emptyBox: { background: '#fff', borderRadius: 10, padding: 48, textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  kpiGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16, marginBottom: 24 },
  kpiCard: { borderRadius: 10, padding: '14px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  kpiTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  kpiIcon: { fontSize: 20 },
  kpiValue: { fontSize: 28, fontWeight: 700 },
  kpiLabel: { fontSize: 12, color: '#64748b', fontWeight: 500 },
  chartsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 24 },
  tablesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 },
  card: { background: '#fff', borderRadius: 10, padding: 18, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle: { margin: '0 0 14px', fontSize: 14, fontWeight: 600, color: '#0f172a' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th: { textAlign: 'left', padding: '8px 10px', borderBottom: '2px solid #e2e8f0', color: '#64748b', fontWeight: 600, fontSize: 12 },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '8px 10px', color: '#334155' },
  tableLink: { color: '#2563eb', fontWeight: 600, textDecoration: 'none' },
  badge: { padding: '2px 8px', borderRadius: 10, color: '#fff', fontSize: 11, fontWeight: 600 },
  emptyText: { color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: '20px 0' },
};
