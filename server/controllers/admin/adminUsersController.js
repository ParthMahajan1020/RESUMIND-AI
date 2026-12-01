import mongoose from 'mongoose';
import User from '../../models/User.js';
import Resume from '../../models/Resume.js';
import ResumeAnalysis from '../../models/ResumeAnalysis.js';
import JobMatch from '../../models/JobMatch.js';
import SkillAssessment from '../../models/SkillAssessment.js';
import Interview from '../../models/Interview.js';
import CareerRoadmap from '../../models/CareerRoadmap.js';
import JobApplication from '../../models/JobApplication.js';
import UserActivity from '../../models/UserActivity.js';
import { logAdminAudit } from '../../services/auditService.js';

const escapeCsv = (val) => {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const buildUserQuery = (queryParams) => {
  const { search, accountStatus, emailVerified, startDate, endDate } = queryParams;
  const filter = {};

  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }];
  }

  if (accountStatus && ['active', 'suspended', 'pending_deletion'].includes(accountStatus)) {
    filter.accountStatus = accountStatus;
  }

  if (emailVerified === 'true') {
    filter.emailVerified = true;
  } else if (emailVerified === 'false') {
    filter.emailVerified = false;
  }

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  return filter;
};

/**
 * @desc    Paginated, searchable, filterable users list with aggregated metrics (no N+1)
 * @route   GET /api/admin/users
 * @access  SUPER_ADMIN, ADMIN, SUPPORT_ADMIN
 */
