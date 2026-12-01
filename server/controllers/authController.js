import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { generateToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';
import {
  sendRegistrationOtpEmail,
  sendPasswordResetOtpEmail,
  sendPasswordResetSuccessEmail
} from '../services/emailService.js';
import { logUserActivity } from '../services/activityService.js';

// Helper: Generate cryptographically secure 6-digit numeric OTP
const generateNumericOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

/**
 * @desc    Register a new user & trigger email OTP verification
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // Check duplicate account
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      if (existingUser.emailVerified) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email already exists'
        });
      }

      // If user exists but is unverified, update credentials and resend verification OTP
      existingUser.fullName = fullName.trim();
      existingUser.password = password; // Will be hashed by pre-save hook
      const otp = generateNumericOtp();
      const otpHash = await bcrypt.hash(otp, 10);
      existingUser.emailVerificationOtpHash = otpHash;
      existingUser.emailVerificationOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
      existingUser.emailVerificationAttempts = 0;
      existingUser.emailVerificationResendAt = new Date(Date.now() + 30 * 1000);
      await existingUser.save();

      const emailResult = await sendRegistrationOtpEmail(existingUser.email, otp, existingUser.fullName);
      if (!emailResult.success) {
        return res.status(502).json({
          success: false,
          message: 'Failed to dispatch verification email. Please try again later.'
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Registration initiated. Verification OTP sent to your email.',
        email: existingUser.email,
        requiresEmailVerification: true
      });
    }

    // Determine if email verification is required
    // Enforced in production, dev, or when explicitly requested in tests
    const requireVerification =
      process.env.REQUIRE_EMAIL_VERIFICATION === 'true' ||
      process.env.NODE_ENV !== 'test';

    if (requireVerification) {
      const otp = generateNumericOtp();
      const otpHash = await bcrypt.hash(otp, 10);

      const user = await User.create({
        fullName: fullName.trim(),
        email: normalizedEmail,
        password,
        emailVerified: false,
        emailVerificationOtpHash: otpHash,
        emailVerificationOtpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        emailVerificationAttempts: 0,
        emailVerificationResendAt: new Date(Date.now() + 30 * 1000),
        tokenVersion: 0
      });

      const emailResult = await sendRegistrationOtpEmail(user.email, otp, user.fullName);
      if (!emailResult.success) {
        // Rollback creation to prevent un-notified orphaned user
        await User.findByIdAndDelete(user._id);
        return res.status(502).json({
          success: false,
          message: 'Failed to dispatch verification email. Please check your email address and try again.'
        });
      }

      // Do NOT set cookie or issue token until verified
      await logUserActivity({
        userId: user._id,
        eventType: 'USER_REGISTERED',
        category: 'auth',
        resourceType: 'User',
        resourceId: user._id,
        metadata: { emailVerified: false }
      });

      return res.status(201).json({
        success: true,
        message: 'Registration initiated. Verification OTP sent to your email.',
        email: user.email,
        requiresEmailVerification: true
      });
    }

    // Legacy test mode fallback (when running baseline tests without OTP)
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      emailVerified: true,
      tokenVersion: 0
    });

    const token = generateToken(user._id, user.tokenVersion || 0);
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify email registration OTP and activate session
 * @route   POST /api/auth/verify-email-otp
 * @access  Public
 */
export const verifyEmailOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const cleanOtp = String(otp).trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+emailVerificationOtpHash');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address'
      });
    }

    if (user.emailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified. You can sign in directly.'
      });
    }

    if (!user.emailVerificationOtpHash || !user.emailVerificationOtpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: 'No active verification code found. Please request a new code.'
      });
    }

    if (new Date() > user.emailVerificationOtpExpiresAt) {
      user.emailVerificationOtpHash = null;
      user.emailVerificationOtpExpiresAt = null;
      user.emailVerificationAttempts = 0;
      await user.save();
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new code.'
      });
    }

    if (user.emailVerificationAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Maximum verification attempts exceeded. Please request a new code.'
      });
    }

    const isValid = await bcrypt.compare(cleanOtp, user.emailVerificationOtpHash);
    if (!isValid) {
      user.emailVerificationAttempts += 1;
      await user.save();
      const remainingAttempts = Math.max(0, 5 - user.emailVerificationAttempts);
      return res.status(400).json({
        success: false,
        message:
          remainingAttempts > 0
            ? `Invalid verification code. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining.`
            : 'Invalid verification code. Maximum attempts reached. Please request a new code.',
        remainingAttempts
      });
    }

    // Mark as verified & clear OTP data
    user.emailVerified = true;
    user.emailVerificationOtpHash = null;
    user.emailVerificationOtpExpiresAt = null;
    user.emailVerificationAttempts = 0;
    user.emailVerificationResendAt = null;
    await user.save();

    // Issue JWT with tokenVersion and set HTTP-only cookie
    const token = generateToken(user._id, user.tokenVersion || 0);
    setAuthCookie(res, token);

    await logUserActivity({
      userId: user._id,
      eventType: 'EMAIL_VERIFIED',
      category: 'auth',
      resourceType: 'User',
      resourceId: user._id
    });

    res.status(200).json({
      success: true,
      message: 'Email verified successfully. Welcome to RESUMIND AI!',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Resend registration email OTP
 * @route   POST /api/auth/resend-email-otp
 * @access  Public
 */
export const resendEmailOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address'
      });
    }

    if (user.emailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified. You can sign in directly.'
      });
    }

    if (user.emailVerificationResendAt && new Date() < user.emailVerificationResendAt) {
      const waitSeconds = Math.ceil((user.emailVerificationResendAt.getTime() - Date.now()) / 1000);
      return res.status(429).json({
        success: false,
        message: `Please wait ${waitSeconds} second${waitSeconds === 1 ? '' : 's'} before requesting a new code.`,
        retryAfter: waitSeconds
      });
    }

    const otp = generateNumericOtp();
    const otpHash = await bcrypt.hash(otp, 10);

    user.emailVerificationOtpHash = otpHash;
    user.emailVerificationOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.emailVerificationAttempts = 0;
    user.emailVerificationResendAt = new Date(Date.now() + 30 * 1000);
    await user.save();

    const emailResult = await sendRegistrationOtpEmail(user.email, otp, user.fullName);
    if (!emailResult.success) {
      return res.status(502).json({
        success: false,
        message: 'Failed to dispatch verification email. Please try again later.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'A new verification code has been sent to your email.',
      expiresIn: 600,
      resendAfter: 30
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // Find user by normalized email and explicitly select password (since select: false)
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Compare password using User model method
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Verify email status (only in verification-enabled modes or if user explicitly has emailVerified === false)
    if (user.emailVerified === false && (process.env.REQUIRE_EMAIL_VERIFICATION === 'true' || process.env.NODE_ENV !== 'test')) {
      return res.status(403).json({
        success: false,
        requiresEmailVerification: true,
        email: user.email,
        message: 'Your email has not been verified yet. Please enter the verification code sent to your email.'
      });
    }

    // Enforce account lifecycle status
    if (user.accountStatus === 'suspended') {
      return res.status(403).json({
        success: false,
        accountStatus: 'suspended',
        message: 'Your account has been suspended. Please contact support.'
      });
    }
    if (user.accountStatus === 'pending_deletion') {
      return res.status(403).json({
        success: false,
        accountStatus: 'pending_deletion',
        message: 'Your account is scheduled for deletion and cannot be accessed.'
      });
    }

    // Track lastLoginAt
    user.lastLoginAt = new Date();
    await user.save();

    // Generate JWT with tokenVersion and set HTTP-only cookie
    const token = generateToken(user._id, user.tokenVersion || 0);
    setAuthCookie(res, token);

    await logUserActivity({
      userId: user._id,
      eventType: 'USER_LOGGED_IN',
      category: 'auth',
      resourceType: 'User',
      resourceId: user._id
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Request password reset OTP (Strict generic response to prevent account enumeration)
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // Identical response contract for both existing and non-existing accounts
    const genericResponse = {
      success: true,
      message: 'If an account exists with this email address, a password reset code has been dispatched.',
      email: normalizedEmail,
      resendAfter: 30
    };

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(200).json(genericResponse);
    }

    if (user.passwordResetResendAt && new Date() < user.passwordResetResendAt) {
      const waitSeconds = Math.ceil((user.passwordResetResendAt.getTime() - Date.now()) / 1000);
      return res.status(429).json({
        success: false,
        message: `Please wait ${waitSeconds} second${waitSeconds === 1 ? '' : 's'} before requesting another reset code.`,
        retryAfter: waitSeconds
      });
    }

    const otp = generateNumericOtp();
    const otpHash = await bcrypt.hash(otp, 10);

    user.passwordResetOtpHash = otpHash;
    user.passwordResetOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.passwordResetTokenHash = null; // Invalidate any previous reset tokens
    user.passwordResetTokenExpiresAt = null;
    user.passwordResetAttempts = 0;
    user.passwordResetResendAt = new Date(Date.now() + 30 * 1000);
    await user.save();

    const emailResult = await sendPasswordResetOtpEmail(user.email, otp, user.fullName);
    if (!emailResult.success) {
      user.passwordResetOtpHash = null;
      user.passwordResetOtpExpiresAt = null;
      user.passwordResetAttempts = 0;
      user.passwordResetResendAt = null;
      await user.save();
      return res.status(502).json({
        success: false,
        message: 'Failed to dispatch password reset email. Please try again later.'
      });
    }

    res.status(200).json(genericResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify password reset OTP and issue a cryptographically bound single-use resetToken
 * @route   POST /api/auth/verify-reset-otp
 * @access  Public
 */
export const verifyResetOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const cleanOtp = String(otp).trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+passwordResetOtpHash');
    if (!user || !user.passwordResetOtpHash || !user.passwordResetOtpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: 'No active password reset request found. Please request a new code.'
      });
    }

    if (new Date() > user.passwordResetOtpExpiresAt) {
      user.passwordResetOtpHash = null;
      user.passwordResetOtpExpiresAt = null;
      user.passwordResetAttempts = 0;
      await user.save();
      return res.status(400).json({
        success: false,
        message: 'Password reset code has expired. Please request a new code.'
      });
    }

    if (user.passwordResetAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Maximum reset attempts exceeded. Please request a new reset code.'
      });
    }

    const isValid = await bcrypt.compare(cleanOtp, user.passwordResetOtpHash);
    if (!isValid) {
      user.passwordResetAttempts += 1;
      await user.save();
      const remainingAttempts = Math.max(0, 5 - user.passwordResetAttempts);
      return res.status(400).json({
        success: false,
        message:
          remainingAttempts > 0
            ? `Invalid code. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining.`
            : 'Invalid code. Maximum attempts reached. Please request a new reset code.',
        remainingAttempts
      });
    }

    // Generate high-entropy single-use resetToken securely connecting OTP verification to password update
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.passwordResetTokenHash = resetTokenHash;
    user.passwordResetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
    // Invalidate the OTP immediately so it cannot be reused
    user.passwordResetOtpHash = null;
    user.passwordResetOtpExpiresAt = null;
    user.passwordResetAttempts = 0;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset code verified successfully.',
      resetToken
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Complete password reset with verified resetToken or OTP and new password
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
export const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, resetToken, newPassword } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select(
      '+passwordResetOtpHash +passwordResetTokenHash'
    );
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset request. Please request a new code.'
      });
    }

    let isAuthorized = false;

    // Path A: Authenticate using single-use resetToken issued by verifyResetOtp
    if (resetToken && typeof resetToken === 'string') {
      if (
        !user.passwordResetTokenHash ||
        !user.passwordResetTokenExpiresAt ||
        new Date() > user.passwordResetTokenExpiresAt
      ) {
        user.passwordResetTokenHash = null;
        user.passwordResetTokenExpiresAt = null;
        await user.save();
        return res.status(400).json({
          success: false,
          message: 'Password reset token has expired or is invalid. Please request a new code.'
        });
      }

      const candidateTokenHash = crypto.createHash('sha256').update(resetToken.trim()).digest('hex');
      if (crypto.timingSafeEqual(Buffer.from(candidateTokenHash), Buffer.from(user.passwordResetTokenHash))) {
        isAuthorized = true;
      }
    }
    // Path B: Authenticate directly using OTP (for callers submitting OTP with new password)
    else if (otp) {
      const cleanOtp = String(otp).trim();
      if (!user.passwordResetOtpHash || !user.passwordResetOtpExpiresAt) {
        return res.status(400).json({
          success: false,
          message: 'No active password reset request found. Please request a new code.'
        });
      }

      if (new Date() > user.passwordResetOtpExpiresAt) {
        user.passwordResetOtpHash = null;
        user.passwordResetOtpExpiresAt = null;
        user.passwordResetAttempts = 0;
        await user.save();
        return res.status(400).json({
          success: false,
          message: 'Password reset code has expired. Please request a new code.'
        });
      }

      if (user.passwordResetAttempts >= 5) {
        return res.status(429).json({
          success: false,
          message: 'Maximum reset attempts exceeded. Please request a new code.'
        });
      }

      const isValid = await bcrypt.compare(cleanOtp, user.passwordResetOtpHash);
      if (isValid) {
        isAuthorized = true;
      } else {
        user.passwordResetAttempts += 1;
        await user.save();
        const remainingAttempts = Math.max(0, 5 - user.passwordResetAttempts);
        return res.status(400).json({
          success: false,
          message:
            remainingAttempts > 0
              ? `Invalid code. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining.`
              : 'Invalid code. Maximum attempts reached. Please request a new reset code.',
          remainingAttempts
        });
      }
    }

    if (!isAuthorized) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset authorization.'
      });
    }

    // Set new password (pre-save hook will hash it with bcrypt 12)
    user.password = newPassword;
    user.passwordResetOtpHash = null;
    user.passwordResetOtpExpiresAt = null;
    user.passwordResetTokenHash = null;
    user.passwordResetTokenExpiresAt = null;
    user.passwordResetAttempts = 0;
    user.passwordResetResendAt = null;
    user.emailVerified = true; // Email ownership verified via OTP

    // CRITICAL: Invalidate ALL active JWT sessions on other devices by incrementing tokenVersion
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    // Invalidate session cookie on the current device
    clearAuthCookie(res);

    // Confirmation email (asynchronous notification)
    await sendPasswordResetSuccessEmail(user.email, user.fullName);

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. Please sign in with your new password.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Resend password reset OTP
 * @route   POST /api/auth/resend-reset-otp
 * @access  Public
 */
