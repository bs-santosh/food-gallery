const API_URL = process.env.REACT_APP_BACKEND_URL;

const getHeaders = () => {
  const token = localStorage.getItem('token');
  return { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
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
  // Auth
  register: (body) => fetch(`${API_URL}/api/auth/register`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),
  login: (body) => fetch(`${API_URL}/api/auth/login`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),
  googleAuth: (credential) => fetch(`${API_URL}/api/auth/google`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ credential }) }).then(handleRes),
  socialLogin: (body) => fetch(`${API_URL}/api/auth/social-login`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),
  getMe: () => fetch(`${API_URL}/api/auth/me`, { headers: { ...authHeader() } }).then(handleRes),

  // Photos
  uploadPhoto: (imageBase64) => fetch(`${API_URL}/api/photos/upload`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ image: imageBase64 }) }).then(handleRes),
  getPhotos: () => fetch(`${API_URL}/api/photos`, { headers: { ...authHeader() } }).then(handleRes),
  getPhoto: (id) => fetch(`${API_URL}/api/photos/${id}`, { headers: { ...authHeader() } }).then(handleRes),
  analyzePhoto: (id) => fetch(`${API_URL}/api/photos/${id}/analyze`, { method: 'POST', headers: getHeaders() }).then(handleRes),
  updateTags: (id, tags) => fetch(`${API_URL}/api/photos/${id}/tags`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify({ tags }) }).then(handleRes),
  deletePhoto: (id) => fetch(`${API_URL}/api/photos/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleRes),

  // Schedules
  getSchedules: () => fetch(`${API_URL}/api/schedules`, { headers: { ...authHeader() } }).then(handleRes),
  createSchedule: (body) => fetch(`${API_URL}/api/schedules`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),
  updateSchedule: (id, body) => fetch(`${API_URL}/api/schedules/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),
  deleteSchedule: (id) => fetch(`${API_URL}/api/schedules/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleRes),

  // Rewards
  getRewards: () => fetch(`${API_URL}/api/rewards`, { headers: { ...authHeader() } }).then(handleRes),

  // Profile
  updateProfile: (body) => fetch(`${API_URL}/api/profile`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),

  // Tracking
  getDailyTracking: (date) => fetch(`${API_URL}/api/tracking/daily?date=${date || new Date().toISOString().split('T')[0]}`, { headers: { ...authHeader() } }).then(handleRes),
  updateGoals: (body) => fetch(`${API_URL}/api/tracking/goals`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),
  getTrends: (period) => fetch(`${API_URL}/api/tracking/trends?period=${period || 'week'}`, { headers: { ...authHeader() } }).then(handleRes),

  // Food Search
  searchFoods: (q) => fetch(`${API_URL}/api/foods/search?q=${encodeURIComponent(q)}`, { headers: { ...authHeader() } }).then(handleRes),
  getCustomFoods: () => fetch(`${API_URL}/api/foods/custom`, { headers: { ...authHeader() } }).then(handleRes),
  addCustomFood: (body) => fetch(`${API_URL}/api/foods/custom`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleRes),
};
