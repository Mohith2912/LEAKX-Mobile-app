import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  TrendingUp,
  Target,
  Zap,
  IndianRupee,
} from 'lucide-react';
import { leakxApi } from '../../utils/leakxApi';

interface AnalyticsScreenProps {
  onBack?: () => void;
}

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ onBack }) => {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [pricing, setPricing] = useState({ cylinderPriceInr: 950, ratedFillKg: 14.2, perKgInr: 66.9 });
  const [sessionsCount, setSessionsCount] = useState<number>(0);

  useEffect(() => {
    leakxApi
      .getUsage()
      .then((res) => {
        if (res.pricing) setPricing(res.pricing);
        if (res.sessions) setSessionsCount(res.sessions.length);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex-1 w-full h-full bg-[#f4f7fc] text-slate-800 flex flex-col select-none overflow-y-auto pb-20 no-scrollbar">
      {/* Orange Gradient Top Header (Matching Frame 196, 197, 210) */}
      <div
        className="w-full text-white px-5 pt-3 pb-6 relative shrink-0 shadow-md"
        style={{
          background: 'linear-gradient(180deg, #ea580c 0%, #c2410c 100%)',
        }}
      >
        {/* Top Bar with circular white back button */}
        <div className="flex items-center space-x-3 mb-4 relative z-10">
          <button
            onClick={onBack}
            className="w-11 h-11 rounded-full bg-white text-slate-800 flex items-center justify-center shadow-md hover:bg-slate-100 transition-all cursor-pointer"
          >
            <ChevronLeft size={22} className="stroke-[2.5]" />
          </button>
          <h1 className="text-base font-bold text-white tracking-tight">
            Analytics
          </h1>
        </div>

        {/* Segmented Control Switcher (Weekly | Monthly | Yearly) */}
        <div className="bg-black/25 p-1 rounded-full flex justify-between items-center w-full relative z-10">
          {(['weekly', 'monthly', 'yearly'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setTimeframe(tab)}
              className={`flex-1 py-2 text-xs font-bold rounded-full transition-all cursor-pointer capitalize ${
                timeframe === tab
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Cards */}
      <div className="px-4 mt-4 relative z-20 space-y-4 pb-6">
        {/* Top Chart Card based on selected timeframe */}
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
          <h3 className="text-xs font-bold text-slate-900 mb-2">
            {timeframe === 'weekly' && 'Weekly Usage'}
            {timeframe === 'monthly' && 'Monthly Usage 2025'}
            {timeframe === 'yearly' && 'Yearly Comparison'}
          </h3>

          {/* 1. WEEKLY USAGE (Frame 197.png) */}
          {timeframe === 'weekly' && (
            <div className="relative pt-2 pb-1">
              {/* Y-axis Labels */}
              <div className="absolute left-0 top-1 bottom-5 flex flex-col justify-between text-[8px] text-slate-400 font-medium">
                <span>8</span>
                <span>6</span>
                <span>4</span>
                <span>2</span>
                <span>0</span>
              </div>

              {/* Horizontal Guide Lines */}
              <div className="absolute left-5 right-0 top-1 bottom-5 flex flex-col justify-between pointer-events-none">
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-100 w-full h-0" />
              </div>

              {/* Smooth Orange Spline Area Graph */}
              <div className="h-32 pl-5 pr-1 relative z-10">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 280 80" fill="none">
                  <defs>
                    <linearGradient id="weeklyOrangeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f97316" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Gradient Area */}
                  <path
                    d="M 10 50 Q 80 40, 100 40 T 190 44 T 270 34 L 270 78 L 10 78 Z"
                    fill="url(#weeklyOrangeGrad)"
                  />

                  {/* Curve Line */}
                  <path
                    d="M 10 50 Q 80 40, 100 40 T 190 44 T 270 34"
                    stroke="#ea580c"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </div>

              {/* X-axis Labels (W1, W2, W3, W4) */}
              <div className="flex justify-between pl-6 pr-2 text-[9px] text-slate-400 font-medium mt-1">
                <span>W1</span>
                <span>W2</span>
                <span>W3</span>
                <span>W4</span>
              </div>
            </div>
          )}

          {/* 2. MONTHLY USAGE 2025 (Frame 196.png) */}
          {timeframe === 'monthly' && (
            <div className="relative pt-2 pb-1">
              {/* Y-axis Labels */}
              <div className="absolute left-0 top-1 bottom-5 flex flex-col justify-between text-[8px] text-slate-400 font-medium">
                <span>20</span>
                <span>15</span>
                <span>10</span>
                <span>5</span>
                <span>0</span>
              </div>

              {/* Horizontal Guide Lines */}
              <div className="absolute left-5 right-0 top-1 bottom-5 flex flex-col justify-between pointer-events-none">
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-100 w-full h-0" />
              </div>

              {/* Smooth Orange Spline Area Graph */}
              <div className="h-32 pl-5 pr-1 relative z-10">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 280 80" fill="none">
                  <defs>
                    <linearGradient id="monthlyOrangeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f97316" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Gradient Area */}
                  <path
                    d="M 10 30 Q 40 40, 60 42 T 110 30 T 150 14 T 200 32 T 250 42 T 270 28 L 270 78 L 10 78 Z"
                    fill="url(#monthlyOrangeGrad)"
                  />

                  {/* Curve Line */}
                  <path
                    d="M 10 30 Q 40 40, 60 42 T 110 30 T 150 14 T 200 32 T 250 42 T 270 28"
                    stroke="#ea580c"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </div>

              {/* X-axis Labels (Jan - Dec) */}
              <div className="flex justify-between pl-5 pr-1 text-[8px] text-slate-400 font-medium mt-1">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun</span>
                <span>Jul</span>
                <span>Aug</span>
                <span>Sep</span>
                <span>Oct</span>
                <span>Dec</span>
              </div>
            </div>
          )}

          {/* 3. YEARLY COMPARISON (Frame 210.png) */}
          {timeframe === 'yearly' && (
            <div className="relative pt-4 pb-1">
              {/* Y-axis Labels */}
              <div className="absolute left-0 top-6 bottom-7 flex flex-col justify-between text-[9px] text-slate-400 font-semibold select-none">
                <span>180</span>
                <span>135</span>
                <span>90</span>
                <span>45</span>
                <span>0</span>
              </div>

              {/* Horizontal Guide Lines */}
              <div className="absolute left-7 right-0 top-6 bottom-7 flex flex-col justify-between pointer-events-none">
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-100 border-dashed w-full h-0" />
                <div className="border-b border-slate-200 w-full h-0" />
              </div>

              {/* 4 Bold Solid Orange Gradient Bars */}
              <div className="h-40 pl-8 pr-2 flex items-end justify-between gap-3 relative z-10">
                {[
                  { year: '2022', val: '138 kg', pct: 76.7, growth: '+12%' },
                  { year: '2023', val: '152 kg', pct: 84.4, growth: '+10.1%' },
                  { year: '2024', val: '164 kg', pct: 91.1, growth: '+7.9%' },
                  { year: '2025', val: '175.3 kg', pct: 97.4, growth: '+6.9%', isCurrent: true },
                ].map((item) => (
                  <div
                    key={item.year}
                    className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
                  >
                    {/* Top Value Tag */}
                    <span className="text-[9px] font-bold text-orange-600 mb-1 font-mono group-hover:scale-110 transition-transform">
                      {item.val}
                    </span>

                    {/* Bar Container - flex-1 with items-end ensures percentage height works */}
                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        className={`w-full max-w-[46px] rounded-t-xl transition-all duration-300 shadow-sm group-hover:brightness-110 ${
                          item.isCurrent
                            ? 'bg-gradient-to-t from-[#ea580c] via-[#f97316] to-[#fb923c] ring-2 ring-orange-300'
                            : 'bg-gradient-to-t from-[#ea580c] to-[#f97316]'
                        }`}
                        style={{ height: `${item.pct}%`, minHeight: '12px' }}
                      />
                    </div>

                    {/* X-axis Year Label */}
                    <span
                      className={`text-[10px] font-bold mt-2 ${
                        item.isCurrent ? 'text-orange-600 font-black' : 'text-slate-500'
                      }`}
                    >
                      {item.year}
                    </span>
                  </div>
                ))}
              </div>

              {/* Yearly stat pill indicator */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 px-1">
                <span>Peak annual usage: <strong className="text-slate-800">2025 (175.3 kg)</strong></span>
                <span className="text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md text-[10px]">
                  +6.9% YoY
                </span>
              </div>
            </div>
          )}
        </div>

        {/* AI Forecast Chart Card (Matching Frame 196, 197, 210) */}
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center">
              <TrendingUp size={14} className="stroke-[2.5]" />
            </div>
            <h3 className="text-xs font-bold text-slate-900">AI Forecast</h3>
          </div>

          <div className="relative pt-2 pb-1">
            {/* Y-axis Labels */}
            <div className="absolute left-0 top-1 bottom-5 flex flex-col justify-between text-[8px] text-slate-400 font-medium">
              <span>20</span>
              <span>16</span>
              <span>13</span>
              <span>10</span>
            </div>

            {/* Horizontal Guide Lines */}
            <div className="absolute left-5 right-0 top-1 bottom-5 flex flex-col justify-between pointer-events-none">
              <div className="border-b border-slate-100 border-dashed w-full h-0" />
              <div className="border-b border-slate-100 border-dashed w-full h-0" />
              <div className="border-b border-slate-100 border-dashed w-full h-0" />
              <div className="border-b border-slate-100 border-dashed w-full h-0" />
            </div>

            {/* AI Forecast Graph */}
            <div className="h-28 pl-5 pr-1 relative z-10 flex items-center">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 280 80" fill="none">
                {/* Solid Teal Actual Line */}
                <path
                  d="M 15 45 L 55 52 L 95 58 L 135 48 L 175 32 L 210 28"
                  stroke="#00878a"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Dashed Orange Forecast Line */}
                <path
                  d="M 15 45 L 55 52 L 95 58 L 135 48 L 175 32 L 210 28"
                  stroke="#ea580c"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />

                {/* Node Points */}
                {[
                  { x: 15, y: 45 },
                  { x: 55, y: 52 },
                  { x: 95, y: 58 },
                  { x: 135, y: 48 },
                  { x: 175, y: 32 },
                  { x: 210, y: 28 },
                ].map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r="4"
                    fill="#00E676"
                    stroke="#ea580c"
                    strokeWidth="2"
                  />
                ))}
              </svg>
            </div>

            {/* X-axis Labels (Jan - Aug) */}
            <div className="flex justify-between pl-5 pr-1 text-[8px] text-slate-400 font-medium mt-1">
              <span>Jan</span>
              <span>Feb</span>
              <span>Mar</span>
              <span>Apr</span>
              <span>May</span>
              <span>Jun</span>
              <span>Jul</span>
              <span>Aug</span>
            </div>

            {/* Legend */}
            <div className="flex items-center space-x-5 pt-3 mt-2 border-t border-slate-100 text-[10px] text-slate-600 font-semibold px-2">
              <div className="flex items-center space-x-1.5">
                <span className="w-4 h-0.5 bg-[#00878a] rounded-full" />
                <span>Actual</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-4 h-0.5 border-t-2 border-dashed border-[#ea580c]" />
                <span>Forecast</span>
              </div>
            </div>
          </div>
        </div>

        {/* AI Predictions Cards Section */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 px-1">
            AI Predictions
          </h3>

          {/* Card 1: July Forecast */}
          <div className="bg-[#fff8f3] border border-orange-100/80 rounded-3xl p-4 flex items-center justify-between shadow-2xs">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <TrendingUp size={18} className="stroke-[2.5]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">July Forecast</h4>
                <p className="text-[11px] text-slate-500 mt-0.5 font-medium">+8% vs last month</p>
              </div>
            </div>
            <span className="text-base font-black text-[#ea580c]">17.2 kg</span>
          </div>

          {/* Card 2: Annual Target */}
          <div className="bg-[#f0f9ff] border border-sky-100/80 rounded-3xl p-4 flex items-center justify-between shadow-2xs">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
                <Target size={18} className="stroke-[2.5]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">Annual Target</h4>
                <p className="text-[11px] text-slate-500 mt-0.5 font-medium">On track to meet goal</p>
              </div>
            </div>
            <span className="text-base font-black text-[#0284c7]">180 kg</span>
          </div>

          {/* Card 3: Efficiency Score */}
          <div className="bg-[#f0fdf4] border border-emerald-100/80 rounded-3xl p-4 flex items-center justify-between shadow-2xs">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Zap size={18} className="stroke-[2.5]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">Efficiency Score</h4>
                <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Good — room to improve</p>
              </div>
            </div>
            <span className="text-base font-black text-[#16a34a]">78/100</span>
          </div>

          {/* Card 4: Estimated Monthly Cost (INR) */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-4 flex items-center justify-between shadow-2xs">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <IndianRupee size={18} className="stroke-[2.5]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">
                  Estimated Monthly Cost
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                  Estimated @ ₹{pricing.perKgInr.toFixed(2)}/kg • {sessionsCount} logged sessions
                </p>
              </div>
            </div>
            <span className="text-base font-black text-slate-900">
              Est. ₹{Math.round(17.2 * pricing.perKgInr)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
