import mongoose from 'mongoose';
import AdminAuditLog from '../../models/AdminAuditLog.js';
import { logAdminAudit } from '../../services/auditService.js';

const escapeCsv = (val) => {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const buildAuditFilter = (query) => {
  const { action, result, adminId, search, startDate, endDate } = query;
  const filter = {};

  if (action) filter.action = action;
  if (result && ['success', 'failure', 'denied'].includes(result)) filter.result = result;
  if (adminId && mongoose.Types.ObjectId.isValid(adminId)) filter.admin = adminId;

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { adminEmail: regex },
      { action: regex },
      { targetResource: regex },
      { reason: regex }
    ];
  }

  return filter;
};

/**
 * @desc    List append-only administrator audit logs
 * @route   GET /api/admin/audit-logs
 * @access  SUPER_ADMIN, ADMIN
 */
export const listAuditLogs = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const skip = (page - 1) * limit;

    const filter = buildAuditFilter(req.query);

    const [logs, total, distinctActions] = await Promise.all([
      AdminAuditLog.find(filter)
        .populate('admin', 'fullName email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AdminAuditLog.countDocuments(filter),
      AdminAuditLog.distinct('action')
    ]);

    return res.status(200).json({
      success: true,
      logs,
      availableActions: distinctActions.sort(),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export audit logs to CSV
 * @route   GET /api/admin/audit-logs/export
 * @access  SUPER_ADMIN
 */
export const exportAuditLogsCsv = async (req, res, next) => {
  try {
    const filter = buildAuditFilter(req.query);
    const logs = await AdminAuditLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(5000)
      .lean();

    await logAdminAudit({
      admin: req.admin._id,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'DATA_EXPORT_INITIATED',
      targetResource: 'AuditLogsCSV',
      result: 'success',
      reason: `Exported ${logs.length} audit log records`,
      req
    });

    const headers = [
      'Timestamp',
      'Admin Email',
      'Admin Role',
      'Action',
      'Target Resource',
      'Target ID',
      'Result',
      'Reason'
    ];
    const rows = logs.map((l) =>
      [
        l.createdAt ? new Date(l.createdAt).toISOString() : '',
        l.adminEmail,
        l.adminRole,
        l.action,
        l.targetResource,
        l.targetId || '',
        l.result,
        l.reason || ''
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="resumind-audit-logs.csv"');
    return res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};
