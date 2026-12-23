import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Battery,
  Bluetooth,
  CheckCircle2,
  Power,
  ShieldAlert,
  ShieldCheck,
  Wind,
  Zap,
} from 'lucide-react';
import { ConnectionState, DeviceStatus } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';
import {
  SculptedAlertEmblem,
  SculptedShieldEmblem,
} from '../common/BrandIcons';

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
        return 'lx-badge-neutral';
      default:
        return 'bg-[#0891B2]/10 text-[#0891B2]';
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

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar px-4 pt-4 pb-10 space-y-4">
        {/* Feedback Banners */}
        {statusMessage && (
          <div className="px-4 py-3 rounded-2xl bg-[#08111E] text-white text-[12px] font-medium flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="min-w-0 break-words">{statusMessage}</span>
          </div>
        )}

        {errorMsg && (
          <div className="px-4 py-3 rounded-2xl lx-alert-banner text-[12px] font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span className="min-w-0 break-words">{errorMsg}</span>
          </div>
        )}

        {/* Primary Sensor Status Hero Card + Hairline Telemetry Strip */}
        <section className="lx-card overflow-hidden">
          <div className="p-4 flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-11 h-11 rounded-xl bg-[#F4F7FB] border border-[#091220]/10 flex items-center justify-center shrink-0">
                {isLeak ? (
                  <SculptedAlertEmblem className="w-8 h-8" />
                ) : (
                  <SculptedShieldEmblem className="w-8 h-8" />
                )}
              </div>
              <div className="min-w-0">
                <p className="lx-label">Sensor State</p>
                <h2 className="font-display text-[17px] font-bold text-[#091220] truncate">{sensor.sensorState}</h2>
                <p className="text-[12px] font-medium text-[#091220]/75 mt-0.5 truncate">
                  Leakage: {sensor.leakageDetected ? 'Detected' : 'None Detected'}
                </p>
              </div>
            </div>

            <span
              className={`tabular-nums px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 whitespace-nowrap ${getSeverityBadge(
                sensor.severity
              )}`}
            >
              {sensor.severity}
            </span>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[#091220]/10 border-t border-[#091220]/10 bg-[#F9FBFD]">
            <div className="p-3 text-center min-w-0">
              <p className="lx-label truncate">Gas PPM</p>
              <p className="font-display tabular-nums text-[19px] font-bold text-[#091220] mt-0.5 leading-tight truncate">
                {sensor.ppmReading !== null ? `${sensor.ppmReading}` : '--'}
              </p>
              <p className="text-[10px] font-semibold text-[#0891B2] mt-0.5">PPM Level</p>
            </div>

            <div className="p-3 text-center min-w-0">
              <p className="lx-label truncate flex items-center justify-center gap-1">
                <Wind className="w-3 h-3 shrink-0" />
                <span>Air</span>
              </p>
              <p className="font-display text-[17px] font-bold text-[#091220] mt-0.5 leading-tight truncate">
                {sensor.airQuality}
              </p>
              <p
                className={`text-[10px] font-semibold mt-0.5 ${
                  sensor.isOn && sensor.airQuality === 'Poor' ? 'text-[#091220]' : 'text-[#0891B2]'
                }`}
              >
                {sensor.isOn ? 'Ambient' : 'Offline'}
              </p>
            </div>

            <div className="p-3 text-center min-w-0">
              <p className="lx-label truncate flex items-center justify-center gap-1">
                <Battery className="w-3 h-3 shrink-0" />
                <span>Battery</span>
              </p>
              <p className="font-display tabular-nums text-[19px] font-bold text-[#091220] mt-0.5 leading-tight">
                {sensor.batteryPercent}%
              </p>
              <div className="w-full max-w-[64px] mx-auto h-1 bg-[#091220]/10 rounded-full overflow-hidden mt-1.5">
                <div
                  className={`h-full rounded-full ${
                    sensor.batteryPercent <= 20 ? 'bg-red-500' : sensor.isOn ? 'bg-[#0891B2]' : 'bg-slate-400'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, sensor.batteryPercent))}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Sensor-to-Regulator Automatic Leakage Cut-Off Signal Flow */}
        <section className="lx-card p-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#091220]/10">
            <h2 className="lx-section-title flex items-center gap-1.5 min-w-0">
              <Zap className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="truncate">Automatic Cut-Off Interlock</span>
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full font-display text-[11px] font-bold shrink-0 whitespace-nowrap ${
                isLeak || regulator.cutoffCommanded
                  ? 'lx-badge-neutral'
                  : 'text-[#0891B2] bg-[#0891B2]/10'
              }`}
            >
              {isLeak ? 'Active' : regulator.cutoffCommanded ? 'Isolated' : 'Armed'}
            </span>
          </div>

          <div className="divide-y divide-[#091220]/10">
            {/* Step 1 */}
            <div className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center tabular-nums text-[11px] font-bold text-white shrink-0 ${isLeak ? 'bg-red-600' : 'bg-[#0891B2]'}`}>
                  1
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] font-bold text-[#091220] truncate">Bluetooth Gas Sensor</p>
                  <p className="text-[11px] font-medium text-[#091220]/70 truncate tabular-nums">
                    {isLeak
                      ? `Leak detected (${sensor.severity} · ${sensor.ppmReading ?? '--'} ppm)`
                      : 'Monitoring ambient LPG concentration'}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#0891B2] shrink-0">{sensor.sensorState}</span>
            </div>

            {/* Step 2 */}
            <div className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center tabular-nums text-[11px] font-bold text-white shrink-0 ${regulator.cutoffCommanded ? 'bg-[#08111E]' : 'bg-[#0891B2]'}`}>
                  2
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] font-bold text-[#091220] truncate">
                    Cut-Off Signal Dispatch
                  </p>
                  <p className="text-[11px] font-medium text-[#091220]/70 truncate tabular-nums">
                    {sensor.lastSignalToRegulator
                      ? `Sent (${sensor.lastSignalToRegulator.severity}) at ${new Date(
                          sensor.lastSignalToRegulator.timestamp
                        ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                      : regulator.cutoffCommanded
                      ? 'Automatic cut-off signal dispatched'
                      : 'Standby — auto-triggers on leak'}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#091220] shrink-0">
                {regulator.cutoffCommanded ? 'Commanded' : 'Ready'}
              </span>
            </div>

            {/* Step 3 */}
            <div className="pt-3 pb-1 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center tabular-nums text-[11px] font-bold text-white shrink-0 ${cutoffConfirmed ? 'bg-emerald-600' : 'bg-[#0891B2]'}`}>
                  3
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[13px] font-bold text-[#091220] truncate">Smart Regulator Valve</p>
                  <p className="text-[11px] font-medium text-[#091220]/70 truncate">
                    Valve: {regulator.valveState} · Supply: {regulator.gasSupplyState}
                  </p>
                </div>
              </div>
              <span
                className={`text-[11px] font-bold shrink-0 whitespace-nowrap ${
                  cutoffConfirmed ? 'text-[#0891B2]' : 'text-[#091220]'
                }`}
              >
                {cutoffConfirmed
                  ? 'Isolated'
                  : regulator.cutoffCommanded
                    ? 'Pending'
                    : regulator.valveState}
              </span>
            </div>
          </div>
        </section>

        {/* Hardware Leak Test Controls */}
        <section className="lx-card p-4">
          <h2 className="lx-section-title mb-1">
            Hardware Leak Test &amp; Verification
          </h2>
          <p className="text-[12px] font-medium text-[#091220]/75 mb-3">
            Simulate a sensor leak event to verify automatic sensor-to-regulator shut-off.
          </p>

          <div className="mb-3">
            <label className="lx-label block mb-1.5">
              Test Severity
            </label>
            <div className="p-1 rounded-xl bg-[#EDF1F7] border border-[#091220]/8 grid grid-cols-3 gap-1">
              {(['Low', 'Medium', 'High'] as const).map((sev) => (
                <button
                  key={sev}
                  type="button"
                  disabled={isTesting}
                  onClick={() => setTestSeverity(sev)}
                  className={`min-h-[38px] rounded-lg font-display font-bold text-[12px] cursor-pointer transition-all ${
                    testSeverity === sev
                      ? 'bg-[#08111E] text-white shadow-xs'
                      : 'text-[#091220]/75 hover:text-[#091220]'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              disabled={isTesting}
              onClick={() => handleLeakTest(true)}
              className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#08111E] hover:bg-[#102036] text-white font-display text-[13px] font-bold active:scale-[0.98] transition disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{isTesting ? 'Running Test...' : 'Trigger Hardware Leak Test'}</span>
            </button>

            <button
              type="button"
              disabled={isTesting}
              onClick={() => handleLeakTest(false)}
              className="lx-btn-secondary min-h-[46px] px-4 py-2.5 text-[13px] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#0891B2]" />
              <span>{isTesting ? 'Updating...' : 'Reset / Clear Leak Test'}</span>
            </button>
          </div>
        </section>

        {/* Sensor Power ON / OFF Control positioned at bottom per client feedback */}
        <section className="lx-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#091220]/10">
            <span className="lx-label">Bluetooth Sensor Power Control</span>
            <span className="text-[11px] font-bold text-[#0891B2] flex items-center gap-1">
              <Bluetooth className="w-3.5 h-3.5" />
              <span>{sensor.bluetoothStatus}</span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isTesting || sensor.isOn}
              onClick={() => handleToggleSensorPower(true)}
              className={`min-h-[46px] rounded-xl font-display font-bold text-[12px] flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-60 ${
                sensor.isOn ? 'bg-[#0891B2] text-white shadow-sm' : 'lx-btn-secondary'
              }`}
            >
              <Power className="w-4 h-4 shrink-0" />
              <span>Sensor ON</span>
            </button>
            <button
              type="button"
              disabled={isTesting || !sensor.isOn}
              onClick={() => handleToggleSensorPower(false)}
              className={`min-h-[46px] rounded-xl font-display font-bold text-[12px] flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-60 ${
                !sensor.isOn ? 'bg-[#08111E] text-white shadow-sm' : 'lx-btn-secondary'
              }`}
            >
              <Power className="w-4 h-4 shrink-0" />
              <span>Sensor OFF</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
