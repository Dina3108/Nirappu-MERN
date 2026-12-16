const BASE_URL = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  listProfiles: () => request('/api/profiles'),
  createProfile: (payload) =>
    request('/api/profiles', { method: 'POST', body: JSON.stringify(payload) }),
  updateProfile: (id, payload) =>
    request(`/api/profiles/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteProfile: (id) => request(`/api/profiles/${id}`, { method: 'DELETE' }),
  previewAutofill: (id, fields) =>
    request(`/api/profiles/${id}/autofill-preview`, {
      method: 'POST',
      body: JSON.stringify({ fields }),
    }),
  learnFields: (id, entries) =>
    request(`/api/profiles/${id}/learn`, {
      method: 'POST',
      body: JSON.stringify({ entries }),
    }),

  listApplications: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'all') params.set('status', filters.status);
    if (filters.search && filters.search.trim()) params.set('search', filters.search.trim());
    const qs = params.toString();
    return request(`/api/applications${qs ? `?${qs}` : ''}`);
  },
  createApplication: (payload) =>
    request('/api/applications', { method: 'POST', body: JSON.stringify(payload) }),
  updateApplication: (id, payload) =>
    request(`/api/applications/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteApplication: (id) => request(`/api/applications/${id}`, { method: 'DELETE' }),
};

