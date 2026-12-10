import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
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
        return 'bg-rose-100 text-rose-900 border-rose-300';
      case 'Medium':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'Low':
      default:
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    }
  };

  const getCutoffStatusLabel = (item: LeakIncident) => {
    if (item.valveClosureConfirmed) return 'Valve Closure Confirmed';
    if (item.cutoffCommanded) return 'Cut-off Commanded';
    return 'Monitoring Only';
  };

  return (
    <div className="w-full h-full min-h-0 bg-[#f3f5f8] text-slate-800 flex flex-col select-none relative overflow-hidden font-sans">
      <div className="flex-1 min-h-0 overflow-y-auto pb-12 no-scrollbar">
      {/* Top Header Bar */}
      <div className="p-4 pt-5 flex items-center space-x-3.5 bg-[#f3f5f8] sticky top-0 z-20">
        <button
          onClick={onBack}
          className="w-11 h-11 rounded-full bg-white border border-slate-200/90 flex items-center justify-center text-slate-800 hover:bg-slate-50 shadow-xs active:scale-95 transition-all cursor-pointer shrink-0"
          title="Back"
          aria-label="Back"
        >
          <ChevronLeft size={22} className="stroke-[2.5]" />
        </button>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight truncate min-w-0">Leak History</h1>
      </div>

      <div className="px-4 space-y-4">
        {/* 4 Summary Stat Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          <div
            onClick={() => setSelectedFilter('All')}
            className={`bg-white rounded-2xl p-3.5 border transition-all cursor-pointer shadow-xs flex items-center space-x-2.5 min-w-0 ${
              selectedFilter === 'All' ? 'border-rose-400 ring-2 ring-rose-100' : 'border-slate-200/90 hover:border-slate-300'
            }`}
          >
            <span className="text-2xl sm:text-3xl font-black text-rose-600 tracking-tight shrink-0">{leaks.length}</span>
            <span className="text-xs sm:text-sm font-semibold text-slate-800 leading-tight min-w-0">Total Leaks</span>
          </div>

          <div
            onClick={() => setSelectedFilter(selectedFilter === 'High' ? 'All' : 'High')}
            className={`bg-white rounded-2xl p-3.5 border transition-all cursor-pointer shadow-xs flex items-center space-x-2.5 min-w-0 ${
              selectedFilter === 'High' ? 'border-rose-500 ring-2 ring-rose-200' : 'border-slate-200/90 hover:border-slate-300'
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-rose-500/15 flex items-center justify-center shrink-0">
              <span className="text-base font-black text-rose-600">{highCount}</span>
            </div>
            <span className="text-xs sm:text-sm font-semibold text-slate-800 leading-tight min-w-0">High Severity</span>
          </div>

          <div
            onClick={() => setSelectedFilter(selectedFilter === 'Medium' ? 'All' : 'Medium')}
            className={`bg-white rounded-2xl p-3.5 border transition-all cursor-pointer shadow-xs flex items-center space-x-2.5 min-w-0 ${
              selectedFilter === 'Medium' ? 'border-amber-400 ring-2 ring-amber-100' : 'border-slate-200/90 hover:border-slate-300'
            }`}
          >
            <span className="text-2xl sm:text-3xl font-black text-amber-500 tracking-tight shrink-0">{autoShutoffCount}</span>
            <span className="text-xs sm:text-sm font-semibold text-slate-800 leading-tight min-w-0">Auto-shutoffs</span>
          </div>

          <div className="bg-[#dcfce7]/70 border border-emerald-300/80 rounded-2xl p-3.5 shadow-xs flex items-center space-x-2.5 min-w-0">
            <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0 shadow-xs">
              {allResolved ? <Check size={16} className="stroke-[3]" /> : <AlertTriangle size={14} />}
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-slate-900 leading-tight truncate">
                {allResolved ? 'All Resolved' : 'Active Alert'}
              </div>
              <div className="text-[11px] text-slate-600 font-medium mt-0.5 truncate">
                {allResolved ? 'All Systems Normal' : 'Check Incident'}
              </div>
            </div>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="flex items-center justify-between px-1 pt-1 text-xs text-slate-500 font-medium">
          <span>
            Showing {filteredIncidents.length} of {leaks.length} incidents
          </span>
          <button
            onClick={() => setShowFilterModal(!showFilterModal)}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer"
            title="Filter History"
            aria-label="Filter"
          >
            <SlidersHorizontal size={17} />
          </button>
        </div>

        {showFilterModal && (
          <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-sm flex flex-wrap gap-1.5">
            {(['All', 'High', 'Medium', 'Low'] as const).map((sev) => (
              <button
                key={sev}
                onClick={() => {
                  setSelectedFilter(sev);
                  setShowFilterModal(false);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  selectedFilter === sev
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        )}

        {/* Incidents List */}
        {loading ? (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-500 border border-slate-200">
            Loading leak incident logs...
          </div>
        ) : errorMsg ? (
          <div className="bg-rose-50 rounded-2xl p-5 text-center text-xs text-rose-700 border border-rose-200 space-y-2.5">
            <p className="font-semibold">{errorMsg}</p>
            <button
              type="button"
              onClick={loadLeaks}
              className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs cursor-pointer min-h-[44px]"
            >
              Retry
            </button>
          </div>
        ) : filteredIncidents.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-500 border border-slate-200">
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
                    className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs space-y-2.5 relative z-10 transition-all hover:shadow-sm cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-slate-900 tracking-tight leading-tight">
                          {item.date}
                        </h4>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          {item.time} • Duration: {item.duration}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full border shadow-2xs shrink-0 whitespace-nowrap ${getSeverityBadgeStyle(
                          item.severity
                        )}`}
                      >
                        {item.severity}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 text-[11px] text-slate-600">
                      <span className="inline-flex items-center space-x-1 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                        <MapPin size={12} className="text-slate-500 shrink-0" />
                        <span className="font-medium">{item.locationLabel}</span>
                      </span>
                      <span className="inline-flex items-center space-x-1 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                        <Cpu size={12} className="text-slate-500 shrink-0" />
                        <span className="font-medium">{item.reportingDevice}</span>
                      </span>
                    </div>

                    <div className="border-t border-slate-100 pt-2 flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center space-x-1.5">
                        <ShieldCheck
                          size={15}
                          className={item.valveClosureConfirmed ? 'text-emerald-600' : 'text-amber-600'}
                        />
                        <span
                          className={`text-xs font-bold ${
                            item.valveClosureConfirmed ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {cutoffLabel}
                        </span>
                      </div>

                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                        {item.isResolved ? 'RESOLVED' : 'ACTIVE'}
                      </span>
                    </div>
                  </div>

                  {!isLast && (
                    <div className="h-5 flex items-center justify-center relative my-0 z-0">
                      <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1.5px] bg-slate-300" />
                      <div className="w-3 h-3 rounded-full bg-white border-2 border-slate-300 relative z-10" />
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
        <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl border border-slate-200 space-y-4 max-h-[85%] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2 min-w-0">
                <Activity size={18} className="text-rose-500 shrink-0" />
                <h3 className="text-base font-bold text-slate-900 truncate">Incident Details</h3>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="flex justify-between gap-3 py-1 border-b border-slate-100">
                <span className="text-slate-500 shrink-0">Date &amp; Time</span>
                <span className="font-bold text-slate-900 text-right">
                  {selectedIncident.date} • {selectedIncident.time}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-100">
                <span className="text-slate-500 shrink-0">Location</span>
                <span className="font-bold text-slate-900 text-right">{selectedIncident.locationLabel}</span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-100">
                <span className="text-slate-500 shrink-0">Reporting Device</span>
                <span className="font-bold text-slate-900 text-right">{selectedIncident.reportingDevice}</span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-100">
                <span className="text-slate-500 shrink-0">Severity</span>
                <span className="font-bold text-rose-600 text-right">{selectedIncident.severity}</span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-100">
                <span className="text-slate-500 shrink-0">Cut-off Commanded</span>
                <span className="font-bold text-slate-900 text-right">
                  {selectedIncident.cutoffCommanded ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-100">
                <span className="text-slate-500 shrink-0">Valve Closure Confirmed</span>
                <span className="font-bold text-emerald-600 text-right">
                  {selectedIncident.valveClosureConfirmed ? 'Confirmed' : 'Not Confirmed'}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-100">
                <span className="text-slate-500 shrink-0">Action Taken</span>
                <span className="font-bold text-slate-900 text-right">{selectedIncident.actionTaken}</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedIncident(null)}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
