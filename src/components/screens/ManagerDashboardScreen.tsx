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
import { SculptedShieldEmblem } from '../common/BrandIcons';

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
  consumptionSummary?: {
    monthKg: number;
    yearTotalKg: number;
    avgDailyKg: number;
    estimatedCostInr: number;
    peakMonth: string;
    sessionsCount: number;
  };
  emergencyEvents?: Array<{ id: string; timestamp: string; actor: string; action: string; details: string }>;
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
            <div className="w-14 h-14 rounded-xl lx-icon-tile flex items-center justify-center mb-4">
              <SculptedShieldEmblem className="w-9 h-9" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#091220]">Access Denied</h2>
            <p className="text-[12px] text-[#091220] mt-1.5 leading-relaxed">
              This console is restricted to authorized LEAKX Operations Managers. Your current role is{' '}
              <span className="font-mono-tech font-bold text-[#091220]">{userRole}</span>.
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

  const connectionTone = (state: string) => {
    if (state === 'Connected') return 'text-[#0891B2]';
    return 'text-[#091220]/70';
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
            className="lx-header-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform disabled:opacity-50 shrink-0"
            aria-label="Refresh overview"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        }
      >
        {/* Navigation Tabs */}
        <div className="border border-white/15 bg-white/[0.06] p-1 rounded-xl grid grid-cols-4 gap-1">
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
                className={`min-h-[44px] px-1 py-1.5 rounded-lg font-display text-[11px] font-bold flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer min-w-0 ${
                  active
                    ? 'bg-white text-[#08111E]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <Icon size={14} className={`shrink-0 ${active ? 'text-[#0891B2]' : ''}`} />
                <span className="truncate max-w-full">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </UnifiedHeader>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-24 space-y-4 no-scrollbar">
        {loading && !data && (
          <div className="lx-card p-6 text-center text-[12px] text-[#091220]">
            Loading operations telemetry...
          </div>
        )}

        {error && (
          <div className="lx-alert-banner rounded-2xl p-4 text-[12px] space-y-2.5">
            <div className="font-display font-bold flex items-center gap-1.5">
              <XCircle size={15} className="shrink-0" />
              <span>Failed to load manager overview</span>
            </div>
            <p className="text-[#091220]">{error}</p>
            <button
              type="button"
              onClick={loadOverview}
              className="px-4 py-2 rounded-2xl bg-[#091220] text-white font-display font-bold text-xs cursor-pointer min-h-[44px]"
            >
              Retry
            </button>
          </div>
        )}

        {data && activeTab === 'overview' && (
          <>
            {/* Top 2×2 Fleet KPI Matrix */}
            <section className="lx-card overflow-hidden">
              <div className="grid grid-cols-2 divide-x divide-[#091220]/10">
                <div className="p-4 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="lx-label truncate">LPG Level</span>
                    <Flame size={15} className="text-amber-500 shrink-0" />
                  </div>
                  <div className="mt-1.5 flex items-baseline flex-wrap gap-x-1.5">
                    <span className="font-mono-tech text-[22px] leading-tight font-bold text-[#091220]">
                      {data.telemetry.gasRemainingPercent}%
                    </span>
                    <span className="font-mono-tech text-xs text-[#091220]/70 font-semibold">
                      ({data.telemetry.gasRemainingKg.toFixed(1)} kg)
                    </span>
                  </div>
                  <p className="text-[12px] text-[#0891B2] font-semibold mt-1 truncate">
                    Valve: <strong className="text-[#091220]">{data.telemetry.valveState}</strong>
                  </p>
                </div>

                <div className="p-4 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="lx-label truncate">Fleet Units</span>
                    <Users size={15} className="text-indigo-600 shrink-0" />
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-1.5">
                    <span className="font-mono-tech text-[22px] leading-tight font-bold text-[#091220]">
                      {data.devices.length}
                    </span>
                    <span className="text-xs text-[#091220]/70 font-semibold">Devices</span>
                  </div>
                  <p className="text-[12px] text-[#091220]/70 mt-1 truncate">
                    <span className="font-mono-tech font-bold text-[#091220]">{data.users.length}</span>{' '}
                    registered {data.users.length === 1 ? 'user' : 'users'}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#091220]/10 grid grid-cols-2 divide-x divide-[#091220]/10">
                <div className="p-4 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="lx-label truncate">Safety Events</span>
                    <AlertTriangle size={15} className="text-red-500 shrink-0" />
                  </div>
                  <p className="font-mono-tech text-[22px] leading-tight font-bold text-[#091220] mt-1.5">
                    {data.leaks.length}
                  </p>
                  <p className="text-[12px] text-[#0891B2] font-semibold mt-1 truncate">
                    {data.leaks.filter((l) => !l.isResolved).length} open
                  </p>
                </div>

                <div className="p-4 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="lx-label truncate">Tickets &amp; Refills</span>
                    <MessageSquare size={15} className="text-[#0891B2] shrink-0" />
                  </div>
                  <p className="font-mono-tech text-[22px] leading-tight font-bold text-[#091220] mt-1.5">
                    {data.supportTickets.length}
                  </p>
                  <p className="text-[12px] text-[#091220]/70 mt-1 truncate">
                    {data.bookings.length} booking requests
                  </p>
                </div>
              </div>
            </section>

            {/* Communication Channels */}
            <section className="lx-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#091220]/10">
                <h2 className="lx-section-title text-[14px]">System Communications</h2>
              </div>
              <div className="grid grid-cols-3 divide-x divide-[#091220]/10 text-center">
                <div className="py-3 px-2 min-w-0">
                  <Wifi size={15} className="mx-auto text-emerald-600 mb-1" />
                  <p className="lx-label truncate">Internet</p>
                  <p className="font-display text-[12px] font-bold text-[#091220] truncate mt-0.5">
                    {data.telemetry.connections.internet}
                  </p>
                </div>
                <div className="py-3 px-2 min-w-0">
                  <Bluetooth size={15} className="mx-auto text-sky-600 mb-1" />
                  <p className="lx-label truncate">Bluetooth</p>
                  <p className="font-display text-[12px] font-bold text-[#091220] truncate mt-0.5">
                    {data.telemetry.connections.bluetooth}
                  </p>
                </div>
                <div className="py-3 px-2 min-w-0">
                  <Radio size={15} className="mx-auto text-amber-600 mb-1" />
                  <p className="lx-label truncate">SIM / GSM</p>
                  <p className="font-display text-[12px] font-bold text-[#091220] truncate mt-0.5">
                    {data.telemetry.connections.simGsm}
                  </p>
                </div>
              </div>
            </section>

            {/* Gas Consumption Reports Summary */}
            {data.consumptionSummary && (
              <section className="lx-card overflow-hidden">
                <div className="px-4 py-3 border-b border-[#091220]/10 flex items-center justify-between gap-2">
                  <h2 className="lx-section-title text-[14px]">Gas Consumption Reports</h2>
                  <span className="font-mono-tech text-[11px] font-bold text-[#0891B2] shrink-0">
                    MTD &amp; Annual
                  </span>
                </div>
                <div className="grid grid-cols-2 divide-x divide-[#091220]/10">
                  <div className="p-3.5 min-w-0">
                    <p className="lx-label truncate">This Month</p>
                    <p className="font-mono-tech text-[17px] font-bold text-[#091220] mt-0.5 truncate">
                      {data.consumptionSummary.monthKg} kg
                    </p>
                    <p className="font-mono-tech text-[11px] text-[#0891B2] truncate">
                      Est. ₹{data.consumptionSummary.estimatedCostInr}
                    </p>
                  </div>
                  <div className="p-3.5 min-w-0">
                    <p className="lx-label truncate">Annual YTD</p>
                    <p className="font-mono-tech text-[17px] font-bold text-[#091220] mt-0.5 truncate">
                      {data.consumptionSummary.yearTotalKg} kg
                    </p>
                    <p className="text-[11px] text-[#091220]/70 truncate">
                      Peak {data.consumptionSummary.peakMonth}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Hardware Devices Ledger */}
            <section className="lx-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#091220]/10 flex items-center justify-between">
                <h2 className="lx-section-title text-[14px]">Hardware Devices</h2>
                <span className="font-mono-tech text-[11px] font-bold text-[#0891B2]">
                  {data.devices.length} units
                </span>
              </div>
              <div className="divide-y divide-[#091220]/10">
                {data.devices.map((dev) => (
                  <div key={dev.id} className="px-4 py-3.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-[13px] font-bold text-[#091220] truncate">
                          {dev.name}
                        </h3>
                        <p className="font-mono-tech text-[11px] text-[#091220]/70 break-words mt-0.5">
                          {dev.locationLabel} · FW {dev.firmwareVersion} · Code {dev.pairingCode}
                        </p>
                      </div>
                      <span
                        className={`font-mono-tech text-[11px] font-bold shrink-0 whitespace-nowrap ${connectionTone(
                          dev.connectionState
                        )}`}
                      >
                        {dev.connectionState}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 flex-wrap text-[12px] text-[#091220]/75 pt-0.5">
                      <span className="flex items-center gap-1">
                        <Battery size={13} className="text-emerald-600 shrink-0" />
                        <span>
                          Battery:{' '}
                          <strong className="font-mono-tech text-[#091220]">
                            {dev.batteryPercent ?? '--'}%
                          </strong>
                        </span>
                      </span>
                      <span>
                        Paired: <strong className="text-[#091220]">{dev.isPaired ? 'Yes' : 'No'}</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Registered Users Ledger */}
            <section className="lx-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#091220]/10 flex items-center justify-between">
                <h2 className="lx-section-title text-[14px]">Accounts</h2>
                <span className="font-mono-tech text-[11px] font-bold text-[#0891B2]">
                  {data.users.length} total
                </span>
              </div>
              <div className="divide-y divide-[#091220]/10">
                {data.users.map((u) => (
                  <div key={u.id} className="px-4 py-3 flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-[13px] font-bold text-[#091220] truncate">
                          {u.name}
                        </h3>
                        <span
                          className={`font-display text-[10px] font-bold uppercase tracking-[0.04em] shrink-0 ${
                            u.role === 'manager' ? 'text-[#0891B2]' : 'text-[#091220]/70'
                          }`}
                        >
                          {u.role}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#091220]/80 truncate mt-0.5">{u.email}</p>
                      <p className="font-mono-tech text-[11px] text-[#091220]/70 truncate">
                        {u.kitchenLabel} · {u.preferredProvider} ({u.consumerNumber})
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {data && activeTab === 'leaks' && (
          <div className="space-y-4">
            <div className="lx-card px-4 py-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="lx-label">Live Sensor State</p>
                <p className="font-mono-tech text-[14px] font-bold text-[#091220] mt-0.5 truncate">
                  {data.telemetry.sensor.sensorState} · {data.telemetry.sensor.ppmReading ?? 0} PPM
                </p>
              </div>
              <span
                className={`font-display text-[12px] font-bold shrink-0 whitespace-nowrap ${
                  data.telemetry.sensor.leakageDetected ? 'text-[#091220] underline underline-offset-4' : 'text-[#0891B2]'
                }`}
              >
                {data.telemetry.sensor.leakageDetected ? 'Leak Active' : 'Normal'}
              </span>
            </div>

            {data.emergencyEvents && data.emergencyEvents.length > 0 && (
              <section className="lx-card overflow-hidden">
                <div className="px-4 py-3 border-b border-[#091220]/10 flex items-center justify-between gap-2">
                  <h2 className="lx-section-title text-[14px] flex items-center gap-1.5">
                    <AlertTriangle size={15} className="text-red-600 shrink-0" />
                    <span>Emergency SOS Events</span>
                  </h2>
                  <span className="font-mono-tech text-[11px] font-bold text-[#0891B2]">
                    {data.emergencyEvents.length}
                  </span>
                </div>
                <div className="divide-y divide-[#091220]/10">
                  {data.emergencyEvents.map((ev) => (
                    <div key={ev.id} className="px-4 py-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-[13px] font-bold text-[#091220] truncate">
                          {ev.action}
                        </span>
                        <span className="font-mono-tech text-[11px] text-[#0891B2] shrink-0">
                          {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#091220]/75 break-words">{ev.details}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {data.leaks.length === 0 ? (
              <div className="lx-card p-6 text-center text-[13px] text-[#091220]/75">
                No leak incidents recorded.
              </div>
            ) : (
              <section className="lx-card divide-y divide-[#091220]/10 overflow-hidden">
                {data.leaks.map((leak) => (
                  <div key={leak.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono-tech text-[12px] font-bold text-[#091220]">
                        {leak.date} · {leak.time}
                      </span>
                      <span
                        className={`font-display text-[11px] font-bold shrink-0 ${
                          leak.severity === 'High' || leak.severity === 'Medium'
                            ? 'text-[#091220]'
                            : 'text-[#0891B2]'
                        }`}
                      >
                        {leak.severity} Severity
                      </span>
                    </div>
                    <p className="text-[12px] text-[#091220] break-words">
                      <strong className="text-[#091220]">{leak.locationLabel}</strong> ·{' '}
                      {leak.reportingDevice}
                    </p>
                    <p className="text-[12px] text-[#091220]/75 break-words">{leak.actionTaken}</p>
                    <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] pt-2 border-t border-[#091220]/8">
                      <span className="flex items-center gap-1.5 text-[#091220]">
                        <CheckCircle2
                          size={13}
                          className={
                            leak.valveClosureConfirmed ? 'text-[#0891B2]' : 'text-[#091220]/60'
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
                          leak.isResolved ? 'text-[#0891B2]' : 'text-[#091220]'
                        }`}
                      >
                        {leak.isResolved ? 'Resolved' : 'Open'}
                      </span>
                    </div>
                  </div>
                ))}
              </section>
            )}
          </div>
        )}

        {data && activeTab === 'support' && (
          <div className="space-y-4">
            <section className="lx-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#091220]/10 flex items-center justify-between">
                <h2 className="lx-section-title text-[14px]">Support Tickets</h2>
                <span className="font-mono-tech text-[11px] font-bold text-[#0891B2]">
                  {data.supportTickets.length}
                </span>
              </div>
              {data.supportTickets.length === 0 ? (
                <div className="p-5 text-center text-[13px] text-[#091220]/70">
                  No support tickets submitted.
                </div>
              ) : (
                <div className="divide-y divide-[#091220]/10">
                  {data.supportTickets.map((t) => (
                    <div key={t.id} className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-display text-[11px] font-bold text-[#0891B2]">
                          {t.type}
                        </span>
                        <span className="font-display text-[11px] font-bold text-[#091220]/75">
                          {t.status}
                        </span>
                      </div>
                      <h3 className="font-display text-[13px] font-bold text-[#091220] break-words">
                        {t.subject}
                      </h3>
                      <p className="text-[12px] text-[#091220]/80 break-words">{t.description}</p>
                      <p className="font-mono-tech text-[11px] text-[#091220]/65">
                        Created: {new Date(t.createdAt).toLocaleString()}
                        {t.preferredDate ? ` · Preferred: ${t.preferredDate}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="lx-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#091220]/10 flex items-center justify-between">
                <h2 className="lx-section-title text-[14px]">Refill Bookings</h2>
                <span className="font-mono-tech text-[11px] font-bold text-[#0891B2]">
                  {data.bookings.length}
                </span>
              </div>
              {data.bookings.length === 0 ? (
                <div className="p-5 text-center text-[13px] text-[#091220]/70">
                  No refill bookings yet.
                </div>
              ) : (
                <div className="divide-y divide-[#091220]/10">
                  {data.bookings.map((b) => (
                    <div key={b.id} className="p-4 space-y-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-mono-tech text-[13px] font-bold text-[#091220]">
                          {b.referenceNumber}
                        </span>
                        <span className="font-display text-[11px] font-bold text-[#0891B2] shrink-0">
                          {b.status}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#091220] font-medium break-words">
                        {b.provider} · {b.category} ·{' '}
                        <span className="font-mono-tech font-bold text-[#091220]">₹{b.priceInr}</span>
                      </p>
                      <p className="font-mono-tech text-[11px] text-[#091220]/70 break-words">
                        Consumer #{b.consumerNumber} · <span className="font-body">{b.deliveryAddress}</span>
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {data && activeTab === 'audit' && (
          <section className="lx-card overflow-hidden">
            <div className="px-4 py-3 border-b border-[#091220]/10 flex items-center justify-between">
              <h2 className="lx-section-title text-[14px]">System Audit Ledger</h2>
              <span className="font-mono-tech text-[11px] font-bold text-[#0891B2]">
                {data.auditLog.length} entries
              </span>
            </div>
            {data.auditLog.length === 0 ? (
              <div className="p-6 text-center text-[13px] text-[#091220]/70">
                No audit log entries recorded.
              </div>
            ) : (
              <div className="divide-y divide-[#091220]/10">
                {data.auditLog.map((entry) => (
                  <div key={entry.id} className="px-4 py-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-[13px] font-bold text-[#091220] truncate min-w-0">
                        {entry.action}
                      </span>
                      <span
                        className={`font-mono-tech text-[11px] font-bold shrink-0 whitespace-nowrap ${
                          entry.result.toLowerCase().includes('reject') ||
                          entry.result.toLowerCase().includes('fail')
                            ? 'text-[#091220]'
                            : 'text-[#0891B2]'
                        }`}
                      >
                        {entry.result}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#091220]/80 break-words">{entry.details}</p>
                    <div className="flex items-center justify-between gap-2 flex-wrap font-mono-tech text-[11px] text-[#091220]/65 pt-0.5">
                      <span>Actor: {entry.actor}</span>
                      <span className="flex items-center gap-1">
                        <Clock size={10} />
                        <span>{new Date(entry.timestamp).toLocaleString()}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
