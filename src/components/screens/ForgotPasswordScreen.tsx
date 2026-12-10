import React, { useState } from 'react';
import { ChevronLeft, Mail, Shield, Fingerprint, KeyRound } from 'lucide-react';

interface ForgotPasswordScreenProps {
  onBack: () => void;
  onSendOtp: (emailOrPhone: string) => void;
  onGoToBiometric: () => void;
  onGoToCreatePassword: () => void;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({
  onBack,
  onSendOtp,
  onGoToBiometric,
  onGoToCreatePassword,
}) => {
  const [emailOrPhone, setEmailOrPhone] = useState('+91 98765 43210');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSend = () => {
    setErrorMsg('');
    if (!emailOrPhone.trim()) {
      setErrorMsg('Please enter your email or mobile number');
      return;
    }
    onSendOtp(emailOrPhone.trim());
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

      {/* Main forgot password container */}
      <div className="flex-1 flex flex-col items-center justify-center text-center my-6">
        {/* Glowing Lock/Mail Icon */}
        <div className="w-20 h-20 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 mb-6 shadow-[0_0_24px_rgba(245,158,11,0.15)]">
          <Mail size={36} strokeWidth={1.75} />
        </div>

        <h1 className="text-xl font-bold text-slate-900 mb-2 tracking-tight">
          Forgot Password
        </h1>

        <p className="text-xs text-slate-600 max-w-[260px] leading-relaxed mb-6 font-normal">
          Enter your email or mobile to receive a verification code
        </p>

        {errorMsg && (
          <div className="w-full mb-4 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-center font-medium">
            {errorMsg}
          </div>
        )}

        {/* Input Card */}
        <div className="w-full space-y-2 text-left mb-6">
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Email or Mobile Number
          </label>
          <div className="flex items-center bg-white border border-slate-200 rounded-xl px-3.5 py-3 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/10 shadow-2xs transition-all">
            <Mail size={16} className="text-slate-400 mr-2.5 shrink-0" />
            <input
              type="text"
              value={emailOrPhone}
              onChange={(e) => {
                setEmailOrPhone(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="you@example.com"
              className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none"
            />
          </div>
        </div>

        {/* Send OTP button */}
        <button
          onClick={handleSend}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0080ff] to-[#00b4d8] hover:from-[#0070e0] hover:to-[#009ec0] text-white font-semibold text-sm shadow-[0_4px_16px_rgba(0,140,255,0.3)] active:scale-98 transition-all cursor-pointer mb-8"
        >
          Send OTP
        </button>

        {/* Quick Route Cards */}
        <div className="w-full pt-4 border-t border-slate-200">
          <p className="text-[11px] text-slate-500 mb-3 text-center font-medium">
            Or choose a recovery option
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onSendOtp(emailOrPhone)}
              className="p-3 rounded-xl bg-white border border-blue-200 shadow-2xs flex flex-col items-center justify-center text-center cursor-pointer hover:bg-blue-50/50 active:scale-95 transition-all"
            >
              <Shield size={18} className="text-blue-600 mb-1.5" />
              <span className="text-[10px] font-semibold text-slate-800">Verify OTP</span>
            </button>

            <button
              onClick={onGoToBiometric}
              className="p-3 rounded-xl bg-white border border-cyan-200 shadow-2xs flex flex-col items-center justify-center text-center cursor-pointer hover:bg-cyan-50/50 active:scale-95 transition-all"
            >
              <Fingerprint size={18} className="text-cyan-600 mb-1.5" />
              <span className="text-[10px] font-semibold text-slate-800">Biometric Login</span>
            </button>

            <button
              onClick={onGoToCreatePassword}
              className="p-3 rounded-xl bg-white border border-emerald-200 shadow-2xs flex flex-col items-center justify-center text-center cursor-pointer hover:bg-emerald-50/50 active:scale-95 transition-all"
            >
              <KeyRound size={18} className="text-emerald-600 mb-1.5" />
              <span className="text-[10px] font-semibold text-slate-800">Create Password</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
