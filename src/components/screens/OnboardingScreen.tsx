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
      index: '01 / 05',
      kicker: 'Live Overview',
      title: 'Smart Dashboard',
      description:
        'Monitor exact remaining LPG in kg and percentage, estimated remaining days, and all 3 hardware devices in one glance.',
    },
    {
      index: '02 / 05',
      kicker: 'BLE Sensor Guard',
      title: 'Gas Leakage Detection & Safety',
      description:
        'Continuous Bluetooth Gas Sensor monitoring detects kitchen LPG leaks early and classifies Low, Medium, or High severity.',
    },
    {
      index: '03 / 05',
      kicker: 'Hardware Interlock',
      title: 'Automatic Gas Cut-Off',
      description:
        'When a leak is detected, the sensor signals the Smart Gas Regulator to isolate supply automatically and confirm valve closure.',
    },
    {
      index: '04 / 05',
      kicker: 'Analytics & PDF',
      title: 'LPG Monitoring & Usage Tracking',
      description:
        'Track ON/OFF sessions, daily, weekly, monthly, and yearly consumption, INR cost estimates, and export detailed PDF reports.',
    },
    {
      index: '05 / 05',
      kicker: 'Predict & Book',
      title: 'Smart Notifications & Refill',
      description:
        'Get Push & SIM/GSM SMS alerts, smart empty-date predictions, and manual or optional user-authorized refill booking.',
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
        <div className="space-y-4 text-white">
          {/* Rounded Smart Dashboard Radial Dial */}
          <div className="flex flex-col items-center justify-center pt-1">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="#0891B2"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="314.16"
                  strokeDashoffset="103.67"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono-tech text-[28px] font-bold text-white leading-none">67%</span>
                <span className="font-mono-tech text-[11px] text-[#0891B2] font-semibold mt-1">
                  9.5 kg • 25d
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/12 pt-3 border-t border-white/12 text-[11px] text-white">
            <div className="flex items-center justify-center gap-1 px-1 min-w-0">
              <SculptedBluetoothEmblem className="w-4 h-4 shrink-0" />
              <span className="truncate font-semibold">Bluetooth</span>
            </div>
            <div className="flex items-center justify-center gap-1 px-1 min-w-0">
              <SculptedSignalEmblem className="w-4 h-4 shrink-0" />
              <span className="truncate font-semibold">GSM</span>
            </div>
            <div className="flex items-center justify-center gap-1 px-1 min-w-0">
              <SculptedWifiEmblem className="w-4 h-4 shrink-0" />
              <span className="truncate font-semibold">Internet</span>
            </div>
          </div>
        </div>
      );
    }
    if (step === 1) {
      return (
        <div className="space-y-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-b from-[#F8FAFC] to-[#E6EDF4] p-1.5 flex items-center justify-center shrink-0">
                <img src={bluetoothSensorImg} alt="Bluetooth Sensor" className="w-full h-full object-contain" />
              </div>
              <div className="min-w-0 text-left">
                <p className="font-display text-[14px] font-bold text-white truncate">Kitchen Gas Sensor</p>
                <p className="text-[11px] text-[#0891B2] font-semibold truncate">BLE Early Detection</p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="flex items-center justify-end gap-1">
                <SculptedAlertEmblem className="w-5 h-5 shrink-0" />
                <span className="font-mono-tech text-[17px] font-bold text-white">1450</span>
              </div>
              <p className="text-[11px] text-white/70">ppm reading</p>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/12 border-t border-white/12 pt-3 text-[11px] font-semibold text-center">
            <div className="flex items-center justify-center gap-1.5 px-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-white/80">Low</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 px-1">
              <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />
              <span className="text-white/80">Medium</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 px-1">
              <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
              <span className="text-[#0891B2] font-bold">High</span>
            </div>
          </div>
        </div>
      );
    }
    if (step === 2) {
      return (
        <div className="space-y-4 text-white">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex-1 min-w-0 bg-gradient-to-b from-[#F8FAFC] to-[#E6EDF4] rounded-xl p-2.5 flex flex-col items-center">
              <div className="w-full h-14 flex items-center justify-center mb-1">
                <img src={bluetoothSensorImg} alt="Bluetooth Sensor" className="h-11 w-11 object-contain" />
              </div>
              <p className="text-[11px] font-bold text-[#091220] truncate">Bluetooth Sensor</p>
            </div>
            <ArrowRight size={18} className="text-[#0891B2] animate-leakx-signal shrink-0" />
            <div className="flex-1 min-w-0 bg-gradient-to-b from-[#F8FAFC] to-[#E6EDF4] rounded-xl p-2.5 flex flex-col items-center">
              <div className="w-full h-14 flex items-center justify-center mb-1">
                <img src={smartRegulatorImg} alt="Smart Regulator" className="w-24 max-w-full h-auto max-h-13 object-contain" />
              </div>
              <p className="text-[11px] font-bold text-[#091220] truncate">Smart Regulator</p>
            </div>
          </div>
          <div className="border-t border-white/12 pt-3 flex items-center justify-center gap-2 text-[12px] font-semibold text-white">
            <SculptedShieldEmblem className="w-5 h-5 shrink-0" />
            <span className="truncate">Valve Closure Confirmed — Supply Isolated</span>
          </div>
        </div>
      );
    }
    if (step === 3) {
      const bars = [
        { label: 'M', h: 45 },
        { label: 'T', h: 70 },
        { label: 'W', h: 55 },
        { label: 'T', h: 92 },
        { label: 'F', h: 60 },
        { label: 'S', h: 75 },
        { label: 'S', h: 50 },
      ];
      return (
        <div className="space-y-3 text-white">
          <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-white/12">
            <span className="font-display text-[14px] font-bold text-white truncate">Weekly Burn &amp; Cost</span>
            <span className="font-mono-tech text-[12px] font-bold text-[#0891B2] shrink-0">Est. ₹24.16/day</span>
          </div>
          <div className="grid grid-cols-7 gap-2 items-end h-24 px-1 pt-2 border-b border-white/18">
            {bars.map((bar, i) => (
              <div key={i} className="h-full flex flex-col justify-end items-center">
                <div
                  className={`w-full rounded-t-[3px] ${i === 3 ? 'bg-[#0891B2]' : 'bg-white/28'}`}
                  style={{ height: `${bar.h}%` }}
                />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-mono-tech text-white/65">
            {bars.map((bar, i) => (
              <span key={i}>{bar.label}</span>
            ))}
          </div>
        </div>
      );
    }
    return (
      <div className="space-y-4 text-white">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/12">
          <div className="flex items-center gap-2.5 min-w-0">
            <SculptedBellEmblem className="w-7 h-7 shrink-0" />
            <span className="font-display text-[14px] font-bold text-white truncate">Smart Refill Alert</span>
          </div>
          <span className="font-mono-tech text-[12px] font-bold text-[#0891B2] shrink-0">
            ~25 Days Left
          </span>
        </div>
        <div className="space-y-2.5 text-left">
          <div className="flex items-center justify-between text-[11px] text-white/75">
            <span>Remaining Estimate</span>
            <span className="font-mono-tech font-bold text-white">67% (9.5 kg)</span>
          </div>
          <div className="w-full h-2 rounded-sm bg-white/14 overflow-hidden">
            <div className="w-2/3 h-full bg-[#0891B2]" />
          </div>
          <p className="text-[12px] text-white/80 leading-[1.5]">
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
      {/* Top Navigation Row */}
      <div className="flex justify-between items-center gap-2 pb-3 border-b border-[#091220]/10 shrink-0">
        <button
          type="button"
          onClick={() => {
            if (step > 0) handlePrev();
            else if (onBack) onBack();
          }}
          aria-label="Go back"
          className="lx-btn-secondary w-11 h-11 !rounded-xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
        >
          <ArrowLeft size={19} />
        </button>

        <div className="text-center min-w-0 px-1">
          <span className="font-mono-tech text-[11px] font-bold text-[#0891B2] block leading-tight">
            {currentSlide.index}
          </span>
          <span className="font-display text-[11px] font-semibold uppercase tracking-[0.06em] text-[#091220]/70 truncate block leading-tight mt-0.5">
            {currentSlide.kicker}
          </span>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="min-h-[44px] px-3 text-[13px] font-bold text-[#0891B2] hover:text-[#091220] shrink-0 cursor-pointer transition-colors"
        >
          Skip
        </button>
      </div>

      {/* Centered Editorial Stage + Copy */}
      <div className="flex-1 flex flex-col justify-center py-5">
        <div className="w-full min-h-[218px] rounded-2xl p-5 bg-[#08111E] border border-[#0891B2]/25 flex flex-col justify-center mb-6">
          <div className="h-[2px] w-10 bg-[#0891B2] mx-auto mb-4" aria-hidden="true" />
          {renderVisualDemo()}
        </div>

        <div className="text-center px-1">
          <h2 className="font-display text-[23px] font-bold text-[#091220] leading-[1.22] mb-2.5">
            {currentSlide.title}
          </h2>

          <p className="text-[13px] text-[#091220]/75 leading-[1.58] max-w-[310px] mx-auto">
            {currentSlide.description}
          </p>
        </div>
      </div>

      {/* Bottom Pagination & Controls */}
      <div className="space-y-4 pt-3 border-t border-[#091220]/10 shrink-0">
        <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="Onboarding slides">
          {slides.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={idx === step}
              aria-label={`Slide ${idx + 1}: ${s.title}`}
              onClick={() => setStep(idx)}
              className={`h-1 rounded-xs transition-all duration-200 cursor-pointer ${
                idx === step ? 'w-8 bg-[#0891B2]' : 'w-3 bg-[#091220]/18 hover:bg-[#091220]/35'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          {step > 0 && (
            <button
              type="button"
              onClick={handlePrev}
              className="lx-btn-secondary min-h-[48px] px-4 !rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1 cursor-pointer shrink-0"
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            className="lx-btn-primary flex-1 min-h-[48px] py-3 px-5 !rounded-xl text-[14px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="whitespace-nowrap">{step === slides.length - 1 ? 'Continue Setup' : 'Next Feature'}</span>
            <ArrowRight size={16} className="shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
