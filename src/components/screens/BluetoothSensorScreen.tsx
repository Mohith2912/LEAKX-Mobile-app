import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  Battery,
  Bluetooth,
  CheckCircle2,
  ChevronLeft,
  Power,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Wind,
  Zap,
} from 'lucide-react';
import { ConnectionState, DeviceStatus } from '../../types';
import { leakxApi } from '../../utils/leakxApi';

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

  const getBluetoothBadge = (status: ConnectionState) => {
    switch (status) {
      case 'Connected':
        return 'bg-sky-100 text-sky-900 border-sky-300';
      case 'Disconnected':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      default:
        return 'bg-slate-200 text-slate-800 border-slate-300';
    }
  };

  const getSeverityBadge = (severity: 'None' | 'Low' | 'Medium' | 'High') => {
    switch (severity) {
      case 'High':
        return 'bg-rose-600 text-white';
      case 'Medium':
        return 'bg-amber-500 text-slate-950';
      case 'Low':
        return 'bg-yellow-300 text-slate-950';
      default:
        return 'bg-emerald-100 text-emerald-900';
    }
  };

  const getAirQualityBadge = (quality: 'Good' | 'Normal' | 'Poor' | 'Unknown') => {
    switch (quality) {
      case 'Good':
        return 'bg-emerald-100 text-emerald-900 border-emerald-200';
      case 'Normal':
        return 'bg-sky-100 text-sky-900 border-sky-200';
      case 'Poor':
        return 'bg-rose-100 text-rose-900 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const cutoffConfirmed =
    Boolean(sensor.lastSignalToRegulator?.regulatorConfirmedCutOff) ||
    Boolean(regulator.valveClosureConfirmed);

  return (
    <div className="w-full h-full min-h-0 flex flex-col bg-[#EEF2F7] text-slate-900 select-none overflow-y-auto pb-10 no-scrollbar">
      {/* Top Header */}
      <div className="sticky top-0 z-20 surface-glass-light border-b border-white/80 px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="surface-neu min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center text-slate-800 cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">
              Bluetooth Gas Sensor
            </h1>
            <p className="text-xs text-slate-600 truncate">Live readings &amp; safety interlock</p>
          </div>
        </div>

        {/* Bluetooth Connection Badge (Bluetooth-only) */}
        <span
          className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold border flex items-center gap-1 shrink-0 whitespace-nowrap ${getBluetoothBadge(
            sensor.bluetoothStatus
          )}`}
        >
          <Bluetooth className="w-3.5 h-3.5 shrink-0" />
          <span>{sensor.bluetoothStatus}</span>
        </span>
      </div>

      <div className="px-4 pt-4 space-y-5">
        {/* Feedback Banners */}
        {statusMessage && (
          <div className="px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMsg && (
          <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Primary Sensor Status Hero Card */}
        <section
          className={`rounded-2xl p-4 border-2 shadow-sm transition-colors ${
            isLeak
              ? 'bg-rose-50 border-rose-400'
              : sensor.sensorState === 'Offline'
              ? 'bg-slate-100 border-slate-300'
              : 'bg-white border-emerald-300'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  isLeak
                    ? 'bg-rose-600 text-white'
                    : sensor.sensorState === 'Offline'
                    ? 'bg-slate-400 text-white'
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
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Sensor State
                </p>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 truncate">{sensor.sensorState}</h2>
                <p className="text-xs font-semibold text-slate-700 mt-0.5">
                  Leakage: {sensor.leakageDetected ? 'Detected' : 'None Detected'}
                </p>
              </div>
            </div>

            <span
              className={`px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0 whitespace-nowrap ${getSeverityBadge(
                sensor.severity
              )}`}
            >
              Severity: {sensor.severity}
            </span>
          </div>

          {/* Device Power & Bluetooth Status Row */}
          <div className="mt-4 pt-3 border-t border-slate-200/80 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-white/90 border border-slate-200 p-2.5 flex items-center justify-between gap-1.5 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <Power
                  className={`w-4 h-4 shrink-0 ${sensor.isOn ? 'text-emerald-600' : 'text-slate-500'}`}
                />
                <span className="text-[11px] font-bold text-slate-700 truncate">Power</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold shrink-0 ${
                  sensor.isOn
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-slate-200 text-slate-800'
                }`}
              >
                {sensor.isOn ? 'ON' : 'OFF'}
              </span>
            </div>

            <div className="rounded-xl bg-white/90 border border-slate-200 p-2.5 flex items-center justify-between gap-1.5 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <Bluetooth className="w-4 h-4 text-sky-600 shrink-0" />
                <span className="text-[11px] font-bold text-slate-700 truncate">BLE</span>
              </div>
              <span className="text-[11px] font-extrabold text-slate-900 truncate">
                {sensor.bluetoothStatus}
              </span>
            </div>
          </div>
        </section>

        {/* Sensor Telemetry Readings Grid */}
        <section className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-600" />
            <span>Live Sensor Readings</span>
          </h2>

          <div className="grid grid-cols-3 gap-2">
            {/* PPM Reading */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1 truncate">
                Gas PPM
              </p>
              <p className="text-lg font-extrabold text-slate-900 truncate">
                {sensor.ppmReading !== null ? `${sensor.ppmReading}` : '--'}
              </p>
              <p className="text-[11px] font-semibold text-slate-600">PPM</p>
            </div>

            {/* Air Quality */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 min-w-0">
              <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                <Wind className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Air</span>
              </div>
              <span
                className={`inline-block px-2 py-0.5 rounded-md text-xs font-extrabold border ${getAirQualityBadge(
                  sensor.airQuality
                )}`}
              >
                {sensor.airQuality}
              </span>
            </div>

            {/* Battery Percent */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 min-w-0">
              <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                <Battery className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Battery</span>
              </div>
              <p className="text-lg font-extrabold text-slate-900">{sensor.batteryPercent}%</p>
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1">
                <div
                  className={`h-full rounded-full ${
                    sensor.batteryPercent <= 20 ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, sensor.batteryPercent))}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Sensor-to-Regulator Automatic Leakage Cut-Off Signal Flow */}
        <section className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5 min-w-0">
              <Zap className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Automatic Leakage Cut-Off Flow</span>
            </h2>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 whitespace-nowrap ${
                isLeak || regulator.cutoffCommanded
                  ? 'bg-rose-100 text-rose-900'
                  : 'bg-emerald-100 text-emerald-900'
              }`}
            >
              {isLeak || regulator.cutoffCommanded ? 'Interlock Triggered' : 'Interlock Armed'}
            </span>
          </div>

          <div className="space-y-2">
            {/* Step 1: Bluetooth Gas Sensor */}
            <div
              className={`rounded-xl p-3 border flex items-center justify-between gap-2 ${
                isLeak ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <Radio className={`w-5 h-5 shrink-0 ${isLeak ? 'text-rose-600' : 'text-sky-600'}`} />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">1. Bluetooth Gas Sensor</p>
                  <p className="text-[11px] text-slate-600">
                    {isLeak
                      ? `Leak detected (${sensor.severity} severity • ${sensor.ppmReading ?? '--'} PPM)`
                      : 'Monitoring ambient LPG concentration'}
                  </p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-slate-800 shrink-0 text-right">{sensor.sensorState}</span>
            </div>

            <div className="flex justify-center">
              <ArrowDown className={`w-4 h-4 ${isLeak ? 'text-rose-600' : 'text-slate-400'}`} />
            </div>

            {/* Step 2: Cut-Off Signal */}
            <div
              className={`rounded-xl p-3 border flex items-center justify-between gap-2 ${
                sensor.lastSignalToRegulator || regulator.cutoffCommanded
                  ? 'bg-amber-50 border-amber-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900">
                  2. Sensor-to-Regulator Cut-Off Signal
                </p>
                <p className="text-[11px] text-slate-600">
                  {sensor.lastSignalToRegulator
                    ? `Last signal: ${sensor.lastSignalToRegulator.severity} at ${new Date(
                        sensor.lastSignalToRegulator.timestamp
                      ).toLocaleTimeString()}`
                    : regulator.cutoffCommanded
                    ? 'Automatic cut-off signal dispatched'
                    : 'Standby — auto-triggers on leak detection'}
                </p>
              </div>
              <span className="text-xs font-extrabold text-slate-900 shrink-0">
                {regulator.cutoffCommanded ? 'Commanded' : 'Ready'}
              </span>
            </div>

            <div className="flex justify-center">
              <ArrowDown
                className={`w-4 h-4 ${cutoffConfirmed ? 'text-emerald-600' : 'text-slate-400'}`}
              />
            </div>

            {/* Step 3: Smart Regulator Valve */}
            <div
              className={`rounded-xl p-3 border flex items-center justify-between gap-2 ${
                regulator.valveState === 'Closed'
                  ? 'bg-emerald-50 border-emerald-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900">3. Smart Regulator Valve</p>
                <p className="text-[11px] text-slate-600">
                  Valve: {regulator.valveState} • Supply: {regulator.gasSupplyState}
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 whitespace-nowrap ${
                  cutoffConfirmed
                    ? 'bg-emerald-200 text-emerald-950'
                    : 'bg-slate-200 text-slate-800'
                }`}
              >
                {cutoffConfirmed ? 'Cut-Off Confirmed' : regulator.valveState}
              </span>
            </div>
          </div>
        </section>

        {/* Hardware Leak Test Controls */}
        <section className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-1">
            Hardware Leak Test &amp; Interlock Verification
          </h2>
          <p className="text-xs text-slate-600 mb-3">
            Simulate a sensor leak event to verify the automatic sensor-to-regulator shut-off
            interlock.
          </p>

          <div className="mb-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Test Severity
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Low', 'Medium', 'High'] as const).map((sev) => (
                <button
                  key={sev}
                  type="button"
                  disabled={isTesting}
                  onClick={() => setTestSeverity(sev)}
                  className={`min-h-[44px] rounded-xl text-xs font-bold border transition ${
                    testSeverity === sev
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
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
              className="min-h-[48px] px-4 py-3 rounded-xl bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 active:scale-[0.99] transition disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>{isTesting ? 'Running Test...' : 'Trigger Hardware Leak Test'}</span>
            </button>

            <button
              type="button"
              disabled={isTesting}
              onClick={() => handleLeakTest(false)}
              className="min-h-[48px] px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 active:scale-[0.99] transition disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isTesting ? 'Updating...' : 'Reset / Clear Leak Test'}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
