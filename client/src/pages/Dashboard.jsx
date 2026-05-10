import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('PHISHING');
  const [severity, setSeverity] = useState('LOW');
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { fetchIncidents(); }, []);

  const fetchIncidents = async () => {
    try {
      const res = await api.get('/incidents/my');
      setIncidents(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/incidents', { title, description, category, severity });
      setMessage('success');
      setTitle('');
      setDescription('');
      setShowForm(false);
      await fetchIncidents();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) { setMessage('error'); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const statusConfig = {
    OPEN: { color: '#dc2626', bg: '#fef2f2', label: 'Open' },
    UNDER_REVIEW: { color: '#d97706', bg: '#fffbeb', label: 'Under Review' },
    RESOLVED: { color: '#16a34a', bg: '#f0fdf4', label: 'Resolved' },
    CLOSED: { color: '#475569', bg: '#f8fafc', label: 'Closed' },
  };

  const severityConfig = {
    LOW: { color: '#16a34a', bg: '#f0fdf4' },
    MEDIUM: { color: '#d97706', bg: '#fffbeb' },
    HIGH: { color: '#dc2626', bg: '#fef2f2' },
    CRITICAL: { color: '#7c3aed', bg: '#faf5ff' },
  };

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <div style={s.navLeft}>
          <span style={s.navLogo}>🛡️</span>
          <span style={s.navTitle}>SecureTrack</span>
        </div>
        <div style={s.navRight}>
          <div style={s.navUser}>
            <div style={s.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
            <span style={s.navName}>{user?.name}</span>
          </div>
          <button onClick={handleLogout} style={s.logoutBtn}>Sign out</button>
        </div>
      </nav>

      <div style={s.container}>
        <div style={s.pageHeader}>
          <div>
            <h1 style={s.pageTitle}>My Incidents</h1>
            <p style={s.pageSubtitle}>Report and track your security incidents</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} style={s.primaryBtn}>
            {showForm ? '✕ Cancel' : '+ Report Incident'}
          </button>
        </div>

        {message === 'success' && (
          <div style={s.successBanner}>✅ Incident reported successfully!</div>
        )}

        {showForm && (
          <div style={s.card}>
            <h3 style={s.cardTitle}>New Incident Report</h3>
            <form onSubmit={handleSubmit}>
              <div style={s.field}>
                <label style={s.label}>Incident Title</label>
                <input style={s.input} value={title} onChange={e => setTitle(e.target.value)}
                  placeholder="Brief description of the incident" required />
              </div>
              <div style={s.field}>
                <label style={s.label}>Description</label>
                <textarea style={{ ...s.input, height: 100, resize: 'vertical' }}
                  value={description} onChange={e => setDescription(e.target.value)}
                  placeholder="Provide full details about what happened..." required />
              </div>
              <div style={s.row}>
                <div style={{ ...s.field, flex: 1 }}>
                  <label style={s.label}>Category</label>
                  <select style={s.input} value={category} onChange={e => setCategory(e.target.value)}>
                    <option value="PHISHING">Phishing</option>
                    <option value="MALWARE">Malware</option>
                    <option value="UNAUTHORIZED_ACCESS">Unauthorized Access</option>
                    <option value="BRUTE_FORCE">Brute Force</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div style={{ ...s.field, flex: 1 }}>
                  <label style={s.label}>Severity</label>
                  <select style={s.input} value={severity} onChange={e => setSeverity(e.target.value)}>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>
              <button type="submit" style={s.primaryBtn}>Submit Report</button>
            </form>
          </div>
        )}

        <div style={s.statsRow}>
          {[
            { label: 'Total', value: incidents.length, color: '#2563eb' },
            { label: 'Open', value: incidents.filter(i => i.status === 'OPEN').length, color: '#dc2626' },
            { label: 'Under Review', value: incidents.filter(i => i.status === 'UNDER_REVIEW').length, color: '#d97706' },
            { label: 'Resolved', value: incidents.filter(i => i.status === 'RESOLVED').length, color: '#16a34a' },
          ].map(stat => (
            <div key={stat.label} style={s.statCard}>
              <div style={{ ...s.statNum, color: stat.color }}>{stat.value}</div>
              <div style={s.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>

        <div style={s.card}>
          <h3 style={s.cardTitle}>Incident History</h3>
          {incidents.length === 0 ? (
            <div style={s.empty}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
              <p style={{ color: '#64748b', margin: 0 }}>No incidents reported yet. Click "Report Incident" to get started.</p>
            </div>
          ) : (
            <table style={s.table}>
              <thead>
                <tr>
                  {['Title', 'Category', 'Severity', 'Status', 'Date'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {incidents.map(inc => (
                  <tr key={inc.id} style={s.tr}>
                    <td style={s.td}>
                      <div style={s.incidentTitle}>{inc.title}</div>
                      <div style={s.incidentDesc}>{inc.description.slice(0, 60)}...</div>
                      {inc.notes?.length > 0 && (
                        <div style={{ marginTop: 8 }}>
                          {inc.notes.map((n, i) => (
                            <div key={i} style={{ background: '#eff6ff', borderLeft: '3px solid #2563eb', padding: '6px 10px', borderRadius: 4, marginTop: 4, fontSize: 12, color: '#1e40af' }}>
                              🔍 <strong>Admin note:</strong> {n.content}
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                    <td style={s.td}><span style={s.tag}>{inc.category}</span></td>
                    <td style={s.td}>
                      <span style={{ ...s.badge, color: severityConfig[inc.severity]?.color, background: severityConfig[inc.severity]?.bg }}>
                        {inc.severity}
                      </span>
                    </td>
                    <td style={s.td}>
                      <span style={{ ...s.badge, color: statusConfig[inc.status]?.color, background: statusConfig[inc.status]?.bg }}>
                        {statusConfig[inc.status]?.label}
                      </span>
                    </td>
                    <td style={{ ...s.td, color: '#64748b', fontSize: 13 }}>{new Date(inc.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#f1f5f9', fontFamily: "'Segoe UI', sans-serif" },
  nav: { background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10 },
  navLeft: { display: 'flex', alignItems: 'center', gap: 10 },
  navLogo: { fontSize: 24 },
  navTitle: { fontSize: 18, fontWeight: 700, color: '#0f172a' },
  navRight: { display: 'flex', alignItems: 'center', gap: 16 },
  navUser: { display: 'flex', alignItems: 'center', gap: 8 },
  avatar: { width: 34, height: 34, borderRadius: '50%', background: '#2563eb', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 },
  navName: { fontSize: 14, fontWeight: 600, color: '#374151' },
  logoutBtn: { padding: '8px 16px', background: 'transparent', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13, fontWeight: 600, color: '#64748b', cursor: 'pointer' },
  container: { maxWidth: 1000, margin: '0 auto', padding: '32px 24px' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  pageTitle: { margin: 0, fontSize: 26, fontWeight: 700, color: '#0f172a' },
  pageSubtitle: { margin: '4px 0 0', fontSize: 14, color: '#64748b' },
  primaryBtn: { padding: '10px 20px', background: '#2563eb', color: 'white', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  successBanner: { background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', padding: '12px 16px', borderRadius: 8, marginBottom: 20, fontSize: 14, fontWeight: 500 },
  card: { background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: 24, border: '1px solid #e2e8f0' },
  cardTitle: { margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: '#0f172a' },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, color: '#0f172a', outline: 'none', boxSizing: 'border-box', background: '#f8fafc', fontFamily: 'inherit' },
  row: { display: 'flex', gap: 16 },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 },
  statCard: { background: '#fff', borderRadius: 12, padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', textAlign: 'center' },
  statNum: { fontSize: 32, fontWeight: 700, marginBottom: 4 },
  statLabel: { fontSize: 13, color: '#64748b', fontWeight: 500 },
  empty: { textAlign: 'center', padding: '40px 0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '10px 16px', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #e2e8f0' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '14px 16px', fontSize: 14, color: '#0f172a', verticalAlign: 'top' },
  incidentTitle: { fontWeight: 600, marginBottom: 3 },
  incidentDesc: { fontSize: 12, color: '#94a3b8' },
  tag: { fontSize: 12, color: '#475569', background: '#f1f5f9', padding: '3px 8px', borderRadius: 4, fontWeight: 500 },
  badge: { fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 20 },
};