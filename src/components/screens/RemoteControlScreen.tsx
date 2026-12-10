import React, { useState } from 'react';
import {
  ChevronLeft,
  Power,
  AlertTriangle,
  Lock,
  Shield,
  Check,
  Radio,
  Scale,
  Wifi,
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
} from 'lucide-react';
import { DeviceStatus, ValveCommandState } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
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
  | 'TOGGLE_CHILD_LOCK'
  | 'TOGGLE_VALVE_LOCK'
  | 'CONFIRM_REFILL';

export const RemoteControlScreen: React.FC<RemoteControlScreenProps> = ({
  deviceState,
  onUpdateDeviceState,
  onBack,
}) => {
  const [activeModal, setActiveModal] = useState<'regulator' | 'cylinder-stand' | 'sensor' | null>(null);
  const [modalAction, setModalAction] = useState<'turn-on' | 'turn-off' | 'emergency' | null>(null);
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
    } else if (actionToRun === 'emergency') {
      await executeValveCommand('EMERGENCY_OFF', 'Emergency Shutoff activated!');
    }
  };

  const renderCommandStateBadge = () => {
    const badgeStyles: Record<ValveCommandState, string> = {
      idle: 'bg-slate-100 text-slate-600 border-slate-200',
      pending: 'bg-amber-50 text-amber-700 border-amber-200',
      confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      rejected: 'bg-red-50 text-red-700 border-red-200',
      failed: 'bg-red-50 text-red-700 border-red-200',
      'timed-out': 'bg-orange-50 text-orange-700 border-orange-200',
    };
    const Icon =
      commandState === 'confirmed'
        ? CheckCircle2
        : commandState === 'rejected' || commandState === 'failed'
        ? XCircle
        : Clock;

    return (
      <span
        className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase ${badgeStyles[commandState]}`}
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
    <div className="w-full h-full min-h-0 bg-[#EEF2F7] text-slate-800 flex flex-col select-none relative overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100%-2rem)] bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-xl flex items-center space-x-2 border border-slate-700 animate-fade-in text-center">
          <Check size={14} className="text-emerald-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col no-scrollbar">

      {activeModal === 'regulator' ? (
        /* ───────────────────────────────────────────────────────────── */
        /* VIEW 1: SMART REGULATOR FULL SCREEN                           */
        /* ───────────────────────────────────────────────────────────── */
        <div className="flex-1 flex flex-col w-full pb-6 space-y-3.5 animate-fade-in">
          {/* Top Hero White Header */}
          <div className="bg-white text-slate-900 px-4 pt-5 pb-6 rounded-b-[32px] shadow-sm border-b border-slate-100 relative flex flex-col items-center shrink-0">
            <div className="w-full flex items-center justify-between gap-2 mb-3">
              <button
                onClick={() => setActiveModal(null)}
                className="w-11 h-11 rounded-full bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200 flex items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer shrink-0"
                title="Back to paired devices"
                aria-label="Back to paired devices"
              >
                <ChevronLeft size={20} className="text-slate-800 stroke-[2.5]" />
              </button>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight uppercase truncate min-w-0 px-2">
                Smart Regulator
              </h1>
              <div className="w-11 shrink-0" />
            </div>

            <div className="h-36 sm:h-44 my-1 flex items-center justify-center shrink-0">
              <img
                src={smartRegulatorImg}
                alt="Smart Regulator Device"
                className="max-h-36 sm:max-h-44 w-auto object-contain filter drop-shadow-md"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex items-center space-x-2 mt-1">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  deviceState.isValveOpen
                    ? 'bg-emerald-500 shadow-[0_0_8px_#34d399] animate-pulse'
                    : 'bg-slate-400'
                }`}
              />
              <span className="text-xs sm:text-sm text-slate-600 font-semibold">
                {deviceState.isValveOpen ? 'Active — Gas Flowing' : 'Inactive — Valve Closed'}
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
              {renderCommandStateBadge()}
            </div>
          </div>

          {/* Safety Interlock Rejection Alert */}
          {(interlockError || isGasOnBlocked) && (
            <div className="px-4">
              <div
                className={`rounded-2xl p-3.5 border flex items-start space-x-3 shadow-xs ${
                  interlockError
                    ? 'bg-red-50 border-red-300 text-red-900'
                    : 'bg-amber-50 border-amber-300 text-amber-900'
                }`}
              >
                <ShieldAlert size={20} className={interlockError ? 'text-red-600 shrink-0 mt-0.5' : 'text-amber-600 shrink-0 mt-0.5'} />
                <div className="text-xs leading-relaxed">
                  <p className="font-bold uppercase tracking-wide">
                    {interlockError ? 'Safety Interlock Rejection' : 'Safety Interlock Active'}
                  </p>
                  <p className="mt-0.5 font-medium">
                    {interlockError
                      ? interlockError
                      : deviceState.sensor?.leakageDetected
                      ? 'GAS_ON is blocked while gas leakage is detected. Clear leakage before restoring gas.'
                      : 'GAS_ON is blocked while Valve Lock is active. Unlock valve first.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Cut-off Commanded vs Valve Closure Confirmed */}
          <div className="px-4">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-2.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                VALVE & CUT-OFF VERIFICATION
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className={`rounded-xl p-3 border min-w-0 ${
                    cutoffCommanded
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                    Cut-off Commanded
                  </div>
                  <div className="text-sm font-extrabold mt-0.5">
                    {cutoffCommanded ? 'Yes — Issued' : 'No'}
                  </div>
                </div>
                <div
                  className={`rounded-xl p-3 border min-w-0 ${
                    valveClosureConfirmed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                    Valve Closure Confirmed
                  </div>
                  <div className="text-sm font-extrabold mt-0.5">
                    {valveClosureConfirmed ? 'Confirmed Closed' : 'Valve Open'}
                  </div>
                </div>
              </div>
              {commandMessage && (
                <p className="text-[11px] text-slate-500 font-medium pt-1">
                  Last status: {commandMessage}
                </p>
              )}
            </div>
          </div>

          {/* Device Status Card */}
          <div className="px-4">
            <div className="bg-white rounded-2xl px-5 py-4 shadow-sm border border-slate-100 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                DEVICE STATUS
              </span>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div className="flex items-center space-x-2.5">
                  <Wind size={18} className="text-cyan-500" />
                  <span className="text-sm font-medium text-slate-700">Gas Flow</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {deviceState.isValveOpen ? `${deviceState.gasFlowRate.toFixed(2)} kg/hr` : '0.00 kg/hr'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div className="flex items-center space-x-2.5">
                  <Flame size={18} className="text-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">Valve State</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {deviceState.valveState || (deviceState.isValveOpen ? 'Open' : 'Closed')}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 py-2 border-b border-slate-100">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <Wifi size={18} className="text-blue-500 shrink-0" />
                  <span className="text-sm font-medium text-slate-700 truncate">Wi-Fi / Internet</span>
                </div>
                <span className="text-sm font-bold text-slate-900 text-right shrink-0">
                  {deviceState.connections?.internet || 'Connected'} ({deviceState.wifiRssi || '-62 dBm'})
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex items-center space-x-2.5">
                  <Zap size={18} className="text-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">Battery</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {deviceState.regulator?.batteryPercent ?? deviceState.batteryPercent}%
                </span>
              </div>
            </div>
          </div>

          {/* Primary Valve Controls */}
          <div className="px-4 space-y-2.5">
            <div className="grid grid-cols-2 gap-3">
              <button
                disabled={isExecuting}
                onClick={() => executeValveCommand('GAS_ON', 'Smart Regulator valve opened')}
                className={`min-h-[56px] rounded-2xl flex flex-col items-center justify-center p-2 font-bold uppercase text-xs sm:text-sm active:scale-98 transition-all cursor-pointer disabled:opacity-60 ${
                  deviceState.isValveOpen
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
                    : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-xs'
                }`}
              >
                <Power size={20} className="mb-0.5" />
                <span>Gas ON</span>
              </button>

              <button
                disabled={isExecuting}
                onClick={() => executeValveCommand('GAS_OFF', 'Smart Regulator valve closed')}
                className={`min-h-[56px] rounded-2xl flex flex-col items-center justify-center p-2 font-bold uppercase text-xs sm:text-sm active:scale-98 transition-all cursor-pointer disabled:opacity-60 ${
                  !deviceState.isValveOpen
                    ? 'bg-slate-800 hover:bg-slate-900 text-white shadow-md'
                    : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-xs'
                }`}
              >
                <Power size={20} className="mb-0.5" />
                <span>Gas OFF</span>
              </button>
            </div>

            <button
              disabled={isExecuting}
              onClick={() => setModalAction('emergency')}
              className="w-full min-h-[52px] rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold uppercase text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-md active:scale-98 transition-all cursor-pointer disabled:opacity-60"
            >
              <AlertTriangle size={18} />
              <span>Emergency Valve Shutoff</span>
            </button>

            {/* Safety Locks */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                disabled={isExecuting}
                onClick={() =>
                  executeValveCommand(
                    'TOGGLE_CHILD_LOCK',
                    `Child Lock ${!deviceState.isChildLockActive ? 'Enabled' : 'Disabled'}`
                  )
                }
                className={`min-h-[48px] rounded-2xl px-3 py-2.5 border flex items-center justify-between gap-1.5 text-[11px] font-bold cursor-pointer transition-all min-w-0 ${
                  deviceState.isChildLockActive
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center space-x-1.5 min-w-0">
                  <Shield size={15} className="shrink-0" />
                  <span className="truncate">Child Lock</span>
                </span>
                <span className="shrink-0">{deviceState.isChildLockActive ? 'ON' : 'OFF'}</span>
              </button>

              <button
                disabled={isExecuting}
                onClick={() =>
                  executeValveCommand(
                    'TOGGLE_VALVE_LOCK',
                    `Valve Lock ${!deviceState.isValveLocked ? 'Enabled' : 'Disabled'}`
                  )
                }
                className={`min-h-[48px] rounded-2xl px-3 py-2.5 border flex items-center justify-between gap-1.5 text-[11px] font-bold cursor-pointer transition-all min-w-0 ${
                  deviceState.isValveLocked
                    ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center space-x-1.5 min-w-0">
                  <Lock size={15} className="shrink-0" />
                  <span className="truncate">Valve Lock</span>
                </span>
                <span className="shrink-0">{deviceState.isValveLocked ? 'LOCKED' : 'UNLOCKED'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : activeModal === 'cylinder-stand' ? (
        /* ───────────────────────────────────────────────────────────── */
        /* VIEW 2: CYLINDER STAND FULL SCREEN                            */
        /* ───────────────────────────────────────────────────────────── */
        <div className="flex-1 flex flex-col w-full pb-6 space-y-3.5 animate-fade-in">
          <div className="bg-white text-slate-900 px-4 pt-5 pb-6 rounded-b-[32px] shadow-sm border-b border-slate-100 relative flex flex-col items-center shrink-0">
            <div className="w-full flex items-center justify-between gap-2 mb-3">
              <button
                onClick={() => setActiveModal(null)}
                className="w-11 h-11 rounded-full bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200 flex items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer shrink-0"
                title="Back to paired devices"
                aria-label="Back to paired devices"
              >
                <ChevronLeft size={20} className="text-slate-800 stroke-[2.5]" />
              </button>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight uppercase truncate min-w-0 px-2">
                Cylinder Stand
              </h1>
              <div className="w-11 shrink-0" />
            </div>

            <div className="h-36 sm:h-44 my-1 flex items-center justify-center shrink-0">
              <img
                src={cylinderStandImg}
                alt="Cylinder Stand Device"
                className="max-h-36 sm:max-h-44 w-auto object-contain filter drop-shadow-md"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex items-center space-x-1.5 text-xs sm:text-sm text-slate-600 font-semibold mt-1">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  deviceState.cylinderStand?.connectionState === 'Connected'
                    ? 'bg-emerald-500 animate-pulse'
                    : 'bg-slate-400'
                }`}
              />
              <span>
                {deviceState.cylinderStand?.connectionState || 'Connected'} — Fuel Level{' '}
                {deviceState.gasRemainingPercent}%
              </span>
            </div>
          </div>

          <div className="px-4">
            <div className="bg-white rounded-2xl px-5 py-4 shadow-sm border border-slate-100 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                WEIGHT & REFILL TELEMETRY
              </span>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div className="flex items-center space-x-2.5">
                  <Fuel size={18} className="text-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">Gas Remaining</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {deviceState.gasRemainingKg.toFixed(1)} kg ({deviceState.gasRemainingPercent}%)
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div className="flex items-center space-x-2.5">
                  <Scale size={18} className="text-blue-500" />
                  <span className="text-sm font-medium text-slate-700">Total Weight</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {(deviceState.measuredTotalWeightKg ?? 24.8).toFixed(2)} kg
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div className="flex items-center space-x-2.5">
                  <Calendar size={18} className="text-purple-500" />
                  <span className="text-sm font-medium text-slate-700">Estimated Days Left</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {deviceState.daysEstimated !== null ? `${deviceState.daysEstimated} Days` : 'Not enough data'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex items-center space-x-2.5">
                  <Zap size={18} className="text-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">Stand Battery</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {deviceState.cylinderStand?.batteryPercent ?? 88}%
                </span>
              </div>
            </div>
          </div>

          <div className="px-4">
            <button
              disabled={isExecuting}
              onClick={() =>
                executeValveCommand('CONFIRM_REFILL', 'New cylinder refill confirmed (14.2 kg)')
              }
              className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-95 text-white font-bold uppercase text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-md active:scale-98 transition-all cursor-pointer disabled:opacity-60"
            >
              <RefreshCw size={18} />
              <span>Confirm New Cylinder Refill</span>
            </button>
          </div>
        </div>
      ) : activeModal === 'sensor' ? (
        /* ───────────────────────────────────────────────────────────── */
        /* VIEW 3: BLUETOOTH SENSOR FULL SCREEN                          */
        /* ───────────────────────────────────────────────────────────── */
        <div className="flex-1 flex flex-col w-full pb-6 space-y-3.5 animate-fade-in">
          <div className="bg-white text-slate-900 px-4 pt-5 pb-6 rounded-b-[32px] shadow-sm border-b border-slate-100 relative flex flex-col items-center shrink-0">
            <div className="w-full flex items-center justify-between gap-2 mb-3">
              <button
                onClick={() => setActiveModal(null)}
                className="w-11 h-11 rounded-full bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200 flex items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer shrink-0"
                title="Back to paired devices"
                aria-label="Back to paired devices"
              >
                <ChevronLeft size={20} className="text-slate-800 stroke-[2.5]" />
              </button>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight uppercase truncate min-w-0 px-2">
                Bluetooth Sensor
              </h1>
              <div className="w-11 shrink-0" />
            </div>

            <div className="h-36 sm:h-44 my-1 flex items-center justify-center shrink-0">
              <img
                src={bluetoothSensorImg}
                alt="Bluetooth Sensor Device"
                className="max-h-36 sm:max-h-44 w-auto object-contain filter drop-shadow-md"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex items-center space-x-1.5 text-xs sm:text-sm text-slate-600 font-semibold mt-1">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  deviceState.sensor?.leakageDetected
                    ? 'bg-red-500 animate-ping'
                    : deviceState.sensor?.isOn
                    ? 'bg-emerald-500 animate-pulse'
                    : 'bg-slate-400'
                }`}
              />
              <span>
                {deviceState.sensor?.leakageDetected
                  ? `Leak Detected (${deviceState.sensor.ppmReading ?? 0} PPM)`
                  : `Monitoring — Air ${deviceState.sensor?.airQuality || 'Good'}`}
              </span>
            </div>
          </div>

          <div className="px-4">
            <div className="bg-white rounded-2xl px-5 py-4 shadow-sm border border-slate-100 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                SENSOR TELEMETRY
              </span>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div className="flex items-center space-x-2.5">
                  <Radio size={18} className="text-purple-500" />
                  <span className="text-sm font-medium text-slate-700">Gas Density</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {deviceState.sensor?.ppmReading ?? 0} PPM ({deviceState.sensor?.severity || 'None'})
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div className="flex items-center space-x-2.5">
                  <Shield size={18} className="text-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">Air Quality</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {deviceState.sensor?.airQuality || 'Good'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <div className="flex items-center space-x-2.5">
                  <Wifi size={18} className="text-blue-500" />
                  <span className="text-sm font-medium text-slate-700">Bluetooth</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {deviceState.sensor?.bluetoothStatus || 'Connected'}
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex items-center space-x-2.5">
                  <Zap size={18} className="text-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">Battery</span>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {deviceState.sensor?.batteryPercent ?? 92}%
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ───────────────────────────────────────────────────────────── */
        /* DEFAULT VIEW: PAIRED DEVICES LIST & QUICK CONTROLS            */
        /* ───────────────────────────────────────────────────────────── */
        <>
          <div className="w-full bg-white text-slate-900 px-4 pt-4 pb-4 relative shrink-0 shadow-xs border-b border-slate-100 rounded-b-[24px]">
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={onBack}
                className="w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-800 cursor-pointer active:scale-95 transition-all shrink-0"
                title="Go back"
                aria-label="Go back"
              >
                <ChevronLeft size={20} className="stroke-[2.5]" />
              </button>

              <div className="text-center min-w-0 flex-1 px-1">
                <h1 className="text-base font-black tracking-tight text-slate-900 uppercase truncate">
                  REMOTE <span className="text-blue-600">CONTROL</span>
                </h1>
                <p className="text-[10px] text-slate-500 font-medium truncate">
                  Live Wireless Device Management
                </p>
              </div>

              <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold uppercase shrink-0 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>3 Paired</span>
              </div>
            </div>
          </div>

          <div className="px-4 pt-4 pb-8 bg-[#f4f7fc] flex-1 space-y-4">
            {/* Quick Valve Control & Command Status Bar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                  Regulator Quick Control
                </span>
                {renderCommandStateBadge()}
              </div>

              {interlockError && (
                <div className="rounded-xl p-2.5 bg-red-50 border border-red-200 text-red-800 text-xs font-medium flex items-start space-x-2">
                  <ShieldAlert size={16} className="text-red-600 shrink-0 mt-0.5" />
                  <span>{interlockError}</span>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                <button
                  disabled={isExecuting}
                  onClick={() => executeValveCommand('GAS_ON', 'Smart Regulator valve opened')}
                  className={`min-h-[44px] rounded-xl font-bold text-xs uppercase cursor-pointer transition-all ${
                    deviceState.isValveOpen
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  Gas ON
                </button>
                <button
                  disabled={isExecuting}
                  onClick={() => executeValveCommand('GAS_OFF', 'Smart Regulator valve closed')}
                  className={`min-h-[44px] rounded-xl font-bold text-xs uppercase cursor-pointer transition-all ${
                    !deviceState.isValveOpen
                      ? 'bg-slate-800 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  Gas OFF
                </button>
                <button
                  disabled={isExecuting}
                  onClick={() => setModalAction('emergency')}
                  className="min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase cursor-pointer transition-all"
                >
                  SOS OFF
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] text-slate-600 pt-1 border-t border-slate-100">
                <span>
                  Cut-off Commanded: <strong>{cutoffCommanded ? 'Yes' : 'No'}</strong>
                </span>
                <span>
                  Closure Confirmed: <strong>{valveClosureConfirmed ? 'Yes' : 'No'}</strong>
                </span>
              </div>
            </div>

            {/* CARD 1: Smart Regulator */}
            <div
              onClick={() => setActiveModal('regulator')}
              className="bg-white rounded-[28px] p-5 border border-sky-200/65 shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col items-center text-center"
            >
              <div className="w-40 h-32 flex items-center justify-center relative overflow-hidden">
                <img
                  src={smartRegulatorImg}
                  alt="Smart Regulator"
                  className="w-full h-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-200"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight mt-1 uppercase">
                Smart Regulator
              </h3>
              <p className="text-xs text-slate-600 font-medium mt-1 px-2">
                Solenoid valve control, safety interlocks, child lock & valve lock.
              </p>
              <div className="flex items-center space-x-2 mt-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-emerald-600 uppercase">
                  {deviceState.connections?.internet || 'Connected'}
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveModal('regulator');
                }}
                className="w-full min-h-[48px] py-3 px-6 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-extrabold text-sm flex items-center justify-center space-x-2 shadow-sm cursor-pointer uppercase"
              >
                <span>Control Regulator</span>
                <ChevronRight size={18} />
              </button>
            </div>

            {/* CARD 2: Cylinder Stand */}
            <div
              onClick={() => setActiveModal('cylinder-stand')}
              className="bg-white rounded-[28px] p-5 border border-amber-200/65 shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col items-center text-center"
            >
              <div className="w-36 h-28 flex items-center justify-center relative overflow-hidden">
                <img
                  src={cylinderStandImg}
                  alt="Cylinder Stand"
                  className="w-full h-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-200"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight mt-1 uppercase">
                Cylinder Stand
              </h3>
              <p className="text-xs text-slate-600 font-medium mt-1 px-2">
                Load-cell weight monitoring and cylinder refill confirmation.
              </p>
              <div className="flex items-center space-x-2 mt-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-emerald-600 uppercase">
                  {deviceState.cylinderStand?.connectionState || 'Connected'}
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveModal('cylinder-stand');
                }}
                className="w-full min-h-[48px] py-3 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-sm flex items-center justify-center space-x-2 shadow-sm cursor-pointer uppercase"
              >
                <span>Monitor Stand</span>
                <ChevronRight size={18} />
              </button>
            </div>

            {/* CARD 3: Bluetooth Sensor */}
            <div
              onClick={() => setActiveModal('sensor')}
              className="bg-white rounded-[28px] p-5 border border-purple-200/65 shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col items-center text-center"
            >
              <div className="w-40 h-32 flex items-center justify-center relative overflow-hidden">
                <img
                  src={bluetoothSensorImg}
                  alt="Bluetooth Sensor"
                  className="w-full h-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-200"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight mt-1 uppercase">
                Bluetooth Sensor
              </h3>
              <p className="text-xs text-slate-600 font-medium mt-1 px-2">
                Detects gas leaks via BLE and triggers automatic regulator cut-off.
              </p>
              <div className="flex items-center space-x-2 mt-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-emerald-600 uppercase">
                  {deviceState.sensor?.bluetoothStatus || 'Connected'}
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveModal('sensor');
                }}
                className="w-full min-h-[48px] py-3 px-6 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-extrabold text-sm flex items-center justify-center space-x-2 shadow-sm cursor-pointer uppercase"
              >
                <span>Inspect Sensor</span>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </>
      )}
      </div>

      {/* CONFIRM ACTION MODAL DIALOG */}
      {modalAction && (
        <div className="absolute inset-0 z-50 bg-black/60 flex items-end justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 tracking-tight uppercase">
              Confirm Action
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {modalAction === 'turn-on' && 'Turn ON the gas valve? Gas flow will commence immediately.'}
              {modalAction === 'turn-off' && 'Turn OFF the gas valve? Gas flow will be completely halted.'}
              {modalAction === 'emergency' &&
                'Activate Emergency Shutoff immediately? Valve will close and lock.'}
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setModalAction(null)}
                className="min-h-[44px] py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 cursor-pointer uppercase"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className={`min-h-[44px] py-3 rounded-xl text-white font-semibold text-xs cursor-pointer shadow-md uppercase ${
                  modalAction === 'turn-on' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'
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
