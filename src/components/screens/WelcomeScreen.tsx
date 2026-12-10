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
    <div className="w-full h-full min-h-0 bg-[#EEF2F7] text-slate-900 flex flex-col justify-between px-5 py-6 select-none relative overflow-y-auto">
      {/* Subtle Ambient Blobs behind Glass */}
      <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-sky-300/30 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -left-16 w-56 h-56 rounded-full bg-emerald-300/25 blur-3xl pointer-events-none" />

      {/* Top Glass + Clay Hero */}
      <div className="flex-1 flex flex-col items-center justify-center text-center z-10 my-2">
        <div className="surface-neu p-5 mb-5 animate-leakx-float">
          <LeakXLogo size="lg" showText={false} />
        </div>

        <div className="surface-clay bg-gradient-to-r from-emerald-50 to-teal-50 px-3.5 py-1.5 inline-flex items-center gap-1.5 text-emerald-800 text-[11px] font-bold mb-3">
          <ShieldCheck size={14} className="text-emerald-600" />
          <span>3-Device Smart LPG Protection</span>
        </div>

        <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight mb-2">
          Welcome to LEAKX
        </h1>

        <p className="text-slate-600 text-[13px] leading-relaxed max-w-[305px] mb-5">
          Real-time cylinder weight, Bluetooth gas leak detection, automatic regulator cut-off, and smart refill control.
        </p>

        {/* Demonstrative Mini Hardware Showcase (Glassmorphic Card) */}
        <div className="w-full surface-glass-light rounded-3xl p-3.5 grid grid-cols-3 gap-2 text-center">
          <div className="surface-neu-inset p-2.5">
            <Sliders size={16} className="mx-auto text-slate-800 mb-1" />
            <p className="text-[10px] font-bold text-slate-800">Regulator</p>
            <p className="font-mono-tech text-[9px] text-emerald-700 font-semibold">Auto Cut-Off</p>
          </div>
          <div className="surface-neu-inset p-2.5">
            <Radio size={16} className="mx-auto text-sky-600 mb-1" />
            <p className="text-[10px] font-bold text-slate-800">Sensor</p>
            <p className="font-mono-tech text-[9px] text-sky-700 font-semibold">BLE Guard</p>
          </div>
          <div className="surface-neu-inset p-2.5">
            <Scale size={16} className="mx-auto text-indigo-600 mb-1" />
            <p className="text-[10px] font-bold text-slate-800">Stand</p>
            <p className="font-mono-tech text-[9px] text-indigo-700 font-semibold">Live kg</p>
          </div>
        </div>
      </div>

      {/* Tactile Claymorphic + Neumorphic Actions */}
      <div className="w-full space-y-3 pt-2 z-10">
        <button
          type="button"
          onClick={onGetStarted}
          className="surface-clay-dark w-full min-h-[50px] py-3.5 px-6 bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
        >
          <span>Explore Features &amp; Get Started</span>
          <ArrowRight size={16} />
        </button>

        <button
          type="button"
          onClick={onSignIn}
          className="surface-neu w-full min-h-[48px] py-3 px-6 text-slate-800 font-bold text-sm cursor-pointer"
        >
          Sign In
        </button>

        <button
          type="button"
          onClick={onGuest}
          className="w-full min-h-[42px] py-2 text-center text-xs text-slate-500 hover:text-slate-900 font-semibold cursor-pointer transition-colors"
        >
          Continue as Guest
        </button>
      </div>
    </div>
  );
};
