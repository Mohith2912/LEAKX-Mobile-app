import React, { useState, useEffect } from 'react';
import {
  SlidersHorizontal,
  MapPin,
  Activity,
  X,
  Cpu,
  ShieldCheck,
} from 'lucide-react';
import { LeakIncident } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { SculptedAlertEmblem, SculptedShieldEmblem } from '../common/BrandIcons';

interface LeakHistoryScreenProps {
  onBack: () => void;
}

export const LeakHistoryScreen: React.FC<LeakHistoryScreenProps> = ({ onBack }) => {
  const [leaks, setLeaks] = useState<LeakIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'All' | 'High' | 'Medium' | 'Low' | 'AutoShutoff'>('All');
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
    if (selectedFilter === 'AutoShutoff') return Boolean(item.cutoffCommanded);
    return item.severity === selectedFilter;
  });

  const highCount = leaks.filter((l) => l.severity === 'High').length;
  const autoShutoffCount = leaks.filter((l) => l.cutoffCommanded).length;
  const allResolved = leaks.every((l) => l.isResolved);

  const getSeverityBadgeStyle = (severity: LeakIncident['severity']) => {
    switch (severity) {
      case 'High':
        return 'bg-[#08111E]/10 text-[#091220] border-[#091220]/25';
      case 'Medium':
        return 'bg-[#0891B2]/12 text-[#0891B2] border-[#0891B2]/35';
      case 'Low':
      default:
        return 'bg-white text-[#091220] border-[#091220]/15';
    }
  };

  const getSeverityDotClass = (severity: LeakIncident['severity']) => {
    if (severity === 'High') return 'bg-red-500';
    if (severity === 'Medium') return 'bg-amber-500';
    return 'bg-emerald-500';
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
          {/* 4 Uniform Summary Stat Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedFilter('All')}
              className={`lx-card min-h-[68px] p-3 text-left transition-all cursor-pointer flex items-center gap-2.5 min-w-0 ${
                selectedFilter === 'All' ? 'ring-2 ring-[#0891B2]/50' : ''
              }`}
            >
              <div className="w-9 h-9 rounded-2xl bg-[#0891B2]/12 text-[#0891B2] flex items-center justify-center shrink-0">
                <span className="font-mono-tech text-base font-black">{leaks.length}</span>
              </div>
              <span className="font-display text-xs font-bold text-[#091220] leading-tight min-w-0 truncate">
                Total Leaks
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedFilter(selectedFilter === 'High' ? 'All' : 'High')}
              className={`lx-card min-h-[68px] p-3 text-left transition-all cursor-pointer flex items-center gap-2.5 min-w-0 ${
                selectedFilter === 'High' ? 'ring-2 ring-[#08111E]/45' : ''
              }`}
            >
              <div className="w-9 h-9 rounded-2xl bg-[#08111E]/10 flex items-center justify-center shrink-0">
                <span className="font-mono-tech text-base font-black text-[#091220]">{highCount}</span>
              </div>
              <span className="font-display text-xs font-bold text-[#091220] leading-tight min-w-0 truncate">
                High Severity
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedFilter(selectedFilter === 'AutoShutoff' ? 'All' : 'AutoShutoff')}
              className={`lx-card min-h-[68px] p-3 text-left transition-all cursor-pointer flex items-center gap-2.5 min-w-0 ${
                selectedFilter === 'AutoShutoff' ? 'ring-2 ring-[#0891B2]/50' : ''
              }`}
            >
              <div className="w-9 h-9 rounded-2xl bg-[#0891B2]/12 flex items-center justify-center shrink-0">
                <span className="font-mono-tech text-base font-black text-[#0891B2]">{autoShutoffCount}</span>
              </div>
              <span className="font-display text-xs font-bold text-[#091220] leading-tight min-w-0 truncate">
                Auto-shutoffs
              </span>
            </button>

            <div className="lx-card min-h-[68px] p-3 flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs flex items-center justify-center shrink-0">
                {allResolved ? (
                  <SculptedShieldEmblem className="w-7 h-7" />
                ) : (
                  <SculptedAlertEmblem className="w-7 h-7" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-xs font-bold text-[#091220] leading-tight truncate">
                  {allResolved ? 'All Resolved' : 'Active Alert'}
                </div>
                <div className="text-[10px] text-[#091220]/70 font-medium mt-0.5 truncate">
                  {allResolved ? 'Systems Normal' : 'Check Incident'}
                </div>
              </div>
            </div>
          </div>

          {/* Filter Controls Row */}
          <div className="flex items-center justify-between px-1 pt-0.5">
            <span className="text-[12px] text-[#091220]/75 font-medium">
              Showing <span className="font-mono-tech font-bold text-[#091220]">{filteredIncidents.length}</span> of{' '}
              <span className="font-mono-tech font-bold text-[#091220]">{leaks.length}</span> incidents
            </span>
            <span className="lx-label text-[#0891B2]">
              {selectedFilter === 'AutoShutoff' ? 'Auto-shutoffs' : selectedFilter}
            </span>
          </div>

          {showFilterModal && (
            <div className="lx-card p-3 flex flex-wrap gap-1.5">
              {([
                { id: 'All', label: 'All' },
                { id: 'High', label: 'High' },
                { id: 'Medium', label: 'Medium' },
                { id: 'Low', label: 'Low' },
                { id: 'AutoShutoff', label: 'Auto-shutoffs' },
              ] as const).map((sev) => (
                <button
                  key={sev.id}
                  type="button"
                  onClick={() => {
                    setSelectedFilter(sev.id);
                    setShowFilterModal(false);
                  }}
                  className={`px-3 py-1.5 !rounded-full text-xs cursor-pointer transition-all ${
                    selectedFilter === sev.id
                      ? 'lx-btn-primary'
                      : 'lx-btn-secondary text-[#091220]'
                  }`}
                >
                  {sev.label}
                </button>
              ))}
            </div>
          )}

          {/* Incidents List */}
          {loading ? (
            <div className="lx-card p-6 text-center text-[12px] text-[#091220]">
              Loading leak incident logs...
            </div>
          ) : errorMsg ? (
            <div className="lx-card p-5 text-center text-[12px] text-[#091220] space-y-2.5">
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
            <div className="lx-card p-6 text-center text-[12px] text-[#091220]">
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
                          <h4 className="font-display text-sm font-bold text-[#091220] tracking-tight leading-tight truncate">
                            {item.date}
                          </h4>
                          <p className="font-mono-tech text-[11px] text-[#091220] font-medium mt-0.5 truncate">
                            {item.time} • Duration: {item.duration}
                          </p>
                        </div>
                        <span
                          className={`font-display text-[11px] font-bold px-2.5 py-1 rounded-full border inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap ${getSeverityBadgeStyle(
                            item.severity
                          )}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${getSeverityDotClass(item.severity)}`} />
                          <span>{item.severity}</span>
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 text-[11px] text-[#091220]">
                        <span className="lx-card-inset !rounded-lg inline-flex items-center gap-1.5 px-2.5 py-1 min-w-0 max-w-full">
                          <MapPin size={12} className="text-red-500 shrink-0" />
                          <span className="font-medium truncate">{item.locationLabel}</span>
                        </span>
                        <span className="lx-card-inset !rounded-lg inline-flex items-center gap-1.5 px-2.5 py-1 min-w-0 max-w-full">
                          <Cpu size={12} className="text-indigo-600 shrink-0" />
                          <span className="font-medium truncate">{item.reportingDevice}</span>
                        </span>
                      </div>

                      <div className="border-t border-[#091220]/20 pt-2.5 flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <ShieldCheck
                            size={15}
                            className={`shrink-0 ${item.valveClosureConfirmed ? 'text-emerald-600' : 'text-red-600'}`}
                          />
                          <span
                            className={`text-xs font-bold truncate ${
                              item.valveClosureConfirmed ? 'text-[#0891B2]' : 'text-[#091220]'
                            }`}
                          >
                            {cutoffLabel}
                          </span>
                        </div>

                        <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#0891B2] shrink-0">
                          {item.isResolved ? 'RESOLVED' : 'ACTIVE'}
                        </span>
                      </div>
                    </div>

                    {!isLast && (
                      <div className="h-5 flex items-center justify-center relative my-0 z-0">
                        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1.5px] bg-[#091220]/10" />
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
            <div className="flex items-center justify-between gap-2 border-b border-[#091220]/20 pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <Activity size={18} className="text-red-600 shrink-0" />
                <h3 className="font-display text-base font-bold text-[#091220] truncate">Incident Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIncident(null)}
                aria-label="Close modal"
                className="lx-btn-secondary w-8 h-8 !rounded-full flex items-center justify-center text-[#091220] cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2.5 text-[12px] text-[#091220]">
              <div className="flex justify-between gap-3 py-1 border-b border-[#091220]/20">
                <span className="text-[#091220] shrink-0">Date &amp; Time</span>
                <span className="font-mono-tech font-bold text-[#091220] text-right">
                  {selectedIncident.date} • {selectedIncident.time}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-[#091220]/20">
                <span className="text-[#091220] shrink-0">Location</span>
                <span className="font-bold text-[#091220] text-right">{selectedIncident.locationLabel}</span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-[#091220]/20">
                <span className="text-[#091220] shrink-0">Reporting Device</span>
                <span className="font-mono-tech font-bold text-[#091220] text-right">
                  {selectedIncident.reportingDevice}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-[#091220]/20">
                <span className="text-[#091220] shrink-0">Severity</span>
                <span className="font-bold text-[#091220] text-right">{selectedIncident.severity}</span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-[#091220]/20">
                <span className="text-[#091220] shrink-0">Cut-off Commanded</span>
                <span className="font-bold text-[#091220] text-right">
                  {selectedIncident.cutoffCommanded ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-[#091220]/20">
                <span className="text-[#091220] shrink-0">Valve Closure Confirmed</span>
                <span className="font-bold text-[#0891B2] text-right">
                  {selectedIncident.valveClosureConfirmed ? 'Confirmed' : 'Not Confirmed'}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-[#091220]/20">
                <span className="text-[#091220] shrink-0">Action Taken</span>
                <span className="font-bold text-[#091220] text-right">{selectedIncident.actionTaken}</span>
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
