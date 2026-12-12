import api from './axios';

export const notificationAPI = {
  list: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/all/read'),
  dismiss: (id) => api.delete(`/notifications/${id}`),
};
