import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { leadApi } from '../api';

const INITIAL = {
  studentName: '', email: '', phone: '', gender: '', dateOfBirth: '',
  qualification: '', preferredLocation: '', course: '', source: 'WEBSITE',
  category: 'COLD', priority: 'MEDIUM', assignedTo: '', notes: '', followUpDate: ''
};

export default function LeadForm() {
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState('');
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  useEffect(() => {
    if (isEdit) {
      leadApi.getById(id).then(res => {
        const d = res.data;
        setForm({
          studentName: d.studentName || '', email: d.email || '', phone: d.phone || '',
          gender: d.gender || '', dateOfBirth: d.dateOfBirth || '',
          qualification: d.qualification || '', preferredLocation: d.preferredLocation || '',
          course: d.course || '', source: d.source || 'WEBSITE',
          category: d.category || 'COLD', priority: d.priority || 'MEDIUM',
          assignedTo: d.assignedTo || '', notes: d.notes || '',
          followUpDate: d.followUpDate ? d.followUpDate.substring(0, 16) : ''
        });
      }).catch(() => {});
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        dateOfBirth: form.dateOfBirth || null,
        followUpDate: form.followUpDate || null
      };
      if (isEdit) await leadApi.update(id, payload);
      else await leadApi.create(payload);
      navigate('/leads');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save lead');
    }
  };

  const field = (label, key, type = 'text', options = null) => (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      {options ? (
        <select style={styles.input} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input style={styles.input} type={type} value={form[key]}
          onChange={e => setForm({ ...form, [key]: e.target.value })} />
      )}
    </div>
  );

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>{isEdit ? 'Edit Lead' : 'New Lead'}</h2>
      {error && <div style={styles.error}>{error}</div>}
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.grid}>
          {field('Student Name *', 'studentName')}
          {field('Email *', 'email', 'email')}
          {field('Phone *', 'phone')}
          {field('Course', 'course')}
          {field('Source', 'source', 'text', ['WEBSITE','PHONE','SOCIAL_MEDIA','ADVERTISEMENT','REFERRAL'])}
          {field('Category', 'category', 'text', ['HOT','WARM','COLD'])}
          {field('Assigned To (username)', 'assignedTo')}
          {field('Follow Up Date', 'followUpDate', 'datetime-local')}
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Notes</label>
          <textarea style={{ ...styles.input, height: '80px', resize: 'vertical' }}
            value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        </div>
        <div style={styles.actions}>
          <button type="button" onClick={() => navigate('/leads')} style={styles.cancelBtn}>Cancel</button>
          <button type="submit" style={styles.saveBtn}>{isEdit ? 'Update' : 'Create'} Lead</button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  container: { padding: '24px', maxWidth: '900px' },
  heading: { color: '#1a237e', marginBottom: '20px' },
  form: { background: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 6px rgba(0,0,0,0.08)' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '4px' },
  label: { fontSize: '13px', color: '#555', fontWeight: '500' },
  input: { padding: '9px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' },
  actions: { display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' },
  cancelBtn: { padding: '9px 20px', background: '#eee', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  saveBtn: { padding: '9px 24px', background: '#1a237e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  error: { background: '#ffebee', color: '#c62828', padding: '10px', borderRadius: '4px', marginBottom: '14px', fontSize: '13px' },
};
