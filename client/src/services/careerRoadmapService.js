import api from './api.js';

export const careerRoadmapService = {
  /**
   * Generate a new career learning roadmap
   * @param {Object} data - { targetRole, currentLevel, currentSkills, missingSkills, weeklyStudyHours, estimatedDuration }
   * @returns {Promise<Object>}
   */
  async generateRoadmap(data) {
    const response = await api.post('/career-roadmaps/generate', data);
    return response.data;
  },

  /**
   * Get all user roadmaps
   * @returns {Promise<Object>}
   */
  async getUserRoadmaps() {
    const response = await api.get('/career-roadmaps');
    return response.data;
  },

  /**
   * Alias for getUserRoadmaps
   * @returns {Promise<Object>}
   */
  async getRoadmap() {
    return this.getUserRoadmaps();
  },

  /**
   * Get single roadmap by ID
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async getRoadmapById(id) {
    const response = await api.get(`/career-roadmaps/${id}`);
    return response.data;
  },

  /**
   * Update completion status of a topic, project, or milestone
   * @param {string} id
   * @param {Object} data - { phaseIndex, itemType: 'topic'|'project'|'milestone', itemIndex, completed }
   * @returns {Promise<Object>}
   */
  async updateProgress(id, data) {
    const response = await api.put(`/career-roadmaps/${id}/progress`, data);
    return response.data;
  },

  /**
   * Save personal phase notes
   * @param {string} id
   * @param {Object} data - { phaseIndex, notes }
   * @returns {Promise<Object>}
   */
  async updateNotes(id, data) {
    const response = await api.put(`/career-roadmaps/${id}/notes`, data);
    return response.data;
  },

  /**
   * Regenerate roadmap preserving notes & completed items
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async regenerateRoadmap(id) {
    const response = await api.post(`/career-roadmaps/${id}/regenerate`);
    return response.data;
  },

  /**
   * Delete a roadmap
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async deleteRoadmap(id) {
    const response = await api.delete(`/career-roadmaps/${id}`);
    return response.data;
  },
};

export default careerRoadmapService;
