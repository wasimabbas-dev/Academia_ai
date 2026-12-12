import api from './axios';

export const materialAPI = {
  list: () => api.get('/materials'),
  upload: (formData) => api.post('/materials/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  openFile: (id) => api.get(`/materials/${id}/file`, { responseType: 'blob' }),
  getText: (id) => api.get(`/materials/${id}/text`),
  delete: (id) => api.delete(`/materials/${id}`),
};
