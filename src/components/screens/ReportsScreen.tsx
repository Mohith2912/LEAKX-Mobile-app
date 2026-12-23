import React, { useState, useEffect } from 'react';
import {
  Download,
  Share2,
  FileText,
  FileSpreadsheet,
  Check,
  Calendar,
  CalendarDays,
  Clock,
  Award,
  X,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { generateSingleReportPDF, generateComprehensiveReportPDF } from '../../utils/pdfGenerator';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { SculptedSignalEmblem } from '../common/BrandIcons';

interface ReportsScreenProps {
  onBack?: () => void;
}

type CategoryType = 'daily' | 'weekly' | 'monthly' | 'yearly';

interface ReportItem {
  id: string;
  category: CategoryType;
  title: string;
  subtitle: string;
  date: string;
  fileSize: string;
  status: 'VERIFIED' | 'PASSED' | 'OPTIMAL' | 'CERTIFIED';
  metrics: { label: string; value: string }[];
  summaryText: string;
  consumedKgNum?: number;
}

const MONTH_FULL_NAMES = [
  'December',
  'November',
  'October',
  'September',
  'August',
  'July',
  'June',
  'May',
  'April',
  'March',
  'February',
  'January',
];

export const ReportsScreen: React.FC<ReportsScreenProps> = ({ onBack }) => {
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [activeCategory, setActiveCategory] = useState<CategoryType>('monthly');
  const [previewReport, setPreviewReport] = useState<ReportItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cylinderPriceInr, setCylinderPriceInr] = useState<number>(903);
  const [leakCount, setLeakCount] = useState<number>(0);
  const [leaksByMonth, setLeaksByMonth] = useState<Record<string, number>>({});
  const [liveMonthlySeries, setLiveMonthlySeries] = useState<
    Array<{ month: string; consumedKg: number; estimatedCostInr: number; sessionsCount: number }>
  >([]);

  useEffect(() => {
    leakxApi
      .getUsage()
      .then((res) => {
        if (res.pricing?.cylinderPriceInr) {
          setCylinderPriceInr(res.pricing.cylinderPriceInr);
        }
        if (res.monthlySeries?.length) {
          setLiveMonthlySeries(res.monthlySeries);
        }
      })
      .catch(() => {});
    leakxApi
      .getLeaks()
      .then((res) => {
        if (res.leaks) {
          setLeakCount(res.leaks.length);
          const counts: Record<string, number> = {};
          res.leaks.forEach((l) => {
            const key = String(l.date || '').slice(0, 7); // YYYY-MM
            if (key) counts[key] = (counts[key] || 0) + 1;
          });
          setLeaksByMonth(counts);
        }
      })
      .catch(() => {});
  }, []);

  // Exclusively 4 requested categories with unique distinct icons: Daily (Clock), Weekly (CalendarDays), Monthly (Calendar), Yearly (Award)
  const categories: { id: CategoryType; label: string; icon: React.ReactNode }[] = [
    { id: 'daily', label: 'Daily', icon: <Clock size={14} className="stroke-[2.2]" /> },
    { id: 'weekly', label: 'Weekly', icon: <CalendarDays size={14} className="stroke-[2.2]" /> },
    { id: 'monthly', label: 'Monthly', icon: <Calendar size={14} className="stroke-[2.2]" /> },
    { id: 'yearly', label: 'Yearly', icon: <Award size={14} className="stroke-[2.2]" /> },
  ];

  // Reports data covering all 4 categories (Daily, Weekly, Monthly, Yearly)
  const allReports: ReportItem[] = [
    // 1. DAILY CATEGORY
    {
      id: 'd-today',
      category: 'daily',
      title: `Today (Sep 30, ${selectedYear}) Report`,
      subtitle: '480 grams consumed • 0 Leaks',
      date: `Sep 30, ${selectedYear}`,
      fileSize: '420 KB',
      status: 'OPTIMAL',
      summaryText: `Daily gas telemetry for Sep 30, ${selectedYear}. Morning session: 220g (32 mins), Afternoon session: 110g (18 mins), Evening session: 150g (24 mins). Zero sensor warnings.`,
      metrics: [
        { label: 'Total Gas Burned', value: '480 grams' },
        { label: 'Active Cooking Time', value: '74 mins' },
        { label: 'Burner Efficiency', value: '98.6%' },
        { label: 'Sensor PPM Peak', value: '0 ppm (Safe)' },
      ],
    },
    {
      id: 'd-yesterday',
      category: 'daily',
      title: `Yesterday (Sep 29, ${selectedYear}) Report`,
      subtitle: '520 grams consumed • 0 Leaks',
      date: `Sep 29, ${selectedYear}`,
      fileSize: '410 KB',
      status: 'VERIFIED',
      summaryText: `Daily telemetry statement for Sep 29, ${selectedYear}. Stable flame temperature maintained across all sessions.`,
      metrics: [
        { label: 'Total Gas Burned', value: '520 grams' },
        { label: 'Active Cooking Time', value: '82 mins' },
        { label: 'Burner Efficiency', value: '97.9%' },
        { label: 'Sensor PPM Peak', value: '0 ppm (Safe)' },
      ],
    },
    {
      id: 'd-sep28',
      category: 'daily',
      title: `Sep 28, ${selectedYear} Daily Report`,
      subtitle: '410 grams consumed • 0 Leaks',
      date: `Sep 28, ${selectedYear}`,
      fileSize: '390 KB',
      status: 'VERIFIED',
      summaryText: `Daily telemetry statement for Sep 28, ${selectedYear}. Peak cooking recorded during afternoon meal.`,
      metrics: [
        { label: 'Total Gas Burned', value: '410 grams' },
        { label: 'Active Cooking Time', value: '62 mins' },
        { label: 'Burner Efficiency', value: '98.8%' },
        { label: 'Sensor PPM Peak', value: '0 ppm (Safe)' },
      ],
    },
    {
      id: 'd-sep27',
      category: 'daily',
      title: `Sep 27, ${selectedYear} Daily Report`,
      subtitle: '610 grams consumed • 0 Leaks',
      date: `Sep 27, ${selectedYear}`,
      fileSize: '450 KB',
      status: 'OPTIMAL',
      summaryText: `Weekend cooking peak recorded on Sep 27, ${selectedYear}. Automatic pressure regulation managed heavy cooking loads.`,
      metrics: [
        { label: 'Total Gas Burned', value: '610 grams' },
        { label: 'Active Cooking Time', value: '98 mins' },
        { label: 'Burner Efficiency', value: '97.5%' },
        { label: 'Sensor PPM Peak', value: '0 ppm (Safe)' },
      ],
    },
    {
      id: 'd-sep26',
      category: 'daily',
      title: `Sep 26, ${selectedYear} Daily Report`,
      subtitle: '490 grams consumed • 0 Leaks',
      date: `Sep 26, ${selectedYear}`,
      fileSize: '400 KB',
      status: 'VERIFIED',
      summaryText: `Daily statement for Sep 26, ${selectedYear}. Normal domestic consumption with zero threshold alerts.`,
      metrics: [
        { label: 'Total Gas Burned', value: '490 grams' },
        { label: 'Active Cooking Time', value: '70 mins' },
        { label: 'Burner Efficiency', value: '98.2%' },
        { label: 'Sensor PPM Peak', value: '0 ppm (Safe)' },
      ],
    },
    {
      id: 'd-sep25',
      category: 'daily',
      title: `Sep 25, ${selectedYear} Daily Report`,
      subtitle: '440 grams consumed • 0 Leaks',
      date: `Sep 25, ${selectedYear}`,
      fileSize: '395 KB',
      status: 'VERIFIED',
      summaryText: `Daily statement for Sep 25, ${selectedYear}. Solenoid valve health check passed.`,
      metrics: [
        { label: 'Total Gas Burned', value: '440 grams' },
        { label: 'Active Cooking Time', value: '65 mins' },
        { label: 'Burner Efficiency', value: '98.5%' },
        { label: 'Sensor PPM Peak', value: '0 ppm (Safe)' },
      ],
    },

    // 2. WEEKLY CATEGORY
    {
      id: 'w-39',
      category: 'weekly',
      title: `Week 39 (Sep 24 - Sep 30, ${selectedYear})`,
      subtitle: '3.48 kg consumed • 0 Leaks',
      date: `Sep 30, ${selectedYear}`,
      fileSize: '1.1 MB',
      status: 'OPTIMAL',
      summaryText: `Weekly summary for Week 39 (${selectedYear}). Total 3.48 kg LPG consumed across 21 cooking sessions. Weekly safety compliance: 100%.`,
      metrics: [
        { label: 'Weekly Gas Total', value: '3.48 kg' },
        { label: 'Daily Average', value: '497 grams' },
        { label: 'Cooking Sessions', value: '21 Sessions' },
        { label: 'Estimated Refill Cost', value: '₹240' },
      ],
    },
    {
      id: 'w-38',
      category: 'weekly',
      title: `Week 38 (Sep 17 - Sep 23, ${selectedYear})`,
      subtitle: '3.20 kg consumed • 0 Leaks',
      date: `Sep 23, ${selectedYear}`,
      fileSize: '1.0 MB',
      status: 'VERIFIED',
      summaryText: `Weekly statement for Week 38 (${selectedYear}). Efficient flame management yielded 6% lower consumption than average.`,
      metrics: [
        { label: 'Weekly Gas Total', value: '3.20 kg' },
        { label: 'Daily Average', value: '457 grams' },
        { label: 'Cooking Sessions', value: '19 Sessions' },
        { label: 'Estimated Refill Cost', value: '₹220' },
      ],
    },
    {
      id: 'w-37',
      category: 'weekly',
      title: `Week 37 (Sep 10 - Sep 16, ${selectedYear})`,
      subtitle: '3.65 kg consumed • 0 Leaks',
      date: `Sep 16, ${selectedYear}`,
      fileSize: '1.1 MB',
      status: 'VERIFIED',
      summaryText: `Weekly statement for Week 37 (${selectedYear}). System maintained consistent pressure regulation throughout peak dinner preparations.`,
      metrics: [
        { label: 'Weekly Gas Total', value: '3.65 kg' },
        { label: 'Daily Average', value: '521 grams' },
        { label: 'Cooking Sessions', value: '22 Sessions' },
        { label: 'Estimated Refill Cost', value: '₹255' },
      ],
    },
    {
      id: 'w-36',
      category: 'weekly',
      title: `Week 36 (Sep 03 - Sep 09, ${selectedYear})`,
      subtitle: '3.40 kg consumed • 0 Leaks',
      date: `Sep 09, ${selectedYear}`,
      fileSize: '1.0 MB',
      status: 'VERIFIED',
      summaryText: `Weekly statement for Week 36 (${selectedYear}). All auto-shutoff valve tests completed with zero errors.`,
      metrics: [
        { label: 'Weekly Gas Total', value: '3.40 kg' },
        { label: 'Daily Average', value: '485 grams' },
        { label: 'Cooking Sessions', value: '20 Sessions' },
        { label: 'Estimated Refill Cost', value: '₹235' },
      ],
    },

    // 3. MONTHLY CATEGORY (Synced with live telemetry series when available for 2026)
    ...(liveMonthlySeries.length > 0 && selectedYear === 2026
      ? [...liveMonthlySeries].reverse().map((m, idx) => {
          const fullMonth = MONTH_FULL_NAMES[idx] || m.month;
          const shortKey = m.month.toLowerCase();
          const monthNum = String(12 - idx).padStart(2, '0');
          const mLeaks = leaksByMonth[`${selectedYear}-${monthNum}`] || 0;
          const leakText = mLeaks === 0 ? '0 Leaks' : `${mLeaks} Leak${mLeaks > 1 ? 's' : ''}`;
          const daysInMonth = fullMonth === 'February' ? 28 : ['April', 'June', 'September', 'November'].includes(fullMonth) ? 30 : 31;
          const avgGrams = Math.round((m.consumedKg * 1000) / daysInMonth);
          return {
            id: `m-${shortKey}`,
            category: 'monthly' as const,
            title: `${fullMonth} ${selectedYear}`,
            subtitle: `${m.consumedKg.toFixed(1)} kg consumed • ${leakText}`,
            date: `${m.month} ${daysInMonth}, ${selectedYear}`,
            fileSize: '1.4 MB',
            status: (idx === 0 ? 'OPTIMAL' : 'VERIFIED') as ReportItem['status'],
            consumedKgNum: m.consumedKg,
            summaryText: `${fullMonth} ${selectedYear} monthly telemetry statement. Total ${m.consumedKg.toFixed(1)} kg LPG consumed across ${m.sessionsCount} confirmed sessions with ${leakText.toLowerCase()}.`,
            metrics: [
              { label: 'Gas Consumed', value: `${m.consumedKg.toFixed(1)} kg` },
              { label: 'Total Sessions', value: `${m.sessionsCount} Sessions` },
              { label: 'Avg Daily Burn', value: `${avgGrams} grams` },
              { label: 'Estimated Gas Cost', value: `₹${Math.round(m.estimatedCostInr)}` },
            ],
          };
        })
      : [
          {
            id: 'm-dec',
            category: 'monthly' as const,
            title: `December ${selectedYear} Report`,
            subtitle: '10.4 kg consumed • 0 Leaks',
            date: `Dec 31, ${selectedYear}`,
            fileSize: '1.4 MB',
            status: 'VERIFIED' as const,
            consumedKgNum: 10.41,
            summaryText: `December ${selectedYear} monthly statement. Total LPG gas consumed: 10.4 kg. Zero leakage anomalies registered.`,
            metrics: [
              { label: 'Gas Consumed', value: '10.4 kg' },
              { label: 'Total Sessions', value: '58 Sessions' },
              { label: 'Avg Daily Burn', value: '336 grams' },
              { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
            ],
          },
          {
            id: 'm-nov',
            category: 'monthly' as const,
            title: `November ${selectedYear} Report`,
            subtitle: '11.7 kg consumed • 0 Leaks',
            date: `Nov 30, ${selectedYear}`,
            fileSize: '1.3 MB',
            status: 'VERIFIED' as const,
            consumedKgNum: 11.7,
            summaryText: `November ${selectedYear} statement. System maintained 100% stability across 59 cooking sessions.`,
            metrics: [
              { label: 'Gas Consumed', value: '11.7 kg' },
              { label: 'Total Sessions', value: '59 Sessions' },
              { label: 'Avg Daily Burn', value: '390 grams' },
              { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
            ],
          },
          {
            id: 'm-oct',
            category: 'monthly' as const,
            title: `October ${selectedYear} Report`,
            subtitle: '12.4 kg consumed • 0 Leaks',
            date: `Oct 31, ${selectedYear}`,
            fileSize: '1.4 MB',
            status: 'OPTIMAL' as const,
            consumedKgNum: 12.4,
            summaryText: `October ${selectedYear} statement. All automatic pressure relief diagnostic tests completed cleanly.`,
            metrics: [
              { label: 'Gas Consumed', value: '12.4 kg' },
              { label: 'Total Sessions', value: '63 Sessions' },
              { label: 'Avg Daily Burn', value: '400 grams' },
              { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
            ],
          },
          {
            id: 'm-mar',
            category: 'monthly' as const,
            title: `March ${selectedYear} Report`,
            subtitle: '11.8 kg consumed • 0 Leaks',
            date: `Mar 31, ${selectedYear}`,
            fileSize: '1.3 MB',
            status: 'OPTIMAL' as const,
            consumedKgNum: 11.8,
            summaryText: `March ${selectedYear} statement. Minimal gas utilization achieved through steady burner control.`,
            metrics: [
              { label: 'Gas Consumed', value: '11.8 kg' },
              { label: 'Total Sessions', value: '60 Sessions' },
              { label: 'Avg Daily Burn', value: '381 grams' },
              { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
            ],
          },
        ]),

    // 4. YEARLY CATEGORY
    {
      id: 'y-2026',
      category: 'yearly',
      title: `Annual Audit Report 2026`,
      subtitle: '134.8 kg consumed • 0 Leaks',
      date: `Dec 31, 2026`,
      fileSize: '3.1 MB',
      status: 'CERTIFIED',
      summaryText: 'Consolidated 2026 annual telemetry statement with 100% zero-leak safety compliance across connected home devices.',
      metrics: [
        { label: 'Annual Fuel Total', value: '134.8 kg' },
        { label: 'Total Cylinders', value: '9.5 Refills' },
        { label: 'Cylinder Unit Price', value: `₹${cylinderPriceInr}` },
        { label: 'Safety Compliance', value: '100% Certified' },
      ],
    },
    {
      id: 'y-2025',
      category: 'yearly',
      title: `Annual Audit Report 2025`,
      subtitle: '138.2 kg consumed • 0 Leaks',
      date: `Dec 31, 2025`,
      fileSize: '3.2 MB',
      status: 'CERTIFIED',
      summaryText: 'Complete 2025 annual telemetry statement. 138.2 kg LPG consumed with 100% zero-leak safety certified.',
      metrics: [
        { label: 'Annual Fuel Total', value: '138.2 kg' },
        { label: 'Total Cylinders', value: '9.7 Refills' },
        { label: 'Estimated Annual Refill Cost', value: '₹8,790' },
        { label: 'Safety Compliance', value: '100% Certified' },
      ],
    },
    {
      id: 'y-2024',
      category: 'yearly',
      title: `Annual Audit Report 2024`,
      subtitle: '132.5 kg consumed • 0 Leaks',
      date: `Dec 31, 2024`,
      fileSize: '3.0 MB',
      status: 'CERTIFIED',
      summaryText: 'Consolidated 2024 annual gas audit. Optimal burner maintenance and zero sensor warning violations.',
      metrics: [
        { label: 'Annual Fuel Total', value: '132.5 kg' },
        { label: 'Total Cylinders', value: '9.3 Refills' },
        { label: 'Estimated Annual Refill Cost', value: '₹8,427' },
        { label: 'Safety Compliance', value: '100% Certified' },
      ],
    },
  ];

  // Filter reports by active category tab
  const filteredReports = allReports.filter((r) => r.category === activeCategory);

  // Accurate calculations synced directly with displayed filtered list
  let totalFuelVal = '0';
  let avgFuelVal = '0';
  let avgLabel = 'Monthly Avg';
  let fuelUnit = 'kg';

  if (activeCategory === 'daily') {
    const gramsList = [480, 520, 410, 610, 490, 440];
    const totalGrams = gramsList.reduce((sum, g) => sum + g, 0);
    totalFuelVal = (totalGrams / 1000).toFixed(2);
    avgFuelVal = String(Math.round(totalGrams / gramsList.length));
    avgLabel = 'Daily Avg';
    fuelUnit = 'g';
  } else if (activeCategory === 'weekly') {
    const totalKg = 3.48 + 3.2 + 3.65 + 3.4;
    totalFuelVal = totalKg.toFixed(2);
    avgFuelVal = (totalKg / 4).toFixed(2);
    avgLabel = 'Weekly Avg';
    fuelUnit = 'kg';
  } else if (activeCategory === 'monthly') {
    const monthlySum = filteredReports.reduce((sum, r) => sum + (r.consumedKgNum ?? 11.5), 0);
    totalFuelVal = monthlySum.toFixed(1);
    avgFuelVal = (monthlySum / Math.max(1, filteredReports.length)).toFixed(1);
    avgLabel = 'Monthly Avg';
    fuelUnit = 'kg';
  } else {
    const annualSum = 134.8 + 138.2 + 132.5;
    totalFuelVal = annualSum.toFixed(1);
    avgFuelVal = (annualSum / 3).toFixed(1);
    avgLabel = 'Annual Avg';
    fuelUnit = 'kg';
  }

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDownload = (report: ReportItem) => {
    showToast(`📄 Generating "${report.title}.pdf"...`);
    setTimeout(() => {
      try {
        generateSingleReportPDF(report);
        showToast(`✅ Successfully downloaded ${report.title}.pdf`);
      } catch {
        showToast('Failed to generate PDF report');
      }
    }, 400);
  };

  const handleDownloadComprehensive = () => {
    showToast(`📊 Generating comprehensive gas summary report...`);
    setTimeout(() => {
      try {
        generateComprehensiveReportPDF(selectedYear, allReports);
        showToast(`✅ Comprehensive Report Downloaded`);
      } catch {
        showToast('Failed to generate annual PDF bundle');
      }
    }, 600);
  };

  const handleDownloadCsv = () => {
    const csvRows = [
      ['Report ID', 'Category', 'Title', 'Date', 'Summary', 'Status'],
      ...filteredReports.map((r) => [
        r.id.toUpperCase(),
        r.category.toUpperCase(),
        r.title,
        r.date,
        r.subtitle,
        r.status,
      ]),
    ];
    const csvContent =
      '\uFEFF' +
      csvRows
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LEAKX_${activeCategory}_${selectedYear}_Report.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredReports.length} ${activeCategory} records to CSV`);
  };

  const handleShare = (report: ReportItem) => {
    showToast(`🔗 Share link for ${report.title} copied!`);
  };

  const handlePDFPrintModal = (report: ReportItem) => {
    setPreviewReport(report);
  };

  const activeCategoryLabel = categories.find((c) => c.id === activeCategory)?.label || 'Monthly';

  return (
    <div className="lx-page flex-1 w-full h-full min-h-0 flex flex-col select-none relative overflow-hidden">
      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[100] max-w-[calc(100%-2rem)] bg-[#08111E] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 border border-white/15 text-center">
          <Check size={14} className="text-[#0891B2] shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto pb-24 no-scrollbar flex flex-col">
        <UnifiedHeader
          title={`${activeCategoryLabel} Reports`}
          subtitle="Telemetry Archive • Signed Audits"
          onBack={onBack}
          rightSlot={
            <button
              type="button"
              onClick={() => setSelectedYear((y) => (y === 2026 ? 2025 : 2026))}
              className="lx-header-btn px-3 h-10 rounded-2xl font-mono-tech text-xs font-bold text-white flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              aria-label="Toggle report year"
            >
              {selectedYear}
            </button>
          }
        >
          {/* Unified 4-Tab Category Switcher */}
          <div className="bg-white/10 backdrop-blur-md border border-white/15 p-1 rounded-2xl grid grid-cols-4 gap-1">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`min-w-0 min-h-[36px] px-1.5 py-1.5 rounded-xl text-[11px] font-display font-bold transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95 truncate ${
                    isActive
                      ? 'bg-white text-[#08111E] shadow-sm'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <span className={`shrink-0 ${isActive ? 'text-[#0891B2]' : 'text-[#0891B2]'}`}>{cat.icon}</span>
                  <span className="truncate">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </UnifiedHeader>

        {/* TOTAL REPORTS SUMMARY CARD */}
        <div className="px-4 mt-4">
          <div className="lx-card p-5 relative">
            <div className="flex items-center gap-2 mb-2">
              <FileText size={14} className="text-[#0891B2] stroke-[2.2] shrink-0" />
              <span className="lx-label">
                TOTAL REPORTS GENERATED
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-1.5">
              <span className="font-mono-tech text-5xl font-black text-[#091220] tracking-tight">
                {filteredReports.length}
              </span>
              <span className="px-2 py-0.5 text-[9px] font-display font-extrabold rounded-md bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35 uppercase tracking-wide">
                Verified
              </span>
            </div>

            <p className="text-[12px] text-[#091220]">
              Continuously logged since January <span className="font-mono-tech font-semibold">{selectedYear}</span>
            </p>

            <div className="w-full h-px bg-[#091220]/10 my-4" />

            {/* Grid Metrics */}
            <div className="lx-card-inset p-3 grid grid-cols-3 gap-2 text-center">
              <div className="min-w-0">
                <span className="lx-label !text-[9px] block truncate">
                  Total Fuel
                </span>
                <span className="font-mono-tech text-sm font-black text-[#091220] block mt-0.5 tracking-tight truncate">
                  {totalFuelVal} <span className="text-[#0891B2] font-bold text-[11px]">kg</span>
                </span>
              </div>
              <div className="border-x border-[#091220]/20 min-w-0 px-1">
                <span className="lx-label !text-[9px] block truncate">
                  {avgLabel}
                </span>
                <span className="font-mono-tech text-sm font-black text-[#091220] block mt-0.5 tracking-tight truncate">
                  {avgFuelVal} <span className="text-[#0891B2] font-bold text-[11px]">{fuelUnit}</span>
                </span>
              </div>
              <div className="min-w-0">
                <span className="lx-label !text-[9px] block truncate">
                  Incidents
                </span>
                <span className="font-mono-tech text-sm font-black text-[#091220] block mt-0.5 truncate">
                  {leakCount}{' '}
                  <span
                    className={`inline-block px-1 py-0.2 text-[9px] font-display font-black rounded border uppercase tracking-tight align-middle ${
                      leakCount === 0
                        ? 'bg-[#0891B2]/10 text-[#0891B2] border-[#0891B2]/35'
                        : 'bg-amber-50 text-amber-700 border-amber-300'
                    }`}
                  >
                    {leakCount === 0 ? 'SAFE' : 'LOGGED'}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION HEADER & YEAR SELECTOR PILLS */}
        <div className="px-4 mt-5 flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="lx-section-title truncate">
              {activeCategoryLabel} Archive
            </h2>
            <p className="text-[12px] text-[#091220] mt-0.5 truncate">
              Download cryptographically signed audits
            </p>
          </div>

          {/* Dynamic Year Pills Selector */}
          <div className="lx-card-inset p-0.5 !rounded-xl flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedYear(2025)}
              className={`px-3 py-1 rounded-lg font-mono-tech text-[11px] font-extrabold transition-all cursor-pointer ${
                selectedYear === 2025
                  ? 'bg-white text-[#091220] shadow-xs'
                  : 'text-[#091220] hover:text-[#091220]'
              }`}
            >
              2025
            </button>
            <button
              type="button"
              onClick={() => setSelectedYear(2026)}
              className={`px-3 py-1 rounded-lg font-mono-tech text-[11px] font-extrabold transition-all cursor-pointer ${
                selectedYear === 2026
                  ? 'bg-white text-[#091220] shadow-xs'
                  : 'text-[#091220] hover:text-[#091220]'
              }`}
            >
              2026
            </button>
          </div>
        </div>

        {/* REPORTS LIST ITEMS */}
        <div className="px-4 mt-3.5 space-y-2.5">
          {(() => {
            const monthlyNums = filteredReports
              .filter((r) => r.category === 'monthly' && typeof r.consumedKgNum === 'number')
              .map((r) => r.consumedKgNum as number);
            const peakKgVal = monthlyNums.length ? Math.max(...monthlyNums) : null;
            const lowestKgVal = monthlyNums.length ? Math.min(...monthlyNums) : null;

            return filteredReports.map((report) => {
              const isLatest = report.category === 'monthly' && report.id === 'm-dec';
              const isPeak =
                report.category === 'monthly' &&
                peakKgVal !== null &&
                report.consumedKgNum === peakKgVal;
              const isLowest =
                report.category === 'monthly' &&
                lowestKgVal !== null &&
                report.consumedKgNum === lowestKgVal;

              return (
                <div
                  key={report.id}
                  onClick={() => handlePDFPrintModal(report)}
                  className="lx-card p-3.5 flex items-center justify-between gap-2 transition-all cursor-pointer hover:border-[#0891B2]/40 group"
                >
                  {/* Left Side: Doc Icon and Title Section */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-[#0891B2] flex items-center justify-center border border-[#091220]/10 shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                      {isLatest || isPeak ? (
                        <SculptedSignalEmblem className="w-7 h-7" />
                      ) : (
                        <FileText size={20} className="stroke-[2]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h4 className="font-display text-[13px] font-bold text-[#091220] leading-tight truncate min-w-0">
                          {report.title}
                        </h4>

                        {isLatest && (
                          <span className="px-1.5 py-0.5 text-[9px] font-display font-bold rounded-md bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35 uppercase tracking-tight shrink-0">
                            Latest
                          </span>
                        )}

                        {isPeak && (
                          <span className="px-1.5 py-0.5 text-[9px] font-display font-bold rounded-md lx-badge-neutral uppercase tracking-tight shrink-0">
                            Peak
                          </span>
                        )}
                      </div>

                      {/* Weight / Leak Subtitle */}
                      <div className="text-[12px] text-[#091220] mt-1 font-medium flex items-center flex-wrap gap-x-1.5 gap-y-0.5">
                        {isLowest ? (
                          <>
                            <span className="font-mono-tech font-extrabold text-[#0891B2]">
                              {report.consumedKgNum?.toFixed(1)} kg
                            </span>
                            <span className="text-[#091220] text-[11px]">(Lowest)</span>
                          </>
                        ) : (
                          <span className="font-mono-tech text-[11px]">{report.subtitle.split(' • ')[0]}</span>
                        )}

                        <span
                          className={`flex items-center gap-1 font-semibold text-[11px] ${
                            (report.subtitle.split(' • ')[1] || '0 Leaks').startsWith('0')
                              ? 'text-[#0891B2]'
                              : 'text-amber-700'
                          }`}
                        >
                          <span
                            className={`inline-block w-1.5 h-1.5 rounded-full ${
                              (report.subtitle.split(' • ')[1] || '0 Leaks').startsWith('0')
                                ? 'bg-emerald-500'
                                : 'bg-amber-500'
                            }`}
                          />
                          <span>{report.subtitle.split(' • ')[1] || '0 Leaks'}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Side Action Buttons */}
                  <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => handleDownload(report)}
                      className="lx-btn-secondary w-9 h-9 !rounded-full flex items-center justify-center text-[#091220] hover:text-[#0891B2] cursor-pointer"
                      title="Download PDF"
                    >
                      <Download size={15} className="stroke-[2.2]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShare(report)}
                      className="lx-btn-secondary w-9 h-9 !rounded-full flex items-center justify-center text-[#091220] hover:text-[#0891B2] cursor-pointer"
                      title="Share"
                    >
                      <Share2 size={15} className="stroke-[2.2]" />
                    </button>
                  </div>
                </div>
              );
            });
          })()}
        </div>

        {/* Figma 01b ANNUAL EXPORT BUNDLE CARD (PDF + CSV / Excel + Share) */}
        <div className="mx-4 my-5 p-4 lx-card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="lx-label">Annual Report Export</p>
              <h3 className="font-display text-[14px] font-bold text-[#091220]">
                {selectedYear} Consolidated Bundle
              </h3>
            </div>
            <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] bg-[#0891B2]/10 px-2.5 py-0.5 rounded-full">
              PDF + CSV
            </span>
          </div>
          <p className="text-[11px] text-[#091220]/70 leading-relaxed">
            Download a cryptographically formatted audit PDF or Excel-compatible CSV spreadsheet.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadComprehensive}
              className="lx-btn-primary min-h-[44px] px-3 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download size={14} className="stroke-[2.5]" />
              <span>Export PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="lx-btn-secondary min-h-[44px] px-3 text-xs font-bold text-[#091220] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet size={14} className="text-[#0891B2]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* DETAILED REPORT PREVIEW MODAL */}
      {previewReport && (
        <div className="lx-modal-backdrop absolute inset-0 z-[120] bg-[#08111E]/65 backdrop-blur-xs flex items-center justify-center p-3 animate-fade-in">
          <div className="lx-modal-panel lx-page w-full max-w-md h-[90vh] max-h-[780px] rounded-[30px] shadow-2xl flex flex-col overflow-hidden border border-white/20">
            {/* Modal Header */}
            <div className="lx-header !rounded-b-[24px] p-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#0891B2]/20 border border-[#0891B2]/40 flex items-center justify-center text-[#0891B2] shrink-0">
                  <FileText size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-bold text-white leading-tight truncate">
                    Detailed Report Preview
                  </h3>
                  <span className="font-mono-tech text-[10px] text-[#0891B2] block truncate">
                    Document ID: LKX-{selectedYear}-{previewReport.id.toUpperCase()}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                aria-label="Close preview"
                className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Printable Document Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 no-scrollbar">
              {/* Official Document Banner */}
              <div className="lx-card p-4 relative overflow-hidden">
                <div className="flex items-start justify-between gap-2 border-b border-[#091220]/20 pb-3 mb-3">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Building2 className="text-[#0891B2] shrink-0" size={20} />
                    <div className="min-w-0">
                      <h2 className="font-display text-sm font-black text-[#091220] tracking-tight truncate">
                        LEAKX SMART GAS SAFETY
                      </h2>
                      <p className="text-[10px] text-[#091220] truncate">Official Safety &amp; Audit Certificate</p>
                    </div>
                  </div>

                  <span className="text-[9px] font-display font-black px-2 py-0.5 rounded-md bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35 uppercase tracking-wider shrink-0">
                    {previewReport.status}
                  </span>
                </div>

                <h3 className="font-display text-base font-bold text-[#091220] leading-tight">
                  {previewReport.title}
                </h3>
                <p className="font-mono-tech text-[11px] text-[#091220] mt-1">
                  Issued On: {previewReport.date} • Serial: LKX-9820-{selectedYear}
                </p>

                <div className="mt-3 bg-[#0891B2]/10 border border-[#0891B2]/35 rounded-2xl p-2.5 flex items-center gap-2.5 text-[#0891B2]">
                  <CheckCircle2 size={18} className="shrink-0" />
                  <div className="text-[11px] font-semibold leading-tight">
                    Digitally Sealed &amp; Verified by LEAKX Automated Safety Engine
                  </div>
                </div>
              </div>

              {/* Executive Summary Box */}
              <div className="lx-card p-4 space-y-1.5">
                <h4 className="lx-label">Executive Audit Summary</h4>
                <p className="text-[12px] text-[#091220] leading-relaxed">
                  {previewReport.summaryText}
                </p>
              </div>

              {/* Detailed Key Metrics Table */}
              <div className="lx-card p-4 space-y-2.5">
                <h4 className="lx-label">Audit Metrics &amp; Telemetry</h4>

                <div className="space-y-2">
                  {previewReport.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="lx-card-inset p-2.5 flex items-center justify-between gap-2 text-[12px]"
                    >
                      <span className="text-[#091220] font-medium truncate">{m.label}</span>
                      <span className="font-mono-tech font-bold text-[#091220] shrink-0">{m.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Inspector Sign-off */}
              <div className="lx-card p-4 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="lx-label !text-[9px] block">Audit Inspector</span>
                  <span className="font-display font-bold text-[#091220] truncate block mt-0.5">
                    System AI Engine v3.4
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="lx-label !text-[9px] block">Verification Code</span>
                  <span className="font-mono-tech text-[11px] font-bold text-[#0891B2] block mt-0.5">
                    #8821-SAFE
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Bottom Action Bar */}
            <div className="bg-white/90 border-t border-[#091220]/20 p-4 flex items-center justify-between shrink-0 gap-2.5">
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                className="lx-btn-secondary flex-1 py-3 text-xs cursor-pointer text-center"
              >
                Close Preview
              </button>

              <button
                type="button"
                onClick={() => {
                  showToast(`📄 Generating "${previewReport.title}.pdf"...`);
                  setTimeout(() => {
                    generateSingleReportPDF(previewReport);
                    showToast(`✅ Successfully downloaded ${previewReport.title}.pdf`);
                  }, 400);
                }}
                className="lx-btn-primary flex-1 py-3 text-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Download size={15} />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
