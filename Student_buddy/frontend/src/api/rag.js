import api from './axios';

export const ragAPI = {
  ask: (data) => api.post('/rag/ask', data),
  history: (params) => api.get('/rag/history', { params }),
};