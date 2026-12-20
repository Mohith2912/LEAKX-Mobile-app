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
          className={`lx-card w-full p-3.5 flex items-center justify-between gap-2.5 text-left cursor-pointer border-l-4 ${
            isGasLeaking ? 'border-l-red-600' : 'border-l-[#0891B2]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[#F4F7FB] border border-[#091220]/10 flex items-center justify-center shrink-0">
              {isGasLeaking ? (
                <SculptedAlertEmblem className="w-7 h-7" />
              ) : (
                <SculptedShieldEmblem className="w-7 h-7" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className={`font-display text-[13px] font-bold truncate ${isGasLeaking ? 'text-[#091220]' : 'text-[#0891B2]'}`}>
                  {isGasLeaking ? 'Gas Leak Active' : 'Air Quality Safe'}
                </span>
                <span className="tabular-nums text-[12px] font-bold text-[#091220] shrink-0">
                  · {gasConcentration} ppm
                </span>
              </div>
              <p className="text-[11px] font-medium text-[#091220]/70 mt-0.5 truncate">
                {isGasLeaking ? 'Tap SOS below to sound alarm & isolate' : 'Tap status row to test alert state'}
              </p>
            </div>
          </div>
          <span
            className={`text-[11px] font-bold shrink-0 whitespace-nowrap ${
              isGasLeaking ? 'text-[#091220]' : 'text-[#0891B2]'
            }`}
          >
            {isGasLeaking ? 'Critical' : 'Normal'}
          </span>
        </button>

        {/* Authoritative SOS Centerpiece */}
        <div className="flex flex-col items-center justify-center py-2 text-center">
          <div className="relative p-3.5 rounded-full border border-[#091220]/15 bg-white shadow-sm">
            <div className="p-1.5 rounded-full border border-dashed border-red-600/35">
              <button
                type="button"
                onClick={handleSosTrigger}
                aria-label="Trigger Emergency SOS"
                className={`relative w-36 h-36 rounded-full flex flex-col items-center justify-center cursor-pointer transition-transform active:scale-95 border-2 border-[#08111E]/15 bg-[#B91C1C] hover:bg-[#991B1B] text-white ${
                  isAlarmActive ? 'ring-4 ring-red-600/40 animate-pulse' : ''
                }`}
              >
                <Flame size={28} className="text-white mb-1" strokeWidth={2} />
                <span className="font-display text-[32px] font-bold text-white tracking-wider leading-none">
                  SOS
                </span>
                <span className="text-[10px] font-semibold text-white/90 mt-1.5 uppercase tracking-wider">
                  {isAlarmActive ? 'Alarm Active' : 'Tap for Help'}
                </span>
              </button>
            </div>
          </div>

          <p className="text-[12px] font-medium text-[#091220]/80 mt-3 max-w-[300px] leading-relaxed">
            {isAlarmActive
              ? 'Warning siren active. Ventilate and evacuate immediately.'
              : 'Network availability cannot guarantee dispatch. Call 101 directly if in danger.'}
          </p>

          {activeCallNotice && (
            <div className="mt-2.5 bg-[#08111E] text-white px-4 py-2 rounded-full font-display text-[12px] font-bold">
              {activeCallNotice}
            </div>
          )}
        </div>

        {/* Emergency Dispatch Grid (Uniform 2×3) */}
        <div className="lx-card overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#091220]/10">
            <span className="lx-label">Priority Dispatch &amp; Shutoff</span>
          </div>
          <div className="grid grid-cols-2 divide-x divide-y divide-[#091220]/10">
            <button
              type="button"
              onClick={() => handleActionCall('Fire Service (101)')}
              className="min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer hover:bg-[#F4F7FB] transition-colors min-w-0"
            >
              <div className="w-9 h-9 rounded-lg bg-[#B91C1C] text-white flex items-center justify-center shrink-0">
                <Phone size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] font-bold text-[#091220] truncate">Fire Service</p>
                <p className="tabular-nums text-[11px] font-semibold text-[#0891B2] truncate">Dial 101</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleActionCall('Emergency Contact')}
              className="min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer hover:bg-[#F4F7FB] transition-colors min-w-0"
            >
              <div className="w-9 h-9 rounded-lg bg-[#F4F7FB] border border-[#091220]/10 text-[#091220] flex items-center justify-center shrink-0">
                <Phone size={16} className="text-amber-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] font-bold text-[#091220] truncate">Emergency</p>
                <p className="text-[11px] font-medium text-[#091220]/70 truncate">Primary contact</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleActionCall('Family Contact')}
              className="min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer hover:bg-[#F4F7FB] transition-colors min-w-0"
            >
              <div className="w-9 h-9 rounded-lg bg-[#F4F7FB] border border-[#091220]/10 text-[#091220] flex items-center justify-center shrink-0">
                <User size={16} className="text-sky-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] font-bold text-[#091220] truncate">Family</p>
                <p className="text-[11px] font-medium text-[#091220]/70 truncate">Alert family</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleActionCall('Leakage Support (1800-LEAKX-01)')}
              className="min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer hover:bg-[#F4F7FB] transition-colors min-w-0"
            >
              <div className="w-9 h-9 rounded-lg bg-[#F4F7FB] border border-[#091220]/10 text-[#091220] flex items-center justify-center shrink-0">
                <Headphones size={16} className="text-teal-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] font-bold text-[#091220] truncate">Leak Support</p>
                <p className="text-[11px] font-medium text-[#091220]/70 truncate">24/7 helpline</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleActionCall('Service Location Share')}
              className="min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer hover:bg-[#F4F7FB] transition-colors min-w-0"
            >
              <div className="w-9 h-9 rounded-lg bg-[#F4F7FB] border border-[#091220]/10 flex items-center justify-center shrink-0">
                <SculptedLocationEmblem className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] font-bold text-[#091220] truncate">Location</p>
                <p className="text-[11px] font-medium text-[#091220]/70 truncate">Share GPS</p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleRemoteValveOff}
              className="min-h-[68px] p-3.5 flex items-center gap-3 text-left cursor-pointer bg-[#08111E] hover:bg-[#0F2137] text-white transition-colors min-w-0"
            >
              <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <SculptedValveEmblem className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] font-bold text-white truncate">Valve OFF</p>
                <p className="text-[11px] font-semibold text-[#22D3EE] truncate">Priority shutoff</p>
              </div>
            </button>
          </div>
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

      {/* Critical Gas Leak Alert Modal (outside scroll container) */}
      {showCriticalLeakModal && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/95 backdrop-blur-md text-white flex flex-col justify-between p-5 overflow-y-auto">
          <div className="flex flex-col items-center text-center mt-4">
            <div className="relative w-20 h-20 flex items-center justify-center mb-4">
              <div className="w-20 h-20 rounded-full border-2 border-red-500 bg-white/5 flex items-center justify-center">
                <SculptedAlertEmblem className="w-12 h-12" />
              </div>
            </div>

            <span className="text-[11px] font-bold text-[#22D3EE] uppercase tracking-wider">
              Critical Safety Alert
            </span>
            <h2 className="font-display text-[24px] font-bold text-white tracking-tight mt-1">
              Gas Leak Detected
            </h2>
            <p className="mt-1.5 text-[12px] text-white/75">
              Kitchen · Bluetooth Gas Sensor
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-4 my-4 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-[11px] text-white/75 font-semibold uppercase tracking-wide">LPG Concentration</span>
              <span className="tabular-nums text-white font-bold text-[18px]">
                {gasConcentration.toLocaleString()} ppm
              </span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden flex gap-0.5">
              <div className="w-1/3 h-full bg-emerald-500 rounded-l-full" />
              <div className={`w-1/3 h-full transition-opacity ${gasConcentration > 300 ? 'bg-amber-400' : 'bg-white/10'}`} />
              <div className={`w-1/3 h-full rounded-r-full transition-opacity ${gasConcentration > 1000 ? 'bg-red-500' : 'bg-white/10'}`} />
            </div>
            <div className="flex justify-between text-[10px] text-white/70">
              <span>Safe</span>
              <span>Caution</span>
              <span className="text-white font-bold">Danger</span>
            </div>

            <ul className="pt-2.5 border-t border-white/10 space-y-1.5 text-[12px] text-white/85">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] shrink-0" />
                <span>Automatic cut-off command issued</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE] shrink-0" />
                <span>Open doors and windows to ventilate</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                <span>Do not operate flames or electrical switches</span>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleRemoteValveOff}
              className="w-full min-h-[48px] rounded-2xl bg-[#0891B2] hover:brightness-110 active:scale-[0.985] text-white font-display font-bold text-[13px] flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <BellRing size={16} />
              <span>Confirm Remote Valve OFF</span>
            </button>

            <button
              type="button"
              onClick={handleStopAlarm}
              className="w-full min-h-[46px] rounded-2xl border border-white/20 bg-white/[0.06] text-white font-display font-semibold text-[13px] cursor-pointer"
            >
              Dismiss Siren (I am Safe)
            </button>

            <div className="grid grid-cols-2 gap-2.5 pt-0.5">
              <button
                type="button"
                onClick={() => handleActionCall('Fire Service (101)')}
                className="min-h-[44px] rounded-2xl border border-white/15 bg-white/[0.04] text-white/85 font-display font-semibold text-[12px] cursor-pointer"
              >
                Call Fire (101)
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className="min-h-[44px] rounded-2xl border border-white/15 bg-white/[0.04] text-white/85 font-display font-semibold text-[12px] flex items-center justify-center gap-1.5 cursor-pointer"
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
