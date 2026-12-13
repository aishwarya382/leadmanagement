import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', fullName: '', email: '', role: 'COUNSELLOR' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (isSignUp) {
        await authApi.register(form);
        const res = await authApi.login({ username: form.username, password: form.password });
        login(res.data);
        navigate('/dashboard');
      } else {
        const res = await authApi.login({ username: form.username, password: form.password });
        login(res.data);
        navigate('/dashboard');
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data || err?.message;
      setError(msg || (isSignUp ? 'Registration failed. Please check your details.' : 'Invalid username or password'));
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🎓 Admission CRM</h2>
        <p style={styles.subtitle}>{isSignUp ? 'Create a new account' : 'Sign in to your account'}</p>
        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}
        <form onSubmit={handleSubmit}>
          {isSignUp && (
            <>
              <input style={styles.input} placeholder="Full Name" value={form.fullName}
                onChange={e => setForm({ ...form, fullName: e.target.value })} required />
              <input style={styles.input} type="email" placeholder="Email" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required />
            </>
          )}
          <input style={styles.input} placeholder="Username" value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })} required />
          <input style={styles.input} type="password" placeholder="Password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} required />
          {isSignUp && (
            <select style={styles.input} value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="COUNSELLOR">Counsellor</option>
              <option value="ADMIN">Admin</option>
            </select>
          )}
          <button type="submit" style={styles.btn}>{isSignUp ? 'Sign Up' : 'Login'}</button>
        </form>
        <p style={styles.toggle}>
          {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
          <span style={styles.link} onClick={() => { setIsSignUp(!isSignUp); setError(''); setSuccess(''); }}>
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </span>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e8eaf6' },
  card: { background: '#fff', padding: '40px', borderRadius: '8px', boxShadow: '0 2px 16px rgba(0,0,0,0.1)', width: '360px' },
  title: { textAlign: 'center', color: '#1a237e', marginBottom: '4px' },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: '24px', fontSize: '14px' },
  input: { width: '100%', padding: '10px', marginBottom: '14px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px', boxSizing: 'border-box' },
  btn: { width: '100%', padding: '12px', background: '#1a237e', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '15px', cursor: 'pointer' },
  error: { background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '4px', marginBottom: '14px', fontSize: '13px' },
  success: { background: '#e8f5e9', color: '#2e7d32', padding: '10px', borderRadius: '4px', marginBottom: '14px', fontSize: '13px' },
  toggle: { textAlign: 'center', marginTop: '16px', fontSize: '13px', color: '#666' },
  link: { color: '#1a237e', cursor: 'pointer', fontWeight: 'bold' },
};
