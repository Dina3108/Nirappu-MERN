import { useEffect, useState } from 'react';

const STANDARD_FIELDS = [
  { key: 'fullName', label: 'Full Name', group: 'Personal' },
  { key: 'firstName', label: 'First Name', group: 'Personal' },
  { key: 'lastName', label: 'Last Name', group: 'Personal' },
  { key: 'email', label: 'Personal Mail ID', group: 'Personal' },
  { key: 'officialEmail', label: 'Official Mail ID', group: 'Personal' },
  { key: 'phone', label: 'Phone / Mobile', group: 'Personal' },
  { key: 'company', label: 'Company / Organization', group: 'Work & Links' },
  { key: 'jobTitle', label: 'Role / Job Title', group: 'Work & Links' },
  { key: 'github', label: 'GitHub URL', group: 'Work & Links' },
  { key: 'linkedin', label: 'LinkedIn URL', group: 'Work & Links' },
  { key: 'website', label: 'Portfolio / Website', group: 'Work & Links' },
  { key: 'address', label: 'Street Address', group: 'Address' },
  { key: 'city', label: 'City', group: 'Address' },
  { key: 'state', label: 'State / Region', group: 'Address' },
  { key: 'zip', label: 'PIN / Postal Code', group: 'Address' },
  { key: 'country', label: 'Country', group: 'Address' },
];

export default function ProfilesTab({
  profiles,
  activeId,
  onSelect,
  onCreate,
  onSave,
  onDelete,
}) {
  const activeProfile = profiles.find((p) => p._id === activeId) || null;
  const [draft, setDraft] = useState(null);
  const [search, setSearch] = useState('');
  const [newProfileName, setNewProfileName] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (activeProfile) {
      setDraft({
        ...activeProfile,
        customFields: (activeProfile.customFields || []).map((f) => ({ ...f })),
      });
    } else {
      setDraft(null);
    }
    setNotice('');
    setError('');
  }, [activeProfile]);

  async function handleCreateProfile(e) {
    e.preventDefault();
    if (newProfileName.trim().length < 2) {
      setError('Profile name must be at least 2 characters.');
      return;
    }
    setError('');
    try {
      await onCreate({ name: newProfileName.trim() });
      setNewProfileName('');
      setShowNew(false);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleFieldChange(key, value) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function handleCustomChange(idx, prop, value) {
    setDraft((prev) => {
      const next = [...prev.customFields];
      next[idx] = { ...next[idx], [prop]: value };
      return { ...prev, customFields: next };
    });
  }

  function addCustomRow() {
    setDraft((prev) => ({
      ...prev,
      customFields: [...prev.customFields, { pattern: '', value: '' }],
    }));
  }

  function removeCustomRow(idx) {
    setDraft((prev) => ({
      ...prev,
      customFields: prev.customFields.filter((_, i) => i !== idx),
    }));
  }

  function clearEmptyCustom() {
    setDraft((prev) => ({
      ...prev,
      customFields: prev.customFields.filter((f) => f.pattern.trim() || f.value.trim()),
    }));
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const cleanedCustom = draft.customFields
        .filter((f) => f.pattern.trim())
        .map((f) => ({ pattern: f.pattern.trim(), value: f.value.trim() }));

      await onSave(draft._id, {
        ...draft,
        customFields: cleanedCustom,
      });
      setNotice('Profile saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const q = search.trim().toLowerCase();
  const visibleStandard = q
    ? STANDARD_FIELDS.filter(
        (f) =>
          f.label.toLowerCase().includes(q) ||
          (draft && String(draft[f.key] || '').toLowerCase().includes(q))
      )
    : STANDARD_FIELDS;

  return (
    <div className="panel-stack">
      <div className="panel toolbar-panel">
        <div className="toolbar-row">
          <div className="profile-pills">
            {profiles.map((p) => (
              <button
                key={p._id}
                type="button"
                className={`pill ${p._id === activeId ? 'is-active' : ''}`}
                onClick={() => onSelect(p._id)}
              >
                {p.name}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowNew((prev) => !prev)}
            >
              {showNew ? 'Cancel' : '+ New profile'}
            </button>
          </div>

          <input
            type="search"
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any field..."
          />
        </div>

        {showNew && (
          <form className="inline-create" onSubmit={handleCreateProfile}>
            <input
              type="text"
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              placeholder="Profile name (e.g. Internship, Hackathon)"
              required
            />
            <button type="submit" className="btn btn-primary">
              Create
            </button>
          </form>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}
      {notice && <div className="alert-ok">{notice}</div>}

      {!draft ? (
        <div className="panel empty-panel">
          <p className="empty-state">Create a profile to store your autofill details.</p>
        </div>
      ) : (
        <form className="panel form-panel" onSubmit={handleSave}>
          <div className="panel-header">
            <div className="email-mode-row">
              <h2>{draft.name}</h2>
              <label className="mode-toggle">
                <span>Default Mail ID:</span>
                <select
                  value={draft.emailMode}
                  onChange={(e) => handleFieldChange('emailMode', e.target.value)}
                >
                  <option value="personal">Personal</option>
                  <option value="official">Official</option>
                </select>
              </label>
            </div>

            {profiles.length > 1 && (
              <button
                type="button"
                className="btn btn-danger-ghost"
                onClick={() => onDelete(draft._id)}
              >
                Delete profile
              </button>
            )}
          </div>

          <div className="form-grid">
            {visibleStandard.map((f) => (
              <label key={f.key} className="field">
                <span>{f.label}</span>
                <input
                  type="text"
                  value={draft[f.key] || ''}
                  onChange={(e) => handleFieldChange(f.key, e.target.value)}
                  placeholder={`Enter ${f.label.toLowerCase()}`}
                />
              </label>
            ))}
          </div>

          <div className="custom-section">
            <div className="panel-header">
              <h3>Custom Fields ({draft.customFields.length})</h3>
              <div className="btn-group">
                <button type="button" className="btn btn-ghost" onClick={clearEmptyCustom}>
                  Clear empty
                </button>
                <button type="button" className="btn btn-secondary" onClick={addCustomRow}>
                  + Add rule
                </button>
              </div>
            </div>

            {draft.customFields.length === 0 ? (
              <p className="muted">No custom rules yet. Add label-to-value pairs like CGPA or Notice Period.</p>
            ) : (
              <div className="custom-list">
                {draft.customFields.map((item, idx) => (
                  <div key={item._id || idx} className="custom-row">
                    <input
                      type="text"
                      value={item.pattern}
                      onChange={(e) => handleCustomChange(idx, 'pattern', e.target.value)}
                      placeholder="Field label (e.g. Graduation Year)"
                    />
                    <input
                      type="text"
                      value={item.value}
                      onChange={(e) => handleCustomChange(idx, 'value', e.target.value)}
                      placeholder="Value to fill"
                    />
                    <button
                      type="button"
                      className="btn btn-danger-ghost"
                      onClick={() => removeCustomRow(idx)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

