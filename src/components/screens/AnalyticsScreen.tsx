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
  X,
  ShieldCheck,
  Gauge,
  ChevronRight,
} from 'lucide-react';
import { GasSession, Screen } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { BarsWithTrendChart } from '../common/BarsWithTrendChart';
import { SculptedSignalEmblem } from '../common/BrandIcons';

const FALLBACK_WEEKLY = [
  { label: 'Mon', consumedKg: 0.34, estimatedCostInr: 21.6, sessionsCount: 2 },
  { label: 'Tue', consumedKg: 0.41, estimatedCostInr: 26.1, sessionsCount: 3 },
  { label: 'Wed', consumedKg: 0.29, estimatedCostInr: 18.4, sessionsCount: 2 },
  { label: 'Thu', consumedKg: 0.46, estimatedCostInr: 29.3, sessionsCount: 3 },
  { label: 'Fri', consumedKg: 0.38, estimatedCostInr: 24.2, sessionsCount: 2 },
  { label: 'Sat', consumedKg: 0.52, estimatedCostInr: 33.1, sessionsCount: 4 },
  { label: 'Sun', consumedKg: 0.36, estimatedCostInr: 22.9, sessionsCount: 2 },
];

const FALLBACK_MONTHLY = [
  { month: 'Jan', consumedKg: 11.4, estimatedCostInr: 725, sessionsCount: 58 },
  { month: 'Feb', consumedKg: 10.2, estimatedCostInr: 649, sessionsCount: 52 },
  { month: 'Mar', consumedKg: 11.8, estimatedCostInr: 750, sessionsCount: 60 },
  { month: 'Apr', consumedKg: 10.9, estimatedCostInr: 693, sessionsCount: 55 },
  { month: 'May', consumedKg: 12.1, estimatedCostInr: 770, sessionsCount: 62 },
  { month: 'Jun', consumedKg: 11.0, estimatedCostInr: 700, sessionsCount: 56 },
  { month: 'Jul', consumedKg: 10.6, estimatedCostInr: 674, sessionsCount: 54 },
  { month: 'Aug', consumedKg: 11.5, estimatedCostInr: 731, sessionsCount: 58 },
  { month: 'Sep', consumedKg: 10.8, estimatedCostInr: 687, sessionsCount: 54 },
  { month: 'Oct', consumedKg: 12.4, estimatedCostInr: 789, sessionsCount: 63 },
  { month: 'Nov', consumedKg: 11.7, estimatedCostInr: 744, sessionsCount: 59 },
  { month: 'Dec', consumedKg: 10.41, estimatedCostInr: 662, sessionsCount: 58 },
];

const FALLBACK_YEARLY = [
  { year: '2024', consumedKg: 132.5, estimatedCostInr: 8427 },
  { year: '2025', consumedKg: 138.2, estimatedCostInr: 8790 },
  { year: '2026 YTD', consumedKg: 134.81, estimatedCostInr: 8574 },
];

