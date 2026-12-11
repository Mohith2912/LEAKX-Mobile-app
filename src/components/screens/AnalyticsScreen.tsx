import React, { useState, useEffect } from 'react';
import {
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
import { UnifiedHeader } from '../common/UnifiedHeader';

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
    <div className="lx-page flex-1 w-full h-full min-h-0 flex flex-col select-none overflow-y-auto pb-24 no-scrollbar">
      <UnifiedHeader
        title="Monitoring & Analytics"
        subtitle="Sequenced consumption & estimated cost"
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            onClick={loadUsage}
            aria-label="Refresh analytics"
            className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        }
      >
        {/* Glassmorphic Segmented Switcher */}
        <div className="bg-white/10 backdrop-blur-md border border-white/15 p-1 rounded-2xl flex items-center gap-1">
          {(['weekly', 'monthly', 'yearly'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setTimeframe(tab);
                setSelectedIndex(tab === 'monthly' ? 11 : 0);
              }}
              className={`flex-1 min-w-0 min-h-[36px] px-2 text-xs font-display font-bold rounded-xl transition-all cursor-pointer capitalize truncate ${
                timeframe === tab
                  ? 'bg-white text-[#08111E] shadow-sm'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </UnifiedHeader>

      <div className="px-4 pt-4 space-y-4">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="lx-card p-3.5 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="lx-label truncate">Month Used</span>
              <span className="w-7 h-7 rounded-xl bg-cyan-50 border border-cyan-200/70 text-[#0891B2] flex items-center justify-center shrink-0">
                <Flame size={14} />
              </span>
            </div>
            <p className="font-mono-tech text-xl font-bold text-[#0B1526] truncate">
              {summary.totalConsumedThisMonthKg} kg
            </p>
            <p className="text-[11px] text-[#475569] mt-0.5 truncate">
              Avg <span className="font-mono-tech font-semibold">{summary.avgDailyKg}</span> kg/day •{' '}
              <span className="font-mono-tech font-semibold">{summary.totalSessionsThisMonth}</span> sessions
            </p>
          </div>

          <div className="lx-card p-3.5 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="lx-label truncate">Est. Cost</span>
              <span className="w-7 h-7 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[#059669] flex items-center justify-center shrink-0">
                <IndianRupee size={14} />
              </span>
            </div>
            <p className="font-mono-tech text-xl font-bold text-[#0B1526] truncate">
              ₹{summary.totalEstimatedCostThisMonthInr}
            </p>
            <p className="text-[11px] text-[#059669] font-semibold mt-0.5 truncate">
              Est. @ <span className="font-mono-tech">₹{pricing.perKgInr}/kg</span>
            </p>
          </div>
        </div>

        {/* Interactive Sequenced Chart Card */}
        <section className="lx-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h2 className="lx-section-title flex items-center gap-1.5 min-w-0">
                <TrendingUp size={16} className="text-[#0891B2] shrink-0" />
                <span className="truncate">
                  {timeframe === 'weekly'
                    ? 'Weekly Sequenced Usage'
                    : timeframe === 'monthly'
                      ? 'Jan – Dec Monthly History'
                      : 'Annual Comparison'}
                </span>
              </h2>
              <p className="text-[12px] text-[#475569] mt-0.5 truncate">
                Tap any bar to inspect kg &amp; estimated INR
              </p>
            </div>
            {selectedPoint && (
              <div className="lx-card-inset px-2.5 py-1.5 text-right shrink-0">
                <p className="font-mono-tech text-xs font-bold text-[#0B1526]">
                  {selectedPoint.label}: {selectedPoint.kg} kg
                </p>
                <p className="font-mono-tech text-[10px] text-[#059669] font-semibold">
                  Est. ₹{selectedPoint.cost}
                </p>
              </div>
            )}
          </div>

          {/* Interactive Bars */}
          <div className="lx-card-inset p-2.5">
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
                            ? 'bg-gradient-to-t from-[#0891B2] to-[#22D3EE] shadow-[0_0_12px_rgba(8,145,178,0.4)]'
                            : 'bg-slate-300/90 group-hover:bg-cyan-300'
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span
                      className={`font-mono-tech text-[8.5px] tracking-tighter leading-none truncate max-w-full ${
                        isSelected ? 'font-bold text-[#0891B2]' : 'text-[#64748B]'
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
        <section className="lx-card p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="lx-section-title truncate">
                Cost Estimation Basis (INR)
              </p>
              <p className="text-[12px] text-[#475569] mt-0.5 truncate">
                Cylinder: <strong className="font-mono-tech text-[#0B1526]">₹{pricing.cylinderPriceInr}</strong> /{' '}
                <span className="font-mono-tech">{pricing.ratedFillKg} kg</span> (Est.{' '}
                <span className="font-mono-tech">₹{pricing.perKgInr}/kg</span>)
              </p>
            </div>
            {editingPrice ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="number"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="lx-input !w-20 !min-h-[38px] !px-2.5 font-mono-tech text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={handleSavePrice}
                  aria-label="Save cylinder price"
                  className="lx-btn-primary w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Check size={15} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEditingPrice(true)}
                className="lx-btn-secondary px-3.5 min-h-[38px] text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Edit3 size={13} className="text-[#0891B2]" />
                <span>Edit</span>
              </button>
            )}
          </div>
        </section>

        {/* Sequenced Confirmed ON/OFF Sessions */}
        <section className="lx-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="lx-section-title flex items-center gap-1.5 min-w-0">
              <Clock size={16} className="text-[#0891B2] shrink-0" />
              <span className="truncate">Confirmed ON/OFF Sessions</span>
            </h2>
            <span className="font-mono-tech text-[10px] font-bold text-[#64748B] shrink-0">
              {sessions.length} recent
            </span>
          </div>

          <div className="space-y-2.5">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="lx-card-inset p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Calendar size={12} className="text-[#0891B2] shrink-0" />
                    <span className="font-mono-tech text-[11px] font-bold text-[#0B1526] shrink-0">
                      {s.date}
                    </span>
                    <span className="font-mono-tech text-[10px] text-[#64748B] truncate">
                      • {s.startTime} – {s.endTime}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#475569] mt-0.5 truncate">
                    Duration: <span className="font-mono-tech font-semibold">{s.durationMinutes} min</span> • Valve ON/OFF Confirmed
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono-tech text-xs font-bold text-[#0B1526]">
                    {s.estimatedConsumedKg} kg
                  </p>
                  <p className="font-mono-tech text-[10px] font-semibold text-[#059669]">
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
