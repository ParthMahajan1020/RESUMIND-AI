import api from './api.js';

/**
 * Authentication service handling all auth API interactions
 */
export const authService = {
  /**
   * Register a new user
   * @param {Object} userData - { fullName, email, password }
   * @returns {Promise<Object>} Response data containing user object
   */
  async register(userData) {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  /**
   * Log in user
   * @param {Object} credentials - { email, password }
   * @returns {Promise<Object>} Response data containing user object
   */
  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  /**
   * Log out current user and clear server session cookie
   * @returns {Promise<Object>}
   */
  async logout() {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  /**
   * Fetch currently authenticated user session
   * @returns {Promise<Object>} Response data containing user object
   */
  async getCurrentUser() {
    const response = await api.get('/auth/me');
    return response.data;
  },

  /**
   * Update user profile and career preferences
   * @param {Object} profileData
   * @returns {Promise<Object>} Response data containing updated user object
   */
  async updateProfile(profileData) {
    const response = await api.put('/auth/profile', profileData);
    return response.data;
  },
};

export default authService;
