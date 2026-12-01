import express from 'express';
import {
  protectAdmin,
  requireAdminRoles
} from '../middleware/adminAuthMiddleware.js';
import { adminAuthRateLimiter } from '../middleware/rateLimiter.js';

import {
  adminLogin,
  verifyAdminMfa,
  resendAdminMfa,
  adminLogout,
  getAdminMe,
  updateAdminProfile,
  changeAdminPassword
} from '../controllers/admin/adminAuthController.js';
import {
  getDashboardOverview,
  getDashboardTrends,
  getFeatureUsage
} from '../controllers/admin/adminDashboardController.js';
import {
  listUsers,
  exportUsersCsv,
  getUserDetails,
  getUserActivityTimeline,
  updateUserAccountStatus,
  addUserSupportNote,
  requestUserDeletion,
  accessSensitiveUserDocuments
} from '../controllers/admin/adminUsersController.js';
import {
  listActivityEvents,
  getActivityEventById
} from '../controllers/admin/adminActivityController.js';
import {
  getAIUsageOverview,
  getAIUsageTrends,
  getAIUsageByFeature,
  getAIUsageByUser
} from '../controllers/admin/adminAIUsageController.js';
import {
  getUserAnalytics,
  getFeatureAnalytics,
  getEngagementAnalytics
} from '../controllers/admin/adminAnalyticsController.js';
import {
  getSystemHealth,
  getSystemMetrics,
  getSystemEvents
} from '../controllers/admin/adminSystemController.js';
import {
  listAuditLogs,
  exportAuditLogsCsv
} from '../controllers/admin/adminAuditController.js';
import {
  getAdminSettings,
  updatePlatformSettings,
  listAdmins,
  createAdminAccount,
  updateAdminRoleOrStatus
} from '../controllers/admin/adminSettingsController.js';

const router = express.Router();

// ==========================================
// 1. Admin Authentication (Public / MFA)
// ==========================================
router.post('/auth/login', adminAuthRateLimiter, adminLogin);
router.post('/auth/mfa/verify', adminAuthRateLimiter, verifyAdminMfa);
router.post('/auth/mfa/resend', adminAuthRateLimiter, resendAdminMfa);
router.post('/auth/logout', protectAdmin, adminLogout);
router.get('/auth/me', protectAdmin, getAdminMe);
router.patch('/auth/profile', protectAdmin, updateAdminProfile);
router.patch('/auth/password', protectAdmin, changeAdminPassword);

// ==========================================
// 2. Dashboard Overview & Trends
// ==========================================
router.get('/dashboard/overview', protectAdmin, getDashboardOverview);
router.get('/dashboard/trends', protectAdmin, getDashboardTrends);
router.get('/dashboard/feature-usage', protectAdmin, getFeatureUsage);

// ==========================================
// 3. User Management Center
// ==========================================
router.get(
  '/users',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN'),
  listUsers
);
router.get(
  '/users/export',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN'),
  exportUsersCsv
);
router.get(
  '/users/:id',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN'),
  getUserDetails
);
router.get(
  '/users/:id/activity',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN'),
  getUserActivityTimeline
);
router.patch(
  '/users/:id/status',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN'),
  updateUserAccountStatus
);
router.post(
  '/users/:id/notes',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN'),
  addUserSupportNote
);
router.post(
  '/users/:id/deletion-request',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN'),
  requestUserDeletion
);
router.post(
  '/users/:id/sensitive-access',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN'),
  accessSensitiveUserDocuments
);

// ==========================================
// 4. User Activity Monitoring Center
// ==========================================
router.get(
  '/activity',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN'),
  listActivityEvents
);
router.get(
  '/activity/:id',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'SUPPORT_ADMIN'),
  getActivityEventById
);

// ==========================================
// 5. AI Usage & Cost Intelligence
// ==========================================
router.get(
  '/ai-usage/overview',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'ANALYST'),
  getAIUsageOverview
);
router.get(
  '/ai-usage/trends',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'ANALYST'),
  getAIUsageTrends
);
router.get(
  '/ai-usage/by-feature',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'ANALYST'),
  getAIUsageByFeature
);
router.get(
  '/ai-usage/by-user',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'ANALYST'),
  getAIUsageByUser
);

// ==========================================
// 6. Platform Analytics
// ==========================================
router.get(
  '/analytics/users',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'ANALYST'),
  getUserAnalytics
);
router.get(
  '/analytics/features',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'ANALYST'),
  getFeatureAnalytics
);
router.get(
  '/analytics/engagement',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN', 'ANALYST'),
  getEngagementAnalytics
);

// ==========================================
// 7. System Health Monitoring
// ==========================================
router.get('/system/health', protectAdmin, getSystemHealth);
router.get('/system/metrics', protectAdmin, getSystemMetrics);
router.get('/system/events', protectAdmin, getSystemEvents);

// ==========================================
// 8. Admin Audit Logs (Append-Only)
// ==========================================
router.get(
  '/audit-logs',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN', 'ADMIN'),
  listAuditLogs
);
router.get(
  '/audit-logs/export',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN'),
  exportAuditLogsCsv
);

// ==========================================
// 9. Admin Settings & RBAC Management
// ==========================================
router.get('/settings', protectAdmin, getAdminSettings);
router.patch(
  '/settings',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN'),
  updatePlatformSettings
);
router.get(
  '/settings/admins',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN'),
  listAdmins
);
router.post(
  '/settings/admins',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN'),
  createAdminAccount
);
router.patch(
  '/settings/admins/:id',
  protectAdmin,
  requireAdminRoles('SUPER_ADMIN'),
  updateAdminRoleOrStatus
);

export default router;
