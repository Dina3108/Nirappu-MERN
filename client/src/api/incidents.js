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

export function fetchIncidents(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters.severity && filters.severity !== 'all') params.set('severity', filters.severity);
  if (filters.search && filters.search.trim()) params.set('search', filters.search.trim());

  const qs = params.toString();
  return request(`/api/incidents${qs ? `?${qs}` : ''}`);
}

export function createIncident(payload) {
  return request('/api/incidents', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateIncident(id, payload) {
  return request(`/api/incidents/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function addTimelineNote(id, payload) {
  return request(`/api/incidents/${id}/notes`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteIncident(id) {
  return request(`/api/incidents/${id}`, {
    method: 'DELETE',
  });
}

