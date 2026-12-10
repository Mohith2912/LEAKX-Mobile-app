import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  TrendingUp,
  IndianRupee,
  Flame,
  Clock,
  RefreshCw,
  Edit3,
  Check,
  Calendar,
} from 'lucide-react';
import { GasSession } from '../../types';
import { leakxApi } from '../../utils/leakxApi';

interface AnalyticsScreenProps {
  onBack?: () => void;
}

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ onBack }) => {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [loading, setLoading] = useState(true);
  const [pricing, setPricing] = useState({ cylinderPriceInr: 903, ratedFillKg: 14.2, perKgInr: 63.59 });
  const [editingPrice, setEditingPrice] = useState(false);
  const [priceInput, setPriceInput] = useState('903');
  const [weeklySeries, setWeeklySeries] = useState<Array<{ label: string; consumedKg: number; estimatedCostInr: number; sessionsCount: number }>>([]);
  const [monthlySeries, setMonthlySeries] = useState<Array<{ month: string; consumedKg: number; estimatedCostInr: number; sessionsCount: number }>>([]);
  const [yearlySeries, setYearlySeries] = useState<Array<{ year: string; consumedKg: number; estimatedCostInr: number }>>([]);
  const [sessions, setSessions] = useState<GasSession[]>([]);
  const [summary, setSummary] = useState({
    totalConsumedThisMonthKg: 10.41,
    totalEstimatedCostThisMonthInr: 662.0,
    avgDailyKg: 0.38,
    remainingKg: 9.5,
    remainingPercent: 67,
    estimatedRemainingDays: 25 as number | null,
    totalSessionsThisMonth: 58,
  });
  const [selectedIndex, setSelectedIndex] = useState<number>(11); // Dec by default

  const loadUsage = async () => {
    setLoading(true);
    try {
      const res = await leakxApi.getUsage();
      if (res.pricing) {
        setPricing(res.pricing);
        setPriceInput(String(res.pricing.cylinderPriceInr));
      }
      if (res.weeklySeries) setWeeklySeries(res.weeklySeries);
      if (res.monthlySeries) setMonthlySeries(res.monthlySeries);
      if (res.yearlySeries) setYearlySeries(res.yearlySeries);
      if (res.sessions) setSessions(res.sessions);
      if (res.summary) setSummary(res.summary);
    } catch {
      // keep existing state if offline
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsage();
  }, []);

  const handleSavePrice = async () => {
    const val = Number(priceInput);
    if (!val || val <= 0) return;
    try {
      await leakxApi.updatePricing(val, pricing.ratedFillKg);
      setEditingPrice(false);
      await loadUsage();
    } catch {}
  };

  const activeDataList =
    timeframe === 'weekly'
      ? weeklySeries.map((w) => ({ label: w.label, kg: w.consumedKg, cost: w.estimatedCostInr, extra: `${w.sessionsCount} sessions` }))
      : timeframe === 'monthly'
        ? monthlySeries.map((m) => ({ label: m.month, kg: m.consumedKg, cost: m.estimatedCostInr, extra: `${m.sessionsCount} sessions` }))
        : yearlySeries.map((y) => ({ label: y.year, kg: y.consumedKg, cost: y.estimatedCostInr, extra: 'Annual' }));

  const maxKg = Math.max(1, ...activeDataList.map((d) => d.kg));
  const safeIdx = Math.min(selectedIndex, Math.max(0, activeDataList.length - 1));
  const selectedPoint = activeDataList[safeIdx];

  return (
    <div className="flex-1 w-full h-full min-h-0 bg-[#EEF2F7] text-slate-900 flex flex-col select-none overflow-y-auto pb-24 no-scrollbar">
      {/* Glassmorphic Obsidian Analytics Header */}
      <header className="relative bg-[#070D19] text-white px-4 pt-3.5 pb-5 rounded-b-[30px] shadow-[0_16px_38px_-12px_rgba(7,13,25,0.6)] shrink-0 overflow-hidden">
        <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-10 w-44 h-44 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="surface-glass-dark min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center text-white cursor-pointer active:scale-95 transition-transform"
            >
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="font-display text-base font-bold text-white tracking-tight">
                Monitoring &amp; Analytics
              </h1>
              <p className="text-[11px] text-cyan-300/90">
                Sequenced consumption &amp; estimated cost
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadUsage}
            aria-label="Refresh analytics"
            className="surface-glass-dark min-w-[40px] min-h-[40px] rounded-2xl flex items-center justify-center text-white cursor-pointer"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Glassmorphic Segmented Switcher */}
        <div className="relative z-10 surface-glass-dark p-1 rounded-2xl flex items-center gap-1">
          {(['weekly', 'monthly', 'yearly'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setTimeframe(tab);
                setSelectedIndex(tab === 'monthly' ? 11 : 0);
              }}
              className={`flex-1 min-h-[38px] text-xs font-bold rounded-xl transition-all cursor-pointer capitalize ${
                timeframe === tab
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* Claymorphic Top KPI Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="surface-clay bg-gradient-to-br from-sky-100 via-sky-50 to-white p-3.5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-800">Month Used</span>
              <Flame size={15} className="text-sky-600" />
            </div>
            <p className="font-mono-tech text-xl font-bold text-slate-900">
              {summary.totalConsumedThisMonthKg} kg
            </p>
            <p className="text-[10px] text-slate-600 mt-0.5">
              Avg {summary.avgDailyKg} kg/day • {summary.totalSessionsThisMonth} sessions
            </p>
          </div>

          <div className="surface-clay bg-gradient-to-br from-emerald-100 via-emerald-50 to-white p-3.5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Est. Cost</span>
              <IndianRupee size={15} className="text-emerald-600" />
            </div>
            <p className="font-mono-tech text-xl font-bold text-slate-900">
              ₹{summary.totalEstimatedCostThisMonthInr}
            </p>
            <p className="text-[10px] text-emerald-800 font-semibold mt-0.5">
              Estimated @ ₹{pricing.perKgInr}/kg
            </p>
          </div>
        </div>

        {/* Interactive Sequenced Chart Card (Neumorphic) */}
        <section className="surface-neu p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <TrendingUp size={16} className="text-sky-600" />
                <span>
                  {timeframe === 'weekly'
                    ? 'Weekly Sequenced Usage'
                    : timeframe === 'monthly'
                      ? 'Jan – Dec Monthly History'
                      : 'Annual Comparison'}
                </span>
              </h2>
              <p className="text-[10px] text-slate-500">Tap any bar to inspect kg &amp; estimated INR</p>
            </div>
            {selectedPoint && (
              <div className="surface-neu-inset px-2.5 py-1.5 text-right">
                <p className="font-mono-tech text-xs font-bold text-slate-900">
                  {selectedPoint.label}: {selectedPoint.kg} kg
                </p>
                <p className="font-mono-tech text-[10px] text-emerald-700 font-semibold">
                  Est. ₹{selectedPoint.cost}
                </p>
              </div>
            )}
          </div>

          {/* Interactive Bars */}
          <div className="surface-neu-inset p-2.5">
            <div className="flex items-end justify-between gap-1 h-36">
              {activeDataList.map((pt, idx) => {
                const pct = Math.max(12, Math.round((pt.kg / maxKg) * 100));
                const isSelected = idx === safeIdx;
                return (
                  <button
                    key={pt.label}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className="flex-1 min-w-0 h-full flex flex-col items-center justify-end gap-1.5 cursor-pointer group"
                  >
                    <div className="w-full flex-1 flex items-end justify-center px-0.5">
                      <div
                        className={`w-full max-w-[20px] rounded-t-lg transition-all duration-300 ${
                          isSelected
                            ? 'bg-gradient-to-t from-sky-600 to-cyan-400 shadow-[0_0_12px_rgba(14,165,233,0.45)]'
                            : 'bg-slate-300/90 group-hover:bg-sky-300'
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span
                      className={`font-mono-tech text-[8.5px] tracking-tighter leading-none truncate max-w-full ${
                        isSelected ? 'font-bold text-sky-700' : 'text-slate-500'
                      }`}
                    >
                      {pt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Configurable Cylinder Price Basis (INR) */}
        <section className="surface-neu p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-display text-xs font-bold text-slate-900">
                Cost Estimation Basis (INR)
              </p>
              <p className="text-[11px] text-slate-600">
                Cylinder: <strong className="font-mono-tech">₹{pricing.cylinderPriceInr}</strong> / {pricing.ratedFillKg} kg (Est. ₹{pricing.perKgInr}/kg)
              </p>
            </div>
            {editingPrice ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="w-20 min-h-[38px] px-2 rounded-xl border border-slate-300 bg-white font-mono-tech text-xs font-bold text-slate-900"
                />
                <button
                  type="button"
                  onClick={handleSavePrice}
                  aria-label="Save cylinder price"
                  className="min-w-[38px] min-h-[38px] rounded-xl bg-emerald-600 text-white flex items-center justify-center cursor-pointer"
                >
                  <Check size={15} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEditingPrice(true)}
                className="surface-clay bg-white px-3 min-h-[38px] text-xs font-bold text-slate-800 flex items-center gap-1 cursor-pointer"
              >
                <Edit3 size={13} />
                <span>Edit</span>
              </button>
            )}
          </div>
        </section>

        {/* Sequenced Confirmed ON/OFF Sessions */}
        <section className="surface-neu p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Clock size={16} className="text-indigo-600" />
              <span>Confirmed ON/OFF Sessions</span>
            </h2>
            <span className="font-mono-tech text-[10px] font-bold text-slate-500">
              {sessions.length} recent
            </span>
          </div>

          <div className="space-y-2.5">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="surface-neu-inset p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Calendar size={12} className="text-slate-500 shrink-0" />
                    <span className="font-mono-tech text-[11px] font-bold text-slate-900">
                      {s.date}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      • {s.startTime} – {s.endTime}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-600 mt-0.5">
                    Duration: {s.durationMinutes} min • Valve ON/OFF Confirmed
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono-tech text-xs font-bold text-slate-900">
                    {s.estimatedConsumedKg} kg
                  </p>
                  <p className="font-mono-tech text-[10px] font-semibold text-emerald-700">
                    Est. ₹{s.estimatedCostInr}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
