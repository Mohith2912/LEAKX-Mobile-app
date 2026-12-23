import React, { useState, useEffect, useCallback } from 'react';
import {
  Power,
  Shield,
  Check,
  Radio,
  Scale,
  Wifi,
  Bluetooth,
  ChevronRight,
  Flame,
  Zap,
  Wind,
  Fuel,
  Calendar,
  ShieldAlert,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Crosshair,
} from 'lucide-react';
import { DeviceStatus, ValveCommandState } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { SculptedStandEmblem } from '../common/BrandIcons';
import smartRegulatorImg from '../../assets/images/regenerated_image_1790746925963.png';
import cylinderStandImg from '../../assets/images/regenerated_image_1790746929204.png';
import bluetoothSensorImg from '../../assets/images/regenerated_image_1790749358138.png';

interface RemoteControlScreenProps {
  deviceState: DeviceStatus;
  onUpdateDeviceState: (updates: Partial<DeviceStatus>) => void;
  onBack: () => void;
}

type ValveAction =
  | 'GAS_ON'
  | 'GAS_OFF'
  | 'EMERGENCY_OFF'
  | 'RESTART_REGULATOR'
  | 'TOGGLE_CHILD_LOCK'
  | 'TOGGLE_VALVE_LOCK'
  | 'CONFIRM_REFILL';

