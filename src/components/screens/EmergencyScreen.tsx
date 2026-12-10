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
  // Gas leak detection state & alarm state
  const [isGasLeaking, setIsGasLeaking] = useState(true);
  const [gasConcentration, setGasConcentration] = useState(2340);
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showCriticalLeakModal, setShowCriticalLeakModal] = useState(false);
  const [activeCallNotice, setActiveCallNotice] = useState<string | null>(null);

  // Haptic feedback utility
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

  // Sync sound & haptic vibration with isAlarmActive and isMuted state
  useEffect(() => {
    let vibeInterval: number | null = null;

    if (isAlarmActive) {
      if (!isMuted) {
        audioAlert.startAlarm();
      }
      // Urgent repeating tactile vibration bursts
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
      if (vibeInterval !== null) {
        clearInterval(vibeInterval);
      }
    };
  }, [isAlarmActive, isMuted]);

  const toggleSound = () => {
    triggerHaptic(50);
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioAlert.toggleMute(nextMuted);
    if (!nextMuted && !isAlarmActive) {
      // User manually activated siren
      setIsAlarmActive(true);
      audioAlert.startAlarm();
    }
  };

  // Trigger alarm when gas is leaking AND user taps SOS button
  const handleSosTrigger = () => {
    // Strong urgent SOS haptic pattern: Dot-Dot-Dash emergency sequence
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
    if (!newLeakState) {
      handleStopAlarm();
    }
  };

  const handleActionCall = (label: string) => {
    triggerHaptic([80, 50, 120]);
    audioAlert.playBeep(920, 0.12);
    setActiveCallNotice(`Calling ${label}...`);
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
    <div className="w-full h-full bg-[#f8fafc] text-slate-800 flex flex-col select-none relative overflow-y-auto pb-8">
      {/* Red Top Header Banner (Page 151-161) */}
      <div className="w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-600 px-5 pt-3 pb-4 text-white shadow-md flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              audioAlert.stopAlarm();
              onBack();
            }}
            className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex items-center space-x-2">
            <AlertTriangle size={18} className="text-white fill-white/20" />
            <h1 className="text-base font-bold tracking-wider uppercase text-white">
              Emergency
            </h1>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Audio Mute/Unmute Quick Toggle */}
          <button
            onClick={toggleSound}
            aria-label={isMuted ? 'Unmute Siren Sound' : 'Mute Siren Sound'}
            className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center space-x-1.5 border transition-all cursor-pointer ${
              !isMuted && isAlarmActive
                ? 'bg-white text-red-600 border-white shadow-[0_0_12px_rgba(255,255,255,0.6)] animate-pulse'
                : 'bg-white/20 text-white border-white/30'
            }`}
          >
            {!isMuted && isAlarmActive ? <Volume2 size={14} className="animate-bounce" /> : <VolumeX size={14} />}
            <span>{isAlarmActive ? (isMuted ? 'Muted' : 'Siren Ringing') : 'Siren Standby'}</span>
          </button>

          <button
            onClick={() => setShowCriticalLeakModal(true)}
            className="text-[10px] bg-white/20 hover:bg-white/30 text-white font-semibold px-2.5 py-1 rounded-full border border-white/30 cursor-pointer"
          >
            View Alert
          </button>
        </div>
      </div>

      {/* Live Gas Leak Status Bar */}
      <div className="mx-4 mt-3">
        <div
          onClick={toggleLeakSimulation}
          className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between shadow-sm ${
            isGasLeaking
              ? 'bg-red-500/10 border-red-400 text-red-700'
              : 'bg-emerald-500/10 border-emerald-400 text-emerald-700'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <span
              className={`w-3 h-3 rounded-full flex items-center justify-center ${
                isGasLeaking ? 'bg-red-500 animate-ping' : 'bg-emerald-500'
              }`}
            />
            <div>
              <div className="text-xs font-bold flex items-center space-x-1.5">
                <span>{isGasLeaking ? '⚠️ GAS LEAK ACTIVE' : '✓ SYSTEM AIR SAFE'}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/70 border border-current">
                  {gasConcentration} ppm
                </span>
              </div>
              <p className="text-[10px] opacity-80 mt-0.5">
                {isGasLeaking
                  ? 'Tap the SOS button below to ring siren alarm'
                  : 'Tap to simulate gas leak condition'}
              </p>
            </div>
          </div>

          <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-white shadow-xs border border-current">
            {isGasLeaking ? 'Leak Alert' : 'Normal'}
          </span>
        </div>
      </div>

      {/* Main SOS Button Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center my-1">
        {/* Glowing Red Circular SOS Button */}
        <button
          onClick={handleSosTrigger}
          className={`relative w-44 h-44 rounded-full flex flex-col items-center justify-center shadow-2xl active:scale-95 transition-transform duration-300 cursor-pointer ${
            isAlarmActive
              ? 'bg-gradient-to-b from-red-500 to-rose-700 animate-pulse ring-8 ring-red-400/40 shadow-[0_0_50px_rgba(239,68,68,0.7)]'
              : isGasLeaking
              ? 'bg-gradient-to-b from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 shadow-[0_12px_32px_rgba(225,29,72,0.45)] animate-pulse'
              : 'bg-gradient-to-b from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 shadow-[0_12px_32px_rgba(225,29,72,0.45)]'
          }`}
        >
          {/* Flame Icon */}
          <Flame size={36} className="text-white mb-1 drop-shadow-sm" />
          <span className="text-3xl font-black text-white tracking-widest leading-none">
            SOS
          </span>
          {isAlarmActive && (
            <span className="text-[10px] font-bold text-yellow-200 mt-1 uppercase tracking-wider animate-bounce">
              ALARM RINGING
            </span>
          )}
        </button>

        <p className="text-xs font-semibold text-slate-700 mt-5 tracking-tight">
          {isAlarmActive
            ? '🚨 Warning Siren Ringing! Contacts alerted.'
            : isGasLeaking
            ? '🔥 Gas leak detected! Tap SOS to sound warning siren'
            : 'Tap SOS to alert all emergency contacts'}
        </p>

        {activeCallNotice && (
          <div className="mt-3 bg-red-100 border border-red-300 text-red-700 text-xs px-4 py-2 rounded-xl animate-fade-in font-medium">
            {activeCallNotice}
          </div>
        )}

        {/* 6 Quick Action Cards (Page 151) */}
        <div className="w-full grid grid-cols-2 gap-3 mt-6">
          {/* 1. Fire Service (101) */}
          <button
            onClick={() => handleActionCall('Fire Service (101)')}
            className="min-h-[56px] py-3 px-4 rounded-2xl bg-red-500 hover:bg-red-600 text-white flex flex-col items-center justify-center space-y-1 shadow-sm active:scale-98 transition-all cursor-pointer"
          >
            <Phone size={18} />
            <span className="text-xs font-bold">Fire Service (101)</span>
          </button>

          {/* 2. Emergency Contact */}
          <button
            onClick={() => handleActionCall('Emergency Contact')}
            className="min-h-[56px] py-3 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white flex flex-col items-center justify-center space-y-1 shadow-sm active:scale-98 transition-all cursor-pointer"
          >
            <Phone size={18} />
            <span className="text-xs font-bold">Emergency Contact</span>
          </button>

          {/* 3. Family Contact */}
          <button
            onClick={() => handleActionCall('Family Contact')}
            className="min-h-[56px] py-3 px-4 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white flex flex-col items-center justify-center space-y-1 shadow-sm active:scale-98 transition-all cursor-pointer"
          >
            <User size={18} />
            <span className="text-xs font-bold">Family Contact</span>
          </button>

          {/* 4. Leakage Support */}
          <button
            onClick={() => handleActionCall('Leakage Support (1800-LEAKX-01)')}
            className="min-h-[56px] py-3 px-4 rounded-2xl bg-teal-500 hover:bg-teal-600 text-white flex flex-col items-center justify-center space-y-1 shadow-sm active:scale-98 transition-all cursor-pointer"
          >
            <Headphones size={18} />
            <span className="text-xs font-bold">Leakage Support</span>
          </button>

          {/* 5. Service Location */}
          <button
            onClick={() => handleActionCall('Service Location Share')}
            className="min-h-[56px] py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white flex flex-col items-center justify-center space-y-1 shadow-sm active:scale-98 transition-all cursor-pointer"
          >
            <Navigation size={18} />
            <span className="text-xs font-bold">Service Location</span>
          </button>

          {/* 6. Remote Valve OFF */}
          <button
            onClick={handleRemoteValveOff}
            className="min-h-[56px] py-3 px-4 rounded-2xl bg-[#1e293b] hover:bg-[#0f172a] text-white flex flex-col items-center justify-center space-y-1 shadow-sm active:scale-98 transition-all cursor-pointer"
          >
            <Power size={18} />
            <span className="text-xs font-bold">Remote Valve OFF</span>
          </button>
        </div>

        {/* Bottom Alarm Control Buttons (Page 151) */}
        <div className="w-full space-y-2.5 mt-5">
          <button
            onClick={toggleSound}
            className={`w-full py-2.5 px-4 rounded-2xl border font-semibold text-xs flex items-center justify-center space-x-2 active:scale-98 transition-all cursor-pointer ${
              !isMuted && isAlarmActive
                ? 'border-red-500 bg-red-50 text-red-600 shadow-sm'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {!isMuted && isAlarmActive ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <span>{isMuted ? 'Unmute Warning Siren' : 'Mute Warning Siren'}</span>
          </button>

          <button
            onClick={handleStopAlarm}
            className="w-full py-2.5 px-4 rounded-2xl border border-red-300 bg-white hover:bg-red-50 text-red-600 font-semibold text-xs flex items-center justify-center space-x-2 active:scale-98 transition-all cursor-pointer"
          >
            <X size={16} />
            <span>Stop Alarm & Sound</span>
          </button>
        </div>
      </div>

      {/* CRITICAL GAS LEAK ALERT MODAL (Exact match for PDF Page 239) */}
      {showCriticalLeakModal && (
        <div className="absolute inset-0 z-50 bg-[#090d16]/95 backdrop-blur-md text-white flex flex-col justify-between p-6 overflow-y-auto animate-fade-in">
          {/* Top Warning Icon in Glowing Red Ring */}
          <div className="flex flex-col items-center text-center mt-6">
            <div className="relative w-28 h-28 flex items-center justify-center mb-4">
              <div className="absolute inset-0 rounded-full bg-red-600/20 animate-ping" />
              <div className="w-24 h-24 rounded-full bg-red-600/30 border-2 border-red-500 flex items-center justify-center text-white shadow-[0_0_40px_rgba(239,68,68,0.8)]">
                <AlertTriangle size={48} className="text-white fill-white/20 animate-pulse" />
              </div>
            </div>

            <span className="text-[11px] font-bold text-red-400 uppercase tracking-widest flex items-center space-x-1">
              <span>⚠</span>
              <span>Critical Alert</span>
            </span>

            <h2 className="text-2xl font-black text-white tracking-tight mt-1">
              GAS LEAK DETECTED!
            </h2>

            {/* Location Tag */}
            <div className="mt-3 bg-red-950/60 border border-red-500/40 text-red-300 text-xs px-3.5 py-1.5 rounded-full">
              📍 Kitchen • Near Regulator • Zone A
            </div>
          </div>

          {/* LPG Concentration Gauge Card */}
          <div className="w-full bg-[#111827] border border-red-900/60 rounded-2xl p-4 my-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">LPG CONCENTRATION</span>
              <span className="text-red-400 font-mono font-bold text-sm">
                2,340 ppm
              </span>
            </div>

            {/* Bar Safe - Caution - Danger */}
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden flex">
              <div className="w-1/3 h-full bg-emerald-500" />
              <div className="w-1/3 h-full bg-amber-500" />
              <div className="w-1/3 h-full bg-red-600" />
            </div>

            <div className="flex justify-between text-[9px] text-slate-500 pt-0.5">
              <span>Safe</span>
              <span>Caution</span>
              <span className="text-red-400 font-bold">DANGER ◀</span>
            </div>
          </div>

          {/* Status Chips */}
          <div className="flex flex-wrap gap-2 justify-center mb-4">
            <span className="bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] font-semibold px-2.5 py-1 rounded-lg">
              ✓ Auto-shutoff triggered
            </span>
            <span className="bg-amber-950/60 border border-amber-500/40 text-amber-300 text-[10px] font-semibold px-2.5 py-1 rounded-lg">
              ⚠ Ventilate area
            </span>
            <span className="bg-red-950/60 border border-red-500/40 text-red-300 text-[10px] font-semibold px-2.5 py-1 rounded-lg">
              ⚠ No open flames
            </span>
          </div>

          {/* Action Buttons (Page 239) */}
          <div className="space-y-2.5">
            <button
              onClick={() => handleActionCall('Emergency SOS')}
              className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg active:scale-98 transition-all cursor-pointer"
            >
              <BellRing size={16} />
              <span>Emergency SOS</span>
            </button>

            <button
              onClick={() => {
                handleStopAlarm();
              }}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-xs active:scale-98 transition-all cursor-pointer"
            >
              ✓ I am safe (Stop Alarm)
            </button>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => handleActionCall('Gas Agency')}
                className="py-2.5 px-3 rounded-xl bg-[#1e293b] border border-slate-700 text-slate-300 font-semibold text-[11px] hover:text-white cursor-pointer"
              >
                Call Gas Agency
              </button>
              <button
                onClick={() => {
                  toggleSound();
                }}
                className="py-2.5 px-3 rounded-xl bg-[#1e293b] border border-slate-700 text-slate-300 font-semibold text-[11px] hover:text-white flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                {isMuted ? <Volume2 size={13} /> : <VolumeX size={13} />}
                <span>{isMuted ? 'Unmute' : 'Silence Siren'}</span>
              </button>
            </div>
          </div>

          <div className="text-center text-[10px] text-slate-500 font-mono mt-3">
            DETECTED • AUG 6, 2026 • 02:34:17 AM
          </div>
        </div>
      )}
    </div>
  );
};
