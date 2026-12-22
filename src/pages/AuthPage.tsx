import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { CustomerAccount, PageRoute } from '../types/marketplace';
import { formatFirebaseAuthError } from '../utils/authErrors';
import { KaamifyLogo } from '../components/KaamifyLogo';
import { SPRING_MODAL, SPRING_SNAPPY } from '../components/MotionPrimitives';

interface AuthPageProps {
  mode: 'login' | 'signup' | 'reset-password';
  account: CustomerAccount;
  hasPendingBooking?: boolean;
  pendingServiceName?: string;
  onGoogleSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (name: string, email: string, password: string) => Promise<void>;
  onPasswordReset: (email: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onCheckVerification: () => Promise<boolean>;
  onSignOut: () => Promise<void>;
  onAuthComplete: () => void;
  onNavigate: (route: PageRoute) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  mode,
  account,
  hasPendingBooking = false,
  pendingServiceName,
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onPasswordReset,
  onResendVerification,
  onCheckVerification,
  onSignOut,
  onAuthComplete,
  onNavigate,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [verifySent, setVerifySent] = useState(false);
  const [checkingVerify, setCheckingVerify] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  // If signed in with an unverified email/password account, show verification gate
  if (
    account.isSignedIn &&
    account.authMode === 'firebase-email' &&
    account.emailVerified === false
  ) {
    const handleResend = async () => {
      setError('');
      setInfoMessage('');
      setSubmitting(true);
      try {
        await onResendVerification();
        setVerifySent(true);
        setInfoMessage(`A fresh verification link was sent to ${account.email}.`);
      } catch (err) {
        setError(formatFirebaseAuthError(err));
      } finally {
        setSubmitting(false);
      }
    };

    const handleRefresh = async () => {
      setError('');
      setInfoMessage('');
      setCheckingVerify(true);
      try {
        const verified = await onCheckVerification();
        if (verified) {
          onAuthComplete();
        } else {
          setInfoMessage(
            'Your email is still pending verification. Please open the link in your inbox (or spam folder) and tap check again.'
          );
        }
      } catch (err) {
        setError(formatFirebaseAuthError(err));
      } finally {
        setCheckingVerify(false);
      }
    };

    return (
      <div className="bg-kaamify-mesh min-h-[78vh] py-12 lg:py-16">
        <div className="max-w-md mx-auto px-4">
          <div className="card-3d rounded-3xl p-6 sm:p-8 space-y-5 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#0879D9]/12 text-[#0879D9] dark:text-[#5BA8DF] flex items-center justify-center mx-auto">
              <Mail className="w-6 h-6" aria-hidden="true" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#092B50] dark:text-white">
                Verify Your Email
              </h1>
              <p className="text-sm text-[#202B38]/75 dark:text-slate-300 mt-1.5 leading-relaxed">
                We sent a verification link to{' '}
                <strong className="text-[#092B50] dark:text-white">{account.email}</strong>.
                Verify your address to enable secure cross-device cloud sync for bookings, saved items, and addresses.
              </p>
            </div>

            {hasPendingBooking && (
              <div className="p-3 rounded-xl bg-[#0B9B9A]/10 border border-[#0B9B9A]/30 text-xs text-[#092B50] dark:text-teal-200 flex items-start gap-2 text-left">
                <CalendarCheck2 className="w-4 h-4 text-[#0B9B9A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your {pendingServiceName || 'booking'} draft is safely held. Once verified, we&apos;ll take you right back to confirm it.
                </span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-700 dark:text-red-300 flex items-start gap-2 text-left"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {infoMessage && (
              <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-[#0B9B9A]/30 text-xs text-[#092B50] dark:text-teal-200 flex items-start gap-2 text-left">
                <CheckCircle2 className="w-4 h-4 text-[#0B9B9A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{infoMessage}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => void handleRefresh()}
                disabled={checkingVerify}
                className="btn-3d-teal w-full py-3 rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {checkingVerify ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{checkingVerify ? 'Checking status...' : "I've Verified — Continue"}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleResend()}
                disabled={submitting}
                className="btn-3d-surface w-full py-2.5 rounded-xl text-[#092B50] dark:text-slate-100 text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? 'Sending link...'
                  : verifySent
                  ? 'Send Link Again'
                  : 'Resend Verification Email'}
              </button>
            </div>

            <div className="pt-3 border-t border-[#092B50]/10 dark:border-slate-700/70 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => onAuthComplete()}
                className="text-[#0879D9] dark:text-[#5BA8DF] font-semibold hover:underline cursor-pointer"
              >
                Continue to Account
              </button>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="text-[#202B38]/65 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 font-medium cursor-pointer"
              >
                Use another account
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleGoogle = async () => {
    setError('');
    setInfoMessage('');
    setGoogleLoading(true);
    try {
      await onGoogleSignIn();
      onAuthComplete();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'reset-password') {
      setSubmitting(true);
      try {
        await onPasswordReset(trimmedEmail);
        setResetSent(true);
        setInfoMessage(
          `Password reset link sent to ${trimmedEmail}. Check your inbox and spam folder.`
        );
      } catch (err) {
        setError(formatFirebaseAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        await onEmailSignUp(name.trim(), trimmedEmail, password);
        setVerifySent(true);
      } catch (err) {
        setError(formatFirebaseAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await onEmailSignIn(trimmedEmail, password);
      onAuthComplete();
    } catch (err) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const heading =
    mode === 'signup'
      ? 'Create Your Kaamify Account'
      : mode === 'reset-password'
      ? 'Reset Your Password'
      : 'Welcome Back to Kaamify';

  const subtitle =
    mode === 'signup'
      ? 'Sync your bookings, saved specialists, addresses, and AI chats across every device.'
      : mode === 'reset-password'
      ? 'Enter your account email and we will send a secure link to reset your password.'
      : 'Log in to access your bookings, saved services, and Delhi NCR addresses from any device.';

  return (
    <div className="bg-kaamify-mesh min-h-[82vh] py-10 lg:py-16">
      <div className="max-w-md mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={SPRING_MODAL}
          className="card-3d no-css-lift rounded-3xl p-6 sm:p-8 space-y-5"
        >
          {/* Header */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="dark:hidden">
                <KaamifyLogo variant="dark" />
              </div>
              <div className="hidden dark:flex">
                <KaamifyLogo variant="light" />
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B9B9A] dark:text-[#4CC3B7]">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Cloud Sync
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#092B50] dark:text-white">
                {heading}
              </h1>
              <p className="text-xs sm:text-sm text-[#202B38]/75 dark:text-slate-300 mt-1 leading-relaxed">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Pending Booking Notice */}
          {hasPendingBooking && (
            <div className="p-3.5 rounded-xl bg-[#0B9B9A]/10 border border-[#0B9B9A]/30 flex items-start gap-2.5 text-xs text-[#092B50] dark:text-teal-100">
              <CalendarCheck2 className="w-4 h-4 text-[#0B9B9A] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Booking preserved:</strong> Sign in or create an account to confirm your{' '}
                <strong>{pendingServiceName || 'service'}</strong> request without losing any entered details.
              </span>
            </div>
          )}

          {/* Mode Tabs (Login / Sign Up) */}
          {mode !== 'reset-password' && (
            <div
              className="grid grid-cols-2 p-1 rounded-xl bg-[#F0F5FA] dark:bg-[#0B1728] border border-[#092B50]/10 dark:border-slate-700/70"
              role="tablist"
              aria-label="Authentication mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setError('');
                  setInfoMessage('');
                  onNavigate({ name: 'login' });
                }}
                className={`relative py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'text-[#092B50] dark:text-white'
                    : 'text-[#202B38]/65 dark:text-slate-400 hover:text-[#092B50] dark:hover:text-white'
                }`}
              >
                {mode === 'login' && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-white dark:bg-[#13233B] shadow-sm"
                  />
                )}
                <span className="relative z-10">Log In</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => {
                  setError('');
                  setInfoMessage('');
                  onNavigate({ name: 'signup' });
                }}
                className={`relative py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'text-[#092B50] dark:text-white'
                    : 'text-[#202B38]/65 dark:text-slate-400 hover:text-[#092B50] dark:hover:text-white'
                }`}
              >
                {mode === 'signup' && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-white dark:bg-[#13233B] shadow-sm"
                  />
                )}
                <span className="relative z-10">Sign Up</span>
              </button>
            </div>
          )}

          {/* Google Sign-In */}
          {mode !== 'reset-password' && (
            <>
              <button
                type="button"
                onClick={() => void handleGoogle()}
                disabled={googleLoading || submitting}
                className="btn-3d-surface w-full py-2.5 px-4 rounded-xl text-[#092B50] dark:text-white text-sm font-semibold inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09a6.97 6.97 0 0 1 0-4.17V7.07H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}
                <span>
                  {googleLoading ? 'Connecting Google...' : 'Continue with Google'}
                </span>
              </button>

              <div className="relative py-0.5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#092B50]/12 dark:border-slate-700" />
                </div>
                <div className="relative flex justify-center text-[11px] font-medium uppercase tracking-wider">
                  <span className="bg-white dark:bg-[#101F35] px-2.5 text-[#202B38]/55 dark:text-slate-400">
                    Or with email
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Error / Success Messages */}
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-700 dark:text-red-300 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-[#0B9B9A]/30 text-xs text-[#092B50] dark:text-teal-200 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0B9B9A] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* Email/Password Form */}
          <form onSubmit={(e) => void handleFormSubmit(e)} noValidate className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-semibold text-[#092B50] dark:text-slate-200 mb-1"
                >
                  Full Name *
                </label>
                <div className="relative">
                  <UserIcon
                    className="w-4 h-4 text-[#202B38]/40 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Priya Sharma"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#092B50]/18 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#092B50] dark:text-slate-100 placeholder:text-[#202B38]/40 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0879D9]"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-[#092B50] dark:text-slate-200 mb-1"
              >
                Email Address *
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#202B38]/40 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#092B50]/18 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#092B50] dark:text-slate-100 placeholder:text-[#202B38]/40 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0879D9]"
                />
              </div>
            </div>

            {mode !== 'reset-password' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold text-[#092B50] dark:text-slate-200"
                  >
                    Password *
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setInfoMessage('');
                        setResetSent(false);
                        onNavigate({ name: 'reset-password' });
                      }}
                      className="text-[11px] font-semibold text-[#0879D9] dark:text-[#5BA8DF] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#202B38]/40 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-[#092B50]/18 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#092B50] dark:text-slate-100 placeholder:text-[#202B38]/40 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0879D9]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="p-1 text-[#202B38]/50 dark:text-slate-400 hover:text-[#092B50] dark:hover:text-white absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-semibold text-[#092B50] dark:text-slate-200 mb-1"
                >
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#202B38]/40 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#092B50]/18 dark:border-slate-700 bg-white dark:bg-[#13233B] text-sm text-[#092B50] dark:text-slate-100 placeholder:text-[#202B38]/40 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0879D9]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || googleLoading}
              className="btn-3d-primary w-full py-3 rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>
                {mode === 'signup'
                  ? submitting
                    ? 'Creating account...'
                    : 'Create Account'
                  : mode === 'reset-password'
                  ? submitting
                    ? 'Sending reset link...'
                    : resetSent
                    ? 'Resend Reset Link'
                    : 'Send Reset Link'
                  : submitting
                  ? 'Logging in...'
                  : 'Log In'}
              </span>
            </button>
          </form>

          {/* Footer Links */}
          <div className="pt-3 border-t border-[#092B50]/10 dark:border-slate-700/70 text-center text-xs text-[#202B38]/75 dark:text-slate-300">
            {mode === 'reset-password' ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setInfoMessage('');
                  onNavigate({ name: 'login' });
                }}
                className="inline-flex items-center gap-1 text-[#0879D9] dark:text-[#5BA8DF] font-semibold hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Log In</span>
              </button>
            ) : mode === 'login' ? (
              <>
                New to Kaamify?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setInfoMessage('');
                    onNavigate({ name: 'signup' });
                  }}
                  className="text-[#0879D9] dark:text-[#5BA8DF] font-semibold hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setInfoMessage('');
                    onNavigate({ name: 'login' });
                  }}
                  className="text-[#0879D9] dark:text-[#5BA8DF] font-semibold hover:underline cursor-pointer"
                >
                  Log In
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
