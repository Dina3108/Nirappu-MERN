import { useCallback, useEffect, useState } from 'react';
import {
  addTimelineNote,
  createIncident,
  deleteIncident,
  fetchIncidents,
  updateIncident,
} from './api/incidents.js';
import IncidentDetail from './components/IncidentDetail.jsx';
import NewIncidentForm from './components/NewIncidentForm.jsx';
import { SeverityBadge, StatusBadge } from './components/StatusBadge.jsx';

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [summary, setSummary] = useState({ open: 0, investigating: 0, mitigated: 0, resolved: 0, total: 0 });
  const [selectedId, setSelectedId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);

  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadIncidents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchIncidents({
        status: statusFilter,
        severity: severityFilter,
        search,
      });
      setIncidents(data.incidents);
      setSummary(data.summary);

      if (data.incidents.length > 0) {
        setSelectedId((prev) =>
          prev && data.incidents.some((item) => item._id === prev) ? prev : data.incidents[0]._id
        );
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      setError(err.message || 'Could not load incidents');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, severityFilter, search]);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  async function handleCreate(payload) {
    const { incident } = await createIncident(payload);
    setShowCreate(false);
    await loadIncidents();
    setSelectedId(incident._id);
  }

  async function handleUpdate(id, payload) {
    const { incident } = await updateIncident(id, payload);
    setIncidents((prev) => prev.map((item) => (item._id === id ? incident : item)));
    await loadIncidents();
  }

  async function handleAddNote(id, payload) {
    const { incident } = await addTimelineNote(id, payload);
    setIncidents((prev) => prev.map((item) => (item._id === id ? incident : item)));
    await loadIncidents();
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this incident permanently?')) return;
    await deleteIncident(id);
    await loadIncidents();
  }

  const selectedIncident = incidents.find((item) => item._id === selectedId) || null;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>OpsLog</h1>
          <p className="subtitle">Service incident &amp; postmortem tracker</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowCreate((prev) => !prev)}
        >
          {showCreate ? 'Close form' : '+ Log incident'}
        </button>
      </header>

      <section className="stats-bar">
        <div className="stat-card">
          <span className="stat-label">Open</span>
          <strong className="stat-value">{summary.open}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Investigating</span>
          <strong className="stat-value">{summary.investigating}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Mitigated</span>
          <strong className="stat-value">{summary.mitigated}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Resolved</span>
          <strong className="stat-value">{summary.resolved}</strong>
        </div>
      </section>

      {showCreate && (
        <NewIncidentForm onCreate={handleCreate} onCancel={() => setShowCreate(false)} />
      )}

      <section className="filters-bar">
        <input
          type="search"
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, service, or owner..."
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="mitigated">Mitigated</option>
          <option value="resolved">Resolved</option>
        </select>
        <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
          <option value="all">All severities</option>
          <option value="sev1">SEV-1</option>
          <option value="sev2">SEV-2</option>
          <option value="sev3">SEV-3</option>
          <option value="sev4">SEV-4</option>
        </select>
      </section>

      {error && <div className="alert-error">{error}</div>}

      <main className="workspace">
        <div className="panel list-panel">
          {loading ? (
            <p className="empty-state">Loading incidents...</p>
          ) : incidents.length === 0 ? (
            <p className="empty-state">No incidents match the current filters.</p>
          ) : (
            <ul className="incident-list">
              {incidents.map((item) => (
                <li key={item._id}>
                  <button
                    type="button"
                    className={`incident-row ${item._id === selectedId ? 'is-active' : ''}`}
                    onClick={() => setSelectedId(item._id)}
                  >
                    <div className="row-top">
                      <SeverityBadge severity={item.severity} />
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="row-title">{item.title}</div>
                    <div className="row-meta">
                      <span className="mono-tag">{item.service}</span>
                      <span>Owner: {item.owner || 'Unassigned'}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="detail-column">
          {selectedIncident ? (
            <IncidentDetail
              incident={selectedIncident}
              onUpdate={handleUpdate}
              onAddNote={handleAddNote}
              onDelete={handleDelete}
            />
          ) : (
            <div className="panel empty-detail">
              <p className="empty-state">Select an incident to view details and timeline.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

