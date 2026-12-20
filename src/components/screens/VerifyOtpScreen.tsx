import React, { useState, useEffect } from 'react';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { SculptedShieldEmblem } from '../common/BrandIcons';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface VerifyOtpScreenProps {
  onBack: () => void;
  onVerifySuccess: () => void;
  targetPhone?: string;
  otpPurpose?: 'create-account' | 'forgot-password';
}

export const VerifyOtpScreen: React.FC<VerifyOtpScreenProps> = ({
  onBack,
  onVerifySuccess,
  targetPhone = '+91 98765 43210',
  otpPurpose = 'forgot-password',
}) => {
  const [digits, setDigits] = useState(['1', '1', '2', '1', '2', '2']);
  const [timeLeft, setTimeLeft] = useState(53);
  const [errorMsg, setErrorMsg] = useState('');
  const [resendNotice, setResendNotice] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft]);

  const handleDigitChange = (index: number, val: string) => {
    if (errorMsg) setErrorMsg('');
    const numeric = val.replace(/\D/g, '');
    if (numeric.length > 1) {
      const next = [...digits];
      for (let k = 0; k < 6 && index + k < 6 && k < numeric.length; k++) {
        next[index + k] = numeric[k];
      }
      setDigits(next);
      const focusIdx = Math.min(5, index + numeric.length - 1);
      document.getElementById(`otp-input-${focusIdx}`)?.focus();
      return;
    }
    const copy = [...digits];
    copy[index] = numeric;
    setDigits(copy);

    if (numeric && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    setErrorMsg('');
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] || '');
    setDigits(next);
    document.getElementById(`otp-input-${Math.min(5, pasted.length - 1)}`)?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerify = () => {
    setErrorMsg('');
    setResendNotice(null);

    const fullCode = digits.join('').trim();
    if (fullCode.length < 6 || digits.some((d) => !d)) {
      setErrorMsg('Please enter the complete 6-digit OTP code');
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      onVerifySuccess();
    }, 450);
  };

  const handleResend = () => {
    setTimeLeft(60);
    setErrorMsg('');
    setResendNotice(`New OTP code sent to ${targetPhone}`);
    setTimeout(() => setResendNotice(null), 3000);
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Verify OTP"
        subtitle={otpPurpose === 'create-account' ? 'Account Verification' : 'Security Code Verification'}
        onBack={onBack}
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-5 flex flex-col justify-center">
        <div className="lx-card p-5 space-y-5 text-center">
          <div className="pb-4 border-b border-[#091220]/10 space-y-3">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-b from-[#F8FAFC] to-[#E6EDF4] border border-[#091220]/10 flex items-center justify-center">
              <SculptedShieldEmblem className="w-11 h-11" />
            </div>

            <div className="space-y-1">
              <h2 className="font-display text-[21px] font-bold text-[#091220] leading-tight">
                Enter 6-Digit Code
              </h2>
              <p className="text-[13px] text-[#091220]/72 leading-relaxed">
                Verification code sent to{' '}
                <span className="font-mono-tech font-bold text-[#091220] block mt-0.5">
                  {targetPhone}
                </span>
              </p>
            </div>
          </div>

          {/* 6 OTP Input Boxes */}
          <div className="flex items-center justify-between gap-2">
            {digits.map((digit, i) => (
              <input
                key={i}
                id={`otp-input-${i}`}
                type="text"
                inputMode="numeric"
                maxLength={6}
                aria-label={`OTP digit ${i + 1}`}
                value={digit}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onPaste={handlePaste}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={`lx-input !px-0 !min-h-[50px] !rounded-xl flex-1 min-w-0 max-w-[48px] h-12 text-center font-mono-tech text-[20px] font-bold transition-colors ${
                  digit ? '!border-[#0891B2] !bg-[#0891B2]/[0.05]' : ''
                }`}
              />
            ))}
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl lx-alert-banner text-[12px] flex items-center justify-center gap-2 font-medium">
              <AlertCircle size={15} className="text-red-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {resendNotice && (
            <div className="p-2.5 rounded-xl bg-[#0891B2]/8 border border-[#0891B2]/35 text-[#0891B2] text-[12px] flex items-center justify-center gap-2 font-medium">
              <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
              <span>{resendNotice}</span>
            </div>
          )}

          {/* Verify OTP Button */}
          <button
            type="button"
            onClick={handleVerify}
            disabled={isVerifying}
            className="lx-btn-primary w-full min-h-[48px] !rounded-xl text-[14px] cursor-pointer disabled:opacity-60"
          >
            {isVerifying ? 'Verifying...' : 'Verify OTP'}
          </button>

          {/* Resend Timer */}
          <div className="pt-3 border-t border-[#091220]/10 text-center">
            {timeLeft > 0 ? (
              <p className="text-[12px] text-[#091220]/72">
                Resend OTP in{' '}
                <span className="font-mono-tech text-[#0891B2] font-bold">
                  {formatTimer(timeLeft)}
                </span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="text-[13px] text-[#0891B2] hover:underline font-bold cursor-pointer"
              >
                Resend Code
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
