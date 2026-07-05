import apiClient from '../../services/apiClient';

export const analyticsApi = {
  overall: (params) => apiClient.get('/analytics/overall', { params }),
  subjectWise: (params) => apiClient.get('/analytics/subject-wise', { params }),
  studentWise: (params) => apiClient.get('/analytics/student-wise', { params }),
  classAverage: (params) => apiClient.get('/analytics/class-average', { params }),
  defaulters: (params) => apiClient.get('/analytics/defaulters', { params }),
  rankings: (params) => apiClient.get('/analytics/rankings', { params }),
  trend: (params) => apiClient.get('/analytics/trend', { params }),
};