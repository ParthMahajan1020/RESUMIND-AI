import api from './api.js';

export const jobMatchService = {
  /**
   * Run job match evaluation
   * @param {Object} data - { resumeId, jobTitle, companyName, jobDescription }
   * @returns {Promise<Object>}
   */
  async createJobMatch(data) {
    const response = await api.post('/job-matches', data);
    return response.data;
  },

  /**
   * Fetch all past job match comparisons
   * @returns {Promise<Object>}
   */
  async getJobMatches() {
    const response = await api.get('/job-matches');
    return response.data;
  },

  /**
   * Fetch single job match record
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async getJobMatchById(id) {
    const response = await api.get(`/job-matches/${id}`);
    return response.data;
  },

  /**
   * Delete a job match record
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async deleteJobMatch(id) {
    const response = await api.delete(`/job-matches/${id}`);
    return response.data;
  },
};

export default jobMatchService;