interface AnalyticsScreenProps {
  onBack?: () => void;
  onNavigate?: (screen: Screen) => void;
}

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ onBack, onNavigate }) => {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [loading, setLoading] = useState(true);
  const [pricing, setPricing] = useState({ cylinderPriceInr: 903, ratedFillKg: 14.2, perKgInr: 63.59 });
  const [editingPrice, setEditingPrice] = useState(false);
  const [priceInput, setPriceInput] = useState('903');
  const [weeklySeries, setWeeklySeries] = useState(FALLBACK_WEEKLY);
  const [monthlySeries, setMonthlySeries] = useState(FALLBACK_MONTHLY);
  const [yearlySeries, setYearlySeries] = useState(FALLBACK_YEARLY);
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
    <div className="lx-page flex-1 w-full h-full min-h-0 flex flex-col select-none overflow-y-auto overscroll-contain pb-24 no-scrollbar">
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
                setSelectedIndex(
                  tab === 'weekly'
                    ? Math.max(0, weeklySeries.length - 1)
                    : tab === 'monthly'
                      ? Math.max(0, monthlySeries.length - 1)
                      : Math.max(0, yearlySeries.length - 1)
                );
              }}
              className={`flex-1 min-w-0 min-h-[36px] px-2 text-xs font-display font-bold rounded-xl transition-all cursor-pointer capitalize truncate ${
                timeframe === tab
                  ? 'bg-white text-[#08111E] shadow-sm'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </UnifiedHeader>

      <div className="px-4 pt-4 space-y-4">
        {/* Top KPI Cards + Reserve Strip */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-3">
            <div className="lx-card p-3.5 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="lx-label truncate">Month Used</span>
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs text-emerald-600 flex items-center justify-center shrink-0">
                  <Flame size={15} />
                </span>
              </div>
              <p className="font-mono-tech text-xl font-bold text-[#091220] truncate">
                {summary.totalConsumedThisMonthKg} kg
              </p>
              <p className="text-[11px] text-[#091220]/70 mt-0.5 truncate">
                Avg <span className="font-mono-tech font-semibold text-[#091220]">{summary.avgDailyKg}</span> kg/day •{' '}
                <span className="font-mono-tech font-semibold text-[#091220]">{summary.totalSessionsThisMonth}</span> sessions
              </p>
            </div>

            <div className="lx-card p-3.5 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="lx-label truncate">Est. Cost</span>
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs text-amber-600 flex items-center justify-center shrink-0">
                  <IndianRupee size={15} />
                </span>
              </div>
              <p className="font-mono-tech text-xl font-bold text-[#091220] truncate">
                ₹{summary.totalEstimatedCostThisMonthInr}
              </p>
              <p className="text-[11px] text-[#0891B2] font-semibold mt-0.5 truncate">
                Est. @ <span className="font-mono-tech">₹{pricing.perKgInr}/kg</span>
              </p>
            </div>
          </div>

          <div className="lx-card-inset px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="lx-label">Tank Reserve</p>
              <p className="font-mono-tech text-xs font-bold text-[#091220] truncate">
                {summary.remainingKg} kg ({summary.remainingPercent}%) left
              </p>
            </div>
            <span className="font-mono-tech text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#0891B2]/12 text-[#0891B2] shrink-0">
              ~{summary.estimatedRemainingDays ?? 25} days left
            </span>
          </div>
        </div>

        {/* Interactive Sequenced Chart Card (Analytics 16: Bars with Trend Line) */}
        <section className="lx-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h2 className="lx-section-title flex items-center gap-1.5 min-w-0">
                <TrendingUp size={16} className="text-emerald-600 shrink-0" />
                <span className="truncate">
                  {timeframe === 'weekly'
                    ? 'Weekly Sequenced Usage'
                    : timeframe === 'monthly'
                      ? 'Jan – Dec Monthly History'
                      : 'Annual Comparison'}
                </span>
              </h2>
              <p className="text-[12px] text-[#091220] mt-0.5 truncate">
                Bars with trend line • Tap any bar to inspect kg &amp; INR
              </p>
            </div>
          </div>

          <BarsWithTrendChart
            points={activeDataList.map((pt, idx) => ({
              id: idx,
              label: pt.label,
              value: pt.kg,
              unitLabel: `${pt.kg} kg`,
              secondaryLabel: `Est. ₹${pt.cost}`,
              detailHint: `${pt.extra} · ${pt.kg} kg · Est. ₹${pt.cost}`,
            }))}
            selectedId={safeIdx}
            onSelect={(id) => setSelectedIndex(Number(id))}
            onOpenDetail={(id) => {
              setSelectedIndex(Number(id));
              if (!onNavigate) return;
              if (timeframe === 'yearly') {
                onNavigate('reports');
              } else {
                onNavigate('usage-monthly-breakdown');
              }
            }}
            openDetailLabel={(pt) =>
              timeframe === 'yearly' ? `Open ${pt.label} Reports` : `Open ${pt.label} Breakdown`
            }
            showTrendLine={true}
            unitSuffix="kg"
            heightClass="h-40"
            activeSummaryTitle={
              selectedPoint
                ? `${selectedPoint.label} • ${selectedPoint.extra}`
                : undefined
            }
          />
        </section>

        {/* Figma 03a-c Consumption Forecast Dual-Series Card & Efficiency Score */}
        {(() => {
          const avgAnnualKg = monthlySeries.length
            ? monthlySeries.reduce((s, m) => s + m.consumedKg, 0) / monthlySeries.length
            : 11.2;
          const consistencyScore = Math.max(60, Math.min(98, Math.round(96 - Math.abs(summary.totalConsumedThisMonthKg - avgAnnualKg) * 5)));
          const daysLeft = summary.estimatedRemainingDays ?? 25;
          const efficiencyScore = Math.min(99, Math.round(consistencyScore * 0.6 + Math.min(40, daysLeft * 1.4)));
          const spikeCount = weeklySeries.filter((w) => w.consumedKg > summary.avgDailyKg * 1.35).length;

          return (
            <div className="space-y-4">
              {/* Consumption Forecast (Actual vs Projected dotted) */}
              <section className="lx-card p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-xs flex items-center justify-center shrink-0">
                      <SculptedSignalEmblem className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="lx-label">Depletion Horizon</p>
                      <h2 className="lx-section-title truncate">Consumption Forecast</h2>
                    </div>
                  </div>
                  <span className="font-mono-tech text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#08111E] text-white shrink-0">
                    Est. {daysLeft}d Empty
                  </span>
                </div>

                <div className="lx-card-inset p-3 space-y-2">
                  {(() => {
                    const pctRemaining = Math.max(0, Math.min(100, summary.remainingPercent));
                    const todayY = Math.round(14 + (1 - pctRemaining / 100) * 52);
                    const startY = 14;
                    const midCtrlY = Math.round((startY + todayY) / 2);
                    return (
                      <svg className="w-full h-24 overflow-visible" viewBox="0 0 280 76" fill="none">
                        <line x1="0" y1="68" x2="280" y2="68" stroke="rgba(9,18,32,0.10)" strokeWidth="1" />
                        <line x1="140" y1="6" x2="140" y2="68" stroke="#0891B2" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.45" />
                        <path
                          d={`M 8 ${startY} C 52 ${startY}, 96 ${midCtrlY}, 140 ${todayY}`}
                          stroke="#0891B2"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <path
                          d={`M 140 ${todayY} C 186 ${Math.round((todayY + 67) / 2)}, 232 ${Math.round((todayY + 67) / 2 + 4)}, 272 67`}
                          stroke="#0891B2"
                          strokeWidth="2.2"
                          strokeDasharray="5 4"
                          strokeLinecap="round"
                        />
                        <circle cx="140" cy={todayY} r="4.5" fill="#08111E" stroke="#0891B2" strokeWidth="2" />
                        <circle cx="272" cy="67" r="4" fill="#FFFFFF" stroke="#0891B2" strokeWidth="2" />
                      </svg>
                    );
                  })()}
                  <div className="flex items-center justify-between text-[10px] font-mono-tech text-[#091220]/70 pt-1">
                    <span>Start ({pricing.ratedFillKg} kg)</span>
                    <span className="font-bold text-[#0891B2]">Today ({summary.remainingKg} kg)</span>
                    <span>Empty (+{daysLeft}d)</span>
                  </div>
                </div>
              </section>

              {/* Forecast & Efficiency 3-Row Card */}
              <section className="lx-card p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="lx-section-title flex items-center gap-1.5">
                    <Gauge size={16} className="text-[#0891B2] shrink-0" />
                    <span>Forecast &amp; Efficiency</span>
                  </h2>
                  <span className="font-mono-tech text-xs font-black px-2.5 py-0.5 rounded-full bg-[#0891B2]/12 text-[#0891B2] whitespace-nowrap shrink-0">
                    {efficiencyScore} / 100
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="lx-card-inset p-3 flex items-center justify-between gap-2">
                    <span className="font-medium text-[#091220]">Predicted Refill Window</span>
                    <span className="font-mono-tech font-bold text-[#0891B2]">~{daysLeft} days</span>
                  </div>

                  <div className="lx-card-inset p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#091220]">Month vs Annual Baseline</span>
                      <span className="font-mono-tech font-bold text-[#091220]">
                        {summary.totalConsumedThisMonthKg} / {avgAnnualKg.toFixed(1)} kg
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#091220]/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0891B2]"
                        style={{ width: `${Math.min(100, Math.round((summary.totalConsumedThisMonthKg / Math.max(1, avgAnnualKg)) * 80))}%` }}
                      />
                    </div>
                  </div>

                  <div className="lx-card-inset p-3 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-medium text-[#091220]">
                      <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                      <span>Outlier &amp; Safety Check</span>
                    </span>
                    <span className="font-mono-tech font-bold text-[#0891B2]">
                      {spikeCount > 0 ? `${spikeCount} peak day${spikeCount > 1 ? 's' : ''}` : 'Steady Burn'}
                    </span>
                  </div>
                </div>
              </section>
            </div>
          );
        })()}

        {/* Configurable Cylinder Price Basis (INR) */}
        <section className="lx-card p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="lx-section-title truncate">
                Cost Estimation Basis (INR)
              </p>
              <p className="text-[12px] text-[#091220]/75 mt-0.5 truncate">
                Cylinder: <strong className="font-mono-tech text-[#091220]">₹{pricing.cylinderPriceInr}</strong> /{' '}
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
                <button
                  type="button"
                  onClick={() => {
                    setPriceInput(String(pricing.cylinderPriceInr));
                    setEditingPrice(false);
                  }}
                  aria-label="Cancel price edit"
                  className="lx-btn-secondary w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X size={15} />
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
            <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] shrink-0">
              {sessions.length} recent
            </span>
          </div>

          <div className="space-y-2.5">
            {sessions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate?.('session-detail')}
                className="lx-card-inset w-full p-3 flex items-center justify-between gap-2 text-left cursor-pointer hover:border-[#0891B2]/40 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Calendar size={12} className="text-[#0891B2] shrink-0" />
                    <span className="font-mono-tech text-[11px] font-bold text-[#091220] shrink-0">
                      {s.date}
                    </span>
                    <span className="font-mono-tech text-[10px] text-[#091220]/70 truncate">
                      • {s.startTime} – {s.endTime}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#091220]/75 mt-0.5 truncate">
                    Duration: <span className="font-mono-tech font-semibold text-[#091220]">{s.durationMinutes} min</span> • Valve ON/OFF Confirmed
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <p className="font-mono-tech text-xs font-bold text-[#091220]">
                      {s.estimatedConsumedKg} kg
                    </p>
                    <p className="font-mono-tech text-[10px] font-semibold text-[#0891B2]">
                      Est. ₹{s.estimatedCostInr}
                    </p>
                  </div>
                  <ChevronRight size={14} className="text-[#091220]/65 shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
