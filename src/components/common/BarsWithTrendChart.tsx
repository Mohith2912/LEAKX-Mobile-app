import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';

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
  heightClass = 'h-40',
  activeSummaryTitle,
  allowModeToggle = true,
}) => {
  const [hoveredId, setHoveredId] = useState<string | number | null>(null);
  const [isExpandedDataOpen, setIsExpandedDataOpen] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'both' | 'bars' | 'trend'>('both');

  if (!points || points.length === 0) {
    return (
      <div className="py-6 text-center font-body text-xs text-[#091220]/70">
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

  const periodLabel =
    hoveredId !== null
      ? activePoint.label
      : activeSummaryTitle || activePoint.label;

  return (
    <div className="space-y-3" onMouseLeave={() => setHoveredId(null)}>
      {/* Editorial Metric Header */}
      <div className="pt-0.5 pb-2.5 border-b border-[#091220]/10 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
            <span className="font-display font-mono-tech text-[26px] font-bold text-[#091220] tracking-tight leading-none">
              {activePoint.unitLabel}
            </span>
            <span
              className={`font-body font-mono-tech text-[11.5px] font-bold whitespace-nowrap ${
                deltaPct > 0 ? 'text-[#091220]/75' : 'text-[#0891B2]'
              }`}
            >
              {deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`} vs avg
            </span>
          </div>

          {allowModeToggle && (
            <div className="flex items-center bg-[#F2F5F8] border border-[#091220]/12 p-0.5 rounded-lg shrink-0">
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
                  className={`font-display px-2.5 py-1 rounded-[6px] text-[10.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    viewMode === m.id
                      ? 'bg-white text-[#091220] border border-[#091220]/14 shadow-[0_1px_1px_rgba(8,17,30,0.05)]'
                      : 'text-[#091220]/65 border border-transparent hover:text-[#091220]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <p className="font-body text-[12px] text-[#091220]/70 font-normal leading-snug">
          {periodLabel}
          {activePoint.secondaryLabel ? ` | ${activePoint.secondaryLabel}` : ''}
        </p>
      </div>

      {/* Editorial Plot Area with Crisp Hairline Rules */}
      <div className="relative pt-6 pb-1">
        <div className="flex gap-2.5">
          {/* Y-Axis Scale */}
          <div
            className={`font-mono-tech flex flex-col justify-between text-[10.5px] text-[#091220]/68 pb-6 shrink-0 text-right leading-none ${heightClass}`}
          >
            <span>{maxVal}{unitSuffix}</span>
            <span>{midVal}{unitSuffix}</span>
            <span>0{unitSuffix}</span>
          </div>

          {/* Interactive Plot Area */}
          <div className="flex-1 min-w-0 relative">
            <div className={`relative w-full ${heightClass} pb-6`}>
              {/* Crisp Horizontal Rules */}
              <div className="absolute inset-x-0 top-1 bottom-6 flex flex-col justify-between pointer-events-none">
                <div className="border-b border-[#091220]/10 w-full" />
                <div className="border-b border-[#091220]/10 w-full" />
                <div className="border-b border-[#091220]/25 w-full" />
              </div>

              {/* Hover Cursor Hairline & Editorial Readout Tag */}
              {hoveredId !== null && (
                <>
                  <div
                    className="absolute top-1 bottom-6 w-px bg-[#0891B2]/45 pointer-events-none z-10"
                    style={{ left: `${((activeIdx + 0.5) / n) * 100}%` }}
                  />
                  <div
                    className="font-mono-tech absolute -top-5 -translate-x-1/2 bg-white text-[#091220] px-2 py-0.5 rounded-[4px] border border-[#091220]/22 shadow-[0_2px_6px_-2px_rgba(8,17,30,0.12)] pointer-events-none z-40 whitespace-nowrap text-[10.5px] font-bold"
                    style={{
                      left: `${Math.min(Math.max(((activeIdx + 0.5) / n) * 100, 16), 84)}%`,
                    }}
                  >
                    {activePoint.label} | {activePoint.unitLabel}
                  </div>
                </>
              )}

              {/* Interactive Bar Columns */}
              <div className="relative z-10 w-full h-full flex items-end justify-between pt-1">
                {points.map((pt) => {
                  const pct = Math.max(8, Math.min(100, Math.round((pt.value / maxVal) * 100)));
                  const isActive = pt.id === activePoint.id;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onMouseEnter={() => setHoveredId(pt.id)}
                      onFocus={() => setHoveredId(pt.id)}
                      onBlur={() => setHoveredId(null)}
                      onClick={() => handleBarClick(pt.id)}
                      aria-label={`${pt.label}: ${pt.unitLabel}`}
                      className="flex-1 min-w-0 h-full flex flex-col items-center justify-end cursor-pointer group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0891B2] px-[1.5px]"
                    >
                      <div className="w-full flex-1 flex items-end justify-center">
                        {showBars && (
                          <div
                            className={`w-full max-w-[14px] rounded-t-[2px] transition-colors duration-150 ${
                              isActive
                                ? 'bg-[#0891B2]'
                                : 'bg-[#091220]/16 group-hover:bg-[#0891B2]/50'
                            }`}
                            style={{ height: `${pct}%` }}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Clean Razor-Sharp Trend Line */}
              {showLine && coords.length >= 2 && (
                <svg
                  viewBox="0 0 1000 100"
                  preserveAspectRatio="none"
                  className="absolute inset-x-0 top-1 bottom-6 w-full h-[calc(100%-1.75rem)] pointer-events-none z-20 overflow-visible"
                >
                  <defs>
                    <linearGradient id="lxTrendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0891B2" stopOpacity={showBars ? 0.06 : 0.14} />
                      <stop offset="100%" stopColor="#0891B2" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={areaPath} fill="url(#lxTrendFill)" />
                  <path
                    d={trendPath}
                    fill="none"
                    stroke="#091220"
                    strokeWidth="1.6"
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}

              {/* Crisp Minimal Trend Nodes */}
              {showLine && (
                <div className="absolute inset-x-0 top-1 bottom-6 z-30 pointer-events-none">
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
                            ? 'w-2.5 h-2.5 bg-[#0891B2] ring-2 ring-white'
                            : 'w-1.5 h-1.5 bg-white border-[1.25px] border-[#091220]'
                        }`}
                      />
                    );
                  })}
                </div>
              )}

              {/* Non-Colliding Serif X-Axis Labels */}
              <div className="absolute inset-x-0 bottom-0 h-5 pointer-events-none">
                {points.map((pt, idx) => {
                  const isActive = pt.id === activePoint.id;
                  const nearActive = n >= 10 && !isActive && Math.abs(idx - activeIdx) <= 1;
                  const showTick =
                    !nearActive && (n <= 8 || idx === 0 || idx === n - 1 || idx % (n >= 12 ? 2 : 1) === 0 || isActive);
                  if (!showTick) return null;
                  return (
                    <span
                      key={pt.id}
                      style={{ left: `${((idx + 0.5) / n) * 100}%` }}
                      className={`font-mono-tech absolute bottom-0.5 -translate-x-1/2 whitespace-nowrap leading-none ${
                        n >= 12 ? 'text-[9.5px]' : 'text-[10.5px]'
                      } ${isActive ? 'font-bold text-[#091220]' : 'font-normal text-[#091220]/65'}`}
                    >
                      {pt.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Drilldown Row */}
      {isExpandedDataOpen && onOpenDetail && (
        <div className="pt-2.5 border-t border-[#091220]/12 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-body text-[12px] font-bold text-[#091220] truncate">
              {activePoint.detailHint || `${activePoint.label} | ${activePoint.unitLabel}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenDetail(activePoint.id)}
            className="font-display text-[12px] font-bold text-[#0891B2] hover:opacity-80 inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap py-1"
          >
            <span>{openDetailLabel ? openDetailLabel(activePoint) : `View ${activePoint.label}`}</span>
            <ArrowRight size={13} strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  );
};
