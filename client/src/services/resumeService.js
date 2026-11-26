import api from './api.js';

/**
 * Service handling resume uploads and history operations
 */
export const resumeService = {
  /**
   * Upload a resume file using multipart/form-data
   * @param {File} file - Resume file (PDF, DOC, DOCX up to 10MB)
   * @param {Function} onProgress - Optional progress callback (percent)
   * @returns {Promise<Object>} API response data with resume record
   */
  async uploadResume(file, onProgress) {
    const formData = new FormData();
    formData.append('resume', file);

    const response = await api.post('/resume/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    });

    return response.data;
  },

  /**
   * Fetch user's uploaded resume history
   * @returns {Promise<Object>} { success, count, resumes }
   */
  async getHistory() {
    const response = await api.get('/resume/history');
    return response.data;
  },

  /**
   * Alias for getHistory() to retrieve all uploaded resumes
   * @returns {Promise<Object>} { success, count, resumes }
   */
  async getAllResumes() {
    return this.getHistory();
  },

  /**
   * Fetch dashboard statistics
   * @returns {Promise<Object>} { success, stats: { resumesUploaded, ... } }
   */
  async getStats() {
    const response = await api.get('/resume/stats');
    return response.data;
  },

  /**
   * Fetch single resume by ID
   * @param {string} resumeId
   * @returns {Promise<Object>}
   */
  async getResume(resumeId) {
    const response = await api.get(`/resume/${resumeId}`);
    return response.data;
  },

  /**
   * Download original resume file
   * @param {string} resumeId
   * @param {string} filename
   */
  async downloadResume(resumeId, filename = 'resume.pdf') {
    const response = await api.get(`/resume/${resumeId}/download`, {
      responseType: 'blob',
    });
    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  },

  /**
   * Delete an uploaded resume
   * @param {string} resumeId
   * @returns {Promise<Object>}
   */
  async deleteResume(resumeId) {
    const response = await api.delete(`/resume/${resumeId}`);
    return response.data;
  },
};

export default resumeService;
