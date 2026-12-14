import React, { useState } from 'react';
import { LeakXLogo } from '../common/LeakXLogo';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { User, Phone, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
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
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Create Account"
        subtitle="Step 1 of 2 • Home Safety Profile"
        onBack={onBack}
        rightSlot={
          <span className="lx-header-btn px-2.5 py-1.5 rounded-xl font-mono-tech text-[10px] font-bold text-[#0891B2] inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
            <ShieldCheck size={12} className="text-emerald-400" />
            <span>1 / 2</span>
          </span>
        }
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-4 space-y-4">
        {/* Compact Brand Card */}
        <div className="lx-card p-3.5 flex items-center gap-3">
          <div className="shrink-0 opacity-75">
            <LeakXLogo size="sm" showText={false} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[15px] font-bold text-[#091220] truncate">
              Register LEAKX Account
            </h2>
            <p className="text-[11px] text-[#091220] truncate">
              Protect your home with smart gas safety
            </p>
          </div>
        </div>

        {/* Form Fields */}
        <form onSubmit={handleCreate} className="lx-card p-4 space-y-3.5">
          {errorMsg && (
            <div className="p-2.5 rounded-[14px] bg-[#08111E]/10 border border-[#091220]/20 text-[#091220] text-[12px] flex items-center gap-2 font-medium">
              <AlertCircle size={15} className="text-red-600 shrink-0" />
              <span className="min-w-0">{errorMsg}</span>
            </div>
          )}

          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="lx-label block">Full Name</label>
            <div className="relative flex items-center">
              <User size={15} className="absolute left-3.5 text-[#091220] pointer-events-none" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aadhithya"
                className="lx-input pl-10"
                required
              />
            </div>
          </div>

          {/* Phone Number */}
          <div className="space-y-1.5">
            <label className="lx-label block">Mobile Number</label>
            <div className="relative flex items-center">
              <Phone size={15} className="absolute left-3.5 text-[#091220] pointer-events-none" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="lx-input pl-10 font-mono-tech"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="lx-label block">Email Address</label>
            <div className="relative flex items-center">
              <Mail size={15} className="absolute left-3.5 text-[#091220] pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="lx-input pl-10"
                required
              />
            </div>
          </div>

          {/* Password & Confirm */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5 min-w-0">
              <label className="lx-label block truncate">Password</label>
              <div className="relative flex items-center">
                <Lock size={14} className="absolute left-3 text-[#091220] pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="lx-input pl-8 pr-8 min-w-0"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 text-[#091220] hover:text-[#091220] p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5 min-w-0">
              <label className="lx-label block truncate">Confirm</label>
              <div className="relative flex items-center">
                <Lock size={14} className="absolute left-3 text-[#091220] pointer-events-none" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••"
                  className="lx-input pl-8 pr-8 min-w-0"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-2 text-[#091220] hover:text-[#091220] p-1 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
          </div>

          {/* Terms Agreement Checkbox */}
          <label className="flex items-start gap-2.5 pt-1 text-[#091220] cursor-pointer">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded border-[#091220] accent-[#0891B2] shrink-0"
            />
            <span className="text-[11px] leading-snug">
              I agree to the LEAKX{' '}
              <span className="text-[#0891B2] font-semibold hover:underline">Terms of Service</span>{' '}
              and <span className="text-[#0891B2] font-semibold hover:underline">Privacy Policy</span>.
            </span>
          </label>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="lx-btn-primary w-full min-h-[48px] py-3 px-5 text-[13px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? (
              <span>Creating Account...</span>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight size={16} className="shrink-0" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link to Login */}
        <div className="text-center pb-2 text-[11px] text-[#091220]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onGoToLogin}
            className="text-[#0891B2] font-bold hover:underline cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};
