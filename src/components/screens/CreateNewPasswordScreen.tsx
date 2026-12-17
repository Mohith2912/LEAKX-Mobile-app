import React, { useState } from 'react';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { SculptedShieldEmblem } from '../common/BrandIcons';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';

interface CreateNewPasswordScreenProps {
  onBack: () => void;
  onResetSuccess: () => void;
}

export const CreateNewPasswordScreen: React.FC<CreateNewPasswordScreenProps> = ({
  onBack,
  onResetSuccess,
}) => {
  const [newPassword, setNewPassword] = useState('Passcode@2025');
  const [confirmPassword, setConfirmPassword] = useState('Passcode@2025');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleReset = () => {
    setErrorMsg('');
    if (newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }

    setIsSuccess(true);
    setTimeout(() => {
      onResetSuccess();
    }, 1200);
  };

  return (
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Create New Password"
        subtitle="Set Strong Account Credentials"
        onBack={onBack}
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-5 flex flex-col justify-center">
        <div className="lx-card p-5 space-y-4">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-sm flex items-center justify-center mb-3.5">
              <SculptedShieldEmblem className="w-12 h-12" />
            </div>

            <h2 className="font-display text-[18px] font-bold text-[#091220] tracking-tight mb-1.5">
              Set New Password
            </h2>

            <p className="text-[12px] text-[#091220]/70 max-w-[260px] leading-relaxed">
              Your new password must be different from previous passwords.
            </p>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-[14px] bg-[#08111E]/10 border border-[#091220]/20 text-[#091220] text-[12px] flex items-center gap-2 font-medium">
              <AlertCircle size={15} className="text-red-600 shrink-0" />
              <span className="min-w-0">{errorMsg}</span>
            </div>
          )}

          {isSuccess ? (
            <div className="lx-card-inset p-6 flex flex-col items-center text-center space-y-2">
              <CheckCircle2 size={36} className="text-emerald-600" />
              <h3 className="font-display text-[15px] font-bold text-[#091220]">
                Password Updated!
              </h3>
              <p className="text-[12px] text-[#0891B2] font-medium">
                Your new password has been set. Redirecting to Login...
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-left">
              {/* New Password */}
              <div className="space-y-1.5">
                <label className="lx-label block">New Password</label>
                <div className="relative flex items-center">
                  <Lock size={15} className="absolute left-3.5 text-[#091220] pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Enter new password"
                    className="lx-input pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 text-[#091220] hover:text-[#091220] p-1.5 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label className="lx-label block">Confirm Password</label>
                <div className="relative flex items-center">
                  <Lock size={15} className="absolute left-3.5 text-[#091220] pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Confirm new password"
                    className="lx-input pl-10"
                  />
                </div>
              </div>

              {/* Live Password strength & match meter */}
              {(() => {
                const score =
                  (newPassword.length >= 8 ? 1 : 0) +
                  (/[A-Z]/.test(newPassword) ? 1 : 0) +
                  (/[0-9]/.test(newPassword) ? 1 : 0) +
                  (/[^A-Za-z0-9]/.test(newPassword) ? 1 : 0);
                const statusText =
                  newPassword.length === 0
                    ? 'Enter a new password'
                    : score <= 1
                      ? 'Weak — add 8+ chars and symbols'
                      : score === 2
                        ? 'Fair — add uppercase or digits'
                        : score === 3
                          ? 'Good strength'
                          : 'Strong password — verified';
                const matches = confirmPassword.length > 0 && newPassword === confirmPassword;
                return (
                  <div className="lx-card-inset p-3 space-y-2">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((seg) => (
                        <div
                          key={seg}
                          className={`h-1.5 rounded-full transition-colors ${
                            score >= seg
                              ? score <= 1
                                ? 'bg-red-500'
                                : score === 2
                                  ? 'bg-amber-500'
                                  : score === 3
                                    ? 'bg-[#0891B2]'
                                    : 'bg-emerald-500'
                              : 'bg-[#091220]/10'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                      <span className="text-[#0891B2] truncate">{statusText}</span>
                      {confirmPassword.length > 0 && (
                        <span className="font-mono-tech text-[#091220] shrink-0">
                          {matches ? 'Match' : 'Mismatch'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Reset Password Button */}
              <button
                type="button"
                onClick={handleReset}
                className="lx-btn-primary w-full min-h-[48px] text-[13px] cursor-pointer"
              >
                Reset Password
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
