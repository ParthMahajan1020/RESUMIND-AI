import express from 'express';
import {
  register,
  verifyEmailOtp,
  resendEmailOtp,
  login,
  logout,
  getMe,
  updateProfile,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
  resendResetOtp
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validateRegister,
  validateVerifyEmailOtp,
  validateResendEmailOtp,
  validateLogin,
  validateForgotPassword,
  validateVerifyResetOtp,
  validateResetPassword,
  validateResendResetOtp
} from '../middleware/validationMiddleware.js';

const router = express.Router();

// Registration & Verification
router.post('/register', validateRegister, register);
router.post('/verify-email-otp', validateVerifyEmailOtp, verifyEmailOtp);
router.post('/resend-email-otp', validateResendEmailOtp, resendEmailOtp);

// Session Authentication
router.post('/login', validateLogin, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

// Password Recovery
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.post('/verify-reset-otp', validateVerifyResetOtp, verifyResetOtp);
router.post('/reset-password', validateResetPassword, resetPassword);
router.post('/resend-reset-otp', validateResendResetOtp, resendResetOtp);

export default router;
