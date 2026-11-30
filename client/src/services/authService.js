import api from './api.js';

/**
 * Authentication service handling all auth API interactions
 */
export const authService = {
  /**
   * Register a new user
   * @param {Object} userData - { fullName, email, password }
   * @returns {Promise<Object>} Response data
   */
  async register(userData) {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  /**
   * Verify registration email OTP
   * @param {Object} data - { email, otp }
   * @returns {Promise<Object>} Response data with user object
   */
  async verifyEmailOtp(data) {
    const response = await api.post('/auth/verify-email-otp', data);
    return response.data;
  },

  /**
   * Resend registration email OTP
   * @param {Object} data - { email }
   * @returns {Promise<Object>}
   */
  async resendEmailOtp(data) {
    const response = await api.post('/auth/resend-email-otp', data);
    return response.data;
  },

  /**
   * Request password reset code
   * @param {Object} data - { email }
   * @returns {Promise<Object>}
   */
  async forgotPassword(data) {
    const response = await api.post('/auth/forgot-password', data);
    return response.data;
  },

  /**
   * Verify password reset OTP
   * @param {Object} data - { email, otp }
   * @returns {Promise<Object>}
   */
  async verifyResetOtp(data) {
    const response = await api.post('/auth/verify-reset-otp', data);
    return response.data;
  },

  /**
   * Reset password with OTP and new password
   * @param {Object} data - { email, otp, newPassword }
   * @returns {Promise<Object>}
   */
  async resetPassword(data) {
    const response = await api.post('/auth/reset-password', data);
    return response.data;
  },

  /**
   * Resend password reset OTP
   * @param {Object} data - { email }
   * @returns {Promise<Object>}
   */
  async resendResetOtp(data) {
    const response = await api.post('/auth/resend-reset-otp', data);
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
