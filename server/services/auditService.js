import AdminAuditLog from '../models/AdminAuditLog.js';

/**
 * Extract safe request metadata (no cookies, auth headers, or passwords)
 */
const extractSafeRequestMeta = (req) => {
  if (!req) return {};
  return {
    ip: req.ip || req.headers?.['x-forwarded-for'] || req.connection?.remoteAddress || '',
    userAgent: (req.headers?.['user-agent'] || '').slice(0, 200),
    method: req.method || '',
    path: req.originalUrl || req.path || ''
  };
};

/**
 * Append-only administrator audit log recorder
 */
export const logAdminAudit = async ({
  admin = null,
  adminEmail = '',
  adminRole = '',
  action,
  targetResource,
  targetId = null,
  result = 'success',
  reason = '',
  metadata = {},
  req = null
}) => {
  try {
    const reqMeta = extractSafeRequestMeta(req);
    return await AdminAuditLog.create({
      admin,
      adminEmail,
      adminRole,
      action,
      targetResource,
      targetId: targetId ? String(targetId) : null,
      result,
      reason,
      metadata: {
        ...reqMeta,
        ...metadata
      }
    });
  } catch (err) {
    console.error('[ADMIN AUDIT LOG ERROR]', err.message);
    return null;
  }
};
