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
      accent: 'from-[#0891B2] to-[#0891B2]',
    },
    {
      title: 'Gas Leakage Detection & Safety',
      subtitle: '02 / 05 • BLE SENSOR GUARD',
      description:
        'Continuous Bluetooth Gas Sensor monitoring detects kitchen LPG leaks early and classifies Low, Medium, or High severity.',
      accent: 'from-[#091220] to-[#08111E]',
    },
    {
      title: 'Automatic Gas Cut-Off',
      subtitle: '03 / 05 • HARDWARE INTERLOCK',
      description:
        'When a leak is detected, the sensor signals the Smart Gas Regulator to isolate supply automatically and confirm valve closure.',
      accent: 'from-[#0891B2] to-[#0891B2]',
    },
    {
      title: 'LPG Monitoring & Usage Tracking',
      subtitle: '04 / 05 • ANALYTICS & PDF',
      description:
        'Track ON/OFF sessions, daily/weekly/monthly/yearly consumption, INR cost estimates, and export detailed PDF reports.',
      accent: 'from-[#0891B2] to-[#0891B2]',
    },
    {
      title: 'Smart Notifications & Refill',
      subtitle: '05 / 05 • PREDICT & BOOK',
      description:
        'Get Push & SIM/GSM SMS alerts, smart empty-date predictions, and manual or optional user-authorized refill booking.',
      accent: 'from-[#091220] to-[#08111E]',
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
        <div className="w-full surface-glass-dark rounded-[20px] p-4 text-white space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-mono-tech text-[10px] text-[#0891B2] tracking-wider">CYLINDER STAND</p>
              <p className="font-display text-3xl font-bold leading-tight">
                <span className="font-mono-tech">67%</span>{' '}
                <span className="font-mono-tech text-sm font-normal text-white/75">9.5 kg</span>
              </p>
            </div>
            <div className="w-14 h-14 rounded-full border-4 border-[#0891B2]/35 flex items-center justify-center font-mono-tech text-xs font-bold shrink-0">
              25d
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-[10px]">
            <div className="bg-white/10 rounded-xl p-2 text-center min-w-0">
              <Wifi size={13} className="mx-auto text-[#0891B2] mb-0.5" />
              <span className="truncate block">Internet</span>
            </div>
            <div className="bg-white/10 rounded-xl p-2 text-center min-w-0">
              <Bluetooth size={13} className="mx-auto text-[#0891B2] mb-0.5" />
              <span className="truncate block">Bluetooth</span>
            </div>
            <div className="bg-white/10 rounded-xl p-2 text-center min-w-0">
              <Signal size={13} className="mx-auto text-[#0891B2] mb-0.5" />
              <span className="truncate block">SIM/GSM</span>
            </div>
          </div>
        </div>
      );
    }
    if (step === 1) {
      return (
        <div className="w-full surface-glass-dark rounded-[20px] p-4 text-white space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-[#08111E] border border-white/20 flex items-center justify-center shrink-0">
                <ShieldAlert size={20} className="text-[#0891B2] animate-pulse" />
              </div>
              <div className="min-w-0 text-left">
                <p className="font-display text-xs font-bold truncate">Kitchen Gas Sensor</p>
                <p className="font-mono-tech text-[10px] text-white/80 truncate">ALERT • HIGH SEVERITY</p>
              </div>
            </div>
            <span className="font-mono-tech text-sm font-bold text-white shrink-0">1450 ppm</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold text-center">
            <div className="py-1.5 rounded-xl bg-[#0891B2]/20 border border-[#0891B2]/40 text-white">Low</div>
            <div className="py-1.5 rounded-xl bg-[#08111E] border border-white/25 text-white/85">Medium</div>
            <div className="py-1.5 rounded-xl bg-[#0891B2] text-white">High</div>
          </div>
        </div>
      );
    }
    if (step === 2) {
      return (
        <div className="w-full surface-glass-dark rounded-[20px] p-4 text-white space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0 bg-[#0891B2]/15 border border-[#0891B2]/40 rounded-2xl p-2.5 text-center">
              <Radio size={18} className="mx-auto text-[#0891B2] mb-1" />
              <p className="text-[10px] font-bold text-white truncate">BLE Sensor</p>
            </div>
            <ArrowRight size={18} className="text-[#0891B2] animate-leakx-signal shrink-0" />
            <div className="flex-1 min-w-0 bg-[#0891B2]/15 border border-[#0891B2]/40 rounded-2xl p-2.5 text-center">
              <Sliders size={18} className="mx-auto text-[#0891B2] mb-1" />
              <p className="text-[10px] font-bold text-white truncate">Regulator</p>
            </div>
          </div>
          <div className="bg-[#0891B2]/20 border border-[#0891B2]/45 rounded-xl px-3 py-2 flex items-center gap-2 text-xs font-semibold text-white">
            <CheckCircle2 size={15} className="text-[#0891B2] shrink-0" />
            <span className="truncate">Valve Closure Confirmed • Supply Isolated</span>
          </div>
        </div>
      );
    }
    if (step === 3) {
      return (
        <div className="w-full surface-glass-dark rounded-[20px] p-4 text-white space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <TrendingUp size={18} className="text-[#0891B2] shrink-0" />
              <span className="font-display text-xs font-bold truncate">Weekly Burn &amp; Cost</span>
            </div>
            <span className="font-mono-tech text-xs font-bold text-[#0891B2] shrink-0">Est. ₹24.16/day</span>
          </div>
          <div className="flex items-end justify-between h-16 gap-2 px-1">
            {[45, 70, 55, 90, 60, 75, 50].map((h, i) => (
              <div key={i} className="flex-1 bg-white/10 rounded-t-lg overflow-hidden h-full flex items-end">
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-[#0891B2] to-[#0891B2]"
                  style={{ height: `${h}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      );
    }
    return (
      <div className="w-full surface-glass-dark rounded-[20px] p-4 text-white space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Fuel size={18} className="text-[#0891B2] shrink-0" />
            <span className="font-display text-xs font-bold truncate">Smart Refill Prediction</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#08111E] text-[#08111E] text-[10px] font-bold shrink-0">
            Estimated
          </span>
        </div>
        <div className="bg-white/10 rounded-2xl p-3 text-left">
          <p className="text-[11px] text-white/75 leading-relaxed">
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
      {/* Ambient Glow */}
      <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-[#0891B2]/12 blur-3xl pointer-events-none" />

      {/* Top Bar */}
      <div className="flex justify-between items-center gap-2 z-20">
        <button
          type="button"
          onClick={() => {
            if (step > 0) handlePrev();
            else if (onBack) onBack();
          }}
          aria-label="Go back"
          className="lx-btn-secondary w-10 h-10 !rounded-2xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
        >
          <ChevronLeft size={20} />
        </button>

        <span className="font-mono-tech text-[10px] font-bold tracking-wider text-[#091220] truncate px-1">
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

      {/* Demonstrative Interactive Stage */}
      <div className="flex-1 flex flex-col items-center justify-center text-center my-4 z-10">
        <div className="w-full rounded-[26px] p-2 bg-gradient-to-br from-[#08111E] via-[#0F2137] to-[#08111E] shadow-[0_18px_36px_-12px_rgba(8,17,30,0.5)] mb-6">
          <div className={`h-1 w-20 mx-auto rounded-full bg-gradient-to-r ${currentSlide.accent} mb-2 opacity-90`} />
          {renderVisualDemo()}
        </div>

        <h2 className="font-display text-[22px] font-bold text-[#091220] tracking-tight leading-snug mb-2 max-w-[300px]">
          {currentSlide.title}
        </h2>

        <p className="text-[12px] text-[#091220] leading-relaxed max-w-[305px]">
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
                idx === step ? 'w-7 bg-[#0891B2]' : 'w-2 bg-[#091220] hover:bg-[#091220]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="lx-btn-primary w-full min-h-[48px] py-3 px-6 text-[13px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{step === slides.length - 1 ? 'Continue to Account Setup' : 'Next Feature'}</span>
          <ArrowRight size={16} className="shrink-0" />
        </button>
      </div>
    </div>
  );
};
