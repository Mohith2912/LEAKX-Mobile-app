import React, { useState, useEffect } from 'react';
import { LeakXLogo } from '../common/LeakXLogo';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { Mail, Lock, Eye, EyeOff, Fingerprint, CheckCircle2, ShieldCheck, User, AlertCircle } from 'lucide-react';
import { leakxApi } from '../../utils/leakxApi';
import { UserProfile } from '../../types';

interface LoginScreenProps {
  onSignInSuccess: (user?: UserProfile) => void;
  onGoogleSignIn: () => void;
  onBiometricClick: () => void;
  onForgotPassword: () => void;
  onCreateAccount: () => void;
  onBack?: () => void;
  accountCreatedSuccess?: boolean;
  defaultEmail?: string;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onSignInSuccess,
  onGoogleSignIn,
  onBiometricClick,
  onForgotPassword,
  onCreateAccount,
  onBack,
  accountCreatedSuccess = false,
  defaultEmail = 'aadhi@email.com',
}) => {
  const [emailOrPhone, setEmailOrPhone] = useState(defaultEmail);
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (defaultEmail) {
      setEmailOrPhone(defaultEmail);
    }
  }, [defaultEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!emailOrPhone.trim()) {
      setErrorMsg('Please enter your email or mobile number');
      return;
    }
    if (!password.trim() || password.length < 4) {
      setErrorMsg('Please enter your password (at least 4 characters)');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await leakxApi.login({
        email: emailOrPhone.trim(),
        password,
      });
      localStorage.setItem('leakx_user_email', res.user.email);
      localStorage.setItem('leakx_user_role', res.user.role);
      onSignInSuccess(res.user);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoUser = () => {
    setEmailOrPhone('aadhi@email.com');
    setPassword('demo1234');
    setErrorMsg('');
  };

  const fillDemoManager = () => {
    setEmailOrPhone('manager@leakx.in');
    setPassword('manager123');
    setErrorMsg('');
  };

  return (
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Sign In"
        subtitle="Sign in to your LEAKX account"
        onBack={onBack}
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-4 space-y-4">
        {/* Centered Brand Lockup (X mark + LEAKX wordmark underneath) */}
        <div className="rounded-2xl bg-[#08111E] border border-[#0891B2]/25 px-4 py-4 flex flex-col items-center text-center gap-1.5">
          <LeakXLogo size="md" showText={true} onDarkBackground={true} />
          <p className="text-[12px] text-white/75 mt-0.5">
            Access your smart gas safety hub
          </p>
        </div>

        {accountCreatedSuccess && (
          <div className="p-3 rounded-xl bg-[#0891B2]/8 border border-[#0891B2]/35 text-[#091220] text-[13px] flex items-center gap-2.5 font-medium">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span className="leading-snug min-w-0">
              Account created successfully. Sign in below to open your <strong>Home Dashboard</strong>.
            </span>
          </div>
        )}

        {/* Primary Sign In Form Card */}
        <form onSubmit={handleSubmit} className="lx-card p-5 space-y-4">
          <div className="pb-2.5 border-b border-[#091220]/10">
            <h2 className="font-display text-[19px] font-bold text-[#091220] leading-tight">
              Account Credentials
            </h2>
            <p className="text-[12px] text-[#091220]/70 mt-0.5">
              Enter your registered email or mobile number to continue.
            </p>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl lx-alert-banner text-[12px] flex items-center gap-2 font-medium">
              <AlertCircle size={15} className="text-red-600 shrink-0" />
              <span className="min-w-0">{errorMsg}</span>
            </div>
          )}

          {/* Email or Mobile */}
          <div className="space-y-1.5">
            <label className="lx-label block">Email or Mobile Number</label>
            <div className="relative flex items-center">
              <Mail size={16} className="absolute left-3.5 text-[#091220]/65 pointer-events-none" />
              <input
                type="text"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                placeholder="you@example.com"
                className="lx-input pl-10 !rounded-xl"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="lx-label block">Password</label>
            <div className="relative flex items-center">
              <Lock size={16} className="absolute left-3.5 text-[#091220]/65 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="lx-input pl-10 pr-10 !rounded-xl"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 text-[#091220]/70 hover:text-[#091220] min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0 cursor-pointer"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Remember me & Forgot Password */}
          <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
            <label className="flex items-center gap-2 text-[#091220] cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded-xs border-[#091220] accent-[#0891B2]"
              />
              <span className="text-[13px] font-medium text-[#091220]/82">Remember me</span>
            </label>
            <button
              type="button"
              onClick={onForgotPassword}
              className="min-h-[36px] px-1 text-[13px] text-[#0891B2] hover:underline font-semibold cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="lx-btn-primary w-full min-h-[48px] !rounded-xl text-[14px] cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>

          {/* Hairline Divider & Alternate Access */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-[#091220]/12" />
              <span className="font-display text-[11px] uppercase tracking-[0.06em] font-semibold text-[#091220]/65 shrink-0">
                Or continue with
              </span>
              <div className="h-px flex-1 bg-[#091220]/12" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="lx-btn-secondary min-h-[44px] !rounded-xl px-3 text-[13px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.05h3.9c2.28-2.1 3.64-5.2 3.64-9.14z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.9-3.05c-1.08.72-2.45 1.16-4.03 1.16-3.1 0-5.73-2.1-6.67-4.92H1.27v3.13C3.25 21.3 7.31 24 12 24z" />
                  <path fill="#FBBC05" d="M5.33 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.59H1.27C.46 8.21 0 10.05 0 12s.46 3.79 1.27 5.41l4.06-3.13z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.59l4.06 3.13c.94-2.82 3.57-4.97 6.67-4.97z" />
                </svg>
                <span className="truncate">Google</span>
              </button>

              <button
                type="button"
                onClick={() => onSignInSuccess()}
                className="lx-btn-secondary min-h-[44px] !rounded-xl px-3 text-[13px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="text-[#091220] shrink-0" aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.64-.78 1.08-1.86.96-2.95-1 .04-2.14.67-2.8 1.44-.58.67-1.1 1.76-.96 2.82 1.11.09 2.16-.54 2.8-1.31z" />
                </svg>
                <span className="truncate">Apple</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onBiometricClick}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#0891B2]/45 bg-transparent hover:bg-[#0891B2]/[0.06] active:scale-[0.985] flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Fingerprint size={17} className="text-[#0891B2] shrink-0" />
              <span className="font-display text-[13px] font-bold text-[#0891B2]">
                Biometric Login
              </span>
            </button>
          </div>
        </form>

        {/* Quiet Demo Access Strip */}
        <div className="pt-3 border-t border-[#091220]/10 space-y-2.5">
          <p className="lx-label text-center">Quick Demo Credentials</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={fillDemoUser}
              className="lx-btn-secondary min-h-[46px] !rounded-xl px-3 py-2 flex items-center gap-2 text-left cursor-pointer min-w-0"
            >
              <User size={14} className="text-sky-600 shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-[12px] font-bold text-[#091220] truncate leading-tight">Home User</p>
                <p className="font-mono-tech text-[11px] text-[#091220]/68 truncate leading-tight">aadhi@email.com</p>
              </div>
            </button>
            <button
              type="button"
              onClick={fillDemoManager}
              className="min-h-[46px] px-3 py-2 rounded-xl bg-[#08111E] hover:bg-[#0C1A2C] text-white flex items-center gap-2 text-left cursor-pointer active:scale-95 transition-colors min-w-0"
            >
              <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-[12px] font-bold text-white truncate leading-tight">Manager</p>
                <p className="font-mono-tech text-[11px] text-[#0891B2] truncate leading-tight">manager@leakx.in</p>
              </div>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center pb-2 text-[12px] text-[#091220]/78">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            onClick={onCreateAccount}
            className="text-[#0891B2] font-bold hover:underline cursor-pointer"
          >
            Create Account
          </button>
          <p className="text-[11px] text-[#091220]/65 mt-1.5">
            Protected by LEAKX Terms &amp; Privacy Standards
          </p>
        </div>
      </div>
    </div>
  );
};
