// Always use /api so when frontend is served from same server as API, same origin = no CORS
const BASE = '/api';

async function request(path, options = {}) {
  const token = typeof window !== 'undefined' && localStorage.getItem('college_marketplace_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { ...options, headers });
  } catch (err) {
    throw new Error('Cannot reach server. Is the backend running?');
  }
  const contentType = res.headers.get('content-type');
  const data = contentType?.includes('application/json')
    ? await res.json().catch(() => ({}))
    : {};
  if (!res.ok) {
    const msg =
      data.message ||
      data.error ||
      (Array.isArray(data.errors) && data.errors[0]?.msg ? data.errors[0].msg : null) ||
      (res.status === 401 ? 'Please log in again.' : null) ||
      `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
