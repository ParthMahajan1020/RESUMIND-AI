import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Admin from '../../models/Admin.js';
import {
  generateAdminToken,
  setAdminAuthCookie,
  clearAdminAuthCookie
} from '../../utils/adminJwt.js';
import { ADMIN_PERMISSIONS } from '../../middleware/adminAuthMiddleware.js';
import { sendAdminMfaOtpEmail } from '../../services/emailService.js';
import { logAdminAudit } from '../../services/auditService.js';

const generateNumericOtp = () => crypto.randomInt(100000, 1000000).toString();
const hashChallengeToken = (rawToken) =>
  crypto.createHash('sha256').update(rawToken).digest('hex');

const appendLoginHistory = (admin, outcome, reason, req) => {
  const ip =
    req.ip || req.headers?.['x-forwarded-for'] || req.connection?.remoteAddress || '';
  const userAgent = (req.headers?.['user-agent'] || '').slice(0, 200);
  admin.loginHistory.unshift({
    timestamp: new Date(),
    ip,
    userAgent,
    outcome,
    reason
  });
  if (admin.loginHistory.length > 25) {
    admin.loginHistory = admin.loginHistory.slice(0, 25);
  }
};

/**
 * @desc    Admin login (Step 1: Credentials + MFA OTP dispatch)
 * @route   POST /api/admin/auth/login
 * @access  Public (Rate-limited)
 */