export const resendResetOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const genericResponse = {
      success: true,
      message: 'If an account exists with this email address, a new password reset code has been dispatched.',
      email: normalizedEmail,
      expiresIn: 600,
      resendAfter: 30
    };

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(200).json(genericResponse);
    }

    if (user.passwordResetResendAt && new Date() < user.passwordResetResendAt) {
      const waitSeconds = Math.ceil((user.passwordResetResendAt.getTime() - Date.now()) / 1000);
      return res.status(429).json({
        success: false,
        message: `Please wait ${waitSeconds} second${waitSeconds === 1 ? '' : 's'} before requesting another code.`,
        retryAfter: waitSeconds
      });
    }

    const otp = generateNumericOtp();
    const otpHash = await bcrypt.hash(otp, 10);

    user.passwordResetOtpHash = otpHash;
    user.passwordResetOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.passwordResetTokenHash = null;
    user.passwordResetTokenExpiresAt = null;
    user.passwordResetAttempts = 0;
    user.passwordResetResendAt = new Date(Date.now() + 30 * 1000);
    await user.save();

    const emailResult = await sendPasswordResetOtpEmail(user.email, otp, user.fullName);
    if (!emailResult.success) {
      return res.status(502).json({
        success: false,
        message: 'Failed to dispatch password reset email. Please try again later.'
      });
    }

    res.status(200).json(genericResponse);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log out current user & clear cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logout = async (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};

