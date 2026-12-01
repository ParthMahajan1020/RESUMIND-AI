import Admin from '../models/Admin.js';
import { ADMIN_COOKIE_NAME, verifyAdminToken } from '../utils/adminJwt.js';
import { logAdminAudit } from '../services/auditService.js';

/**
 * Role-Based Permission Matrix
 */
export const ADMIN_PERMISSIONS = {
  SUPER_ADMIN: [
    'dashboard:view',
    'users:view',
    'users:manage_status',
    'users:support_notes',
    'users:deletion_request',
    'users:sensitive_access',
    'users:export',
    'activity:view',
    'ai_usage:view',
    'analytics:view',
    'system:view',
    'audit_logs:view',
    'audit_logs:export',
    'settings:view',
    'settings:manage',
    'admins:manage'
  ],
  ADMIN: [
    'dashboard:view',
    'users:view',
    'users:manage_status',
    'users:support_notes',
    'users:deletion_request',
    'users:sensitive_access',
    'users:export',
    'activity:view',
    'ai_usage:view',
    'analytics:view',
    'system:view',
    'audit_logs:view',
    'settings:view'
  ],
  SUPPORT_ADMIN: [
    'dashboard:view',
    'users:view',
    'users:support_notes',
    'activity:view',
    'system:view',
    'settings:view'
  ],
  ANALYST: [
    'dashboard:view',
    'ai_usage:view',
    'analytics:view',
    'system:view',
    'settings:view'
  ]
};

export const hasAdminPermission = (role, permission) => {
  const perms = ADMIN_PERMISSIONS[role] || [];
  return perms.includes(permission);
};

/**
 * Middleware: Authenticate administrator via dedicated admin JWT cookie or Bearer token
 */
export const protectAdmin = async (req, res, next) => {
  try {
    let token = null;

    if (req.cookies && req.cookies[ADMIN_COOKIE_NAME]) {
      token = req.cookies[ADMIN_COOKIE_NAME];
    } else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Administrator authentication required'
      });
    }

    let decoded;
    try {
      decoded = verifyAdminToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Administrator session expired. Please sign in again.'
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid administrator credentials'
      });
    }

    if (decoded.type !== 'admin' || decoded.mfaVerified !== true) {
      return res.status(401).json({
        success: false,
        message: 'Administrator MFA verification required'
      });
    }

    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Administrator account no longer exists'
      });
    }

    if (admin.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Administrator account is suspended'
      });
    }

    if (
      decoded.tokenVersion !== undefined &&
      admin.tokenVersion !== undefined &&
      decoded.tokenVersion !== admin.tokenVersion
    ) {
      return res.status(401).json({
        success: false,
        message: 'Administrator session has been revoked. Please sign in again.'
      });
    }

    req.admin = admin;
    req.adminPermissions = ADMIN_PERMISSIONS[admin.role] || [];
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware: Enforce allowed admin roles
 */
export const requireAdminRoles = (...allowedRoles) => {
  return async (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({
        success: false,
        message: 'Administrator authentication required'
      });
    }

    if (!allowedRoles.includes(req.admin.role)) {
      await logAdminAudit({
        admin: req.admin._id,
        adminEmail: req.admin.email,
        adminRole: req.admin.role,
        action: 'UNAUTHORIZED_ADMIN_ACTION',
        targetResource: req.originalUrl,
        result: 'denied',
        reason: `Role ${req.admin.role} lacks required roles: ${allowedRoles.join(', ')}`,
        req
      });

      return res.status(403).json({
        success: false,
        message: 'Insufficient administrator permissions for this operation'
      });
    }

    next();
  };
};
