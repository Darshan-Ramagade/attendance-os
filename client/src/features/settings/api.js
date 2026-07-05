import apiClient from '../../services/apiClient';

export const settingsApi = {
  getProfile: () => apiClient.get('/teachers/me'),
  updateProfile: (data) => apiClient.put('/teachers/me', data),
  updateSettings: (data) => apiClient.put('/teachers/me/settings', data),
  changePassword: (data) => apiClient.put('/teachers/me/password', data),

  listHolidays: () => apiClient.get('/holidays'),
  createHoliday: (data) => apiClient.post('/holidays', data),
  deleteHoliday: (id) => apiClient.delete(`/holidays/${id}`),

  listTimetable: () => apiClient.get('/timetable'),
  createTimetableEntry: (data) => apiClient.post('/timetable', data),
  deleteTimetableEntry: (id) => apiClient.delete(`/timetable/${id}`),

  exportBackup: () => apiClient.get('/backup/export', { responseType: 'blob' }),
};