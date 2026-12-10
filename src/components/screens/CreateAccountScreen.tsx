import React, { useState } from 'react';
import { LeakXLogo } from '../common/LeakXLogo';
import { User, Phone, Mail, Lock, Eye, EyeOff, ArrowRight, ChevronLeft, ShieldCheck } from 'lucide-react';
import { leakxApi } from '../../utils/leakxApi';
import { UserProfile } from '../../types';

interface CreateAccountScreenProps {
  onAccountCreated: (userData: {
    name: string;
    email: string;
    phone: string;
    role?: 'user' | 'manager';
    user?: UserProfile;
  }) => void;
  onGoToLogin: () => void;
  onBack: () => void;
}

export const CreateAccountScreen: React.FC<CreateAccountScreenProps> = ({
  onAccountCreated,
  onGoToLogin,
  onBack,
}) => {
  const [fullName, setFullName] = useState('Aadhithya');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [email, setEmail] = useState('aadhi@email.com');
  const [password, setPassword] = useState('Passcode@2025');
  const [confirmPassword, setConfirmPassword] = useState('Passcode@2025');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address');
      return;
    }
    if (!phone.trim() || phone.trim().length < 8) {
      setErrorMsg('Please enter a valid mobile number');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('Please agree to terms and privacy policy');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await leakxApi.register({
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      localStorage.setItem('leakx_user_email', res.user.email);
      localStorage.setItem('leakx_user_role', res.user.role);
      onAccountCreated({
        name: res.user.name,
        email: res.user.email,
        phone: res.user.phone,
        role: res.user.role,
        user: res.user,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create account');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full h-full min-h-0 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white text-slate-800 flex flex-col justify-between p-5 select-none relative overflow-y-auto">
      {/* Background glow */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />

      {/* Top Bar with Back Button */}
      <div className="flex items-center justify-between gap-2 z-10 pt-1">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-700 hover:text-slate-900 active:scale-95 transition-all cursor-pointer shrink-0"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-xs font-semibold text-cyan-700 bg-cyan-50 border border-cyan-200/60 px-2.5 py-1 rounded-full uppercase tracking-widest flex items-center space-x-1 shadow-2xs shrink-0 whitespace-nowrap">
          <ShieldCheck size={14} />
          <span>Step 1 of 2</span>
        </span>
        <div className="w-11 shrink-0" />
      </div>

      {/* Title & Branding */}
      <div className="flex flex-col items-center text-center mt-2 z-10">
        <LeakXLogo size="sm" showText={true} />
        <h1 className="text-xl font-bold text-slate-900 mt-3 tracking-tight">
          Create Account
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-[270px]">
          Sign up with LEAKX to protect your home with smart gas safety
        </p>
      </div>

      {/* Form Fields */}
      <form onSubmit={handleCreate} className="w-full space-y-3 my-4 z-10">
        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-center font-medium">
            {errorMsg}
          </div>
        )}

        {/* Full Name */}
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Full Name
          </label>
          <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/10 shadow-2xs transition-all">
            <User size={15} className="text-slate-400 mr-2.5 shrink-0" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Aadhithya"
              className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
              required
            />
          </div>
        </div>

        {/* Phone Number */}
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Mobile Number
          </label>
          <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/10 shadow-2xs transition-all">
            <Phone size={15} className="text-slate-400 mr-2.5 shrink-0" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
              required
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Email Address
          </label>
          <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/10 shadow-2xs transition-all">
            <Mail size={15} className="text-slate-400 mr-2.5 shrink-0" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
              required
            />
          </div>
        </div>

        {/* Password */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1 min-w-0">
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider truncate block">
              Password
            </label>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-2.5 py-2.5 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/10 shadow-2xs transition-all">
              <Lock size={14} className="text-slate-400 mr-1.5 shrink-0" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full min-w-0 bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-slate-400 hover:text-slate-600 ml-1 shrink-0 cursor-pointer"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <div className="space-y-1 min-w-0">
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider truncate block">
              Confirm
            </label>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl px-2.5 py-2.5 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/10 shadow-2xs transition-all">
              <Lock size={14} className="text-slate-400 mr-1.5 shrink-0" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••"
                className="w-full min-w-0 bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="text-slate-400 hover:text-slate-600 ml-1 shrink-0 cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
        </div>

        {/* Terms Agreement Checkbox */}
        <label className="flex items-start space-x-2 pt-1 text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="w-3.5 h-3.5 mt-0.5 rounded bg-white border-slate-300 text-cyan-600 focus:ring-cyan-500 shrink-0"
          />
          <span className="text-[11px] leading-tight">
            I agree to the LEAKX{' '}
            <span className="text-cyan-600 font-medium hover:underline">Terms of Service</span>{' '}
            and <span className="text-cyan-600 font-medium hover:underline">Privacy Policy</span>.
          </span>
        </label>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[48px] py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#0080ff] to-[#00b4d8] hover:from-[#0070e0] hover:to-[#009ec0] text-white font-semibold text-sm shadow-[0_4px_16px_rgba(0,140,255,0.3)] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center space-x-2 mt-2 disabled:opacity-60"
        >
          {isSubmitting ? (
            <span>Creating Account...</span>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      {/* Footer Link to Login */}
      <div className="text-center pt-2 pb-2 text-[11px] text-slate-500 z-10">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onGoToLogin}
          className="text-cyan-600 font-semibold hover:underline cursor-pointer"
        >
          Sign In
        </button>
      </div>
    </div>
  );
};
