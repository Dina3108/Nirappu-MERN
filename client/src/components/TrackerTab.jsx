import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const STATUS_LABELS = {
  saved: 'Saved',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
};

export default function TrackerTab({ profiles }) {
  const [applications, setApplications] = useState([]);
  const [summary, setSummary] = useState({ saved: 0, applied: 0, interview: 0, offer: 0, rejected: 0, total: 0 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [url, setUrl] = useState('');
  const [profileName, setProfileName] = useState(profiles[0]?.name || 'Default');
  const [status, setStatus] = useState('applied');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.listApplications({ status: statusFilter, search });
      setApplications(data.applications);
      setSummary(data.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    try {
      await api.createApplication({ company, role, url, profileName, status, notes });
      setCompany('');
      setRole('');
      setUrl('');
      setNotes('');
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(id, nextStatus) {
    try {
      await api.updateApplication(id, { status: nextStatus });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Remove this application entry?')) return;
    try {
      await api.deleteApplication(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="panel-stack">
      <div className="stats-bar">
        <div className="stat-card">
          <span className="stat-label">Total</span>
          <strong className="stat-value">{summary.total}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Applied</span>
          <strong className="stat-value">{summary.applied}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Interview</span>
          <strong className="stat-value">{summary.interview}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Offers</span>
          <strong className="stat-value">{summary.offer}</strong>
        </div>
      </div>

      <div className="filters-bar">
        <input
          type="search"
          className="search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by company, role, or notes..."
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-primary" onClick={() => setShowForm((p) => !p)}>
          {showForm ? 'Close' : '+ Log application'}
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {showForm && (
        <form className="panel form-panel" onSubmit={handleCreate}>
          <div className="form-grid">
            <label className="field">
              <span>Company</span>
              <input value={company} onChange={(e) => setCompany(e.target.value)} required />
            </label>
            <label className="field">
              <span>Role</span>
              <input value={role} onChange={(e) => setRole(e.target.value)} required />
            </label>
            <label className="field">
              <span>Profile Used</span>
              <select value={profileName} onChange={(e) => setProfileName(e.target.value)}>
                {profiles.map((p) => (
                  <option key={p._id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Form URL</span>
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
            </label>
            <label className="field">
              <span>Status</span>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                {Object.entries(STATUS_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field field-wide">
              <span>Notes</span>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Assessment link, referral, etc." />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Save application
            </button>
          </div>
        </form>
      )}

      <div className="panel">
        {loading ? (
          <p className="empty-state">Loading applications...</p>
        ) : applications.length === 0 ? (
          <p className="empty-state">No applications logged yet.</p>
        ) : (
          <table className="tracker-table">
            <thead>
              <tr>
                <th>Company &amp; Role</th>
                <th>Profile</th>
                <th>Status</th>
                <th>Notes</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app._id}>
                  <td>
                    <div className="table-primary">{app.company}</div>
                    <div className="table-sub">
                      {app.role}
                      {app.url ? (
                        <>
                          {' · '}
                          <a href={app.url} target="_blank" rel="noreferrer">
                            link
                          </a>
                        </>
                      ) : null}
                    </div>
                  </td>
                  <td>
                    <span className="mono-tag">{app.profileName}</span>
                  </td>
                  <td>
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app._id, e.target.value)}
                    >
                      {Object.entries(STATUS_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="table-notes">{app.notes || '-'}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger-ghost"
                      onClick={() => handleDelete(app._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

