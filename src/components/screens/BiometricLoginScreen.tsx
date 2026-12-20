import React, { useState } from 'react';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { Fingerprint, CheckCircle2 } from 'lucide-react';

interface BiometricLoginScreenProps {
  onBack: () => void;
  onSuccess: () => void;
  onSkip: () => void;
}

export const BiometricLoginScreen: React.FC<BiometricLoginScreenProps> = ({
  onBack,
  onSuccess,
  onSkip,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setIsAuthenticated(true);
      setTimeout(() => {
        onSuccess();
      }, 900);
    }, 1200);
  };

  return (
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Biometric Login"
        subtitle="Fingerprint & Face ID Access"
        onBack={onBack}
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-5 flex flex-col justify-between gap-4">
        {/* Precision Hardware Sensor Card */}
        <div className="lx-card p-6 flex-1 flex flex-col items-center justify-center text-center">
          <p className="lx-label mb-1.5">Device Verification</p>
          <h2 className="font-display text-[21px] font-bold text-[#091220] leading-tight mb-2">
            Touch Sensor to Unlock
          </h2>

          <p className="text-[13px] text-[#091220]/72 max-w-[260px] leading-[1.55] mb-9">
            Use your fingerprint or Face ID for quick and secure access to LEAKX.
          </p>

          {/* Clean Precision Concentric Calibration Rings */}
          <button
            type="button"
            onClick={handleScan}
            disabled={isScanning || isAuthenticated}
            aria-label="Touch fingerprint sensor to authenticate"
            className="relative w-44 h-44 flex items-center justify-center cursor-pointer group active:scale-95 transition-transform rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] focus-visible:ring-offset-2"
          >
            <div
              className={`absolute inset-0 rounded-full border transition-colors duration-300 ${
                isAuthenticated
                  ? 'border-[#0891B2]/60'
                  : isScanning
                    ? 'border-[#0891B2]/70 animate-ping'
                    : 'border-[#091220]/14'
              }`}
            />
            <div
              className={`absolute inset-5 rounded-full border transition-colors duration-300 ${
                isAuthenticated
                  ? 'border-[#0891B2]/80 bg-[#0891B2]/[0.06]'
                  : isScanning
                    ? 'border-[#0891B2]'
                    : 'border-[#091220]/18'
              }`}
            />
            <div
              className={`absolute inset-10 rounded-full border transition-colors duration-300 ${
                isAuthenticated ? 'border-[#0891B2]' : 'border-[#0891B2]/45'
              }`}
            />

            <div className="relative z-10 w-20 h-20 rounded-full bg-white border border-[#091220]/12 flex items-center justify-center">
              <Fingerprint
                size={44}
                strokeWidth={1.65}
                className={`transition-colors duration-300 ${
                  isAuthenticated
                    ? 'text-emerald-600'
                    : isScanning
                      ? 'text-sky-600 animate-pulse'
                      : 'text-[#0891B2] group-hover:text-indigo-600'
                }`}
              />
            </div>
          </button>

          {/* State label */}
          <div className="mt-8 pt-4 border-t border-[#091220]/10 w-full max-w-[240px]">
            {isAuthenticated ? (
              <div className="inline-flex items-center justify-center gap-2 text-[#0891B2] text-[13px] font-bold">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>Authentication Successful</span>
              </div>
            ) : (
              <p className="text-[13px] text-[#091220]/80 font-medium">
                {isScanning ? 'Scanning fingerprint...' : 'Touch the sensor to authenticate'}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Buttons */}
        <div className="w-full space-y-2.5 shrink-0">
          <button
            type="button"
            onClick={handleScan}
            disabled={isScanning || isAuthenticated}
            className="lx-btn-primary w-full min-h-[48px] !rounded-xl text-[14px] cursor-pointer disabled:opacity-50"
          >
            Scan Fingerprint
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="lx-btn-secondary w-full min-h-[46px] !rounded-xl text-[13px] text-[#091220] cursor-pointer"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
};
