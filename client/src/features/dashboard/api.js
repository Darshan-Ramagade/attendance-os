import apiClient from '../../services/apiClient';

export const dashboardApi = {
  getSummary: () => apiClient.get('/dashboard/summary'),
};