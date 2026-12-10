import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Moon,
  Sun,
  RotateCw,
  Clock,
  Sparkles,
  IndianRupee,
  CheckCircle2,
  Check,
  ShieldAlert,
} from 'lucide-react';
import { leakxApi } from '../../utils/leakxApi';

const nightUsageHistory = [
  { date: 'Last Night', time: '9:00 PM – 6:00 AM', usage: '0.00 kg', status: 'Valve Isolated' },
  { date: 'Yesterday', time: '9:00 PM – 6:00 AM', usage: '0.00 kg', status: 'Valve Isolated' },
  { date: '2 Days Ago', time: '9:00 PM – 6:00 AM', usage: '0.00 kg', status: 'Valve Isolated' },
];

interface NightModeScreenProps {
  onBack: () => void;
  isNightModeEnabled: boolean;
  onToggleNightMode: (enabled: boolean) => void;
  startTime: string;
  endTime: string;
  onUpdateTimes: (start: string, end: string) => void;
}

export const NightModeScreen: React.FC<NightModeScreenProps> = ({
  onBack,
  isNightModeEnabled,
  onToggleNightMode,
  startTime,
  endTime,
  onUpdateTimes,
}) => {
  // Modal / sub-view states for editing schedule
  const [editingTarget, setEditingTarget] = useState<'start' | 'end' | null>(null);
  const [selectedHour, setSelectedHour] = useState<number>(9);
  const [selectedMinute, setSelectedMinute] = useState<number>(0);
  const [selectedPeriod, setSelectedPeriod] = useState<'AM' | 'PM'>('PM');
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [restoreFeedback, setRestoreFeedback] = useState<string | null>(null);

  useEffect(() => {
    leakxApi
      .getNightMode()
      .then((res) => {
        onToggleNightMode(res.enabled);
        onUpdateTimes(res.startTime || '9:00 PM', res.endTime || '6:00 AM');
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startPresets = ['8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM'];
  const endPresets = ['5:00 AM', '6:00 AM', '7:00 AM', '8:00 AM'];

  const parseTimeString = (timeStr: string) => {
    const parts = timeStr.trim().split(' ');
    const period = parts[1]?.toUpperCase() === 'AM' ? 'AM' : 'PM';
    const timeParts = parts[0]?.split(':') || ['10', '00'];
    const hour = parseInt(timeParts[0], 10) || 10;
    const min = parseInt(timeParts[1], 10) || 0;
    return { hour, min, period: period as 'AM' | 'PM' };
  };

  const openTimePicker = (target: 'start' | 'end') => {
    setEditingTarget(target);
    const parsed = parseTimeString(target === 'start' ? startTime : endTime);
    setSelectedHour(parsed.hour);
    setSelectedMinute(parsed.min);
    setSelectedPeriod(parsed.period);
  };

  const handleSelectPreset = (timeStr: string) => {
    const parsed = parseTimeString(timeStr);
    setSelectedHour(parsed.hour);
    setSelectedMinute(parsed.min);
    setSelectedPeriod(parsed.period);
  };

  const formatCurrentTime = () => {
    const minStr = selectedMinute < 10 ? `0${selectedMinute}` : `${selectedMinute}`;
    return `${selectedHour}:${minStr} ${selectedPeriod}`;
  };

  const handleHourStep = (delta: number) => {
    let nextHour = selectedHour + delta;
    if (nextHour > 12) nextHour = 1;
    if (nextHour < 1) nextHour = 12;
    setSelectedHour(nextHour);
  };

  const handleMinuteStep = (delta: number) => {
    let nextMin = selectedMinute + delta;
    if (nextMin >= 60) nextMin = 0;
    if (nextMin < 0) nextMin = 55;
    setSelectedMinute(nextMin);
  };

  const handleSaveTime = async () => {
    const newTime = formatCurrentTime();
    const nextStart = editingTarget === 'start' ? newTime : startTime;
    const nextEnd = editingTarget === 'end' ? newTime : endTime;
    onUpdateTimes(nextStart, nextEnd);
    try {
      await leakxApi.updateNightMode({ startTime: nextStart, endTime: nextEnd });
      setEditingTarget(null);
      setShowSuccessToast(true);
      setTimeout(() => {
        setShowSuccessToast(false);
      }, 2000);
    } catch (err) {
      setEditingTarget(null);
      setRestoreFeedback(
        err instanceof Error ? err.message : 'Unable to sync schedule to server (saved locally).'
      );
      setTimeout(() => setRestoreFeedback(null), 3500);
    }
  };

  const handleToggleEnabled = async (enabled: boolean) => {
    onToggleNightMode(enabled);
    try {
      await leakxApi.updateNightMode({ enabled });
    } catch (err) {
      setRestoreFeedback(
        err instanceof Error ? err.message : 'Unable to sync Night Mode toggle (saved locally).'
      );
      setTimeout(() => setRestoreFeedback(null), 3500);
    }
  };

  const handleManualRestoreGas = async () => {
    setRestoreFeedback('Running safety check before restoring gas...');
    try {
      await leakxApi.controlValve('GAS_ON', 'NightModeUserAuth');
      setRestoreFeedback('Safety check passed. Gas valve restored ON by user authorization.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gas restoration blocked by safety interlock';
      setRestoreFeedback(`Blocked: ${msg}`);
    }
    setTimeout(() => setRestoreFeedback(null), 3500);
  };

  const prevHour = selectedHour === 1 ? 12 : selectedHour - 1;
  const nextHour = selectedHour === 12 ? 1 : selectedHour + 1;
  const prevMinute = (selectedMinute - 5 + 60) % 60;
  const nextMinute = (selectedMinute + 5) % 60;

  // ==============================================================
  // FULL SCREEN "SET START TIME" / "SET END TIME" VIEW
  // ==============================================================
  if (editingTarget) {
    const isStart = editingTarget === 'start';
    const currentTimeFormatted = formatCurrentTime();
    const presets = isStart ? startPresets : endPresets;

    return (
      <div className={`w-full h-full min-h-0 flex flex-col justify-between select-none overflow-y-auto p-5 pb-8 relative no-scrollbar transition-colors duration-300 ${
        isNightModeEnabled ? 'bg-[#0b0f19] text-white' : 'bg-[#f3f5f8] text-slate-800'
      }`}>
        {/* Top Header */}
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <button
              onClick={() => setEditingTarget(null)}
              aria-label="Back to Night Mode"
              className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition shadow-xs shrink-0 ${
                isNightModeEnabled
                  ? 'bg-white/10 hover:bg-white/15 text-white'
                  : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200'
              }`}
            >
              <ChevronLeft size={22} className="stroke-[2.5]" />
            </button>
            <div className="flex items-center space-x-2 min-w-0">
              <Moon size={18} className="text-[#a855f7] fill-[#a855f7]/40 shrink-0" />
              <h1 className={`text-base font-bold tracking-tight truncate ${isNightModeEnabled ? 'text-white' : 'text-slate-900'}`}>
                {isStart ? 'Set Start Time' : 'Set End Time'}
              </h1>
            </div>
          </div>

          <p className={`text-xs text-center mt-3 mb-5 font-normal ${isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'}`}>
            {isStart ? (
              <>
                Gas valve will <span className="text-rose-500 font-bold">turn OFF</span> at this time
              </>
            ) : (
              <>
                Night window ends at this time.{' '}
                <span className="text-amber-500 font-bold">
                  Gas is NEVER auto-restored to ON without safety check &amp; user authorization.
                </span>
              </>
            )}
          </p>

          {/* Scroll To Set Time Card */}
          <div className={`border rounded-3xl p-6 mb-5 backdrop-blur-xs transition-colors ${
            isNightModeEnabled
              ? 'bg-white/[0.04] border-white/10'
              : 'bg-white border-slate-200/90 shadow-xs'
          }`}>
            <span className={`text-[11px] font-semibold tracking-wider block text-center uppercase mb-4 ${
              isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'
            }`}>
              SCROLL TO SET TIME
            </span>

            {/* Time Picker Stepper / Wheels */}
            <div className="flex items-center justify-center space-x-5 py-2">
              {/* Left Column: Hour + Period */}
              <div className="flex flex-col items-center">
                <button
                  onClick={() => handleHourStep(-1)}
                  className={`p-1.5 transition cursor-pointer ${isNightModeEnabled ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  <ChevronUp size={18} className="stroke-[2.5]" />
                </button>

                <div className={`text-sm font-semibold py-1 select-none ${isNightModeEnabled ? 'text-slate-500' : 'text-slate-400'}`}>
                  {prevHour} {selectedPeriod}
                </div>

                <div className="bg-[#6366f1]/20 border border-[#818cf8] rounded-2xl px-4 py-2 my-1 shadow-inner text-center">
                  <span className={`text-2xl font-black tracking-tight ${isNightModeEnabled ? 'text-white' : 'text-indigo-900'}`}>
                    {selectedHour} {selectedPeriod}
                  </span>
                </div>

                <div className={`text-sm font-semibold py-1 select-none ${isNightModeEnabled ? 'text-slate-500' : 'text-slate-400'}`}>
                  {nextHour} {selectedPeriod}
                </div>

                <button
                  onClick={() => handleHourStep(1)}
                  className={`p-1.5 transition cursor-pointer ${isNightModeEnabled ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  <ChevronDown size={18} className="stroke-[2.5]" />
                </button>
              </div>

              {/* Colon Separator */}
              <div className={`text-2xl font-black pb-2 ${isNightModeEnabled ? 'text-slate-500' : 'text-slate-400'}`}>:</div>

              {/* Right Column: Minutes */}
              <div className="flex flex-col items-center">
                <button
                  onClick={() => handleMinuteStep(-5)}
                  className={`p-1.5 transition cursor-pointer ${isNightModeEnabled ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  <ChevronUp size={18} className="stroke-[2.5]" />
                </button>

                <div className={`text-sm font-semibold py-1 select-none ${isNightModeEnabled ? 'text-slate-500' : 'text-slate-400'}`}>
                  {prevMinute < 10 ? `0${prevMinute}` : prevMinute}
                </div>

                <div className="bg-[#6366f1]/20 border border-[#818cf8] rounded-2xl px-5 py-2 my-1 shadow-inner text-center">
                  <span className={`text-2xl font-black tracking-tight ${isNightModeEnabled ? 'text-white' : 'text-indigo-900'}`}>
                    {selectedMinute < 10 ? `0${selectedMinute}` : selectedMinute}
                  </span>
                </div>

                <div className={`text-sm font-semibold py-1 select-none ${isNightModeEnabled ? 'text-slate-500' : 'text-slate-400'}`}>
                  {nextMinute < 10 ? `0${nextMinute}` : nextMinute}
                </div>

                <button
                  onClick={() => handleMinuteStep(5)}
                  className={`p-1.5 transition cursor-pointer ${isNightModeEnabled ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  <ChevronDown size={18} className="stroke-[2.5]" />
                </button>
              </div>
            </div>
          </div>

          {/* Selected Time Banner */}
          <div className="bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] rounded-3xl p-5 text-center shadow-lg border border-purple-400/20 mb-5">
            <span className="text-[10px] uppercase font-bold tracking-widest text-purple-200 block mb-1">
              SELECTED TIME
            </span>
            <div className="text-4xl font-black text-white tracking-wide">
              {selectedHour} : {selectedMinute < 10 ? `0${selectedMinute}` : selectedMinute} &nbsp;{selectedPeriod}
            </div>
          </div>

          {/* Quick Presets */}
          <div className="mb-4">
            <span className={`text-[11px] font-semibold tracking-wider block uppercase mb-2.5 px-1 ${
              isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'
            }`}>
              QUICK PRESETS
            </span>
            <div className="grid grid-cols-4 gap-2">
              {presets.map((preset) => {
                const isActive = currentTimeFormatted === preset;
                return (
                  <button
                    key={preset}
                    onClick={() => handleSelectPreset(preset)}
                    className={`min-h-[40px] py-2 px-1 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                      isActive
                        ? 'bg-[#7c3aed] text-white font-bold shadow-[0_0_15px_#7c3aed]'
                        : isNightModeEnabled
                        ? 'bg-white/10 hover:bg-white/15 text-slate-300'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Set Start Time Button */}
        <button
          onClick={handleSaveTime}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#6366f1] via-[#8b5cf6] to-[#a855f7] hover:opacity-95 text-white font-bold text-sm flex items-center justify-center space-x-2 shadow-[0_8px_25px_rgba(139,92,246,0.45)] active:scale-98 transition-all cursor-pointer mt-4"
        >
          <span>{isStart ? 'Set Start Time →' : 'Set End Time →'}</span>
        </button>
      </div>
    );
  }

  // ==============================================================
  // MAIN NIGHT MODE SCREEN (Dynamic Light / Dark Theme)
  // ==============================================================
  return (
    <div className={`w-full h-full min-h-0 flex flex-col select-none relative overflow-hidden font-sans transition-colors duration-300 ${
      isNightModeEnabled ? 'bg-[#0c0a1a] text-white' : 'bg-[#f3f5f8] text-slate-800'
    }`}>
      <div className="flex-1 min-h-0 overflow-y-auto pb-8 no-scrollbar">
      {/* Top Header */}
      <div className="flex items-center space-x-3.5 px-5 pt-4 pb-2 z-10">
        <button
          onClick={onBack}
          aria-label="Go back"
          className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition shadow-xs shrink-0 ${
            isNightModeEnabled
              ? 'bg-white/10 text-slate-300 hover:text-white'
              : 'bg-white text-slate-800 hover:bg-slate-50 border border-slate-200/90'
          }`}
        >
          <ChevronLeft size={22} className="stroke-[2.5]" />
        </button>
        <h1 className={`text-xl font-bold tracking-tight truncate min-w-0 ${
          isNightModeEnabled ? 'text-white' : 'text-slate-900'
        }`}>
          Night Mode
        </h1>
      </div>

      {/* Center Glowing Crescent Moon Orb */}
      <div className="flex flex-col items-center justify-center text-center px-6 pt-3 pb-5">
        <div className="relative w-36 h-36 flex items-center justify-center mb-3">
          <div className={`absolute inset-0 rounded-full ${
            isNightModeEnabled ? 'bg-indigo-500/20 blur-xl animate-pulse' : 'bg-purple-500/10 blur-lg'
          }`} />
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#6366f1] via-[#8b5cf6] to-[#a855f7] flex items-center justify-center shadow-[0_0_36px_rgba(139,92,246,0.55)]">
            <Moon size={40} className="text-white fill-white/80" />
          </div>
        </div>

        <h2 className={`text-2xl font-bold tracking-tight ${
          isNightModeEnabled ? 'text-white' : 'text-slate-900'
        }`}>
          Night Mode
        </h2>
        <p className={`text-xs mt-1 font-medium ${
          isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'
        }`}>
          Automatic gas valve control while you sleep
        </p>
      </div>

      {/* Enable Night Mode Switch Card */}
      <div className="px-5 mb-4">
        <div className={`rounded-2xl p-4 flex items-center justify-between gap-3 border transition-all ${
          isNightModeEnabled
            ? 'bg-[#17132e] border-indigo-950 shadow-lg shadow-purple-950/20'
            : 'bg-white border-slate-200/90 shadow-xs'
        }`}>
          <div className="min-w-0">
            <h3 className={`text-xs font-bold ${
              isNightModeEnabled ? 'text-white' : 'text-slate-900'
            }`}>
              Enable Night Mode
            </h3>
            <p className={`text-[11px] mt-0.5 ${
              isNightModeEnabled ? 'text-emerald-400 font-semibold' : 'text-slate-500 font-medium'
            }`}>
              {isNightModeEnabled
                ? 'Active — valve OFF during schedule'
                : 'Currently disabled'}
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={isNightModeEnabled}
              onChange={(e) => handleToggleEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#8b5cf6]" />
          </label>
        </div>
      </div>

      {/* Schedule Settings Card */}
      <div className="px-5 mb-4">
        <div className={`rounded-2xl p-4 border transition-all ${
          isNightModeEnabled
            ? 'bg-[#17132e] border-indigo-950 shadow-lg shadow-purple-950/20'
            : 'bg-white border-slate-200/90 shadow-xs'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-bold tracking-tight ${
              isNightModeEnabled ? 'text-white' : 'text-slate-900'
            }`}>
              Schedule Settings
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
              isNightModeEnabled
                ? 'text-emerald-400 bg-emerald-950/60 border border-emerald-500/30'
                : 'text-emerald-700 bg-emerald-50 border border-emerald-200'
            }`}>
              Active
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-3">
            {/* START CARD */}
            <div
              onClick={() => openTimePicker('start')}
              className={`rounded-xl p-3 cursor-pointer active:scale-98 transition-all border ${
                isNightModeEnabled
                  ? 'bg-[#201a40] hover:bg-[#282050] border-indigo-900/60 text-white'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-900'
              }`}
            >
              <div className={`flex items-center space-x-1.5 text-[10px] font-semibold mb-1 ${
                isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'
              }`}>
                <Clock size={12} />
                <span>START</span>
              </div>
              <div className={`text-lg font-black tracking-tight ${
                isNightModeEnabled ? 'text-white' : 'text-slate-900'
              }`}>
                {startTime}
              </div>
              <p className={`text-[9px] mt-0.5 ${
                isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'
              }`}>
                Valve turns OFF. Tap to edit
              </p>
            </div>

            {/* END CARD */}
            <div
              onClick={() => openTimePicker('end')}
              className={`rounded-xl p-3 cursor-pointer active:scale-98 transition-all border ${
                isNightModeEnabled
                  ? 'bg-[#201a40] hover:bg-[#282050] border-indigo-900/60 text-white'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-900'
              }`}
            >
              <div className={`flex items-center space-x-1.5 text-[10px] font-semibold mb-1 ${
                isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'
              }`}>
                <Sun size={12} />
                <span>END</span>
              </div>
              <div className={`text-lg font-black tracking-tight ${
                isNightModeEnabled ? 'text-white' : 'text-slate-900'
              }`}>
                {endTime}
              </div>
              <p className={`text-[9px] mt-0.5 ${
                isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'
              }`}>
                Window ends (no auto-ON)
              </p>
            </div>
          </div>

          {/* Info Badge */}
          <div className={`flex items-center space-x-2 text-[10px] px-3 py-2 rounded-xl ${
            isNightModeEnabled
              ? 'text-slate-300 bg-[#201a40]/60'
              : 'text-slate-700 bg-slate-100/90 border border-slate-200/80'
          }`}>
            <Check size={12} className={isNightModeEnabled ? 'text-indigo-400 shrink-0' : 'text-indigo-600 shrink-0'} />
            <span className="font-medium">Gas valve OFF from {startTime} to {endTime} (default 9:00 PM – 6:00 AM)</span>
          </div>

          {/* Explicit Safety Notice */}
          <div className={`mt-2.5 flex items-start space-x-2 text-[10px] px-3 py-2.5 rounded-xl border ${
            isNightModeEnabled
              ? 'text-amber-200 bg-amber-950/40 border-amber-500/30'
              : 'text-amber-900 bg-amber-50 border-amber-200'
          }`}>
            <ShieldAlert size={14} className="text-amber-500 shrink-0 mt-0.5" />
            <span className="font-medium leading-relaxed">
              Safety Policy: Gas is NEVER auto-restored to ON at end time without a safety check and explicit user authorization.
            </span>
          </div>
        </div>
      </div>

      {/* Authorized Manual Gas Restore Button */}
      <div className="px-5 mb-4 space-y-2">
        <button
          onClick={handleManualRestoreGas}
          className={`w-full min-h-[48px] py-3.5 rounded-xl font-semibold text-xs flex items-center justify-center space-x-2 active:scale-98 transition-all cursor-pointer border ${
            isNightModeEnabled
              ? 'bg-[#201a40] hover:bg-[#2a2254] border-indigo-900/80 text-white'
              : 'bg-white hover:bg-slate-50 border-slate-200/90 text-slate-800 shadow-xs'
          }`}
        >
          <RotateCw size={14} className={isNightModeEnabled ? 'text-indigo-400' : 'text-indigo-600'} />
          <span>Authorize Safety Check &amp; Restore Gas</span>
        </button>
        {restoreFeedback && (
          <div className="text-[11px] font-medium px-3 py-2 rounded-xl bg-indigo-50 text-indigo-900 border border-indigo-200">
            {restoreFeedback}
          </div>
        )}
      </div>

      {/* Last Night Gas Usage Card */}
      <div className="px-5 mb-4">
        <div className={`rounded-2xl p-4 border transition-all ${
          isNightModeEnabled
            ? 'bg-[#17132e] border-indigo-950 shadow-lg shadow-purple-950/20'
            : 'bg-white border-slate-200/90 shadow-xs'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-bold ${
              isNightModeEnabled ? 'text-white' : 'text-slate-900'
            }`}>
              Last Night — Gas Usage
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              isNightModeEnabled
                ? 'text-emerald-400 bg-emerald-950/60 border border-emerald-500/30'
                : 'text-emerald-700 bg-emerald-50 border border-emerald-200'
            }`}>
              0 kg Used
            </span>
          </div>

          <div className="w-full h-16 flex items-end">
            <svg className="w-full h-full" viewBox="0 0 200 60" fill="none">
              <path
                d="M0 50 Q 50 50, 100 50 T 170 50 T 200 20"
                stroke="#8b5cf6"
                strokeWidth="2.5"
                fill="none"
              />
              <path
                d="M0 50 Q 50 50, 100 50 T 170 50 T 200 20 L 200 60 L 0 60 Z"
                fill="url(#nightUsageGrad)"
                opacity="0.3"
              />
              <defs>
                <linearGradient id="nightUsageGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <p className={`text-[9px] text-center mt-1 font-medium ${
            isNightModeEnabled ? 'text-slate-500' : 'text-slate-400'
          }`}>
            Zero gas consumed during scheduled night window
          </p>
        </div>
      </div>

      {/* Night Analytics 4-Grid */}
      <div className="px-5 mb-4">
        <h3 className={`text-xs font-bold uppercase tracking-wider mb-2.5 px-1 ${
          isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'
        }`}>
          Night Analytics
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div className={`rounded-xl p-3 border transition-all ${
            isNightModeEnabled
              ? 'bg-[#17132e] border-indigo-950 text-white'
              : 'bg-white border-slate-200/90 shadow-xs text-slate-900'
          }`}>
            <Moon size={15} className="text-indigo-500 mb-1" />
            <div className={`text-base font-bold ${isNightModeEnabled ? 'text-white' : 'text-slate-900'}`}>28</div>
            <div className={`text-[10px] ${isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'}`}>Total Sessions</div>
          </div>

          <div className={`rounded-xl p-3 border transition-all ${
            isNightModeEnabled
              ? 'bg-[#17132e] border-indigo-950 text-white'
              : 'bg-white border-slate-200/90 shadow-xs text-slate-900'
          }`}>
            <Sparkles size={15} className="text-indigo-500 mb-1" />
            <div className={`text-base font-bold ${isNightModeEnabled ? 'text-white' : 'text-slate-900'}`}>3.2 kg</div>
            <div className={`text-[10px] ${isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'}`}>Gas Saved</div>
          </div>

          <div className={`rounded-xl p-3 border transition-all ${
            isNightModeEnabled
              ? 'bg-[#17132e] border-indigo-950 text-white'
              : 'bg-white border-slate-200/90 shadow-xs text-slate-900'
          }`}>
            <Clock size={15} className="text-indigo-500 mb-1" />
            <div className={`text-base font-bold ${isNightModeEnabled ? 'text-white' : 'text-slate-900'}`}>8h 3m</div>
            <div className={`text-[10px] ${isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'}`}>Avg Duration</div>
          </div>

          <div className={`rounded-xl p-3 border transition-all ${
            isNightModeEnabled
              ? 'bg-[#17132e] border-indigo-950 text-white'
              : 'bg-white border-slate-200/90 shadow-xs text-slate-900'
          }`}>
            <IndianRupee size={15} className="text-indigo-500 mb-1" />
            <div className={`text-base font-bold ${isNightModeEnabled ? 'text-white' : 'text-slate-900'}`}>₹256</div>
            <div className={`text-[10px] ${isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'}`}>Amount Saved</div>
          </div>
        </div>
      </div>

      {/* Usage History List */}
      <div className="px-5">
        <h3 className={`text-xs font-bold uppercase tracking-wider mb-2.5 px-1 ${
          isNightModeEnabled ? 'text-slate-400' : 'text-slate-500'
        }`}>
          Usage History
        </h3>

        <div className="space-y-2">
          {nightUsageHistory.map((item, index) => (
            <div
              key={index}
              className={`rounded-xl p-3 flex items-center justify-between gap-2 text-xs border transition-all ${
                isNightModeEnabled
                  ? 'bg-[#17132e] border-indigo-950'
                  : 'bg-white border-slate-200/90 shadow-xs'
              }`}
            >
              <div className="min-w-0">
                <div className={`font-semibold truncate ${isNightModeEnabled ? 'text-white' : 'text-slate-900'}`}>
                  {item.date}
                </div>
                <div className={`text-[10px] mt-0.5 truncate ${isNightModeEnabled ? 'text-slate-500' : 'text-slate-400'}`}>
                  {item.time}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-emerald-500 font-bold">{item.usage}</div>
                <div className={`text-[9px] uppercase font-medium ${isNightModeEnabled ? 'text-slate-500' : 'text-slate-400'}`}>
                  {item.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>

      {/* SCHEDULE UPDATED TOAST OVERLAY */}
      {showSuccessToast && (
        <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-emerald-950/60 border-2 border-emerald-500/60 flex items-center justify-center text-emerald-400 mb-5 shadow-[0_0_40px_rgba(16,185,129,0.5)]">
            <CheckCircle2 size={44} strokeWidth={2.2} />
          </div>

          <h2 className="text-xl font-bold text-white mb-2 tracking-tight">
            Schedule Updated!
          </h2>

          <p className="text-xs text-cyan-400 font-semibold mb-1">
            Night mode schedule set: {startTime} – {endTime}
          </p>

          <p className="text-[11px] text-slate-400 font-normal">
            Gas valve will turn OFF during this window
          </p>
        </div>
      )}
    </div>
  );
};
