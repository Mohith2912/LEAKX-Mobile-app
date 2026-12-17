import React, { useState } from 'react';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { SculptedBellEmblem, SculptedShieldEmblem } from '../common/BrandIcons';
import { Mail, Fingerprint, KeyRound, AlertCircle } from 'lucide-react';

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
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Forgot Password"
        subtitle="Account & Credential Recovery"
        onBack={onBack}
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-5 flex flex-col justify-between gap-4">
        {/* Main Recovery Card */}
        <div className="lx-card p-5 space-y-4">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-sm flex items-center justify-center mb-3.5">
              <SculptedBellEmblem className="w-12 h-12" />
            </div>

            <h2 className="font-display text-[18px] font-bold text-[#091220] tracking-tight mb-1.5">
              Recover Access
            </h2>

            <p className="text-[12px] text-[#091220]/70 max-w-[260px] leading-relaxed">
              Enter your email or mobile number to receive a 6-digit verification code.
            </p>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-[14px] bg-[#08111E]/10 border border-[#091220]/20 text-[#091220] text-[12px] flex items-center gap-2 font-medium">
              <AlertCircle size={15} className="text-red-600 shrink-0" />
              <span className="min-w-0">{errorMsg}</span>
            </div>
          )}

          {/* Input */}
          <div className="space-y-1.5 text-left">
            <label className="lx-label block">Email or Mobile Number</label>
            <div className="relative flex items-center">
              <Mail size={16} className="absolute left-3.5 text-[#091220] pointer-events-none" />
              <input
                type="text"
                value={emailOrPhone}
                onChange={(e) => {
                  setEmailOrPhone(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="you@example.com"
                className="lx-input pl-10"
              />
            </div>
          </div>

          {/* Send OTP button */}
          <button
            type="button"
            onClick={handleSend}
            className="lx-btn-primary w-full min-h-[48px] text-[13px] cursor-pointer"
          >
            Send OTP
          </button>
        </div>

        {/* Quick Recovery Options */}
        <div className="lx-card p-4 space-y-3">
          <p className="lx-label text-center">Or Choose a Recovery Option</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onSendOtp(emailOrPhone)}
              className="lx-card-inset min-h-[78px] p-2.5 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-transform min-w-0 border border-[#091220]/8"
            >
              <SculptedShieldEmblem className="w-7 h-7 mb-1.5 shrink-0" />
              <span className="font-display text-[10px] font-bold text-[#091220] leading-tight">
                Verify OTP
              </span>
            </button>

            <button
              type="button"
              onClick={onGoToBiometric}
              className="lx-card-inset min-h-[78px] p-2.5 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-transform min-w-0 border border-[#091220]/8"
            >
              <Fingerprint size={18} className="text-indigo-600 mb-1.5 shrink-0" />
              <span className="font-display text-[10px] font-bold text-[#091220] leading-tight">
                Biometric Login
              </span>
            </button>

            <button
              type="button"
              onClick={onGoToCreatePassword}
              className="lx-card-inset min-h-[78px] p-2.5 flex flex-col items-center justify-center text-center cursor-pointer active:scale-95 transition-transform min-w-0 border border-[#091220]/8"
            >
              <KeyRound size={18} className="text-amber-600 mb-1.5 shrink-0" />
              <span className="font-display text-[10px] font-bold text-[#091220] leading-tight">
                Create Password
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
