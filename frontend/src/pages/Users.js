import { useEffect, useState } from 'react';
import { authApi } from '../api';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ username: '', password: '', fullName: '', email: '', role: 'COUNSELLOR' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () => authApi.getUsers().then(res => setUsers(res.data)).catch(() => {});

  useEffect(() => { load(); }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await authApi.register(form);
      setSuccess('User created successfully');
      setForm({ username: '', password: '', fullName: '', email: '', role: 'COUNSELLOR' });
      load();
    } catch (err) {
      setError(err.response?.data || 'Failed to create user');
    }
  };

  const handleToggle = async (id) => {
    await authApi.toggleUser(id);
    load();
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>User Management</h2>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Add New User</h3>
          {error && <div style={styles.error}>{error}</div>}
          {success && <div style={styles.success}>{success}</div>}
          <form onSubmit={handleRegister}>
            {[['Full Name', 'fullName'], ['Username', 'username'], ['Email', 'email']].map(([label, key]) => (
              <div key={key} style={styles.field}>
                <label style={styles.label}>{label}</label>
                <input style={styles.input} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} required />
              </div>
            ))}
            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <input style={styles.input} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Role</label>
              <select style={styles.input} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="COUNSELLOR">COUNSELLOR</option>
                <option value="MANAGER">MANAGER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <button type="submit" style={styles.saveBtn}>Create User</button>
          </form>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>All Users</h3>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['Name', 'Username', 'Email', 'Role', 'Status', 'Action'].map(h =>
                  <th key={h} style={styles.th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={styles.tr}>
                  <td style={styles.td}>{u.fullName}</td>
                  <td style={styles.td}>{u.username}</td>
                  <td style={styles.td}>{u.email}</td>
                  <td style={styles.td}><span style={styles.roleBadge}>{u.role}</span></td>
                  <td style={styles.td}>
                    <span style={{ color: u.active ? '#2e7d32' : '#c62828', fontWeight: '600', fontSize: '12px' }}>
                      {u.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button onClick={() => handleToggle(u.id)}
                      style={{ ...styles.toggleBtn, background: u.active ? '#c62828' : '#2e7d32' }}>
                      {u.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '24px' },
  heading: { color: '#1a237e', marginBottom: '20px' },
  grid: { display: 'grid', gridTemplateColumns: '360px 1fr', gap: '16px' },
  card: { background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 6px rgba(0,0,0,0.08)' },
  cardTitle: { fontSize: '15px', color: '#1a237e', marginBottom: '16px', marginTop: 0 },
  field: { marginBottom: '12px' },
  label: { display: 'block', fontSize: '13px', color: '#555', marginBottom: '4px' },
  input: { width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box' },
  saveBtn: { padding: '9px 20px', background: '#1a237e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', width: '100%' },
  error: { background: '#ffebee', color: '#c62828', padding: '8px', borderRadius: '4px', marginBottom: '12px', fontSize: '13px' },
  success: { background: '#e8f5e9', color: '#2e7d32', padding: '8px', borderRadius: '4px', marginBottom: '12px', fontSize: '13px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#e8eaf6' },
  th: { padding: '10px 12px', textAlign: 'left', fontSize: '13px', color: '#333' },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '10px 12px', fontSize: '13px', color: '#444' },
  roleBadge: { background: '#e8eaf6', color: '#1a237e', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: '600' },
  toggleBtn: { padding: '4px 10px', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '12px' },
};
