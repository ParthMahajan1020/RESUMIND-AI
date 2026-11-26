import api from './api.js';

export const jobService = {
  /**
   * Search and filter jobs
   */
  async getJobs(params = {}) {
    const response = await api.get('/jobs', { params });
    return response.data;
  },

  /**
   * Get single job by ID
   */
  async getJobById(id) {
    const response = await api.get(`/jobs/${id}`);
    return response.data;
  },

  /**
   * Post manual job entry
   */
  async addManualJob(data) {
    const response = await api.post('/jobs/manual', data);
    return response.data;
  },

  /**
   * Calculate compatibility between job and resume
   */
  async matchJob(id, resumeId) {
    const response = await api.post(`/jobs/${id}/match`, { resumeId });
    return response.data;
  },

  /**
   * Save a job for later
   */
  async saveJob(jobId, notes = '') {
    const response = await api.post(`/saved-jobs/${jobId}`, { notes });
    return response.data;
  },

  /**
   * Get user's saved jobs list
   */
  async getSavedJobs() {
    const response = await api.get('/saved-jobs');
    return response.data;
  },

  /**
   * Remove job from saved list
   */
  async removeSavedJob(jobId) {
    const response = await api.delete(`/saved-jobs/${jobId}`);
    return response.data;
  },
};
