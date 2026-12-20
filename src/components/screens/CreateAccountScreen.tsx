import React, { useState } from 'react';
import { LeakXLogo } from '../common/LeakXLogo';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { SculptedShieldEmblem } from '../common/BrandIcons';
import { User, Phone, Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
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

  const passwordScore =
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/[0-9]/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);
  const strengthLabel =
    password.length === 0 ? 'Enter password' : passwordScore <= 1 ? 'Weak' : passwordScore === 2 ? 'Fair' : passwordScore === 3 ? 'Good' : 'Strong';
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  return (
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Create Account"
        subtitle="Step 1 of 2 — Home Safety Profile"
        onBack={onBack}
        rightSlot={
          <div className="shrink-0">
            <LeakXLogo size="sm" showText={true} onDarkBackground={true} />
          </div>
        }
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-4 space-y-4">
        {/* Form Card with Integrated Editorial Header */}
        <form onSubmit={handleCreate} className="lx-card p-5 space-y-4">
          <div className="flex items-center gap-3 pb-3.5 border-b border-[#091220]/10">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#F8FAFC] to-[#E6EDF4] border border-[#091220]/10 flex items-center justify-center shrink-0">
              <SculptedShieldEmblem className="w-8 h-8" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-[16px] font-bold text-[#091220] leading-tight">
                Register Your LEAKX Profile
              </h2>
              <p className="text-[12px] text-[#091220]/70 leading-snug mt-0.5">
                Used for gas alerts, regulator control, and refill reminders
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl lx-alert-banner text-[12px] flex items-center gap-2 font-medium">
              <AlertCircle size={15} className="text-red-600 shrink-0" />
              <span className="min-w-0">{errorMsg}</span>
            </div>
          )}

          {/* Identity Fields */}
          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="lx-label block">Full Name</label>
              <div className="relative flex items-center">
                <User size={15} className="absolute left-3.5 text-[#091220]/65 pointer-events-none" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aadhithya"
                  className="lx-input pl-10 !rounded-xl"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="lx-label block">Mobile Number</label>
              <div className="relative flex items-center">
                <Phone size={15} className="absolute left-3.5 text-[#091220]/65 pointer-events-none" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="lx-input pl-10 !rounded-xl font-mono-tech"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="lx-label block">Email Address</label>
              <div className="relative flex items-center">
                <Mail size={15} className="absolute left-3.5 text-[#091220]/65 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="lx-input pl-10 !rounded-xl"
                  required
                />
              </div>
            </div>
          </div>

          {/* Hairline divider before credentials */}
          <div className="pt-3.5 border-t border-[#091220]/10 space-y-3.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="lx-label">Password</label>
                <span className="font-mono-tech text-[11px] font-bold text-[#0891B2]">
                  {strengthLabel}
                </span>
              </div>
              <div className="relative flex items-center">
                <Lock size={15} className="absolute left-3.5 text-[#091220]/65 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create strong password"
                  className="lx-input pl-10 pr-10 !rounded-xl"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 text-[#091220]/70 hover:text-[#091220] min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[1, 2, 3, 4].map((seg) => (
                  <div
                    key={seg}
                    className={`h-1 transition-colors ${
                      passwordScore >= seg
                        ? passwordScore <= 1
                          ? 'bg-red-500'
                          : passwordScore === 2
                            ? 'bg-amber-500'
                            : passwordScore === 3
                              ? 'bg-[#0891B2]'
                              : 'bg-emerald-500'
                        : 'bg-[#091220]/10'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="lx-label">Confirm Password</label>
                {confirmPassword.length > 0 && (
                  <span className="font-mono-tech text-[11px] font-bold text-[#0891B2]">
                    {passwordsMatch ? 'Matched' : 'Mismatch'}
                  </span>
                )}
              </div>
              <div className="relative flex items-center">
                <Lock size={15} className="absolute left-3.5 text-[#091220]/65 pointer-events-none" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="lx-input pl-10 pr-10 !rounded-xl"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-1.5 text-[#091220]/70 hover:text-[#091220] min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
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
              className="w-4 h-4 mt-0.5 rounded-xs border-[#091220] accent-[#0891B2] shrink-0"
            />
            <span className="text-[12px] leading-snug">
              I agree to the LEAKX{' '}
              <span className="text-[#0891B2] font-semibold hover:underline">Terms of Service</span>{' '}
              and <span className="text-[#0891B2] font-semibold hover:underline">Privacy Policy</span>.
            </span>
          </label>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="lx-btn-primary w-full min-h-[48px] !rounded-xl py-3 px-5 text-[14px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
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
        <div className="text-center pb-2 text-[12px] text-[#091220]/80">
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
