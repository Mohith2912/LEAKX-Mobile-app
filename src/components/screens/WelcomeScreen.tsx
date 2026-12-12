import React from 'react';
import { LeakXLogo } from '../common/LeakXLogo';
import { ArrowRight } from 'lucide-react';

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
    <div className="w-full h-full min-h-0 bg-gradient-to-b from-[#060B18] via-[#091326] to-[#0B172E] text-white flex flex-col justify-between px-6 py-8 select-none relative overflow-y-auto no-scrollbar">
      {/* Subtle Ambient Radial Glow */}
      <div
        className="absolute top-12 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(34,211,238,0.14) 0%, rgba(8,145,178,0.06) 45%, rgba(6,11,24,0) 75%)',
        }}
      />

      {/* Centered Clean Brand Hero (No icon box / no hardware clutter) */}
      <div className="flex-1 flex flex-col items-center justify-center text-center z-10 py-6">
        <div
          className="mb-7 transition-transform duration-500 ease-out"
          style={{
            filter: 'invert(1) hue-rotate(180deg) brightness(0.96) contrast(1.42)',
            mixBlendMode: 'screen',
          }}
        >
          <LeakXLogo size="lg" showText={false} />
        </div>

        <h1 className="font-display text-[28px] font-bold text-white tracking-tight leading-tight mb-3">
          Welcome to LEAKX
        </h1>

        <p className="text-[13px] text-slate-300/85 leading-relaxed max-w-[300px]">
          Protect your home with intelligent gas leak detection, real-time monitoring, automatic gas shut-off, and smart remote control.
        </p>
      </div>

      {/* Subtle Bottom Action Stack */}
      <div className="w-full space-y-3 pt-4 z-10">
        <button
          type="button"
          onClick={onGetStarted}
          className="w-full min-h-[50px] py-3.5 px-6 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] hover:brightness-110 active:scale-[0.985] text-white font-display font-bold text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 shadow-[0_10px_28px_-6px_rgba(6,182,212,0.45)]"
        >
          <span>Get Started</span>
          <ArrowRight size={17} className="shrink-0" />
        </button>

        <button
          type="button"
          onClick={onSignIn}
          className="w-full min-h-[48px] py-3 px-6 rounded-full bg-white/[0.04] hover:bg-white/[0.08] active:scale-[0.985] border border-cyan-400/25 text-cyan-100 font-display font-semibold text-[14px] cursor-pointer transition-all duration-200"
        >
          Sign In
        </button>

        <button
          type="button"
          onClick={onGuest}
          className="w-full min-h-[42px] py-2 text-center text-[12px] text-slate-400 hover:text-slate-200 font-medium cursor-pointer transition-colors duration-200"
        >
          Continue as Guest <span className="text-slate-500">(Limited Features)</span>
        </button>
      </div>
    </div>
  );
};
