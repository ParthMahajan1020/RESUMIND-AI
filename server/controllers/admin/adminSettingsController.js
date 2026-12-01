import Admin, { ADMIN_ROLES } from '../../models/Admin.js';
import PlatformSetting from '../../models/PlatformSetting.js';
import { ADMIN_PERMISSIONS } from '../../middleware/adminAuthMiddleware.js';
import { logAdminAudit } from '../../services/auditService.js';

const getOrCreateGlobalSettings = async () => {
  let settings = await PlatformSetting.findOne({ key: 'global' });
  if (!settings) {
    settings = await PlatformSetting.create({ key: 'global' });
  }
  return settings;
};

/**
 * @desc    Get platform settings & role permissions matrix (zero secrets exposed)
 * @route   GET /api/admin/settings
 * @access  Protected Admin
 */
export const getAdminSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateGlobalSettings();

    return res.status(200).json({
      success: true,
      settings,
      permissionMatrix: ADMIN_PERMISSIONS,
      integrationsStatus: {
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
        geminiModel: process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
        brevoConfigured: Boolean(process.env.BREVO_API_KEY),
        brevoMockMode: process.env.BREVO_MOCK === 'true'
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update platform settings (AI pricing, security, feature flags)
 * @route   PATCH /api/admin/settings
 * @access  SUPER_ADMIN only
 */
export const updatePlatformSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateGlobalSettings();
    const { aiPricing, security, features } = req.body;

    if (Array.isArray(aiPricing)) {
      settings.aiPricing = aiPricing
        .filter(
          (p) =>
            p &&
            typeof p.modelPattern === 'string' &&
            typeof p.inputPer1MTokens === 'number' &&
            typeof p.outputPer1MTokens === 'number'
        )
        .map((p) => ({
          modelPattern: p.modelPattern.trim(),
          inputPer1MTokens: Math.max(0, p.inputPer1MTokens),
          outputPer1MTokens: Math.max(0, p.outputPer1MTokens)
        }));
    }

    if (security && typeof security === 'object') {
      settings.security = {
        ...settings.security.toObject?.() || settings.security,
        ...security
      };
    }

    if (features && typeof features === 'object') {
      settings.features = {
        ...settings.features.toObject?.() || settings.features,
        ...features
      };
    }

    settings.updatedBy = req.admin._id;
    await settings.save();

    await logAdminAudit({
      admin: req.admin._id,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'SETTINGS_UPDATED',
      targetResource: 'PlatformSettings',
      targetId: settings._id,
      result: 'success',
      reason: 'Platform configuration updated by SUPER_ADMIN',
      req
    });

    return res.status(200).json({
      success: true,
      message: 'Platform settings updated',
      settings
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    List all administrator accounts
 * @route   GET /api/admin/settings/admins
 * @access  SUPER_ADMIN only
 */
export const listAdmins = async (req, res, next) => {
  try {
    const admins = await Admin.find()
      .select('fullName email role status mfaEnabled lastLoginAt createdAt')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      admins
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new administrator account (never available via public registration)
 * @route   POST /api/admin/settings/admins
 * @access  SUPER_ADMIN only
 */
export const createAdminAccount = async (req, res, next) => {
  try {
    const { fullName, email, password, role } = req.body;

    if (!fullName || !email || !password || password.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and a password of at least 10 characters are required'
      });
    }

    if (!ADMIN_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Role must be one of: ${ADMIN_ROLES.join(', ')}`
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await Admin.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An administrator with this email already exists'
      });
    }

    const newAdmin = await Admin.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      role,
      mfaEnabled: true,
      createdBy: req.admin._id
    });

    await logAdminAudit({
      admin: req.admin._id,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'ADMIN_CREATED',
      targetResource: 'Admin',
      targetId: newAdmin._id,
      result: 'success',
      reason: `Created ${role} account for ${normalizedEmail}`,
      req
    });

    return res.status(201).json({
      success: true,
      message: 'Administrator account created',
      admin: newAdmin.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update another administrator's role or status
 * @route   PATCH /api/admin/settings/admins/:id
 * @access  SUPER_ADMIN only
 */
export const updateAdminRoleOrStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, status } = req.body;

    if (String(id) === String(req.admin._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot modify your own role or suspend yourself'
      });
    }

    const targetAdmin = await Admin.findById(id);
    if (!targetAdmin) {
      return res.status(404).json({ success: false, message: 'Administrator not found' });
    }

    const changes = [];
    if (role && ADMIN_ROLES.includes(role) && role !== targetAdmin.role) {
      changes.push(`role: ${targetAdmin.role} -> ${role}`);
      targetAdmin.role = role;
      targetAdmin.tokenVersion += 1;
    }

    if (status && ['active', 'suspended'].includes(status) && status !== targetAdmin.status) {
      changes.push(`status: ${targetAdmin.status} -> ${status}`);
      targetAdmin.status = status;
      targetAdmin.tokenVersion += 1;
    }

    await targetAdmin.save();

    await logAdminAudit({
      admin: req.admin._id,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'ADMIN_ROLE_CHANGED',
      targetResource: 'Admin',
      targetId: targetAdmin._id,
      result: 'success',
      reason: changes.length ? changes.join('; ') : 'No changes applied',
      req
    });

    return res.status(200).json({
      success: true,
      message: 'Administrator updated',
      admin: targetAdmin.toJSON()
    });
  } catch (error) {
    next(error);
  }
};
