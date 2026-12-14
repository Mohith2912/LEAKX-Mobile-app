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
  Activity,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Moon,
  History,
  FileText,
  Headphones,
  ShieldCheck,
  ShieldAlert,
  Battery,
  CheckCircle2,
  X,
  RefreshCw,
} from 'lucide-react';
import smartRegulatorImg from '../../assets/images/regenerated_image_1790746925963.png';
import cylinderStandImg from '../../assets/images/regenerated_image_1790746929204.png';
import bluetoothSensorImg from '../../assets/images/regenerated_image_1790749358138.png';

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

  const isLeakActive = Boolean(deviceState.sensor?.leakageDetected || deviceState.status === 'Critical');
  const isLowGas = deviceState.gasRemainingPercent <= 20;

  // Compute aggregate hardware health locally if backend hasn't populated it yet
  const computedIssues: string[] = deviceState.healthIssues ? [...deviceState.healthIssues] : [];
  if (!deviceState.healthIssues) {
    if (
      deviceState.regulator.batteryPercent <= 15 ||
      deviceState.regulator.connections.internet === 'Unavailable' ||
      deviceState.regulator.valveState === 'Unknown'
    ) {
      computedIssues.push('Smart Gas Regulator needs attention');
    }
    if (
      !deviceState.sensor.isOn ||
      deviceState.sensor.sensorState === 'Offline' ||
      deviceState.sensor.bluetoothStatus !== 'Connected' ||
      deviceState.sensor.batteryPercent <= 15 ||
      deviceState.sensor.leakageDetected
    ) {
      computedIssues.push(
        deviceState.sensor.leakageDetected
          ? 'Bluetooth Gas Sensor detected active LPG leak'
          : 'Bluetooth Gas Sensor is offline or disconnected'
      );
    }
    if (
      !deviceState.cylinderStand.isOn ||
      deviceState.cylinderStand.connectionState !== 'Connected' ||
      deviceState.cylinderStand.batteryPercent <= 15
    ) {
      computedIssues.push('Smart Cylinder Stand is powered off or disconnected');
    }
  }

  const healthStatus: 'Normal' | 'Abnormal' =
    deviceState.healthStatus || (computedIssues.length > 0 ? 'Abnormal' : 'Normal');
  const isAbnormal = healthStatus === 'Abnormal' || isLeakActive;

  const gasConsumedKg =
    deviceState.gasConsumedKg ??
    Number(Math.max(0, deviceState.ratedFillKg - deviceState.gasRemainingKg).toFixed(2));
  const daysRunning = deviceState.daysRunning ?? 14;

  const regulatorHealthy =
    deviceState.regulator.batteryPercent > 15 &&
    deviceState.regulator.connections.internet !== 'Unavailable' &&
    deviceState.regulator.valveState !== 'Unknown';
  const sensorHealthy =
    deviceState.sensor.isOn &&
    deviceState.sensor.sensorState !== 'Offline' &&
    deviceState.sensor.bluetoothStatus === 'Connected' &&
    deviceState.sensor.batteryPercent > 15 &&
    !deviceState.sensor.leakageDetected;
  const standHealthy =
    deviceState.cylinderStand.isOn &&
    deviceState.cylinderStand.connectionState === 'Connected' &&
    deviceState.cylinderStand.batteryPercent > 15;

  const handleRefresh = async () => {
    if (!onRefreshTelemetry) return;
    setIsRefreshing(true);
    try {
      await onRefreshTelemetry();
    } finally {
      setTimeout(() => setIsRefreshing(false), 350);
    }
  };

  const renderMiniConnection = (label: string, state: 'Connected' | 'Disconnected' | 'Unavailable', Icon: any) => {
    const isConnected = state === 'Connected';
    const isDisconnected = state === 'Disconnected';
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${
          isConnected
            ? 'bg-emerald-400/15 border-emerald-400/30 text-emerald-200'
            : isDisconnected
              ? 'bg-amber-400/15 border-amber-400/30 text-amber-200'
              : 'bg-white/10 border-white/15 text-slate-300'
        }`}
        title={`${label}: ${state}`}
      >
        <Icon size={10} className="shrink-0" />
        <span className="truncate">{label}</span>
      </span>
    );
  };

  // Large Circular Gauge SVG geometry
  const gaugeRadius = 64;
  const gaugeCirc = 2 * Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCirc * (1 - Math.min(100, Math.max(0, deviceState.gasRemainingPercent)) / 100);
  const gaugeStroke = isLeakActive ? '#EF4444' : isAbnormal || isLowGas ? '#F59E0B' : '#22C55E';

  const hardwareTiles = [
    {
      id: 'regulator',
      label: 'Regulator',
      subLabel: deviceState.regulator.valveState,
      percent: deviceState.regulator.batteryPercent,
      healthy: regulatorHealthy,
      img: smartRegulatorImg,
      onClick: () => onNavigate('remote-control'),
    },
    {
      id: 'sensor',
      label: 'Gas Sensor',
      subLabel: deviceState.sensor.isOn ? `${deviceState.sensor.ppmReading ?? 12} ppm` : 'OFF',
      percent: deviceState.sensor.batteryPercent,
      healthy: sensorHealthy,
      img: bluetoothSensorImg,
      onClick: () => onNavigate('bluetooth-sensor'),
    },
    {
      id: 'stand',
      label: 'Cyl. Stand',
      subLabel: deviceState.cylinderStand.isOn ? `${deviceState.gasRemainingKg} kg` : 'OFF',
      percent: deviceState.cylinderStand.batteryPercent,
      healthy: standHealthy,
      img: cylinderStandImg,
      onClick: () => onNavigate('remote-control'),
    },
  ];

  const quickAccessItems: Array<{
    id: string;
    title: string;
    subtitle: string;
    badge?: string;
    badgeTone?: string;
    iconBg: string;
    cardTone: string;
    Icon: any;
    onClick: () => void;
  }> = [
    {
      id: 'remote',
      title: 'Remote Control',
      subtitle: 'Valve, stand & sensor',
      badge: deviceState.valveState,
      badgeTone: deviceState.isValveOpen ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-700 border border-slate-200',
      iconBg: 'bg-[#0891B2] text-white',
      cardTone: '!bg-white/95 hover:!bg-sky-50/60',
      Icon: Sliders,
      onClick: () => onNavigate('remote-control'),
    },
    {
      id: 'monitoring',
      title: 'Monitoring',
      subtitle: 'Sessions & calendar',
      badge: 'Live',
      badgeTone: 'bg-cyan-50 text-[#0891B2] border border-cyan-200',
      iconBg: 'bg-[#0D9488] text-white',
      cardTone: '!bg-white/95 hover:!bg-teal-50/60',
      Icon: Activity,
      onClick: () => onNavigate('usage'),
    },
    {
      id: 'refill',
      title: 'Cylinder Refill',
      subtitle: deviceState.daysEstimated !== null ? `Est. ${deviceState.daysEstimated}d left` : 'Predict & book',
      badge: `${deviceState.gasRemainingPercent}%`,
      badgeTone: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
      iconBg: 'bg-emerald-600 text-white',
      cardTone: '!bg-white/95 hover:!bg-emerald-50/60',
      Icon: Fuel,
      onClick: () => onNavigate('cylinder-refill'),
    },
    {
      id: 'emergency',
      title: 'SOS Emergency',
      subtitle: 'Cut-off & Fire 101',
      badge: 'SOS',
      badgeTone: 'bg-red-600 text-white',
      iconBg: 'bg-red-600 text-white',
      cardTone: '!bg-rose-50/75 !border-red-200/80 hover:!bg-red-50',
      Icon: AlertTriangle,
      onClick: () => onNavigate('emergency'),
    },
    {
      id: 'night-mode',
      title: 'Night Mode',
      subtitle: deviceState.isNightModeEnabled ? 'Armed' : 'Off',
      iconBg: 'bg-indigo-600 text-white',
      cardTone: '!bg-white/95 hover:!bg-indigo-50/55',
      Icon: Moon,
      onClick: () => onNavigate('night-mode'),
    },
    {
      id: 'leak-history',
      title: 'Leak History',
      subtitle: 'Event logs',
      iconBg: 'bg-amber-600 text-white',
      cardTone: '!bg-white/95 hover:!bg-amber-50/55',
      Icon: History,
      onClick: () => onNavigate('leak-history'),
    },
    {
      id: 'reports',
      title: 'PDF Reports',
      subtitle: 'Export usage',
      iconBg: 'bg-[#08111E] text-white',
      cardTone: '!bg-white/95 hover:!bg-slate-50',
      Icon: FileText,
      onClick: () => onNavigate('reports'),
    },
    {
      id: 'support',
      title: 'Support',
      subtitle: 'Service & help',
      iconBg: 'bg-cyan-700 text-white',
      cardTone: '!bg-white/95 hover:!bg-cyan-50/55',
      Icon: Headphones,
      onClick: () => onNavigate('support'),
    },
  ];

  return (
    <div className="lx-page w-full h-full min-h-0 flex flex-col select-none relative overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col pb-4">
        {/* Obsidian-Navy Unified Header with Large Circular Hero Gauge */}
        <header className="lx-header relative px-4 pt-4 pb-5 shrink-0 overflow-hidden">
          <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-10 w-44 h-44 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />

          {/* Greeting Row */}
          <div className="relative flex items-center justify-between gap-2 mb-3 z-10">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="shrink-0 flex items-center justify-center opacity-90">
                <LeakXLogo size="sm" showText={false} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-cyan-200/85 leading-tight truncate">{greeting},</p>
                <h1 className="font-display text-[16px] font-bold text-white tracking-tight leading-tight truncate">{userName}</h1>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                aria-label="Refresh telemetry"
                className="lx-header-btn w-8.5 h-8.5 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                aria-label="Notifications"
                className="lx-header-btn relative w-8.5 h-8.5 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <Bell size={14} />
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-red-600 text-white font-mono-tech text-[9px] font-bold flex items-center justify-center">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                aria-label="Settings"
                className="lx-header-btn w-8.5 h-8.5 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <Settings size={14} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                aria-label="Profile"
                className="lx-header-btn w-8.5 h-8.5 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <User size={14} />
              </button>
            </div>
          </div>

          {/* TOP DEVICE STATUS & CONNECTIVITY STRIP (Tappable to see all devices) */}
          <button
            type="button"
            onClick={() => setIsDeviceStatusModalOpen(true)}
            className="relative z-10 w-full mb-3 px-3 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/[0.12] border border-white/15 flex items-center justify-between gap-2 cursor-pointer transition-all duration-200 active:scale-[0.99]"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-display text-[10px] font-bold shrink-0 ${
                  isAbnormal
                    ? 'bg-red-500/25 text-red-200 border border-red-400/40'
                    : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35'
                }`}
              >
                {isAbnormal ? <ShieldAlert size={11} /> : <ShieldCheck size={11} />}
                <span>Device Status: {isAbnormal ? 'Abnormal' : 'Normal'}</span>
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {renderMiniConnection('Net', deviceState.connections.internet, Wifi)}
              {renderMiniConnection('BLE', deviceState.connections.bluetooth, Bluetooth)}
              {renderMiniConnection('SIM', deviceState.connections.simGsm, Signal)}
              <ChevronRight size={13} className="text-slate-300 ml-0.5" />
            </div>
          </button>

          {/* Active Leakage Alert Banner */}
          {isLeakActive && (
            <button
              type="button"
              onClick={() => onNavigate('emergency')}
              className="relative z-10 w-full mb-3 p-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 border border-red-300/40 text-white flex items-center justify-between gap-2 shadow-lg cursor-pointer animate-pulse"
            >
              <div className="flex items-center gap-2.5 text-left min-w-0 flex-1">
                <ShieldAlert size={18} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[12px] font-bold truncate">GAS LEAKAGE DETECTED</p>
                  <p className="text-[10px] font-medium text-red-100 truncate">
                    {deviceState.valveClosureConfirmed
                      ? 'Gas supply isolated • Valve closure confirmed'
                      : 'Tap for Emergency SOS & safety instructions'}
                  </p>
                </div>
              </div>
              <ChevronRight size={16} className="shrink-0" />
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

          {/* ENLARGED CENTERED CIRCULAR GAS DASHBOARD GAUGE */}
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
            aria-expanded={isDashboardExpanded}
            className="relative z-10 w-full surface-glass-dark rounded-[26px] pt-4 pb-3.5 px-4 cursor-pointer transition-all duration-300"
          >
            <div className="flex items-center justify-between text-[10px] font-mono-tech text-cyan-200/80 mb-1">
              <span>VALVE: <strong className="text-white">{deviceState.valveState.toUpperCase()}</strong></span>
              <span className="inline-flex items-center gap-1 text-cyan-200">
                <span>{isDashboardExpanded ? 'Hide specs' : 'Tap for specs'}</span>
                {isDashboardExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </span>
            </div>

            {/* Large Circular Gauge */}
            <div className="flex flex-col items-center justify-center my-1.5">
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="w-40 h-40 -rotate-90" viewBox="0 0 160 160">
                  <circle
                    cx="80"
                    cy="80"
                    r={gaugeRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="13"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r={gaugeRadius}
                    fill="none"
                    stroke={gaugeStroke}
                    strokeWidth="13"
                    strokeLinecap="round"
                    strokeDasharray={gaugeCirc}
                    strokeDashoffset={gaugeOffset}
                    style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease' }}
                  />
                </svg>

                <span className="absolute top-1 text-[8px] font-mono-tech text-slate-300/80">50</span>
                <span className="absolute right-1 text-[8px] font-mono-tech text-slate-300/80">75</span>
                <span className="absolute left-1 text-[8px] font-mono-tech text-slate-300/80">25</span>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono-tech text-[38px] font-bold leading-none text-white tracking-tight">
                    {deviceState.gasRemainingPercent}%
                  </span>
                  <span className="text-[11px] font-medium text-slate-200 mt-1">Gas Remaining</span>
                  <span
                    className={`mt-1 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isAbnormal ? 'bg-red-500/20 text-red-200' : 'bg-emerald-500/20 text-emerald-200'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isAbnormal ? 'bg-red-400' : 'bg-emerald-400'}`} />
                    {isAbnormal ? 'Abnormal' : 'Normal'}
                  </span>
                </div>
              </div>
            </div>

            {/* 3 Hero Metrics Under Circular Gauge (Remaining kg | Days Running | Consumed kg) */}
            <div className="mt-2 pt-3 border-t border-white/15 grid grid-cols-3 divide-x divide-white/15 text-center">
              <div className="px-1 min-w-0">
                <p className="font-mono-tech text-[15px] font-bold text-white leading-tight truncate">
                  {deviceState.gasRemainingKg} kg
                </p>
                <p className="text-[10px] text-cyan-200/80 font-medium mt-0.5 truncate">Remaining</p>
              </div>
              <div className="px-1 min-w-0">
                <p className="font-mono-tech text-[15px] font-bold text-white leading-tight truncate">
                  {daysRunning} days
                </p>
                <p className="text-[10px] text-cyan-200/80 font-medium mt-0.5 truncate">
                  {deviceState.daysEstimated !== null ? `~${deviceState.daysEstimated}d left` : 'Days Active'}
                </p>
              </div>
              <div className="px-1 min-w-0">
                <p className="font-mono-tech text-[15px] font-bold text-cyan-300 leading-tight truncate">
                  {gasConsumedKg} kg
                </p>
                <p className="text-[10px] text-cyan-200/80 font-medium mt-0.5 truncate">Consumed</p>
              </div>
            </div>

            {/* Expanded Technical Telemetry */}
            {isDashboardExpanded && (
              <div className="mt-3 pt-3 border-t border-white/15 grid grid-cols-2 gap-2 text-left">
                <div className="rounded-xl bg-white/10 p-2.5 border border-white/10 min-w-0">
                  <p className="text-[10px] text-cyan-100/75">Stand Total Weight</p>
                  <p className="font-mono-tech text-xs font-bold text-white">
                    {deviceState.measuredTotalWeightKg} kg <span className="text-slate-300 font-normal">(Tare {deviceState.configuredTareWeightKg}kg)</span>
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5 border border-white/10 min-w-0">
                  <p className="text-[10px] text-cyan-100/75">Night Mode</p>
                  <p className="font-display text-xs font-bold text-white truncate">
                    {deviceState.isNightModeEnabled ? 'Armed' : 'Off'} • <span className="font-mono-tech font-normal">{deviceState.nightModeStart}</span>
                  </p>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <div className="px-4 py-4 space-y-4 flex-1">
          {/* COMPACT CONNECTED HARDWARE WITH IMAGE BACKGROUND + CENTERED % + BOTTOM NAME */}
          <section aria-label="Connected Hardware Devices">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h2 className="lx-section-title">Connected Hardware</h2>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold text-[#059669] bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
                <Battery size={11} className="shrink-0" />
                <span>Min {deviceState.batteryPercent}%</span>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {hardwareTiles.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={tile.onClick}
                  className="lx-card relative overflow-hidden p-2.5 flex flex-col items-center justify-between min-h-[104px] cursor-pointer active:scale-[0.97] hover:shadow-md transition-all duration-200 group"
                >
                  {/* Subtle Health Dot + Mini Battery */}
                  <div className="w-full flex items-center justify-between z-10">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        tile.healthy ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'
                      }`}
                    />
                    <Battery
                      size={11}
                      className={tile.percent <= 20 ? 'text-red-500' : 'text-[#64748B]'}
                    />
                  </div>

                  {/* Device Image Background + Centered Percentage Overlay */}
                  <div className="relative w-14 h-12 my-1 flex items-center justify-center">
                    <img
                      src={tile.img}
                      alt={tile.label}
                      className="w-12 h-12 object-contain opacity-35 group-hover:opacity-45 group-hover:scale-105 transition-all duration-200 select-none pointer-events-none"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute font-mono-tech text-[14px] font-extrabold text-[#091220] bg-white/90 border border-slate-200/80 px-1.5 py-0.5 rounded-lg shadow-xs">
                      {tile.percent}%
                    </span>
                  </div>

                  {/* Device Name & Micro State Bottom */}
                  <div className="w-full text-center z-10 min-w-0">
                    <p className="font-display text-[11px] font-bold text-[#0B1526] truncate leading-tight">
                      {tile.label}
                    </p>
                    <p
                      className={`font-mono-tech text-[9px] font-semibold truncate ${
                        tile.healthy ? 'text-[#059669]' : 'text-red-600'
                      }`}
                    >
                      {tile.subLabel}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* COMPLETE BENTO QUICK ACCESS GRID (No Claymorphism) */}
          <section aria-label="Quick Access">
            <h2 className="lx-section-title mb-2.5">Quick Access</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {quickAccessItems.map((item) => {
                const Icon = item.Icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className={`surface-bento ${item.cardTone} p-3 min-h-[82px] flex flex-col justify-between text-left cursor-pointer min-w-0 hover:-translate-y-0.5`}
                  >
                    <div className="flex items-center justify-between gap-1.5 w-full">
                      <div className={`w-9 h-9 rounded-xl ${item.iconBg} flex items-center justify-center shadow-xs shrink-0`}>
                        <Icon size={17} />
                      </div>
                      {item.badge && (
                        <span className={`font-mono-tech text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${item.badgeTone}`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 min-w-0 w-full">
                      <p className="font-display text-[12px] font-bold text-[#091220] truncate">{item.title}</p>
                      <p className="text-[10px] font-medium text-[#334155] truncate">{item.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Hardware & Health Status Modal (Shows All Connected Devices + Normal/Abnormal Rollup) */}
      {isDeviceStatusModalOpen && (
        <div className="lx-modal-backdrop absolute inset-0 z-50 bg-[#08111E]/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="lx-modal-panel lx-card w-full max-w-[360px] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display text-[15px] font-bold text-[#0B1526] truncate">All Connected Devices</h3>
                <p className={`font-display text-[11px] font-bold ${isAbnormal ? 'text-red-600' : 'text-[#059669]'}`}>
                  Overall Health: {healthStatus}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDeviceStatusModalOpen(false)}
                aria-label="Close"
                className="lx-btn-secondary w-9 h-9 rounded-full flex items-center justify-center text-[#475569] cursor-pointer shrink-0"
              >
                <X size={17} />
              </button>
            </div>

            {computedIssues.length > 0 && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-2.5 text-[11px] text-red-800 space-y-1">
                {computedIssues.map((issue, idx) => (
                  <p key={idx} className="font-medium flex items-center gap-1.5">
                    <ShieldAlert size={13} className="shrink-0 text-red-600" />
                    <span>{issue}</span>
                  </p>
                ))}
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsDeviceStatusModalOpen(false);
                  onNavigate('remote-control');
                }}
                className="lx-card-inset w-full p-3 flex items-center justify-between gap-2.5 text-left cursor-pointer hover:bg-slate-200/70 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <img src={smartRegulatorImg} alt="Smart Regulator" className="w-9 h-9 object-contain shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Smart Gas Regulator</p>
                    <p className="text-[11px] font-medium text-[#475569] truncate">
                      Valve: {deviceState.regulator.valveState} • Net: {deviceState.connections.internet}
                    </p>
                  </div>
                </div>
                <span className={`font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${regulatorHealthy ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                  {regulatorHealthy ? `${deviceState.regulator.batteryPercent}%` : 'Fault'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsDeviceStatusModalOpen(false);
                  onNavigate('bluetooth-sensor');
                }}
                className="lx-card-inset w-full p-3 flex items-center justify-between gap-2.5 text-left cursor-pointer hover:bg-slate-200/70 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <img src={bluetoothSensorImg} alt="Bluetooth Sensor" className="w-9 h-9 object-contain shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Bluetooth Gas Sensor</p>
                    <p className="text-[11px] font-medium text-[#475569] truncate">
                      {deviceState.sensor.isOn ? `BLE ${deviceState.sensor.bluetoothStatus} • ${deviceState.sensor.sensorState}` : 'Powered OFF'}
                    </p>
                  </div>
                </div>
                <span className={`font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${sensorHealthy ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                  {sensorHealthy ? `${deviceState.sensor.batteryPercent}%` : 'Abnormal'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsDeviceStatusModalOpen(false);
                  onNavigate('remote-control');
                }}
                className="lx-card-inset w-full p-3 flex items-center justify-between gap-2.5 text-left cursor-pointer hover:bg-slate-200/70 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <img src={cylinderStandImg} alt="Cylinder Stand" className="w-9 h-9 object-contain shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[13px] font-bold text-[#0B1526] truncate">Smart Cylinder Stand</p>
                    <p className="text-[11px] font-medium text-[#475569] truncate">
                      {deviceState.cylinderStand.isOn ? `${deviceState.measuredTotalWeightKg} kg • Pos (${deviceState.cylinderStand.positionX ?? 0}, ${deviceState.cylinderStand.positionY ?? 0})` : 'Powered OFF'}
                    </p>
                  </div>
                </div>
                <span className={`font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${standHealthy ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                  {standHealthy ? `${deviceState.cylinderStand.batteryPercent}%` : 'Abnormal'}
                </span>
              </button>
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
                Manage Pairing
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
