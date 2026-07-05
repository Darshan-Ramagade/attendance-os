import apiClient from '../../services/apiClient';

export const rosterApi = {
  previewFile: (file) => {
    const formData = new FormData();
    formData.append('rosterFile', file);
    return apiClient.post('/roster/preview/file', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  previewPaste: (text) => apiClient.post('/roster/preview/paste', { text }),
  commit: (divisionId, students) => apiClient.post('/roster/commit', { divisionId, students }),
  listForDivision: (divisionId) => apiClient.get(`/roster/${divisionId}`),
};