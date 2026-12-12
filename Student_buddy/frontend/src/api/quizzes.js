import api from './axios';

export const quizAPI = {
  list: () => api.get('/quizzes'),
  create: (data) => api.post('/quizzes', data),
  generate: (data) => api.post('/quizzes/generate', data),
  submit: (id, answers) => api.post(`/quizzes/${id}/submit`, { answers }),
  getQuizResult: (id) => api.get(`/quizzes/${id}/result`),
  delete: (id) => api.delete(`/quizzes/${id}`),
};
export const getQuizResult = async (id) => {
  const response = await api.get(`/quizzes/${id}/result`);
  return response.data;
};
