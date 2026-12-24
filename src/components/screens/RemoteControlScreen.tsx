import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  RotateCcw,
  RotateCw,
  Repeat,
  Pause,
  Play,
  Box,
  Info,
} from 'lucide-react';
import { DeviceStatus, ValveCommandState } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { SculptedStandEmblem } from '../common/BrandIcons';
import { CylinderStand3DViewport } from '../three/CylinderStand3DViewport';
import {
  DEFAULT_DIMENSIONS,
  DEFAULT_LIMITS,
  PistonMode,
  RigViewMode,
} from '../../kinematics/types';
import {
  computeStandPedestalClearance,
  cylindricalToCartesian,
  formatDeg,
  formatMm,
  joystickToStandMeters,
} from '../../kinematics/cylindrical';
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

  // Embedded 3D Cylindrical Motion & Stand Simulator State
  const [simRigMode, setSimRigMode] = useState<RigViewMode>('stand');
  const [simTab, setSimTab] = useState<'joystick' | 'rtz' | 'specs'>('joystick');
  const [simR, setSimR] = useState(0.08);
  const [simTheta, setSimTheta] = useState(128);
  const [simZ, setSimZ] = useState(0.32);
  const [pistonMode, setPistonMode] = useState<PistonMode>('idle');
  const [pistonExt, setPistonExt] = useState(0.06);
  const [pistonSpeed, setPistonSpeed] = useState(0.14);
  const [pistonPaused, setPistonPaused] = useState(false);
  const pistonDirRef = useRef<1 | -1>(1);
  const [simWireframe, setSimWireframe] = useState(false);
  const [simTransparent, setSimTransparent] = useState(false);
  const [simSection, setSimSection] = useState(false);
  const [simExplode, setSimExplode] = useState(0);
  const [simCoords, setSimCoords] = useState(true);
  const [simTrail, setSimTrail] = useState(true);

  // Independent piston actuation timer (decoupled from R-Theta-Z positioning)
  useEffect(() => {
    if (activeModal !== 'stand-positioning' || pistonMode === 'idle' || pistonPaused) return;
    const id = window.setInterval(() => {
      const step = pistonSpeed * 0.04;
      setPistonExt((prev) => {
        if (pistonMode === 'extend') {
          if (prev + step >= DEFAULT_LIMITS.strokeMax) {
            setPistonMode('idle');
            return DEFAULT_LIMITS.strokeMax;
          }
          return prev + step;
        }
        if (pistonMode === 'retract') {
          if (prev - step <= DEFAULT_LIMITS.strokeMin) {
            setPistonMode('idle');
            return DEFAULT_LIMITS.strokeMin;
          }
          return prev - step;
        }
        let next = prev + pistonDirRef.current * step;
        if (next >= DEFAULT_LIMITS.strokeMax) {
          next = DEFAULT_LIMITS.strokeMax;
          pistonDirRef.current = -1;
        } else if (next <= DEFAULT_LIMITS.strokeMin) {
          next = DEFAULT_LIMITS.strokeMin;
          pistonDirRef.current = 1;
        }
        return next;
      });
    }, 40);
    return () => window.clearInterval(id);
  }, [activeModal, pistonMode, pistonPaused, pistonSpeed]);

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
        className={`tabular-nums inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border shrink-0 whitespace-nowrap ${badgeStyles[commandState]}`}
      >
        <Icon size={12} />
        <span className="capitalize">{commandState}</span>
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
                    deviceState.isValveOpen ? 'bg-[#22D3EE]' : 'bg-white/50'
                  }`}
                />
                <span>{deviceState.isValveOpen ? 'Open' : 'Closed'}</span>
              </span>
            }
          />

          <div key="view-regulator" className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-4 pb-8 space-y-4">
            {/* Single Silver Hardware Showcase Card — heading above unobstructed centered image */}
            <div className="overflow-hidden rounded-[20px] border border-[#091220]/10 bg-gradient-to-b from-[#FFFFFF] via-[#F4F7FB] to-[#E8EFF6] shadow-[0_6px_18px_-10px_rgba(8,17,30,0.12)]">
              <div className="px-4 pt-4 pb-1 flex flex-col items-center text-center">
                <span className="lx-label text-[#0891B2]">LEAKX Hardware</span>
                <h2 className="font-display text-[17px] font-bold text-[#091220] tracking-tight mt-0.5">
                  Smart Gas Regulator
                </h2>
              </div>

              <div className="w-full h-40 flex items-center justify-center px-4 py-2">
                <img
                  src={smartRegulatorImg}
                  alt="Smart Gas Regulator"
                  className="max-h-36 w-auto object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="bg-white/85 border-t border-[#091220]/10 px-4 py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      deviceState.isValveOpen ? 'bg-emerald-500' : 'bg-[#091220]/40'
                    }`}
                  />
                  <span className="text-[12px] font-bold text-[#091220] whitespace-nowrap">
                    {deviceState.isValveOpen ? 'Valve Open' : 'Valve Closed'}
                  </span>
                </div>
                <div className="shrink-0">{renderCommandStateBadge()}</div>
              </div>
            </div>

            {/* Safety Interlock Rejection Alert */}
            {(interlockError || isGasOnBlocked) && (
              <div className="lx-alert-banner rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-start gap-3">
                  <ShieldAlert size={20} className="text-amber-600 shrink-0 mt-0.5" />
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
              <span className="lx-label block">Valve &amp; Cut-Off Verification</span>
              <div className="grid grid-cols-2 divide-x divide-[#091220]/10 border-t border-[#091220]/10 pt-3">
                <div className="pr-3 min-w-0">
                  <div className="text-[11px] font-medium text-[#091220]/65">Cut-off Commanded</div>
                  <div className="font-display text-[14px] font-bold text-[#091220] mt-0.5">
                    {cutoffCommanded ? 'Yes — Issued' : 'No'}
                  </div>
                </div>
                <div className="pl-3 min-w-0">
                  <div className="text-[11px] font-medium text-[#091220]/65">Valve Closure</div>
                  <div className="font-display text-[14px] font-bold text-[#0891B2] mt-0.5 leading-snug">
                    {valveClosureConfirmed
                      ? 'Supply isolated'
                      : cutoffCommanded
                        ? 'Unconfirmed'
                        : 'Valve Open'}
                  </div>
                </div>
              </div>
              {commandMessage && (
                <p className="text-[12px] text-[#091220]/75 font-medium pt-2 border-t border-[#091220]/10">
                  {commandMessage}
                </p>
              )}
            </div>

            {/* Device Status Ledger */}
            <div className="lx-card px-4 py-3.5">
              <span className="lx-label block pb-2 border-b border-[#091220]/10">Device Status</span>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/10 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Wind size={16} className="text-sky-600 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Gas Flow</span>
                </div>
                <span className="tabular-nums text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.isValveOpen ? `${deviceState.gasFlowRate.toFixed(2)} kg/hr` : '0.00 kg/hr'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/10 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Flame size={16} className="text-amber-500 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Valve State</span>
                </div>
                <span className="font-display text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.valveState || (deviceState.isValveOpen ? 'Open' : 'Closed')}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 py-2.5 border-b border-[#091220]/10">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Wifi size={16} className="text-emerald-600 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Wi-Fi / Internet</span>
                </div>
                <span className="tabular-nums text-[13px] font-bold text-[#091220] text-right shrink-0">
                  {deviceState.connections?.internet || 'Connected'} ({deviceState.wifiRssi || '-62 dBm'})
                </span>
              </div>

              <div className="flex items-center justify-between pt-2.5 pb-1 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Zap size={16} className="text-amber-500 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Battery</span>
                </div>
                <span className="tabular-nums text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.regulator?.batteryPercent ?? deviceState.batteryPercent}%
                </span>
              </div>
            </div>

            {/* Gas Remote Control — Clean 2-Button Gas ON / OFF Console */}
            <div className="lx-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#091220]/10">
                <span className="lx-label">Gas Remote Control</span>
                <span className="text-[11px] font-bold text-[#0891B2]">
                  {deviceState.isValveOpen ? 'Valve Open' : 'Valve Closed'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isExecuting}
                  onClick={() => setModalAction('turn-on')}
                  className={`min-h-[76px] p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 font-display font-bold text-[13px] cursor-pointer transition-all active:scale-[0.97] disabled:opacity-60 ${
                    deviceState.isValveOpen
                      ? 'bg-[#0891B2] border-[#0891B2] text-white shadow-sm'
                      : 'bg-white border-[#091220]/12 text-[#091220] hover:border-[#0891B2]/40'
                  }`}
                >
                  <Power size={19} />
                  <span>Gas ON</span>
                </button>

                <button
                  type="button"
                  disabled={isExecuting}
                  onClick={() => setModalAction('turn-off')}
                  className={`min-h-[76px] p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 font-display font-bold text-[13px] cursor-pointer transition-all active:scale-[0.97] disabled:opacity-60 ${
                    !deviceState.isValveOpen
                      ? 'bg-[#08111E] border-[#08111E] text-white shadow-sm'
                      : 'bg-white border-[#091220]/12 text-[#091220] hover:border-[#091220]/35'
                  }`}
                >
                  <Power size={19} />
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

          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-4 pb-8 space-y-4">
            <div className="overflow-hidden rounded-[20px] border border-[#091220]/10 bg-gradient-to-b from-[#FFFFFF] via-[#F4F7FB] to-[#E8EFF6] shadow-[0_6px_18px_-10px_rgba(8,17,30,0.12)]">
              <div className="px-4 pt-4 pb-1 flex flex-col items-center text-center">
                <span className="lx-label text-[#0891B2]">LEAKX Hardware</span>
                <h2 className="font-display text-[17px] font-bold text-[#091220] tracking-tight mt-0.5">
                  Smart Cylinder Stand
                </h2>
              </div>
              <div className="w-full h-36 flex items-center justify-center px-4 py-2">
                <img
                  src={cylinderStandImg}
                  alt="Cylinder Stand Device"
                  className={`max-h-32 w-auto object-contain transition-opacity duration-300 ${
                    deviceState.cylinderStand?.isOn ? 'opacity-100' : 'opacity-45'
                  }`}
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="bg-white/85 border-t border-[#091220]/10 px-4 py-2.5 flex items-center justify-center gap-2 text-[12px] text-[#091220] font-bold tabular-nums">
                <span
                  className={`w-2 h-2 rounded-full ${
                    deviceState.cylinderStand?.isOn && deviceState.cylinderStand?.connectionState === 'Connected'
                      ? 'bg-[#0891B2]'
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
                <div className="w-11 h-11 rounded-2xl bg-[#F4F7FB] border border-[#091220]/10 flex items-center justify-center shrink-0">
                  <SculptedStandEmblem className="w-8 h-8" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="lx-label block text-[#0891B2]">Remote Positioning</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-[#0891B2]/12 border border-[#0891B2]/35 text-[9px] font-bold text-[#0891B2] uppercase tracking-wider shrink-0">
                      3D Live
                    </span>
                  </div>
                  <h3 className="font-display text-[14px] font-bold text-[#091220] truncate">
                    Stand Positioning Control
                  </h3>
                  <p className="text-[11px] font-medium text-[#091220]/70 truncate mt-0.5 tabular-nums">
                    3D Simulator · X: {deviceState.cylinderStand?.positionX ?? 0} · Y:{' '}
                    {deviceState.cylinderStand?.positionY ?? 0}
                  </p>
                </div>
              </div>
              <ChevronRight size={18} className="text-[#0891B2] shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <div className="lx-card px-4 py-3.5">
              <span className="lx-label block pb-2 border-b border-[#091220]/10">Weight &amp; Refill Telemetry</span>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/10 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Fuel size={16} className="text-emerald-600 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Gas Remaining</span>
                </div>
                <span className="tabular-nums text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.gasRemainingKg.toFixed(1)} kg ({deviceState.gasRemainingPercent}%)
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/10 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Scale size={16} className="text-indigo-600 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Total / Tare Weight</span>
                </div>
                <span className="tabular-nums text-[13px] font-bold text-[#091220] shrink-0">
                  {(deviceState.measuredTotalWeightKg ?? 24.8).toFixed(2)} / {(deviceState.configuredTareWeightKg ?? 15.3).toFixed(1)} kg
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/10 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Calendar size={16} className="text-teal-600 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Estimated Days Left</span>
                </div>
                <span className="tabular-nums text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.daysEstimated !== null ? `${deviceState.daysEstimated} Days` : 'Not enough data'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/10 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Clock size={16} className="text-sky-600 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Last Reading</span>
                </div>
                <span className="tabular-nums text-[12px] font-bold text-[#091220] shrink-0">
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

              <div className="flex items-center justify-between pt-2.5 pb-1 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Zap size={16} className="text-amber-500 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Stand Battery</span>
                </div>
                <span className="tabular-nums text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.cylinderStand?.batteryPercent ?? 88}%
                </span>
              </div>
            </div>

            {/* Stand Power ON / OFF Control positioned directly above Confirm Refill per client feedback */}
            <div className="lx-card p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="lx-label">Cylinder Stand Power (ON / OFF)</span>
                <span className="text-[11px] font-bold text-[#0891B2]">
                  {deviceState.cylinderStand?.isOn ? 'ON' : 'OFF'}
                </span>
              </div>
              <div className="w-full p-1 rounded-2xl bg-[#EBF0F6] grid grid-cols-2 gap-1">
                <button
                  type="button"
                  disabled={isExecuting || deviceState.cylinderStand?.isOn}
                  onClick={() =>
                    executeDeviceControl({ action: 'STAND_POWER', enabled: true }, 'Cylinder Stand powered ON')
                  }
                  className={`min-h-[42px] rounded-xl font-display font-bold text-[12px] flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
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
                  className={`min-h-[42px] rounded-xl font-display font-bold text-[12px] flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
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
        /* DEDICATED VIEW: 3D CYLINDRICAL MOTION & STAND SIMULATOR       */
        /* ───────────────────────────────────────────────────────────── */
        (() => {
          const sx = deviceState.cylinderStand?.positionX ?? 0;
          const sy = deviceState.cylinderStand?.positionY ?? 0;
          const standPolar = joystickToStandMeters(sx, sy, DEFAULT_LIMITS.standRadiusMax);
          const clearance = computeStandPedestalClearance(
            0.3 + standPolar.x,
            0.1 + standPolar.zDepth,
            DEFAULT_DIMENSIONS
          );
          const cart = cylindricalToCartesian({ r: simR, theta: simTheta, z: simZ });
          const isStandOn = Boolean(deviceState.cylinderStand?.isOn);

          return (
            <>
              <UnifiedHeader
                title="3D Stand Simulator"
                subtitle="Live cylindrical motion & remote console"
                onBack={() => setActiveModal(positioningReturnTarget)}
                rightSlot={
                  <button
                    type="button"
                    disabled={isExecuting}
                    onClick={() =>
                      executeDeviceControl(
                        { action: 'STAND_POWER', enabled: !isStandOn },
                        !isStandOn ? 'Cylinder Stand powered ON' : 'Cylinder Stand powered OFF'
                      )
                    }
                    className={`px-2.5 py-1 rounded-full font-display text-[11px] font-bold border shrink-0 whitespace-nowrap cursor-pointer transition-colors ${
                      isStandOn
                        ? 'bg-[#0891B2]/25 text-white border-[#0891B2]/60'
                        : 'bg-white/10 text-white/75 border-white/25'
                    }`}
                  >
                    {isStandOn ? 'Stand ON' : 'Stand OFF'}
                  </button>
                }
              />

              {/* PINNED 3D VIEWPORT — always stays visible while operating the joystick! */}
              <div className="px-3.5 pt-2.5 pb-2 shrink-0 bg-[#F4F7FB] border-b border-[#091220]/10">
                <CylinderStand3DViewport
                  standX={sx}
                  standY={sy}
                  standPoweredOn={isStandOn}
                  gasPercent={deviceState.gasRemainingPercent}
                  valveOpen={deviceState.isValveOpen}
                  batteryPercent={deviceState.cylinderStand?.batteryPercent ?? 88}
                  estimatedDays={deviceState.daysEstimated}
                  rigMode={simRigMode}
                  r={simR}
                  theta={simTheta}
                  z={simZ}
                  pistonExt={pistonExt}
                  wireframe={simWireframe}
                  transparent={simTransparent}
                  sectionView={simSection}
                  explodedFactor={simExplode}
                  showCoords={simCoords}
                  showTrajectory={simTrail}
                  heightClass="h-[248px]"
                />
              </div>

              <div key="view-stand-positioning" className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3.5 pt-2.5 pb-8 space-y-3">

                {/* Rig Mode Switcher */}
                <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#EBF0F6] border border-[#091220]/10">
                  {(
                    [
                      { id: 'stand', label: 'LEAKX Stand' },
                      { id: 'combined', label: 'Stand + Rig' },
                      { id: 'actuator', label: 'R-θ-Z Rig' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSimRigMode(m.id)}
                      className={`py-1.5 rounded-xl font-display text-[11px] font-bold cursor-pointer transition-all ${
                        simRigMode === m.id
                          ? 'bg-[#08111E] text-white shadow-xs'
                          : 'text-[#091220]/70 hover:text-[#091220]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* Display Mode Chips + Exploded Slider */}
                <div className="lx-card px-3 py-2.5 space-y-2">
                  <div className="grid grid-cols-5 gap-1">
                    {[
                      { label: 'Wire', active: simWireframe, toggle: () => setSimWireframe((v) => !v) },
                      { label: 'X-Ray', active: simTransparent, toggle: () => setSimTransparent((v) => !v) },
                      { label: 'Section', active: simSection, toggle: () => setSimSection((v) => !v) },
                      { label: 'Coords', active: simCoords, toggle: () => setSimCoords((v) => !v) },
                      { label: 'Trail', active: simTrail, toggle: () => setSimTrail((v) => !v) },
                    ].map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={chip.toggle}
                        className={`py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition-colors ${
                          chip.active
                            ? 'bg-[#0891B2] text-white border-[#0891B2]'
                            : 'bg-[#F4F7FB] text-[#091220]/75 border-[#091220]/10'
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-[#091220]/70 shrink-0 uppercase">
                      Explode
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={simExplode}
                      onChange={(e) => setSimExplode(parseFloat(e.target.value))}
                      className="flex-1 accent-[#0891B2] h-1.5"
                      aria-label="Exploded view factor"
                    />
                    <span className="tabular-nums text-[10px] font-bold text-[#0891B2] w-8 text-right">
                      {Math.round(simExplode * 100)}%
                    </span>
                  </div>
                </div>

                {!isStandOn && simRigMode !== 'actuator' && (
                  <div className="lx-card p-3 flex items-center justify-between gap-2 border border-[#0891B2]/35 bg-white">
                    <span className="text-[11px] font-semibold text-[#091220]">
                      Turn ON Smart Cylinder Stand power to move the 3D stand.
                    </span>
                    <button
                      type="button"
                      disabled={isExecuting}
                      onClick={() =>
                        executeDeviceControl({ action: 'STAND_POWER', enabled: true }, 'Cylinder Stand powered ON')
                      }
                      className="lx-btn-primary px-3 py-1.5 text-[11px] shrink-0 cursor-pointer"
                    >
                      Power ON
                    </button>
                  </div>
                )}

                {/* Console Tabs: Joystick | R-θ-Z | Specs */}
                <div className="grid grid-cols-3 border-b border-[#091220]/12">
                  {(
                    [
                      { id: 'joystick', label: 'Joystick' },
                      { id: 'rtz', label: 'R-θ-Z & Piston' },
                      { id: 'specs', label: 'Specs' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSimTab(t.id)}
                      className={`py-2 font-display text-[11.5px] font-bold border-b-2 cursor-pointer transition-colors ${
                        simTab === t.id
                          ? 'border-[#0891B2] text-[#0891B2]'
                          : 'border-transparent text-[#091220]/60'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {simTab === 'joystick' && (
                  <div className="lx-card p-4 space-y-4">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#091220]/10">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#F4F7FB] border border-[#091220]/10 flex items-center justify-center shrink-0">
                          <SculptedStandEmblem className="w-6 h-6" />
                        </div>
                        <div className="min-w-0">
                          <span className="lx-label block">Joystick Console</span>
                          <p className="text-[10.5px] font-medium text-[#091220]/70 truncate">
                            Moves live 3D stand · Arrows / WASD
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <span className="block text-[11.5px] font-bold text-[#0891B2]">
                          X:{sx} · Y:{sy}
                        </span>
                        <span className="block text-[10px] text-[#091220]/65">
                          {formatMm(standPolar.r)} · {formatDeg(standPolar.theta, 0)}
                        </span>
                      </div>
                    </div>

                    {/* Compact Concentric Arena Readout */}
                    <div className="rounded-2xl bg-[#F4F7FB] border border-[#091220]/10 h-28 relative flex items-center justify-center overflow-hidden">
                      <div className="w-24 h-24 rounded-full border border-dashed border-[#0891B2]/35 pointer-events-none absolute" />
                      <div className="w-12 h-12 rounded-full border border-[#0891B2]/20 pointer-events-none absolute" />
                      <div className="absolute inset-x-4 h-px bg-[#091220]/10" />
                      <div className="absolute inset-y-3 w-px bg-[#091220]/10" />
                      <div
                        className={`w-4 h-4 rounded-full border-2 border-white shadow-sm transition-all duration-300 ease-out ${
                          isStandOn ? 'bg-[#0891B2]' : 'bg-[#091220]/35'
                        }`}
                        style={{
                          transform: `translate(${(sx / 100) * 40}px, ${(-sy / 100) * 40}px)`,
                        }}
                      />
                      <span className="absolute bottom-2 right-2.5 text-[10px] font-bold text-[#091220]/70 uppercase tracking-wide">
                        {deviceState.cylinderStand?.lastMoveDirection || 'Center'}
                      </span>
                    </div>

                    {/* Tactile Joystick Directional Pad */}
                    <div className="grid grid-cols-3 gap-2 w-44 mx-auto">
                      <div />
                      <button
                        type="button"
                        disabled={isExecuting || !isStandOn}
                        onClick={() => executeDeviceControl({ action: 'STAND_MOVE', direction: 'UP' }, 'Moved Up')}
                        aria-label="Move Stand Forward"
                        className="lx-btn-secondary h-12 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
                      >
                        <ArrowUp size={18} />
                      </button>
                      <div />
                      <button
                        type="button"
                        disabled={isExecuting || !isStandOn}
                        onClick={() => executeDeviceControl({ action: 'STAND_MOVE', direction: 'LEFT' }, 'Moved Left')}
                        aria-label="Move Stand Left"
                        className="lx-btn-secondary h-12 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
                      >
                        <ArrowLeft size={18} />
                      </button>
                      <button
                        type="button"
                        disabled={isExecuting || !isStandOn}
                        onClick={() => executeDeviceControl({ action: 'STAND_MOVE', direction: 'CENTER' }, 'Centered Stand')}
                        aria-label="Center Stand"
                        className="lx-btn-primary h-12 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
                      >
                        <Crosshair size={16} />
                      </button>
                      <button
                        type="button"
                        disabled={isExecuting || !isStandOn}
                        onClick={() => executeDeviceControl({ action: 'STAND_MOVE', direction: 'RIGHT' }, 'Moved Right')}
                        aria-label="Move Stand Right"
                        className="lx-btn-secondary h-12 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
                      >
                        <ArrowRight size={18} />
                      </button>
                      <div />
                      <button
                        type="button"
                        disabled={isExecuting || !isStandOn}
                        onClick={() => executeDeviceControl({ action: 'STAND_MOVE', direction: 'DOWN' }, 'Moved Down')}
                        aria-label="Move Stand Back"
                        className="lx-btn-secondary h-12 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
                      >
                        <ArrowDown size={18} />
                      </button>
                      <div />
                    </div>
                  </div>
                )}

                {simTab === 'rtz' && (
                  <div className="space-y-3">
                    <div className="lx-card p-3.5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="lx-label text-[#0891B2]">Cylindrical Coordinates (R-θ-Z)</span>
                        {simRigMode === 'stand' && (
                          <button
                            type="button"
                            onClick={() => setSimRigMode('combined')}
                            className="text-[10px] font-bold text-[#0891B2] underline cursor-pointer"
                          >
                            Show Rig
                          </button>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-[#091220]">
                          <span>Radial (R)</span>
                          <span className="tabular-nums text-[#0891B2]">{formatMm(simR)}</span>
                        </div>
                        <input
                          type="range"
                          min={DEFAULT_LIMITS.rMin}
                          max={DEFAULT_LIMITS.rMax}
                          step={0.005}
                          value={simR}
                          onChange={(e) => {
                            if (simRigMode === 'stand') setSimRigMode('combined');
                            setSimR(parseFloat(e.target.value));
                          }}
                          className="w-full accent-[#0891B2]"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-[#091220]">
                          <span>Angular (θ)</span>
                          <span className="tabular-nums text-[#0891B2]">{formatDeg(simTheta, 0)}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          step={1}
                          value={simTheta}
                          onChange={(e) => {
                            if (simRigMode === 'stand') setSimRigMode('combined');
                            setSimTheta(parseFloat(e.target.value));
                          }}
                          className="w-full accent-[#0891B2]"
                        />
                        <div className="grid grid-cols-2 gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (simRigMode === 'stand') setSimRigMode('combined');
                              setSimTheta((t) => (t + 15) % 360);
                            }}
                            className="lx-btn-secondary py-1.5 text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <RotateCcw size={12} /> +15° CCW
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (simRigMode === 'stand') setSimRigMode('combined');
                              setSimTheta((t) => (t - 15 + 360) % 360);
                            }}
                            className="lx-btn-secondary py-1.5 text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <RotateCw size={12} /> -15° CW
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-[#091220]">
                          <span>Vertical (Z)</span>
                          <span className="tabular-nums text-[#0891B2]">{formatMm(simZ)}</span>
                        </div>
                        <input
                          type="range"
                          min={DEFAULT_LIMITS.zMin}
                          max={DEFAULT_LIMITS.zMax}
                          step={0.005}
                          value={simZ}
                          onChange={(e) => {
                            if (simRigMode === 'stand') setSimRigMode('combined');
                            setSimZ(parseFloat(e.target.value));
                          }}
                          className="w-full accent-[#0891B2]"
                        />
                      </div>
                    </div>

                    <div className="lx-card p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="lx-label text-[#0891B2]">Independent Piston Stroke</span>
                        <span className="tabular-nums text-[10.5px] font-bold text-[#091220] uppercase">
                          {pistonPaused ? 'Paused' : pistonMode}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-[#091220]">
                          <span>Extension</span>
                          <span className="tabular-nums text-[#0891B2]">
                            {formatMm(pistonExt)} / {formatMm(DEFAULT_LIMITS.strokeMax)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={DEFAULT_LIMITS.strokeMax}
                          step={0.002}
                          value={pistonExt}
                          onChange={(e) => {
                            if (simRigMode === 'stand') setSimRigMode('combined');
                            setPistonMode('idle');
                            setPistonExt(parseFloat(e.target.value));
                          }}
                          className="w-full accent-[#0891B2]"
                        />
                      </div>

                      <div className="grid grid-cols-4 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (simRigMode === 'stand') setSimRigMode('combined');
                            setPistonPaused(false);
                            setPistonMode('extend');
                          }}
                          className="lx-btn-secondary py-1.5 text-[10.5px] font-bold cursor-pointer"
                        >
                          Extend
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (simRigMode === 'stand') setSimRigMode('combined');
                            setPistonPaused(false);
                            setPistonMode('retract');
                          }}
                          className="lx-btn-secondary py-1.5 text-[10.5px] font-bold cursor-pointer"
                        >
                          Retract
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (simRigMode === 'stand') setSimRigMode('combined');
                            setPistonPaused(false);
                            setPistonMode((m) => (m === 'reciprocate' ? 'idle' : 'reciprocate'));
                          }}
                          className={`py-1.5 rounded-xl text-[10.5px] font-bold border flex items-center justify-center gap-0.5 cursor-pointer ${
                            pistonMode === 'reciprocate'
                              ? 'bg-[#0891B2] text-white border-[#0891B2]'
                              : 'bg-[#F4F7FB] text-[#091220] border-[#091220]/15'
                          }`}
                        >
                          <Repeat size={11} /> Auto
                        </button>
                        <button
                          type="button"
                          onClick={() => setPistonPaused((p) => !p)}
                          className="lx-btn-secondary py-1.5 text-[10.5px] font-bold flex items-center justify-center cursor-pointer"
                          title="Pause / Resume"
                        >
                          {pistonPaused ? <Play size={12} /> : <Pause size={12} />}
                        </button>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-[10.5px] text-[#091220]/70 shrink-0">Speed</span>
                        <input
                          type="range"
                          min={0.04}
                          max={0.4}
                          step={0.02}
                          value={pistonSpeed}
                          onChange={(e) => setPistonSpeed(parseFloat(e.target.value))}
                          className="flex-1 accent-[#0891B2]"
                        />
                        <span className="tabular-nums text-[10.5px] font-bold text-[#091220]">
                          {Math.round(pistonSpeed * 1000)} mm/s
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {simTab === 'specs' && (
                  <div className="lx-card p-3.5 space-y-2 text-[11.5px]">
                    <div className="flex items-center gap-1.5 pb-2 border-b border-[#091220]/10">
                      <Box size={14} className="text-[#0891B2]" />
                      <span className="lx-label text-[#0891B2]">Kinematic Telemetry &amp; Limits</span>
                    </div>
                    {[
                      ['Stand Position (X, Y)', `${sx}, ${sy}`],
                      ['Stand Polar (R, θ)', `${formatMm(standPolar.r)} · ${formatDeg(standPolar.theta, 0)}`],
                      ['Actuator R / θ / Z', `${formatMm(simR)} / ${formatDeg(simTheta, 0)} / ${formatMm(simZ)}`],
                      ['Cartesian (X, Y)', `${formatMm(cart.x)}, ${formatMm(cart.y)}`],
                      ['Piston Stroke / Max', `${formatMm(pistonExt)} / ${formatMm(DEFAULT_LIMITS.strokeMax)}`],
                      ['Pedestal Clearance', `${Math.round(clearance.clearanceM * 1000)} mm${clearance.colliding ? ' (WARN)' : ''}`],
                      ['Stand Deck Ø', `${formatMm(DEFAULT_DIMENSIONS.standDeckRadius * 2)}`],
                      ['Cylinder Bore / Rod', `${DEFAULT_DIMENSIONS.boreDiameter * 1000} / ${DEFAULT_DIMENSIONS.rodDiameter * 1000} mm`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between py-1 border-b border-[#091220]/8">
                        <span className="text-[#091220]/70">{k}</span>
                        <span className="tabular-nums font-bold text-[#091220]">{v}</span>
                      </div>
                    ))}
                    <div className="p-2.5 mt-1 rounded-xl bg-[#F4F7FB] border border-[#0891B2]/25 text-[10.5px] text-[#091220]/80 leading-relaxed flex gap-2">
                      <Info size={14} className="text-[#0891B2] shrink-0 mt-0.5" />
                      <span>
                        <strong>Physical Constraint:</strong> The caster-wheeled Smart Cylinder Stand moves on the planar floor (Y = 0) only. Vertical Z elevation is performed by the linear guide column carrying the cylindrical actuator. This is a deterministic kinematic visualization (not FEA/dynamics).
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </>
          );
        })()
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

          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-4 pb-8 space-y-4">
            <div className="overflow-hidden rounded-[20px] border border-[#091220]/10 bg-gradient-to-b from-[#FFFFFF] via-[#F4F7FB] to-[#E8EFF6] shadow-[0_6px_18px_-10px_rgba(8,17,30,0.12)]">
              <div className="px-4 pt-4 pb-1 flex flex-col items-center text-center">
                <span className="lx-label text-[#0891B2]">LEAKX Hardware</span>
                <h2 className="font-display text-[17px] font-bold text-[#091220] tracking-tight mt-0.5">
                  Bluetooth Gas Sensor
                </h2>
              </div>
              <div className="w-full h-36 flex items-center justify-center px-4 py-2">
                <img
                  src={bluetoothSensorImg}
                  alt="Bluetooth Sensor Device"
                  className={`max-h-32 w-auto object-contain transition-opacity duration-300 ${
                    deviceState.sensor?.isOn ? 'opacity-100' : 'opacity-45'
                  }`}
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="bg-white/85 border-t border-[#091220]/10 px-4 py-2.5 flex items-center justify-center gap-2 text-[12px] text-[#091220] font-bold tabular-nums">
                <span
                  className={`w-2 h-2 rounded-full ${
                    deviceState.sensor?.leakageDetected
                      ? 'bg-red-500 animate-ping'
                      : deviceState.sensor?.isOn
                      ? 'bg-[#0891B2]'
                      : 'bg-[#091220]/40'
                  }`}
                />
                <span>
                  {!deviceState.sensor?.isOn
                    ? 'Powered OFF (Sensor Offline)'
                    : deviceState.sensor?.leakageDetected
                    ? `Leak Detected (${deviceState.sensor.ppmReading ?? 0} ppm)`
                    : `Monitoring — Air ${deviceState.sensor?.airQuality || 'Good'}`}
                </span>
              </div>
            </div>

            <div className="lx-card px-4 py-3.5">
              <span className="lx-label block pb-2 border-b border-[#091220]/10">Sensor Telemetry</span>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/10 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Radio size={16} className="text-red-500 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Gas Density</span>
                </div>
                <span className="tabular-nums text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.sensor?.isOn
                    ? `${deviceState.sensor?.ppmReading ?? 0} ppm (${deviceState.sensor?.severity || 'None'})`
                    : '-- ppm (Offline)'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/10 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Shield size={16} className="text-emerald-600 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Air Quality</span>
                </div>
                <span className="font-display text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.sensor?.isOn ? deviceState.sensor?.airQuality || 'Good' : 'Unavailable'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5 border-b border-[#091220]/10 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Bluetooth size={16} className="text-sky-600 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Bluetooth</span>
                </div>
                <span className="font-display text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.sensor?.bluetoothStatus || 'Disconnected'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2.5 pb-1 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Zap size={16} className="text-amber-500 shrink-0" />
                  <span className="text-[13px] font-medium text-[#091220] truncate">Battery</span>
                </div>
                <span className="tabular-nums text-[13px] font-bold text-[#091220] shrink-0">
                  {deviceState.sensor?.batteryPercent ?? 92}%
                </span>
              </div>
            </div>

            {/* Bluetooth Sensor Power ON / OFF Switch positioned at bottom per client feedback */}
            <div className="lx-card p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="lx-label">Bluetooth Sensor Power (ON / OFF)</span>
                <span className="text-[11px] font-bold text-[#0891B2]">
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
                  className={`min-h-[44px] rounded-xl font-display font-bold text-[12px] flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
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
                  className={`min-h-[44px] rounded-xl font-display font-bold text-[12px] flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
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
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-white font-display text-[11px] font-bold shrink-0 whitespace-nowrap tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE]" />
                <span>3 Paired</span>
              </div>
            }
          />

          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-4 pb-8 space-y-4">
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

              <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] font-medium text-[#091220]/75 pt-2.5 border-t border-[#091220]/10">
                <span>
                  Cut-off Commanded: <strong className="text-[#091220]">{cutoffCommanded ? 'Yes' : 'No'}</strong>
                </span>
                <span>
                  Closure Confirmed: <strong className="text-[#091220]">{valveClosureConfirmed ? 'Yes' : 'No'}</strong>
                </span>
              </div>
            </div>

            {/* Single Silver Showcase Hardware Hub Cards (Zero Nested Boxes / Zero Dark Square Blobs) */}
            <div className="space-y-3">
              {/* CARD 1: Smart Regulator */}
              <button
                type="button"
                onClick={() => setActiveModal('regulator')}
                className="overflow-hidden rounded-[20px] border border-[#091220]/10 bg-gradient-to-b from-[#FFFFFF] via-[#F4F7FB] to-[#E8EFF6] w-full text-left cursor-pointer group hover:border-[#0891B2]/45 active:scale-[0.99] transition-all shadow-[0_4px_14px_-8px_rgba(8,17,30,0.12)]"
              >
                <div className="px-4 pt-3.5 pb-1 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="lx-label block text-[#0891B2]">Solenoid Valve</span>
                    <h3 className="font-display text-[15px] font-bold text-[#091220] truncate">
                      Smart Regulator
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="tabular-nums text-[12px] font-bold text-[#0891B2]">
                      {deviceState.regulator?.batteryPercent ?? deviceState.batteryPercent}%
                    </span>
                    <ChevronRight size={17} className="text-[#0891B2] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
                <div className="flex items-center justify-center px-4 py-2">
                  <img
                    src={smartRegulatorImg}
                    alt="Smart Regulator"
                    className="h-28 w-auto object-contain group-hover:scale-105 transition-transform duration-200"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="bg-white/85 border-t border-[#091220]/10 px-4 py-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#091220]/75 truncate">
                    Solenoid valve &amp; safety interlock
                  </span>
                  <span className="text-[11px] font-bold text-[#0891B2] shrink-0">
                    {deviceState.valveState}
                  </span>
                </div>
              </button>

              {/* CARD 2: Cylinder Stand */}
              <button
                type="button"
                onClick={() => setActiveModal('cylinder-stand')}
                className="overflow-hidden rounded-[20px] border border-[#091220]/10 bg-gradient-to-b from-[#FFFFFF] via-[#F4F7FB] to-[#E8EFF6] w-full text-left cursor-pointer group hover:border-[#0891B2]/45 active:scale-[0.99] transition-all shadow-[0_4px_14px_-8px_rgba(8,17,30,0.12)]"
              >
                <div className="px-4 pt-3.5 pb-1 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="lx-label block text-[#0891B2]">Load-Cell Scale</span>
                    <h3 className="font-display text-[15px] font-bold text-[#091220] truncate">
                      Cylinder Stand
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="tabular-nums text-[12px] font-bold text-[#0891B2]">
                      {deviceState.gasRemainingKg} kg
                    </span>
                    <ChevronRight size={17} className="text-[#0891B2] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
                <div className="flex items-center justify-center px-4 py-2">
                  <img
                    src={cylinderStandImg}
                    alt="Cylinder Stand"
                    className="h-28 w-auto object-contain group-hover:scale-105 transition-transform duration-200"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="bg-white/85 border-t border-[#091220]/10 px-4 py-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#091220]/75 truncate">
                    Live weight telemetry &amp; power control
                  </span>
                  <span className="tabular-nums text-[11px] font-bold text-[#0891B2] shrink-0">
                    {deviceState.cylinderStand?.batteryPercent ?? 91}%
                  </span>
                </div>
              </button>

              {/* CARD 2b: Separate Cylinder-Stand Positioning Control Entry */}
              <button
                type="button"
                onClick={() => {
                  setPositioningReturnTarget(null);
                  setActiveModal('stand-positioning');
                }}
                className="lx-card w-full p-4 text-left cursor-pointer group hover:border-[#0891B2]/45 active:scale-[0.99] transition-all flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-xl bg-[#F4F7FB] border border-[#091220]/10 flex items-center justify-center shrink-0">
                    <SculptedStandEmblem className="w-7 h-7" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="lx-label block text-[#0891B2]">Remote Console</span>
                      <span className="px-1.5 py-0.5 rounded-full bg-[#0891B2]/12 border border-[#0891B2]/35 text-[9px] font-bold text-[#0891B2] uppercase tracking-wider shrink-0">
                        3D Live
                      </span>
                    </div>
                    <h3 className="font-display text-[14px] font-bold text-[#091220] truncate">
                      Cylinder Stand Positioning
                    </h3>
                    <p className="text-[11px] text-[#091220]/70 truncate tabular-nums">
                      3D Simulator · X: {deviceState.cylinderStand?.positionX ?? 0} · Y:{' '}
                      {deviceState.cylinderStand?.positionY ?? 0}
                    </p>
                  </div>
                </div>
                <ChevronRight size={17} className="text-[#0891B2] shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>

              {/* CARD 3: Bluetooth Sensor */}
              <button
                type="button"
                onClick={() => setActiveModal('sensor')}
                className="overflow-hidden rounded-[20px] border border-[#091220]/10 bg-gradient-to-b from-[#FFFFFF] via-[#F4F7FB] to-[#E8EFF6] w-full text-left cursor-pointer group hover:border-[#0891B2]/45 active:scale-[0.99] transition-all shadow-[0_4px_14px_-8px_rgba(8,17,30,0.12)]"
              >
                <div className="px-4 pt-3.5 pb-1 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="lx-label block text-[#0891B2]">Ambient Monitor</span>
                    <h3 className="font-display text-[15px] font-bold text-[#091220] truncate">
                      Bluetooth Sensor
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`tabular-nums text-[12px] font-bold ${
                        deviceState.sensor?.isOn ? 'text-[#0891B2]' : 'text-[#091220]/60'
                      }`}
                    >
                      {deviceState.sensor?.isOn ? `${deviceState.sensor?.ppmReading ?? 12} ppm` : '-- ppm'}
                    </span>
                    <ChevronRight size={17} className="text-[#0891B2] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
                <div className="flex items-center justify-center px-4 py-2">
                  <img
                    src={bluetoothSensorImg}
                    alt="Bluetooth Sensor"
                    className={`h-28 w-auto object-contain group-hover:scale-105 transition-all duration-200 ${
                      deviceState.sensor?.isOn ? 'opacity-100' : 'opacity-50'
                    }`}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="bg-white/85 border-t border-[#091220]/10 px-4 py-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#091220]/75 truncate">
                    BLE leak detection &amp; auto cut-off
                  </span>
                  <span
                    className={`text-[11px] font-bold shrink-0 ${
                      deviceState.sensor?.isOn ? 'text-[#0891B2]' : 'text-[#091220]/60'
                    }`}
                  >
                    {deviceState.sensor?.isOn ? deviceState.sensor?.airQuality || 'Good' : 'Offline'}
                  </span>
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
