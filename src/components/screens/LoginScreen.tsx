import React, { useState, useEffect } from 'react';
import { LeakXLogo } from '../common/LeakXLogo';
import { Mail, Lock, Eye, EyeOff, Fingerprint, ChevronLeft, CheckCircle2, ShieldCheck, User } from 'lucide-react';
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
    <div className="w-full h-full min-h-0 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white text-slate-800 flex flex-col justify-between p-5 select-none relative overflow-y-auto">
      {/* Background glow */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />

      {/* Top Bar with optional Back */}
      {onBack && (
        <div className="flex items-center justify-between z-10 -mb-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-700 hover:text-slate-900 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="w-11 shrink-0" />
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col items-center mt-2 z-10">
        <LeakXLogo size="md" showText={true} />
        <h1 className="text-xl font-bold text-slate-900 mt-4 tracking-tight">
          Welcome Back
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Sign in to your LEAKX account
        </p>

        {accountCreatedSuccess && (
          <div className="mt-3 w-full p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2 animate-fadeIn shadow-2xs">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span className="leading-tight">
              Account created successfully! Enter password to open <strong>Home Dashboard</strong>.
            </span>
          </div>
        )}
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="w-full space-y-3.5 my-4 z-10">
        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-center font-medium">
            {errorMsg}
          </div>
        )}

        {/* Email or Mobile */}
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Email or Mobile Number
          </label>
          <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/10 shadow-2xs transition-all">
            <Mail size={16} className="text-slate-400 mr-2.5 shrink-0" />
            <input
              type="text"
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
              required
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Password
          </label>
          <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/10 shadow-2xs transition-all">
            <Lock size={16} className="text-slate-400 mr-2.5 shrink-0" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="text-slate-400 hover:text-slate-600 ml-2 p-1 shrink-0 cursor-pointer"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* Remember me & Forgot Password */}
        <div className="flex items-center justify-between text-xs pt-1">
          <label className="flex items-center space-x-2 text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-3.5 h-3.5 rounded bg-white border-slate-300 text-cyan-600 focus:ring-cyan-500"
            />
            <span className="text-[11px]">Remember me</span>
          </label>
          <button
            type="button"
            onClick={onForgotPassword}
            className="text-[11px] text-cyan-600 hover:text-cyan-700 font-medium cursor-pointer"
          >
            Forgot Password?
          </button>
        </div>

        {/* Sign In Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0080ff] to-[#00b4d8] hover:from-[#0070e0] hover:to-[#009ec0] text-white font-semibold text-sm shadow-[0_4px_16px_rgba(0,140,255,0.3)] active:scale-[0.98] transition-all cursor-pointer mt-2 min-h-[44px] disabled:opacity-60"
        >
          {isSubmitting ? 'Signing In...' : 'Sign In'}
        </button>

        {/* Demo Quick-Fill Credentials */}
        <div className="p-2.5 rounded-xl bg-slate-100/90 border border-slate-200/80 space-y-2">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">
            Demo Accounts (Quick Fill)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={fillDemoUser}
              className="min-h-[44px] min-w-0 px-2.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-cyan-400 text-left transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-1 text-[11px] font-bold text-slate-800 min-w-0">
                <User size={12} className="text-cyan-600 shrink-0" />
                <span className="truncate">Standard User</span>
              </div>
              <p className="text-[9px] text-slate-500 truncate mt-0.5">aadhi@email.com / demo1234</p>
            </button>
            <button
              type="button"
              onClick={fillDemoManager}
              className="min-h-[44px] min-w-0 px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-400 text-left transition-all cursor-pointer"
            >
              <div className="flex items-center space-x-1 text-[11px] font-bold text-white min-w-0">
                <ShieldCheck size={12} className="text-cyan-400 shrink-0" />
                <span className="truncate">Demo Manager Login</span>
              </div>
              <p className="text-[9px] text-slate-300 truncate mt-0.5">manager@leakx.in / manager123</p>
            </button>
          </div>
        </div>
      </form>

      {/* Social Logins */}
      <div className="w-full space-y-2.5 z-10">
        <div className="relative flex items-center justify-center my-2">
          <div className="border-t border-slate-200 w-full" />
          <span className="bg-[#f8fafc] px-3 text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            or continue with
          </span>
        </div>

        <button
          type="button"
          onClick={onGoogleSignIn}
          className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center justify-center space-x-2 shadow-2xs active:scale-98 transition-all cursor-pointer"
        >
          <svg width="16" height="16" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.05h3.9c2.28-2.1 3.64-5.2 3.64-9.14z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.9-3.05c-1.08.72-2.45 1.16-4.03 1.16-3.1 0-5.73-2.1-6.67-4.92H1.27v3.13C3.25 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.33 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.59H1.27C.46 8.21 0 10.05 0 12s.46 3.79 1.27 5.41l4.06-3.13z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.59l4.06 3.13c.94-2.82 3.57-4.97 6.67-4.97z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <button
          type="button"
          onClick={() => onSignInSuccess()}
          className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center justify-center space-x-2 shadow-2xs active:scale-98 transition-all cursor-pointer"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="text-slate-800">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.64-.78 1.08-1.86.96-2.95-1 .04-2.14.67-2.8 1.44-.58.67-1.1 1.76-.96 2.82 1.11.09 2.16-.54 2.8-1.31z" />
          </svg>
          <span>Continue with Apple</span>
        </button>

        <button
          type="button"
          onClick={onBiometricClick}
          className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white hover:bg-cyan-50/60 border border-cyan-200/80 text-xs font-semibold text-cyan-700 flex items-center justify-center space-x-2 shadow-2xs active:scale-98 transition-all cursor-pointer"
        >
          <Fingerprint size={16} />
          <span>Biometric Login</span>
        </button>
      </div>

      {/* Footer */}
      <div className="text-center mt-3 text-[11px] text-slate-500 z-10">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={onCreateAccount}
          className="text-cyan-600 font-semibold hover:underline cursor-pointer"
        >
          Create Account
        </button>
        <div className="text-[10px] text-slate-400 mt-2 space-x-2">
          <span>Terms &amp; Conditions</span>
          <span>•</span>
          <span>Privacy Policy</span>
        </div>
      </div>
    </div>
  );
};
