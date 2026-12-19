import React, { useState, useEffect } from 'react';
import {
  Flame,
  Phone,
  User,
  Headphones,
  Volume2,
  VolumeX,
  X,
  BellRing,
} from 'lucide-react';
import { DeviceStatus } from '../../types';
import { audioAlert } from '../../utils/audioAlert';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';
import {
  SculptedAlertEmblem,
  SculptedLocationEmblem,
  SculptedShieldEmblem,
  SculptedValveEmblem,
} from '../common/BrandIcons';

interface EmergencyScreenProps {
  onBack: () => void;
  onShutoffValve: () => void;
  deviceState?: DeviceStatus;
}

export const EmergencyScreen: React.FC<EmergencyScreenProps> = ({
  onBack,
  onShutoffValve,
  deviceState,
}) => {
  const liveLeak =
    Boolean(deviceState?.sensor?.leakageDetected) ||
    deviceState?.sensor?.sensorState === 'Leak Detected';
  const livePpm = deviceState?.sensor?.ppmReading ?? 18;
  const [isGasLeaking, setIsGasLeaking] = useState<boolean>(liveLeak);
  const [gasConcentration, setGasConcentration] = useState<number>(liveLeak ? Math.max(livePpm, 450) : livePpm);
  const [isAlarmActive, setIsAlarmActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showCriticalLeakModal, setShowCriticalLeakModal] = useState(false);
  const [activeCallNotice, setActiveCallNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!deviceState?.sensor) return;
    const active =
      Boolean(deviceState.sensor.leakageDetected) ||
      deviceState.sensor.sensorState === 'Leak Detected';
    setIsGasLeaking(active);
    if (typeof deviceState.sensor.ppmReading === 'number') {
      setGasConcentration(deviceState.sensor.ppmReading);
    }
  }, [deviceState?.sensor?.leakageDetected, deviceState?.sensor?.sensorState, deviceState?.sensor?.ppmReading]);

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
    <div className="lx-page w-full h-full min-h-0 flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        variant="danger"
        title="Emergency SOS"
        subtitle="Priority safety & valve isolation"
        onBack={() => {
          audioAlert.stopAlarm();
          onBack();
        }}
        rightSlot={
          <>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={isMuted ? 'Unmute Siren Sound' : 'Mute Siren Sound'}
              className={`min-h-[38px] px-3 rounded-2xl font-display text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                !isMuted && isAlarmActive
                  ? 'bg-white text-[#091220] shadow-lg animate-pulse'
                  : 'lx-header-btn'
              }`}
            >
              {!isMuted && isAlarmActive ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span>{isAlarmActive ? (isMuted ? 'Muted' : 'Ringing') : 'Siren'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCriticalLeakModal(true)}
              className="lx-header-btn min-h-[38px] px-3 rounded-2xl font-display text-[11px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
            >
              Alert
            </button>
          </>
        }
      />

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-4 pt-4 pb-8 space-y-4 flex flex-col">
        {/* Live Sensor Status Bar */}
        <button
          type="button"
          onClick={toggleLeakSimulation}
          className={`lx-card w-full p-3.5 flex items-center justify-between gap-2 text-left cursor-pointer border ${
            isGasLeaking ? 'border-[#091220]/20' : 'border-[#0891B2]/35'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-sm flex items-center justify-center shrink-0">
              {isGasLeaking ? (
                <SculptedAlertEmblem className="w-8 h-8" />
              ) : (
                <SculptedShieldEmblem className="w-8 h-8" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`font-display text-[13px] font-bold ${isGasLeaking ? 'text-[#091220]' : 'text-[#0891B2]'}`}>
                  {isGasLeaking ? 'GAS LEAK ACTIVE' : 'SYSTEM AIR SAFE'}
                </span>
                <span className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#091220] border border-[#091220]/20 shrink-0">
                  {gasConcentration} ppm
                </span>
              </div>
              <p className="text-[12px] font-medium text-[#091220] mt-0.5 truncate">
                {isGasLeaking ? 'Tap SOS orb below to trigger siren & alert' : 'Tap to toggle hardware test state'}
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full font-display text-[10px] font-bold shrink-0 whitespace-nowrap ${
              isGasLeaking ? 'lx-badge-neutral' : 'bg-[#0891B2]/10 text-[#0891B2]'
            }`}
          >
            {isGasLeaking ? 'Critical' : 'Normal'}
          </span>
        </button>

        {/* SOS Centerpiece */}
        <div className="flex flex-col items-center justify-center py-3 text-center">
          <div className="p-3 rounded-full bg-red-500/15 border border-red-500/30">
            <button
              type="button"
              onClick={handleSosTrigger}
              aria-label="Trigger Emergency SOS"
              className={`surface-bento-dark relative w-40 h-40 !rounded-full flex flex-col items-center justify-center cursor-pointer transition-transform duration-200 border border-red-400/50 ${
                isAlarmActive
                  ? 'bg-gradient-to-b from-red-500 via-red-600 to-rose-700 ring-8 ring-red-500/35 animate-pulse shadow-[0_14px_34px_rgba(220,38,38,0.45)]'
                  : 'bg-gradient-to-b from-red-500 via-red-600 to-rose-700 hover:brightness-105 shadow-[0_14px_30px_rgba(220,38,38,0.35)]'
              }`}
            >
              <Flame size={34} className="text-amber-200 mb-1 drop-shadow-sm" />
              <span className="font-display text-3xl font-extrabold text-white tracking-wider leading-none">
                SOS
              </span>
              <span className="font-mono-tech text-[10px] font-bold text-white/90 mt-1.5 uppercase tracking-wider">
                {isAlarmActive ? 'ALARM RINGING' : 'TAP FOR HELP'}
              </span>
            </button>
          </div>

          <p className="text-[12px] font-medium text-[#091220] mt-3">
            {isAlarmActive
              ? 'Warning siren active. Move away from the area immediately.'
              : 'Connectivity cannot guarantee emergency-service dispatch; call 101 directly if in danger.'}
          </p>

          {activeCallNotice && (
            <div className="mt-2.5 lx-card px-4 py-2 rounded-full border border-[#091220]/20 text-[#091220] font-display text-xs font-bold">
              {activeCallNotice}
            </div>
          )}
        </div>

        {/* 6 Bento Glass Emergency Action Cards */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleActionCall('Fire Service (101)')}
            className="surface-bento min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer min-w-0"
          >
            <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Phone size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[13px] font-bold text-[#091220] truncate">Fire Service</p>
              <p className="font-mono-tech text-[11px] font-semibold text-[#0891B2] truncate">Dial 101</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleActionCall('Emergency Contact')}
            className="surface-bento min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer min-w-0"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Phone size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[13px] font-bold text-[#091220] truncate">Emergency</p>
              <p className="text-[11px] font-medium text-[#091220]/70 truncate">Primary contact</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleActionCall('Family Contact')}
            className="surface-bento min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer min-w-0"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <User size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[13px] font-bold text-[#091220] truncate">Family</p>
              <p className="text-[11px] font-medium text-[#091220]/70 truncate">Alert family</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleActionCall('Leakage Support (1800-LEAKX-01)')}
            className="surface-bento min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer min-w-0"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Headphones size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[13px] font-bold text-[#091220] truncate">Leak Support</p>
              <p className="text-[11px] font-medium text-[#091220]/70 truncate">24/7 helpline</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleActionCall('Service Location Share')}
            className="surface-bento min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer min-w-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 flex items-center justify-center shrink-0 shadow-sm">
              <SculptedLocationEmblem className="w-8 h-8" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[13px] font-bold text-[#091220] truncate">Location</p>
              <p className="text-[11px] font-medium text-[#091220]/70 truncate">Share GPS</p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleRemoteValveOff}
            className="surface-bento-dark bg-gradient-to-br from-[#08111E] to-[#112640] text-white min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer min-w-0"
          >
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 shadow-sm">
              <SculptedValveEmblem className="w-8 h-8" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[13px] font-bold text-white truncate">Valve OFF</p>
              <p className="text-[11px] font-semibold text-[#0891B2] truncate">Priority shutoff</p>
            </div>
          </button>
        </div>

        {/* Siren Controls */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={toggleSound}
            className="lx-btn-secondary min-h-[46px] px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {!isMuted && isAlarmActive ? <VolumeX size={15} /> : <Volume2 size={15} />}
            <span>{isMuted ? 'Unmute Siren' : 'Mute Siren'}</span>
          </button>

          <button
            type="button"
            onClick={handleStopAlarm}
            className="lx-btn-secondary min-h-[46px] px-3 text-xs text-[#091220] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <X size={15} />
            <span>Stop Alarm</span>
          </button>
        </div>
      </div>

      {/* Glassmorphic Critical Gas Leak Modal (outside scroll container) */}
      {showCriticalLeakModal && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/95 backdrop-blur-lg text-white flex flex-col justify-between p-5 overflow-y-auto">
          <div className="flex flex-col items-center text-center mt-4">
            <div className="relative w-24 h-24 flex items-center justify-center mb-4">
              <div className="absolute inset-0 rounded-full bg-red-500/35 animate-ping" />
              <div className="surface-glass-dark w-20 h-20 rounded-full border-2 border-red-400 flex items-center justify-center shadow-[0_0_32px_rgba(239,68,68,0.45)]">
                <SculptedAlertEmblem className="w-14 h-14" />
              </div>
            </div>

            <span className="font-mono-tech text-[11px] font-bold text-[#0891B2] uppercase tracking-wider">
              CRITICAL SAFETY ALERT
            </span>
            <h2 className="font-display text-2xl font-bold text-white tracking-tight mt-1">
              GAS LEAK DETECTED!
            </h2>
            <div className="mt-2.5 surface-glass-dark px-3.5 py-1.5 rounded-full text-xs text-white">
              Kitchen • Bluetooth Gas Sensor
            </div>
          </div>

          <div className="surface-glass-dark rounded-3xl p-4 my-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/75 font-medium">LPG CONCENTRATION</span>
              <span className="font-mono-tech text-white font-bold text-sm">
                {gasConcentration.toLocaleString()} ppm
              </span>
            </div>
            <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden flex gap-0.5">
              <div className="w-1/3 h-full bg-emerald-500 rounded-l-full" />
              <div className={`w-1/3 h-full transition-opacity ${gasConcentration > 300 ? 'bg-amber-400' : 'bg-white/10'}`} />
              <div className={`w-1/3 h-full rounded-r-full transition-opacity ${gasConcentration > 1000 ? 'bg-red-500' : 'bg-white/10'}`} />
            </div>
            <div className="flex justify-between text-[10px] text-white/75">
              <span>Safe</span>
              <span>Caution</span>
              <span className="text-white font-bold">Danger</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 justify-center mb-4">
            <span className="surface-glass-dark text-[#0891B2] text-[11px] font-semibold px-3 py-1 rounded-full">
              Auto cut-off commanded
            </span>
            <span className="surface-glass-dark text-[#0891B2] text-[11px] font-semibold px-3 py-1 rounded-full">
              Move away &amp; ventilate
            </span>
            <span className="surface-glass-dark text-white text-[11px] font-semibold px-3 py-1 rounded-full">
              No flames or switches
            </span>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleRemoteValveOff}
              className="w-full min-h-[48px] rounded-full bg-[#0891B2] hover:brightness-110 active:scale-[0.985] text-white font-display font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-[0_10px_24px_-6px_rgba(8,145,178,0.45)]"
            >
              <BellRing size={16} />
              <span>Confirm Remote Valve OFF</span>
            </button>

            <button
              type="button"
              onClick={handleStopAlarm}
              className="surface-glass-dark w-full min-h-[46px] rounded-2xl text-white font-display font-semibold text-xs cursor-pointer"
            >
              Dismiss Siren (I am Safe)
            </button>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleActionCall('Fire Service (101)')}
                className="surface-glass-dark min-h-[44px] rounded-2xl text-white/75 font-display font-semibold text-xs cursor-pointer"
              >
                Call Fire (101)
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className="surface-glass-dark min-h-[44px] rounded-2xl text-white/75 font-display font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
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
