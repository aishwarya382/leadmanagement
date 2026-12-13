import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { leadApi, documentApi } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [lead, setLead] = useState(null);
  const [followUps, setFollowUps] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [followUpForm, setFollowUpForm] = useState({ remarks: '', statusAfterFollowUp: '' });
  const [docFile, setDocFile] = useState(null);
  const [docType, setDocType] = useState('MARKSHEET');
  const [statusForm, setStatusForm] = useState({ status: '', notes: '' });

  const load = async () => {
    const [l, f, d] = await Promise.all([
      leadApi.getById(id),
      leadApi.getFollowUps(id),
      documentApi.getByLead(id),
    ]);
    setLead(l.data);
    setFollowUps(f.data);
    setDocuments(d.data);
    setStatusForm({ status: l.data.status, notes: l.data.notes || '' });
  };

  useEffect(() => { load(); }, [id]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    await leadApi.updateStatus(id, statusForm);
    load();
  };

  const handleFollowUp = async (e) => {
    e.preventDefault();
    await leadApi.addFollowUp({ leadId: Number(id), ...followUpForm });
    setFollowUpForm({ remarks: '', statusAfterFollowUp: '' });
    load();
  };

  const handleDocUpload = async (e) => {
    e.preventDefault();
    if (!docFile) return;
    const fd = new FormData();
    fd.append('file', docFile);
    fd.append('leadId', id);
    fd.append('documentType', docType);
    await documentApi.upload(fd);
    setDocFile(null);
    load();
  };

  const handleDocDelete = async (docId) => {
    if (!window.confirm('Delete document?')) return;
    await documentApi.delete(docId);
    load();
  };

  if (!lead) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.heading}>{lead.studentName}</h2>
        <button onClick={() => navigate(`/leads/${id}/edit`)} style={styles.editBtn}>Edit Lead</button>
      </div>

      <div style={styles.grid}>
        <InfoCard lead={lead} />

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Update Status</h3>
          <form onSubmit={handleStatusUpdate}>
            <select style={styles.input} value={statusForm.status} onChange={e => setStatusForm({ ...statusForm, status: e.target.value })}>
              {['NEW','CONTACTED','INTERESTED','NOT_INTERESTED','FOLLOW_UP','CONVERTED','DROPPED'].map(s =>
                <option key={s} value={s}>{s}</option>)}
            </select>
            <textarea style={{ ...styles.input, height: '60px', marginTop: '8px' }}
              placeholder="Notes..." value={statusForm.notes}
              onChange={e => setStatusForm({ ...statusForm, notes: e.target.value })} />
            <button type="submit" style={styles.saveBtn}>Update</button>
          </form>
        </div>
      </div>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Add Follow-Up</h3>
          <form onSubmit={handleFollowUp}>
            <textarea style={{ ...styles.input, height: '70px' }} placeholder="Remarks..."
              value={followUpForm.remarks} onChange={e => setFollowUpForm({ ...followUpForm, remarks: e.target.value })} required />
            <select style={{ ...styles.input, marginTop: '8px' }} value={followUpForm.statusAfterFollowUp}
              onChange={e => setFollowUpForm({ ...followUpForm, statusAfterFollowUp: e.target.value })}>
              <option value="">-- Update Status (optional) --</option>
              {['NEW','CONTACTED','INTERESTED','NOT_INTERESTED','FOLLOW_UP','CONVERTED','DROPPED'].map(s =>
                <option key={s} value={s}>{s}</option>)}
            </select>
            <button type="submit" style={styles.saveBtn}>Add Follow-Up</button>
          </form>
          <div style={{ marginTop: '16px' }}>
            {followUps.map(f => (
              <div key={f.id} style={styles.followUpItem}>
                <div style={styles.followUpRemarks}>{f.remarks}</div>
                <div style={styles.followUpMeta}>
                  By {f.conductedBy} • {new Date(f.followUpDate).toLocaleString()}
                  {f.statusAfterFollowUp && <span style={styles.statusTag}> → {f.statusAfterFollowUp}</span>}
                </div>
              </div>
            ))}
            {followUps.length === 0 && <div style={styles.empty}>No follow-ups yet.</div>}
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Documents</h3>
          <form onSubmit={handleDocUpload} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
            <select style={styles.input} value={docType} onChange={e => setDocType(e.target.value)}>
              {['MARKSHEET','ID_PROOF','PHOTO','CERTIFICATE','OTHER'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <input type="file" onChange={e => setDocFile(e.target.files[0])} style={{ flex: 1 }} />
            <button type="submit" style={styles.saveBtn}>Upload</button>
          </form>
          {documents.map(doc => (
            <div key={doc.id} style={styles.docItem}>
              <a href={doc.fileUrl} target="_blank" rel="noreferrer" style={styles.docLink}>
                📄 {doc.fileName} ({doc.documentType})
              </a>
              {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                <button onClick={() => handleDocDelete(doc.id)} style={styles.delBtn}>✕</button>
              )}
            </div>
          ))}
          {documents.length === 0 && <div style={styles.empty}>No documents uploaded.</div>}
        </div>
      </div>
    </div>
  );
}

function InfoCard({ lead }) {
  const rows = [
    ['Email', lead.email], ['Phone', lead.phone], ['Course', lead.course],
    ['Source', lead.source], ['Category', lead.category], ['Status', lead.status],
    ['Assigned To', lead.assignedTo], ['Follow Up', lead.followUpDate ? new Date(lead.followUpDate).toLocaleString() : '-'],
    ['Created', new Date(lead.createdAt).toLocaleString()],
  ];
  return (
    <div style={styles.card}>
      <h3 style={styles.cardTitle}>Lead Information</h3>
      {rows.map(([k, v]) => (
        <div key={k} style={styles.infoRow}>
          <span style={styles.infoKey}>{k}</span>
          <span style={styles.infoVal}>{v || '-'}</span>
        </div>
      ))}
      {lead.notes && <div style={{ marginTop: '10px', fontSize: '13px', color: '#555' }}><b>Notes:</b> {lead.notes}</div>}
    </div>
  );
}

const styles = {
  container: { padding: '24px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  heading: { color: '#1a237e', margin: 0 },
  editBtn: { padding: '8px 18px', background: '#e65100', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  card: { background: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 6px rgba(0,0,0,0.08)' },
  cardTitle: { fontSize: '15px', color: '#1a237e', marginBottom: '14px', marginTop: 0 },
  input: { width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px', boxSizing: 'border-box' },
  saveBtn: { marginTop: '10px', padding: '8px 18px', background: '#1a237e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' },
  infoRow: { display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f5f5f5' },
  infoKey: { fontSize: '13px', color: '#888' },
  infoVal: { fontSize: '13px', color: '#333', fontWeight: '500' },
  followUpItem: { padding: '10px', background: '#f5f5f5', borderRadius: '6px', marginBottom: '8px' },
  followUpRemarks: { fontSize: '13px', color: '#333' },
  followUpMeta: { fontSize: '11px', color: '#888', marginTop: '4px' },
  statusTag: { color: '#1a237e', fontWeight: '600' },
  docItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', background: '#f5f5f5', borderRadius: '4px', marginBottom: '6px' },
  docLink: { fontSize: '13px', color: '#1565c0', textDecoration: 'none' },
  delBtn: { background: '#c62828', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', padding: '2px 8px', fontSize: '12px' },
  empty: { fontSize: '13px', color: '#999', textAlign: 'center', padding: '12px' },
};
