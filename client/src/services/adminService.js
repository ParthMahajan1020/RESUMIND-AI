import api from './api.js';

export const adminService = {
  // Auth
  login: (email, password) => api.post('/admin/auth/login', { email, password }),
  verifyMfa: (mfaChallengeToken, otp) =>
    api.post('/admin/auth/mfa/verify', { mfaChallengeToken, otp }),
  resendMfa: (mfaChallengeToken) =>
    api.post('/admin/auth/mfa/resend', { mfaChallengeToken }),
  logout: () => api.post('/admin/auth/logout'),
  getMe: () => api.get('/admin/auth/me'),
  updateProfile: (data) => api.patch('/admin/auth/profile', data),
  changePassword: (data) => api.patch('/admin/auth/password', data),

  // Dashboard
  getDashboardOverview: (params) => api.get('/admin/dashboard/overview', { params }),
  getDashboardTrends: (params) => api.get('/admin/dashboard/trends', { params }),
  getFeatureUsage: (params) => api.get('/admin/dashboard/feature-usage', { params }),

  // Users
  listUsers: (params) => api.get('/admin/users', { params }),
  exportUsersCsv: (params) =>
    api.get('/admin/users/export', { params, responseType: 'blob' }),
  getUserDetails: (id) => api.get(`/admin/users/${id}`),
  getUserActivity: (id, params) => api.get(`/admin/users/${id}/activity`, { params }),
  updateUserStatus: (id, status, reason) =>
    api.patch(`/admin/users/${id}/status`, { status, reason }),
  addUserNote: (id, note) => api.post(`/admin/users/${id}/notes`, { note }),
  requestUserDeletion: (id, confirmEmail, reason) =>
    api.post(`/admin/users/${id}/deletion-request`, { confirmEmail, reason }),
  accessSensitiveDocuments: (id, reason) =>
    api.post(`/admin/users/${id}/sensitive-access`, { reason }),

  // Activity
  listActivity: (params) => api.get('/admin/activity', { params }),
  getActivityById: (id) => api.get(`/admin/activity/${id}`),

  // AI Usage
  getAIUsageOverview: (params) => api.get('/admin/ai-usage/overview', { params }),
  getAIUsageTrends: (params) => api.get('/admin/ai-usage/trends', { params }),
  getAIUsageByFeature: (params) => api.get('/admin/ai-usage/by-feature', { params }),
  getAIUsageByUser: (params) => api.get('/admin/ai-usage/by-user', { params }),

  // Platform Analytics
  getUserAnalytics: (params) => api.get('/admin/analytics/users', { params }),
  getFeatureAnalytics: (params) => api.get('/admin/analytics/features', { params }),
  getEngagementAnalytics: (params) => api.get('/admin/analytics/engagement', { params }),

  // System Health
  getSystemHealth: () => api.get('/admin/system/health'),
  getSystemMetrics: (params) => api.get('/admin/system/metrics', { params }),
  getSystemEvents: (params) => api.get('/admin/system/events', { params }),

  // Audit Logs
  listAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
  exportAuditLogsCsv: (params) =>
    api.get('/admin/audit-logs/export', { params, responseType: 'blob' }),

  // Settings & Admin Team
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data) => api.patch('/admin/settings', data),
  listAdmins: () => api.get('/admin/settings/admins'),
  createAdmin: (data) => api.post('/admin/settings/admins', data),
  updateAdmin: (id, data) => api.patch(`/admin/settings/admins/${id}`, data)
};

export default adminService;
