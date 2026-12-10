import React, { useState, useEffect } from 'react';
import { ChevronLeft, Shield } from 'lucide-react';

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
    if (val.length > 1) {
      val = val.slice(-1);
    }
    const copy = [...digits];
    copy[index] = val;
    setDigits(copy);

    // auto focus next input if applicable
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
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
    <div className="w-full h-full min-h-0 bg-gradient-to-b from-slate-50 via-sky-50/20 to-white text-slate-800 flex flex-col justify-between p-6 select-none relative overflow-y-auto">
      {/* Top Bar with back */}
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
        {/* Shield Icon in Glow */}
        <div className="relative w-24 h-24 rounded-full bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-600 mb-6 shadow-[0_0_24px_rgba(6,182,212,0.18)]">
          <Shield size={44} strokeWidth={1.75} />
        </div>

        <h1 className="text-xl font-bold text-slate-900 mb-2 tracking-tight">
          Verify OTP
        </h1>

        <p className="text-xs text-slate-600 max-w-[240px] leading-relaxed mb-7 font-normal">
          Enter the 6-digit code sent to <br />
          <span className="text-slate-900 font-semibold">{targetPhone}</span>
        </p>

        {/* 6 OTP Input Boxes Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 w-full shadow-sm">
          <div className="flex items-center justify-between gap-2">
            {digits.map((digit, i) => (
              <input
                key={i}
                id={`otp-input-${i}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className="w-11 h-12 rounded-xl bg-slate-50 border border-slate-200 focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-500/15 text-center text-lg font-bold text-slate-900 outline-none transition-all shadow-2xs"
              />
            ))}
          </div>

          {errorMsg && (
            <div className="mt-3 p-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-center font-medium">
              {errorMsg}
            </div>
          )}

          {resendNotice && (
            <div className="mt-3 p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs text-center font-medium">
              {resendNotice}
            </div>
          )}

          {/* Verify OTP Button */}
          <button
            onClick={handleVerify}
            disabled={isVerifying}
            className="w-full mt-5 py-3.5 rounded-xl bg-gradient-to-r from-[#0080ff] to-[#00b4d8] hover:from-[#0070e0] hover:to-[#009ec0] text-white font-semibold text-sm shadow-[0_4px_16px_rgba(0,140,255,0.3)] active:scale-98 transition-all cursor-pointer disabled:opacity-60"
          >
            {isVerifying ? 'Verifying...' : 'Verify OTP'}
          </button>

          {/* Resend Timer */}
          <div className="mt-4 text-center">
            {timeLeft > 0 ? (
              <p className="text-xs text-slate-500">
                Resend OTP in{' '}
                <span className="text-cyan-600 font-semibold">
                  {formatTimer(timeLeft)}
                </span>
              </p>
            ) : (
              <button
                onClick={handleResend}
                className="text-xs text-cyan-600 hover:text-cyan-700 hover:underline font-semibold cursor-pointer"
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
