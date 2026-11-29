import api from './api.js';

export const interviewService = {
  /**
   * Start a new mock interview session
   * @param {Object} data - { targetRole, experienceLevel, interviewType, difficulty, targetQuestionCount, resumeId, jobMatchId }
   * @returns {Promise<Object>}
   */
  async startInterview(data) {
    const response = await api.post('/interviews/start', data);
    return response.data;
  },

  /**
   * Submit answer to current question and obtain next question
   * @param {string} id
   * @param {Object} data - { answer }
   * @returns {Promise<Object>}
   */
  async submitAnswer(id, data) {
    const response = await api.post(`/interviews/${id}/answer`, data);
    return response.data;
  },

  /**
   * Complete interview and generate Bar Raiser evaluation
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async completeInterview(id) {
    const response = await api.post(`/interviews/${id}/complete`);
    return response.data;
  },

  /**
   * Get all past interviews
   * @returns {Promise<Object>}
   */
  async getUserInterviews() {
    const response = await api.get('/interviews');
    return response.data;
  },

  /**
   * Alias for getUserInterviews
   * @returns {Promise<Object>}
   */
  async getHistory() {
    return this.getUserInterviews();
  },

  /**
   * Get single interview details by ID
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async getInterviewById(id) {
    const response = await api.get(`/interviews/${id}`);
    return response.data;
  },

  /**
   * Delete an interview session
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async deleteInterview(id) {
    const response = await api.delete(`/interviews/${id}`);
    return response.data;
  },
};

export default interviewService;
