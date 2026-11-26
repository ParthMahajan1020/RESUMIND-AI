import api from './api.js';

export const recruiterSimulatorService = {
  /**
   * Run recruiter screening simulation
   */
  async analyzeProfile(data) {
    const response = await api.post('/recruiter-reviews/analyze', data);
    return response.data;
  },

  /**
   * Get all recruiter review evaluations for user
   */
  async getReviews() {
    const response = await api.get('/recruiter-reviews');
    return response.data;
  },

  /**
   * Get single recruiter review report by ID
   */
  async getReviewById(id) {
    const response = await api.get(`/recruiter-reviews/${id}`);
    return response.data;
  },

  /**
   * Delete a recruiter review
   */
  async deleteReview(id) {
    const response = await api.delete(`/recruiter-reviews/${id}`);
    return response.data;
  },
};
