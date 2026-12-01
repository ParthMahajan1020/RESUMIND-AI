import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Lock,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  RefreshCw,
  User,
  Terminal,
  Sun,
  Moon
} from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { validateEmail } from '../../utils/validators.js';

export const UnifiedLogin = ({
  mode = 'user', // 'user' | 'admin'
  onUserLogin,
  onAdminLogin,
  onAdminVerifyMfa,
  onAdminResendMfa,
  resolvedTheme,
  onToggleTheme
}) => {
  const navigate = useNavigate();
  const isAdminMode = mode === 'admin';

  // Shared form state
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // User-specific state
  const [unverifiedEmail, setUnverifiedEmail] = useState(null);

  // Admin MFA state
  const [adminStep, setAdminStep] = useState('credentials'); // 'credentials' | 'mfa'
  const [mfaChallengeToken, setMfaChallengeToken] = useState('');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleModeSwitch = (targetMode) => {
    if (targetMode === mode) return;
    if (targetMode === 'admin') {
      navigate('/admin/login');
    } else {
      navigate('/login');
    }
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    if (errors[id]) setErrors((prev) => ({ ...prev, [id]: null }));
    if (serverError) setServerError('');
    if (infoMessage) setInfoMessage('');
    if (unverifiedEmail) setUnverifiedEmail(null);
  };

  const validateForm = () => {
    const newErrors = {
      email: validateEmail(formData.email),
      password: !formData.password ? 'Password is required' : null
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setUnverifiedEmail(null);
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      const result = await onUserLogin({
        email: formData.email.trim(),
        password: formData.password
      });

      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else if (result.requiresEmailVerification) {
        setUnverifiedEmail(result.email || formData.email.trim());
        setServerError(result.message || 'Please verify your email before logging in.');
      } else {
        setServerError(result.message || 'Invalid email or password.');
      }
    } catch {
      setServerError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminCredentialsSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setInfoMessage('');
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);
      const data = await onAdminLogin(formData.email.trim(), formData.password);
      if (data?.mfaRequired) {
        setMfaChallengeToken(data.mfaChallengeToken);
        setAdminStep('mfa');
        setCooldown(30);
        setInfoMessage(data.message || 'MFA verification code sent to your administrator email.');
      }
    } catch (err) {
      setServerError(err.customMessage || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminMfaSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    try {
      setIsSubmitting(true);
      await onAdminVerifyMfa(mfaChallengeToken, otp);
      navigate('/admin', { replace: true });
    } catch (err) {
      setServerError(err.customMessage || 'Invalid MFA verification code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminResend = async () => {
    if (cooldown > 0) return;
    setServerError('');
    setInfoMessage('');
    try {
      const res = await onAdminResendMfa(mfaChallengeToken);
      setCooldown(30);
      setInfoMessage(res.message || 'A new MFA verification code has been sent.');
    } catch (err) {
      setServerError(err.customMessage || 'Failed to resend MFA verification code.');
    }
  };

  return (
    <div className="relative">
      {onToggleTheme && (
        <button
          type="button"
          onClick={onToggleTheme}
          title="Toggle Theme"
          className="fixed top-5 right-5 z-30 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors shadow-xs"
        >
          {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      )}

      <AuthLayout
        title={isAdminMode ? 'Administrator Sign In' : 'Welcome Back'}
        subtitle={
          isAdminMode
            ? 'Restricted RESUMIND AI governance & platform telemetry portal.'
            : 'Continue your career journey with RESUMIND AI.'
        }
      >
        {/* Segmented Login Role Tabs */}
        <div
          role="tablist"
          aria-label="Login account type"
          className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 mb-6"
        >
          {[
            { id: 'user', label: 'User Login', icon: User },
            { id: 'admin', label: 'Admin Login', icon: Terminal }
          ].map((tab) => {
            const TabIcon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleModeSwitch(tab.id)}
                className={`relative flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="auth-mode-tab"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white dark:bg-slate-900 shadow-xs border border-slate-200/80 dark:border-slate-700/80"
                  />
                )}
                <TabIcon className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Restricted Admin Label */}
        {isAdminMode && (
          <div className="mb-5 px-3 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-between text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Restricted Administrator Access
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider opacity-80">
              MFA Enforced
            </span>
          </div>
        )}

        {/* Error Alert */}
        {serverError && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium space-y-2">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{serverError}</div>
            </div>
            {!isAdminMode && unverifiedEmail && (
              <div className="pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="w-full text-xs font-semibold py-1.5"
                  onClick={() =>
                    navigate('/register', {
                      state: { step: 'otp', email: unverifiedEmail }
                    })
                  }
                >
                  <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                  Enter Verification Code
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Info Alert (MFA sent) */}
        {infoMessage && (
          <div className="mb-5 p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-700 dark:text-indigo-300 text-xs font-medium flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{infoMessage}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {!isAdminMode ? (
            <motion.form
              key="user-form"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleUserSubmit}
              className="space-y-4"
              noValidate
            >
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

              <div className="space-y-1.5">
                <Input
                  id="password"
                  label="Password"
                  type="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  error={errors.password}
                  icon={Lock}
                  disabled={isSubmitting}
                  autoComplete="current-password"
                  required
                />
                <div className="flex justify-end pt-0.5">
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                  >
                    Forgot Password?
                  </Link>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={isSubmitting}
                  disabled={isSubmitting}
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Don&apos;t have an account?{' '}
                  <Link
                    to="/register"
                    className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold transition-colors duration-150"
                  >
                    Create one
                  </Link>
                </p>
              </div>
            </motion.form>
          ) : adminStep === 'credentials' ? (
            <motion.form
              key="admin-credentials-form"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleAdminCredentialsSubmit}
              className="space-y-4"
              noValidate
            >
              <Input
                id="email"
                label="Administrator Email"
                type="email"
                placeholder="admin@resumind.ai"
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
                label="Administrator Password"
                type="password"
                placeholder="Enter administrator password"
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
                icon={Lock}
                disabled={isSubmitting}
                autoComplete="current-password"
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
                  <span>Continue to MFA</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>

              <p className="pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-[11px] text-slate-400 dark:text-slate-500">
                Authorized administrators only. All access attempts are audited.
              </p>
            </motion.form>
          ) : (
            <motion.form
              key="admin-mfa-form"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleAdminMfaSubmit}
              className="space-y-4"
            >
              <Input
                id="otp"
                label="6-Digit MFA Verification Code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (serverError) setServerError('');
                }}
                icon={KeyRound}
                disabled={isSubmitting}
                autoFocus
                required
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={isSubmitting}
                  disabled={isSubmitting || otp.length !== 6}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify &amp; Enter Console</span>
                </Button>
              </div>

              <div className="flex items-center justify-between pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setAdminStep('credentials');
                    setOtp('');
                    setServerError('');
                    setInfoMessage('');
                  }}
                  className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  ← Change account
                </button>
                <button
                  type="button"
                  disabled={cooldown > 0}
                  onClick={handleAdminResend}
                  className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 disabled:text-slate-400 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </AuthLayout>
    </div>
  );
};

export default UnifiedLogin;
