import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Loader2,
  RefreshCw,
  Link2Off,
  Repeat,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import {
  SculptedWifiEmblem,
  SculptedBluetoothEmblem,
  SculptedSignalEmblem,
} from '../common/BrandIcons';
import { HardwareDevice } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';
import smartRegulatorImg from '../../assets/images/regenerated_image_1790746925963.png';
import cylinderStandImg from '../../assets/images/regenerated_image_1790746929204.png';
import bluetoothSensorImg from '../../assets/images/regenerated_image_1790749358138.png';

const DEVICE_THUMBNAIL: Record<HardwareDevice['type'], string> = {
  regulator: smartRegulatorImg,
  sensor: bluetoothSensorImg,
  stand: cylinderStandImg,
};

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
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      <UnifiedHeader
        title="Device Pairing"
        subtitle={`5-Digit Authorization — ${pairedCount}/3 Paired`}
        onBack={onCancel || onComplete}
        rightSlot={
          <button
            type="button"
            onClick={loadDevices}
            aria-label="Refresh devices"
            className="lx-header-btn w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
          >
            <RefreshCw size={17} />
          </button>
        }
      />

      {/* Feedback Banner */}
      {feedback && !selectedDevice && (
        <div
          className={`mx-4 mt-3 p-3 rounded-xl border text-[12px] font-medium flex items-center gap-2 shrink-0 ${
            feedback.type === 'success'
              ? 'bg-[#0891B2]/8 border-[#0891B2]/35 text-[#0891B2]'
              : 'lx-alert-banner'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle size={16} className="text-red-600 shrink-0" />
          )}
          <span className="break-words min-w-0">{feedback.message}</span>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-4 px-4 py-4 no-scrollbar">
        {/* 3 Supported Communication Channels (Hairline-Divided Strip) */}
        <div className="lx-card overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#091220]/10 bg-[#F8FAFC]">
            <p className="lx-label">Supported Communication Channels</p>
          </div>
          <div className="grid grid-cols-3 divide-x divide-[#091220]/10">
            <div className="p-3 flex flex-col items-center text-center min-w-0">
              <SculptedWifiEmblem className="w-7 h-7 mb-1.5 shrink-0" />
              <span className="font-display text-[12px] font-bold text-[#091220] truncate max-w-full">
                Internet
              </span>
              <span className="font-mono-tech text-[11px] font-semibold text-[#0891B2] truncate max-w-full mt-0.5">
                Connected
              </span>
            </div>
            <div className="p-3 flex flex-col items-center text-center min-w-0">
              <SculptedBluetoothEmblem className="w-7 h-7 mb-1.5 shrink-0" />
              <span className="font-display text-[12px] font-bold text-[#091220] truncate max-w-full">
                Bluetooth
              </span>
              <span className="font-mono-tech text-[11px] font-semibold text-[#0891B2] truncate max-w-full mt-0.5">
                Connected
              </span>
            </div>
            <div className="p-3 flex flex-col items-center text-center min-w-0">
              <SculptedSignalEmblem className="w-7 h-7 mb-1.5 shrink-0" />
              <span className="font-display text-[12px] font-bold text-[#091220] truncate max-w-full">
                SIM / GSM
              </span>
              <span className="font-mono-tech text-[11px] font-semibold text-[#0891B2] truncate max-w-full mt-0.5">
                Connected
              </span>
            </div>
          </div>
        </div>

        {pairedCount === 3 && !loading && (
          <div className="px-3.5 py-2.5 rounded-xl border border-[#0891B2]/35 bg-[#0891B2]/[0.06] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
              <span className="font-display text-[13px] font-bold text-[#091220] truncate">
                All 3 Hardware Units Ready
              </span>
            </div>
            <span className="font-mono-tech text-[11px] font-bold text-[#0891B2] shrink-0">
              3 / 3 Online
            </span>
          </div>
        )}

        {/* 3 LEAKX Hardware Catalog Cards */}
        <div className="space-y-3.5">
          {loading ? (
            <div className="lx-card flex flex-col items-center justify-center py-12 text-[#091220]">
              <Loader2 size={26} className="animate-spin mb-2 text-[#0891B2]" />
              <span className="text-[13px] font-medium">Loading LEAKX hardware registry...</span>
            </div>
          ) : (
            devices.map((dev) => (
              <div key={dev.id} className="lx-card overflow-hidden">
                {/* Light Silver Hardware Catalog Showcase — Heading Above Centered Product Photo */}
                <div className="bg-gradient-to-b from-[#F8FAFC] to-[#E9EFF5] border-b border-[#091220]/10 px-4 pt-3.5 pb-4">
                  <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-[#091220]/8">
                    <h2 className="font-display text-[16px] font-bold text-[#091220] leading-snug truncate">
                      {dev.name}
                    </h2>
                    <span
                      className={`font-display text-[11px] font-bold uppercase tracking-[0.05em] shrink-0 ${
                        dev.isPaired && dev.connectionState === 'Connected'
                          ? 'text-[#0891B2]'
                          : 'text-[#091220]/70'
                      }`}
                    >
                      {dev.isPaired ? dev.connectionState : 'Unpaired'}
                    </span>
                  </div>

                  <div className="flex items-center justify-center py-4">
                    <img
                      src={DEVICE_THUMBNAIL[dev.type]}
                      alt={dev.name}
                      className="h-24 w-auto object-contain"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#091220]/10 text-[12px]">
                    <span className="text-[#091220]/75 truncate">
                      Code:{' '}
                      <strong className="font-mono-tech text-[#091220]">
                        {dev.isPaired ? dev.pairingCode : 'Not set'}
                      </strong>{' '}
                      • <span className="font-mono-tech">{dev.firmwareVersion}</span>
                    </span>
                    <span className="font-mono-tech font-bold text-[#0891B2] shrink-0">
                      Battery {dev.batteryPercent ?? '--'}%
                    </span>
                  </div>
                </div>

                {/* Device Action Row */}
                <div className="p-3 bg-white">
                  {!dev.isPaired ? (
                    <button
                      type="button"
                      onClick={() => handleOpenPairModal(dev, 'pair')}
                      className="lx-btn-primary w-full min-h-[46px] !rounded-xl px-3 text-[13px] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <KeyRound size={14} />
                      <span>Enter 5-Digit Code</span>
                    </button>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {dev.connectionState === 'Connected' ? (
                        <button
                          type="button"
                          onClick={() => handleDeviceAction(dev, 'disconnect')}
                          className="lx-btn-secondary min-h-[42px] !rounded-xl px-2 text-[12px] text-[#091220] flex items-center justify-center gap-1 cursor-pointer min-w-0"
                        >
                          <Link2Off size={12} className="shrink-0" />
                          <span className="truncate">Disconnect</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleDeviceAction(dev, 'reconnect')}
                          className="lx-btn-primary min-h-[42px] !rounded-xl px-2 text-[12px] flex items-center justify-center gap-1 cursor-pointer min-w-0"
                        >
                          <RefreshCw size={12} className="shrink-0" />
                          <span className="truncate">Reconnect</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenPairModal(dev, 'replace')}
                        className="lx-btn-secondary min-h-[42px] !rounded-xl px-2 text-[12px] text-[#0891B2] flex items-center justify-center gap-1 cursor-pointer min-w-0"
                      >
                        <Repeat size={12} className="shrink-0" />
                        <span className="truncate">Replace</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeviceAction(dev, 'unpair')}
                        className="lx-btn-secondary min-h-[42px] !rounded-xl px-2 text-[12px] text-[#091220]/75 flex items-center justify-center cursor-pointer min-w-0"
                      >
                        <span className="truncate">Unpair</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Continue CTA */}
      <div className="px-4 pb-5 pt-3 border-t border-[#091220]/10 bg-[var(--lx-canvas)] shrink-0">
        <button
          type="button"
          onClick={onComplete}
          className="lx-btn-primary w-full min-h-[48px] !rounded-xl py-3 px-5 text-[14px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShieldCheck size={17} className="text-emerald-400 shrink-0" />
          <span>Continue to Smart Dashboard</span>
          <ArrowRight size={16} className="shrink-0" />
        </button>
      </div>

      {/* 5-Digit Pairing Code Modal */}
      {selectedDevice && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/72 backdrop-blur-xs flex items-center justify-center p-5">
          <form
            onSubmit={handlePairSubmit}
            className="w-full max-w-[332px] lx-card p-5 space-y-4"
          >
            <div className="pb-3 border-b border-[#091220]/10">
              <h3 className="font-display text-[19px] font-bold text-[#091220] leading-tight">
                {actionMode === 'replace' ? 'Replace Device' : 'Pair Device'}
              </h3>
              <p className="text-[13px] text-[#091220]/78 mt-1 leading-relaxed">
                Enter the 5-digit pairing code printed on your{' '}
                <strong className="text-[#091220]">{selectedDevice.name}</strong>.
              </p>
            </div>

            <div>
              <label className="lx-label block mb-1.5">5-Digit Pairing Code</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={pairingCode}
                onChange={(e) => setPairingCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                placeholder="48291"
                className="lx-input !min-h-[50px] !rounded-xl text-center font-mono-tech text-[20px] font-bold tracking-[0.24em]"
                autoFocus
              />
              <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-semibold text-[#091220]/70 mr-0.5">Quick fill:</span>
                {[
                  { label: 'Regulator', code: '48291' },
                  { label: 'Sensor', code: '73915' },
                  { label: 'Stand', code: '61402' },
                ].map((preset) => (
                  <button
                    key={preset.code}
                    type="button"
                    onClick={() => setPairingCode(preset.code)}
                    className="px-2.5 py-1 rounded-lg border border-[#0891B2]/35 bg-[#0891B2]/[0.06] hover:bg-[#0891B2]/[0.12] font-mono-tech text-[11px] font-bold text-[#0891B2] cursor-pointer"
                  >
                    {preset.label} {preset.code}
                  </button>
                ))}
              </div>
            </div>

            {feedback && (
              <div
                className={`p-2.5 rounded-xl text-[12px] font-medium flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'bg-[#0891B2]/8 text-[#0891B2] border border-[#0891B2]/35'
                    : 'lx-alert-banner'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle size={15} className="text-red-600 shrink-0" />
                )}
                <span className="min-w-0">{feedback.message}</span>
              </div>
            )}

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setSelectedDevice(null)}
                className="lx-btn-secondary flex-1 min-h-[46px] !rounded-xl text-[13px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="lx-btn-primary flex-1 min-h-[46px] !rounded-xl text-[13px] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {submitting && <Loader2 size={14} className="animate-spin shrink-0" />}
                <span>{actionMode === 'replace' ? 'Confirm Replace' : 'Verify & Pair'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
