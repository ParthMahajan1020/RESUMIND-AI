import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { COOKIE_NAME } from '../utils/jwt.js';
import { runWithAIContext, inferFeatureFromUrl } from '../services/ai/aiProvider.js';
import { attachActivityTracker } from './activityTrackerMiddleware.js';

/**
 * Authentication middleware protecting private routes
 * Verifies JWT from resumind_token cookie or Bearer authorization header
 */
export const protect = async (req, res, next) => {
  try {
    let token = null;

    // 1. Check HTTP-only cookie
    if (req.cookies && req.cookies[COOKIE_NAME]) {
      token = req.cookies[COOKIE_NAME];
    }
    // 2. Fallback to Bearer token in Authorization header
    else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Reject missing token
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route, no token provided'
      });
    }

    try {
      // Verify token with secret
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user from database excluding password
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User no longer exists'
        });
      }

      // Enforce account lifecycle status (suspended / pending deletion)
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
          message: 'Your account is scheduled for deletion and cannot access this resource.'
        });
      }

      // Enforce cross-device session invalidation via tokenVersion
      if (
        decoded.tokenVersion !== undefined &&
        user.tokenVersion !== undefined &&
        decoded.tokenVersion !== user.tokenVersion
      ) {
        return res.status(401).json({
          success: false,
          message: 'Session has been invalidated due to a security update or password reset. Please log in again.'
        });
      }

      // Enforce email verification for protected routes (when enabled)
      if (
        user.emailVerified === false &&
        (process.env.REQUIRE_EMAIL_VERIFICATION === 'true' || process.env.NODE_ENV !== 'test')
      ) {
        return res.status(403).json({
          success: false,
          requiresEmailVerification: true,
          message: 'Your email has not been verified yet. Please verify your email to access this resource.'
        });
      }

      req.user = user;
      attachActivityTracker(req, res);
      runWithAIContext(
        {
          userId: user._id,
          feature: inferFeatureFromUrl(req.originalUrl)
        },
        next
      );
    } catch (err) {
      // Differentiate between expired and invalid/malformed tokens
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired, please log in again'
        });
      }

      return res.status(401).json({
        success: false,
        message: 'Not authorized, token invalid or malformed'
      });
    }
  } catch (error) {
    next(error);
  }
};
