import React, { useState } from 'react';
import { ChevronLeft, Fingerprint, CheckCircle2 } from 'lucide-react';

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

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center text-center my-auto">
        <h1 className="text-xl font-bold text-slate-900 mb-2 tracking-tight">
          Biometric Login
        </h1>

        <p className="text-xs text-slate-600 max-w-[250px] leading-relaxed mb-10 font-normal">
          Use your fingerprint or Face ID for quick and secure access
        </p>

        {/* Fingerprint sensor graphic with ripple animation */}
        <div
          onClick={handleScan}
          className="relative w-44 h-44 flex items-center justify-center cursor-pointer group active:scale-95 transition-transform"
        >
          {/* Concentric rings */}
          <div
            className={`absolute inset-0 rounded-full border transition-all duration-700 ${
              isAuthenticated
                ? 'border-emerald-400 bg-emerald-50'
                : isScanning
                ? 'border-cyan-400 bg-cyan-100/50 animate-ping'
                : 'border-slate-200 bg-sky-50/50'
            }`}
          />
          <div
            className={`absolute inset-4 rounded-full border transition-all duration-500 ${
              isAuthenticated
                ? 'border-emerald-500/60 bg-emerald-100/30'
                : isScanning
                ? 'border-cyan-500 animate-pulse'
                : 'border-cyan-200/80 bg-white/60'
            }`}
          />
          <div
            className={`absolute inset-8 rounded-full border ${
              isAuthenticated ? 'border-emerald-500' : 'border-cyan-300'
            }`}
          />

          {/* Fingerprint Icon in Center */}
          <div className="relative z-10 w-20 h-20 rounded-full bg-white shadow-md border border-slate-200 flex items-center justify-center">
            <Fingerprint
              size={48}
              strokeWidth={1.75}
              className={`transition-colors duration-300 ${
                isAuthenticated
                  ? 'text-emerald-600'
                  : isScanning
                  ? 'text-cyan-600 animate-pulse'
                  : 'text-cyan-600 group-hover:text-cyan-700'
              }`}
            />
          </div>
        </div>

        {/* State label */}
        <div className="mt-8">
          {isAuthenticated ? (
            <div className="flex items-center space-x-2 text-emerald-800 text-xs font-semibold bg-emerald-50 border border-emerald-200 px-4 py-1.5 rounded-full shadow-2xs">
              <CheckCircle2 size={15} className="text-emerald-600" />
              <span>Authentication Successful</span>
            </div>
          ) : (
            <p className="text-xs text-slate-500 font-medium">
              {isScanning ? 'Scanning fingerprint...' : 'Touch the sensor to authenticate'}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Buttons */}
      <div className="w-full space-y-3 pt-4">
        <button
          onClick={handleScan}
          disabled={isScanning || isAuthenticated}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0080ff] to-[#00b4d8] hover:from-[#0070e0] hover:to-[#009ec0] text-white font-semibold text-sm shadow-[0_4px_16px_rgba(0,140,255,0.3)] active:scale-98 transition-all cursor-pointer disabled:opacity-50"
        >
          Scan Fingerprint
        </button>

        <button
          onClick={onSkip}
          className="w-full py-2 text-center text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer transition-colors"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
};
