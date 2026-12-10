import React, { useEffect, useState, useCallback } from 'react';
import {
  ChevronLeft,
  ShieldAlert,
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
      <div className="w-full h-full bg-[#f8fafc] text-slate-800 flex flex-col select-none">
        <div className="p-4 flex items-center space-x-3 bg-white border-b border-slate-100">
          <button
            type="button"
            onClick={onBack}
            className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer"
            aria-label="Go back"
          >
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-base font-bold text-slate-900">Operations Manager Console</h1>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
            <Lock size={30} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Access Denied</h2>
          <p className="text-xs text-slate-500 mt-1.5 max-w-[260px] leading-relaxed">
            This console is restricted to authorized LEAKX Operations Managers. Your current role is{' '}
            <span className="font-semibold text-slate-700">{userRole}</span>.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-6 px-6 py-3 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer min-h-[44px]"
          >
            Return to App
          </button>
        </div>
      </div>
    );
  }

  const connectionBadge = (state: string) => {
    if (state === 'Connected') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (state === 'Disconnected') {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    return 'bg-slate-100 text-slate-500 border-slate-200';
  };

  return (
    <div className="w-full h-full bg-[#f4f7fc] text-slate-800 flex flex-col select-none overflow-hidden">
      {/* Header */}
      <div
        className="px-4 pt-4 pb-3 text-white shrink-0 shadow-md"
        style={{
          background: 'linear-gradient(180deg, #070D1E 0%, #0A1329 65%, #060B18 100%)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBack}
              className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white cursor-pointer active:scale-95 shrink-0"
              aria-label="Go back"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5">
                <ShieldAlert size={14} className="text-cyan-400 shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 truncate">
                  Operations Console
                </span>
              </div>
              <h1 className="text-base font-bold text-white leading-tight truncate">Manager Dashboard</h1>
            </div>
          </div>

          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white cursor-pointer active:scale-95 disabled:opacity-50 shrink-0"
            aria-label="Refresh overview"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 gap-1.5 mt-3">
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
                className={`min-h-[44px] px-1.5 py-2 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center space-y-0.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Icon size={14} />
                <span className="truncate max-w-full">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-8 no-scrollbar">
        {loading && !data && (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-500 border border-slate-100">
            Loading operations telemetry...
          </div>
        )}

        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs text-rose-700 space-y-2">
            <div className="font-bold flex items-center space-x-1.5">
              <XCircle size={15} />
              <span>Failed to load manager overview</span>
            </div>
            <p>{error}</p>
            <button
              type="button"
              onClick={loadOverview}
              className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs cursor-pointer min-h-[44px]"
            >
              Retry
            </button>
          </div>
        )}

        {data && activeTab === 'overview' && (
          <>
            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-xs min-w-0">
                <div className="flex items-center justify-between text-slate-400 gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider truncate">LPG Level</span>
                  <Flame size={15} className="text-cyan-600 shrink-0" />
                </div>
                <div className="mt-1.5 flex items-baseline flex-wrap gap-x-1.5">
                  <span className="text-xl font-extrabold text-slate-900">
                    {data.telemetry.gasRemainingPercent}%
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    ({data.telemetry.gasRemainingKg.toFixed(1)} kg)
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 truncate">
                  Valve: <strong className="text-slate-800">{data.telemetry.valveState}</strong>
                </p>
              </div>

              <div className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-xs min-w-0">
                <div className="flex items-center justify-between text-slate-400 gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider truncate">Fleet Health</span>
                  <Users size={15} className="text-teal-600 shrink-0" />
                </div>
                <div className="mt-1.5 flex items-baseline space-x-2">
                  <span className="text-xl font-extrabold text-slate-900">{data.devices.length}</span>
                  <span className="text-xs text-slate-500 font-semibold">Devices</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 truncate">
                  {data.users.length} registered {data.users.length === 1 ? 'user' : 'users'}
                </p>
              </div>
            </div>

            {/* Communication Channels */}
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
                System Communications
              </h2>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 min-w-0">
                  <Wifi size={14} className="mx-auto text-cyan-600 mb-1" />
                  <p className="text-[10px] text-slate-400 font-semibold truncate">Internet</p>
                  <p className="text-[11px] font-bold text-slate-800 truncate">
                    {data.telemetry.connections.internet}
                  </p>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 min-w-0">
                  <Bluetooth size={14} className="mx-auto text-blue-600 mb-1" />
                  <p className="text-[10px] text-slate-400 font-semibold truncate">Bluetooth</p>
                  <p className="text-[11px] font-bold text-slate-800 truncate">
                    {data.telemetry.connections.bluetooth}
                  </p>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 min-w-0">
                  <Radio size={14} className="mx-auto text-emerald-600 mb-1" />
                  <p className="text-[10px] text-slate-400 font-semibold truncate">SIM / GSM</p>
                  <p className="text-[11px] font-bold text-slate-800 truncate">
                    {data.telemetry.connections.simGsm}
                  </p>
                </div>
              </div>
            </div>

            {/* 3 Hardware Devices */}
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-3">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Hardware Devices ({data.devices.length})
              </h2>
              {data.devices.map((dev) => (
                <div
                  key={dev.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-bold text-slate-900 truncate">{dev.name}</h3>
                      <p className="text-[10px] text-slate-500 break-words">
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
                  <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] text-slate-600 pt-1">
                    <span className="flex items-center space-x-1">
                      <Battery size={13} className="text-emerald-600 shrink-0" />
                      <span>
                        Battery: <strong>{dev.batteryPercent ?? '--'}%</strong>
                      </span>
                    </span>
                    <span>
                      Paired: <strong>{dev.isPaired ? 'Yes' : 'No'}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Registered Users */}
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-2.5">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Accounts ({data.users.length})
              </h2>
              {data.users.map((u) => (
                <div
                  key={u.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2 min-w-0">
                      <h3 className="text-xs font-bold text-slate-900 truncate">{u.name}</h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase shrink-0 ${
                          u.role === 'manager'
                            ? 'bg-cyan-100 text-cyan-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
                    <p className="text-[10px] text-slate-400 truncate">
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
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Live Sensor State
                </p>
                <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                  {data.telemetry.sensor.sensorState} ·{' '}
                  {data.telemetry.sensor.ppmReading ?? 0} PPM
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 whitespace-nowrap ${
                  data.telemetry.sensor.leakageDetected
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {data.telemetry.sensor.leakageDetected ? 'Leak Active' : 'Normal'}
              </span>
            </div>

            {data.leaks.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-500 border border-slate-100">
                No leak incidents recorded.
              </div>
            ) : (
              data.leaks.map((leak) => (
                <div
                  key={leak.id}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-900">
                      {leak.date} · {leak.time}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        leak.severity === 'High'
                          ? 'bg-rose-100 text-rose-700'
                          : leak.severity === 'Medium'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {leak.severity} Severity
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 break-words">
                    <strong>{leak.locationLabel}</strong> · {leak.reportingDevice}
                  </p>
                  <p className="text-[11px] text-slate-500 break-words">{leak.actionTaken}</p>
                  <div className="flex items-center justify-between gap-2 flex-wrap text-[10px] pt-1 border-t border-slate-100">
                    <span className="flex items-center space-x-1 text-slate-600">
                      <CheckCircle2
                        size={12}
                        className={
                          leak.valveClosureConfirmed ? 'text-emerald-600' : 'text-amber-500'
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
                    <span className={leak.isResolved ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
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
              <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider px-1">
                Support Tickets ({data.supportTickets.length})
              </h2>
              {data.supportTickets.length === 0 ? (
                <div className="bg-white rounded-2xl p-5 text-center text-xs text-slate-500 border border-slate-100">
                  No support tickets submitted.
                </div>
              ) : (
                data.supportTickets.map((t) => (
                  <div
                    key={t.id}
                    className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[10px] font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-full">
                        {t.type}
                      </span>
                      <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full">
                        {t.status}
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-slate-900 break-words">{t.subject}</h3>
                    <p className="text-[11px] text-slate-600 break-words">{t.description}</p>
                    <p className="text-[10px] text-slate-400">
                      Created: {new Date(t.createdAt).toLocaleString()}
                      {t.preferredDate ? ` · Preferred: ${t.preferredDate}` : ''}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Refill Bookings */}
            <div className="space-y-2.5">
              <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider px-1">
                Refill Bookings ({data.bookings.length})
              </h2>
              {data.bookings.length === 0 ? (
                <div className="bg-white rounded-2xl p-5 text-center text-xs text-slate-500 border border-slate-100">
                  No refill bookings yet.
                </div>
              ) : (
                data.bookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-900">{b.referenceNumber}</span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
                        {b.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 font-medium break-words">
                      {b.provider} · {b.category} · ₹{b.priceInr}
                    </p>
                    <p className="text-[10px] text-slate-500 break-words">
                      Consumer #{b.consumerNumber} · {b.deliveryAddress}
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
              <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-500 border border-slate-100">
                No audit log entries recorded.
              </div>
            ) : (
              data.auditLog.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate min-w-0">{entry.action}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                        entry.result.toLowerCase().includes('reject') ||
                        entry.result.toLowerCase().includes('fail')
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {entry.result}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 break-words">{entry.details}</p>
                  <div className="flex items-center justify-between gap-2 flex-wrap text-[10px] text-slate-400 pt-1">
                    <span>Actor: {entry.actor}</span>
                    <span className="flex items-center space-x-1">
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
