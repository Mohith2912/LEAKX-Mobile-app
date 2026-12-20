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
        <div className="lx-card p-5 space-y-5">
          <div className="flex flex-col items-center text-center pb-4 border-b border-[#091220]/10">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-[#F8FAFC] to-[#E6EDF4] border border-[#091220]/10 flex items-center justify-center mb-3.5">
              <SculptedBellEmblem className="w-11 h-11" />
            </div>

            <h2 className="font-display text-[21px] font-bold text-[#091220] leading-tight mb-1.5">
              Recover Access
            </h2>

            <p className="text-[13px] text-[#091220]/72 max-w-[270px] leading-[1.55]">
              Enter your email or mobile number to receive a 6-digit verification code.
            </p>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl lx-alert-banner text-[12px] flex items-center gap-2 font-medium">
              <AlertCircle size={15} className="text-red-600 shrink-0" />
              <span className="min-w-0">{errorMsg}</span>
            </div>
          )}

          {/* Input */}
          <div className="space-y-1.5 text-left">
            <label className="lx-label block">Email or Mobile Number</label>
            <div className="relative flex items-center">
              <Mail size={16} className="absolute left-3.5 text-[#091220]/65 pointer-events-none" />
              <input
                type="text"
                value={emailOrPhone}
                onChange={(e) => {
                  setEmailOrPhone(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="you@example.com"
                className="lx-input pl-10 !rounded-xl"
              />
            </div>
          </div>

          {/* Send OTP button */}
          <button
            type="button"
            onClick={handleSend}
            className="lx-btn-primary w-full min-h-[48px] !rounded-xl text-[14px] cursor-pointer"
          >
            Send OTP
          </button>
        </div>

        {/* Hairline-Divided Recovery Options */}
        <div className="lx-card overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#091220]/10 bg-[#F8FAFC]">
            <p className="lx-label text-center">Alternate Recovery Options</p>
          </div>
          <div className="grid grid-cols-3 divide-x divide-[#091220]/10">
            <button
              type="button"
              onClick={() => onSendOtp(emailOrPhone)}
              className="min-h-[82px] p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#091220]/[0.025] active:bg-[#091220]/[0.05] transition-colors min-w-0"
            >
              <SculptedShieldEmblem className="w-7 h-7 mb-1.5 shrink-0" />
              <span className="font-display text-[11px] font-bold text-[#091220] leading-tight">
                Verify OTP
              </span>
            </button>

            <button
              type="button"
              onClick={onGoToBiometric}
              className="min-h-[82px] p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#091220]/[0.025] active:bg-[#091220]/[0.05] transition-colors min-w-0"
            >
              <Fingerprint size={20} className="text-indigo-600 mb-1.5 shrink-0" />
              <span className="font-display text-[11px] font-bold text-[#091220] leading-tight">
                Biometric Login
              </span>
            </button>

            <button
              type="button"
              onClick={onGoToCreatePassword}
              className="min-h-[82px] p-3 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#091220]/[0.025] active:bg-[#091220]/[0.05] transition-colors min-w-0"
            >
              <KeyRound size={20} className="text-amber-600 mb-1.5 shrink-0" />
              <span className="font-display text-[11px] font-bold text-[#091220] leading-tight">
                Create Password
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
