import api from './axios';

export const adminAPI = {
  overview: () => api.get('/admin/overview'),
  logs: (page = 1) => api.get('/admin/logs', { params: { page } }),
  users: (q = '') => api.get('/admin/users', { params: q ? { q } : {} }),
  setUserStatus: (id, status) => api.patch(`/admin/users/${id}/status`, { status }),
  issues: (status = 'open') => api.get('/admin/issues', { params: { status } }),
  updateIssue: (id, data) => api.patch(`/admin/issues/${id}`, data),
};