/**
 * @desc    Get profile of currently authenticated user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
};

/**
 * @desc    Update user profile and career preferences
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const {
      fullName,
      targetRole,
      targetIndustry,
      preferredLocations,
      employmentType,
      experienceLevel,
      careerGoals,
      weeklyLearningHours,
      notificationPreferences,
      themePreference,
      profileImage,
      headline,
      bio,
      location,
      portfolioWebsite,
      githubUrl,
      linkedinUrl,
      claimedSkills,
      education,
      experience,
      projects,
      certifications
    } = req.body;

    if (fullName) user.fullName = fullName.trim();
    if (targetRole !== undefined) user.targetRole = targetRole.trim();
    if (targetIndustry !== undefined) user.targetIndustry = targetIndustry.trim();
    if (preferredLocations !== undefined) user.preferredLocations = preferredLocations;
    if (employmentType !== undefined) user.employmentType = employmentType;
    if (experienceLevel !== undefined) user.experienceLevel = experienceLevel;
    if (careerGoals !== undefined) user.careerGoals = careerGoals;
    if (weeklyLearningHours !== undefined) user.weeklyLearningHours = Number(weeklyLearningHours);
    if (profileImage !== undefined) user.profileImage = profileImage;
    if (headline !== undefined) user.headline = headline.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (location !== undefined) user.location = location.trim();
    if (portfolioWebsite !== undefined) user.portfolioWebsite = portfolioWebsite.trim();
    if (githubUrl !== undefined) user.githubUrl = githubUrl.trim();
    if (linkedinUrl !== undefined) user.linkedinUrl = linkedinUrl.trim();
    if (claimedSkills !== undefined) user.claimedSkills = claimedSkills;
    if (education !== undefined) user.education = education;
    if (experience !== undefined) user.experience = experience;
    if (projects !== undefined) user.projects = projects;
    if (certifications !== undefined) user.certifications = certifications;
    if (notificationPreferences !== undefined) {
      user.notificationPreferences = {
        ...user.notificationPreferences,
        ...notificationPreferences
      };
    }
    if (themePreference !== undefined) user.themePreference = themePreference;

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile and preferences updated successfully',
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};
