import React, { useState } from 'react';
import { ChevronLeft, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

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
    <div className="w-full h-full min-h-0 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white text-slate-800 flex flex-col justify-between p-6 select-none relative overflow-y-auto">
      {/* Top back button */}
      <div className="flex items-center">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-700 hover:text-slate-900 cursor-pointer active:scale-95 transition-all"
        >
          <ChevronLeft size={20} />
        </button>
      </div>

      {/* Center content */}
      <div className="flex-1 flex flex-col items-center justify-center text-center my-auto">
        <div className="w-20 h-20 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-6 shadow-[0_0_24px_rgba(16,185,129,0.18)]">
          <Lock size={36} strokeWidth={1.75} />
        </div>

        <h1 className="text-xl font-bold text-slate-900 mb-2 tracking-tight">
          Create New Password
        </h1>

        <p className="text-xs text-slate-600 max-w-[260px] leading-relaxed mb-6 font-normal">
          Your new password must be different from previous passwords
        </p>

        {errorMsg && (
          <div className="w-full mb-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-center font-medium">
            {errorMsg}
          </div>
        )}

        {isSuccess ? (
          <div className="w-full p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col items-center text-center animate-fade-in space-y-2 shadow-2xs">
            <CheckCircle2 size={36} className="text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">Password Updated!</h3>
            <p className="text-xs text-emerald-700 font-medium">
              Your new password has been set. Redirecting to Login...
            </p>
          </div>
        ) : (
          /* Inputs card */
          <div className="w-full space-y-4 text-left bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
            {/* New Password */}
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                New Password
              </label>
              <div className="flex items-center bg-slate-50 border border-slate-200 focus-within:border-cyan-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-cyan-500/10 rounded-xl px-3.5 py-2.5 transition-all">
                <Lock size={15} className="text-slate-400 mr-2.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Enter new password"
                  className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-slate-600 ml-2"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Confirm Password
              </label>
              <div className="flex items-center bg-slate-50 border border-slate-200 focus-within:border-cyan-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-cyan-500/10 rounded-xl px-3.5 py-2.5 transition-all">
                <Lock size={15} className="text-slate-400 mr-2.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Confirm new password"
                  className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
                />
              </div>
            </div>

            {/* Password strength meter */}
            <div className="space-y-1.5 pt-1">
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex">
                <div className="w-2/3 h-full bg-emerald-500 rounded-full" />
              </div>
              <p className="text-[10px] text-emerald-700 font-medium">
                Strong password — verified
              </p>
            </div>

            {/* Reset Password Button */}
            <button
              onClick={handleReset}
              className="w-full mt-3 py-3 rounded-xl bg-gradient-to-r from-[#0080ff] to-[#00b4d8] hover:from-[#0070e0] hover:to-[#009ec0] text-white font-semibold text-sm shadow-[0_4px_16px_rgba(0,140,255,0.3)] active:scale-98 transition-all cursor-pointer"
            >
              Reset Password
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
