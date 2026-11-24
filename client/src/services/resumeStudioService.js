import api from './api.js';

export const resumeStudioService = {
  /**
   * Fetch all resume versions for the user
   * @returns {Promise<Object>}
   */
  async getVersions() {
    const response = await api.get('/resume-studio/versions');
    return response.data;
  },

  /**
   * Fetch single version by ID
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async getVersion(id) {
    const response = await api.get(`/resume-studio/versions/${id}`);
    return response.data;
  },

  /**
   * Create a new resume version
   * @param {Object} data - { versionName, targetRole, sourceResumeId, initialData }
   * @returns {Promise<Object>}
   */
  async createVersion(data) {
    const response = await api.post('/resume-studio/versions', data);
    return response.data;
  },

  /**
   * Update an existing version
   * @param {string} id
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  async updateVersion(id, data) {
    const response = await api.put(`/resume-studio/versions/${id}`, data);
    return response.data;
  },

  /**
   * Delete a resume version
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async deleteVersion(id) {
    const response = await api.delete(`/resume-studio/versions/${id}`);
    return response.data;
  },

  /**
   * Call AI tools for summary, bullet, or skills
   * @param {Object} payload - { actionType: 'summary'|'bullet'|'skills', summary, bulletText, targetRole, existingSkills }
   * @returns {Promise<Object>}
   */
  async aiImprove(payload) {
    const response = await api.post('/resume-studio/ai/improve', payload);
    return response.data;
  },
};

export default resumeStudioService;
