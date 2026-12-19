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
        {/* Sensor Card */}
        <div className="lx-card p-6 flex-1 flex flex-col items-center justify-center text-center">
          <h2 className="font-display text-[18px] font-bold text-[#091220] mb-1.5 tracking-tight">
            Touch Sensor to Unlock
          </h2>

          <p className="text-[12px] text-[#091220]/70 max-w-[250px] leading-relaxed mb-8">
            Use your fingerprint or Face ID for quick and secure access.
          </p>

          {/* Fingerprint sensor graphic with crisp translucent concentric rings */}
          <button
            type="button"
            onClick={handleScan}
            disabled={isScanning || isAuthenticated}
            aria-label="Touch fingerprint sensor to authenticate"
            className="relative w-44 h-44 flex items-center justify-center cursor-pointer group active:scale-95 transition-transform rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] focus-visible:ring-offset-2"
          >
            {/* Concentric rings */}
            <div
              className={`absolute inset-0 rounded-full border transition-all duration-700 ${
                isAuthenticated
                  ? 'border-[#0891B2]/55 bg-[#0891B2]/12'
                  : isScanning
                  ? 'border-[#0891B2]/60 bg-[#0891B2]/15 animate-ping'
                  : 'border-[#091220]/15 bg-white/45'
              }`}
            />
            <div
              className={`absolute inset-4 rounded-full border transition-all duration-500 ${
                isAuthenticated
                  ? 'border-[#0891B2]/75 bg-[#0891B2]/20'
                  : isScanning
                  ? 'border-[#0891B2] animate-pulse'
                  : 'border-[#0891B2]/35 bg-white/65'
              }`}
            />
            <div
              className={`absolute inset-8 rounded-full border ${
                isAuthenticated ? 'border-[#0891B2]' : 'border-[#0891B2]/50'
              }`}
            />

            {/* Fingerprint Icon in Center */}
            <div className="relative z-10 w-20 h-20 rounded-full lx-card flex items-center justify-center">
              <Fingerprint
                size={46}
                strokeWidth={1.75}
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
          <div className="mt-7">
            {isAuthenticated ? (
              <div className="lx-card-inset inline-flex items-center gap-2 text-[#0891B2] text-[12px] font-bold px-4 py-2">
                <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                <span>Authentication Successful</span>
              </div>
            ) : (
              <p className="text-[12px] text-[#091220] font-medium">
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
            className="lx-btn-primary w-full min-h-[48px] text-[13px] cursor-pointer disabled:opacity-50"
          >
            Scan Fingerprint
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="lx-btn-secondary w-full min-h-[46px] text-[12px] text-[#091220] cursor-pointer"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
};
