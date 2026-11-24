import api from './api.js';

export const skillAssessmentService = {
  /**
   * Generate a new skill assessment
   * @param {Object} data - { skill, difficulty, questionCount, resumeId }
   * @returns {Promise<Object>}
   */
  async generateAssessment(data) {
    const response = await api.post('/skill-assessments/generate', data);
    return response.data;
  },

  /**
   * Submit candidate answers for evaluation
   * @param {string} id - Assessment ID
   * @param {Object} data - { answers: [{ questionId, userAnswer }] }
   * @returns {Promise<Object>}
   */
  async submitAssessment(id, data) {
    const response = await api.post(`/skill-assessments/${id}/submit`, data);
    return response.data;
  },

  /**
   * Get all assessments for current user
   * @returns {Promise<Object>}
   */
  async getUserAssessments() {
    const response = await api.get('/skill-assessments');
    return response.data;
  },

  /**
   * Get single assessment details by ID
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async getAssessmentById(id) {
    const response = await api.get(`/skill-assessments/${id}`);
    return response.data;
  },

  /**
   * Get claimed vs verified skills summary
   * @returns {Promise<Object>}
   */
  async getSkillsSummary() {
    const response = await api.get('/skill-assessments/skills/summary');
    return response.data;
  },
};

export default skillAssessmentService;