export const listUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const allowedSort = ['createdAt', 'lastLoginAt', 'fullName', 'email'];
    const sortBy = allowedSort.includes(req.query.sortBy) ? req.query.sortBy : 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    const filter = buildUserQuery(req.query);

    const [users, total] = await Promise.all([
      User.find(filter)
        .select(
          'fullName email profileImage emailVerified accountStatus lastLoginAt authSource createdAt targetRole'
        )
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter)
    ]);

    const userIds = users.map((u) => u._id);

    const [resumeCounts, analysisCounts, activityCounts] = userIds.length
      ? await Promise.all([
          Resume.aggregate([
            { $match: { user: { $in: userIds } } },
            { $group: { _id: '$user', count: { $sum: 1 } } }
          ]),
          ResumeAnalysis.aggregate([
            { $match: { user: { $in: userIds } } },
            { $group: { _id: '$user', count: { $sum: 1 } } }
          ]),
          UserActivity.aggregate([
            { $match: { user: { $in: userIds } } },
            { $group: { _id: '$user', count: { $sum: 1 } } }
          ])
        ])
      : [[], [], []];

    const resumeMap = new Map(resumeCounts.map((r) => [String(r._id), r.count]));
    const analysisMap = new Map(analysisCounts.map((a) => [String(a._id), a.count]));
    const activityMap = new Map(activityCounts.map((a) => [String(a._id), a.count]));

    const enrichedUsers = users.map((u) => ({
      ...u,
      resumeUploadsCount: resumeMap.get(String(u._id)) || 0,
      aiAnalysesCount: analysisMap.get(String(u._id)) || 0,
      activityCount: activityMap.get(String(u._id)) || 0
    }));

    return res.status(200).json({
      success: true,
      users: enrichedUsers,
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
 * @desc    Export authorized user metadata to CSV
 * @route   GET /api/admin/users/export
 * @access  SUPER_ADMIN, ADMIN
 */
export const exportUsersCsv = async (req, res, next) => {
  try {
    const filter = buildUserQuery(req.query);
    const users = await User.find(filter)
      .select('fullName email emailVerified accountStatus lastLoginAt authSource createdAt targetRole')
      .sort({ createdAt: -1 })
      .limit(5000)
      .lean();

    await logAdminAudit({
      admin: req.admin._id,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'DATA_EXPORT_INITIATED',
      targetResource: 'UsersCSV',
      result: 'success',
      reason: `Exported ${users.length} user metadata records`,
      req
    });

    const headers = [
      'ID',
      'Full Name',
      'Email',
      'Email Verified',
      'Account Status',
      'Target Role',
      'Auth Source',
      'Last Login',
      'Registered At'
    ];
    const rows = users.map((u) =>
      [
        u._id,
        u.fullName,
        u.email,
        u.emailVerified,
        u.accountStatus || 'active',
        u.targetRole || '',
        u.authSource || 'email',
        u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : '',
        u.createdAt ? new Date(u.createdAt).toISOString() : ''
      ]
        .map(escapeCsv)
        .join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="resumind-users-export.csv"');
    return res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed user profile (personal + career stats, zero private raw text)
 * @route   GET /api/admin/users/:id
 * @access  SUPER_ADMIN, ADMIN, SUPPORT_ADMIN
 */
export const getUserDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const user = await User.findById(id).lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Strip any sensitive fields defensively
    delete user.password;
    delete user.emailVerificationOtpHash;
    delete user.passwordResetOtpHash;
    delete user.passwordResetTokenHash;

    const [
      resumes,
      analyses,
      jobMatchesCount,
      assessments,
      interviews,
      roadmaps,
      applicationsCount,
      recentActivity
    ] = await Promise.all([
      Resume.find({ user: id })
        .select('fileName fileType fileSize processingStatus status createdAt')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      ResumeAnalysis.find({ user: id })
        .select('overallScore atsScore modelUsed createdAt')
        .sort({ createdAt: -1 })
        .limit(15)
        .lean(),
      JobMatch.countDocuments({ user: id }),
      SkillAssessment.find({ user: id })
        .select('skill status score passed createdAt')
        .sort({ createdAt: -1 })
        .limit(15)
        .lean(),
      Interview.find({ user: id })
        .select('role level status overallScore createdAt')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      CareerRoadmap.find({ user: id })
        .select('targetRole status progressPercentage createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      JobApplication.countDocuments({ user: id }),
      UserActivity.find({ user: id })
        .sort({ createdAt: -1 })
        .limit(15)
        .lean()
    ]);

    const atsScores = analyses.map((a) => a.atsScore).filter((s) => typeof s === 'number');
    const averageAtsScore = atsScores.length
      ? Number((atsScores.reduce((sum, s) => sum + s, 0) / atsScores.length).toFixed(1))
      : null;

    const verifiedSkills = assessments
      .filter((a) => a.status === 'completed' && a.passed)
      .map((a) => a.skill);

    await logAdminAudit({
      admin: req.admin._id,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'USER_VIEWED',
      targetResource: 'User',
      targetId: id,
      result: 'success',
      req
    });

    return res.status(200).json({
      success: true,
      user,
      career: {
        resumesCount: resumes.length,
        resumes,
        analysesCount: analyses.length,
        analyses,
        averageAtsScore,
        jobMatchesCount,
        verifiedSkills: Array.from(new Set(verifiedSkills)),
        assessments,
        interviews,
        roadmaps,
        applicationsCount
      },
      recentActivity
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get paginated activity timeline for a specific user
 * @route   GET /api/admin/users/:id/activity
 * @access  SUPER_ADMIN, ADMIN, SUPPORT_ADMIN
 */
export const getUserActivityTimeline = async (req, res, next) => {
  try {
    const { id } = req.params;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const skip = (page - 1) * limit;

    const filter = { user: id };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.eventType) filter.eventType = req.query.eventType;

    const [events, total] = await Promise.all([
      UserActivity.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      UserActivity.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      events,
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
 * @desc    Suspend or reactivate a user account
 * @route   PATCH /api/admin/users/:id/status
 * @access  SUPER_ADMIN, ADMIN
 */
export const updateUserAccountStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be "active" or "suspended"'
      });
    }

    if (!reason || reason.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: 'A reason (minimum 5 characters) is required for account status changes'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (status === 'suspended') {
      user.accountStatus = 'suspended';
      user.suspendedAt = new Date();
      user.suspendedReason = reason.trim();
      user.suspendedBy = req.admin._id;
      user.tokenVersion = (user.tokenVersion || 0) + 1; // Invalidate active sessions immediately
    } else {
      user.accountStatus = 'active';
      user.suspendedAt = null;
      user.suspendedReason = '';
      user.suspendedBy = null;
      user.deletionRequestedAt = null;
      user.deletionReason = '';
      user.deletionRequestedBy = null;
    }

    await user.save();

    await logAdminAudit({
      admin: req.admin._id,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: status === 'suspended' ? 'USER_SUSPENDED' : 'USER_REACTIVATED',
      targetResource: 'User',
      targetId: user._id,
      result: 'success',
      reason: reason.trim(),
      req
    });

    return res.status(200).json({
      success: true,
      message:
        status === 'suspended'
          ? 'User account suspended and active sessions revoked'
          : 'User account reactivated',
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add internal support note to a user account
 * @route   POST /api/admin/users/:id/notes
 * @access  SUPER_ADMIN, ADMIN, SUPPORT_ADMIN
 */
export const addUserSupportNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { note } = req.body;

    if (!note || note.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Support note cannot be empty'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.supportNotes.unshift({
      note: note.trim(),
      adminId: req.admin._id,
      adminEmail: req.admin.email,
      createdAt: new Date()
    });
    await user.save();

    await logAdminAudit({
      admin: req.admin._id,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'USER_NOTE_ADDED',
      targetResource: 'User',
      targetId: user._id,
      result: 'success',
      reason: 'Internal support note added',
      req
    });

    return res.status(201).json({
      success: true,
      message: 'Support note added',
      supportNotes: user.supportNotes
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Initiate account deletion workflow (requires explicit confirmation & reason)
 * @route   POST /api/admin/users/:id/deletion-request
 * @access  SUPER_ADMIN, ADMIN
 */
export const requestUserDeletion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason, confirmEmail } = req.body;

    if (!reason || reason.trim().length < 8) {
      return res.status(400).json({
        success: false,
        message: 'A documented reason (min 8 characters) is required to initiate deletion'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!confirmEmail || confirmEmail.trim().toLowerCase() !== user.email.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: 'Confirmation email does not match target user email'
      });
    }

    user.accountStatus = 'pending_deletion';
    user.deletionRequestedAt = new Date();
    user.deletionReason = reason.trim();
    user.deletionRequestedBy = req.admin._id;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    await logAdminAudit({
      admin: req.admin._id,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'USER_DELETION_REQUESTED',
      targetResource: 'User',
      targetId: user._id,
      result: 'success',
      reason: reason.trim(),
      req
    });

    return res.status(200).json({
      success: true,
      message: 'Account deletion workflow initiated and active sessions terminated',
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Audited access to sensitive resume/interview summaries (requires documented reason)
 * @route   POST /api/admin/users/:id/sensitive-access
 * @access  SUPER_ADMIN, ADMIN
 */
export const accessSensitiveUserDocuments = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!reason || reason.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Explicit justification (minimum 10 characters) is required for sensitive document access'
      });
    }

    const [resumes, interviews] = await Promise.all([
      Resume.find({ user: id })
        .select('fileName fileType fileSize processingStatus createdAt')
        .sort({ createdAt: -1 })
        .lean(),
      Interview.find({ user: id })
        .select('role level status overallScore feedbackSummary createdAt')
        .sort({ createdAt: -1 })
        .lean()
    ]);

    await logAdminAudit({
      admin: req.admin._id,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'SENSITIVE_DOCUMENT_ACCESSED',
      targetResource: 'UserDocuments',
      targetId: id,
      result: 'success',
      reason: reason.trim(),
      req
    });

    return res.status(200).json({
      success: true,
      resumes,
      interviews
    });
  } catch (error) {
    next(error);
  }
};
