import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client.js';
import AutofillTab from './components/AutofillTab.jsx';
import ProfilesTab from './components/ProfilesTab.jsx';
import TrackerTab from './components/TrackerTab.jsx';

export default function App() {
  const [tab, setTab] = useState('profiles');
  const [theme, setTheme] = useState(() => localStorage.getItem('nirappu-theme') || 'dark');
  const [profiles, setProfiles] = useState([]);
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('nirappu-theme', theme);
  }, [theme]);

  const loadProfiles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.listProfiles();
      setProfiles(data.profiles);
      if (data.profiles.length > 0) {
        setActiveProfileId((prev) =>
          prev && data.profiles.some((p) => p._id === prev) ? prev : data.profiles[0]._id
        );
      } else {
        setActiveProfileId(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to load profiles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  async function handleCreateProfile(payload) {
    const { profile } = await api.createProfile(payload);
    setProfiles((prev) => [...prev, profile]);
    setActiveProfileId(profile._id);
  }

  async function handleSaveProfile(id, payload) {
    const { profile } = await api.updateProfile(id, payload);
    setProfiles((prev) => prev.map((p) => (p._id === id ? profile : p)));
  }

  async function handleDeleteProfile(id) {
    if (!window.confirm('Delete this profile?')) return;
    await api.deleteProfile(id);
    await loadProfiles();
  }

  function handleProfileUpdated(updated) {
    setProfiles((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Nirappu</h1>
          <p className="subtitle">Smart form autofill profiles, field matcher &amp; application tracker</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        >
          {theme === 'light' ? 'Nightlight mode' : 'Mint light mode'}
        </button>
      </header>

      <nav className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'profiles' ? 'is-active' : ''}`}
          onClick={() => setTab('profiles')}
        >
          Profiles ({profiles.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'autofill' ? 'is-active' : ''}`}
          onClick={() => setTab('autofill')}
        >
          Autofill Lab
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'tracker' ? 'is-active' : ''}`}
          onClick={() => setTab('tracker')}
        >
          Applications
        </button>
      </nav>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="panel">
          <p className="empty-state">Loading Nirappu...</p>
        </div>
      ) : (
        <>
          {tab === 'profiles' && (
            <ProfilesTab
              profiles={profiles}
              activeId={activeProfileId}
              onSelect={setActiveProfileId}
              onCreate={handleCreateProfile}
              onSave={handleSaveProfile}
              onDelete={handleDeleteProfile}
            />
          )}
          {tab === 'autofill' && (
            <AutofillTab
              profiles={profiles}
              activeId={activeProfileId}
              onProfileUpdated={handleProfileUpdated}
            />
          )}
          {tab === 'tracker' && <TrackerTab profiles={profiles} />}
        </>
      )}
    </div>
  );
}

