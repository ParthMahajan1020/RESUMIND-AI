import api from './api.js';

export const jobApplicationService = {
  /**
   * Create a new job application to track
   */
  async createApplication(data) {
    const response = await api.post('/applications', data);
    return response.data;
  },

  /**
   * Get all tracked job applications with optional filter
   */
  async getApplications(params = {}) {
    const response = await api.get('/applications', { params });
    return response.data;
  },

  /**
   * Get application details by ID
   */
  async getApplicationById(id) {
    const response = await api.get(`/applications/${id}`);
    return response.data;
  },

  /**
   * Update application details
   */
  async updateApplication(id, data) {
    const response = await api.put(`/applications/${id}`, data);
    return response.data;
  },

  /**
   * Quick status change (e.g. moving between Kanban stages)
   */
  async updateStatus(id, status, note = '') {
    const response = await api.patch(`/applications/${id}/status`, { status, note });
    return response.data;
  },

  /**
   * Delete application record
   */
  async deleteApplication(id) {
    const response = await api.delete(`/applications/${id}`);
    return response.data;
  },

  /**
   * Get application funnel and conversion analytics
   */
  async getAnalytics() {
    const response = await api.get('/applications/analytics');
    return response.data;
  },

  /**
   * Get follow-up deadlines and scheduled interviews
   */
  async getReminders() {
    const response = await api.get('/applications/reminders');
    return response.data;
  },
};

export default jobApplicationService;
