import apiClient from '../../services/apiClient';

export const academicsApi = {
  listSubjects: () => apiClient.get('/subjects'),
  createSubject: (data) => apiClient.post('/subjects', data),
  updateSubject: (id, data) => apiClient.put(`/subjects/${id}`, data),
  deleteSubject: (id) => apiClient.delete(`/subjects/${id}`),

  listDivisions: () => apiClient.get('/divisions'),
  createDivision: (data) => apiClient.post('/divisions', data),
  updateDivision: (id, data) => apiClient.put(`/divisions/${id}`, data),
  deleteDivision: (id) => apiClient.delete(`/divisions/${id}`),
};