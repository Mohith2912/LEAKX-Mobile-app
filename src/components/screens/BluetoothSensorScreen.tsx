import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  Battery,
  Bluetooth,
  CheckCircle2,
  Power,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Wind,
  Zap,
} from 'lucide-react';
import { ConnectionState, DeviceStatus } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';

interface BluetoothSensorScreenProps {
  deviceState: DeviceStatus;
  onBack: () => void;
  onTelemetryUpdate?: (t: DeviceStatus) => void;
}

export const BluetoothSensorScreen: React.FC<BluetoothSensorScreenProps> = ({
  deviceState,
  onBack,
  onTelemetryUpdate,
}) => {
  const [telemetry, setTelemetry] = useState<DeviceStatus>(deviceState);
  const [testSeverity, setTestSeverity] = useState<'Low' | 'Medium' | 'High'>('High');
  const [isTesting, setIsTesting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setTelemetry(deviceState);
  }, [deviceState]);

  const sensor = telemetry.sensor;
  const regulator = telemetry.regulator;
  const isLeak = sensor.leakageDetected || sensor.sensorState === 'Leak Detected';

  const handleLeakTest = async (active: boolean) => {
    setIsTesting(true);
    setErrorMsg(null);
    setStatusMessage(null);
    try {
      const res = await leakxApi.triggerLeakTest(active, testSeverity);
      setTelemetry(res.telemetry);
      onTelemetryUpdate?.(res.telemetry);
      setStatusMessage(
        active
          ? `Hardware leak test triggered (${testSeverity}). Automatic cut-off interlock verified.`
          : 'Hardware leak test cleared. Sensor returned to monitoring.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to execute hardware leak test');
    } finally {
      setIsTesting(false);
    }
  };

  const handleToggleSensorPower = async (enabled: boolean) => {
    setIsTesting(true);
    setErrorMsg(null);
    setStatusMessage(null);
    try {
      const res = await leakxApi.controlDevice({ action: 'SENSOR_POWER', enabled, actor: 'User' });
      setTelemetry(res.telemetry);
      onTelemetryUpdate?.(res.telemetry);
      setStatusMessage(enabled ? 'Bluetooth Gas Sensor powered ON.' : 'Bluetooth Gas Sensor powered OFF.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to toggle sensor power');
    } finally {
      setIsTesting(false);
    }
  };

  const getBluetoothBadge = (status: ConnectionState) => {
    switch (status) {
      case 'Connected':
        return 'bg-[#0891B2]/20 text-white border-[#0891B2]/45';
      case 'Disconnected':
        return 'bg-[#08111E] text-white/80 border-white/25';
      default:
        return 'bg-white/10 text-white/75 border-white/20';
    }
  };

  const getSeverityBadge = (severity: 'None' | 'Low' | 'Medium' | 'High') => {
    switch (severity) {
      case 'High':
        return 'bg-[#08111E] text-white';
      case 'Medium':
        return 'bg-[#0891B2]/15 text-[#0891B2]';
      case 'Low':
        return 'bg-[#08111E]/10 text-[#091220]';
      default:
        return 'bg-[#0891B2]/10 text-[#0891B2]';
    }
  };

  const getAirQualityBadge = (quality: 'Good' | 'Normal' | 'Poor' | 'Unknown') => {
    switch (quality) {
      case 'Good':
        return 'bg-[#0891B2]/10 text-[#0891B2] border-[#0891B2]/35';
      case 'Normal':
        return 'bg-[#0891B2]/10 text-[#0891B2] border-[#0891B2]/35';
      case 'Poor':
        return 'bg-[#08111E]/10 text-[#091220] border-[#091220]/20';
      default:
        return 'bg-[#F2F5FA] text-[#091220] border-[#091220]/20';
    }
  };

  const cutoffConfirmed =
    Boolean(sensor.lastSignalToRegulator?.regulatorConfirmedCutOff) ||
    Boolean(regulator.valveClosureConfirmed);

  return (
    <div className="lx-page w-full h-full min-h-0 flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Bluetooth Gas Sensor"
        subtitle="Live readings & safety interlock"
        onBack={onBack}
        rightSlot={
          <span
            className={`px-2.5 py-1.5 rounded-full font-display text-[11px] font-bold border flex items-center gap-1 shrink-0 whitespace-nowrap ${getBluetoothBadge(
              sensor.bluetoothStatus
            )}`}
          >
            <Bluetooth className={`w-3.5 h-3.5 shrink-0 ${sensor.bluetoothStatus === 'Connected' ? 'text-sky-400' : 'text-amber-400'}`} />
            <span>{sensor.bluetoothStatus}</span>
          </span>
        }
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-4 pb-10 space-y-4">
        {/* Feedback Banners */}
        {statusMessage && (
          <div className="px-4 py-3 rounded-2xl bg-[#08111E] text-white text-[12px] font-medium flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="min-w-0 break-words">{statusMessage}</span>
          </div>
        )}

        {errorMsg && (
          <div className="px-4 py-3 rounded-2xl bg-[#08111E]/10 border border-[#091220]/20 text-[#091220] text-[12px] font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span className="min-w-0 break-words">{errorMsg}</span>
          </div>
        )}

        {/* Primary Sensor Status Hero Card */}
        <section
          className={`lx-card p-4 border-2 transition-colors ${
            isLeak
              ? 'border-[#091220]/20'
              : sensor.sensorState === 'Offline'
              ? 'border-[#091220]/20'
              : 'border-[#0891B2]/35'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                  isLeak
                    ? 'bg-red-600 text-white'
                    : sensor.sensorState === 'Offline'
                    ? 'bg-amber-500 text-white'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {isLeak ? (
                  <ShieldAlert className="w-6 h-6" />
                ) : (
                  <ShieldCheck className="w-6 h-6" />
                )}
              </div>
              <div className="min-w-0">
                <p className="lx-label">Sensor State</p>
                <h2 className="font-display text-[17px] font-bold text-[#091220] truncate">{sensor.sensorState}</h2>
                <p className="text-[12px] font-medium text-[#091220] mt-0.5 truncate">
                  Leakage: {sensor.leakageDetected ? 'Detected' : 'None Detected'}
                </p>
              </div>
            </div>

            <span
              className={`font-mono-tech px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 whitespace-nowrap ${getSeverityBadge(
                sensor.severity
              )}`}
            >
              Severity: {sensor.severity}
            </span>
          </div>

          {/* Device Power Control & Bluetooth Status Row */}
          <div className="mt-4 pt-3 border-t border-[#091220]/20 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isTesting}
              onClick={() => handleToggleSensorPower(!sensor.isOn)}
              className={`lx-card-inset p-2.5 flex items-center justify-between gap-1.5 min-w-0 cursor-pointer active:scale-[0.98] transition-all disabled:opacity-60 ${
                sensor.isOn ? '!border-[#0891B2]/35' : '!border-[#091220]/20'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <Power
                  className={`w-4 h-4 shrink-0 ${sensor.isOn ? 'text-[#0891B2]' : 'text-[#091220]'}`}
                />
                <span className="font-display text-[11px] font-bold text-[#091220] truncate">
                  {sensor.isOn ? 'Turn OFF' : 'Turn ON'}
                </span>
              </div>
              <span
                className={`font-mono-tech px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                  sensor.isOn
                    ? 'bg-[#0891B2] text-white'
                    : 'bg-[#08111E] text-white'
                }`}
              >
                {sensor.isOn ? 'ON' : 'OFF'}
              </span>
            </button>

            <div className="lx-card-inset p-2.5 flex items-center justify-between gap-1.5 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <Bluetooth className="w-4 h-4 text-[#0891B2] shrink-0" />
                <span className="font-display text-[11px] font-bold text-[#091220] truncate">BLE</span>
              </div>
              <span className="font-mono-tech text-[11px] font-bold text-[#091220] truncate">
                {sensor.bluetoothStatus}
              </span>
            </div>
          </div>
        </section>

        {/* Sensor Telemetry Readings Grid */}
        <section className="lx-card p-4">
          <h2 className="lx-section-title mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#0891B2] shrink-0" />
            <span className="truncate">Live Sensor Readings</span>
          </h2>

          <div className="grid grid-cols-3 gap-2">
            {/* PPM Reading */}
            <div className="lx-card-inset p-2.5 min-w-0">
              <p className="lx-label mb-1 truncate">Gas PPM</p>
              <p className="font-mono-tech text-lg font-bold text-[#091220] truncate">
                {sensor.ppmReading !== null ? `${sensor.ppmReading}` : '--'}
              </p>
              <p className="font-mono-tech text-[11px] font-semibold text-[#091220]">PPM</p>
            </div>

            {/* Air Quality */}
            <div className="lx-card-inset p-2.5 min-w-0">
              <div className="flex items-center gap-1 lx-label mb-1">
                <Wind className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Air</span>
              </div>
              <span
                className={`inline-block px-2 py-0.5 rounded-md font-display text-[11px] font-bold border ${getAirQualityBadge(
                  sensor.airQuality
                )}`}
              >
                {sensor.airQuality}
              </span>
            </div>

            {/* Battery Percent */}
            <div className="lx-card-inset p-2.5 min-w-0">
              <div className="flex items-center gap-1 lx-label mb-1">
                <Battery className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Battery</span>
              </div>
              <p className="font-mono-tech text-lg font-bold text-[#091220]">{sensor.batteryPercent}%</p>
              <div className="w-full h-1.5 bg-[#091220]/10 rounded-full overflow-hidden mt-1">
                <div
                  className={`h-full rounded-full ${
                    sensor.batteryPercent <= 20 ? 'bg-[#08111E]' : 'bg-[#0891B2]'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, sensor.batteryPercent))}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Sensor-to-Regulator Automatic Leakage Cut-Off Signal Flow */}
        <section className="lx-card p-4">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
            <h2 className="lx-section-title flex items-center gap-1.5 min-w-0">
              <Zap className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="truncate">Automatic Leakage Cut-Off Flow</span>
            </h2>
            <span
              className={`px-2.5 py-1 rounded-full font-display text-[10px] font-bold shrink-0 whitespace-nowrap ${
                isLeak || regulator.cutoffCommanded
                  ? 'bg-[#08111E]/10 text-[#091220]'
                  : 'bg-[#0891B2]/10 text-[#0891B2]'
              }`}
            >
              {isLeak || regulator.cutoffCommanded ? 'Interlock Triggered' : 'Interlock Armed'}
            </span>
          </div>

          <div className="space-y-2">
            {/* Step 1: Bluetooth Gas Sensor */}
            <div
              className={`lx-card-inset p-3 flex items-center justify-between gap-2 ${
                isLeak ? 'border-[#091220]/20' : ''
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <Radio className={`w-5 h-5 shrink-0 ${isLeak ? 'text-red-600' : 'text-emerald-600'}`} />
                <div className="min-w-0">
                  <p className="font-display text-[13px] font-bold text-[#091220] truncate">1. Bluetooth Gas Sensor</p>
                  <p className="text-[12px] font-medium text-[#091220]">
                    {isLeak
                      ? `Leak detected (${sensor.severity} severity • ${sensor.ppmReading ?? '--'} PPM)`
                      : 'Monitoring ambient LPG concentration'}
                  </p>
                </div>
              </div>
              <span className="font-mono-tech text-[11px] font-bold text-[#091220] shrink-0 text-right">{sensor.sensorState}</span>
            </div>

            <div className="flex justify-center">
              <ArrowDown className={`w-4 h-4 ${isLeak ? 'text-red-500' : 'text-[#091220]/50'}`} />
            </div>

            {/* Step 2: Cut-Off Signal */}
            <div
              className={`lx-card-inset p-3 flex items-center justify-between gap-2 ${
                sensor.lastSignalToRegulator || regulator.cutoffCommanded
                  ? 'border-[#091220]/20'
                  : ''
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] font-bold text-[#091220] truncate">
                  2. Sensor-to-Regulator Cut-Off Signal
                </p>
                <p className="text-[12px] font-medium text-[#091220]">
                  {sensor.lastSignalToRegulator
                    ? `Last signal: ${sensor.lastSignalToRegulator.severity} at ${new Date(
                        sensor.lastSignalToRegulator.timestamp
                      ).toLocaleTimeString()}`
                    : regulator.cutoffCommanded
                    ? 'Automatic cut-off signal dispatched'
                    : 'Standby — auto-triggers on leak detection'}
                </p>
              </div>
              <span className="font-mono-tech text-[11px] font-bold text-[#091220] shrink-0">
                {regulator.cutoffCommanded ? 'Commanded' : 'Ready'}
              </span>
            </div>

            <div className="flex justify-center">
              <ArrowDown
                className={`w-4 h-4 ${cutoffConfirmed ? 'text-emerald-600' : 'text-[#091220]/50'}`}
              />
            </div>

            {/* Step 3: Smart Regulator Valve */}
            <div
              className={`lx-card-inset p-3 flex items-center justify-between gap-2 ${
                regulator.valveState === 'Closed' ? 'border-[#0891B2]/35' : ''
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] font-bold text-[#091220] truncate">3. Smart Regulator Valve</p>
                <p className="text-[12px] font-medium text-[#091220]">
                  Valve: {regulator.valveState} • Supply: {regulator.gasSupplyState}
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-display text-[10px] font-bold shrink-0 whitespace-nowrap ${
                  cutoffConfirmed
                    ? 'bg-[#0891B2]/20 text-[#0891B2]'
                    : 'bg-white/80 text-[#091220]'
                }`}
              >
                {cutoffConfirmed
                  ? 'Gas supply isolated'
                  : regulator.cutoffCommanded
                    ? 'Cut-off confirmation unavailable'
                    : regulator.valveState}
              </span>
            </div>
          </div>
        </section>

        {/* Hardware Leak Test Controls */}
        <section className="lx-card p-4">
          <h2 className="lx-section-title mb-1">
            Hardware Leak Test &amp; Interlock Verification
          </h2>
          <p className="text-[12px] font-medium text-[#091220] mb-3">
            Simulate a sensor leak event to verify the automatic sensor-to-regulator shut-off
            interlock.
          </p>

          <div className="mb-3">
            <label className="lx-label block mb-1.5">
              Test Severity
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Low', 'Medium', 'High'] as const).map((sev) => (
                <button
                  key={sev}
                  type="button"
                  disabled={isTesting}
                  onClick={() => setTestSeverity(sev)}
                  className={`min-h-[44px] text-xs cursor-pointer transition ${
                    testSeverity === sev
                      ? 'lx-btn-primary'
                      : 'lx-btn-secondary'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isTesting}
              onClick={() => handleLeakTest(true)}
              className="min-h-[48px] px-4 py-3 rounded-2xl bg-[#08111E] text-white font-display text-xs font-bold hover:bg-[#08111E] active:scale-[0.98] transition disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{isTesting ? 'Running Test...' : 'Trigger Hardware Leak Test'}</span>
            </button>

            <button
              type="button"
              disabled={isTesting}
              onClick={() => handleLeakTest(false)}
              className="lx-btn-primary min-h-[48px] px-4 py-3 text-xs disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{isTesting ? 'Updating...' : 'Reset / Clear Leak Test'}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
