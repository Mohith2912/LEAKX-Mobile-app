import React, { useState, useEffect } from 'react';
import { DeviceStatus, Screen } from '../../types';
import { LeakXLogo } from '../common/LeakXLogo';
import { BarsWithTrendChart, BarTrendPoint } from '../common/BarsWithTrendChart';
import {
  SculptedAlertEmblem,
  SculptedBellEmblem,
  SculptedRemoteEmblem,
  SculptedSignalEmblem,
} from '../common/BrandIcons';
import { leakxApi } from '../../utils/leakxApi';
import {
  Bell,
  Settings,
  Wifi,
  Bluetooth,
  Signal,
  Fuel,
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
  ArrowUpRight,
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

const DEFAULT_HOME_TREND: BarTrendPoint[] = [
  { id: 1, label: 'D1', value: 310, unitLabel: '310g', secondaryLabel: 'Est. ₹19.7', detailHint: 'Day 1 • 2 sessions' },
  { id: 2, label: 'D2', value: 390, unitLabel: '390g', secondaryLabel: 'Est. ₹24.8', detailHint: 'Day 2 • 3 sessions' },
  { id: 3, label: 'D3', value: 340, unitLabel: '340g', secondaryLabel: 'Est. ₹21.6', detailHint: 'Day 3 • 2 sessions' },
  { id: 4, label: 'D4', value: 480, unitLabel: '480g', secondaryLabel: 'Est. ₹30.5', detailHint: 'Day 4 • Peak flame' },
  { id: 5, label: 'D5', value: 360, unitLabel: '360g', secondaryLabel: 'Est. ₹22.9', detailHint: 'Day 5 • 2 sessions' },
  { id: 6, label: 'D6', value: 290, unitLabel: '290g', secondaryLabel: 'Est. ₹18.4', detailHint: 'Day 6 • Eco burn' },
  { id: 7, label: 'D7', value: 410, unitLabel: '410g', secondaryLabel: 'Est. ₹26.1', detailHint: 'Today • 3 sessions' },
];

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
  const [homeTrendPoints, setHomeTrendPoints] = useState<BarTrendPoint[]>(DEFAULT_HOME_TREND);
  const [selectedTrendDay, setSelectedTrendDay] = useState<string | number>(7);

  useEffect(() => {
    let active = true;
    leakxApi
      .getUsage()
      .then((res) => {
        if (!active || !res?.trendSeries?.['7days']?.length) return;
        const pts = res.trendSeries['7days'].map((pt) => ({
          id: pt.day,
          label: pt.label,
          value: pt.val,
          unitLabel: `${pt.val}g`,
          secondaryLabel: `Est. ₹${pt.estimatedCostInr.toFixed(1)}`,
          detailHint: `Day ${pt.day} • ${pt.val}g consumed (Est. ₹${pt.estimatedCostInr.toFixed(1)})`,
        }));
        setHomeTrendPoints(pts);
        setSelectedTrendDay(pts[pts.length - 1]?.id ?? 7);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const isLeakActive = Boolean(deviceState.sensor?.leakageDetected || deviceState.status === 'Critical');
  const isLowGas = deviceState.gasRemainingPercent <= 20;
  const lowBattThreshold = deviceState.thresholds?.lowBatteryPercent ?? 20;

  const computedIssues: string[] = deviceState.healthIssues ? [...deviceState.healthIssues] : [];
  if (!deviceState.healthIssues) {
    if (
      deviceState.regulator.batteryPercent <= lowBattThreshold ||
      deviceState.regulator.connections.internet === 'Unavailable' ||
      deviceState.regulator.valveState === 'Unknown'
    ) {
      computedIssues.push('Smart Gas Regulator needs attention');
    }
    if (
      !deviceState.sensor.isOn ||
      deviceState.sensor.sensorState === 'Offline' ||
      deviceState.sensor.bluetoothStatus !== 'Connected' ||
      deviceState.sensor.batteryPercent <= lowBattThreshold ||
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
      deviceState.cylinderStand.batteryPercent <= lowBattThreshold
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
    deviceState.regulator.batteryPercent > lowBattThreshold &&
    deviceState.regulator.connections.internet !== 'Unavailable' &&
    deviceState.regulator.valveState !== 'Unknown';
  const sensorHealthy =
    deviceState.sensor.isOn &&
    deviceState.sensor.sensorState !== 'Offline' &&
    deviceState.sensor.bluetoothStatus === 'Connected' &&
    deviceState.sensor.batteryPercent > lowBattThreshold &&
    !deviceState.sensor.leakageDetected;
  const standHealthy =
    deviceState.cylinderStand.isOn &&
    deviceState.cylinderStand.connectionState === 'Connected' &&
    deviceState.cylinderStand.batteryPercent > lowBattThreshold;

  const handleRefresh = async () => {
    if (!onRefreshTelemetry) return;
    setIsRefreshing(true);
    try {
      await onRefreshTelemetry();
    } finally {
      setTimeout(() => setIsRefreshing(false), 350);
    }
  };

  const renderMiniConnection = (
    label: string,
    state: 'Connected' | 'Disconnected' | 'Unavailable',
    Icon: any
  ) => {
    const isConnected = state === 'Connected';
    const isDisconnected = state === 'Disconnected';
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${
          isConnected
            ? 'bg-[#0891B2]/20 border-[#0891B2]/45 text-white'
            : 'bg-white/10 border-white/25 text-white/75'
        }`}
        title={`${label}: ${state}`}
      >
        <Icon
          size={10}
          className={`shrink-0 ${
            isConnected ? 'text-emerald-400' : isDisconnected ? 'text-amber-400' : 'text-white/65'
          }`}
        />
        <span className="truncate">{label}</span>
      </span>
    );
  };

  // Precision Multi-Ring Tank Gauge Math
  const clampedPct = Math.min(100, Math.max(0, deviceState.gasRemainingPercent));
  const gaugeRadius = 68;
  const gaugeCirc = 2 * Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCirc * (1 - clampedPct / 100);
  const tipAngle = -Math.PI / 2 + (clampedPct / 100) * 2 * Math.PI;
  const tipX = 88 + gaugeRadius * Math.cos(tipAngle);
  const tipY = 88 + gaugeRadius * Math.sin(tipAngle);
  const tipColor = isLeakActive ? '#EF4444' : isAbnormal || isLowGas ? '#F59E0B' : '#22D3EE';

  const hardwareTiles = [
    {
      id: 'regulator',
      label: 'Regulator',
      subLabel: deviceState.regulator.valveState,
      percent: deviceState.regulator.batteryPercent,
      healthy: regulatorHealthy,
      isOffline: deviceState.regulator.valveState === 'Unknown' || deviceState.regulator.connections.internet === 'Unavailable',
      img: smartRegulatorImg,
      onClick: () => onNavigate('remote-control'),
    },
    {
      id: 'sensor',
      label: 'Gas Sensor',
      subLabel: deviceState.sensor.isOn ? `${deviceState.sensor.ppmReading ?? 12} ppm` : 'OFF',
      percent: deviceState.sensor.batteryPercent,
      healthy: sensorHealthy,
      isOffline: !deviceState.sensor.isOn || deviceState.sensor.sensorState === 'Offline' || deviceState.sensor.bluetoothStatus !== 'Connected',
      img: bluetoothSensorImg,
      onClick: () => onNavigate('bluetooth-sensor'),
    },
    {
      id: 'stand',
      label: 'Cyl. Stand',
      subLabel: deviceState.cylinderStand.isOn ? `${deviceState.gasRemainingKg} kg` : 'OFF',
      percent: deviceState.cylinderStand.batteryPercent,
      healthy: standHealthy,
      isOffline: !deviceState.cylinderStand.isOn || deviceState.cylinderStand.connectionState !== 'Connected',
      img: cylinderStandImg,
      onClick: () => onNavigate('remote-control'),
    },
  ];

  const quickAccessItems: Array<{
    id: string;
    title: string;
    subtitle: string;
    badge?: string;
    highlighted?: boolean;
    inverted?: boolean;
    iconBg: string;
    Emblem?: React.FC<{ className?: string }>;
    Icon?: any;
    iconColor?: string;
    onClick: () => void;
  }> = [
    {
      id: 'remote',
      title: 'Remote Control',
      subtitle: 'Valve & stand',
      badge: deviceState.valveState,
      highlighted: deviceState.isValveOpen,
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10',
      Emblem: SculptedRemoteEmblem,
      onClick: () => onNavigate('remote-control'),
    },
    {
      id: 'night-mode',
      title: 'Night Mode',
      subtitle: deviceState.isNightModeEnabled ? 'Armed' : 'Off',
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10',
      iconColor: 'text-indigo-600',
      Icon: Moon,
      onClick: () => onNavigate('night-mode'),
    },
    {
      id: 'notifications',
      title: 'Alerts',
      subtitle: unreadNotifsCount > 0 ? `${unreadNotifsCount} unread` : 'All read',
      badge: unreadNotifsCount > 0 ? `${unreadNotifsCount}` : undefined,
      highlighted: unreadNotifsCount > 0,
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10',
      Emblem: SculptedBellEmblem,
      onClick: () => onNavigate('notifications'),
    },
    {
      id: 'monitoring',
      title: 'Monitoring',
      subtitle: 'Live burn',
      badge: 'Live',
      highlighted: true,
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10',
      Emblem: SculptedSignalEmblem,
      onClick: () => onNavigate('usage'),
    },
    {
      id: 'refill',
      title: 'Refill',
      subtitle: deviceState.daysEstimated !== null ? `${deviceState.daysEstimated}d left` : 'Book now',
      badge: `${deviceState.gasRemainingPercent}%`,
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10',
      iconColor: 'text-emerald-600',
      Icon: Fuel,
      onClick: () => onNavigate('cylinder-refill'),
    },
    {
      id: 'reports',
      title: 'PDF Reports',
      subtitle: 'Export data',
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10',
      iconColor: 'text-[#0891B2]',
      Icon: FileText,
      onClick: () => onNavigate('reports'),
    },
    {
      id: 'leak-history',
      title: 'Leak History',
      subtitle: 'Event logs',
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10',
      iconColor: 'text-amber-600',
      Icon: History,
      onClick: () => onNavigate('leak-history'),
    },
    {
      id: 'emergency',
      title: 'Emergency',
      subtitle: 'SOS cut-off',
      badge: 'SOS',
      inverted: true,
      iconBg: 'bg-white/10 border border-white/15',
      Emblem: SculptedAlertEmblem,
      onClick: () => onNavigate('emergency'),
    },
    {
      id: 'support',
      title: 'Support',
      subtitle: '24/7 help',
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10',
      iconColor: 'text-sky-600',
      Icon: Headphones,
      onClick: () => onNavigate('support'),
    },
  ];

  return (
    <div className="lx-page w-full h-full min-h-0 flex flex-col select-none relative overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar flex flex-col pb-10">
        {/* Obsidian Unified Hero Canopy */}
        <header className="lx-header relative px-4 pt-4 pb-5 shrink-0 overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -top-12 -right-10 w-52 h-52 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(8, 145, 178, 0.22) 0%, transparent 70%)' }}
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(8, 145, 178, 0.14) 0%, transparent 70%)' }}
          />

          {/* Greeting & 3-Button Action Cluster */}
          <div className="relative flex items-center justify-between gap-2 mb-3 z-10">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="shrink-0 flex items-center justify-center opacity-95">
                <LeakXLogo size="sm" showText={true} onDarkBackground={true} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-[#0891B2] leading-tight truncate">{greeting},</p>
                <h1 className="font-display text-[18px] font-bold text-white tracking-tight leading-tight truncate">
                  {userName}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                aria-label="Refresh telemetry"
                className="lx-header-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <RefreshCw size={15} className={isRefreshing ? 'animate-spin' : ''} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                aria-label="Notifications"
                className="lx-header-btn relative w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <Bell size={16} />
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#0891B2] text-white font-mono-tech text-[9px] font-bold flex items-center justify-center shadow-xs">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                aria-label="Settings"
                className="lx-header-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <Settings size={16} />
              </button>
            </div>
          </div>

          {/* Organised Center-Aligned Comms & Health Bar (Preserves real telemetry & modal) */}
          <button
            type="button"
            onClick={() => setIsDeviceStatusModalOpen(true)}
            className="relative z-10 w-full mb-3 px-3 py-2.5 rounded-2xl bg-white/[0.07] hover:bg-white/[0.11] border border-white/12 flex flex-col gap-2 cursor-pointer transition-colors active:scale-[0.99]"
          >
            <div className="w-full flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                {isAbnormal ? (
                  <ShieldAlert size={13} className="text-red-400 shrink-0" />
                ) : (
                  <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
                )}
                <span className="font-display text-[11px] font-bold text-white truncate">
                  System: {isAbnormal ? 'Attention' : 'Normal'}
                </span>
              </div>
              <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#0891B2] shrink-0">
                <span>Connectivity</span>
                <ChevronRight size={12} />
              </span>
            </div>

            <div className="w-full flex items-center justify-center gap-2 pt-1.5 border-t border-white/10">
              {renderMiniConnection('Bluetooth', deviceState.connections.bluetooth, Bluetooth)}
              {renderMiniConnection('GSM', deviceState.connections.simGsm, Signal)}
              {renderMiniConnection('Internet', deviceState.connections.internet, Wifi)}
            </div>
          </button>

          {/* Active Leakage Alert Banner */}
          {isLeakActive && (
            <button
              type="button"
              onClick={() => onNavigate('emergency')}
              className="relative z-10 w-full mb-3 p-3 rounded-2xl bg-white border-2 border-[#0891B2] text-[#091220] flex items-center justify-between gap-2 shadow-lg cursor-pointer animate-pulse"
            >
              <div className="flex items-center gap-2.5 text-left min-w-0 flex-1">
                <ShieldAlert size={18} className="shrink-0 text-red-600" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[12px] font-extrabold text-[#091220] truncate">
                    GAS LEAKAGE DETECTED
                  </p>
                  <p className="text-[10px] font-semibold text-[#0891B2] truncate">
                    {deviceState.valveClosureConfirmed
                      ? 'Gas supply isolated • Valve closure confirmed'
                      : 'Tap for Emergency SOS & safety instructions'}
                  </p>
                </div>
              </div>
              <ChevronRight size={16} className="shrink-0 text-[#091220]" />
            </button>
          )}

          {/* Guest Banner */}
          {isGuest && (
            <div className="relative z-10 mb-3 px-3.5 py-2 rounded-2xl bg-white/10 border border-[#0891B2]/50 flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-white min-w-0 truncate">Guest preview mode</span>
              {onUpgradeFromGuest && (
                <button
                  type="button"
                  onClick={onUpgradeFromGuest}
                  className="px-2.5 py-1 rounded-xl bg-[#0891B2] text-white font-display text-[10px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Create Account
                </button>
              )}
            </div>
          )}

          {/* Precision Multi-Ring Telemetry Hero Cluster (Tap to Expand) */}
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
            className="relative z-10 w-full rounded-[22px] bg-white/[0.05] hover:bg-white/[0.08] border border-white/12 pt-3 pb-3.5 px-3.5 cursor-pointer transition-colors"
          >
            {/* Top Telemetry Header Row */}
            <div className="flex items-center justify-between text-[10px] font-mono-tech text-white/80 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.07] border border-white/10">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    deviceState.isValveOpen ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                <span>
                  VALVE: <strong className="text-[#0891B2]">{deviceState.valveState.toUpperCase()}</strong>
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-[#0891B2] font-semibold">
                <span>{isDashboardExpanded ? 'Hide specs' : 'Tap for specs'}</span>
                {isDashboardExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </span>
            </div>

            {/* Precision Gradient Circular Tank Gauge */}
            <div className="flex flex-col items-center justify-center my-1">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-44 h-44 overflow-visible" viewBox="0 0 176 176">
                  <defs>
                    <linearGradient id="lxTankArc" x1="0%" y1="0%" x2="100%" y2="100%">
                      {isLeakActive ? (
                        <>
                          <stop offset="0%" stopColor="#F87171" />
                          <stop offset="100%" stopColor="#DC2626" />
                        </>
                      ) : isAbnormal || isLowGas ? (
                        <>
                          <stop offset="0%" stopColor="#FBBF24" />
                          <stop offset="100%" stopColor="#F59E0B" />
                        </>
                      ) : (
                        <>
                          <stop offset="0%" stopColor="#22D3EE" />
                          <stop offset="100%" stopColor="#0891B2" />
                        </>
                      )}
                    </linearGradient>
                    <filter id="lxTipGlow" x="-60%" y="-60%" width="220%" height="220%">
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Outer Calibrated Tick Ring */}
                  <circle
                    cx="88"
                    cy="88"
                    r="80"
                    fill="none"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="1.5"
                    strokeDasharray="2 7"
                  />

                  {/* Background Track */}
                  <circle
                    cx="88"
                    cy="88"
                    r={gaugeRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.11)"
                    strokeWidth="11"
                  />

                  {/* Subtle Inner Concentric Ring */}
                  <circle
                    cx="88"
                    cy="88"
                    r="54"
                    fill="rgba(8,17,30,0.45)"
                    stroke="rgba(8,145,178,0.22)"
                    strokeWidth="1"
                  />

                  {/* Gradient Progress Arc (starts at 12 o'clock) */}
                  <circle
                    cx="88"
                    cy="88"
                    r={gaugeRadius}
                    fill="none"
                    stroke="url(#lxTankArc)"
                    strokeWidth="11"
                    strokeLinecap="round"
                    strokeDasharray={gaugeCirc}
                    strokeDashoffset={gaugeOffset}
                    transform="rotate(-90 88 88)"
                    style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />

                  {/* Glowing Live Tip Indicator */}
                  {clampedPct > 0 && (
                    <circle
                      cx={tipX}
                      cy={tipY}
                      r="5.5"
                      fill="#FFFFFF"
                      stroke={tipColor}
                      strokeWidth="3"
                      filter="url(#lxTipGlow)"
                    />
                  )}
                </svg>

                {/* Center Telemetry Readout */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="font-mono-tech text-[38px] font-bold leading-none text-white tracking-tight">
                    {clampedPct}%
                  </span>
                  <span className="text-[10px] font-semibold tracking-wider uppercase text-white/70 mt-1">
                    Gas Remaining
                  </span>
                  <span
                    className={`mt-1.5 inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      isAbnormal || isLowGas
                        ? 'bg-white text-[#091220]'
                        : 'bg-[#0891B2]/25 text-white border border-[#0891B2]/50'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isLeakActive ? 'bg-red-500' : isAbnormal ? 'bg-amber-500' : 'bg-emerald-400'
                      }`}
                    />
                    {isAbnormal ? 'Abnormal' : 'Normal'}
                  </span>
                </div>
              </div>
            </div>

            {/* 3 Glassmorphic Hero KPI Pills (Remaining | Est. Days Left | Consumed) */}
            <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-white/[0.07] border border-white/10 py-2 px-1.5 min-w-0">
                <p className="font-mono-tech text-[14px] font-bold text-white leading-tight truncate">
                  {deviceState.gasRemainingKg} kg
                </p>
                <p className="text-[10px] text-[#0891B2] font-semibold mt-0.5 truncate">Remaining</p>
              </div>
              <div className="rounded-2xl bg-white/[0.07] border border-white/10 py-2 px-1.5 min-w-0">
                <p className="font-mono-tech text-[14px] font-bold text-white leading-tight truncate">
                  {deviceState.daysEstimated !== null ? `~${deviceState.daysEstimated} days` : `${daysRunning} days`}
                </p>
                <p className="text-[10px] text-[#0891B2] font-semibold mt-0.5 truncate">
                  {deviceState.daysEstimated !== null ? `${daysRunning}d active` : 'Days Active'}
                </p>
              </div>
              <div className="rounded-2xl bg-white/[0.07] border border-white/10 py-2 px-1.5 min-w-0">
                <p className="font-mono-tech text-[14px] font-bold text-[#0891B2] leading-tight truncate">
                  {gasConsumedKg} kg
                </p>
                <p className="text-[10px] text-white/75 font-medium mt-0.5 truncate">Consumed</p>
              </div>
            </div>

            {/* Expandable Hardware Technical Specs Drawer */}
            {isDashboardExpanded && (
              <div className="mt-3 pt-3 border-t border-white/15 grid grid-cols-2 gap-2 text-left animate-fade-in">
                <div className="rounded-xl bg-white/10 p-2.5 border border-white/10 min-w-0">
                  <p className="text-[10px] text-[#0891B2] font-semibold">Stand / Tare Weight</p>
                  <p className="font-mono-tech text-xs font-bold text-white">
                    {deviceState.measuredTotalWeightKg} kg{' '}
                    <span className="text-white/65 font-normal">({deviceState.configuredTareWeightKg}kg tare)</span>
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5 border border-white/10 min-w-0">
                  <p className="text-[10px] text-[#0891B2] font-semibold">Night Mode Window</p>
                  <p className="font-display text-xs font-bold text-white truncate">
                    {deviceState.isNightModeEnabled ? 'Armed' : 'Off'} •{' '}
                    <span className="font-mono-tech font-normal">{deviceState.nightModeStart}</span>
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5 border border-white/10 min-w-0">
                  <p className="text-[10px] text-[#0891B2] font-semibold">Sensor Air Quality</p>
                  <p className="font-mono-tech text-xs font-bold text-white truncate">
                    {deviceState.sensor.airQuality} ({deviceState.sensor.ppmReading ?? 12} ppm)
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5 border border-white/10 min-w-0">
                  <p className="text-[10px] text-[#0891B2] font-semibold">Live Burn Rate</p>
                  <p className="font-mono-tech text-xs font-bold text-white truncate">
                    {deviceState.averageDailyConsumptionKg} kg/day
                  </p>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Main Scrollable Bento Body */}
        <div className="px-4 py-4 space-y-4 flex-1">
          {/* 1. Compact Connected Hardware Trio (Product Photo + Centered Battery % + Device Name) */}
          <section aria-label="Connected Hardware Devices">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h2 className="lx-section-title">Connected Hardware</h2>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/30 px-2.5 py-0.5 rounded-full">
                <Battery size={11} className="shrink-0 text-emerald-600" />
                <span>Min {deviceState.batteryPercent}%</span>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {hardwareTiles.map((tile) => {
                const isLow = tile.percent <= lowBattThreshold;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={tile.onClick}
                    className="surface-bento relative overflow-hidden !rounded-[22px] p-2.5 flex flex-col items-center justify-between min-h-[112px] cursor-pointer group hover:-translate-y-0.5 transition-all"
                  >
                    <div className="w-full text-center z-10 min-w-0 mb-1">
                      <p className="font-display text-[11px] font-bold text-[#091220] truncate leading-tight">
                        {tile.label}
                      </p>
                      <p
                        className={`font-mono-tech text-[9px] font-semibold truncate ${
                          tile.healthy ? 'text-[#0891B2]' : 'text-[#091220]'
                        }`}
                      >
                        {tile.subLabel}
                      </p>
                    </div>

                    <div className="relative w-16 h-14 my-0.5 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-white/95 p-1.5 flex items-center justify-center shadow-2xs">
                      <img
                        src={tile.img}
                        alt={tile.label}
                        className="w-full h-full object-contain opacity-100 group-hover:scale-105 transition-transform duration-200 select-none pointer-events-none"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="w-full flex items-center justify-between gap-1 z-10 mt-1">
                      <span
                        title={tile.healthy ? 'Online' : tile.isOffline ? 'Offline / Disconnected' : 'Attention needed'}
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          tile.healthy
                            ? 'bg-emerald-500'
                            : tile.isOffline
                              ? 'bg-slate-400'
                              : 'bg-red-500 animate-pulse'
                        }`}
                      />
                      <div className="flex-1 h-1 rounded-full bg-[#091220]/10 overflow-hidden mx-0.5">
                        <div
                          className={`h-full rounded-full ${
                            isLow ? 'bg-red-500' : tile.isOffline ? 'bg-slate-400' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(8, tile.percent))}%` }}
                        />
                      </div>
                      <span className="font-mono-tech text-[10px] font-bold text-[#091220] shrink-0">
                        {tile.percent}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Modern Live 7-Day Usage Pulse Card (Matches BarsWithTrendChart System) */}
          <section aria-label="Weekly Burn Pulse" className="lx-card p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="lx-label">7-Day Consumption Pulse</p>
                <h2 className="lx-section-title truncate">Live Gas Burn &amp; Trend</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('usage')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0891B2]/10 border border-[#0891B2]/30 text-[#0891B2] font-display text-[11px] font-bold cursor-pointer hover:bg-[#0891B2]/15 transition-colors shrink-0"
              >
                <span>Monitoring</span>
                <ArrowUpRight size={12} />
              </button>
            </div>

            <BarsWithTrendChart
              points={homeTrendPoints}
              selectedId={selectedTrendDay}
              onSelect={setSelectedTrendDay}
              onOpenDetail={() => onNavigate('usage')}
              openDetailLabel={() => 'Open Full Usage'}
              unitSuffix="g"
              heightClass="h-28"
              activeSummaryTitle="Recent 7-Day Window"
            />
          </section>

          {/* 3. Architectural Bento Quick Access Grid (3 × 3 matching Figma layout & voice request) */}
          <section aria-label="Quick Access">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h2 className="lx-section-title">Quick Access</h2>
              <span className="font-mono-tech text-[10px] font-semibold text-[#0891B2]">
                9 Safety Tools
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {quickAccessItems.map((item) => {
                const Icon = item.Icon;
                const Emblem = item.Emblem;
                const isInv = Boolean(item.inverted);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className={`p-2 min-h-[106px] !rounded-[20px] flex flex-col items-center justify-between text-center cursor-pointer min-w-0 hover:-translate-y-0.5 active:scale-[0.98] transition-all relative ${
                      isInv
                        ? 'surface-bento-dark bg-[#08111E] text-white border-[#0891B2]/50'
                        : 'surface-bento'
                    }`}
                  >
                    <div className="w-full h-4 flex items-center justify-center shrink-0">
                      {item.badge && (
                        <span
                          className={`font-mono-tech text-[8.5px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap leading-none ${
                            isInv
                              ? 'bg-white text-[#091220]'
                              : item.highlighted
                                ? 'bg-[#0891B2]/15 text-[#0891B2] border border-[#0891B2]/30'
                                : 'bg-[#091220]/8 text-[#091220]/75 border border-[#091220]/15'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${item.iconBg}`}
                    >
                      {Emblem ? (
                        <Emblem className="w-7 h-7" />
                      ) : (
                        Icon && <Icon size={18} className={item.iconColor || ''} />
                      )}
                    </div>
                    <div className="mt-1 min-w-0 w-full">
                      <p className={`font-display text-[11px] font-bold truncate leading-tight ${isInv ? 'text-white' : 'text-[#091220]'}`}>
                        {item.title}
                      </p>
                      <p className={`text-[9px] font-medium truncate mt-0.5 ${isInv ? 'text-[#0891B2]' : 'text-[#091220]/65'}`}>
                        {item.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Architectural Telemetry & Refill Intelligence Brief */}
          <section
            aria-label="Telemetry and Refill Brief"
            className="lx-card p-4 space-y-2.5 border border-[#0891B2]/20"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="lx-label">Safety &amp; Burn Summary</p>
                <h2 className="font-display text-[14px] font-bold text-[#091220] truncate">
                  {isLeakActive
                    ? 'Active Gas Hazard Detected'
                    : deviceState.daysEstimated !== null && deviceState.daysEstimated <= 5
                      ? 'Refill Recommended Soon'
                      : 'Steady Household Consumption'}
                </h2>
              </div>
              <span className="font-mono-tech text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#0891B2]/10 text-[#0891B2] shrink-0">
                {deviceState.averageDailyConsumptionKg} kg/day
              </span>
            </div>

            <p className="text-[11px] text-[#091220]/70 leading-relaxed">
              Valve is{' '}
              <strong className="text-[#091220]">{deviceState.valveState}</strong>{' '}
              {deviceState.sensor.isOn ? (
                <>
                  with <strong className="text-[#091220]">{deviceState.sensor.ppmReading ?? 12} ppm</strong>{' '}
                  air quality ({deviceState.sensor.airQuality}).
                </>
              ) : (
                <>and Bluetooth Gas Sensor is currently <strong className="text-[#091220]">Offline</strong>.</>
              )}{' '}
              At your current daily burn, empty date is predicted around{' '}
              <strong className="text-[#0891B2]">{deviceState.estimatedEmptyDate || '~25 days'}</strong>.
            </p>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="lx-btn-secondary min-h-[40px] px-2.5 text-[11px] font-bold text-[#091220] cursor-pointer flex items-center justify-center whitespace-nowrap"
              >
                Forecast &amp; Trends
              </button>
              <button
                type="button"
                onClick={() => onNavigate('cylinder-refill')}
                className="lx-btn-primary min-h-[40px] px-2.5 text-[11px] font-bold cursor-pointer flex items-center justify-center whitespace-nowrap"
              >
                Refill Planner
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Hardware & Health Status Modal */}
      {isDeviceStatusModalOpen && (
        <div className="lx-modal-backdrop absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="lx-modal-panel lx-card w-full max-w-[360px] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display text-[15px] font-bold text-[#091220] truncate">
                  All Connected Devices
                </h3>
                <p className={`font-display text-[11px] font-bold ${isAbnormal ? 'text-[#091220]' : 'text-[#0891B2]'}`}>
                  Overall Health: {healthStatus}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDeviceStatusModalOpen(false)}
                aria-label="Close"
                className="lx-btn-secondary w-9 h-9 rounded-full flex items-center justify-center text-[#091220] cursor-pointer shrink-0"
              >
                <X size={17} />
              </button>
            </div>

            {computedIssues.length > 0 && (
              <div className="rounded-xl bg-[#08111E] text-white border border-[#0891B2]/50 p-3 text-[11px] space-y-1">
                {computedIssues.map((issue, idx) => (
                  <p key={idx} className="font-medium flex items-center gap-1.5">
                    <ShieldAlert size={13} className="shrink-0 text-amber-400" />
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
                className="lx-card-inset w-full p-3 flex items-center justify-between gap-2.5 text-left cursor-pointer hover:bg-[#091220]/5 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <img src={smartRegulatorImg} alt="Smart Regulator" className="w-9 h-9 object-contain shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[13px] font-bold text-[#091220] truncate">Smart Gas Regulator</p>
                    <p className="text-[11px] font-medium text-[#091220]/65 truncate">
                      Valve: {deviceState.regulator.valveState} • Net: {deviceState.connections.internet}
                    </p>
                  </div>
                </div>
                <span
                  className={`font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    regulatorHealthy ? 'bg-[#0891B2]/15 text-[#0891B2]' : 'bg-[#08111E] text-white'
                  }`}
                >
                  {regulatorHealthy ? `${deviceState.regulator.batteryPercent}%` : 'Fault'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsDeviceStatusModalOpen(false);
                  onNavigate('bluetooth-sensor');
                }}
                className="lx-card-inset w-full p-3 flex items-center justify-between gap-2.5 text-left cursor-pointer hover:bg-[#091220]/5 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <img src={bluetoothSensorImg} alt="Bluetooth Sensor" className="w-9 h-9 object-contain shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[13px] font-bold text-[#091220] truncate">Bluetooth Gas Sensor</p>
                    <p className="text-[11px] font-medium text-[#091220]/65 truncate">
                      {deviceState.sensor.isOn
                        ? `BLE ${deviceState.sensor.bluetoothStatus} • ${deviceState.sensor.sensorState}`
                        : 'Powered OFF'}
                    </p>
                  </div>
                </div>
                <span
                  className={`font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    sensorHealthy ? 'bg-[#0891B2]/15 text-[#0891B2]' : 'bg-[#08111E] text-white'
                  }`}
                >
                  {sensorHealthy ? `${deviceState.sensor.batteryPercent}%` : 'Abnormal'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsDeviceStatusModalOpen(false);
                  onNavigate('remote-control');
                }}
                className="lx-card-inset w-full p-3 flex items-center justify-between gap-2.5 text-left cursor-pointer hover:bg-[#091220]/5 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <img src={cylinderStandImg} alt="Cylinder Stand" className="w-9 h-9 object-contain shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[13px] font-bold text-[#091220] truncate">Smart Cylinder Stand</p>
                    <p className="text-[11px] font-medium text-[#091220]/65 truncate">
                      {deviceState.cylinderStand.isOn
                        ? `${deviceState.measuredTotalWeightKg} kg • Pos (${deviceState.cylinderStand.positionX ?? 0}, ${deviceState.cylinderStand.positionY ?? 0})`
                        : 'Powered OFF'}
                    </p>
                  </div>
                </div>
                <span
                  className={`font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    standHealthy ? 'bg-[#0891B2]/15 text-[#0891B2]' : 'bg-[#08111E] text-white'
                  }`}
                >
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
