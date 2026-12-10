import React, { useState, useEffect } from 'react';
import {
  Bluetooth,
  Wifi,
  Signal,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Loader2,
  ChevronLeft,
  RefreshCw,
  Link2Off,
  Repeat,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import { HardwareDevice } from '../../types';
import { leakxApi } from '../../utils/leakxApi';

interface DevicePairingFlowProps {
  onComplete: () => void;
  onCancel?: () => void;
}

export const DevicePairingFlow: React.FC<DevicePairingFlowProps> = ({
  onComplete,
  onCancel,
}) => {
  const [devices, setDevices] = useState<HardwareDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState<HardwareDevice | null>(null);
  const [pairingCode, setPairingCode] = useState('');
  const [actionMode, setActionMode] = useState<'pair' | 'replace'>('pair');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadDevices = async () => {
    try {
      const res = await leakxApi.getDevices();
      setDevices(res.devices);
    } catch {
      setDevices([
        {
          id: 'dev-reg-01',
          type: 'regulator',
          name: 'Smart Gas Regulator',
          pairingCode: '48291',
          isPaired: true,
          connectionState: 'Connected',
          batteryPercent: 86,
          lastSeenAt: new Date().toISOString(),
          firmwareVersion: 'v2.4.1',
          locationLabel: 'Kitchen',
        },
        {
          id: 'dev-sen-01',
          type: 'sensor',
          name: 'Bluetooth Gas Sensor',
          pairingCode: '73915',
          isPaired: true,
          connectionState: 'Connected',
          batteryPercent: 78,
          lastSeenAt: new Date().toISOString(),
          firmwareVersion: 'v1.9.0',
          locationLabel: 'Kitchen',
        },
        {
          id: 'dev-std-01',
          type: 'stand',
          name: 'Smart Cylinder Stand',
          pairingCode: '61402',
          isPaired: true,
          connectionState: 'Connected',
          batteryPercent: 91,
          lastSeenAt: new Date().toISOString(),
          firmwareVersion: 'v2.1.3',
          locationLabel: 'Kitchen',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDevices();
  }, []);

  const handleOpenPairModal = (dev: HardwareDevice, mode: 'pair' | 'replace' = 'pair') => {
    setSelectedDevice(dev);
    setActionMode(mode);
    setPairingCode('');
    setFeedback(null);
  };

  const handlePairSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDevice) return;
    setFeedback(null);

    if (!/^\d{5}$/.test(pairingCode.trim()) || pairingCode.trim() === '00000') {
      setFeedback({
        type: 'error',
        message: 'Enter a valid 5-digit numeric pairing code (e.g. 48291).',
      });
      return;
    }

    setSubmitting(true);
    try {
      if (actionMode === 'replace') {
        const res = await leakxApi.deviceAction(selectedDevice.id, 'replace', pairingCode.trim());
        setDevices((prev) => prev.map((d) => (d.id === selectedDevice.id ? res.device : d)));
        setFeedback({ type: 'success', message: `${res.device.name} replaced & paired.` });
      } else {
        const res = await leakxApi.pairDevice({
          deviceId: selectedDevice.id,
          deviceType: selectedDevice.type,
          pairingCode: pairingCode.trim(),
        });
        setDevices((prev) => prev.map((d) => (d.id === selectedDevice.id ? res.device : d)));
        setFeedback({ type: 'success', message: `${res.device.name} paired successfully.` });
      }
      setTimeout(() => {
        setSelectedDevice(null);
        setFeedback(null);
      }, 900);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Pairing failed. Check the 5-digit code and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeviceAction = async (dev: HardwareDevice, action: 'disconnect' | 'reconnect' | 'unpair') => {
    setFeedback(null);
    try {
      const res = await leakxApi.deviceAction(dev.id, action);
      setDevices((prev) => prev.map((d) => (d.id === dev.id ? res.device : d)));
      setFeedback({
        type: 'success',
        message: `${dev.name}: ${action} completed.`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Action failed.' });
    }
  };

  const pairedCount = devices.filter((d) => d.isPaired).length;

  return (
    <div className="w-full h-full min-h-0 bg-slate-50 text-slate-800 flex flex-col justify-between p-5 select-none relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 shrink-0">
        <button
          type="button"
          onClick={onCancel || onComplete}
          aria-label="Back"
          className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="text-center min-w-0 flex-1 px-1">
          <h1 className="text-base font-extrabold text-slate-900 truncate">Device Pairing</h1>
          <p className="text-[11px] text-slate-500 font-medium truncate">
            5-Digit Hardware Authorization ({pairedCount}/3 Paired)
          </p>
        </div>
        <button
          type="button"
          onClick={loadDevices}
          aria-label="Refresh devices"
          className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
        >
          <RefreshCw size={17} />
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && !selectedDevice && (
        <div
          className={`mb-3 p-3 rounded-xl border text-xs font-medium flex items-center gap-2 shrink-0 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={16} className="shrink-0" /> : <AlertCircle size={16} className="shrink-0" />}
          <span className="break-words">{feedback.message}</span>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pb-4 no-scrollbar">
      {/* 3 Supported Communication Channels */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
          Supported Communication Channels
        </p>
        <div className="grid grid-cols-3 gap-2">
          <div className="p-2 rounded-xl bg-emerald-50/70 border border-emerald-200/70 flex flex-col items-center text-center min-w-0">
            <Wifi size={16} className="text-emerald-600 mb-1 shrink-0" />
            <span className="text-[11px] font-bold text-slate-800 truncate max-w-full">Internet</span>
            <span className="text-[10px] font-semibold text-emerald-700 truncate max-w-full">Connected</span>
          </div>
          <div className="p-2 rounded-xl bg-sky-50/70 border border-sky-200/70 flex flex-col items-center text-center min-w-0">
            <Bluetooth size={16} className="text-sky-600 mb-1 shrink-0" />
            <span className="text-[11px] font-bold text-slate-800 truncate max-w-full">Bluetooth</span>
            <span className="text-[10px] font-semibold text-sky-700 truncate max-w-full">Connected</span>
          </div>
          <div className="p-2 rounded-xl bg-indigo-50/70 border border-indigo-200/70 flex flex-col items-center text-center min-w-0">
            <Signal size={16} className="text-indigo-600 mb-1 shrink-0" />
            <span className="text-[11px] font-bold text-slate-800 truncate max-w-full">SIM / GSM</span>
            <span className="text-[10px] font-semibold text-indigo-700 truncate max-w-full">Connected</span>
          </div>
        </div>
      </div>

      {/* 3 LEAKX Hardware Devices */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500">
            <Loader2 size={28} className="animate-spin mb-2 text-slate-700" />
            <span className="text-xs font-medium">Loading LEAKX hardware registry...</span>
          </div>
        ) : (
          devices.map((dev) => (
            <div
              key={dev.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm font-bold text-slate-900">{dev.name}</h2>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        dev.isPaired && dev.connectionState === 'Connected'
                          ? 'bg-emerald-100 text-emerald-800'
                          : dev.isPaired
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {dev.isPaired ? dev.connectionState : 'Unpaired'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 break-words">
                    Code: <span className="font-mono font-semibold text-slate-700">{dev.isPaired ? dev.pairingCode : 'Not set'}</span> • {dev.locationLabel} • {dev.firmwareVersion}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Last seen: {new Date(dev.lastSeenAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} • Battery {dev.batteryPercent ?? '--'}%
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {!dev.isPaired ? (
                  <button
                    type="button"
                    onClick={() => handleOpenPairModal(dev, 'pair')}
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound size={14} />
                    <span>Enter 5-Digit Code</span>
                  </button>
                ) : (
                  <>
                    {dev.connectionState === 'Connected' ? (
                      <button
                        type="button"
                        onClick={() => handleDeviceAction(dev, 'disconnect')}
                        className="min-h-[44px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Link2Off size={13} />
                        <span>Disconnect</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDeviceAction(dev, 'reconnect')}
                        className="min-h-[44px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw size={13} />
                        <span>Reconnect</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleOpenPairModal(dev, 'replace')}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Repeat size={13} />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeviceAction(dev, 'unpair')}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold cursor-pointer"
                    >
                      Unpair
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      </div>

      {/* Continue CTA */}
      <div className="pt-3 shrink-0">
        <button
          type="button"
          onClick={onComplete}
          className="w-full min-h-[48px] py-3.5 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all cursor-pointer"
        >
          <ShieldCheck size={17} />
          <span>Continue to Smart Dashboard</span>
          <ArrowRight size={16} />
        </button>
      </div>

      {/* 5-Digit Pairing Code Modal */}
      {selectedDevice && (
        <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-5">
          <form
            onSubmit={handlePairSubmit}
            className="w-full max-w-[330px] bg-white rounded-3xl p-5 shadow-2xl border border-slate-100 space-y-4"
          >
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {actionMode === 'replace' ? 'Replace Device' : 'Pair Device'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Enter the 5-digit pairing code printed on your <strong className="text-slate-700">{selectedDevice.name}</strong>.
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                5-Digit Pairing Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={pairingCode}
                onChange={(e) => setPairingCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                placeholder="e.g. 48291"
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 text-center font-mono text-lg font-bold tracking-[0.35em] text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                autoFocus
              />
              <p className="text-[10px] text-slate-400 mt-1.5">
                Demo codes: Regulator 48291 • Sensor 73915 • Stand 61402
              </p>
            </div>

            {feedback && (
              <div
                className={`p-2.5 rounded-xl text-xs font-medium flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {feedback.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>{feedback.message}</span>
              </div>
            )}

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedDevice(null)}
                className="flex-1 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {submitting && <Loader2 size={14} className="animate-spin" />}
                <span>{actionMode === 'replace' ? 'Confirm Replace' : 'Verify & Pair'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
