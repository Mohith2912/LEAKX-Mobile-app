import React from 'react';
import { LeakXLogo } from '../common/LeakXLogo';
import { ArrowRight, Bluetooth, Signal, Wifi } from 'lucide-react';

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
    <div className="w-full h-full min-h-0 bg-[#08111E] text-white flex flex-col justify-between px-6 py-8 select-none relative overflow-y-auto no-scrollbar">
      {/* Quiet Top Rule */}
      <div className="w-full flex items-center justify-center shrink-0">
        <div className="flex items-center gap-3 w-full max-w-[240px]">
          <span className="h-px flex-1 bg-white/15" />
          <span className="font-display text-[11px] uppercase tracking-[0.08em] text-[#0891B2] font-semibold">
            Smart LPG Safety
          </span>
          <span className="h-px flex-1 bg-white/15" />
        </div>
      </div>

      {/* Centered Clean Brand Hero using transparent stacked LEAKX logo without rings */}
      <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
        <div className="mb-8">
          <LeakXLogo size="lg" showText={true} onDarkBackground={true} />
        </div>

        <h1 className="font-display text-[30px] font-bold text-white leading-[1.18] mb-3">
          Welcome to LEAKX
        </h1>

        <p className="text-[14px] text-white/80 leading-[1.55] max-w-[300px]">
          Protect your home with intelligent gas leak detection, real-time monitoring, automatic gas shut-off, and smart remote control.
        </p>

        {/* Centered 3-Channel Connectivity Strip */}
        <div className="mt-7 w-full max-w-[290px] py-2.5 border-y border-white/14 flex items-center justify-center gap-3 text-[12px] font-semibold text-white">
          <span className="inline-flex items-center gap-1.5">
            <Bluetooth size={13} className="text-[#0891B2] shrink-0" />
            <span>Bluetooth</span>
          </span>
          <span className="text-white/40" aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-1.5">
            <Signal size={13} className="text-[#0891B2] shrink-0" />
            <span>GSM</span>
          </span>
          <span className="text-white/40" aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-1.5">
            <Wifi size={13} className="text-[#0891B2] shrink-0" />
            <span>Internet</span>
          </span>
        </div>
      </div>

      {/* Restrained Editorial Action Stack */}
      <div className="w-full space-y-3 pt-2 shrink-0">
        <button
          type="button"
          onClick={onGetStarted}
          className="w-full min-h-[50px] py-3.5 px-6 rounded-xl bg-[#0891B2] hover:brightness-105 active:scale-[0.985] text-white font-display font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer transition-all duration-150"
        >
          <span>Get Started</span>
          <ArrowRight size={17} className="shrink-0" />
        </button>

        <button
          type="button"
          onClick={onSignIn}
          className="w-full min-h-[48px] py-3 px-6 rounded-xl bg-transparent hover:bg-white/[0.06] active:scale-[0.985] border border-white/25 text-white font-display font-semibold text-[15px] cursor-pointer transition-colors duration-150"
        >
          Sign In
        </button>

        <button
          type="button"
          onClick={onGuest}
          className="w-full min-h-[44px] py-2 text-center text-[13px] text-[#0891B2] hover:text-white font-semibold cursor-pointer transition-colors duration-150"
        >
          Continue as Guest <span className="text-white/65 font-normal">(Limited Features)</span>
        </button>
      </div>
    </div>
  );
};
