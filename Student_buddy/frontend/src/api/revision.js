import api from './axios';

export const revisionAPI = {
  list: () => api.get('/revision'),
  review: (id, grade) => api.post(`/revision/${id}/review`, { grade }),
};