export const adminLogin = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      console.error('[ADMIN AUTH] Database connection is not active during login attempt.');
      return res.status(503).json({
        success: false,
        message: 'Database connection error. Please try again shortly.'
      });
    }

    if (!process.env.ADMIN_JWT_SECRET && !process.env.JWT_SECRET) {
      console.error('[ADMIN AUTH] Missing ADMIN_JWT_SECRET / JWT_SECRET configuration.');
      return res.status(500).json({
        success: false,
        message: 'Administrator authentication configuration error.'
      });
    }

    const { email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const admin = await Admin.findOne({ email: normalizedEmail }).select('+password');
    if (!admin) {
      console.warn(`[ADMIN AUTH] Login failed: Administrator account not found for ${normalizedEmail}`);
      await logAdminAudit({
        adminEmail: normalizedEmail,
        action: 'ADMIN_LOGIN_FAILED',
        targetResource: 'AdminAuth',
        result: 'failure',
        reason: 'Administrator account not found',
        req
      });
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    if (admin.status === 'suspended') {
      console.warn(`[ADMIN AUTH] Login blocked: Administrator ${normalizedEmail} is suspended.`);
      appendLoginHistory(admin, 'failed', 'Account suspended', req);
      await admin.save();
      await logAdminAudit({
        admin: admin._id,
        adminEmail: admin.email,
        adminRole: admin.role,
        action: 'ADMIN_LOGIN_FAILED',
        targetResource: 'AdminAuth',
        targetId: admin._id,
        result: 'denied',
        reason: 'Administrator account is suspended',
        req
      });
      return res.status(403).json({
        success: false,
        message: 'Administrator account is suspended'
      });
    }

    if (admin.status !== 'active') {
      console.warn(`[ADMIN AUTH] Login blocked: Administrator ${normalizedEmail} is inactive (status: ${admin.status}).`);
      appendLoginHistory(admin, 'failed', `Account inactive (${admin.status})`, req);
      await admin.save();
      await logAdminAudit({
        admin: admin._id,
        adminEmail: admin.email,
        adminRole: admin.role,
        action: 'ADMIN_LOGIN_FAILED',
        targetResource: 'AdminAuth',
        targetId: admin._id,
        result: 'denied',
        reason: 'Administrator account is inactive',
        req
      });
      return res.status(403).json({
        success: false,
        message: 'Administrator account is inactive'
      });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      console.warn(`[ADMIN AUTH] Login failed: Password mismatch for ${normalizedEmail}`);
      appendLoginHistory(admin, 'failed', 'Invalid password', req);
      await admin.save();
      await logAdminAudit({
        admin: admin._id,
        adminEmail: admin.email,
        adminRole: admin.role,
        action: 'ADMIN_LOGIN_FAILED',
        targetResource: 'AdminAuth',
        targetId: admin._id,
        result: 'failure',
        reason: 'Incorrect password',
        req
      });
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // MFA is required for administrator accounts
    const otp = generateNumericOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    const rawChallengeToken = crypto.randomBytes(32).toString('hex');

    admin.mfaOtpHash = otpHash;
    admin.mfaOtpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    admin.mfaAttempts = 0;
    admin.mfaResendAt = new Date(Date.now() + 30 * 1000);
    admin.mfaPendingTokenHash = hashChallengeToken(rawChallengeToken);
    admin.mfaPendingExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    appendLoginHistory(admin, 'mfa_pending', 'Credentials verified; MFA OTP dispatched', req);
    await admin.save();

    const emailResult = await sendAdminMfaOtpEmail(admin.email, otp, admin.fullName);
    if (!emailResult.success) {
      console.error(`[ADMIN AUTH] MFA email delivery failed for ${admin.email}: ${emailResult.error || 'Unknown error'}`);
      return res.status(502).json({
        success: false,
        message: 'MFA email delivery failed. Please verify Brevo email configuration.'
      });
    }

    return res.status(200).json({
      success: true,
      mfaRequired: true,
      mfaChallengeToken: rawChallengeToken,
      email: admin.email,
      message: 'MFA verification code sent to your administrator email.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify Admin MFA OTP and issue Admin JWT session cookie
 * @route   POST /api/admin/auth/mfa/verify
 * @access  Public (Requires valid mfaChallengeToken + OTP)
 */
export const verifyAdminMfa = async (req, res, next) => {
  try {
    const { mfaChallengeToken, otp } = req.body;
    if (!mfaChallengeToken || !otp) {
      return res.status(400).json({
        success: false,
        message: 'MFA challenge token and 6-digit verification code are required'
      });
    }

    const challengeHash = hashChallengeToken(mfaChallengeToken);
    const admin = await Admin.findOne({ mfaPendingTokenHash: challengeHash }).select(
      '+mfaOtpHash +mfaPendingTokenHash'
    );

    if (!admin || !admin.mfaPendingExpiresAt || admin.mfaPendingExpiresAt < new Date()) {
      return res.status(401).json({
        success: false,
        message: 'MFA session expired or invalid. Please sign in again.'
      });
    }

    if (admin.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Administrator account is suspended'
      });
    }

    if (admin.mfaAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Maximum MFA verification attempts exceeded. Please sign in again.'
      });
    }

    if (!admin.mfaOtpHash || !admin.mfaOtpExpiresAt || admin.mfaOtpExpiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'MFA verification code has expired. Please request a new code.'
      });
    }

    const isOtpValid = await bcrypt.compare(String(otp).trim(), admin.mfaOtpHash);
    if (!isOtpValid) {
      admin.mfaAttempts += 1;
      appendLoginHistory(admin, 'mfa_failed', 'Invalid MFA OTP', req);
      await admin.save();

      await logAdminAudit({
        admin: admin._id,
        adminEmail: admin.email,
        adminRole: admin.role,
        action: 'ADMIN_MFA_FAILED',
        targetResource: 'AdminAuth',
        targetId: admin._id,
        result: 'failure',
        reason: `Invalid MFA OTP (attempt ${admin.mfaAttempts}/5)`,
        req
      });

      return res.status(400).json({
        success: false,
        message: 'Invalid MFA verification code'
      });
    }

    // Clear single-use MFA state
    admin.mfaOtpHash = null;
    admin.mfaOtpExpiresAt = null;
    admin.mfaAttempts = 0;
    admin.mfaPendingTokenHash = null;
    admin.mfaPendingExpiresAt = null;
    admin.lastLoginAt = new Date();
    admin.lastLoginIp =
      req.ip || req.headers?.['x-forwarded-for'] || req.connection?.remoteAddress || '';
    appendLoginHistory(admin, 'success', 'MFA verified and session established', req);
    await admin.save();

    const token = generateAdminToken(admin._id, admin.role, admin.tokenVersion);
    setAdminAuthCookie(res, token);

    await logAdminAudit({
      admin: admin._id,
      adminEmail: admin.email,
      adminRole: admin.role,
      action: 'ADMIN_LOGIN',
      targetResource: 'AdminAuth',
      targetId: admin._id,
      result: 'success',
      reason: 'Administrator authenticated with MFA',
      req
    });

    return res.status(200).json({
      success: true,
      message: 'Administrator authenticated successfully',
      admin: admin.toJSON(),
      permissions: ADMIN_PERMISSIONS[admin.role] || []
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Resend Admin MFA OTP with 30s cooldown
 * @route   POST /api/admin/auth/mfa/resend
 * @access  Public (Requires valid mfaChallengeToken)
 */
export const resendAdminMfa = async (req, res, next) => {
  try {
    const { mfaChallengeToken } = req.body;
    if (!mfaChallengeToken) {
      return res.status(400).json({
        success: false,
        message: 'MFA challenge token is required'
      });
    }

    const challengeHash = hashChallengeToken(mfaChallengeToken);
    const admin = await Admin.findOne({ mfaPendingTokenHash: challengeHash }).select(
      '+mfaPendingTokenHash'
    );

    if (!admin || !admin.mfaPendingExpiresAt || admin.mfaPendingExpiresAt < new Date()) {
      return res.status(401).json({
        success: false,
        message: 'MFA session expired or invalid. Please sign in again.'
      });
    }

    if (admin.mfaResendAt && admin.mfaResendAt > new Date()) {
      const waitSeconds = Math.ceil((admin.mfaResendAt - new Date()) / 1000);
      return res.status(429).json({
        success: false,
        message: `Please wait ${waitSeconds}s before requesting another MFA code.`
      });
    }

    const otp = generateNumericOtp();
    admin.mfaOtpHash = await bcrypt.hash(otp, 10);
    admin.mfaOtpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
    admin.mfaAttempts = 0;
    admin.mfaResendAt = new Date(Date.now() + 30 * 1000);
    await admin.save();

    const emailResult = await sendAdminMfaOtpEmail(admin.email, otp, admin.fullName);
    if (!emailResult.success) {
      return res.status(502).json({
        success: false,
        message: 'Failed to resend MFA verification code'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'A new MFA verification code has been sent.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin logout
 * @route   POST /api/admin/auth/logout
 * @access  Protected Admin
 */
export const adminLogout = async (req, res, next) => {
  try {
    await logAdminAudit({
      admin: req.admin._id,
      adminEmail: req.admin.email,
      adminRole: req.admin.role,
      action: 'ADMIN_LOGOUT',
      targetResource: 'AdminAuth',
      targetId: req.admin._id,
      result: 'success',
      req
    });

    clearAdminAuthCookie(res);
    return res.status(200).json({
      success: true,
      message: 'Signed out of Admin Control Center'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current authenticated administrator & permissions
 * @route   GET /api/admin/auth/me
 * @access  Protected Admin
 */
export const getAdminMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    admin: req.admin.toJSON(),
    permissions: req.adminPermissions
  });
};

/**
 * @desc    Update own admin profile & preferences
 * @route   PATCH /api/admin/auth/profile
 * @access  Protected Admin
 */
export const updateAdminProfile = async (req, res, next) => {
  try {
    const { fullName, avatar, notificationPreferences, themePreference } = req.body;
    const admin = req.admin;

    if (fullName && fullName.trim().length >= 2) {
      admin.fullName = fullName.trim();
    }
    if (typeof avatar === 'string') {
      admin.avatar = avatar.trim();
    }
    if (notificationPreferences && typeof notificationPreferences === 'object') {
      admin.notificationPreferences = {
        ...admin.notificationPreferences.toObject?.() || admin.notificationPreferences,
        ...notificationPreferences
      };
    }
    if (['system', 'light', 'dark'].includes(themePreference)) {
      admin.themePreference = themePreference;
    }

    await admin.save();

    return res.status(200).json({
      success: true,
      message: 'Administrator profile updated',
      admin: admin.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change own administrator password & revoke other sessions
 * @route   PATCH /api/admin/auth/password
 * @access  Protected Admin
 */
export const changeAdminPassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password (min 10 characters) are required'
      });
    }

    const admin = await Admin.findById(req.admin._id).select('+password');
    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    admin.password = newPassword;
    admin.tokenVersion += 1;
    await admin.save();

    const token = generateAdminToken(admin._id, admin.role, admin.tokenVersion);
    setAdminAuthCookie(res, token);

    await logAdminAudit({
      admin: admin._id,
      adminEmail: admin.email,
      adminRole: admin.role,
      action: 'ADMIN_PASSWORD_CHANGED',
      targetResource: 'AdminAuth',
      targetId: admin._id,
      result: 'success',
      reason: 'Self-service password update; other sessions invalidated',
      req
    });

    return res.status(200).json({
      success: true,
      message: 'Password updated and other sessions revoked'
    });
  } catch (error) {
    next(error);
  }
};
