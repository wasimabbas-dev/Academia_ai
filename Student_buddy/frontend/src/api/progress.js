import api from './axios';

export const progressAPI = {
  report: (period = 'week') => api.get('/progress', { params: { period } }),
  leaderboard: () => api.get('/leaderboard'),
};
