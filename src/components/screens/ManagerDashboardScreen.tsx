import React, { useEffect, useState, useCallback } from 'react';
import {
  Users,
  Cpu,
  AlertTriangle,
  MessageSquare,
  FileText,
  RefreshCw,
  Battery,
  Wifi,
  Bluetooth,
  Radio,
  Flame,
  CheckCircle2,
  XCircle,
  Clock,
  Lock,
} from 'lucide-react';
import { leakxApi } from '../../utils/leakxApi';
import {
  DeviceStatus,
  HardwareDevice,
  LeakIncident,
  RefillBooking,
  SupportTicket,
  UserProfile,
} from '../../types';
import { UnifiedHeader } from '../common/UnifiedHeader';

interface ManagerDashboardScreenProps {
  onBack: () => void;
  userRole: 'user' | 'manager';
}

type ManagerTab = 'overview' | 'leaks' | 'support' | 'audit';

interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  result: string;
  details: string;
}

interface ManagerOverviewData {
  users: UserProfile[];
  devices: HardwareDevice[];
  telemetry: DeviceStatus;
  leaks: LeakIncident[];
  supportTickets: SupportTicket[];
  bookings: RefillBooking[];
  auditLog: AuditEntry[];
}

export const ManagerDashboardScreen: React.FC<ManagerDashboardScreenProps> = ({
  onBack,
  userRole,
}) => {
  const [activeTab, setActiveTab] = useState<ManagerTab>('overview');
  const [data, setData] = useState<ManagerOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await leakxApi.getManagerOverview(userRole);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load manager overview');
    } finally {
      setLoading(false);
    }
  }, [userRole]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  if (userRole !== 'manager') {
    return (
      <div className="w-full h-full min-h-0 lx-page flex flex-col select-none overflow-hidden">
        <UnifiedHeader
          title="Operations Manager Console"
          subtitle="Restricted access"
          onBack={onBack}
        />

        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="lx-card p-6 max-w-xs w-full flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-[#DC2626] flex items-center justify-center mb-4">
              <Lock size={28} />
            </div>
            <h2 className="font-display text-lg font-bold text-[#0B1526]">Access Denied</h2>
            <p className="text-[12px] text-[#475569] mt-1.5 leading-relaxed">
              This console is restricted to authorized LEAKX Operations Managers. Your current role is{' '}
              <span className="font-mono-tech font-bold text-[#0B1526]">{userRole}</span>.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="lx-btn-primary mt-5 px-6 py-3 text-xs cursor-pointer min-h-[44px] w-full"
            >
              Return to App
            </button>
          </div>
        </div>
      </div>
    );
  }

  const connectionBadge = (state: string) => {
    if (state === 'Connected') {
      return 'bg-emerald-50 text-[#059669] border-emerald-200';
    }
    if (state === 'Disconnected') {
      return 'bg-amber-50 text-[#D97706] border-amber-200';
    }
    return 'bg-slate-100 text-[#64748B] border-slate-200';
  };

  return (
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none overflow-hidden">
      {/* Unified Obsidian-Navy Header */}
      <UnifiedHeader
        title="Manager Dashboard"
        subtitle="Operations Console · Fleet & Telemetry"
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform disabled:opacity-50 shrink-0"
            aria-label="Refresh overview"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        }
      >
        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              { id: 'overview', label: 'Overview', icon: Cpu },
              { id: 'leaks', label: 'Leaks & SOS', icon: AlertTriangle },
              { id: 'support', label: 'Support', icon: MessageSquare },
              { id: 'audit', label: 'Audit Log', icon: FileText },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] px-1.5 py-2 rounded-xl font-display text-[11px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer min-w-0 ${
                  active
                    ? 'bg-[#0891B2] text-white shadow-sm'
                    : 'bg-white/10 text-slate-200 hover:bg-white/15 border border-white/10'
                }`}
              >
                <Icon size={14} className="shrink-0" />
                <span className="truncate max-w-full">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </UnifiedHeader>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-24 space-y-4 no-scrollbar">
        {loading && !data && (
          <div className="lx-card p-6 text-center text-[12px] text-[#475569]">
            Loading operations telemetry...
          </div>
        )}

        {error && (
          <div className="lx-card p-4 border-rose-200 bg-rose-50/90 text-[12px] text-[#DC2626] space-y-2.5">
            <div className="font-display font-bold flex items-center gap-1.5">
              <XCircle size={15} className="shrink-0" />
              <span>Failed to load manager overview</span>
            </div>
            <p className="text-[#475569]">{error}</p>
            <button
              type="button"
              onClick={loadOverview}
              className="px-4 py-2 rounded-2xl bg-[#DC2626] text-white font-display font-bold text-xs cursor-pointer min-h-[44px]"
            >
              Retry
            </button>
          </div>
        )}

        {data && activeTab === 'overview' && (
          <>
            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="lx-card p-3.5 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="lx-label truncate">LPG Level</span>
                  <Flame size={15} className="text-[#0891B2] shrink-0" />
                </div>
                <div className="mt-1.5 flex items-baseline flex-wrap gap-x-1.5">
                  <span className="font-mono-tech text-xl font-bold text-[#0B1526]">
                    {data.telemetry.gasRemainingPercent}%
                  </span>
                  <span className="font-mono-tech text-xs text-[#475569] font-semibold">
                    ({data.telemetry.gasRemainingKg.toFixed(1)} kg)
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] mt-1 truncate">
                  Valve: <strong className="text-[#0B1526]">{data.telemetry.valveState}</strong>
                </p>
              </div>

              <div className="lx-card p-3.5 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="lx-label truncate">Fleet Health</span>
                  <Users size={15} className="text-[#0891B2] shrink-0" />
                </div>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="font-mono-tech text-xl font-bold text-[#0B1526]">
                    {data.devices.length}
                  </span>
                  <span className="text-xs text-[#475569] font-semibold">Devices</span>
                </div>
                <p className="text-[11px] text-[#64748B] mt-1 truncate">
                  <span className="font-mono-tech font-bold text-[#0B1526]">{data.users.length}</span>{' '}
                  registered {data.users.length === 1 ? 'user' : 'users'}
                </p>
              </div>
            </div>

            {/* Communication Channels */}
            <div className="lx-card p-4 space-y-2.5">
              <h2 className="lx-section-title">System Communications</h2>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="lx-card-inset p-2.5 min-w-0">
                  <Wifi size={14} className="mx-auto text-[#0891B2] mb-1" />
                  <p className="lx-label truncate">Internet</p>
                  <p className="font-display text-[11px] font-bold text-[#0B1526] truncate mt-0.5">
                    {data.telemetry.connections.internet}
                  </p>
                </div>
                <div className="lx-card-inset p-2.5 min-w-0">
                  <Bluetooth size={14} className="mx-auto text-[#0891B2] mb-1" />
                  <p className="lx-label truncate">Bluetooth</p>
                  <p className="font-display text-[11px] font-bold text-[#0B1526] truncate mt-0.5">
                    {data.telemetry.connections.bluetooth}
                  </p>
                </div>
                <div className="lx-card-inset p-2.5 min-w-0">
                  <Radio size={14} className="mx-auto text-[#059669] mb-1" />
                  <p className="lx-label truncate">SIM / GSM</p>
                  <p className="font-display text-[11px] font-bold text-[#0B1526] truncate mt-0.5">
                    {data.telemetry.connections.simGsm}
                  </p>
                </div>
              </div>
            </div>

            {/* Hardware Devices */}
            <div className="lx-card p-4 space-y-3">
              <h2 className="lx-section-title">
                Hardware Devices (<span className="font-mono-tech">{data.devices.length}</span>)
              </h2>
              {data.devices.map((dev) => (
                <div key={dev.id} className="lx-card-inset p-3 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-xs font-bold text-[#0B1526] truncate">
                        {dev.name}
                      </h3>
                      <p className="font-mono-tech text-[10px] text-[#64748B] break-words mt-0.5">
                        {dev.locationLabel} · FW {dev.firmwareVersion} · Code {dev.pairingCode}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 whitespace-nowrap ${connectionBadge(
                        dev.connectionState
                      )}`}
                    >
                      {dev.connectionState}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] text-[#475569] pt-1">
                    <span className="flex items-center gap-1">
                      <Battery size={13} className="text-[#059669] shrink-0" />
                      <span>
                        Battery:{' '}
                        <strong className="font-mono-tech text-[#0B1526]">
                          {dev.batteryPercent ?? '--'}%
                        </strong>
                      </span>
                    </span>
                    <span>
                      Paired: <strong className="text-[#0B1526]">{dev.isPaired ? 'Yes' : 'No'}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Registered Users */}
            <div className="lx-card p-4 space-y-2.5">
              <h2 className="lx-section-title">
                Accounts (<span className="font-mono-tech">{data.users.length}</span>)
              </h2>
              {data.users.map((u) => (
                <div key={u.id} className="lx-card-inset p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <h3 className="font-display text-xs font-bold text-[#0B1526] truncate">
                        {u.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full font-display text-[9px] font-bold uppercase shrink-0 ${
                          u.role === 'manager'
                            ? 'bg-cyan-50 text-[#0891B2] border border-cyan-200'
                            : 'bg-slate-200 text-[#475569]'
                        }`}
                      >
                        {u.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#475569] truncate mt-0.5">{u.email}</p>
                    <p className="font-mono-tech text-[10px] text-[#64748B] truncate">
                      {u.kitchenLabel} · {u.preferredProvider} ({u.consumerNumber})
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {data && activeTab === 'leaks' && (
          <div className="space-y-3">
            <div className="lx-card p-4 flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="lx-label">Live Sensor State</p>
                <p className="font-mono-tech text-sm font-bold text-[#0B1526] mt-0.5 truncate">
                  {data.telemetry.sensor.sensorState} · {data.telemetry.sensor.ppmReading ?? 0} PPM
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full font-display text-[11px] font-bold shrink-0 whitespace-nowrap border ${
                  data.telemetry.sensor.leakageDetected
                    ? 'bg-rose-50 text-[#DC2626] border-rose-200'
                    : 'bg-emerald-50 text-[#059669] border-emerald-200'
                }`}
              >
                {data.telemetry.sensor.leakageDetected ? 'Leak Active' : 'Normal'}
              </span>
            </div>

            {data.leaks.length === 0 ? (
              <div className="lx-card p-6 text-center text-[12px] text-[#475569]">
                No leak incidents recorded.
              </div>
            ) : (
              data.leaks.map((leak) => (
                <div key={leak.id} className="lx-card p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-mono-tech text-xs font-bold text-[#0B1526]">
                      {leak.date} · {leak.time}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-display text-[10px] font-bold shrink-0 border ${
                        leak.severity === 'High'
                          ? 'bg-rose-50 text-[#DC2626] border-rose-200'
                          : leak.severity === 'Medium'
                          ? 'bg-amber-50 text-[#D97706] border-amber-200'
                          : 'bg-cyan-50 text-[#0891B2] border-cyan-200'
                      }`}
                    >
                      {leak.severity} Severity
                    </span>
                  </div>
                  <p className="text-[12px] text-[#475569] break-words">
                    <strong className="text-[#0B1526]">{leak.locationLabel}</strong> ·{' '}
                    {leak.reportingDevice}
                  </p>
                  <p className="text-[12px] text-[#64748B] break-words">{leak.actionTaken}</p>
                  <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] pt-2 border-t border-slate-200/70">
                    <span className="flex items-center gap-1 text-[#475569]">
                      <CheckCircle2
                        size={13}
                        className={
                          leak.valveClosureConfirmed ? 'text-[#059669]' : 'text-[#D97706]'
                        }
                      />
                      <span>
                        {leak.valveClosureConfirmed
                          ? 'Valve Closure Confirmed'
                          : leak.cutoffCommanded
                          ? 'Cut-off Commanded'
                          : 'No Cut-off'}
                      </span>
                    </span>
                    <span
                      className={`font-display font-bold ${
                        leak.isResolved ? 'text-[#059669]' : 'text-[#DC2626]'
                      }`}
                    >
                      {leak.isResolved ? 'Resolved' : 'Open'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {data && activeTab === 'support' && (
          <div className="space-y-4">
            {/* Support Tickets */}
            <div className="space-y-2.5">
              <h2 className="lx-label px-1">
                Support Tickets (<span className="font-mono-tech">{data.supportTickets.length}</span>)
              </h2>
              {data.supportTickets.length === 0 ? (
                <div className="lx-card p-5 text-center text-[12px] text-[#475569]">
                  No support tickets submitted.
                </div>
              ) : (
                data.supportTickets.map((t) => (
                  <div key={t.id} className="lx-card p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-display text-[10px] font-bold text-[#0891B2] bg-cyan-50 border border-cyan-200 px-2.5 py-0.5 rounded-full">
                        {t.type}
                      </span>
                      <span className="font-display text-[10px] font-bold text-[#475569] bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
                        {t.status}
                      </span>
                    </div>
                    <h3 className="font-display text-xs font-bold text-[#0B1526] break-words">
                      {t.subject}
                    </h3>
                    <p className="text-[12px] text-[#475569] break-words">{t.description}</p>
                    <p className="font-mono-tech text-[10px] text-[#64748B]">
                      Created: {new Date(t.createdAt).toLocaleString()}
                      {t.preferredDate ? ` · Preferred: ${t.preferredDate}` : ''}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Refill Bookings */}
            <div className="space-y-2.5">
              <h2 className="lx-label px-1">
                Refill Bookings (<span className="font-mono-tech">{data.bookings.length}</span>)
              </h2>
              {data.bookings.length === 0 ? (
                <div className="lx-card p-5 text-center text-[12px] text-[#475569]">
                  No refill bookings yet.
                </div>
              ) : (
                data.bookings.map((b) => (
                  <div key={b.id} className="lx-card p-4 space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono-tech text-xs font-bold text-[#0B1526]">
                        {b.referenceNumber}
                      </span>
                      <span className="font-display text-[10px] font-bold text-[#059669] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                        {b.status}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#475569] font-medium break-words">
                      {b.provider} · {b.category} ·{' '}
                      <span className="font-mono-tech font-bold text-[#0B1526]">₹{b.priceInr}</span>
                    </p>
                    <p className="font-mono-tech text-[10px] text-[#64748B] break-words">
                      Consumer #{b.consumerNumber} · <span className="font-body">{b.deliveryAddress}</span>
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {data && activeTab === 'audit' && (
          <div className="space-y-2.5">
            {data.auditLog.length === 0 ? (
              <div className="lx-card p-6 text-center text-[12px] text-[#475569]">
                No audit log entries recorded.
              </div>
            ) : (
              data.auditLog.map((entry) => (
                <div key={entry.id} className="lx-card p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-bold text-[#0B1526] truncate min-w-0">
                      {entry.action}
                    </span>
                    <span
                      className={`font-display text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 whitespace-nowrap border ${
                        entry.result.toLowerCase().includes('reject') ||
                        entry.result.toLowerCase().includes('fail')
                          ? 'bg-rose-50 text-[#DC2626] border-rose-200'
                          : 'bg-emerald-50 text-[#059669] border-emerald-200'
                      }`}
                    >
                      {entry.result}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#475569] break-words">{entry.details}</p>
                  <div className="flex items-center justify-between gap-2 flex-wrap font-mono-tech text-[10px] text-[#64748B] pt-1">
                    <span>Actor: {entry.actor}</span>
                    <span className="flex items-center gap-1">
                      <Clock size={10} />
                      <span>{new Date(entry.timestamp).toLocaleString()}</span>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