export const RemoteControlScreen: React.FC<RemoteControlScreenProps> = ({
  deviceState,
  onUpdateDeviceState,
  onBack,
}) => {
  const [activeModal, setActiveModal] = useState<
    'regulator' | 'cylinder-stand' | 'stand-positioning' | 'sensor' | null
  >(null);
  const [positioningReturnTarget, setPositioningReturnTarget] = useState<'cylinder-stand' | null>(
    null
  );
  const [modalAction, setModalAction] = useState<'turn-on' | 'turn-off' | 'restart' | 'emergency' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [commandState, setCommandState] = useState<ValveCommandState>(
    deviceState.regulator?.lastCommandState || 'idle'
  );
  const [commandMessage, setCommandMessage] = useState<string | null>(
    deviceState.regulator?.lastCommandMessage || null
  );
  const [interlockError, setInterlockError] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2800);
  };

  const executeDeviceControl = useCallback(
    async (
      payload: {
        action: 'STAND_POWER' | 'STAND_MOVE' | 'SENSOR_POWER';
        enabled?: boolean;
        direction?: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'CENTER';
      },
      successLabel: string
    ) => {
      setIsExecuting(true);
      setInterlockError(null);
      try {
        const res = await leakxApi.controlDevice({ ...payload, actor: 'User' });
        onUpdateDeviceState(res.telemetry);
        showToast(res.details || successLabel);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to execute device command';
        if (payload.action === 'STAND_MOVE' && msg.toLowerCase().includes('turn on')) {
          onUpdateDeviceState({
            cylinderStand: {
              ...deviceState.cylinderStand,
              isOn: false,
              connectionState: 'Disconnected',
            },
          });
        }
        setInterlockError(msg);
        showToast(msg);
      } finally {
        setIsExecuting(false);
      }
    },
    [deviceState.cylinderStand, onUpdateDeviceState]
  );

  // Keyboard Arrow / WASD navigation support while Cylinder Stand modal is open
  useEffect(() => {
    if (activeModal !== 'stand-positioning' || isExecuting) return;
    const handleKey = (e: KeyboardEvent) => {
      const map: Record<string, 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'> = {
        ArrowUp: 'UP',
        ArrowDown: 'DOWN',
        ArrowLeft: 'LEFT',
        ArrowRight: 'RIGHT',
        w: 'UP',
        s: 'DOWN',
        a: 'LEFT',
        d: 'RIGHT',
      };
      const dir = map[e.key];
      if (!dir) return;
      e.preventDefault();
      executeDeviceControl({ action: 'STAND_MOVE', direction: dir }, `Cylinder Stand moved ${dir}`);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeModal, isExecuting, executeDeviceControl]);

  const executeValveCommand = async (action: ValveAction, successLabel: string) => {
    setIsExecuting(true);
    setCommandState('pending');
    setInterlockError(null);
    setCommandMessage(`Sending ${action} command...`);

    try {
      const res = await leakxApi.controlValve(action, 'User');
      const nextState = (res.commandState as ValveCommandState) || 'confirmed';
      setCommandState(nextState);
      setCommandMessage(res.telemetry.regulator?.lastCommandMessage || successLabel);
      onUpdateDeviceState(res.telemetry);
      showToast(successLabel);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Valve command rejected by safety interlock';
      setCommandState('rejected');
      setInterlockError(msg);
      setCommandMessage(msg);
      showToast(`Rejected: ${msg}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleConfirmAction = async () => {
    const actionToRun = modalAction;
    setModalAction(null);
    if (actionToRun === 'turn-on') {
      await executeValveCommand('GAS_ON', 'Smart Regulator valve opened');
    } else if (actionToRun === 'turn-off') {
      await executeValveCommand('GAS_OFF', 'Smart Regulator valve closed');
    } else if (actionToRun === 'restart') {
      await executeValveCommand('RESTART_REGULATOR', 'Smart Regulator restarted & synced');
    } else if (actionToRun === 'emergency') {
      await executeValveCommand('EMERGENCY_OFF', 'Emergency Shutoff activated!');
    }
  };

  const renderCommandStateBadge = () => {
    const badgeStyles: Record<ValveCommandState, string> = {
      idle: 'bg-[#F2F5FA] text-[#091220] border-[#091220]/20',
      pending: 'lx-badge-neutral',
      confirmed: 'bg-[#0891B2]/10 text-[#0891B2] border-[#0891B2]/35',
      rejected: 'lx-badge-neutral',
      failed: 'lx-badge-neutral',
      'timed-out': 'lx-badge-neutral',
    };
    const Icon =
      commandState === 'confirmed'
        ? CheckCircle2
        : commandState === 'rejected' || commandState === 'failed'
        ? XCircle
        : Clock;

    return (
      <span
        className={`font-mono-tech inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase shrink-0 whitespace-nowrap ${badgeStyles[commandState]}`}
      >
        <Icon size={12} />
        <span>Command: {commandState}</span>
      </span>
    );
  };

  const cutoffCommanded = deviceState.cutoffCommanded ?? deviceState.regulator?.cutoffCommanded ?? false;
  const valveClosureConfirmed =
    deviceState.valveClosureConfirmed ?? deviceState.regulator?.valveClosureConfirmed ?? !deviceState.isValveOpen;

  const isGasOnBlocked = Boolean(deviceState.sensor?.leakageDetected || deviceState.isValveLocked);

  return (
    <div className="lx-page w-full h-full min-h-0 flex flex-col select-none relative overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100%-2rem)] bg-[#08111E] text-white text-xs font-semibold px-4 py-2 rounded-full shadow-xl flex items-center gap-2 border border-white/15 animate-fade-in text-center">
          <Check size={14} className="text-[#0891B2] shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      {activeModal === 'regulator' ? (
        /* ───────────────────────────────────────────────────────────── */
        /* VIEW 1: SMART REGULATOR FULL SCREEN                           */
        /* ───────────────────────────────────────────────────────────── */
        <>
          <UnifiedHeader
            title="Smart Regulator"
            subtitle={deviceState.isValveOpen ? 'Active — Gas Flowing' : 'Inactive — Valve Closed'}
            onBack={() => setActiveModal(null)}
            rightSlot={
              <span
                className={`px-2.5 py-1 rounded-full font-display text-[11px] font-bold border flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                  deviceState.isValveOpen
                    ? 'bg-[#0891B2]/20 text-white border-[#0891B2]/45'
                    : 'bg-white/10 text-white/75 border-white/20'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    deviceState.isValveOpen ? 'bg-[#0891B2] animate-pulse' : 'bg-white/50'
                  }`}
                />
                <span>{deviceState.isValveOpen ? 'Open' : 'Closed'}</span>
              </span>
            }
          />

          <div key="view-regulator" className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-4 pb-8 space-y-4">
            {/* Full-Width Bright Silver Device Showcase Card — heading above centered regulator image */}
            <div className="lx-card p-3.5 space-y-3">
              <div className="rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-white p-4 flex flex-col items-center text-center">
                <div className="w-full flex flex-col items-center gap-1 mb-2">
                  <span className="lx-label text-[#0891B2]">LEAKX Hardware</span>
                  <h2 className="font-display text-[16px] font-bold text-[#091220] tracking-tight">
                    Smart Gas Regulator
                  </h2>
                </div>

                <div className="w-full h-40 flex items-center justify-center py-1">
                  <img
                    src={smartRegulatorImg}
                    alt="Smart Gas Regulator"
                    className="max-h-36 w-auto object-contain drop-shadow-md"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="w-full bg-white/90 backdrop-blur-xs border border-[#091220]/8 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 mt-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        deviceState.isValveOpen
                          ? 'bg-emerald-500 animate-pulse'
                          : 'bg-[#091220]/40'
                      }`}
                    />
                    <span className="text-[12px] font-bold text-[#091220] whitespace-nowrap">
                      {deviceState.isValveOpen ? 'Valve Open' : 'Valve Closed'}
                    </span>
                  </div>
                  <div className="shrink-0">{renderCommandStateBadge()}</div>
                </div>
              </div>
            </div>

            {/* Safety Interlock Rejection Alert */}
            {(interlockError || isGasOnBlocked) && (
              <div className="lx-alert-banner rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-start gap-3">
                  <ShieldAlert
                    size={20}
                    className="text-amber-600 shrink-0 mt-0.5"
                  />
                  <div className="text-[12px] leading-relaxed min-w-0">
                    <p className="font-display text-[13px] font-bold">
                      {interlockError ? 'Safety Interlock Rejection' : 'Safety Interlock Active'}
                    </p>
                    <p className="mt-0.5 font-medium">
                      {interlockError
                        ? interlockError.replace(/\bGAS_ON\b/g, 'turning gas ON')
                        : deviceState.sensor?.leakageDetected
                        ? 'Turning gas ON is blocked while gas leakage is detected. Clear leakage before restoring gas.'
                        : 'Turning gas ON is blocked while Valve Lock is active. Unlock the valve first.'}
                    </p>
                  </div>
                </div>
                {deviceState.isValveLocked && !deviceState.sensor?.leakageDetected && (
                  <button
                    type="button"
                    disabled={isExecuting}
                    onClick={() => executeValveCommand('TOGGLE_VALVE_LOCK', 'Valve lock disabled')}
                    className="lx-btn-secondary w-full min-h-[38px] text-[11px] font-bold text-[#0891B2] cursor-pointer disabled:opacity-60"
                  >
                    Unlock Valve
                  </button>
                )}
              </div>
            )}

            {/* Cut-off Commanded vs Valve Closure Confirmed */}
            <div className="lx-card p-4 space-y-2.5">
              <span className="lx-label block">VALVE &amp; CUT-OFF VERIFICATION</span>
              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className={`lx-card-inset p-3 min-w-0 ${
                    cutoffCommanded ? 'border-[#091220]/20' : ''
                  }`}
                >
                  <div className="lx-label">Cut-off Commanded</div>
                  <div className="font-display text-[13px] font-bold text-[#091220] mt-1">
                    {cutoffCommanded ? 'Yes — Issued' : 'No'}
                  </div>
                </div>
                <div
                  className={`lx-card-inset p-3 min-w-0 ${
                    valveClosureConfirmed ? 'border-[#0891B2]/35' : ''
                  }`}
                >
                  <div className="lx-label">Valve Closure</div>
                  <div className="font-display text-[13px] font-bold text-[#091220] mt-1">
                    {valveClosureConfirmed
                      ? 'Gas supply isolated'
                      : cutoffCommanded
                        ? 'Cut-off confirmation unavailable'
                        : 'Valve Open'}
                  </div>
                </div>
              </div>
              {commandMessage && (
                <p className="text-[12px] text-[#091220] font-medium pt-1">
                  Last status: {commandMessage}
                </p>
              )}
            </div>

            {/* Device Status Card */}
            <div className="lx-card px-4 py-4 space-y-1">
              <span className="lx-label block mb-2">DEVICE STATUS</span>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/20 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Wind size={17} className="text-sky-600 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Gas Flow</span>
                </div>
                <span className="font-mono-tech text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.isValveOpen ? `${deviceState.gasFlowRate.toFixed(2)} kg/hr` : '0.00 kg/hr'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/20 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Flame size={17} className="text-amber-500 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Valve State</span>
                </div>
                <span className="font-display text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.valveState || (deviceState.isValveOpen ? 'Open' : 'Closed')}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 py-2.5 border-b border-[#091220]/20">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Wifi size={17} className="text-emerald-600 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Wi-Fi / Internet</span>
                </div>
                <span className="font-mono-tech text-[12px] font-bold text-[#091220] text-right shrink-0">
                  {deviceState.connections?.internet || 'Connected'} ({deviceState.wifiRssi || '-62 dBm'})
                </span>
              </div>

              <div className="flex items-center justify-between py-2 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Zap size={17} className="text-amber-500 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Battery</span>
                </div>
                <span className="font-mono-tech text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.regulator?.batteryPercent ?? deviceState.batteryPercent}%
                </span>
              </div>
            </div>

            {/* Gas Remote Control — Simplified ON / OFF Interface (backend handlers preserved) */}
            <div className="lx-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="lx-label block">GAS REMOTE CONTROL (ON / OFF)</span>
                <span className="font-mono-tech text-[10px] font-bold text-[#0891B2]">
                  {deviceState.isValveOpen ? 'Valve Open' : 'Valve Closed'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isExecuting}
                  onClick={() => setModalAction('turn-on')}
                  className={`min-h-[82px] p-3 rounded-2xl flex flex-col items-center justify-center gap-2 font-display font-bold text-xs cursor-pointer transition-transform active:scale-[0.97] disabled:opacity-60 ${
                    deviceState.isValveOpen
                      ? 'bg-[#0891B2] text-white shadow-sm'
                      : 'lx-card-inset text-[#091220]'
                  }`}
                >
                  <span className={`w-10 h-10 rounded-full flex items-center justify-center ${deviceState.isValveOpen ? 'bg-white/20 text-white' : 'bg-[#0891B2]/12 text-[#0891B2]'}`}>
                    <Power size={18} />
                  </span>
                  <span>Gas ON</span>
                </button>

                <button
                  type="button"
                  disabled={isExecuting}
                  onClick={() => setModalAction('turn-off')}
                  className={`min-h-[82px] p-3 rounded-2xl flex flex-col items-center justify-center gap-2 font-display font-bold text-xs cursor-pointer transition-transform active:scale-[0.97] disabled:opacity-60 ${
                    !deviceState.isValveOpen
                      ? 'bg-[#08111E] text-white shadow-sm'
                      : 'lx-card-inset text-[#091220]'
                  }`}
                >
                  <span className={`w-10 h-10 rounded-full flex items-center justify-center ${!deviceState.isValveOpen ? 'bg-white/15 text-white' : 'bg-[#091220]/8 text-[#091220]'}`}>
                    <Power size={18} />
                  </span>
                  <span>Gas OFF</span>
                </button>
              </div>
            </div>
          </div>
        </>
      ) : activeModal === 'cylinder-stand' ? (
        /* ───────────────────────────────────────────────────────────── */
        /* VIEW 2: CYLINDER STAND FULL SCREEN                            */
        /* ───────────────────────────────────────────────────────────── */
        <>
          <UnifiedHeader
            title="Cylinder Stand"
            subtitle={`Load-cell telemetry • ${deviceState.gasRemainingPercent}% fuel`}
            onBack={() => setActiveModal(null)}
            rightSlot={
              <span className="px-2.5 py-1 rounded-full font-display text-[11px] font-bold bg-[#0891B2]/20 text-white border border-[#0891B2]/45 shrink-0 whitespace-nowrap">
                {deviceState.cylinderStand?.connectionState || 'Connected'}
              </span>
            }
          />

          <div key="view-cylinder-stand" className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-4 pb-8 space-y-4">
            <div className="lx-card p-3.5 space-y-3">
              <div className="rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-white p-4 flex flex-col items-center text-center">
                <div className="w-full flex flex-col items-center gap-1 mb-2">
                  <span className="lx-label text-[#0891B2]">LEAKX Hardware</span>
                  <h2 className="font-display text-[16px] font-bold text-[#091220] tracking-tight">
                    Smart Cylinder Stand
                  </h2>
                </div>
                <div className="w-full h-32 flex items-center justify-center py-1">
                  <img
                    src={cylinderStandImg}
                    alt="Cylinder Stand Device"
                    className={`max-h-28 w-auto object-contain drop-shadow-md transition-opacity duration-300 ${
                      deviceState.cylinderStand?.isOn ? 'opacity-100' : 'opacity-45'
                    }`}
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="w-full bg-white/90 backdrop-blur-xs border border-[#091220]/8 rounded-xl px-3 py-2 flex items-center justify-center gap-2 text-[12px] text-[#091220] font-bold mt-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      deviceState.cylinderStand?.isOn && deviceState.cylinderStand?.connectionState === 'Connected'
                        ? 'bg-[#0891B2] animate-pulse'
                        : 'bg-[#091220]/40'
                    }`}
                  />
                  <span>
                    {deviceState.cylinderStand?.isOn
                      ? `Powered ON — Fuel Level ${deviceState.gasRemainingPercent}%`
                      : 'Powered OFF (Stand Offline)'}
                  </span>
                </div>
              </div>
            </div>

            {/* Separate Cylinder-Stand Positioning Option -> opens dedicated joystick screen */}
            <button
              type="button"
              onClick={() => {
                setPositioningReturnTarget('cylinder-stand');
                setActiveModal('stand-positioning');
              }}
              className="lx-card w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[#0891B2]/45 active:scale-[0.99] transition-all group"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs flex items-center justify-center shrink-0">
                  <SculptedStandEmblem className="w-9 h-9" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="lx-label block text-[#0891B2]">Separate Remote Control</span>
                  <h3 className="font-display text-[14px] font-bold text-[#091220] truncate">
                    Stand Positioning Control
                  </h3>
                  <p className="text-[11px] font-medium text-[#091220]/70 truncate mt-0.5">
                    Open joystick remote • X: {deviceState.cylinderStand?.positionX ?? 0} • Y:{' '}
                    {deviceState.cylinderStand?.positionY ?? 0}
                  </p>
                </div>
              </div>
              <span className="w-8 h-8 rounded-full bg-[#0891B2]/12 text-[#0891B2] flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                <ChevronRight size={16} />
              </span>
            </button>

            <div className="lx-card px-4 py-4 space-y-1">
              <span className="lx-label block mb-2">WEIGHT &amp; REFILL TELEMETRY</span>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/20 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Fuel size={17} className="text-emerald-600 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Gas Remaining</span>
                </div>
                <span className="font-mono-tech text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.gasRemainingKg.toFixed(1)} kg ({deviceState.gasRemainingPercent}%)
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/20 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Scale size={17} className="text-indigo-600 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Total / Tare Weight</span>
                </div>
                <span className="font-mono-tech text-[12px] font-bold text-[#091220] shrink-0">
                  {(deviceState.measuredTotalWeightKg ?? 24.8).toFixed(2)} kg / {(deviceState.configuredTareWeightKg ?? 15.3).toFixed(1)} kg
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/20 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Calendar size={17} className="text-teal-600 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Estimated Days Left</span>
                </div>
                <span className="font-mono-tech text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.daysEstimated !== null ? `${deviceState.daysEstimated} Days` : 'Not enough data'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/20 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Clock size={17} className="text-sky-600 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Last Weight Reading</span>
                </div>
                <span className="font-mono-tech text-[11px] font-bold text-[#091220] shrink-0">
                  {deviceState.cylinderStand?.lastValidReadingAt
                    ? new Date(deviceState.cylinderStand.lastValidReadingAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'Unavailable'}{' '}
                  <span className="text-[#0891B2]">
                    ({deviceState.cylinderStand?.isStale ? 'Stale' : 'Fresh'})
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between py-2 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Zap size={17} className="text-amber-500 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Stand Battery</span>
                </div>
                <span className="font-mono-tech text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.cylinderStand?.batteryPercent ?? 88}%
                </span>
              </div>
            </div>

            {/* Stand Power ON / OFF Control positioned directly above Confirm Refill per client feedback */}
            <div className="lx-card p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="lx-label">CYLINDER STAND POWER (ON / OFF)</span>
                <span className="font-mono-tech text-[10px] font-bold text-[#0891B2]">
                  {deviceState.cylinderStand?.isOn ? 'ON' : 'OFF'}
                </span>
              </div>
              <div className="w-full p-1 rounded-2xl bg-[#E6ECF4] grid grid-cols-2 gap-1">
                <button
                  type="button"
                  disabled={isExecuting || deviceState.cylinderStand?.isOn}
                  onClick={() =>
                    executeDeviceControl({ action: 'STAND_POWER', enabled: true }, 'Cylinder Stand powered ON')
                  }
                  className={`min-h-[42px] rounded-xl font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    deviceState.cylinderStand?.isOn
                      ? 'bg-[#0891B2] text-white shadow-xs'
                      : 'text-[#091220]/70 hover:text-[#091220]'
                  }`}
                >
                  <Power size={14} />
                  <span>Power ON</span>
                </button>
                <button
                  type="button"
                  disabled={isExecuting || !deviceState.cylinderStand?.isOn}
                  onClick={() =>
                    executeDeviceControl({ action: 'STAND_POWER', enabled: false }, 'Cylinder Stand powered OFF')
                  }
                  className={`min-h-[42px] rounded-xl font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    !deviceState.cylinderStand?.isOn
                      ? 'bg-[#08111E] text-white shadow-xs'
                      : 'text-[#091220]/70 hover:text-[#091220]'
                  }`}
                >
                  <Power size={14} />
                  <span>Power OFF</span>
                </button>
              </div>
            </div>

            <button
              disabled={isExecuting}
              onClick={() =>
                executeValveCommand('CONFIRM_REFILL', 'New cylinder refill confirmed (14.2 kg)')
              }
              className="lx-btn-primary w-full min-h-[52px] px-4 text-xs uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw size={17} />
              <span>Confirm New Cylinder Refill</span>
            </button>
          </div>
        </>
      ) : activeModal === 'stand-positioning' ? (
        /* ───────────────────────────────────────────────────────────── */
        /* DEDICATED VIEW: CYLINDER-STAND POSITIONING JOYSTICK REMOTE    */
        /* ───────────────────────────────────────────────────────────── */
        <>
          <UnifiedHeader
            title="Stand Positioning"
            subtitle="Dedicated cylinder-stand joystick control"
            onBack={() => setActiveModal(positioningReturnTarget)}
            rightSlot={
              <span className="px-2.5 py-1 rounded-full font-display text-[11px] font-bold bg-[#0891B2]/20 text-white border border-[#0891B2]/45 shrink-0 whitespace-nowrap">
                {deviceState.cylinderStand?.isOn ? 'Stand ON' : 'Stand OFF'}
              </span>
            }
          />

          <div key="view-stand-positioning" className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-4 pb-8 space-y-4">
            {!deviceState.cylinderStand?.isOn && (
              <div className="lx-card p-3.5 flex items-center justify-between gap-2.5 border border-[#0891B2]/35 bg-white">
                <span className="text-[12px] font-semibold text-[#091220]">
                  Turn ON Smart Cylinder Stand power to enable joystick movement.
                </span>
                <button
                  type="button"
                  disabled={isExecuting}
                  onClick={() =>
                    executeDeviceControl({ action: 'STAND_POWER', enabled: true }, 'Cylinder Stand powered ON')
                  }
                  className="lx-btn-primary px-3 py-2 text-[11px] shrink-0 cursor-pointer"
                >
                  Power ON
                </button>
              </div>
            )}

            <div className="lx-card p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs flex items-center justify-center shrink-0">
                    <SculptedStandEmblem className="w-7 h-7" />
                  </div>
                  <div className="min-w-0">
                    <span className="lx-label block">Joystick Remote Control</span>
                    <p className="text-[11px] font-medium text-[#091220]/70 whitespace-nowrap">
                      Tap arrows or use WASD keys
                    </p>
                  </div>
                </div>
                <span className="font-mono-tech text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#0891B2]/10 border border-[#0891B2]/35 text-[#0891B2] shrink-0 whitespace-nowrap">
                  X: {deviceState.cylinderStand?.positionX ?? 0} • Y: {deviceState.cylinderStand?.positionY ?? 0}
                </span>
              </div>

              {/* Circular Position Arena */}
              <div className="lx-card-inset h-44 relative flex items-center justify-center overflow-hidden">
                <div className="w-36 h-36 rounded-full border border-dashed border-[#0891B2]/30 pointer-events-none absolute" />
                <div className="w-20 h-20 rounded-full border border-[#0891B2]/20 pointer-events-none absolute" />
                <div className="absolute inset-x-4 h-px bg-[#091220]/10" />
                <div className="absolute inset-y-4 w-px bg-[#091220]/10" />
                <div
                  className={`w-6 h-6 rounded-full border-2 border-white shadow-md transition-all duration-300 ease-out ${
                    deviceState.cylinderStand?.isOn ? 'bg-[#0891B2]' : 'bg-slate-400'
                  }`}
                  style={{
                    transform: `translate(${((deviceState.cylinderStand?.positionX ?? 0) / 100) * 60}px, ${
                      (-(deviceState.cylinderStand?.positionY ?? 0) / 100) * 60
                    }px)`,
                  }}
                />
                <span className="absolute bottom-2.5 right-3 font-mono-tech text-[10px] font-bold text-[#091220]">
                  {deviceState.cylinderStand?.lastMoveDirection || 'CENTER'}
                </span>
              </div>

              {/* Tactile Joystick Directional Pad */}
              <div className="grid grid-cols-3 gap-2.5 w-48 mx-auto pt-1">
                <div />
                <button
                  type="button"
                  disabled={isExecuting || !deviceState.cylinderStand?.isOn}
                  onClick={() => executeDeviceControl({ action: 'STAND_MOVE', direction: 'UP' }, 'Moved Up')}
                  aria-label="Move Stand Forward"
                  className="lx-btn-secondary h-14 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
                >
                  <ArrowUp size={20} />
                </button>
                <div />
                <button
                  type="button"
                  disabled={isExecuting || !deviceState.cylinderStand?.isOn}
                  onClick={() => executeDeviceControl({ action: 'STAND_MOVE', direction: 'LEFT' }, 'Moved Left')}
                  aria-label="Move Stand Left"
                  className="lx-btn-secondary h-14 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
                >
                  <ArrowLeft size={20} />
                </button>
                <button
                  type="button"
                  disabled={isExecuting || !deviceState.cylinderStand?.isOn}
                  onClick={() => executeDeviceControl({ action: 'STAND_MOVE', direction: 'CENTER' }, 'Centered Stand')}
                  aria-label="Center Stand"
                  className="lx-btn-primary h-14 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
                >
                  <Crosshair size={18} />
                </button>
                <button
                  type="button"
                  disabled={isExecuting || !deviceState.cylinderStand?.isOn}
                  onClick={() => executeDeviceControl({ action: 'STAND_MOVE', direction: 'RIGHT' }, 'Moved Right')}
                  aria-label="Move Stand Right"
                  className="lx-btn-secondary h-14 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
                >
                  <ArrowRight size={20} />
                </button>
                <div />
                <button
                  type="button"
                  disabled={isExecuting || !deviceState.cylinderStand?.isOn}
                  onClick={() => executeDeviceControl({ action: 'STAND_MOVE', direction: 'DOWN' }, 'Moved Down')}
                  aria-label="Move Stand Back"
                  className="lx-btn-secondary h-14 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
                >
                  <ArrowDown size={20} />
                </button>
                <div />
              </div>

              <p className="text-[11px] text-[#091220]/70 text-center leading-relaxed pt-1 border-t border-[#091220]/10">
                Directional inputs save stand coordinates (Up, Down, Left, Right, or Center) in real time. Connect a compatible motorized stand controller to actuate movement physically.
              </p>
            </div>
          </div>
        </>
      ) : activeModal === 'sensor' ? (
        /* ───────────────────────────────────────────────────────────── */
        /* VIEW 3: BLUETOOTH SENSOR FULL SCREEN                          */
        /* ───────────────────────────────────────────────────────────── */
        <>
          <UnifiedHeader
            title="Bluetooth Sensor"
            subtitle="Ambient LPG monitoring & BLE link"
            onBack={() => setActiveModal(null)}
            rightSlot={
              <span className="px-2.5 py-1 rounded-full font-display text-[11px] font-bold bg-[#0891B2]/20 text-white border border-[#0891B2]/45 shrink-0 whitespace-nowrap">
                {deviceState.sensor?.bluetoothStatus || 'Connected'}
              </span>
            }
          />

          <div key="view-sensor" className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-4 pb-8 space-y-4">
            <div className="lx-card p-3.5 space-y-3">
              <div className="rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-white p-4 flex flex-col items-center text-center">
                <div className="w-full flex flex-col items-center gap-1 mb-2">
                  <span className="lx-label text-[#0891B2]">LEAKX Hardware</span>
                  <h2 className="font-display text-[16px] font-bold text-[#091220] tracking-tight">
                    Bluetooth Gas Sensor
                  </h2>
                </div>
                <div className="w-full h-32 flex items-center justify-center py-1">
                  <img
                    src={bluetoothSensorImg}
                    alt="Bluetooth Sensor Device"
                    className={`max-h-28 w-auto object-contain drop-shadow-md transition-opacity duration-300 ${
                      deviceState.sensor?.isOn ? 'opacity-100' : 'opacity-45'
                    }`}
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="w-full bg-white/90 backdrop-blur-xs border border-[#091220]/8 rounded-xl px-3 py-2 flex items-center justify-center gap-2 text-[12px] text-[#091220] font-bold mt-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      deviceState.sensor?.leakageDetected
                        ? 'bg-red-500 animate-ping'
                        : deviceState.sensor?.isOn
                        ? 'bg-[#0891B2] animate-pulse'
                        : 'bg-[#091220]/40'
                    }`}
                  />
                  <span>
                    {!deviceState.sensor?.isOn
                      ? 'Powered OFF (Sensor Offline)'
                      : deviceState.sensor?.leakageDetected
                      ? `Leak Detected (${deviceState.sensor.ppmReading ?? 0} PPM)`
                      : `Monitoring — Air ${deviceState.sensor?.airQuality || 'Good'}`}
                  </span>
                </div>
              </div>
            </div>

            <div className="lx-card px-4 py-4 space-y-1">
              <span className="lx-label block mb-2">SENSOR TELEMETRY</span>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/20 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Radio size={17} className="text-red-500 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Gas Density</span>
                </div>
                <span className="font-mono-tech text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.sensor?.isOn
                    ? `${deviceState.sensor?.ppmReading ?? 0} PPM (${deviceState.sensor?.severity || 'None'})`
                    : '-- PPM (Offline)'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/20 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Shield size={17} className="text-emerald-600 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Air Quality</span>
                </div>
                <span className="font-display text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.sensor?.isOn ? deviceState.sensor?.airQuality || 'Good' : 'Unavailable'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/20 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Bluetooth size={17} className="text-sky-600 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Bluetooth</span>
                </div>
                <span className="font-display text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.sensor?.bluetoothStatus || 'Disconnected'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Zap size={17} className="text-amber-500 shrink-0" />
                  <span className="text-[12px] font-medium text-[#091220] truncate">Battery</span>
                </div>
                <span className="font-mono-tech text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.sensor?.batteryPercent ?? 92}%
                </span>
              </div>
            </div>

            {/* Bluetooth Sensor Power ON / OFF Switch positioned at bottom per client feedback */}
            <div className="lx-card p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="lx-label block">BLUETOOTH SENSOR POWER (ON / OFF)</span>
                <span className="font-mono-tech text-[10px] font-bold text-[#0891B2]">
                  {deviceState.sensor?.isOn ? 'ON' : 'OFF'}
                </span>
              </div>
              <div className="w-full grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isExecuting || deviceState.sensor?.isOn}
                  onClick={() =>
                    executeDeviceControl({ action: 'SENSOR_POWER', enabled: true }, 'Bluetooth Sensor turned ON')
                  }
                  className={`min-h-[44px] rounded-xl font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    deviceState.sensor?.isOn
                      ? 'bg-[#0891B2] text-white shadow-sm'
                      : 'lx-btn-secondary'
                  }`}
                >
                  <Power size={14} />
                  <span>Sensor ON</span>
                </button>
                <button
                  type="button"
                  disabled={isExecuting || !deviceState.sensor?.isOn}
                  onClick={() =>
                    executeDeviceControl({ action: 'SENSOR_POWER', enabled: false }, 'Bluetooth Sensor turned OFF')
                  }
                  className={`min-h-[44px] rounded-xl font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    !deviceState.sensor?.isOn
                      ? 'bg-[#08111E] text-white shadow-sm'
                      : 'lx-btn-secondary text-[#091220]'
                  }`}
                >
                  <Power size={14} />
                  <span>Sensor OFF</span>
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* ───────────────────────────────────────────────────────────── */
        /* DEFAULT VIEW: PAIRED DEVICES LIST & QUICK CONTROLS            */
        /* ───────────────────────────────────────────────────────────── */
        <>
          <UnifiedHeader
            title="Remote Control"
            subtitle="Live wireless device management"
            onBack={onBack}
            rightSlot={
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0891B2]/20 border border-[#0891B2]/45 text-white font-display text-[11px] font-bold shrink-0 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2] animate-pulse" />
                <span>3 Paired</span>
              </div>
            }
          />

          <div key="view-hub" className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-4 pb-8 space-y-4">
            {/* Quick Valve Control & Command Status Bar */}
            <div className="lx-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="lx-section-title">Regulator Quick Control</span>
                {renderCommandStateBadge()}
              </div>

              {interlockError && (
                <div className="rounded-xl p-2.5 lx-alert-banner text-[12px] font-medium flex items-start gap-2">
                  <ShieldAlert size={16} className="text-red-600 shrink-0 mt-0.5" />
                  <span className="min-w-0 break-words">{interlockError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  disabled={isExecuting}
                  onClick={() => setModalAction('turn-on')}
                  className={`min-h-[44px] rounded-2xl font-display font-bold text-xs uppercase cursor-pointer transition-all ${
                    deviceState.isValveOpen
                      ? 'bg-[#0891B2] hover:brightness-110 text-white shadow-sm'
                      : 'lx-btn-secondary'
                  }`}
                >
                  Gas ON
                </button>
                <button
                  disabled={isExecuting}
                  onClick={() => setModalAction('turn-off')}
                  className={`min-h-[44px] rounded-2xl font-display font-bold text-xs uppercase cursor-pointer transition-all ${
                    !deviceState.isValveOpen
                      ? 'lx-btn-primary'
                      : 'lx-btn-secondary'
                  }`}
                >
                  Gas OFF
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] font-medium text-[#091220]/75 pt-2 border-t border-[#091220]/12">
                <span>
                  Cut-off Commanded: <strong className="font-mono-tech text-[#091220]">{cutoffCommanded ? 'Yes' : 'No'}</strong>
                </span>
                <span>
                  Closure Confirmed: <strong className="font-mono-tech text-[#091220]">{valveClosureConfirmed ? 'Yes' : 'No'}</strong>
                </span>
              </div>
            </div>

            {/* Full-Bleed Silver Showcase Hardware Hub Cards (Zero Dark Square Boxes) */}
            <div className="space-y-3">
              {/* CARD 1: Smart Regulator */}
              <button
                type="button"
                onClick={() => setActiveModal('regulator')}
                className="lx-card relative overflow-hidden w-full p-3.5 text-left cursor-pointer group hover:-translate-y-0.5 active:scale-[0.99] transition-all"
              >
                <div className="rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-white p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-[14px] font-bold text-[#091220] truncate">
                      Smart Regulator
                    </h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] bg-white/90 px-2 py-0.5 rounded-full">
                        {deviceState.regulator?.batteryPercent ?? deviceState.batteryPercent}%
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#0891B2]/12 text-[#0891B2] flex items-center justify-center">
                        <ChevronRight size={15} />
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center py-1.5">
                    <img
                      src={smartRegulatorImg}
                      alt="Smart Regulator"
                      className="h-28 w-auto object-contain group-hover:scale-105 transition-transform duration-200 drop-shadow-md"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="bg-white/92 backdrop-blur-xs rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2 border border-[#091220]/8">
                    <span className="text-[11px] text-[#091220]/80 truncate">
                      Solenoid valve &amp; safety interlock
                    </span>
                    <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] uppercase shrink-0">
                      {deviceState.valveState}
                    </span>
                  </div>
                </div>
              </button>

              {/* CARD 2: Cylinder Stand */}
              <button
                type="button"
                onClick={() => setActiveModal('cylinder-stand')}
                className="lx-card relative overflow-hidden w-full p-3.5 text-left cursor-pointer group hover:-translate-y-0.5 active:scale-[0.99] transition-all"
              >
                <div className="rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-white p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-[14px] font-bold text-[#091220] truncate">
                      Cylinder Stand
                    </h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] bg-white/90 px-2 py-0.5 rounded-full">
                        {deviceState.gasRemainingKg} kg
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#0891B2]/12 text-[#0891B2] flex items-center justify-center">
                        <ChevronRight size={15} />
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center py-1.5">
                    <img
                      src={cylinderStandImg}
                      alt="Cylinder Stand"
                      className="h-28 w-auto object-contain group-hover:scale-105 transition-transform duration-200 drop-shadow-md"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="bg-white/92 backdrop-blur-xs rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2 border border-[#091220]/8">
                    <span className="text-[11px] text-[#091220]/75 truncate">
                      Load-cell weight &amp; XYZ motor positioner
                    </span>
                    <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] uppercase shrink-0">
                      {deviceState.cylinderStand?.batteryPercent ?? 91}%
                    </span>
                  </div>
                </div>
              </button>

              {/* CARD 2b: Separate Cylinder-Stand Positioning Control Entry */}
              <button
                type="button"
                onClick={() => {
                  setPositioningReturnTarget(null);
                  setActiveModal('stand-positioning');
                }}
                className="lx-card relative overflow-hidden w-full p-3.5 text-left cursor-pointer group hover:-translate-y-0.5 active:scale-[0.99] transition-all flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs flex items-center justify-center shrink-0">
                    <SculptedStandEmblem className="w-8 h-8" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="lx-label block text-[#0891B2]">Separate Positioning Entry</span>
                    <h3 className="font-display text-[14px] font-bold text-[#091220] truncate">
                      Cylinder Stand Positioning
                    </h3>
                    <p className="text-[11px] text-[#091220]/70 truncate">
                      Joystick remote • X: {deviceState.cylinderStand?.positionX ?? 0} • Y:{' '}
                      {deviceState.cylinderStand?.positionY ?? 0}
                    </p>
                  </div>
                </div>
                <span className="w-7 h-7 rounded-full bg-[#0891B2]/12 text-[#0891B2] flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                  <ChevronRight size={15} />
                </span>
              </button>

              {/* CARD 3: Bluetooth Sensor */}
              <button
                type="button"
                onClick={() => setActiveModal('sensor')}
                className="lx-card relative overflow-hidden w-full p-3.5 text-left cursor-pointer group hover:-translate-y-0.5 active:scale-[0.99] transition-all"
              >
                <div className="rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-white p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-[14px] font-bold text-[#091220] truncate">
                      Bluetooth Sensor
                    </h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] bg-white/90 px-2 py-0.5 rounded-full">
                        {deviceState.sensor?.ppmReading ?? 12} ppm
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#0891B2]/12 text-[#0891B2] flex items-center justify-center">
                        <ChevronRight size={15} />
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center py-1.5">
                    <img
                      src={bluetoothSensorImg}
                      alt="Bluetooth Sensor"
                      className="h-28 w-auto object-contain group-hover:scale-105 transition-transform duration-200 drop-shadow-md"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="bg-white/92 backdrop-blur-xs rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2 border border-[#091220]/8">
                    <span className="text-[11px] text-[#091220]/75 truncate">
                      BLE leak detection &amp; auto regulator cut-off
                    </span>
                    <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] uppercase shrink-0">
                      {deviceState.sensor?.airQuality || 'Good'}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </>
      )}

      {/* CONFIRM ACTION MODAL DIALOG (outside scroll container) */}
      {modalAction && (
        <div className="lx-modal-backdrop absolute inset-0 z-50 bg-[#08111E]/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="lx-modal-panel lx-card w-full max-w-sm p-5 space-y-4">
            <h3 className="font-display text-[15px] font-bold text-[#091220] tracking-tight">
              Confirm Action
            </h3>
            <p className="text-[12px] font-medium text-[#091220] leading-relaxed">
              {modalAction === 'turn-on' && 'Turn ON the gas valve? Gas flow will commence immediately.'}
              {modalAction === 'turn-off' && 'Turn OFF the gas valve? Gas flow will be completely halted.'}
              {modalAction === 'restart' &&
                'Restart the Smart Gas Regulator? Telemetry & BLE links will re-sync cleanly.'}
              {modalAction === 'emergency' &&
                'Activate Emergency Shutoff immediately? Valve will close and lock.'}
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => setModalAction(null)}
                className="lx-btn-secondary min-h-[44px] py-3 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className={`min-h-[44px] py-3 rounded-2xl text-white font-display font-bold text-xs cursor-pointer shadow-md transition-colors ${
                  modalAction === 'turn-on' ? 'bg-[#0891B2] hover:brightness-110' : 'bg-[#08111E] hover:bg-[#102036]'
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
