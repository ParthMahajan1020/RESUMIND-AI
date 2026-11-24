import api from './api.js';

export const analysisService = {
  /**
   * Trigger AI analysis for a resume
   * @param {string} resumeId
   * @returns {Promise<Object>}
   */
  async analyzeResume(resumeId) {
    const response = await api.post(`/resume/${resumeId}/analyze`);
    return response.data;
  },

  /**
   * Get latest analysis for a resume
   * @param {string} resumeId
   * @returns {Promise<Object>}
   */
  async getResumeAnalysis(resumeId) {
    const response = await api.get(`/resume/${resumeId}/analysis`);
    return response.data;
  },

  /**
   * Fetch user's analysis history
   * @returns {Promise<Object>}
   */
  async getUserAnalyses() {
    const response = await api.get('/analyses');
    return response.data;
  },

  /**
   * Delete an analysis record
   * @param {string} analysisId
   * @returns {Promise<Object>}
   */
  async deleteAnalysis(analysisId) {
    const response = await api.delete(`/analyses/${analysisId}`);
    return response.data;
  },
};

export default analysisService;
