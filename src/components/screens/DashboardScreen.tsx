import React, { useState } from 'react';
import { DeviceStatus, Screen } from '../../types';
import { LeakXLogo } from '../common/LeakXLogo';
import {
  Bell,
  Settings,
  User,
  Wifi,
  Bluetooth,
  Signal,
  Sliders,
  Fuel,
  Cpu,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Moon,
  History,
  FileText,
  Headphones,
  Radio,
  Scale,
  ShieldCheck,
  ShieldAlert,
  Battery,
  CheckCircle2,
  X,
  RefreshCw,
} from 'lucide-react';

interface DashboardScreenProps {
  deviceState: DeviceStatus;
  onUpdateDeviceState?: (updates: Partial<DeviceStatus>) => void;
  onRefreshTelemetry?: () => Promise<void>;
  onNavigate: (screen: Screen) => void;
  unreadNotifsCount?: number;
  isGuest?: boolean;
  userName?: string;
  onUpgradeFromGuest?: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  deviceState,
  onRefreshTelemetry,
  onNavigate,
  unreadNotifsCount = 0,
  isGuest = false,
  userName = 'Aadhithya',
  onUpgradeFromGuest,
}) => {
  const [isDashboardExpanded, setIsDashboardExpanded] = useState(false);
  const [isDeviceStatusModalOpen, setIsDeviceStatusModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const isLeakActive = deviceState.sensor?.leakageDetected || deviceState.status === 'Critical';
  const isLowGas = deviceState.gasRemainingPercent <= 20;

  const handleRefresh = async () => {
    if (!onRefreshTelemetry) return;
    setIsRefreshing(true);
    try {
      await onRefreshTelemetry();
    } finally {
      setTimeout(() => setIsRefreshing(false), 350);
    }
  };

  const renderConnectionBadge = (label: string, state: 'Connected' | 'Disconnected' | 'Unavailable', Icon: any) => {
    const isConnected = state === 'Connected';
    const isDisconnected = state === 'Disconnected';
    return (
      <div className="lx-card w-full min-w-0 px-2.5 py-2.5 flex items-center gap-2">
        <div
          className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
            isConnected
              ? 'bg-emerald-500/15 text-emerald-700'
              : isDisconnected
                ? 'bg-amber-500/15 text-amber-700'
                : 'bg-slate-200/80 text-[#64748B]'
          }`}
        >
          <Icon size={14} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[11px] font-bold text-[#0B1526] leading-tight truncate">{label}</p>
          <p
            className={`font-mono-tech text-[9px] tracking-tight font-semibold leading-tight truncate ${
              isConnected ? 'text-emerald-700' : isDisconnected ? 'text-amber-700' : 'text-[#64748B]'
            }`}
          >
            {state}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="lx-page w-full h-full min-h-0 flex flex-col select-none relative overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col">
        {/* Obsidian-Navy Unified Header */}
        <header className="lx-header relative px-4 pt-4 pb-5 shrink-0 overflow-hidden">
          {/* Ambient Header Blobs */}
          <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-10 w-44 h-44 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />

          <div className="relative flex items-center justify-between gap-2 mb-4 z-10">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="bg-white p-1 rounded-xl shadow-sm w-10 h-10 flex items-center justify-center shrink-0">
                <LeakXLogo size="sm" showText={false} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-cyan-200/85 leading-tight truncate">{greeting},</p>
                <h1 className="font-display text-[17px] font-bold text-white tracking-tight leading-tight truncate">{userName}</h1>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                aria-label="Refresh telemetry"
                className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                aria-label="Notifications"
                className="lx-header-btn relative w-9 h-9 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <Bell size={15} />
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-red-600 text-white font-mono-tech text-[9px] font-bold flex items-center justify-center">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                aria-label="Settings"
                className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <Settings size={15} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                aria-label="Profile"
                className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <User size={15} />
              </button>
            </div>
          </div>

          {/* Active Leakage Alert Banner */}
          {isLeakActive && (
            <button
              type="button"
              onClick={() => onNavigate('emergency')}
              className="relative z-10 w-full mb-3 p-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 border border-red-300/40 text-white flex items-center justify-between gap-2 shadow-lg cursor-pointer animate-pulse"
            >
              <div className="flex items-center gap-2.5 text-left min-w-0 flex-1">
                <ShieldAlert size={20} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] font-bold truncate">GAS LEAKAGE DETECTED</p>
                  <p className="text-[11px] font-medium text-red-100 truncate">
                    {deviceState.valveClosureConfirmed
                      ? 'Gas supply isolated • Valve closure confirmed'
                      : 'Tap for Emergency SOS & safety instructions'}
                  </p>
                </div>
              </div>
              <ChevronRight size={18} className="shrink-0" />
            </button>
          )}

          {/* Guest Banner */}
          {isGuest && (
            <div className="relative z-10 mb-3 px-3.5 py-2 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-amber-100 min-w-0 truncate">Guest preview mode</span>
              {onUpgradeFromGuest && (
                <button
                  type="button"
                  onClick={onUpgradeFromGuest}
                  className="px-2.5 py-1 rounded-xl bg-amber-400 text-[#0B1526] font-display text-[10px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Create Account
                </button>
              )}
            </div>
          )}

          {/* Main Glassmorphic LPG Summary Card (Tappable to expand/enlarge) */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => setIsDashboardExpanded((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsDashboardExpanded((prev) => !prev);
              }
            }}
            className={`relative z-10 w-full surface-glass-dark rounded-[24px] p-4 cursor-pointer transition-all duration-300 ${
              isDashboardExpanded ? 'ring-2 ring-cyan-400/60 scale-[1.01]' : ''
            }`}
            aria-expanded={isDashboardExpanded}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-display text-[10px] font-bold whitespace-nowrap ${
                      isLeakActive
                        ? 'bg-red-500 text-white'
                        : isLowGas
                          ? 'bg-amber-400 text-[#0B1526]'
                          : 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/35'
                    }`}
                  >
                    {isLeakActive ? <ShieldAlert size={11} /> : <ShieldCheck size={11} />}
                    <span>{deviceState.status}</span>
                  </span>
                  <span className="font-mono-tech text-[10px] text-cyan-100/80 whitespace-nowrap">
                    VALVE: <strong className="text-white">{deviceState.valveState.toUpperCase()}</strong>
                  </span>
                </div>

                <div className="flex items-baseline gap-2.5 mt-1">
                  <span className="font-mono-tech text-4xl font-bold tracking-tight text-white">
                    {deviceState.gasRemainingPercent}%
                  </span>
                  <span className="font-mono-tech text-sm font-semibold text-cyan-300">
                    {deviceState.gasRemainingKg} kg
                  </span>
                </div>

                <p className="text-[11px] font-medium text-slate-300 mt-1">
                  {deviceState.daysEstimated !== null ? (
                    <>
                      Est. <strong className="font-mono-tech text-white">{deviceState.daysEstimated} days</strong> left
                      {deviceState.estimatedEmptyDate ? ` • ${deviceState.estimatedEmptyDate}` : ''}
                    </>
                  ) : (
                    'Not enough data to estimate remaining days'
                  )}
                </p>
              </div>

              {/* Ring + Expand Indicator */}
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="6" />
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke={isLeakActive ? '#EF4444' : isLowGas ? '#F59E0B' : '#22C55E'}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 26}`}
                      strokeDashoffset={`${2 * Math.PI * 26 * (1 - deviceState.gasRemainingPercent / 100)}`}
                    />
                  </svg>
                  <span className="absolute font-mono-tech text-[11px] font-bold text-white">
                    {deviceState.gasRemainingKg}kg
                  </span>
                </div>
                <span className="text-[10px] text-cyan-200 font-semibold flex items-center gap-0.5">
                  {isDashboardExpanded ? 'Collapse' : 'Expand'}
                  {isDashboardExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </span>
              </div>
            </div>

            {isDashboardExpanded && (
              <div className="mt-4 pt-3.5 border-t border-white/15 grid grid-cols-2 gap-2.5 text-left">
                <div className="rounded-2xl bg-white/10 p-3 border border-white/10 min-w-0">
                  <p className="text-[10px] font-medium text-cyan-100/75">Stand Weight</p>
                  <p className="font-mono-tech text-sm font-bold text-white">{deviceState.measuredTotalWeightKg} kg</p>
                  <p className="font-mono-tech text-[10px] text-slate-300">Tare: {deviceState.configuredTareWeightKg} kg</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3 border border-white/10 min-w-0">
                  <p className="text-[10px] font-medium text-cyan-100/75">Avg. Daily Burn</p>
                  <p className="font-mono-tech text-sm font-bold text-white">
                    {deviceState.averageDailyConsumptionKg > 0 ? `${deviceState.averageDailyConsumptionKg} kg/d` : 'N/A'}
                  </p>
                  <p className="font-mono-tech text-[10px] text-slate-300">Fill: {deviceState.ratedFillKg} kg</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3 border border-white/10 min-w-0">
                  <p className="text-[10px] font-medium text-cyan-100/75">Supply &amp; Cut-Off</p>
                  <p className="font-display text-xs font-bold text-white truncate">{deviceState.regulator.gasSupplyState}</p>
                  <p className="text-[10px] text-emerald-300 truncate">
                    {deviceState.valveClosureConfirmed ? 'Closure Confirmed' : deviceState.cutoffCommanded ? 'Cut-off Commanded' : 'Normal'}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3 border border-white/10 min-w-0">
                  <p className="text-[10px] font-medium text-cyan-100/75">Night Mode</p>
                  <p className="font-display text-xs font-bold text-white">{deviceState.isNightModeEnabled ? 'Armed' : 'Disabled'}</p>
                  <p className="font-mono-tech text-[10px] text-slate-300">
                    {deviceState.nightModeStart} – {deviceState.nightModeEnd}
                  </p>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <div className="px-4 py-4 space-y-5 flex-1">
          {/* 3 Supported Communication Methods */}
          <section aria-label="Connectivity Status">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h2 className="lx-label">Communication Mesh</h2>
              <button
                type="button"
                onClick={() => onNavigate('device-scanning')}
                className="font-display text-[11px] font-bold text-[#0891B2] hover:opacity-80 cursor-pointer shrink-0"
              >
                Manage Pairing
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {renderConnectionBadge('Internet', deviceState.connections.internet, Wifi)}
              {renderConnectionBadge('Bluetooth', deviceState.connections.bluetooth, Bluetooth)}
              {renderConnectionBadge('SIM / GSM', deviceState.connections.simGsm, Signal)}
            </div>
          </section>

          {/* Semantic Claymorphic Quick Actions */}
          <section aria-label="Quick Actions">
            <h2 className="lx-section-title mb-3">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onNavigate('remote-control')}
                className="surface-clay bg-gradient-to-br from-sky-100 via-sky-50 to-white p-3.5 min-h-[92px] flex flex-col justify-between text-left cursor-pointer min-w-0"
              >
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <div className="w-10 h-10 rounded-2xl bg-[#0891B2] text-white flex items-center justify-center shadow-md shrink-0">
                    <Sliders size={19} />
                  </div>
                  <span
                    className={`font-mono-tech text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                      deviceState.isValveOpen ? 'bg-emerald-200/80 text-emerald-900' : 'bg-white/85 text-[#475569]'
                    }`}
                  >
                    {deviceState.valveState}
                  </span>
                </div>
                <div className="mt-2.5 min-w-0 w-full">
                  <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Gas Control</p>
                  <p className="text-[11px] font-medium text-[#475569] truncate">Valve &amp; interlocks</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('cylinder-refill')}
                className="surface-clay bg-gradient-to-br from-emerald-100 via-emerald-50 to-white p-3.5 min-h-[92px] flex flex-col justify-between text-left cursor-pointer min-w-0"
              >
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shrink-0">
                    <Fuel size={19} />
                  </div>
                  <span className="font-mono-tech text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/85 text-emerald-800 shrink-0 whitespace-nowrap">
                    {deviceState.gasRemainingPercent}%
                  </span>
                </div>
                <div className="mt-2.5 min-w-0 w-full">
                  <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Cylinder Refill</p>
                  <p className="text-[11px] font-medium text-[#475569] truncate">
                    {deviceState.daysEstimated !== null ? `Est. ${deviceState.daysEstimated}d left` : 'Predict & book'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsDeviceStatusModalOpen(true)}
                className="surface-clay bg-gradient-to-br from-indigo-100 via-indigo-50 to-white p-3.5 min-h-[92px] flex flex-col justify-between text-left cursor-pointer min-w-0"
              >
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
                    <Cpu size={19} />
                  </div>
                  <span className="font-mono-tech text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/85 text-indigo-800 shrink-0 whitespace-nowrap">
                    3 Active
                  </span>
                </div>
                <div className="mt-2.5 min-w-0 w-full">
                  <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Device Status</p>
                  <p className="text-[11px] font-medium text-[#475569] truncate">Battery &amp; mesh</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('emergency')}
                className="surface-clay bg-gradient-to-br from-rose-200 via-red-100 to-rose-50 p-3.5 min-h-[92px] flex flex-col justify-between text-left cursor-pointer min-w-0"
              >
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-md shrink-0">
                    <AlertTriangle size={19} />
                  </div>
                  <span className="font-mono-tech text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-600 text-white shrink-0 whitespace-nowrap">
                    SOS
                  </span>
                </div>
                <div className="mt-2.5 min-w-0 w-full">
                  <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">SOS Emergency</p>
                  <p className="text-[11px] font-medium text-[#475569] truncate">Cut-off &amp; Fire 101</p>
                </div>
              </button>
            </div>
          </section>

          {/* Connected Hardware Cards */}
          <section aria-label="Hardware Devices">
            <h2 className="lx-section-title mb-3">Connected Hardware</h2>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => onNavigate('remote-control')}
                className="lx-card w-full p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.99] transition-transform"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-2xl bg-[#08111E] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Sliders size={19} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Smart Gas Regulator</p>
                    <p className="text-[12px] font-medium text-[#475569] truncate">
                      Valve: {deviceState.regulator.valveState} • {deviceState.regulator.gasSupplyState}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono-tech inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <Battery size={14} /> {deviceState.regulator.batteryPercent}%
                  </span>
                  <p className="text-[10px] font-medium text-[#64748B]">
                    {deviceState.regulator.valveClosureConfirmed ? 'Confirmed' : 'Active'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('bluetooth-sensor')}
                className="lx-card w-full p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.99] transition-transform"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                      isLeakActive ? 'bg-red-600 text-white' : 'bg-[#0891B2] text-white'
                    }`}
                  >
                    <Radio size={19} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Bluetooth Gas Sensor</p>
                    <p className="text-[12px] font-medium text-[#475569] truncate">
                      {deviceState.sensor.sensorState} •{' '}
                      <span className="font-mono-tech">{deviceState.sensor.ppmReading ?? '--'} ppm</span>
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono-tech inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <Battery size={14} /> {deviceState.sensor.batteryPercent}%
                  </span>
                  <p className="text-[10px] text-[#0891B2] font-semibold">BLE {deviceState.sensor.bluetoothStatus}</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsDeviceStatusModalOpen(true)}
                className="lx-card w-full p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.99] transition-transform"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Scale size={19} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Smart Cylinder Stand</p>
                    <p className="text-[12px] font-medium text-[#475569] truncate">
                      Total: <span className="font-mono-tech">{deviceState.cylinderStand.measuredTotalWeightKg} kg</span> • LPG:{' '}
                      <span className="font-mono-tech">{deviceState.gasRemainingKg} kg</span>
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono-tech inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <Battery size={14} /> {deviceState.cylinderStand.batteryPercent}%
                  </span>
                  <p className="text-[10px] text-emerald-700 font-semibold">{deviceState.cylinderStand.connectionState}</p>
                </div>
              </button>
            </div>
          </section>

          {/* Safety & Reporting Tools */}
          <section aria-label="Safety and Reporting Tools" className="pb-3">
            <h2 className="lx-section-title mb-3">Safety &amp; Reports</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onNavigate('night-mode')}
                className="lx-card min-h-[54px] px-3.5 py-2.5 flex items-center gap-2.5 text-left cursor-pointer min-w-0 active:scale-[0.99] transition-transform"
              >
                <Moon size={16} className="text-indigo-600 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Night Mode</p>
                  <p className="text-[11px] font-medium text-[#475569] truncate">
                    {deviceState.isNightModeEnabled ? 'Armed' : 'Off'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('leak-history')}
                className="lx-card min-h-[54px] px-3.5 py-2.5 flex items-center gap-2.5 text-left cursor-pointer min-w-0 active:scale-[0.99] transition-transform"
              >
                <History size={16} className="text-amber-600 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Leak History</p>
                  <p className="text-[11px] font-medium text-[#475569] truncate">Event logs</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="lx-card min-h-[54px] px-3.5 py-2.5 flex items-center gap-2.5 text-left cursor-pointer min-w-0 active:scale-[0.99] transition-transform"
              >
                <FileText size={16} className="text-teal-600 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">PDF Reports</p>
                  <p className="text-[11px] font-medium text-[#475569] truncate">Export usage</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('support')}
                className="lx-card min-h-[54px] px-3.5 py-2.5 flex items-center gap-2.5 text-left cursor-pointer min-w-0 active:scale-[0.99] transition-transform"
              >
                <Headphones size={16} className="text-[#0891B2] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Support</p>
                  <p className="text-[11px] font-medium text-[#475569] truncate">Service &amp; help</p>
                </div>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Hardware Status Modal (outside scroll container) */}
      {isDeviceStatusModalOpen && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="lx-card w-full max-w-[360px] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-[15px] font-bold text-[#0B1526] truncate">Hardware &amp; Battery Status</h3>
              <button
                type="button"
                onClick={() => setIsDeviceStatusModalOpen(false)}
                aria-label="Close"
                className="lx-btn-secondary w-9 h-9 rounded-full flex items-center justify-center text-[#475569] cursor-pointer shrink-0"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="lx-card-inset p-3 flex items-center justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Smart Gas Regulator</p>
                  <p className="text-[12px] font-medium text-[#475569]">
                    Internet: {deviceState.connections.internet} • BLE: {deviceState.connections.bluetooth} • SIM/GSM: {deviceState.connections.simGsm}
                  </p>
                </div>
                <span className="font-mono-tech text-xs font-bold text-emerald-700 shrink-0">{deviceState.regulator.batteryPercent}%</span>
              </div>

              <div className="lx-card-inset p-3 flex items-center justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Bluetooth Gas Sensor</p>
                  <p className="text-[12px] font-medium text-[#475569]">
                    Bluetooth: {deviceState.sensor.bluetoothStatus} • {deviceState.sensor.sensorState}
                  </p>
                </div>
                <span className="font-mono-tech text-xs font-bold text-emerald-700 shrink-0">{deviceState.sensor.batteryPercent}%</span>
              </div>

              <div className="lx-card-inset p-3 flex items-center justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Smart Cylinder Stand</p>
                  <p className="text-[12px] font-medium text-[#475569]">
                    Total: <span className="font-mono-tech">{deviceState.measuredTotalWeightKg} kg</span> • Tare:{' '}
                    <span className="font-mono-tech">{deviceState.configuredTareWeightKg} kg</span>
                  </p>
                </div>
                <span className="font-mono-tech text-xs font-bold text-emerald-700 shrink-0">{deviceState.cylinderStand.batteryPercent}%</span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsDeviceStatusModalOpen(false);
                  onNavigate('device-scanning');
                }}
                className="lx-btn-secondary flex-1 min-h-[44px] px-3 text-xs cursor-pointer"
              >
                Pairing &amp; Devices
              </button>
              <button
                type="button"
                onClick={() => setIsDeviceStatusModalOpen(false)}
                className="lx-btn-primary flex-1 min-h-[44px] px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 size={14} />
                <span>Done</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
