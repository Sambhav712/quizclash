import { apiRequest } from './apiClient.js';
import { useAuthStore } from '../store/authStore.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL;

export const adminApi = {
  getAnalytics: () => apiRequest('/admin/analytics'),

  listQuestions: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return apiRequest(`/admin/questions${qs ? `?${qs}` : ''}`);
  },
  createQuestion: (payload) =>
    apiRequest('/admin/questions', { method: 'POST', body: JSON.stringify(payload) }),
  updateQuestion: (id, payload) =>
    apiRequest(`/admin/questions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateQuestionStatus: (id, status) =>
    apiRequest(`/admin/questions/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteQuestion: (id) => apiRequest(`/admin/questions/${id}`, { method: 'DELETE' }),
  bulkImportQuestions: (payload) =>
    apiRequest('/admin/questions/import', { method: 'POST', body: JSON.stringify(payload) }),
  uploadPdfQuestions: async (formData) => {
    const token = useAuthStore.getState().accessToken;
    const res = await fetch(`${API_BASE}/admin/questions/upload-pdf`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
      credentials: 'include',
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json?.error?.message || `Upload failed (${res.status})`);
    }
    return json.data;
  },

  listTopics: () => apiRequest('/admin/topics'),
  createTopic: (payload) =>
    apiRequest('/admin/topics', { method: 'POST', body: JSON.stringify(payload) }),
  updateTopic: (id, payload) =>
    apiRequest(`/admin/topics/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTopic: (id) => apiRequest(`/admin/topics/${id}`, { method: 'DELETE' }),

  getSettings: () => apiRequest('/admin/settings'),
  updateSettings: (payload) =>
    apiRequest('/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),

  listUsers: (search = '') =>
    apiRequest(`/admin/users${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  banUser: (id, banned, reason = '') =>
    apiRequest(`/admin/users/${id}/ban`, {
      method: 'PATCH',
      body: JSON.stringify({ banned, reason }),
    }),
  changeUserRole: (id, role) =>
    apiRequest(`/admin/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),

  listRooms: (status = '') =>
    apiRequest(`/admin/rooms${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  endRoom: (id) => apiRequest(`/admin/rooms/${id}/end`, { method: 'POST' }),

  listReports: (status = '') =>
    apiRequest(`/admin/reports${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  resolveReport: (id, status, resolutionNote = '') =>
    apiRequest(`/admin/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, resolutionNote }),
    }),

  listAuditLogs: () => apiRequest('/admin/audit-logs'),
};

