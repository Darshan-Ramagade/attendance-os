import apiClient from '../../services/apiClient';

export const historyApi = {
  query: (filters) => apiClient.get('/history', { params: filters }),
  softDelete: (recordId) => apiClient.delete(`/history/records/${recordId}`),
  listTrash: () => apiClient.get('/history/trash'),
  restore: (recordId) => apiClient.post(`/history/trash/${recordId}/restore`),
  purge: (recordId) => apiClient.delete(`/history/trash/${recordId}/purge`),
  auditLog: () => apiClient.get('/history/audit-log'),
};