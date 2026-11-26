import api from './api.js';

export const applicationAssistantService = {
  /**
   * Generate AI cover letter
   */
  async generateCoverLetter(data) {
    const response = await api.post('/application-assistant/cover-letter', data);
    return response.data;
  },

  /**
   * Generate recruiter outreach message (LinkedIn, follow-up, referral)
   */
  async generateOutreach(data) {
    const response = await api.post('/application-assistant/outreach', data);
    return response.data;
  },

  /**
   * Generate formal job application email
   */
  async generateEmail(data) {
    const response = await api.post('/application-assistant/email', data);
    return response.data;
  },

  /**
   * Generate answers to application screening questions
   */
  async generateAnswer(data) {
    const response = await api.post('/application-assistant/answer', data);
    return response.data;
  },

  /**
   * Tailor resume for job and save to Resume Studio
   */
  async tailorResume(data) {
    const response = await api.post('/application-assistant/tailor-resume', data);
    return response.data;
  },

  /**
   * Get user's saved application documents
   */
  async getDocuments(type) {
    const params = type ? { type } : {};
    const response = await api.get('/application-documents', { params });
    return response.data;
  },

  /**
   * Get single application document
   */
  async getDocumentById(id) {
    const response = await api.get(`/application-documents/${id}`);
    return response.data;
  },

  /**
   * Update application document
   */
  async updateDocument(id, data) {
    const response = await api.put(`/application-documents/${id}`, data);
    return response.data;
  },

  /**
   * Delete application document
   */
  async deleteDocument(id) {
    const response = await api.delete(`/application-documents/${id}`);
    return response.data;
  },
};
