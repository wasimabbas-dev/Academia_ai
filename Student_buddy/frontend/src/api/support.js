import api from './axios';

export const supportAPI = {
  listMine: () => api.get('/support'),
  create: (data) => api.post('/support', data),
};
