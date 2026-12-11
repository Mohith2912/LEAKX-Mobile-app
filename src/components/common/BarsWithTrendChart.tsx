import React, { useState } from 'react';
import { ArrowRight, BarChart3, TrendingUp } from 'lucide-react';

export interface BarTrendPoint {
  id: string | number;
  label: string;
  value: number;
  unitLabel: string;
  secondaryLabel?: string;
  detailHint?: string;
}

interface BarsWithTrendChartProps {
  points: BarTrendPoint[];
  selectedId: string | number;
  onSelect: (id: string | number) => void;
  onOpenDetail?: (id: string | number) => void;
  openDetailLabel?: (point: BarTrendPoint) => string;
  showTrendLine?: boolean;
  unitSuffix?: string;
  maxScaleOverride?: number;
  heightClass?: string;
  activeSummaryTitle?: string;
  allowModeToggle?: boolean;
}

export const BarsWithTrendChart: React.FC<BarsWithTrendChartProps> = ({
  points,
  selectedId,
  onSelect,
  onOpenDetail,
  openDetailLabel,
  showTrendLine = true,
  unitSuffix = 'g',
  maxScaleOverride,
  heightClass = 'h-44',
  activeSummaryTitle,
  allowModeToggle = true,
}) => {
  const [hoveredId, setHoveredId] = useState<string | number | null>(null);
  const [isExpandedDataOpen, setIsExpandedDataOpen] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'both' | 'bars' | 'trend'>('both');

  if (!points || points.length === 0) {
    return (
      <div className="lx-card-inset p-6 text-center text-xs text-[#64748B]">
        No usage data available.
      </div>
    );
  }

  const rawMax = Math.max(...points.map((p) => p.value), 1);
  const maxVal = maxScaleOverride || Math.ceil(rawMax * 1.15);
  const midVal = Math.round(maxVal / 2);
  const avgVal = points.reduce((s, p) => s + p.value, 0) / points.length;

  const activeId = hoveredId !== null ? hoveredId : selectedId;
  const activePoint = points.find((p) => p.id === activeId) || points[0];
  const activeIdx = Math.max(0, points.findIndex((p) => p.id === activePoint.id));

  const deltaPct = avgVal > 0 ? Math.round(((activePoint.value - avgVal) / avgVal) * 100) : 0;
  const showBars = viewMode === 'both' || viewMode === 'bars';
  const showLine = showTrendLine && (viewMode === 'both' || viewMode === 'trend');

  const n = points.length;
  const coords = points.map((pt, i) => {
    const x = ((i + 0.5) / n) * 1000;
    const pct = Math.min(1, Math.max(0.06, pt.value / maxVal));
    const y = 94 - pct * 82;
    return { x, y, id: pt.id };
  });

  let trendPath = '';
  let areaPath = '';
  if (coords.length >= 2) {
    trendPath = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i];
      const p1 = coords[i + 1];
      const cx1 = p0.x + (p1.x - p0.x) * 0.45;
      const cx2 = p1.x - (p1.x - p0.x) * 0.45;
      trendPath += ` C ${cx1} ${p0.y}, ${cx2} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    areaPath = `${trendPath} L ${coords[coords.length - 1].x} 96 L ${coords[0].x} 96 Z`;
  }

  const handleBarClick = (ptId: string | number) => {
    if (ptId === selectedId && isExpandedDataOpen && onOpenDetail) {
      onOpenDetail(ptId);
      return;
    }
    onSelect(ptId);
    setIsExpandedDataOpen((prev) => (ptId === selectedId ? !prev : true));
  };

  return (
    <div className="space-y-3" onMouseLeave={() => setHoveredId(null)}>
      {/* Top Interactive Bar: Row 1 (Title + Mode Toggle) & Row 2 (Metrics Strip — zero overlap) */}
      <div className="px-3.5 py-3 rounded-2xl bg-[#08111E] text-white shadow-sm space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="w-2 h-2 rounded-full bg-[#22D3EE] shrink-0 animate-pulse" />
            <span className="font-display text-xs font-semibold text-cyan-200 truncate">
              {hoveredId !== null
                ? `Pointing: ${activePoint.label}`
                : activeSummaryTitle || `Selected: ${activePoint.label}`}
            </span>
          </div>

          {allowModeToggle && (
            <div className="flex items-center gap-0.5 bg-white/10 p-0.5 rounded-full shrink-0">
              {(
                [
                  { id: 'both', label: 'Both' },
                  { id: 'bars', label: 'Bars' },
                  { id: 'trend', label: 'Trend' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setViewMode(m.id)}
                  className={`px-2 py-1 rounded-full font-display text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    viewMode === m.id
                      ? 'bg-[#0891B2] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-white/10">
          <span className="font-mono-tech text-sm font-bold text-white whitespace-nowrap">
            {activePoint.unitLabel}
          </span>
          {activePoint.secondaryLabel && (
            <span className="font-mono-tech text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/10 text-cyan-200 whitespace-nowrap">
              {activePoint.secondaryLabel}
            </span>
          )}
          <span
            className={`font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
              deltaPct > 0
                ? 'bg-amber-400/20 text-amber-200'
                : 'bg-emerald-400/20 text-emerald-200'
            }`}
          >
            {deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`} vs avg
          </span>
        </div>
      </div>

      {/* Main Plot Canvas */}
      <div className="lx-card-inset p-3 relative overflow-hidden">
        <div className="flex gap-2">
          {/* Y-Axis Scale */}
          <div
            className={`flex flex-col justify-between text-[9px] font-mono-tech text-[#64748B] pt-7 pb-6 shrink-0 ${heightClass}`}
          >
            <span>{maxVal}{unitSuffix}</span>
            <span>{midVal}{unitSuffix}</span>
            <span>0{unitSuffix}</span>
          </div>

          {/* Interactive Plot Area */}
          <div className="flex-1 min-w-0 relative">
            <div className={`relative w-full ${heightClass} pt-7 pb-6`}>
              {/* Horizontal Dashed Gridlines */}
              <div className="absolute inset-x-0 top-7 bottom-6 flex flex-col justify-between pointer-events-none">
                <div className="border-b border-dashed border-slate-300/70 w-full" />
                <div className="border-b border-dashed border-slate-300/70 w-full" />
                <div className="border-b border-slate-300 w-full" />
              </div>

              {/* Floating Cursor Guideline + Hover Callout (contained cleanly inside pt-7 headroom) */}
              {hoveredId !== null && (
                <>
                  <div
                    className="absolute top-7 bottom-6 w-px border-l border-dashed border-[#0891B2]/75 pointer-events-none z-10 transition-all duration-100"
                    style={{ left: `${((activeIdx + 0.5) / n) * 100}%` }}
                  />
                  <div
                    className="absolute top-0 -translate-x-1/2 bg-[#08111E] text-white px-2.5 py-0.5 rounded-full shadow-md border border-cyan-400/35 pointer-events-none z-40 whitespace-nowrap flex items-center gap-1.5"
                    style={{
                      left: `${Math.min(Math.max(((activeIdx + 0.5) / n) * 100, 18), 82)}%`,
                    }}
                  >
                    <span className="font-display text-[9px] text-cyan-200 font-bold">
                      {activePoint.label}
                    </span>
                    <span className="text-white/40 text-[9px]">•</span>
                    <span className="font-mono-tech text-[10px] font-bold text-white">
                      {activePoint.unitLabel}
                    </span>
                  </div>
                </>
              )}

              {/* Interactive Bar Hit Columns */}
              <div className="relative z-10 w-full h-full flex items-end justify-between">
                {points.map((pt) => {
                  const pct = Math.max(8, Math.min(100, Math.round((pt.value / maxVal) * 100)));
                  const isActive = pt.id === activePoint.id;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onMouseEnter={() => setHoveredId(pt.id)}
                      onFocus={() => setHoveredId(pt.id)}
                      onClick={() => handleBarClick(pt.id)}
                      aria-label={`${pt.label}: ${pt.unitLabel}`}
                      className="flex-1 min-w-0 h-full flex flex-col items-center justify-end cursor-pointer group focus:outline-none px-[1px]"
                    >
                      <div className="w-full flex-1 flex items-end justify-center">
                        {showBars && (
                          <div
                            className={`w-full max-w-[16px] rounded-t-md transition-all duration-200 ${
                              isActive
                                ? 'bg-gradient-to-t from-[#08111E] via-[#0E7490] to-[#22D3EE] shadow-[0_0_12px_rgba(8,145,178,0.45)]'
                                : 'bg-[#CBD5E1]/90 group-hover:bg-[#67E8F9]'
                            }`}
                            style={{ height: `${pct}%` }}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Crisp Non-Distorted Trend Line + Soft Fill */}
              {showLine && coords.length >= 2 && (
                <svg
                  viewBox="0 0 1000 100"
                  preserveAspectRatio="none"
                  className="absolute inset-x-0 top-7 bottom-6 w-full h-[calc(100%-3.25rem)] pointer-events-none z-20 overflow-visible"
                >
                  <defs>
                    <linearGradient id="lxTrendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0891B2" stopOpacity={showBars ? 0.14 : 0.28} />
                      <stop offset="100%" stopColor="#0891B2" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={areaPath} fill="url(#lxTrendFill)" />
                  <path
                    d={trendPath}
                    fill="none"
                    stroke="#0891B2"
                    strokeWidth="2.2"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}

              {/* Crisp Non-Distorted Trend Dots */}
              {showLine && (
                <div className="absolute inset-x-0 top-7 bottom-6 z-30 pointer-events-none">
                  {coords.map((c, idx) => {
                    const isActive = points[idx].id === activePoint.id;
                    return (
                      <div
                        key={c.id}
                        style={{
                          left: `${(c.x / 1000) * 100}%`,
                          top: `${c.y}%`,
                        }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-150 ${
                          isActive
                            ? 'w-3 h-3 bg-[#08111E] border-2 border-[#22D3EE] shadow-md scale-110'
                            : 'w-2 h-2 bg-white border-[1.5px] border-[#0891B2]'
                        }`}
                      />
                    );
                  })}
                </div>
              )}

              {/* Non-Colliding, Non-Truncating X-Axis Tick Labels */}
              <div className="absolute inset-x-0 bottom-0 h-5 pointer-events-none">
                {points.map((pt, idx) => {
                  const isActive = pt.id === activePoint.id;
                  const nearActive = n > 12 && !isActive && Math.abs(idx - activeIdx) <= 1;
                  const showTick =
                    !nearActive && (n <= 12 || idx === 0 || idx === n - 1 || idx % 4 === 0 || isActive);
                  if (!showTick) return null;
                  return (
                    <span
                      key={pt.id}
                      style={{ left: `${((idx + 0.5) / n) * 100}%` }}
                      className={`absolute bottom-0.5 -translate-x-1/2 font-mono-tech whitespace-nowrap leading-none ${
                        n >= 12 ? 'text-[8.5px]' : 'text-[9.5px]'
                      } ${isActive ? 'font-bold text-[#0891B2]' : 'text-[#64748B]'}`}
                    >
                      {pt.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Toggling Period Data Card (reveals on bar click with explicit page redirect CTA) */}
        {isExpandedDataOpen && (
          <div className="mt-2 pt-2.5 border-t border-slate-300/70 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="font-display text-xs font-bold text-[#0B1526] truncate">
                {activePoint.label} Breakdown
              </p>
              <p className="text-[11px] text-[#475569] truncate">
                {activePoint.detailHint ||
                  `${activePoint.unitLabel}${activePoint.secondaryLabel ? ` • ${activePoint.secondaryLabel}` : ''} • ${deltaPct >= 0 ? `+${deltaPct}%` : `${deltaPct}%`} vs avg`}
              </p>
            </div>
            {onOpenDetail && (
              <button
                type="button"
                onClick={() => onOpenDetail(activePoint.id)}
                className="lx-btn-primary px-3 py-1.5 min-h-[36px] text-[11px] inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span>{openDetailLabel ? openDetailLabel(activePoint) : `Open ${activePoint.label}`}</span>
                <ArrowRight size={13} />
              </button>
            )}
          </div>
        )}

        {/* Legend Row */}
        <div className="flex items-center justify-between pt-2 mt-1 border-t border-slate-300/60 text-[10px] text-[#475569]">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <BarChart3 size={12} className="text-[#0891B2]" />
            Hover to preview · Tap to toggle
          </span>
          {onOpenDetail && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#08111E]">
              <TrendingUp size={12} className="text-[#0891B2]" />
              Tap again to open page
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
