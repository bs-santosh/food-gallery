const API_URL = process.env.REACT_APP_BACKEND_URL;

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const authHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const handleRes = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Request failed');
  return data;
};

export const api = {
  register: (body) =>
    fetch(`${API_URL}/api/auth/register`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),

  login: (body) =>
    fetch(`${API_URL}/api/auth/login`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),

  socialLogin: (body) =>
    fetch(`${API_URL}/api/auth/social-login`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),

  getMe: () =>
    fetch(`${API_URL}/api/auth/me`, { headers: { ...authHeader() } }).then(handleRes),

  uploadPhoto: (imageBase64) =>
    fetch(`${API_URL}/api/photos/upload`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ image: imageBase64 }),
    }).then(handleRes),

  getPhotos: () =>
    fetch(`${API_URL}/api/photos`, { headers: { ...authHeader() } }).then(handleRes),

  getPhoto: (id) =>
    fetch(`${API_URL}/api/photos/${id}`, { headers: { ...authHeader() } }).then(handleRes),

  analyzePhoto: (id) =>
    fetch(`${API_URL}/api/photos/${id}/analyze`, { method: 'POST', headers: getHeaders() }).then(handleRes),

  updateTags: (id, tags) =>
    fetch(`${API_URL}/api/photos/${id}/tags`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ tags }),
    }).then(handleRes),

  deletePhoto: (id) =>
    fetch(`${API_URL}/api/photos/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleRes),

  getSchedules: () =>
    fetch(`${API_URL}/api/schedules`, { headers: { ...authHeader() } }).then(handleRes),

  createSchedule: (body) =>
    fetch(`${API_URL}/api/schedules`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),

  updateSchedule: (id, body) =>
    fetch(`${API_URL}/api/schedules/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),

  deleteSchedule: (id) =>
    fetch(`${API_URL}/api/schedules/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleRes),

  getRewards: () =>
    fetch(`${API_URL}/api/rewards`, { headers: { ...authHeader() } }).then(handleRes),

  updateProfile: (body) =>
    fetch(`${API_URL}/api/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }).then(handleRes),
};
