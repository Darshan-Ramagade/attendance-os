import apiClient from '../../services/apiClient';

export const reportsApi = {
  downloadAttendanceReport: (params) =>
    apiClient.get('/reports/attendance', { params, responseType: 'blob' }),
  downloadPercentageReport: (params) =>
    apiClient.get('/reports/percentage', { params, responseType: 'blob' }),
};

export function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}