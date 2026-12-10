import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  AlertTriangle,
  Flame,
  Phone,
  User,
  Headphones,
  Navigation,
  Power,
  Volume2,
  VolumeX,
  X,
  BellRing,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';
import { audioAlert } from '../../utils/audioAlert';
import { leakxApi } from '../../utils/leakxApi';

interface EmergencyScreenProps {
  onBack: () => void;
  onShutoffValve: () => void;
}

export const EmergencyScreen: React.FC<EmergencyScreenProps> = ({
  onBack,
  onShutoffValve,
}) => {
  const [isGasLeaking, setIsGasLeaking] = useState(true);
  const [gasConcentration, setGasConcentration] = useState(2340);
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showCriticalLeakModal, setShowCriticalLeakModal] = useState(false);
  const [activeCallNotice, setActiveCallNotice] = useState<string | null>(null);

  const triggerHaptic = (pattern: number | number[]) => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {}
    }
  };

  const stopHaptic = () => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(0);
      } catch {}
    }
  };

  useEffect(() => {
    let vibeInterval: number | null = null;
    if (isAlarmActive) {
      if (!isMuted) {
        audioAlert.startAlarm();
      }
      triggerHaptic([200, 100, 200, 100, 350]);
      vibeInterval = window.setInterval(() => {
        triggerHaptic([150, 80, 150, 80, 300]);
      }, 1200);
    } else {
      audioAlert.stopAlarm();
      stopHaptic();
    }

    return () => {
      audioAlert.stopAlarm();
      stopHaptic();
      if (vibeInterval !== null) clearInterval(vibeInterval);
    };
  }, [isAlarmActive, isMuted]);

  const toggleSound = () => {
    triggerHaptic(50);
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioAlert.toggleMute(nextMuted);
    if (!nextMuted && !isAlarmActive) {
      setIsAlarmActive(true);
      audioAlert.startAlarm();
    }
  };

  const handleSosTrigger = () => {
    triggerHaptic([250, 70, 250, 70, 500, 100, 250, 70, 500]);
    setIsAlarmActive(true);
    setIsMuted(false);
    audioAlert.toggleMute(false);
    audioAlert.startAlarm();
    setShowCriticalLeakModal(true);
    leakxApi
      .logEmergency('SOS_TRIGGERED', `User triggered SOS alarm (Sensor reading: ${gasConcentration} ppm)`)
      .catch(() => {});
  };

  const handleStopAlarm = () => {
    stopHaptic();
    setIsAlarmActive(false);
    audioAlert.stopAlarm();
    setShowCriticalLeakModal(false);
  };

  const toggleLeakSimulation = () => {
    triggerHaptic(60);
    const newLeakState = !isGasLeaking;
    setIsGasLeaking(newLeakState);
    setGasConcentration(newLeakState ? 2340 : 42);
    if (!newLeakState) handleStopAlarm();
  };

  const handleActionCall = (label: string) => {
    triggerHaptic([80, 50, 120]);
    audioAlert.playBeep(920, 0.12);
    setActiveCallNotice(`Connecting to ${label}...`);
    leakxApi.logEmergency('EMERGENCY_ACTION', `User initiated: ${label}`).catch(() => {});
    setTimeout(() => setActiveCallNotice(null), 3000);
  };

  const handleRemoteValveOff = async () => {
    triggerHaptic([120, 60, 180]);
    setActiveCallNotice('Commanding Emergency Valve OFF...');
    try {
      await leakxApi.controlValve('EMERGENCY_OFF', 'EmergencyScreen');
      await leakxApi.logEmergency('REMOTE_VALVE_OFF', 'Emergency Remote Valve OFF executed');
      onShutoffValve();
      setActiveCallNotice('Emergency Valve Closure Confirmed!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Emergency shutoff command failed';
      setActiveCallNotice(`Cut-off error: ${msg}`);
    }
    setTimeout(() => setActiveCallNotice(null), 3500);
  };

  return (
    <div className="w-full h-full min-h-0 bg-[#EEF2F7] text-slate-900 flex flex-col select-none relative overflow-y-auto pb-8">
      {/* Glassmorphic Crimson Command Header */}
      <header className="relative bg-gradient-to-br from-[#7F1D1D] via-[#B91C1C] to-[#450A0A] px-4 pt-3.5 pb-5 text-white rounded-b-[28px] shadow-[0_14px_32px_-10px_rgba(153,27,27,0.55)] overflow-hidden shrink-0">
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-rose-400/20 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                audioAlert.stopAlarm();
                onBack();
              }}
              aria-label="Go back"
              className="surface-glass-dark min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center text-white cursor-pointer active:scale-95 transition-transform"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <AlertTriangle size={16} className="text-amber-300 shrink-0" />
                <h1 className="font-display text-base font-bold tracking-wide uppercase truncate">
                  Emergency SOS
                </h1>
              </div>
              <p className="text-[10px] text-rose-100/85 truncate">
                Priority safety &amp; valve isolation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={isMuted ? 'Unmute Siren Sound' : 'Mute Siren Sound'}
              className={`min-h-[38px] px-3 rounded-full text-[11px] font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                !isMuted && isAlarmActive
                  ? 'bg-white text-red-700 border-white shadow-lg animate-pulse'
                  : 'surface-glass-dark text-white border-white/25'
              }`}
            >
              {!isMuted && isAlarmActive ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span>{isAlarmActive ? (isMuted ? 'Muted' : 'Ringing') : 'Siren'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCriticalLeakModal(true)}
              className="surface-glass-dark min-h-[38px] px-3 rounded-full text-[11px] font-bold text-white cursor-pointer"
            >
              Alert
            </button>
          </div>
        </div>
      </header>

      <div className="px-4 pt-4 space-y-4 flex-1 flex flex-col">
        {/* Live Sensor Status Bar (Neumorphic + Glass) */}
        <button
          type="button"
          onClick={toggleLeakSimulation}
          className={`surface-neu w-full p-3.5 flex items-center justify-between gap-2 text-left cursor-pointer border ${
            isGasLeaking ? 'border-red-300/80' : 'border-emerald-300/80'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                isGasLeaking ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
              }`}
            >
              {isGasLeaking ? <ShieldAlert size={19} /> : <ShieldCheck size={19} />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className={`font-display text-xs font-bold ${isGasLeaking ? 'text-red-800' : 'text-emerald-800'}`}>
                  {isGasLeaking ? 'GAS LEAK ACTIVE' : 'SYSTEM AIR SAFE'}
                </span>
                <span className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-800 border border-slate-200">
                  {gasConcentration} ppm
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                {isGasLeaking ? 'Tap SOS orb below to trigger siren & alert' : 'Tap to toggle hardware test state'}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
              isGasLeaking ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {isGasLeaking ? 'Critical' : 'Normal'}
          </span>
        </button>

        {/* Claymorphic SOS Orb Centerpiece */}
        <div className="flex flex-col items-center justify-center py-3 text-center">
          <div className="surface-neu p-4 rounded-full">
            <button
              type="button"
              onClick={handleSosTrigger}
              aria-label="Trigger Emergency SOS"
              className={`surface-clay-dark relative w-40 h-40 rounded-full flex flex-col items-center justify-center cursor-pointer transition-transform duration-200 ${
                isAlarmActive
                  ? 'bg-gradient-to-b from-red-500 to-rose-700 ring-8 ring-red-400/45 animate-pulse'
                  : 'bg-gradient-to-b from-red-500 via-red-600 to-rose-700 hover:brightness-105'
              }`}
            >
              <Flame size={34} className="text-white mb-1 drop-shadow-sm" />
              <span className="font-display text-3xl font-extrabold text-white tracking-widest leading-none">
                SOS
              </span>
              <span className="font-mono-tech text-[10px] font-bold text-rose-100 mt-1.5 uppercase tracking-wider">
                {isAlarmActive ? 'ALARM RINGING' : 'TAP FOR HELP'}
              </span>
            </button>
          </div>

          <p className="text-xs font-semibold text-slate-700 mt-3">
            {isAlarmActive
              ? 'Warning siren active. Move away from the area immediately.'
              : 'Connectivity cannot guarantee emergency-service dispatch; call 101 directly if in danger.'}
          </p>

          {activeCallNotice && (
            <div className="mt-2.5 surface-glass-light px-4 py-2 rounded-full border border-red-300 text-red-800 text-xs font-bold shadow-sm">
              {activeCallNotice}
            </div>
          )}
        </div>

        {/* 6 Claymorphic Emergency Action Cards */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleActionCall('Fire Service (101)')}
            className="surface-clay bg-gradient-to-br from-rose-200 via-red-100 to-white min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Phone size={18} />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-red-950">Fire Service</p>
              <p className="font-mono-tech text-[10px] font-bold text-red-700">Dial 101</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleActionCall('Emergency Contact')}
            className="surface-clay bg-gradient-to-br from-amber-100 via-amber-50 to-white min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Phone size={18} />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-slate-900">Emergency</p>
              <p className="text-[10px] font-semibold text-amber-800">Primary contact</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleActionCall('Family Contact')}
            className="surface-clay bg-gradient-to-br from-sky-100 via-sky-50 to-white min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <User size={18} />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-slate-900">Family</p>
              <p className="text-[10px] font-semibold text-sky-800">Alert family</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleActionCall('Leakage Support (1800-LEAKX-01)')}
            className="surface-clay bg-gradient-to-br from-teal-100 via-teal-50 to-white min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Headphones size={18} />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-slate-900">Leak Support</p>
              <p className="text-[10px] font-semibold text-teal-800">24/7 helpline</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleActionCall('Service Location Share')}
            className="surface-clay bg-gradient-to-br from-emerald-100 via-emerald-50 to-white min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Navigation size={18} />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-slate-900">Location</p>
              <p className="text-[10px] font-semibold text-emerald-800">Share GPS</p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleRemoteValveOff}
            className="surface-clay-dark bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Power size={18} />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-white">Valve OFF</p>
              <p className="text-[10px] font-semibold text-cyan-300">Priority shutoff</p>
            </div>
          </button>
        </div>

        {/* Neumorphic Siren Controls */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={toggleSound}
            className="surface-neu min-h-[46px] px-3 text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {!isMuted && isAlarmActive ? <VolumeX size={15} /> : <Volume2 size={15} />}
            <span>{isMuted ? 'Unmute Siren' : 'Mute Siren'}</span>
          </button>

          <button
            type="button"
            onClick={handleStopAlarm}
            className="surface-neu min-h-[46px] px-3 text-xs font-bold text-red-700 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <X size={15} />
            <span>Stop Alarm</span>
          </button>
        </div>
      </div>

      {/* Glassmorphic Critical Gas Leak Modal */}
      {showCriticalLeakModal && (
        <div className="absolute inset-0 z-50 bg-[#050914]/92 backdrop-blur-lg text-white flex flex-col justify-between p-5 overflow-y-auto">
          <div className="flex flex-col items-center text-center mt-4">
            <div className="relative w-24 h-24 flex items-center justify-center mb-4">
              <div className="absolute inset-0 rounded-full bg-red-600/25 animate-ping" />
              <div className="surface-glass-dark w-20 h-20 rounded-full border-2 border-red-400 flex items-center justify-center shadow-[0_0_40px_rgba(239,68,68,0.75)]">
                <AlertTriangle size={40} className="text-red-300" />
              </div>
            </div>

            <span className="font-mono-tech text-[11px] font-bold text-red-400 uppercase tracking-widest">
              CRITICAL SAFETY ALERT
            </span>
            <h2 className="font-display text-2xl font-bold text-white tracking-tight mt-1">
              GAS LEAK DETECTED!
            </h2>
            <div className="mt-2.5 surface-glass-dark px-3.5 py-1.5 rounded-full text-xs text-rose-200">
              Kitchen • Bluetooth Gas Sensor
            </div>
          </div>

          <div className="surface-glass-dark rounded-3xl p-4 my-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">LPG CONCENTRATION</span>
              <span className="font-mono-tech text-red-300 font-bold text-sm">
                {gasConcentration.toLocaleString()} ppm
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden flex">
              <div className="w-1/3 h-full bg-emerald-500" />
              <div className="w-1/3 h-full bg-amber-500" />
              <div className="w-1/3 h-full bg-red-500" />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>Safe</span>
              <span>Caution</span>
              <span className="text-red-400 font-bold">Danger</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 justify-center mb-4">
            <span className="surface-glass-dark text-emerald-300 text-[11px] font-semibold px-3 py-1 rounded-full">
              Auto cut-off commanded
            </span>
            <span className="surface-glass-dark text-amber-300 text-[11px] font-semibold px-3 py-1 rounded-full">
              Move away &amp; ventilate
            </span>
            <span className="surface-glass-dark text-rose-300 text-[11px] font-semibold px-3 py-1 rounded-full">
              No flames or switches
            </span>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleRemoteValveOff}
              className="surface-clay-dark w-full min-h-[48px] bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <BellRing size={16} />
              <span>Confirm Remote Valve OFF</span>
            </button>

            <button
              type="button"
              onClick={handleStopAlarm}
              className="surface-glass-dark w-full min-h-[46px] rounded-2xl text-white font-semibold text-xs cursor-pointer"
            >
              Dismiss Siren (I am Safe)
            </button>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleActionCall('Fire Service (101)')}
                className="surface-glass-dark min-h-[44px] rounded-2xl text-slate-200 font-semibold text-xs cursor-pointer"
              >
                Call Fire (101)
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className="surface-glass-dark min-h-[44px] rounded-2xl text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isMuted ? <Volume2 size={14} /> : <VolumeX size={14} />}
                <span>{isMuted ? 'Unmute' : 'Silence'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
