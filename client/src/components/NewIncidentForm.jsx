import { useState } from 'react';

const INITIAL_FORM = {
  title: '',
  service: '',
  severity: 'sev3',
  owner: '',
  summary: '',
};

export default function NewIncidentForm({ onCreate, onCancel }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 4) {
      setError('Title should be at least 4 characters.');
      return;
    }
    if (!form.service.trim()) {
      setError('Affected service is required.');
      return;
    }
    if (form.summary.trim().length < 10) {
      setError('Summary should be at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreate({
        ...form,
        title: form.title.trim(),
        service: form.service.trim(),
        owner: form.owner.trim(),
        summary: form.summary.trim(),
      });
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="panel form-panel" onSubmit={handleSubmit}>
      <div className="panel-header">
        <h2>Log new incident</h2>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="form-grid">
        <label className="field field-wide">
          <span>Title</span>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Elevated 502 errors on checkout webhook"
            required
          />
        </label>

        <label className="field">
          <span>Service</span>
          <input
            type="text"
            name="service"
            value={form.service}
            onChange={handleChange}
            placeholder="e.g. billing-api"
            required
          />
        </label>

        <label className="field">
          <span>Severity</span>
          <select name="severity" value={form.severity} onChange={handleChange}>
            <option value="sev1">SEV-1 (Critical)</option>
            <option value="sev2">SEV-2 (High)</option>
            <option value="sev3">SEV-3 (Medium)</option>
            <option value="sev4">SEV-4 (Low)</option>
          </select>
        </label>

        <label className="field">
          <span>Owner</span>
          <input
            type="text"
            name="owner"
            value={form.owner}
            onChange={handleChange}
            placeholder="Unassigned"
          />
        </label>

        <label className="field field-wide">
          <span>Summary</span>
          <textarea
            name="summary"
            rows={3}
            value={form.summary}
            onChange={handleChange}
            placeholder="What is failing, who is impacted, and what triggered the alert?"
            required
          />
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : 'Create incident'}
        </button>
      </div>
    </form>
  );
}

