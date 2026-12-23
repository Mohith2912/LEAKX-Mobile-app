import React, { useState, useEffect } from 'react';
import {
  ChevronUp,
  ChevronDown,
  Moon,
  Sun,
  RotateCw,
  Clock,
  ShieldCheck,
  IndianRupee,
  CheckCircle2,
  Check,
  ShieldAlert,
} from 'lucide-react';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';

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
  const [perKgInr, setPerKgInr] = useState<number>(63.59);

  useEffect(() => {
    leakxApi
      .getNightMode()
      .then((res) => {
        onToggleNightMode(res.enabled);
        onUpdateTimes(res.startTime || '9:00 PM', res.endTime || '6:00 AM');
      })
      .catch(() => {});
    leakxApi
      .getUsage()
      .then((res) => {
        if (res.pricing?.perKgInr) {
          setPerKgInr(res.pricing.perKgInr);
        }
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
      <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
        <UnifiedHeader
          title={isStart ? 'Set Start Time' : 'Set End Time'}
          subtitle={isStart ? 'Scheduled valve shut-off time' : 'Night window end time'}
          onBack={() => setEditingTarget(null)}
          rightSlot={
            <div className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center shrink-0">
              {isStart ? <Moon size={17} className="text-[#0891B2]" /> : <Sun size={17} className="text-[#0891B2]" />}
            </div>
          }
        />

        <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-24 flex flex-col justify-between gap-4 no-scrollbar">
          <div className="space-y-4">
            <p className="text-[12px] text-[#091220] text-center leading-relaxed px-2">
              {isStart ? (
                <>
                  Gas valve will <span className="text-[#091220] font-bold">turn OFF</span> automatically at this time.
                </>
              ) : (
                <>
                  Night window ends at this time.{' '}
                  <span className="text-[#091220] font-bold">
                    Gas is NEVER auto-restored to ON without safety check &amp; user authorization.
                  </span>
                </>
              )}
            </p>

            {/* Scroll To Set Time Card */}
            <div className="lx-card p-5">
              <span className="lx-label block text-center mb-3">
                Scroll To Set Time
              </span>

              {/* Time Picker Stepper / Wheels + AM/PM Segmented Switcher */}
              <div className="flex items-center justify-center gap-4 py-1">
                {/* Left Column: Hour */}
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => handleHourStep(-1)}
                    aria-label="Previous hour"
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[#091220] hover:bg-[#091220]/5 transition cursor-pointer"
                  >
                    <ChevronUp size={18} className="stroke-[2.2]" />
                  </button>

                  <div className="tabular-nums text-sm font-medium py-1 text-[#091220]/45 select-none">
                    {prevHour}
                  </div>

                  <div className="border-y border-[#0891B2] px-4 py-1.5 my-1 text-center">
                    <span className="font-display tabular-nums text-[28px] font-bold text-[#091220] leading-none">
                      {selectedHour}
                    </span>
                  </div>

                  <div className="tabular-nums text-sm font-medium py-1 text-[#091220]/45 select-none">
                    {nextHour}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleHourStep(1)}
                    aria-label="Next hour"
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[#091220] hover:bg-[#091220]/5 transition cursor-pointer"
                  >
                    <ChevronDown size={18} className="stroke-[2.2]" />
                  </button>
                </div>

                {/* Colon Separator */}
                <div className="font-display text-2xl font-bold text-[#091220] pb-1">:</div>

                {/* Middle Column: Minutes */}
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => handleMinuteStep(-5)}
                    aria-label="Previous minute"
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[#091220] hover:bg-[#091220]/5 transition cursor-pointer"
                  >
                    <ChevronUp size={18} className="stroke-[2.2]" />
                  </button>

                  <div className="tabular-nums text-sm font-medium py-1 text-[#091220]/45 select-none">
                    {prevMinute < 10 ? `0${prevMinute}` : prevMinute}
                  </div>

                  <div className="border-y border-[#0891B2] px-4 py-1.5 my-1 text-center">
                    <span className="font-display tabular-nums text-[28px] font-bold text-[#091220] leading-none">
                      {selectedMinute < 10 ? `0${selectedMinute}` : selectedMinute}
                    </span>
                  </div>

                  <div className="tabular-nums text-sm font-medium py-1 text-[#091220]/45 select-none">
                    {nextMinute < 10 ? `0${nextMinute}` : nextMinute}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleMinuteStep(5)}
                    aria-label="Next minute"
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[#091220] hover:bg-[#091220]/5 transition cursor-pointer"
                  >
                    <ChevronDown size={18} className="stroke-[2.2]" />
                  </button>
                </div>

                {/* Right Column: Interactive AM | PM Switcher */}
                <div className="p-1 rounded-xl bg-[#EDF1F7] border border-[#091220]/8 flex flex-col gap-1">
                  {(['AM', 'PM'] as const).map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => setSelectedPeriod(period)}
                      className={`min-h-[42px] px-3 rounded-lg font-display text-[12px] font-bold cursor-pointer transition-all ${
                        selectedPeriod === period
                          ? 'bg-[#08111E] text-white shadow-xs'
                          : 'text-[#091220]/70 hover:text-[#091220]'
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Selected Time Banner */}
            <div className="bg-[#08111E] rounded-[20px] p-5 text-center border border-white/10">
              <span className="font-display text-[10px] uppercase font-bold tracking-wider text-[#0891B2] block mb-1">
                Selected Time
              </span>
              <div className="font-display tabular-nums text-[32px] font-bold text-white leading-tight">
                {selectedHour}:{selectedMinute < 10 ? `0${selectedMinute}` : selectedMinute} {selectedPeriod}
              </div>
            </div>

            {/* Quick Presets */}
            <div>
              <span className="lx-label block mb-2.5 px-1">
                Quick Presets
              </span>
              <div className="grid grid-cols-4 gap-2">
                {presets.map((preset) => {
                  const isActive = currentTimeFormatted === preset;
                  return (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => handleSelectPreset(preset)}
                      className={`min-h-[42px] py-2 px-1 tabular-nums text-[11px] font-bold whitespace-nowrap cursor-pointer transition-all ${
                        isActive
                          ? 'lx-btn-primary text-white'
                          : 'lx-btn-secondary text-[#091220]'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Save Time Button */}
          <button
            type="button"
            onClick={handleSaveTime}
            className="lx-btn-primary w-full min-h-[48px] py-3.5 text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isStart ? 'Set Start Time →' : 'Set End Time →'}</span>
          </button>
        </div>
      </div>
    );
  }

  // ==============================================================
  // MAIN NIGHT MODE SCREEN
  // ==============================================================
  return (
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Night Mode"
        subtitle="Automated safety schedule"
        onBack={onBack}
        rightSlot={
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 whitespace-nowrap ${
              isNightModeEnabled
                ? 'bg-[#0891B2]/20 text-white border-[#0891B2]/45'
                : 'bg-white/10 text-white/75 border-white/20'
            }`}
          >
            {isNightModeEnabled ? 'Active' : 'Off'}
          </span>
        }
      />

      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-24 space-y-4 no-scrollbar">
        {/* Hero Status + Enable Switch Card */}
        <div className="lx-card p-4">
          <div className="flex items-center gap-3.5 min-w-0 pb-3.5 border-b border-[#091220]/10">
            <div className="w-11 h-11 rounded-xl bg-[#F4F7FB] border border-[#091220]/10 flex items-center justify-center shrink-0">
              <Moon size={20} className="text-[#0891B2]" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-[16px] font-bold text-[#091220] leading-tight truncate">
                Overnight Valve Isolation
              </h2>
              <p className="text-[12px] text-[#091220]/75 mt-0.5 leading-snug">
                Automatic gas valve shut-off while you sleep
              </p>
            </div>
          </div>

          <div className="pt-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[13px] font-bold text-[#091220] truncate">
                Enable Night Mode
              </h3>
              <p
                className={`text-[11px] mt-0.5 truncate ${
                  isNightModeEnabled ? 'text-[#0891B2] font-semibold' : 'text-[#091220]/70 font-medium'
                }`}
              >
                {isNightModeEnabled ? 'Active — valve OFF during schedule' : 'Currently disabled'}
              </p>
            </div>

            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={isNightModeEnabled}
                onChange={(e) => handleToggleEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[#091220]/15 peer-focus-visible:ring-2 peer-focus-visible:ring-[#0891B2] peer-focus-visible:ring-offset-1 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[#091220]/20 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0891B2]" />
            </label>
          </div>
        </div>

        {/* Schedule Settings Card */}
        <div className="lx-card overflow-hidden">
          <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-[#091220]/10">
            <span className="lx-section-title truncate">Schedule Window</span>
            <span
              className={`text-[11px] font-bold shrink-0 ${
                isNightModeEnabled ? 'text-[#0891B2]' : 'text-[#091220]/65'
              }`}
            >
              {isNightModeEnabled ? 'Active' : 'Paused'}
            </span>
          </div>

          <div className="grid grid-cols-2 divide-x divide-[#091220]/10">
            {/* START */}
            <button
              type="button"
              onClick={() => openTimePicker('start')}
              className="p-4 text-left cursor-pointer hover:bg-[#F4F7FB] transition-colors min-w-0"
            >
              <div className="flex items-center gap-1.5 lx-label">
                <Clock size={12} className="text-indigo-600 shrink-0" />
                <span>Start</span>
              </div>
              <div className="font-display tabular-nums text-[22px] font-bold text-[#091220] mt-1 truncate leading-tight">
                {startTime}
              </div>
              <p className="text-[11px] text-[#0891B2] font-medium mt-0.5 truncate">
                Valve OFF · Edit
              </p>
            </button>

            {/* END */}
            <button
              type="button"
              onClick={() => openTimePicker('end')}
              className="p-4 text-left cursor-pointer hover:bg-[#F4F7FB] transition-colors min-w-0"
            >
              <div className="flex items-center gap-1.5 lx-label">
                <Sun size={12} className="text-amber-500 shrink-0" />
                <span>End</span>
              </div>
              <div className="font-display tabular-nums text-[22px] font-bold text-[#091220] mt-1 truncate leading-tight">
                {endTime}
              </div>
              <p className="text-[11px] text-[#091220]/70 font-medium mt-0.5 truncate">
                No auto-ON · Edit
              </p>
            </button>
          </div>

          <div className="px-4 py-3 border-t border-[#091220]/10 bg-[#F9FBFD] space-y-2">
            <div className="flex items-center gap-2 text-[11px] text-[#091220]">
              <Check size={14} className="text-emerald-600 shrink-0" />
              <span className="font-medium leading-snug">
                Valve closed from <strong className="tabular-nums">{startTime}</strong> to{' '}
                <strong className="tabular-nums">{endTime}</strong> daily
              </span>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-[#091220]/80 pt-2 border-t border-[#091220]/8">
              <ShieldAlert size={14} className="text-amber-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                Gas is never auto-restored to ON without a safety check and user authorization.
              </span>
            </div>
          </div>
        </div>

        {/* Authorized Manual Gas Restore Button */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={handleManualRestoreGas}
            className="lx-btn-secondary w-full min-h-[48px] px-4 py-3 text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCw size={15} className="text-emerald-600 shrink-0" />
            <span>Authorize Safety Check &amp; Restore Gas</span>
          </button>
          {restoreFeedback && (
            <div className="text-[12px] font-medium px-3.5 py-2.5 rounded-2xl bg-[#0891B2]/10 text-[#091220] border border-[#0891B2]/35">
              {restoreFeedback}
            </div>
          )}
        </div>

        {/* Last Night Gas Usage Card */}
        <div className="lx-card p-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="lx-section-title truncate">Last Night — Gas Usage</span>
            <span className="tabular-nums text-[12px] font-bold text-[#0891B2] shrink-0">
              0.00 kg Used
            </span>
          </div>

          <div className="w-full h-10 flex items-center">
            <svg className="w-full h-full" viewBox="0 0 200 32" fill="none">
              <line x1="0" y1="8" x2="200" y2="8" stroke="rgba(9,18,32,0.08)" strokeWidth="1" strokeDasharray="3 4" />
              <line x1="0" y1="24" x2="200" y2="24" stroke="#0891B2" strokeWidth="2" />
              <circle cx="4" cy="24" r="3" fill="#0891B2" />
              <circle cx="196" cy="24" r="3" fill="#0891B2" />
            </svg>
          </div>
          <p className="text-[11px] text-[#091220]/70 text-center mt-1 font-medium">
            Zero gas consumed during scheduled night window
          </p>
        </div>

        {/* Night Analytics Hairline Matrix */}
        <div className="lx-card overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#091220]/10">
            <h3 className="lx-label">Night Analytics</h3>
          </div>

          <div className="grid grid-cols-2 divide-x divide-y divide-[#091220]/10">
            <div className="p-3.5 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-[#091220]/70 mb-1">
                <Moon size={14} className="text-indigo-600 shrink-0" />
                <span className="truncate">Total Sessions</span>
              </div>
              <div className="font-display tabular-nums text-[20px] font-bold text-[#091220] truncate">28</div>
            </div>

            <div className="p-3.5 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-[#091220]/70 mb-1">
                <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                <span className="truncate">Gas Saved</span>
              </div>
              <div className="font-display tabular-nums text-[20px] font-bold text-[#091220] truncate">3.2 kg</div>
            </div>

            <div className="p-3.5 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-[#091220]/70 mb-1">
                <Clock size={14} className="text-sky-600 shrink-0" />
                <span className="truncate">Avg Duration</span>
              </div>
              <div className="font-display tabular-nums text-[20px] font-bold text-[#091220] truncate">8h 3m</div>
            </div>

            <div className="p-3.5 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] text-[#091220]/70 mb-1">
                <IndianRupee size={14} className="text-amber-600 shrink-0" />
                <span className="truncate">Est. Saved (@ ₹{perKgInr.toFixed(0)}/kg)</span>
              </div>
              <div className="font-display tabular-nums text-[20px] font-bold text-[#091220] truncate">
                ₹{Math.round(3.2 * perKgInr)}
              </div>
            </div>
          </div>
        </div>

        {/* Usage History Ledger */}
        <div className="lx-card overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#091220]/10">
            <h3 className="lx-label">Usage History</h3>
          </div>

          <div className="divide-y divide-[#091220]/10">
            {nightUsageHistory.map((item, index) => (
              <div
                key={index}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[13px] font-bold text-[#091220] truncate">
                    {item.date}
                  </div>
                  <div className="tabular-nums text-[11px] text-[#091220]/70 mt-0.5 truncate">
                    {item.time}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="tabular-nums text-[13px] font-bold text-[#0891B2]">{item.usage}</div>
                  <div className="text-[10px] font-semibold text-[#091220]/65">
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
        <div className="absolute inset-0 z-50 bg-[#08111E]/90 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full border-2 border-[#0891B2] bg-white/5 flex items-center justify-center text-[#22D3EE] mb-4">
            <CheckCircle2 size={34} strokeWidth={2} />
          </div>

          <h2 className="font-display text-[22px] font-bold text-white mb-1.5 tracking-tight">
            Schedule Updated
          </h2>

          <p className="tabular-nums text-[13px] text-[#22D3EE] font-semibold mb-1">
            Night mode window: {startTime} – {endTime}
          </p>

          <p className="text-[12px] text-white/75 font-normal">
            Gas valve will close automatically during this window
          </p>
        </div>
      )}
    </div>
  );
};
