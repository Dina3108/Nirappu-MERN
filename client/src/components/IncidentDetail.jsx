import { useEffect, useState } from 'react';
import { SeverityBadge, StatusBadge } from './StatusBadge.jsx';

function formatTime(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function IncidentDetail({ incident, onUpdate, onAddNote, onDelete }) {
  const [status, setStatus] = useState(incident.status);
  const [owner, setOwner] = useState(incident.owner || '');
  const [rootCause, setRootCause] = useState(incident.rootCause || '');
  const [noteAuthor, setNoteAuthor] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteStatus, setNoteStatus] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setStatus(incident.status);
    setOwner(incident.owner || '');
    setRootCause(incident.rootCause || '');
    setNoteStatus('');
    setError('');
  }, [incident]);

  async function handleSaveMeta(e) {
    e.preventDefault();
    setError('');
    setSavingMeta(true);
    try {
      await onUpdate(incident._id, {
        status,
        owner: owner.trim() || 'Unassigned',
        rootCause: rootCause.trim(),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingMeta(false);
    }
  }

  async function handleAddNote(e) {
    e.preventDefault();
    if (!noteText.trim()) return;
    setError('');
    setSavingNote(true);
    try {
      await onAddNote(incident._id, {
        author: noteAuthor.trim() || 'On-call',
        message: noteText.trim(),
        status: noteStatus || undefined,
      });
      setNoteText('');
      setNoteStatus('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingNote(false);
    }
  }

  return (
    <div className="panel detail-panel">
      <div className="detail-top">
        <div>
          <div className="detail-badges">
            <SeverityBadge severity={incident.severity} />
            <StatusBadge status={incident.status} />
            <span className="mono-tag">{incident.service}</span>
          </div>
          <h2 className="detail-title">{incident.title}</h2>
          <p className="detail-meta">
            Opened {formatTime(incident.createdAt)}
            {incident.resolvedAt ? ` · Resolved ${formatTime(incident.resolvedAt)}` : ''}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-danger-ghost"
          onClick={() => onDelete(incident._id)}
        >
          Delete
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="detail-section">
        <h3>Summary</h3>
        <p className="detail-summary">{incident.summary}</p>
      </div>

      <form className="detail-section meta-form" onSubmit={handleSaveMeta}>
        <h3>Triage &amp; Postmortem</h3>
        <div className="form-grid">
          <label className="field">
            <span>Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="open">Open</option>
              <option value="investigating">Investigating</option>
              <option value="mitigated">Mitigated</option>
              <option value="resolved">Resolved</option>
            </select>
          </label>
          <label className="field">
            <span>Owner</span>
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Unassigned"
            />
          </label>
          <label className="field field-wide">
            <span>Root cause</span>
            <textarea
              rows={2}
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              placeholder="Document what caused the issue once identified..."
            />
          </label>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-secondary" disabled={savingMeta}>
            {savingMeta ? 'Updating...' : 'Save changes'}
          </button>
        </div>
      </form>

      <div className="detail-section">
        <h3>Timeline</h3>
        <ul className="timeline">
          {incident.timeline && incident.timeline.length > 0 ? (
            [...incident.timeline].reverse().map((entry) => (
              <li key={entry._id} className="timeline-item">
                <div className="timeline-head">
                  <strong>{entry.author}</strong>
                  <span className="timeline-time">{formatTime(entry.createdAt)}</span>
                </div>
                <p>{entry.message}</p>
              </li>
            ))
          ) : (
            <li className="muted">No updates yet.</li>
          )}
        </ul>

        <form className="note-form" onSubmit={handleAddNote}>
          <div className="note-row">
            <input
              type="text"
              value={noteAuthor}
              onChange={(e) => setNoteAuthor(e.target.value)}
              placeholder="Your name"
            />
            <select value={noteStatus} onChange={(e) => setNoteStatus(e.target.value)}>
              <option value="">Keep current status</option>
              <option value="open">Move to Open</option>
              <option value="investigating">Move to Investigating</option>
              <option value="mitigated">Move to Mitigated</option>
              <option value="resolved">Move to Resolved</option>
            </select>
          </div>
          <div className="note-submit-row">
            <input
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Post an investigation update..."
              required
            />
            <button type="submit" className="btn btn-primary" disabled={savingNote}>
              {savingNote ? 'Posting...' : 'Post update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

