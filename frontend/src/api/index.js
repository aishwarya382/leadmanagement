import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401 && err.config?.url?.includes('/api/auth/') && !window.location.pathname.includes('/login')) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (data) => api.post('/api/auth/login', data),
  register: (data) => api.post('/api/auth/register', data),
  getUsers: () => api.get('/api/auth/users'),
  toggleUser: (id) => api.put(`/api/auth/users/${id}/toggle`),
};

export const leadApi = {
  getAll: (params) => api.get('/api/leads', { params }),
  getById: (id) => api.get(`/api/leads/${id}`),
  create: (data) => api.post('/api/leads', data),
  update: (id, data) => api.put(`/api/leads/${id}`, data),
  updateStatus: (id, data) => api.patch(`/api/leads/${id}/status`, data),
  delete: (id) => api.delete(`/api/leads/${id}`),
  getDashboard: () => api.get('/api/leads/dashboard'),
  exportCsv: () => api.get('/api/leads/export', { responseType: 'blob' }),
  addFollowUp: (data) => api.post('/api/leads/followup', data),
  getFollowUps: (id) => api.get(`/api/leads/${id}/followups`),
};

export const documentApi = {
  upload: (formData) => api.post('/api/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getByLead: (leadId) => api.get(`/api/documents/lead/${leadId}`),
  delete: (id) => api.delete(`/api/documents/${id}`),
};

export default api;
