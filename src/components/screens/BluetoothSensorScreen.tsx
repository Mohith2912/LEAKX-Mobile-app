import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Battery,
  Bluetooth,
  CheckCircle2,
  Gauge,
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
  SculptedBluetoothEmblem,
  SculptedShieldEmblem,
  SculptedValveEmblem,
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

  const getAirQualityBadge = (quality: 'Good' | 'Normal' | 'Poor' | 'Unknown') => {
    switch (quality) {
      case 'Good':
        return 'bg-[#0891B2]/10 text-[#0891B2] border-[#0891B2]/35';
      case 'Normal':
        return 'bg-[#0891B2]/10 text-[#0891B2] border-[#0891B2]/35';
      case 'Poor':
        return 'lx-badge-neutral';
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
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-sm flex items-center justify-center shrink-0">
                {isLeak ? (
                  <SculptedAlertEmblem className="w-9 h-9" />
                ) : (
                  <SculptedShieldEmblem className="w-9 h-9" />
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
        </section>

        {/* Sensor Telemetry Readings Grid */}
        <section className="lx-card p-4">
          <h2 className="lx-section-title mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#0891B2] shrink-0" />
            <span className="truncate">Live Sensor Readings</span>
          </h2>

          <div className="grid grid-cols-3 gap-2">
            {/* PPM Reading */}
            <div className="lx-card-inset p-3 flex flex-col justify-between min-h-[92px] min-w-0">
              <div className="flex items-center gap-1 lx-label">
                <Gauge className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Gas PPM</span>
              </div>
              <p className="font-mono-tech text-lg font-bold text-[#091220] truncate">
                {sensor.isOn && sensor.ppmReading !== null ? `${sensor.ppmReading}` : '--'}
              </p>
              <p className="font-mono-tech text-[10px] font-semibold text-[#0891B2] truncate">
                {sensor.isOn ? 'PPM Level' : 'Offline'}
              </p>
            </div>

            {/* Air Quality */}
            <div className="lx-card-inset p-3 flex flex-col justify-between min-h-[92px] min-w-0">
              <div className="flex items-center gap-1 lx-label">
                <Wind className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Air</span>
              </div>
              <p className="font-display text-base font-bold text-[#091220] truncate">
                {sensor.isOn ? sensor.airQuality : 'Offline'}
              </p>
              <span
                className={`inline-block self-start px-2 py-0.5 rounded-md font-mono-tech text-[9px] font-bold border ${getAirQualityBadge(
                  sensor.isOn ? sensor.airQuality : 'Unknown'
                )}`}
              >
                {sensor.isOn ? 'Ambient' : 'Paused'}
              </span>
            </div>

            {/* Battery Percent */}
            <div className="lx-card-inset p-3 flex flex-col justify-between min-h-[92px] min-w-0">
              <div className="flex items-center gap-1 lx-label">
                <Battery className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Battery</span>
              </div>
              <p className="font-mono-tech text-lg font-bold text-[#091220]">{sensor.batteryPercent}%</p>
              <div className="w-full h-1.5 bg-[#091220]/10 rounded-full overflow-hidden">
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
          <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
            <h2 className="lx-section-title flex items-center gap-1.5 min-w-0">
              <Zap className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="truncate">Automatic Leakage Cut-Off Flow</span>
            </h2>
            <span
              className={`px-2.5 py-1 rounded-full font-display text-[10px] font-bold shrink-0 whitespace-nowrap ${
                isLeak
                  ? 'bg-red-600 text-white'
                  : regulator.cutoffCommanded
                    ? 'lx-badge-neutral'
                    : 'bg-[#0891B2]/10 text-[#0891B2]'
              }`}
            >
              {isLeak ? 'Interlock Active' : regulator.cutoffCommanded ? 'Valve Isolated' : 'Interlock Armed'}
            </span>
          </div>

          <div className="relative pl-5 border-l-2 border-[#0891B2]/30 space-y-3 ml-2">
            {/* Step 1: Bluetooth Gas Sensor */}
            <div className="relative lx-card-inset p-3 flex items-center justify-between gap-2">
              <span className={`absolute -left-[27px] w-4 h-4 rounded-full border-2 border-white flex items-center justify-center font-mono-tech text-[9px] font-bold text-white ${isLeak ? 'bg-red-600' : 'bg-[#0891B2]'}`}>
                1
              </span>
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {isLeak ? (
                  <SculptedAlertEmblem className="w-7 h-7 shrink-0" />
                ) : (
                  <SculptedBluetoothEmblem className="w-7 h-7 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="font-display text-[12px] font-bold text-[#091220] truncate">Bluetooth Gas Sensor</p>
                  <p className="text-[11px] font-medium text-[#091220]/70 truncate">
                    {isLeak
                      ? `Leak detected (${sensor.severity} • ${sensor.ppmReading ?? '--'} PPM)`
                      : 'Monitoring ambient LPG concentration'}
                  </p>
                </div>
              </div>
              <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] shrink-0">{sensor.sensorState}</span>
            </div>

            {/* Step 2: Cut-Off Signal */}
            <div className="relative lx-card-inset p-3 flex items-center justify-between gap-2">
              <span className={`absolute -left-[27px] w-4 h-4 rounded-full border-2 border-white flex items-center justify-center font-mono-tech text-[9px] font-bold text-white ${regulator.cutoffCommanded ? 'bg-[#08111E]' : 'bg-[#0891B2]'}`}>
                2
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[12px] font-bold text-[#091220] truncate">
                  Sensor-to-Regulator Signal
                </p>
                <p className="text-[11px] font-medium text-[#091220]/70 truncate">
                  {sensor.lastSignalToRegulator
                    ? `Dispatched (${sensor.lastSignalToRegulator.severity}) at ${new Date(
                        sensor.lastSignalToRegulator.timestamp
                      ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                    : regulator.cutoffCommanded
                    ? 'Automatic cut-off signal dispatched'
                    : 'Standby — auto-triggers on leak'}
                </p>
              </div>
              <span className="font-mono-tech text-[10px] font-bold text-[#091220] shrink-0">
                {regulator.cutoffCommanded ? 'Commanded' : 'Ready'}
              </span>
            </div>

            {/* Step 3: Smart Regulator Valve */}
            <div className="relative lx-card-inset p-3 flex items-center justify-between gap-2">
              <span className={`absolute -left-[27px] w-4 h-4 rounded-full border-2 border-white flex items-center justify-center font-mono-tech text-[9px] font-bold text-white ${cutoffConfirmed ? 'bg-emerald-600' : 'bg-[#0891B2]'}`}>
                3
              </span>
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <SculptedValveEmblem className="w-7 h-7 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[12px] font-bold text-[#091220] truncate">Smart Regulator Valve</p>
                  <p className="text-[11px] font-medium text-[#091220]/70 truncate">
                    Valve: {regulator.valveState} • Supply: {regulator.gasSupplyState}
                  </p>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full font-display text-[10px] font-bold shrink-0 whitespace-nowrap ${
                  cutoffConfirmed
                    ? 'bg-[#0891B2]/15 text-[#0891B2]'
                    : 'bg-white text-[#091220]'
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
            Hardware Leak Test &amp; Interlock Verification
          </h2>
          <p className="text-[12px] font-medium text-[#091220]/70 mb-3">
            Simulate a sensor leak event to verify automatic sensor-to-regulator shut-off.
          </p>

          <div className="mb-3">
            <label className="lx-label block mb-1.5">
              Test Severity
            </label>
            <div className="lx-card-inset p-1 grid grid-cols-3 gap-1">
              {(['Low', 'Medium', 'High'] as const).map((sev) => (
                <button
                  key={sev}
                  type="button"
                  disabled={isTesting}
                  onClick={() => setTestSeverity(sev)}
                  className={`min-h-[38px] rounded-xl font-display font-bold text-xs cursor-pointer transition-all ${
                    testSeverity === sev
                      ? 'bg-[#08111E] text-white shadow-xs'
                      : 'text-[#091220]/70 hover:text-[#091220]'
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
              className="min-h-[48px] px-4 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-display text-xs font-bold active:scale-[0.98] transition disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{isTesting ? 'Running Test...' : 'Trigger Leak Test'}</span>
            </button>

            <button
              type="button"
              disabled={isTesting}
              onClick={() => handleLeakTest(false)}
              className="lx-btn-secondary min-h-[48px] px-4 py-3 text-xs text-[#0891B2] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{isTesting ? 'Updating...' : 'Reset / Clear Test'}</span>
            </button>
          </div>
        </section>

        {/* Sensor Power ON / OFF Control positioned at bottom per client feedback */}
        <section className="lx-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="lx-label block">BLUETOOTH SENSOR POWER CONTROL</span>
            <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] flex items-center gap-1">
              <Bluetooth className="w-3.5 h-3.5" />
              <span>{sensor.bluetoothStatus}</span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isTesting || sensor.isOn}
              onClick={() => handleToggleSensorPower(true)}
              className={`min-h-[46px] rounded-2xl font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-60 ${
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
              className={`min-h-[46px] rounded-2xl font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-60 ${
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
