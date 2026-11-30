import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  User as UserIcon,
  Mail,
  Lock,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  RotateCw,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import {
  validateFullName,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
} from '../../utils/validators.js';

export const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, verifyEmailOtp, resendEmailOtp } = useAuth();

  // If redirected from login with unverified email
  const initialEmail = location.state?.email || '';
  const initialStep = location.state?.step === 'otp' ? 'otp' : 'form';

  const [step, setStep] = useState(initialStep);
  const [targetEmail, setTargetEmail] = useState(initialEmail);

  // Form inputs
  const [formData, setFormData] = useState({
    fullName: '',
    email: initialEmail,
    password: '',
    confirmPassword: '',
  });

  // OTP inputs: 6 digits
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const otpInputsRef = useRef([]);

  // Timers and states
  const [resendCooldown, setResendCooldown] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [serverSuccess, setServerSuccess] = useState('');

  // Countdown timer for OTP resend
  useEffect(() => {
    let timer;
    if (step === 'otp' && resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [step, resendCooldown]);

  // Focus first OTP box on entering OTP step
  useEffect(() => {
    if (step === 'otp' && otpInputsRef.current[0]) {
      otpInputsRef.current[0].focus();
    }
  }, [step]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));

    if (errors[id]) {
      setErrors((prev) => ({ ...prev, [id]: null }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const validateForm = () => {
    const newErrors = {
      fullName: validateFullName(formData.fullName),
      email: validateEmail(formData.email),
      password: validatePassword(formData.password),
      confirmPassword: validateConfirmPassword(formData.password, formData.confirmPassword),
    };

    setErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setServerSuccess('');

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      const emailToUse = formData.email.trim();
      const result = await register({
        fullName: formData.fullName.trim(),
        email: emailToUse,
        password: formData.password,
      });

      if (result.requiresEmailVerification) {
        setTargetEmail(emailToUse);
        setStep('otp');
        setResendCooldown(30);
        setServerSuccess(result.message || 'Verification code sent to your email.');
      } else if (result.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setServerError(result.message || 'Registration failed. Please try again.');
      }
    } catch {
      setServerError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle single digit input & auto-focus next
  const handleOtpDigitChange = (index, value) => {
    // Only accept numeric digit
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned && value !== '') return;

    const newDigits = [...otpDigits];
    newDigits[index] = cleaned.slice(-1); // Take latest single digit
    setOtpDigits(newDigits);
    setServerError('');

    if (cleaned && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  // Handle Backspace navigation
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  // Handle Paste of full 6-digit code
  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim().replace(/\D/g, '');
    if (pasteData.length === 6) {
      const split = pasteData.split('');
      setOtpDigits(split);
      otpInputsRef.current[5]?.focus();
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setServerSuccess('');

    const otpCode = otpDigits.join('');
    if (otpCode.length !== 6) {
      setServerError('Please enter all 6 digits of the verification code.');
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await verifyEmailOtp({
        email: targetEmail,
        otp: otpCode,
      });

      if (result.success) {
        setServerSuccess('Email verified successfully! Redirecting to dashboard...');
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 800);
      } else {
        setServerError(result.message || 'Verification failed. Please check the code.');
      }
    } catch {
      setServerError('Failed to verify code. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;

    try {
      setIsResending(true);
      setServerError('');
      setServerSuccess('');
      const result = await resendEmailOtp({ email: targetEmail });

      if (result.success) {
        setServerSuccess('A new verification code has been dispatched to your email.');
        setResendCooldown(result.resendAfter || 30);
        setOtpDigits(['', '', '', '', '', '']);
        otpInputsRef.current[0]?.focus();
      } else {
        setServerError(result.message || 'Unable to resend verification code.');
        if (result.retryAfter) {
          setResendCooldown(result.retryAfter);
        }
      }
    } catch {
      setServerError('Failed to resend code. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthLayout
      title={step === 'form' ? 'Create Your Account' : 'Verify Your Email'}
      subtitle={
        step === 'form'
          ? 'Start building a smarter career with RESUMIND AI.'
          : `Enter the 6-digit code sent to ${targetEmail}`
      }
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

      {step === 'form' ? (
        <form onSubmit={handleRegisterSubmit} className="space-y-4" noValidate>
          <Input
            id="fullName"
            label="Full Name"
            type="text"
            placeholder="e.g. Parth Mahajan"
            value={formData.fullName}
            onChange={handleChange}
            error={errors.fullName}
            icon={UserIcon}
            disabled={isSubmitting}
            autoComplete="name"
            required
          />

          <Input
            id="email"
            label="Email Address"
            type="email"
            placeholder="name@example.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            icon={Mail}
            disabled={isSubmitting}
            autoComplete="email"
            required
          />

          <Input
            id="password"
            label="Password"
            type="password"
            placeholder="Minimum 8 characters"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            icon={Lock}
            disabled={isSubmitting}
            autoComplete="new-password"
            required
          />

          <Input
            id="confirmPassword"
            label="Confirm Password"
            type="password"
            placeholder="Re-enter your password"
            value={formData.confirmPassword}
            onChange={handleChange}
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
              disabled={isSubmitting}
            >
              <span>Continue with Email</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtpSubmit} className="space-y-6" noValidate>
          {/* 6-Digit OTP Inputs */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 text-center">
              6-Digit Verification Code
            </label>
            <div
              className="flex justify-between items-center gap-2 sm:gap-3"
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
            <p className="mt-2 text-center text-xs text-slate-400 dark:text-slate-500">
              Code is valid for 10 minutes.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-1">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isSubmitting}
              disabled={isSubmitting || otpDigits.join('').length !== 6}
            >
              <span>Verify & Activate Account</span>
              <ArrowRight className="w-4 h-4" />
            </Button>

            <div className="flex items-center justify-between text-xs pt-2">
              <button
                type="button"
                onClick={() => {
                  setStep('form');
                  setServerError('');
                  setServerSuccess('');
                }}
                className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 font-medium inline-flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Change Email
              </button>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendCooldown > 0 || isResending}
                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline disabled:opacity-50 disabled:no-underline inline-flex items-center gap-1 transition-colors"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold transition-colors duration-150 inline-flex items-center gap-1"
          >
            Sign In
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default Register;
