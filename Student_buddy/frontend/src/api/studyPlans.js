import api from './axios';

export const studyPlanAPI = {
  list: () => api.get('/study-plans'),
  generate: (data) => api.post('/study-plans', data),
  updateSession: (planId, sessionId, data) => api.patch(`/study-plans/${planId}/sessions/${sessionId}`, data),
  delete: (id) => api.delete(`/study-plans/${id}`),
};
