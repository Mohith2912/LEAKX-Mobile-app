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
    <div className="w-full h-full min-h-0 bg-gradient-to-b from-[#060B18] via-[#08111E] to-[#0B172A] text-white flex flex-col justify-between px-6 py-8 select-none relative overflow-y-auto no-scrollbar">
      {/* Subtle Ambient Cyan Glow */}
      <div
        className="absolute top-12 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(8,145,178,0.18) 0%, rgba(8,145,178,0.05) 48%, rgba(8,17,30,0) 75%)',
        }}
      />

      {/* Centered Clean Brand Hero with Figma Concentric Mark Halo */}
      <div className="flex-1 flex flex-col items-center justify-center text-center z-10 py-6">
        <div className="relative mb-7 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="w-[128px] h-[128px] rounded-full border border-[#0891B2]/30 bg-white/[0.03] flex items-center justify-center shadow-[0_0_40px_-8px_rgba(8,145,178,0.35)]"
          >
            <div className="w-[98px] h-[98px] rounded-full border border-[#0891B2]/20 bg-[#0891B2]/[0.07] flex items-center justify-center">
              <div className="opacity-95 brightness-115">
                <LeakXLogo size="lg" showText={false} />
              </div>
            </div>
          </div>
        </div>

        <h1 className="font-display text-[29px] font-bold text-white tracking-tight leading-tight mb-2.5">
          Welcome to LEAKX
        </h1>

        <p className="text-[13px] text-white/80 leading-relaxed max-w-[305px] mb-5">
          Protect your home with intelligent gas leak detection, real-time monitoring, automatic gas shut-off, and smart remote control.
        </p>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2]" />
          <span className="font-mono-tech text-[10px] font-semibold tracking-wider text-white/80">
            INTERNET • BLUETOOTH • SIM/GSM
          </span>
        </div>
      </div>

      {/* Clean Specular Action Stack */}
      <div className="w-full space-y-3 pt-3 z-10">
        <button
          type="button"
          onClick={onGetStarted}
          className="lx-btn-pill w-full min-h-[50px] py-3.5 px-6 bg-[#0891B2] hover:brightness-110 active:scale-[0.985] text-white font-display font-bold text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-transform duration-150 shadow-[0_10px_28px_-6px_rgba(8,145,178,0.45)]"
        >
          <span>Get Started</span>
          <ArrowRight size={17} className="shrink-0" />
        </button>

        <button
          type="button"
          onClick={onSignIn}
          className="w-full min-h-[48px] py-3 px-6 rounded-full bg-white/[0.07] hover:bg-white/[0.13] active:scale-[0.985] border border-[#0891B2]/55 text-white font-display font-semibold text-[14px] cursor-pointer transition-transform duration-150"
        >
          Sign In
        </button>

        <button
          type="button"
          onClick={onGuest}
          className="w-full min-h-[44px] py-2 text-center text-[12px] text-[#0891B2] hover:text-white font-semibold cursor-pointer transition-colors duration-200"
        >
          Continue as Guest <span className="text-white/65 font-normal">(Limited Features)</span>
        </button>
      </div>
    </div>
  );
};
