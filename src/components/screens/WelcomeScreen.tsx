import React from 'react';
import { LeakXLogo } from '../common/LeakXLogo';
import { ArrowRight, ShieldCheck, Radio, Sliders, Scale } from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onSignIn: () => void;
  onGuest: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onGetStarted,
  onSignIn,
  onGuest,
}) => {
  return (
    <div className="w-full h-full min-h-0 lx-page flex flex-col justify-between px-5 py-6 select-none relative overflow-y-auto no-scrollbar">
      {/* Subtle Unified Ambient Glows */}
      <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-[#0891B2]/15 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -left-16 w-56 h-56 rounded-full bg-[#0F2137]/10 blur-3xl pointer-events-none" />

      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center text-center z-10 my-2">
        <div className="lx-card p-5 mb-5 animate-leakx-float">
          <LeakXLogo size="lg" showText={false} />
        </div>

        <div className="lx-card-inset px-3.5 py-1.5 inline-flex items-center gap-1.5 text-[#0B1526] text-[11px] font-bold mb-3">
          <ShieldCheck size={14} className="text-[#0891B2] shrink-0" />
          <span>3-Device Smart LPG Protection</span>
        </div>

        <h1 className="font-display text-[28px] font-bold text-[#0B1526] tracking-tight leading-tight mb-2">
          Welcome to LEAKX
        </h1>

        <p className="text-[12px] text-[#475569] leading-relaxed max-w-[305px] mb-5">
          Real-time cylinder weight, Bluetooth gas leak detection, automatic regulator cut-off, and smart refill control.
        </p>

        {/* Hardware Showcase Card */}
        <div className="w-full lx-card p-3.5 grid grid-cols-3 gap-2 text-center">
          <div className="lx-card-inset p-2.5 min-w-0">
            <Sliders size={16} className="mx-auto text-[#0B1526] mb-1 shrink-0" />
            <p className="font-display text-[11px] font-bold text-[#0B1526] truncate">Regulator</p>
            <p className="font-mono-tech text-[9px] text-[#059669] font-semibold truncate">Auto Cut-Off</p>
          </div>
          <div className="lx-card-inset p-2.5 min-w-0">
            <Radio size={16} className="mx-auto text-[#0891B2] mb-1 shrink-0" />
            <p className="font-display text-[11px] font-bold text-[#0B1526] truncate">Sensor</p>
            <p className="font-mono-tech text-[9px] text-[#0891B2] font-semibold truncate">BLE Guard</p>
          </div>
          <div className="lx-card-inset p-2.5 min-w-0">
            <Scale size={16} className="mx-auto text-[#0F2137] mb-1 shrink-0" />
            <p className="font-display text-[11px] font-bold text-[#0B1526] truncate">Stand</p>
            <p className="font-mono-tech text-[9px] text-[#475569] font-semibold truncate">Live kg</p>
          </div>
        </div>
      </div>

      {/* Primary & Secondary Actions */}
      <div className="w-full space-y-3 pt-3 z-10">
        <button
          type="button"
          onClick={onGetStarted}
          className="lx-btn-primary w-full min-h-[48px] py-3 px-5 text-[13px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Explore Features &amp; Get Started</span>
          <ArrowRight size={16} className="shrink-0" />
        </button>

        <button
          type="button"
          onClick={onSignIn}
          className="lx-btn-secondary w-full min-h-[46px] py-3 px-5 text-[13px] cursor-pointer"
        >
          Sign In
        </button>

        <button
          type="button"
          onClick={onGuest}
          className="w-full min-h-[44px] py-2 text-center text-[12px] text-[#64748B] hover:text-[#0B1526] font-semibold cursor-pointer transition-colors"
        >
          Continue as Guest
        </button>
      </div>
    </div>
  );
};
