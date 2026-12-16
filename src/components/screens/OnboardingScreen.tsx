import React, { useState } from 'react';
import {
  ChevronLeft,
  ArrowRight,
  Radio,
  Sliders,
  ShieldAlert,
  TrendingUp,
  Fuel,
  CheckCircle2,
  Wifi,
  Bluetooth,
  Signal,
} from 'lucide-react';

interface OnboardingScreenProps {
  onComplete: () => void;
  onSkip: () => void;
  onBack?: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onComplete,
  onSkip,
  onBack,
}) => {
  const [step, setStep] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const slides = [
    {
      title: 'Smart Dashboard',
      subtitle: '01 / 05 • LIVE OVERVIEW',
      description:
        'Monitor exact remaining LPG in kg and percentage, estimated remaining days, and all 3 hardware devices in one glance.',
      accent: 'from-[#0891B2] to-sky-400',
    },
    {
      title: 'Gas Leakage Detection & Safety',
      subtitle: '02 / 05 • BLE SENSOR GUARD',
      description:
        'Continuous Bluetooth Gas Sensor monitoring detects kitchen LPG leaks early and classifies Low, Medium, or High severity.',
      accent: 'from-red-500 to-rose-400',
    },
    {
      title: 'Automatic Gas Cut-Off',
      subtitle: '03 / 05 • HARDWARE INTERLOCK',
      description:
        'When a leak is detected, the sensor signals the Smart Gas Regulator to isolate supply automatically and confirm valve closure.',
      accent: 'from-emerald-500 to-teal-400',
    },
    {
      title: 'LPG Monitoring & Usage Tracking',
      subtitle: '04 / 05 • ANALYTICS & PDF',
      description:
        'Track ON/OFF sessions, daily/weekly/monthly/yearly consumption, INR cost estimates, and export detailed PDF reports.',
      accent: 'from-indigo-500 to-cyan-400',
    },
    {
      title: 'Smart Notifications & Refill',
      subtitle: '05 / 05 • PREDICT & BOOK',
      description:
        'Get Push & SIM/GSM SMS alerts, smart empty-date predictions, and manual or optional user-authorized refill booking.',
      accent: 'from-amber-500 to-orange-400',
    },
  ];

  const currentSlide = slides[step];

  const handleNext = () => {
    if (step < slides.length - 1) setStep((prev) => prev + 1);
    else onComplete();
  };

  const handlePrev = () => {
    if (step > 0) setStep((prev) => prev - 1);
  };

  const renderVisualDemo = () => {
    if (step === 0) {
      return (
        <div className="space-y-3 text-white relative z-10">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 text-left">
              <p className="font-mono-tech text-[10px] text-[#0891B2] tracking-wider">CYLINDER STAND</p>
              <p className="font-display text-3xl font-bold leading-tight text-white">
                <span className="font-mono-tech">67%</span>{' '}
                <span className="font-mono-tech text-sm font-normal text-white/75">9.5 kg</span>
              </p>
            </div>
            <div className="w-14 h-14 rounded-full border-4 border-emerald-400/85 bg-white/[0.04] flex items-center justify-center font-mono-tech text-xs font-bold text-white shrink-0">
              25d
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-white/10 text-[10px] text-white">
            <div className="bg-white/[0.07] border border-white/10 rounded-xl p-2 text-center min-w-0">
              <Wifi size={13} className="mx-auto text-emerald-400 mb-0.5" />
              <span className="truncate block">Internet</span>
            </div>
            <div className="bg-white/[0.07] border border-white/10 rounded-xl p-2 text-center min-w-0">
              <Bluetooth size={13} className="mx-auto text-sky-400 mb-0.5" />
              <span className="truncate block">Bluetooth</span>
            </div>
            <div className="bg-white/[0.07] border border-white/10 rounded-xl p-2 text-center min-w-0">
              <Signal size={13} className="mx-auto text-amber-400 mb-0.5" />
              <span className="truncate block">SIM/GSM</span>
            </div>
          </div>
        </div>
      );
    }
    if (step === 1) {
      return (
        <div className="space-y-3 text-white relative z-10">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-red-500/20 border border-red-400/40 flex items-center justify-center shrink-0">
                <ShieldAlert size={20} className="text-red-400 animate-pulse" />
              </div>
              <div className="min-w-0 text-left">
                <p className="font-display text-xs font-bold text-white truncate">Kitchen Gas Sensor</p>
                <p className="font-mono-tech text-[10px] text-white/75 truncate">ALERT • HIGH SEVERITY</p>
              </div>
            </div>
            <span className="font-mono-tech text-sm font-bold text-white shrink-0">1450 ppm</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold text-center">
            <div className="py-1.5 rounded-xl bg-white/[0.07] border border-white/15 text-white flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Low</span>
            </div>
            <div className="py-1.5 rounded-xl bg-white/[0.07] border border-white/15 text-white flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span>Medium</span>
            </div>
            <div className="py-1.5 rounded-xl bg-[#0891B2] text-white flex items-center justify-center gap-1.5 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
              <span>High</span>
            </div>
          </div>
        </div>
      );
    }
    if (step === 2) {
      return (
        <div className="space-y-3 text-white relative z-10">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0 bg-white/[0.07] border border-white/12 rounded-2xl p-2.5 text-center">
              <Radio size={18} className="mx-auto text-rose-400 mb-1" />
              <p className="text-[10px] font-bold text-white truncate">BLE Sensor</p>
            </div>
            <ArrowRight size={18} className="text-emerald-400 animate-leakx-signal shrink-0" />
            <div className="flex-1 min-w-0 bg-white/[0.07] border border-white/12 rounded-2xl p-2.5 text-center">
              <Sliders size={18} className="mx-auto text-sky-400 mb-1" />
              <p className="text-[10px] font-bold text-white truncate">Regulator</p>
            </div>
          </div>
          <div className="bg-[#0891B2]/20 border border-[#0891B2]/45 rounded-xl px-3 py-2 flex items-center gap-2 text-xs font-semibold text-white">
            <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
            <span className="truncate">Valve Closure Confirmed • Supply Isolated</span>
          </div>
        </div>
      );
    }
    if (step === 3) {
      return (
        <div className="space-y-3 text-white relative z-10">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <TrendingUp size={18} className="text-emerald-400 shrink-0" />
              <span className="font-display text-xs font-bold text-white truncate">Weekly Burn &amp; Cost</span>
            </div>
            <span className="font-mono-tech text-xs font-bold text-[#0891B2] shrink-0">Est. ₹24.16/day</span>
          </div>
          <div className="flex items-end justify-between h-16 gap-2 px-1">
            {[45, 70, 55, 90, 60, 75, 50].map((h, i) => (
              <div key={i} className="flex-1 bg-white/10 rounded-t-lg overflow-hidden h-full flex items-end">
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-[#0891B2] to-cyan-300"
                  style={{ height: `${h}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      );
    }
    return (
      <div className="space-y-3 text-white relative z-10">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Fuel size={18} className="text-amber-400 shrink-0" />
            <span className="font-display text-xs font-bold text-white truncate">Smart Refill Prediction</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#0891B2] text-white text-[10px] font-bold shrink-0">
            Estimated
          </span>
        </div>
        <div className="bg-white/[0.08] border border-white/10 rounded-2xl p-3 text-left">
          <p className="text-[11px] text-white/80 leading-relaxed">
            Empty around <strong className="font-mono-tech text-white">04 Jan 2027</strong>. Ready for manual booking with Indane, Bharatgas, or HP Gas.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX === null) return;
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (diff > 50) handleNext();
        else if (diff < -50) handlePrev();
        setTouchStartX(null);
      }}
      className="w-full h-full min-h-0 lx-page flex flex-col justify-between p-5 select-none relative overflow-y-auto no-scrollbar"
    >
      {/* Lightweight Ambient Glow */}
      <div
        aria-hidden="true"
        className="absolute -top-12 -right-12 w-56 h-56 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(8, 145, 178, 0.14) 0%, transparent 70%)' }}
      />

      {/* Top Bar */}
      <div className="flex justify-between items-center gap-2 z-20">
        <button
          type="button"
          onClick={() => {
            if (step > 0) handlePrev();
            else if (onBack) onBack();
          }}
          aria-label="Go back"
          className="lx-btn-secondary w-11 h-11 !rounded-2xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
        >
          <ChevronLeft size={20} />
        </button>

        <span className="font-mono-tech text-[10px] font-bold tracking-wider text-[#091220]/70 truncate px-1">
          {currentSlide.subtitle}
        </span>

        <button
          type="button"
          onClick={onSkip}
          className="min-h-[44px] px-3 text-[12px] font-bold text-[#0891B2] hover:text-[#091220] shrink-0 cursor-pointer transition-colors"
        >
          Skip
        </button>
      </div>

      {/* Single Obsidian Stage Card + Figma Concentric Ring Halo */}
      <div className="flex-1 flex flex-col items-center justify-center text-center my-4 z-10">
        <div className="w-full rounded-[24px] p-4 bg-gradient-to-br from-[#08111E] via-[#0E1E33] to-[#08111E] border border-white/10 shadow-[0_18px_36px_-12px_rgba(8,17,30,0.45)] mb-6 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -bottom-14 -right-14 w-44 h-44 rounded-full border border-[#0891B2]/20 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-8 -right-8 w-28 h-28 rounded-full border border-[#0891B2]/15 pointer-events-none"
          />
          <div className={`h-1 w-16 mx-auto rounded-full bg-gradient-to-r ${currentSlide.accent} mb-3.5 opacity-95`} />
          {renderVisualDemo()}
        </div>

        <h2 className="font-display text-[22px] font-bold text-[#091220] tracking-tight leading-snug mb-2 max-w-[300px]">
          {currentSlide.title}
        </h2>

        <p className="text-[12px] text-[#091220]/70 leading-relaxed max-w-[305px]">
          {currentSlide.description}
        </p>
      </div>

      {/* Bottom Controls */}
      <div className="space-y-4 z-20">
        <div className="flex items-center justify-center gap-2">
          {slides.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setStep(idx)}
              className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                idx === step ? 'w-7 bg-[#0891B2]' : 'w-2 bg-[#091220]/20 hover:bg-[#091220]/35'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          {step > 0 && (
            <button
              type="button"
              onClick={handlePrev}
              className="lx-btn-secondary min-h-[48px] px-4 text-[13px] font-semibold flex items-center justify-center gap-1 cursor-pointer shrink-0"
            >
              <ChevronLeft size={16} />
              <span>Back</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            className="lx-btn-primary flex-1 min-h-[48px] py-3 px-6 text-[13px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{step === slides.length - 1 ? 'Continue to Account Setup' : 'Next Feature'}</span>
            <ArrowRight size={16} className="shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
