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
      accent: 'from-sky-500 to-cyan-500',
    },
    {
      title: 'Gas Leakage Detection & Safety',
      subtitle: '02 / 05 • BLE SENSOR GUARD',
      description:
        'Continuous Bluetooth Gas Sensor monitoring detects kitchen LPG leaks early and classifies Low, Medium, or High severity.',
      accent: 'from-red-500 to-rose-500',
    },
    {
      title: 'Automatic Gas Cut-Off',
      subtitle: '03 / 05 • HARDWARE INTERLOCK',
      description:
        'When a leak is detected, the sensor signals the Smart Gas Regulator to isolate supply automatically and confirm valve closure.',
      accent: 'from-emerald-500 to-teal-500',
    },
    {
      title: 'LPG Monitoring & Usage Tracking',
      subtitle: '04 / 05 • ANALYTICS & PDF',
      description:
        'Track ON/OFF sessions, daily/weekly/monthly/yearly consumption, INR cost estimates, and export detailed PDF reports.',
      accent: 'from-indigo-500 to-violet-500',
    },
    {
      title: 'Smart Notifications & Refill',
      subtitle: '05 / 05 • PREDICT & BOOK',
      description:
        'Get Push & SIM/GSM SMS alerts, smart empty-date predictions, and manual or optional user-authorized refill booking.',
      accent: 'from-amber-500 to-orange-500',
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
        <div className="w-full surface-glass-dark rounded-3xl p-4 text-white space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-mono-tech text-cyan-300">CYLINDER STAND</p>
              <p className="font-display text-3xl font-bold">67% <span className="text-sm font-normal text-slate-300">9.5 kg</span></p>
            </div>
            <div className="w-14 h-14 rounded-full border-4 border-emerald-400/80 flex items-center justify-center font-mono-tech text-xs font-bold">
              25d
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-[10px]">
            <div className="bg-white/10 rounded-xl p-2 text-center">
              <Wifi size={13} className="mx-auto text-emerald-400 mb-0.5" />
              Internet
            </div>
            <div className="bg-white/10 rounded-xl p-2 text-center">
              <Bluetooth size={13} className="mx-auto text-sky-400 mb-0.5" />
              Bluetooth
            </div>
            <div className="bg-white/10 rounded-xl p-2 text-center">
              <Signal size={13} className="mx-auto text-indigo-400 mb-0.5" />
              SIM/GSM
            </div>
          </div>
        </div>
      );
    }
    if (step === 1) {
      return (
        <div className="w-full surface-glass-dark rounded-3xl p-4 text-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl bg-red-500/25 border border-red-400/40 flex items-center justify-center">
                <ShieldAlert size={20} className="text-red-400 animate-pulse" />
              </div>
              <div>
                <p className="text-xs font-bold">Kitchen Gas Sensor</p>
                <p className="font-mono-tech text-[10px] text-red-300">ALERT • HIGH SEVERITY</p>
              </div>
            </div>
            <span className="font-mono-tech text-sm font-bold text-red-300">1450 ppm</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold text-center">
            <div className="py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300">Low</div>
            <div className="py-1.5 rounded-xl bg-amber-500/20 text-amber-300">Medium</div>
            <div className="py-1.5 rounded-xl bg-red-500 text-white">High</div>
          </div>
        </div>
      );
    }
    if (step === 2) {
      return (
        <div className="w-full surface-glass-dark rounded-3xl p-4 text-white space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 bg-sky-500/20 border border-sky-400/40 rounded-2xl p-2.5 text-center">
              <Radio size={18} className="mx-auto text-sky-300 mb-1" />
              <p className="text-[10px] font-bold">BLE Sensor</p>
            </div>
            <ArrowRight size={18} className="text-emerald-400 animate-leakx-signal shrink-0" />
            <div className="flex-1 bg-emerald-500/20 border border-emerald-400/40 rounded-2xl p-2.5 text-center">
              <Sliders size={18} className="mx-auto text-emerald-300 mb-1" />
              <p className="text-[10px] font-bold">Regulator</p>
            </div>
          </div>
          <div className="bg-emerald-500/20 border border-emerald-400/30 rounded-xl px-3 py-2 flex items-center gap-2 text-xs font-semibold text-emerald-200">
            <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
            <span>Valve Closure Confirmed • Supply Isolated</span>
          </div>
        </div>
      );
    }
    if (step === 3) {
      return (
        <div className="w-full surface-glass-dark rounded-3xl p-4 text-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-indigo-300" />
              <span className="text-xs font-bold">Weekly Burn &amp; Cost</span>
            </div>
            <span className="font-mono-tech text-xs font-bold text-amber-300">Est. ₹24.16/day</span>
          </div>
          <div className="flex items-end justify-between h-16 gap-2 px-1">
            {[45, 70, 55, 90, 60, 75, 50].map((h, i) => (
              <div key={i} className="flex-1 bg-white/10 rounded-t-lg overflow-hidden h-full flex items-end">
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-indigo-500 to-cyan-400"
                  style={{ height: `${h}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      );
    }
    return (
      <div className="w-full surface-glass-dark rounded-3xl p-4 text-white space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Fuel size={18} className="text-amber-300" />
            <span className="text-xs font-bold">Smart Refill Prediction</span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold">
            Estimated
          </span>
        </div>
        <div className="bg-white/10 rounded-2xl p-3 text-left">
          <p className="text-[11px] text-slate-200">
            Empty around <strong className="text-white">04 Jan 2027</strong>. Ready for manual booking with Indane, Bharatgas, or HP Gas.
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
      className="w-full h-full min-h-0 bg-[#EEF2F7] text-slate-900 flex flex-col justify-between p-5 select-none relative overflow-y-auto"
    >
      {/* Top Bar */}
      <div className="flex justify-between items-center z-20">
        <button
          type="button"
          onClick={() => {
            if (step > 0) handlePrev();
            else if (onBack) onBack();
          }}
          aria-label="Go back"
          className="surface-neu w-11 h-11 flex items-center justify-center text-slate-700 cursor-pointer"
        >
          <ChevronLeft size={20} />
        </button>

        <span className="font-mono-tech text-[10px] font-bold tracking-wider text-slate-500">
          {currentSlide.subtitle}
        </span>

        <button
          type="button"
          onClick={onSkip}
          className="min-h-[44px] px-3 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* Demonstrative Interactive Stage */}
      <div className="flex-1 flex flex-col items-center justify-center text-center my-4 z-10">
        <div className={`w-full rounded-[28px] p-3 bg-gradient-to-br ${currentSlide.accent} shadow-xl mb-6`}>
          {renderVisualDemo()}
        </div>

        <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight mb-2.5 max-w-[290px]">
          {currentSlide.title}
        </h2>

        <p className="text-[13px] text-slate-600 leading-relaxed max-w-[305px]">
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
                idx === step ? 'w-7 bg-slate-900' : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="surface-clay-dark w-full min-h-[50px] py-3.5 px-6 bg-slate-900 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{step === slides.length - 1 ? 'Continue to Account Setup' : 'Next Feature'}</span>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
