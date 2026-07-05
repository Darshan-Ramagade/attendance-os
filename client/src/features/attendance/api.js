import apiClient from '../../services/apiClient';


export const attendanceApi = {
  getOrCreateSession: (params) => apiClient.get('/attendance/session', { params }),
  updateRecord: (recordId, data) => apiClient.patch(`/attendance/records/${recordId}`, data),
  bulkMark: (sessionId, status) => apiClient.post(`/attendance/sessions/${sessionId}/bulk-mark`, { status }),
  finalize: (sessionId) => apiClient.post(`/attendance/sessions/${sessionId}/finalize`),
  reopen: (sessionId) => apiClient.post(`/attendance/sessions/${sessionId}/reopen`),
  resyncRoster: (sessionId) => apiClient.post(`/attendance/sessions/${sessionId}/resync`),
};