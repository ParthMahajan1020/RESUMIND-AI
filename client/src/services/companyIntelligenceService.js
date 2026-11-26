import api from './api.js';

export const companyIntelligenceService = {
  /**
   * Generate company research and intelligence report
   */
  async generateResearch(data) {
    const response = await api.post('/company-intelligence/research', data);
    return response.data;
  },

  /**
   * Generate company-specific interview prep
   */
  async generateInterviewPrep(data) {
    const response = await api.post('/company-intelligence/interview-prep', data);
    return response.data;
  },

  /**
   * Get list of saved company intelligence reports
   */
  async getResearchList() {
    const response = await api.get('/company-intelligence');
    return response.data;
  },

  /**
   * Get single company research report
   */
  async getResearchById(id) {
    const response = await api.get(`/company-intelligence/${id}`);
    return response.data;
  },

  /**
   * Delete company research report
   */
  async deleteResearch(id) {
    const response = await api.delete(`/company-intelligence/${id}`);
    return response.data;
  },
};
