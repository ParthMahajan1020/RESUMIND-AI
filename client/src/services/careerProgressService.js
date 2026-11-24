import api from './api.js';

export const careerProgressService = {
  /**
   * Get career readiness score and module totals
   * @returns {Promise<Object>}
   */
  async getOverview() {
    const response = await api.get('/career-progress/overview');
    return response.data;
  },

  /**
   * Get historical skill assessment scores for charting
   * @returns {Promise<Object>}
   */
  async getSkillProgress() {
    const response = await api.get('/career-progress/skills');
    return response.data;
  },

  /**
   * Get historical interview performance scores
   * @returns {Promise<Object>}
   */
  async getInterviewProgress() {
    const response = await api.get('/career-progress/interviews');
    return response.data;
  },

  /**
   * Get unified chronological activity timeline
   * @returns {Promise<Object>}
   */
  async getTimeline() {
    const response = await api.get('/career-progress/timeline');
    return response.data;
  },

  /**
   * Get data-driven actionable career recommendations
   * @returns {Promise<Object>}
   */
  async getRecommendations() {
    const response = await api.get('/career-progress/recommendations');
    return response.data;
  },
};

export default careerProgressService;
