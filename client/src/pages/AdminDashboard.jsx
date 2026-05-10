import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const res = await api.get('/incidents/all');
      setIncidents(res.data);
    } catch (err) { console.error(err); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/incidents/${id}`, { status });
      setMessage('✅ Status updated!');
      const res = await api.get('/incidents/all');
      setIncidents(res.data);
      const updated = res.data.find(i => i.id === id);
      if (updated) setSelected(updated);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) { setMessage('❌ Failed to update status'); }
  };
  const addNote = async (id) => {
    if (!note.trim()) return;
    try {
      await api.post(`/incidents/${id}/notes`, { content: note });
      setMessage('✅ Note added!');
      setNote('');
      const res = await api.get('/incidents/all');
      setIncidents(res.data);
      const updated = res.data.find(i => i.id === id);
      if (updated) setSelected(updated);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) { setMessage('❌ Failed to add note'); }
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

  const stats = [
    { label: 'Total', value: incidents.length, color: '#2563eb' },
    { label: 'Open', value: incidents.filter(i => i.status === 'OPEN').length, color: '#dc2626' },
    { label: 'Under Review', value: incidents.filter(i => i.status === 'UNDER_REVIEW').length, color: '#d97706' },
    { label: 'Resolved', value: incidents.filter(i => i.status === 'RESOLVED').length, color: '#16a34a' },
  ];

  return (
    <div style={s.page}>
      <nav style={s.nav}>
        <div style={s.navLeft}>
          <span style={s.navLogo}>🛡️</span>
          <span style={s.navTitle}>SecureTrack</span>
          <span style={s.adminBadge}>Admin</span>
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
            <h1 style={s.pageTitle}>Incident Management</h1>
            <p style={s.pageSubtitle}>Review, investigate and resolve reported incidents</p>
          </div>
        </div>

        {message && (
          <div style={{ ...s.banner, ...(message.includes('✅') ? s.successBanner : s.errorBanner) }}>
            {message}
          </div>
        )}

        <div style={s.statsRow}>
          {stats.map(stat => (
            <div key={stat.label} style={s.statCard}>
              <div style={{ ...s.statNum, color: stat.color }}>{stat.value}</div>
              <div style={s.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>

        <div style={s.splitView}>
          <div style={s.leftPanel}>
            <div style={s.panelHeader}>
              <h3 style={s.panelTitle}>All Incidents</h3>
              <span style={s.count}>{incidents.length}</span>
            </div>
            <div style={s.incidentList}>
              {incidents.length === 0 ? (
                <p style={{ color: '#94a3b8', padding: 16 }}>No incidents yet.</p>
              ) : incidents.map(inc => (
                <div key={inc.id} onClick={() => setSelected(inc)}
                  style={{ ...s.incidentItem, ...(selected?.id === inc.id ? s.incidentItemActive : {}) }}>
                  <div style={s.incidentItemTop}>
                    <span style={s.incidentItemTitle}>{inc.title}</span>
                    <span style={{ ...s.badge, color: statusConfig[inc.status]?.color, background: statusConfig[inc.status]?.bg }}>
                      {statusConfig[inc.status]?.label}
                    </span>
                  </div>
                  <div style={s.incidentItemMeta}>
                    <span>👤 {inc.user?.name}</span>
                    <span style={{ ...s.badge, fontSize: 11, color: severityConfig[inc.severity]?.color, background: severityConfig[inc.severity]?.bg }}>
                      {inc.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={s.rightPanel}>
            {!selected ? (
              <div style={s.emptyDetail}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>👈</div>
                <p style={{ color: '#64748b', margin: 0 }}>Select an incident to review it</p>
              </div>
            ) : (
              <>
                <div style={s.detailHeader}>
                  <h2 style={s.detailTitle}>{selected.title}</h2>
                  <span style={{ ...s.badge, color: statusConfig[selected.status]?.color, background: statusConfig[selected.status]?.bg }}>
                    {statusConfig[selected.status]?.label}
                  </span>
                </div>
                <p style={s.detailDesc}>{selected.description}</p>
                <div style={s.detailMeta}>
                  <span style={s.metaItem}>📁 {selected.category}</span>
                  <span style={{ ...s.badge, color: severityConfig[selected.severity]?.color, background: severityConfig[selected.severity]?.bg }}>
                    ⚡ {selected.severity}
                  </span>
                  <span style={s.metaItem}>👤 {selected.user?.name}</span>
                  <span style={s.metaItem}>📅 {new Date(selected.createdAt).toLocaleDateString()}</span>
                </div>

                <hr style={s.divider} />

                <div style={s.section}>
                  <h4 style={s.sectionTitle}>Update Status</h4>
                  <div style={s.statusBtns}>
                    {['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'CLOSED'].map(st => (
                      <button key={st} onClick={() => updateStatus(selected.id, st)}
                        style={{ ...s.statusBtn, ...(selected.status === st ? { background: statusConfig[st]?.color, color: 'white', borderColor: statusConfig[st]?.color } : {}) }}>
                        {statusConfig[st]?.label}
                      </button>
                    ))}
                  </div>
                </div>

                <hr style={s.divider} />

                <div style={s.section}>
                  <h4 style={s.sectionTitle}>Investigation Notes</h4>
                  {selected.notes?.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      {selected.notes.map((n, i) => (
                        <div key={i} style={s.noteItem}>
                          <p style={{ margin: '0 0 4px', fontSize: 14, color: '#0f172a' }}>{n.content}</p>
                          <span style={{ fontSize: 12, color: '#94a3b8' }}>{new Date(n.createdAt).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <textarea value={note} onChange={e => setNote(e.target.value)}
                    placeholder="Add investigation notes, findings, or observations..."
                    rows={3} style={s.textarea} />
                  <button onClick={() => addNote(selected.id)} style={s.primaryBtn}>Add Note</button>
                </div>
              </>
            )}
          </div>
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
  adminBadge: { fontSize: 11, fontWeight: 700, color: '#2563eb', background: '#eff6ff', padding: '3px 8px', borderRadius: 20, border: '1px solid #bfdbfe' },
  navRight: { display: 'flex', alignItems: 'center', gap: 16 },
  navUser: { display: 'flex', alignItems: 'center', gap: 8 },
  avatar: { width: 34, height: 34, borderRadius: '50%', background: '#7c3aed', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 },
  navName: { fontSize: 14, fontWeight: 600, color: '#374151' },
  logoutBtn: { padding: '8px 16px', background: 'transparent', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 13, fontWeight: 600, color: '#64748b', cursor: 'pointer' },
  container: { maxWidth: 1200, margin: '0 auto', padding: '32px 24px' },
  pageHeader: { marginBottom: 24 },
  pageTitle: { margin: 0, fontSize: 26, fontWeight: 700, color: '#0f172a' },
  pageSubtitle: { margin: '4px 0 0', fontSize: 14, color: '#64748b' },
  banner: { padding: '12px 16px', borderRadius: 8, marginBottom: 20, fontSize: 14, fontWeight: 500 },
  successBanner: { background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a' },
  errorBanner: { background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 },
  statCard: { background: '#fff', borderRadius: 12, padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', textAlign: 'center' },
  statNum: { fontSize: 32, fontWeight: 700, marginBottom: 4 },
  statLabel: { fontSize: 13, color: '#64748b', fontWeight: 500 },
  splitView: { display: 'grid', gridTemplateColumns: '380px 1fr', gap: 24 },
  leftPanel: { background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' },
  panelHeader: { padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  panelTitle: { margin: 0, fontSize: 15, fontWeight: 700, color: '#0f172a' },
  count: { fontSize: 12, fontWeight: 700, color: '#64748b', background: '#f1f5f9', padding: '3px 8px', borderRadius: 20 },
  incidentList: { overflowY: 'auto', maxHeight: 600 },
  incidentItem: { padding: '14px 20px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', transition: 'background 0.15s' },
  incidentItemActive: { background: '#eff6ff', borderLeft: '3px solid #2563eb' },
  incidentItemTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  incidentItemTitle: { fontSize: 14, fontWeight: 600, color: '#0f172a' },
  incidentItemMeta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: '#64748b' },
  rightPanel: { background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 28 },
  emptyDetail: { height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400 },
  detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  detailTitle: { margin: 0, fontSize: 20, fontWeight: 700, color: '#0f172a', flex: 1, marginRight: 12 },
  detailDesc: { fontSize: 14, color: '#475569', lineHeight: 1.6, margin: '0 0 16px' },
  detailMeta: { display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' },
  metaItem: { fontSize: 13, color: '#64748b' },
  divider: { border: 'none', borderTop: '1px solid #e2e8f0', margin: '20px 0' },
  section: { marginBottom: 8 },
  sectionTitle: { margin: '0 0 12px', fontSize: 14, fontWeight: 700, color: '#0f172a' },
  statusBtns: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  statusBtn: { padding: '8px 16px', border: '1.5px solid #e2e8f0', borderRadius: 8, background: '#fff', color: '#374151', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  noteItem: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: '12px 16px', marginBottom: 8, borderLeft: '3px solid #2563eb' },
  textarea: { width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: 8, fontSize: 14, color: '#0f172a', outline: 'none', boxSizing: 'border-box', background: '#f8fafc', fontFamily: 'inherit', marginBottom: 12, resize: 'vertical' },
  primaryBtn: { padding: '10px 20px', background: '#2563eb', color: 'white', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  badge: { fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 20, whiteSpace: 'nowrap' },
};