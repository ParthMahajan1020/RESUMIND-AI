import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  RotateCw,
} from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import authService from '../../services/authService.js';
import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
} from '../../utils/validators.js';

export const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const queryEmail = searchParams.get('email') || location.state?.email || '';

  const [email, setEmail] = useState(queryEmail);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 6-digit OTP
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const otpInputsRef = useRef([]);

  // Timers and states
  const [resendCooldown, setResendCooldown] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [serverSuccess, setServerSuccess] = useState('');

  // Auto countdown
  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [resendCooldown]);

  // Focus first digit box on mount
  useEffect(() => {
    if (otpInputsRef.current[0]) {
      otpInputsRef.current[0].focus();
    }
  }, []);

  const handleOtpDigitChange = (index, value) => {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned && value !== '') return;

    const newDigits = [...otpDigits];
    newDigits[index] = cleaned.slice(-1);
    setOtpDigits(newDigits);
    setServerError('');

    if (cleaned && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim().replace(/\D/g, '');
    if (pasteData.length === 6) {
      setOtpDigits(pasteData.split(''));
      otpInputsRef.current[5]?.focus();
    }
  };

  const validateForm = () => {
    const newErrors = {
      email: validateEmail(email),
      newPassword: validatePassword(newPassword),
      confirmPassword: validateConfirmPassword(newPassword, confirmPassword),
    };

    setErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setServerSuccess('');

    const otpCode = otpDigits.join('');
    if (otpCode.length !== 6) {
      setServerError('Please enter the complete 6-digit code sent to your email.');
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await authService.resetPassword({
        email: email.trim(),
        otp: otpCode,
        newPassword,
      });

      if (result.success) {
        setServerSuccess(
          'Password reset successfully! Redirecting to login page...'
        );
        setTimeout(() => {
          navigate('/login', {
            replace: true,
            state: { message: 'Password updated. Please sign in with your new password.' },
          });
        }, 1200);
      } else {
        setServerError(result.message || 'Failed to reset password.');
      }
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          'Failed to reset password. Please check your verification code and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;

    const emailError = validateEmail(email);
    if (emailError) {
      setErrors((prev) => ({ ...prev, email: emailError }));
      return;
    }

    try {
      setIsResending(true);
      setServerError('');
      setServerSuccess('');
      const result = await authService.resendResetOtp({ email: email.trim() });

      if (result.success) {
        setServerSuccess('A new reset code has been dispatched to your email.');
        setResendCooldown(result.resendAfter || 30);
        setOtpDigits(['', '', '', '', '', '']);
        otpInputsRef.current[0]?.focus();
      } else {
        setServerError(result.message || 'Failed to resend code.');
        if (result.retryAfter) {
          setResendCooldown(result.retryAfter);
        }
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to resend reset code.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthLayout
      title="Create New Password"
      subtitle="Enter the verification code and choose a secure new password."
    >
      {serverError && (
        <div className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-2.5 text-rose-600 dark:text-rose-400 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="leading-relaxed">{serverError}</div>
        </div>
      )}

      {serverSuccess && (
        <div className="mb-5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-2.5 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="leading-relaxed">{serverSuccess}</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="email"
          label="Account Email"
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
          }}
          error={errors.email}
          icon={Mail}
          disabled={isSubmitting}
          autoComplete="email"
          required
        />

        {/* 6-Digit OTP */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              6-Digit Reset Code
            </label>
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendCooldown > 0 || isResending}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50 disabled:no-underline inline-flex items-center gap-1 transition-colors"
            >
              <RotateCw className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
              {resendCooldown > 0 ? `${resendCooldown}s` : 'Resend Code'}
            </button>
          </div>
          <div
            className="flex justify-between items-center gap-2"
            onPaste={handleOtpPaste}
          >
            {otpDigits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (otpInputsRef.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                disabled={isSubmitting}
                className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-mono font-bold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                autoComplete="one-time-code"
              />
            ))}
          </div>
        </div>

        <Input
          id="newPassword"
          label="New Password"
          type="password"
          placeholder="Minimum 8 characters"
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            if (errors.newPassword) setErrors((prev) => ({ ...prev, newPassword: null }));
          }}
          error={errors.newPassword}
          icon={Lock}
          disabled={isSubmitting}
          autoComplete="new-password"
          required
        />

        <Input
          id="confirmPassword"
          label="Confirm New Password"
          type="password"
          placeholder="Re-enter your new password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: null }));
          }}
          error={errors.confirmPassword}
          icon={ShieldCheck}
          disabled={isSubmitting}
          autoComplete="new-password"
          required
        />

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={isSubmitting}
            disabled={isSubmitting || otpDigits.join('').length !== 6}
          >
            <span>Reset Password & Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </form>

      <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
        <Link
          to="/login"
          className="text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium inline-flex items-center gap-1 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
      </div>
    </AuthLayout>
  );
};

export default ResetPassword;
