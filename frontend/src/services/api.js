const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include' // Transmit & receive HttpOnly cookies
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const errorMsg = data.message || `Request failed with status ${res.status}`;
      const err = new Error(errorMsg);
      err.status = res.status;
      err.errors = data.errors || [];
      throw err;
    }

    return data;
  } catch (err) {
    console.error(`[API Error] ${endpoint}:`, err.message);
    throw err;
  }
}

export const authApi = {
  login: (credentials) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  }),
  register: (userData) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData)
  }),
  logout: () => request('/auth/logout', {
    method: 'POST'
  }),
  getMe: () => request('/auth/me')
};

export const carsApi = {
  getAll: () => request('/cars'),
  getById: (id) => request(`/cars/${id}`)
};

export const buildsApi = {
  save: (buildData) => request('/builds', {
    method: 'POST',
    body: JSON.stringify(buildData)
  }),
  getMyGarage: () => request('/builds/my-garage'),
  getByShareCode: (shareCode) => request(`/builds/${shareCode}`),
  delete: (id) => request(`/builds/${id}`, {
    method: 'DELETE'
  })
};

export const estimateApi = {
  generatePdfSummary: (payload) => request('/estimate/pdf-summary', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
};
