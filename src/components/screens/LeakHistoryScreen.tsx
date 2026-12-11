import React, { useState, useEffect } from 'react';
import {
  Check,
  SlidersHorizontal,
  MapPin,
  Activity,
  X,
  Cpu,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { LeakIncident } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';

interface LeakHistoryScreenProps {
  onBack: () => void;
}

export const LeakHistoryScreen: React.FC<LeakHistoryScreenProps> = ({ onBack }) => {
  const [leaks, setLeaks] = useState<LeakIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<LeakIncident | null>(null);

  const loadLeaks = () => {
    setLoading(true);
    setErrorMsg(null);
    leakxApi
      .getLeaks()
      .then((res) => {
        setLeaks(res.leaks || []);
      })
      .catch((err) => {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load leak incident logs');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLeaks();
  }, []);

  const filteredIncidents = leaks.filter((item) => {
    if (selectedFilter === 'All') return true;
    return item.severity === selectedFilter;
  });

  const highCount = leaks.filter((l) => l.severity === 'High').length;
  const autoShutoffCount = leaks.filter((l) => l.cutoffCommanded).length;
  const allResolved = leaks.every((l) => l.isResolved);

  const getSeverityBadgeStyle = (severity: LeakIncident['severity']) => {
    switch (severity) {
      case 'High':
        return 'bg-rose-50 text-[#DC2626] border-rose-200';
      case 'Medium':
        return 'bg-amber-50 text-[#D97706] border-amber-200';
      case 'Low':
      default:
        return 'bg-emerald-50 text-[#059669] border-emerald-200';
    }
  };

  const getCutoffStatusLabel = (item: LeakIncident) => {
    if (item.valveClosureConfirmed) return 'Valve Closure Confirmed';
    if (item.cutoffCommanded) return 'Cut-off Commanded';
    return 'Monitoring Only';
  };

  return (
    <div className="lx-page w-full h-full min-h-0 flex flex-col select-none relative overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto pb-12 no-scrollbar flex flex-col">
        <UnifiedHeader
          title="Leak History"
          subtitle="Sensor Safety & Cut-off Audit Log"
          onBack={onBack}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowFilterModal(!showFilterModal)}
              className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              title="Filter History"
              aria-label="Filter"
            >
              <SlidersHorizontal size={17} />
            </button>
          }
        />

        <div className="px-4 pt-4 space-y-4">
          {/* 4 Summary Stat Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            <div
              onClick={() => setSelectedFilter('All')}
              className={`lx-card p-3.5 transition-all cursor-pointer flex items-center gap-2.5 min-w-0 ${
                selectedFilter === 'All' ? 'ring-2 ring-[#DC2626]/30 !border-rose-300' : ''
              }`}
            >
              <span className="font-mono-tech text-2xl font-black text-[#DC2626] tracking-tight shrink-0">
                {leaks.length}
              </span>
              <span className="font-display text-xs font-bold text-[#0B1526] leading-tight min-w-0 truncate">
                Total Leaks
              </span>
            </div>

            <div
              onClick={() => setSelectedFilter(selectedFilter === 'High' ? 'All' : 'High')}
              className={`lx-card p-3.5 transition-all cursor-pointer flex items-center gap-2.5 min-w-0 ${
                selectedFilter === 'High' ? 'ring-2 ring-[#DC2626]/35 !border-rose-400' : ''
              }`}
            >
              <div className="w-9 h-9 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center justify-center shrink-0">
                <span className="font-mono-tech text-base font-black text-[#DC2626]">{highCount}</span>
              </div>
              <span className="font-display text-xs font-bold text-[#0B1526] leading-tight min-w-0 truncate">
                High Severity
              </span>
            </div>

            <div
              onClick={() => setSelectedFilter(selectedFilter === 'Medium' ? 'All' : 'Medium')}
              className={`lx-card p-3.5 transition-all cursor-pointer flex items-center gap-2.5 min-w-0 ${
                selectedFilter === 'Medium' ? 'ring-2 ring-[#D97706]/35 !border-amber-300' : ''
              }`}
            >
              <span className="font-mono-tech text-2xl font-black text-[#D97706] tracking-tight shrink-0">
                {autoShutoffCount}
              </span>
              <span className="font-display text-xs font-bold text-[#0B1526] leading-tight min-w-0 truncate">
                Auto-shutoffs
              </span>
            </div>

            <div className="lx-card p-3.5 flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-2xl flex items-center justify-center text-white shrink-0 ${
                  allResolved ? 'bg-[#059669]' : 'bg-[#DC2626]'
                }`}
              >
                {allResolved ? <Check size={16} className="stroke-[3]" /> : <AlertTriangle size={14} />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-xs font-bold text-[#0B1526] leading-tight truncate">
                  {allResolved ? 'All Resolved' : 'Active Alert'}
                </div>
                <div className="text-[11px] text-[#475569] font-medium mt-0.5 truncate">
                  {allResolved ? 'All Systems Normal' : 'Check Incident'}
                </div>
              </div>
            </div>
          </div>

          {/* Filter Controls Row */}
          <div className="flex items-center justify-between px-1 pt-0.5">
            <span className="text-[12px] text-[#475569] font-medium">
              Showing <span className="font-mono-tech font-bold text-[#0B1526]">{filteredIncidents.length}</span> of{' '}
              <span className="font-mono-tech font-bold text-[#0B1526]">{leaks.length}</span> incidents
            </span>
            <span className="lx-label text-[#0891B2]">{selectedFilter}</span>
          </div>

          {showFilterModal && (
            <div className="lx-card p-3 flex flex-wrap gap-1.5">
              {(['All', 'High', 'Medium', 'Low'] as const).map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => {
                    setSelectedFilter(sev);
                    setShowFilterModal(false);
                  }}
                  className={`px-3.5 py-1.5 !rounded-full text-xs cursor-pointer transition-all ${
                    selectedFilter === sev
                      ? 'lx-btn-primary'
                      : 'lx-btn-secondary text-[#475569]'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          )}

          {/* Incidents List */}
          {loading ? (
            <div className="lx-card p-6 text-center text-[12px] text-[#475569]">
              Loading leak incident logs...
            </div>
          ) : errorMsg ? (
            <div className="lx-card p-5 text-center text-[12px] text-[#DC2626] space-y-2.5">
              <p className="font-semibold">{errorMsg}</p>
              <button
                type="button"
                onClick={loadLeaks}
                className="lx-btn-primary px-4 py-2 text-xs cursor-pointer min-h-[44px]"
              >
                Retry
              </button>
            </div>
          ) : filteredIncidents.length === 0 ? (
            <div className="lx-card p-6 text-center text-[12px] text-[#475569]">
              No leak incidents recorded for this filter.
            </div>
          ) : (
            <div className="space-y-0 relative pt-1">
              {filteredIncidents.map((item, index) => {
                const isLast = index === filteredIncidents.length - 1;
                const cutoffLabel = getCutoffStatusLabel(item);

                return (
                  <div key={item.id} className="relative">
                    <div
                      onClick={() => setSelectedIncident(item)}
                      className="lx-card p-4 space-y-2.5 relative z-10 transition-all hover:border-[#0891B2]/40 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <h4 className="font-display text-sm font-bold text-[#0B1526] tracking-tight leading-tight truncate">
                            {item.date}
                          </h4>
                          <p className="font-mono-tech text-[11px] text-[#475569] font-medium mt-0.5 truncate">
                            {item.time} • Duration: {item.duration}
                          </p>
                        </div>
                        <span
                          className={`font-display text-[11px] font-bold px-3 py-1 rounded-full border shrink-0 whitespace-nowrap ${getSeverityBadgeStyle(
                            item.severity
                          )}`}
                        >
                          {item.severity}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 text-[11px] text-[#475569]">
                        <span className="lx-card-inset !rounded-lg inline-flex items-center gap-1.5 px-2.5 py-1 min-w-0 max-w-full">
                          <MapPin size={12} className="text-[#0891B2] shrink-0" />
                          <span className="font-medium truncate">{item.locationLabel}</span>
                        </span>
                        <span className="lx-card-inset !rounded-lg inline-flex items-center gap-1.5 px-2.5 py-1 min-w-0 max-w-full">
                          <Cpu size={12} className="text-[#0891B2] shrink-0" />
                          <span className="font-medium truncate">{item.reportingDevice}</span>
                        </span>
                      </div>

                      <div className="border-t border-slate-200/70 pt-2.5 flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <ShieldCheck
                            size={15}
                            className={`shrink-0 ${item.valveClosureConfirmed ? 'text-[#059669]' : 'text-[#D97706]'}`}
                          />
                          <span
                            className={`text-xs font-bold truncate ${
                              item.valveClosureConfirmed ? 'text-[#059669]' : 'text-[#D97706]'
                            }`}
                          >
                            {cutoffLabel}
                          </span>
                        </div>

                        <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#059669] shrink-0">
                          {item.isResolved ? 'RESOLVED' : 'ACTIVE'}
                        </span>
                      </div>
                    </div>

                    {!isLast && (
                      <div className="h-5 flex items-center justify-center relative my-0 z-0">
                        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1.5px] bg-slate-300" />
                        <div className="w-3 h-3 rounded-full bg-[#EDF1F7] border-2 border-[#0891B2]/50 relative z-10" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Incident Details Modal */}
      {selectedIncident && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="lx-card !rounded-[28px] p-5 max-w-sm w-full space-y-4 max-h-[85%] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <Activity size={18} className="text-[#DC2626] shrink-0" />
                <h3 className="font-display text-base font-bold text-[#0B1526] truncate">Incident Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIncident(null)}
                aria-label="Close modal"
                className="lx-btn-secondary w-8 h-8 !rounded-full flex items-center justify-center text-[#475569] cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2.5 text-[12px] text-[#475569]">
              <div className="flex justify-between gap-3 py-1 border-b border-slate-200/70">
                <span className="text-[#64748B] shrink-0">Date &amp; Time</span>
                <span className="font-mono-tech font-bold text-[#0B1526] text-right">
                  {selectedIncident.date} • {selectedIncident.time}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-200/70">
                <span className="text-[#64748B] shrink-0">Location</span>
                <span className="font-bold text-[#0B1526] text-right">{selectedIncident.locationLabel}</span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-200/70">
                <span className="text-[#64748B] shrink-0">Reporting Device</span>
                <span className="font-mono-tech font-bold text-[#0B1526] text-right">
                  {selectedIncident.reportingDevice}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-200/70">
                <span className="text-[#64748B] shrink-0">Severity</span>
                <span className="font-bold text-[#DC2626] text-right">{selectedIncident.severity}</span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-200/70">
                <span className="text-[#64748B] shrink-0">Cut-off Commanded</span>
                <span className="font-bold text-[#0B1526] text-right">
                  {selectedIncident.cutoffCommanded ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-200/70">
                <span className="text-[#64748B] shrink-0">Valve Closure Confirmed</span>
                <span className="font-bold text-[#059669] text-right">
                  {selectedIncident.valveClosureConfirmed ? 'Confirmed' : 'Not Confirmed'}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-200/70">
                <span className="text-[#64748B] shrink-0">Action Taken</span>
                <span className="font-bold text-[#0B1526] text-right">{selectedIncident.actionTaken}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedIncident(null)}
              className="lx-btn-primary w-full min-h-[44px] py-2.5 text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
