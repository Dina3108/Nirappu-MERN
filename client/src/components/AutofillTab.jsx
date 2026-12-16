import { useState } from 'react';
import { api } from '../api/client.js';

const PRESETS = {
  internship: {
    label: 'Internship Application Form',
    fields: [
      'Full Name',
      'Mail id (official) *',
      'Personal Email',
      'Phone Number',
      'GitHub Profile',
      'LinkedIn URL',
      'Current CGPA',
      'Graduation Year',
      'Notice Period',
      'I agree to the Terms and Conditions',
    ],
  },
  hackathon: {
    label: 'College / Hackathon Registration',
    fields: [
      'Your Name',
      'College Email',
      'Mobile',
      'Department',
      'City',
      'T-Shirt Size',
      'Github',
    ],
  },
};

export default function AutofillTab({ profiles, activeId, onProfileUpdated }) {
  const [selectedProfileId, setSelectedProfileId] = useState(activeId || '');
  const [rawFields, setRawFields] = useState(PRESETS.internship.fields.join('\n'));
  const [preview, setPreview] = useState(null);
  const [learnedValues, setLearnedValues] = useState({});
  const [loading, setLoading] = useState(false);
  const [learning, setLearning] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const profileId = selectedProfileId || activeId || (profiles[0] && profiles[0]._id) || '';

  async function handleRunPreview(e) {
    e.preventDefault();
    if (!profileId) {
      setError('Create a profile first.');
      return;
    }

    const fields = rawFields
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (fields.length === 0) {
      setError('Enter at least one form field label.');
      return;
    }

    setLoading(true);
    setError('');
    setNotice('');
    try {
      const data = await api.previewAutofill(profileId, fields);
      setPreview(data);
      setLearnedValues({});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLearnUnmatched() {
    const entries = Object.entries(learnedValues)
      .filter(([, val]) => val && val.trim())
      .map(([pattern, value]) => ({ pattern, value: value.trim() }));

    if (entries.length === 0) {
      setError('Fill at least one unmatched field value to learn.');
      return;
    }

    setLearning(true);
    setError('');
    setNotice('');
    try {
      const res = await api.learnFields(profileId, entries);
      onProfileUpdated(res.profile);
      setNotice(`Learned ${res.added} new and updated ${res.updated} custom field(s).`);
      const fields = rawFields
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const refreshed = await api.previewAutofill(profileId, fields);
      setPreview(refreshed);
      setLearnedValues({});
    } catch (err) {
      setError(err.message);
    } finally {
      setLearning(false);
    }
  }

  return (
    <div className="autofill-layout">
      <form className="panel form-panel" onSubmit={handleRunPreview}>
        <div className="panel-header">
          <h2>Form Field Scanner</h2>
          <div className="btn-group">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRawFields(PRESETS.internship.fields.join('\n'))}
            >
              Load Job Form
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRawFields(PRESETS.hackathon.fields.join('\n'))}
            >
              Load Hackathon Form
            </button>
          </div>
        </div>

        {error && <div className="alert-error">{error}</div>}
        {notice && <div className="alert-ok">{notice}</div>}

        <label className="field">
          <span>Active Profile</span>
          <select
            value={profileId}
            onChange={(e) => setSelectedProfileId(e.target.value)}
          >
            {profiles.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} ({p.emailMode} mail)
              </option>
            ))}
          </select>
        </label>

        <label className="field" style={{ marginTop: 12 }}>
          <span>Form Labels (one per line)</span>
          <textarea
            rows={10}
            value={rawFields}
            onChange={(e) => setRawFields(e.target.value)}
            placeholder="Paste form field labels here..."
          />
        </label>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Matching...' : 'Run Autofill Preview'}
          </button>
        </div>
      </form>

      <div className="panel form-panel">
        <div className="panel-header">
          <h2>Match Preview</h2>
          {preview && (
            <div className="btn-group">
              <span className="mono-tag">{preview.formType}</span>
              <span className="badge badge-ok">
                {preview.matchedCount}/{preview.total} matched
              </span>
            </div>
          )}
        </div>

        {!preview ? (
          <p className="empty-state">
            Run Autofill Preview to test synonym matching, email routing, fuzzy custom rules, and consent guards.
          </p>
        ) : (
          <>
            <ul className="preview-list">
              {preview.results.map((item, idx) => (
                <li key={`${item.label}-${idx}`} className="preview-row">
                  <div className="preview-top">
                    <strong>{item.label}</strong>
                    {item.matched ? (
                      <span className="badge badge-ok">
                        {item.source} · {item.confidence}%
                      </span>
                    ) : item.skippedReason === 'consent-guard' ? (
                      <span className="badge badge-warn">skipped (consent guard)</span>
                    ) : (
                      <span className="badge badge-muted">unmatched</span>
                    )}
                  </div>

                  {item.matched ? (
                    <div className="preview-value">
                      <span className="mono-tag">{item.key}</span>
                      <span>{item.value}</span>
                    </div>
                  ) : item.skippedReason !== 'consent-guard' ? (
                    <input
                      type="text"
                      className="learn-input"
                      value={learnedValues[item.label] || ''}
                      onChange={(e) =>
                        setLearnedValues((prev) => ({
                          ...prev,
                          [item.label]: e.target.value,
                        }))
                      }
                      placeholder={`Enter value to learn "${item.label}"...`}
                    />
                  ) : null}
                </li>
              ))}
            </ul>

            {preview.results.some((r) => !r.matched && r.skippedReason !== 'consent-guard') && (
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={learning}
                  onClick={handleLearnUnmatched}
                >
                  {learning ? 'Saving...' : 'Learn & Save Unmatched Fields'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

