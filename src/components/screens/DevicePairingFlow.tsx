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
        subtitle={`5-Digit Authorization • ${pairedCount}/3 Paired`}
        onBack={onCancel || onComplete}
        rightSlot={
          <button
            type="button"
            onClick={loadDevices}
            aria-label="Refresh devices"
            className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
          >
            <RefreshCw size={17} />
          </button>
        }
      />

      {/* Feedback Banner */}
      {feedback && !selectedDevice && (
        <div
          className={`mx-4 mt-3 p-3 rounded-[16px] border text-[12px] font-medium flex items-center gap-2 shrink-0 ${
            feedback.type === 'success'
              ? 'bg-[#0891B2]/10 border-[#0891B2]/35 text-[#0891B2]'
              : 'bg-[#08111E]/10 border-[#091220]/20 text-[#091220]'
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

      <div className="flex-1 min-h-0 overflow-y-auto space-y-3.5 px-4 py-4 no-scrollbar">
        {/* 3 Supported Communication Channels */}
        <div className="lx-card p-4 space-y-2.5">
          <p className="lx-label">Supported Communication Channels</p>
          <div className="grid grid-cols-3 gap-2">
            <div className="lx-card-inset p-2.5 flex flex-col items-center text-center min-w-0">
              <SculptedWifiEmblem className="w-7 h-7 mb-1 shrink-0" />
              <span className="font-display text-[11px] font-bold text-[#091220] truncate max-w-full">
                Internet
              </span>
              <span className="font-mono-tech text-[9px] font-semibold text-[#0891B2] truncate max-w-full">
                Connected
              </span>
            </div>
            <div className="lx-card-inset p-2.5 flex flex-col items-center text-center min-w-0">
              <SculptedBluetoothEmblem className="w-7 h-7 mb-1 shrink-0" />
              <span className="font-display text-[11px] font-bold text-[#091220] truncate max-w-full">
                Bluetooth
              </span>
              <span className="font-mono-tech text-[9px] font-semibold text-[#0891B2] truncate max-w-full">
                Connected
              </span>
            </div>
            <div className="lx-card-inset p-2.5 flex flex-col items-center text-center min-w-0">
              <SculptedSignalEmblem className="w-7 h-7 mb-1 shrink-0" />
              <span className="font-display text-[11px] font-bold text-[#091220] truncate max-w-full">
                SIM / GSM
              </span>
              <span className="font-mono-tech text-[9px] font-semibold text-[#0891B2] truncate max-w-full">
                Connected
              </span>
            </div>
          </div>
        </div>

        {pairedCount === 3 && !loading && (
          <div className="lx-card-inset px-3.5 py-2.5 flex items-center justify-between gap-2 border border-[#0891B2]/35 bg-[#0891B2]/[0.07]">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
              <span className="font-display text-[12px] font-bold text-[#091220] truncate">
                All 3 Hardware Units Ready
              </span>
            </div>
            <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] shrink-0">
              3 / 3 ONLINE
            </span>
          </div>
        )}

        {/* 3 LEAKX Hardware Devices */}
        <div className="space-y-3">
          {loading ? (
            <div className="lx-card flex flex-col items-center justify-center py-12 text-[#091220]">
              <Loader2 size={28} className="animate-spin mb-2 text-[#0891B2]" />
              <span className="text-[12px] font-medium">Loading LEAKX hardware registry...</span>
            </div>
          ) : (
            devices.map((dev) => (
              <div key={dev.id} className="lx-card p-3.5 space-y-3 overflow-hidden">
                {/* Light Silver Full-Stage Product Banner (zero black box) */}
                <div className="relative rounded-2xl bg-gradient-to-br from-white via-[#F5F9FD] to-[#E6EFF8] border border-white p-3 flex flex-col justify-between min-h-[124px] overflow-hidden">
                  <div className="flex items-center justify-between gap-2 relative z-10">
                    <h2 className="font-display text-[14px] font-bold text-[#091220] truncate bg-white/85 backdrop-blur-xs px-2.5 py-0.5 rounded-full">
                      {dev.name}
                    </h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        dev.isPaired && dev.connectionState === 'Connected'
                          ? 'bg-[#0891B2] text-white'
                          : dev.isPaired
                            ? 'bg-white text-[#091220]'
                            : 'bg-white/85 text-[#091220]/70'
                      }`}
                    >
                      {dev.isPaired ? dev.connectionState : 'Unpaired'}
                    </span>
                  </div>

                  <div className="flex items-center justify-center py-2">
                    <img
                      src={DEVICE_THUMBNAIL[dev.type]}
                      alt={dev.name}
                      className="h-20 w-auto object-contain drop-shadow-sm"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[10px] bg-white/88 backdrop-blur-xs rounded-xl px-2.5 py-1.5 border border-[#091220]/8 relative z-10">
                    <span className="text-[#091220]/75 truncate">
                      Code:{' '}
                      <strong className="font-mono-tech text-[#091220]">
                        {dev.isPaired ? dev.pairingCode : 'Not set'}
                      </strong>{' '}
                      • <span className="font-mono-tech">{dev.firmwareVersion}</span>
                    </span>
                    <span className="font-mono-tech font-bold text-[#0891B2] shrink-0">
                      Batt {dev.batteryPercent ?? '--'}%
                    </span>
                  </div>
                </div>

                {!dev.isPaired ? (
                  <button
                    type="button"
                    onClick={() => handleOpenPairModal(dev, 'pair')}
                    className="lx-btn-primary w-full min-h-[46px] px-3 text-[12px] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound size={14} />
                    <span>Enter 5-Digit Code</span>
                  </button>
                ) : (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {dev.connectionState === 'Connected' ? (
                      <button
                        type="button"
                        onClick={() => handleDeviceAction(dev, 'disconnect')}
                        className="lx-btn-secondary min-h-[42px] px-2 text-[11px] text-[#091220] flex items-center justify-center gap-1 cursor-pointer min-w-0"
                      >
                        <Link2Off size={12} className="shrink-0" />
                        <span className="truncate">Disconnect</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDeviceAction(dev, 'reconnect')}
                        className="lx-btn-primary min-h-[42px] px-2 text-[11px] flex items-center justify-center gap-1 cursor-pointer min-w-0"
                      >
                        <RefreshCw size={12} className="shrink-0" />
                        <span className="truncate">Reconnect</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleOpenPairModal(dev, 'replace')}
                      className="lx-btn-secondary min-h-[42px] px-2 text-[11px] text-[#0891B2] flex items-center justify-center gap-1 cursor-pointer min-w-0"
                    >
                      <Repeat size={12} className="shrink-0" />
                      <span className="truncate">Replace</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeviceAction(dev, 'unpair')}
                      className="lx-btn-secondary min-h-[42px] px-2 text-[11px] text-[#091220]/75 flex items-center justify-center cursor-pointer min-w-0"
                    >
                      <span className="truncate">Unpair</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Continue CTA */}
      <div className="px-4 pb-5 pt-2 shrink-0">
        <button
          type="button"
          onClick={onComplete}
          className="lx-btn-primary w-full min-h-[48px] py-3 px-6 text-[13px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShieldCheck size={17} className="text-emerald-400 shrink-0" />
          <span>Continue to Smart Dashboard</span>
          <ArrowRight size={16} className="shrink-0" />
        </button>
      </div>

      {/* 5-Digit Pairing Code Modal */}
      {selectedDevice && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/70 backdrop-blur-xs flex items-center justify-center p-5">
          <form
            onSubmit={handlePairSubmit}
            className="w-full max-w-[330px] lx-card p-5 space-y-4"
          >
            <div>
              <h3 className="font-display text-[17px] font-bold text-[#091220]">
                {actionMode === 'replace' ? 'Replace Device' : 'Pair Device'}
              </h3>
              <p className="text-[12px] text-[#091220] mt-1 leading-relaxed">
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
                className="lx-input !min-h-[48px] text-center font-mono-tech text-[18px] font-bold tracking-[0.35em]"
                autoFocus
              />
              <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                <span className="font-mono-tech text-[10px] text-[#091220]/68 mr-0.5">Tap to fill:</span>
                {[
                  { label: 'Regulator', code: '48291' },
                  { label: 'Sensor', code: '73915' },
                  { label: 'Stand', code: '61402' },
                ].map((preset) => (
                  <button
                    key={preset.code}
                    type="button"
                    onClick={() => setPairingCode(preset.code)}
                    className="px-2 py-1 rounded-lg bg-[#0891B2]/10 hover:bg-[#0891B2]/20 font-mono-tech text-[10px] font-bold text-[#0891B2] cursor-pointer"
                  >
                    {preset.label} {preset.code}
                  </button>
                ))}
              </div>
            </div>

            {feedback && (
              <div
                className={`p-2.5 rounded-[14px] text-[12px] font-medium flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35'
                    : 'bg-[#08111E]/10 text-[#091220] border border-[#091220]/20'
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

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedDevice(null)}
                className="lx-btn-secondary flex-1 min-h-[46px] text-[12px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="lx-btn-primary flex-1 min-h-[48px] text-[12px] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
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
