import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import {
  SculptedWifiEmblem,
  SculptedBluetoothEmblem,
  SculptedSignalEmblem,
  SculptedAlertEmblem,
  SculptedShieldEmblem,
  SculptedBellEmblem,
} from '../common/BrandIcons';
import smartRegulatorImg from '../../assets/images/regenerated_image_1790746925963.png';
import bluetoothSensorImg from '../../assets/images/regenerated_image_1790749358138.png';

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
        <div className="space-y-4 text-white relative z-10">
          {/* Circular Smart Dashboard Radial Dial (rounded design per client request) */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="9" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="#0891B2"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray="314.16"
                  strokeDashoffset="103.67"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono-tech text-[26px] font-bold text-white leading-none">67%</span>
                <span className="font-mono-tech text-[10px] text-[#0891B2] font-semibold mt-1">9.5 kg • 25d</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-white/10 text-[10px] text-white">
            <div className="bg-white/[0.06] border border-white/10 rounded-full py-1.5 px-1.5 flex items-center justify-center gap-1 min-w-0">
              <SculptedBluetoothEmblem className="w-4 h-4 shrink-0" />
              <span className="truncate font-semibold">Bluetooth</span>
            </div>
            <div className="bg-white/[0.06] border border-white/10 rounded-full py-1.5 px-1.5 flex items-center justify-center gap-1 min-w-0">
              <SculptedSignalEmblem className="w-4 h-4 shrink-0" />
              <span className="truncate font-semibold">GSM</span>
            </div>
            <div className="bg-white/[0.06] border border-white/10 rounded-full py-1.5 px-1.5 flex items-center justify-center gap-1 min-w-0">
              <SculptedWifiEmblem className="w-4 h-4 shrink-0" />
              <span className="truncate font-semibold">Internet</span>
            </div>
          </div>
        </div>
      );
    }
    if (step === 1) {
      return (
        <div className="space-y-3 text-white relative z-10">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-white/95 p-1 flex items-center justify-center shrink-0 shadow-xs">
                <img src={bluetoothSensorImg} alt="Bluetooth Sensor" className="w-full h-full object-contain" />
              </div>
              <div className="min-w-0 text-left">
                <p className="font-display text-xs font-bold text-white truncate">Kitchen Gas Sensor</p>
                <p className="font-mono-tech text-[10px] text-[#0891B2] font-semibold truncate">BLE EARLY GUARD</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <SculptedAlertEmblem className="w-6 h-6 shrink-0" />
              <span className="font-mono-tech text-sm font-bold text-white">1450 ppm</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold text-center">
            <div className="py-1.5 rounded-full bg-white/[0.07] border border-white/15 text-white flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Low</span>
            </div>
            <div className="py-1.5 rounded-full bg-white/[0.07] border border-white/15 text-white flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span>Medium</span>
            </div>
            <div className="py-1.5 rounded-full bg-[#08111E] border border-red-400/55 text-white flex items-center justify-center gap-1.5 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-red-500" />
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
            <div className="flex-1 min-w-0 bg-white/95 rounded-2xl p-2.5 flex flex-col items-center">
              <div className="w-full h-14 flex items-center justify-center mb-1">
                <img src={bluetoothSensorImg} alt="Bluetooth Sensor" className="h-11 w-11 object-contain" />
              </div>
              <p className="text-[10px] font-bold text-[#091220] truncate">Bluetooth Sensor</p>
            </div>
            <ArrowRight size={18} className="text-[#0891B2] animate-leakx-signal shrink-0" />
            <div className="flex-1 min-w-0 bg-white/95 rounded-2xl p-2.5 flex flex-col items-center">
              <div className="w-full h-14 flex items-center justify-center mb-1">
                <img src={smartRegulatorImg} alt="Smart Regulator" className="w-24 max-w-full h-auto max-h-13 object-contain" />
              </div>
              <p className="text-[10px] font-bold text-[#091220] truncate">Smart Regulator</p>
            </div>
          </div>
          <div className="bg-[#0891B2]/20 border border-[#0891B2]/45 rounded-full px-3 py-1.5 flex items-center justify-center gap-2 text-xs font-semibold text-white">
            <SculptedShieldEmblem className="w-5 h-5 shrink-0" />
            <span className="truncate">Valve Closure Confirmed • Isolated</span>
          </div>
        </div>
      );
    }
    if (step === 3) {
      return (
        <div className="space-y-3 text-white relative z-10">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-xs font-bold text-white truncate">Weekly Burn &amp; Cost</span>
            <span className="font-mono-tech text-xs font-bold text-[#0891B2] shrink-0">Est. ₹24.16/day</span>
          </div>
          <div className="flex items-end justify-between h-20 gap-2 px-1 pt-2">
            {[45, 70, 55, 92, 60, 75, 50].map((h, i) => (
              <div key={i} className="flex-1 bg-white/10 rounded-full overflow-hidden h-full flex items-end">
                <div
                  className="w-full rounded-full bg-gradient-to-t from-[#0891B2] to-cyan-300"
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
            <SculptedBellEmblem className="w-7 h-7 shrink-0" />
            <span className="font-display text-xs font-bold text-white truncate">Smart Refill Alert</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#0891B2] text-white text-[10px] font-bold shrink-0">
            ~25 Days Left
          </span>
        </div>
        <div className="bg-white/[0.08] border border-white/10 rounded-2xl p-3 text-left space-y-2">
          <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
            <div className="w-2/3 h-full rounded-full bg-[#0891B2]" />
          </div>
          <p className="text-[11px] text-white/80 leading-relaxed">
            Predicts cylinder depletion early for manual booking via Indane, Bharatgas, or HP Gas.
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
          <ArrowLeft size={19} />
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
        <div className="w-full rounded-[30px] p-4 bg-gradient-to-br from-[#08111E] via-[#0E1E33] to-[#08111E] border border-white/10 shadow-[0_18px_36px_-12px_rgba(8,17,30,0.45)] mb-6 relative overflow-hidden">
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
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            className="lx-btn-primary flex-1 min-h-[48px] py-3 px-6 text-[13px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="whitespace-nowrap">{step === slides.length - 1 ? 'Continue Setup' : 'Next Feature'}</span>
            <ArrowRight size={16} className="shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
