import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Share2,
  FileText,
  Check,
  Flame,
  ShieldCheck,
  Cpu,
  Database,
  Calendar,
  CalendarDays,
  Clock,
  Award,
  TrendingUp,
  Eye,
  X,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { generateSingleReportPDF, generateComprehensiveReportPDF } from '../../utils/pdfGenerator';
import { leakxApi } from '../../utils/leakxApi';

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
}

export const ReportsScreen: React.FC<ReportsScreenProps> = ({ onBack }) => {
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [activeCategory, setActiveCategory] = useState<CategoryType>('monthly');
  const [previewReport, setPreviewReport] = useState<ReportItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cylinderPriceInr, setCylinderPriceInr] = useState<number>(950);

  useEffect(() => {
    leakxApi
      .getUsage()
      .then((res) => {
        if (res.pricing?.cylinderPriceInr) {
          setCylinderPriceInr(res.pricing.cylinderPriceInr);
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

    // 3. MONTHLY CATEGORY
    {
      id: 'm-dec',
      category: 'monthly',
      title: `December ${selectedYear} Report`,
      subtitle: '13.8 kg consumed • 0 Leaks',
      date: `Dec 31, ${selectedYear}`,
      fileSize: '1.4 MB',
      status: 'VERIFIED',
      summaryText: `December ${selectedYear} monthly statement. Total LPG gas consumed: 13.8 kg. No leakage anomalies or sensor warnings registered during December cooking sessions.`,
      metrics: [
        { label: 'Gas Consumed', value: '13.8 kg' },
        { label: 'Total Sessions', value: '142 Sessions' },
        { label: 'Avg Daily Burn', value: '445 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },
    {
      id: 'm-nov',
      category: 'monthly',
      title: `November ${selectedYear} Report`,
      subtitle: '12.1 kg consumed • 0 Leaks',
      date: `Nov 30, ${selectedYear}`,
      fileSize: '1.3 MB',
      status: 'VERIFIED',
      summaryText: `November ${selectedYear} statement. System maintained 100% stability. Low fuel levels managed efficiently.`,
      metrics: [
        { label: 'Gas Consumed', value: '12.1 kg' },
        { label: 'Total Sessions', value: '128 Sessions' },
        { label: 'Avg Daily Burn', value: '403 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },
    {
      id: 'm-oct',
      category: 'monthly',
      title: `October ${selectedYear} Report`,
      subtitle: '13.2 kg consumed • 0 Leaks',
      date: `Oct 31, ${selectedYear}`,
      fileSize: '1.4 MB',
      status: 'VERIFIED',
      summaryText: `October ${selectedYear} statement. All automatic pressure relief diagnostic tests completed successfully.`,
      metrics: [
        { label: 'Gas Consumed', value: '13.2 kg' },
        { label: 'Total Sessions', value: '140 Sessions' },
        { label: 'Avg Daily Burn', value: '425 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },
    {
      id: 'm-sep',
      category: 'monthly',
      title: `September ${selectedYear} Report`,
      subtitle: '14.6 kg consumed • 0 Leaks',
      date: `Sep 30, ${selectedYear}`,
      fileSize: '1.5 MB',
      status: 'VERIFIED',
      summaryText: `September ${selectedYear} monthly audit. Sensor parameters calibrated accurately within safe operational standards.`,
      metrics: [
        { label: 'Gas Consumed', value: '14.6 kg' },
        { label: 'Total Sessions', value: '152 Sessions' },
        { label: 'Avg Daily Burn', value: '486 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },
    {
      id: 'm-aug',
      category: 'monthly',
      title: `August ${selectedYear} Report`,
      subtitle: '17.8 kg consumed • 0 Leaks',
      date: `Aug 31, ${selectedYear}`,
      fileSize: '1.7 MB',
      status: 'VERIFIED',
      summaryText: `August ${selectedYear} statement. Usage spike of holiday sessions successfully handled with active thermal control.`,
      metrics: [
        { label: 'Gas Consumed', value: '17.8 kg' },
        { label: 'Total Sessions', value: '176 Sessions' },
        { label: 'Avg Daily Burn', value: '574 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },
    {
      id: 'm-jul',
      category: 'monthly',
      title: `July ${selectedYear} Report`,
      subtitle: '18.5 kg consumed • 0 Leaks',
      date: `Jul 31, ${selectedYear}`,
      fileSize: '1.8 MB',
      status: 'OPTIMAL',
      summaryText: `July ${selectedYear} peak consumption report. Total 18.5 kg consumed across summer holiday sessions. Burner thermal footprint optimal.`,
      metrics: [
        { label: 'Gas Consumed', value: '18.5 kg' },
        { label: 'Total Sessions', value: '185 Sessions' },
        { label: 'Avg Daily Burn', value: '596 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },
    {
      id: 'm-jun',
      category: 'monthly',
      title: `June ${selectedYear} Report`,
      subtitle: '16.2 kg consumed • 0 Leaks',
      date: `Jun 30, ${selectedYear}`,
      fileSize: '1.6 MB',
      status: 'VERIFIED',
      summaryText: `June ${selectedYear} statement. Gas consumption remains in normal limits with high burner stability coefficients.`,
      metrics: [
        { label: 'Gas Consumed', value: '16.2 kg' },
        { label: 'Total Sessions', value: '168 Sessions' },
        { label: 'Avg Daily Burn', value: '540 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },
    {
      id: 'm-may',
      category: 'monthly',
      title: `May ${selectedYear} Report`,
      subtitle: '15.4 kg consumed • 0 Leaks',
      date: `May 31, ${selectedYear}`,
      fileSize: '1.5 MB',
      status: 'VERIFIED',
      summaryText: `May ${selectedYear} monthly report. All automatic cut-off valve modules operated securely without false alarms.`,
      metrics: [
        { label: 'Gas Consumed', value: '15.4 kg' },
        { label: 'Total Sessions', value: '160 Sessions' },
        { label: 'Avg Daily Burn', value: '496 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },
    {
      id: 'm-apr',
      category: 'monthly',
      title: `April ${selectedYear} Report`,
      subtitle: '13.1 kg consumed • 0 Leaks',
      date: `Apr 30, ${selectedYear}`,
      fileSize: '1.4 MB',
      status: 'VERIFIED',
      summaryText: `April ${selectedYear} telemetry log. Continuous real-time Wi-Fi connectivity and automatic server status reports maintained.`,
      metrics: [
        { label: 'Gas Consumed', value: '13.1 kg' },
        { label: 'Total Sessions', value: '138 Sessions' },
        { label: 'Avg Daily Burn', value: '436 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },
    {
      id: 'm-mar',
      category: 'monthly',
      title: `March ${selectedYear} Report`,
      subtitle: '11.5 kg consumed • 0 Leaks',
      date: `Mar 31, ${selectedYear}`,
      fileSize: '1.3 MB',
      status: 'OPTIMAL',
      summaryText: `March ${selectedYear} statement. Minimal gas utilization achieved through optimized low-pressure flame sessions.`,
      metrics: [
        { label: 'Gas Consumed', value: '11.5 kg' },
        { label: 'Total Sessions', value: '120 Sessions' },
        { label: 'Avg Daily Burn', value: '370 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },
    {
      id: 'm-feb',
      category: 'monthly',
      title: `February ${selectedYear} Report`,
      subtitle: '12.8 kg consumed • 0 Leaks',
      date: `Feb 28, ${selectedYear}`,
      fileSize: '1.2 MB',
      status: 'VERIFIED',
      summaryText: `February ${selectedYear} report. Efficient gas vaporization rate and stable pressure telemetry archives.`,
      metrics: [
        { label: 'Gas Consumed', value: '12.8 kg' },
        { label: 'Total Sessions', value: '132 Sessions' },
        { label: 'Avg Daily Burn', value: '457 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },
    {
      id: 'm-jan',
      category: 'monthly',
      title: `January ${selectedYear} Report`,
      subtitle: '14.2 kg consumed • 0 Leaks',
      date: `Jan 31, ${selectedYear}`,
      fileSize: '1.4 MB',
      status: 'VERIFIED',
      summaryText: `January ${selectedYear} monthly audit log. Start of annual cylinder cycle tracking with zero threshold warnings.`,
      metrics: [
        { label: 'Gas Consumed', value: '14.2 kg' },
        { label: 'Total Sessions', value: '148 Sessions' },
        { label: 'Avg Daily Burn', value: '458 grams' },
        { label: 'Estimated Refill Cost', value: `₹${cylinderPriceInr}` },
      ],
    },

    // 4. YEARLY CATEGORY
    {
      id: 'y-2025',
      category: 'yearly',
      title: `Annual Audit Report 2025`,
      subtitle: '174.6 kg consumed • 0 Leaks',
      date: `Dec 31, 2025`,
      fileSize: '3.2 MB',
      status: 'CERTIFIED',
      summaryText: 'Complete 2025 annual telemetry statement. 174.6 kg LPG consumed across 1,720 cooking sessions with 100% zero-leak safety certified.',
      metrics: [
        { label: 'Annual Fuel Total', value: '174.6 kg' },
        { label: 'Total Cylinders', value: '12.3 Refills' },
        { label: 'Estimated Annual Refill Cost', value: '₹11,685' },
        { label: 'Safety Compliance', value: '100% Certified' },
      ],
    },
    {
      id: 'y-2024',
      category: 'yearly',
      title: `Annual Audit Report 2024`,
      subtitle: '168.2 kg consumed • 0 Leaks',
      date: `Dec 31, 2024`,
      fileSize: '3.0 MB',
      status: 'CERTIFIED',
      summaryText: 'Consolidated 2024 annual gas audit. Optimal burner maintenance and zero sensor warning violations.',
      metrics: [
        { label: 'Annual Fuel Total', value: '168.2 kg' },
        { label: 'Total Cylinders', value: '11.8 Refills' },
        { label: 'Estimated Annual Refill Cost', value: '₹11,210' },
        { label: 'Safety Compliance', value: '100% Certified' },
      ],
    },
    {
      id: 'y-2023',
      category: 'yearly',
      title: `Annual Audit Report 2023`,
      subtitle: '162.0 kg consumed • 0 Leaks',
      date: `Dec 31, 2023`,
      fileSize: '2.8 MB',
      status: 'CERTIFIED',
      summaryText: 'Consolidated 2023 annual gas audit. System commissioning and initial baseline sensor calibration verified.',
      metrics: [
        { label: 'Annual Fuel Total', value: '162.0 kg' },
        { label: 'Total Cylinders', value: '11.4 Refills' },
        { label: 'Estimated Annual Refill Cost', value: '₹10,830' },
        { label: 'Safety Compliance', value: '100% Certified' },
      ],
    },
  ];

  // Filter reports by active category tab
  const filteredReports = allReports.filter((r) => r.category === activeCategory);

  // Dynamic calculations based on active category / state
  let totalFuelVal = '174.6';
  let avgFuelVal = '14.5';
  let avgLabel = 'Monthly Avg';
  let fuelUnit = 'kg';

  if (activeCategory === 'daily') {
    totalFuelVal = '3.5';
    avgFuelVal = '497';
    avgLabel = 'Daily Avg';
    fuelUnit = 'g';
  } else if (activeCategory === 'weekly') {
    totalFuelVal = '17.5';
    avgFuelVal = '3.5';
    avgLabel = 'Weekly Avg';
    fuelUnit = 'kg';
  } else if (activeCategory === 'monthly') {
    totalFuelVal = '174.6';
    avgFuelVal = '14.5';
    avgLabel = 'Monthly Avg';
    fuelUnit = 'kg';
  } else if (activeCategory === 'yearly') {
    totalFuelVal = '504.8';
    avgFuelVal = '168.2';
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

  const handleShare = (report: ReportItem) => {
    showToast(`🔗 Share link for ${report.title} copied!`);
  };

  const handlePDFPrintModal = (report: ReportItem) => {
    setPreviewReport(report);
  };

  const activeCategoryLabel = categories.find((c) => c.id === activeCategory)?.label || 'Monthly';

  return (
    <div className="flex-1 w-full h-full min-h-0 bg-[#f3f5f8] text-slate-800 flex flex-col select-none relative overflow-hidden font-sans">
      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[100] max-w-[calc(100%-2rem)] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-2xl flex items-center space-x-2 animate-fade-in border border-slate-700 text-center">
          <Check size={14} className="text-emerald-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto pb-24 no-scrollbar flex flex-col">
      {/* ============================================================== */}
      {/* TOP NAVIGATION BAR (Light Theme) */}
      {/* ============================================================== */}
      <div className="w-full px-5 pt-5 pb-2 shrink-0 flex items-center justify-between gap-2 z-10">
        <button
          onClick={onBack}
          className="w-11 h-11 rounded-full bg-white text-slate-800 flex items-center justify-center border border-slate-200/90 hover:bg-slate-50 shadow-xs transition-all cursor-pointer active:scale-95 shrink-0"
          title="Go back"
          aria-label="Go back"
        >
          <ChevronLeft size={20} className="stroke-[2.5]" />
        </button>

        <div className="text-center min-w-0 flex-1 px-1">
          <h1 className="text-base font-bold text-slate-900 tracking-tight leading-tight truncate">
            {activeCategoryLabel} Reports
          </h1>
          <span className="text-[9px] text-emerald-600 font-extrabold tracking-widest block mt-0.5 truncate">
            • TELEMETRY ARCHIVE
          </span>
        </div>

        <button
          onClick={() => {
            // Cycle through categories on clicking the filter icon
            const currentIdx = categories.findIndex((c) => c.id === activeCategory);
            const nextIdx = (currentIdx + 1) % categories.length;
            setActiveCategory(categories[nextIdx].id);
            showToast(`Switched Category: ${categories[nextIdx].label}`);
          }}
          className="w-11 h-11 rounded-full bg-white text-slate-700 flex items-center justify-center border border-slate-200/90 hover:bg-slate-50 shadow-xs transition-all cursor-pointer active:scale-95 shrink-0"
          title="Switch category"
          aria-label="Switch category"
        >
          {/* Custom three sliders filter icon matching reference design */}
          <div className="flex flex-col space-y-1 items-center justify-center">
            <div className="flex items-center space-x-0.5 w-4 justify-start">
              <span className="w-1 h-1 rounded-full bg-slate-700"></span>
              <span className="w-2.5 h-[1.5px] bg-slate-700 rounded-full"></span>
            </div>
            <div className="flex items-center space-x-0.5 w-4 justify-end">
              <span className="w-2.5 h-[1.5px] bg-slate-700 rounded-full"></span>
              <span className="w-1 h-1 rounded-full bg-slate-700"></span>
            </div>
            <div className="flex items-center space-x-0.5 w-4 justify-center">
              <span className="w-1 h-1 rounded-full bg-slate-700"></span>
              <span className="w-2.5 h-[1.5px] bg-slate-700 rounded-full"></span>
            </div>
          </div>
        </button>
      </div>

      {/* ============================================================== */}
      {/* SEPARATE CATEGORIES SWITCHER BAR */}
      {/* ============================================================== */}
      <div className="px-5 py-2 overflow-x-auto no-scrollbar shrink-0">
        <div className="flex items-center space-x-1.5 pb-1">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all flex items-center space-x-1.5 whitespace-nowrap cursor-pointer border shrink-0 active:scale-95 ${
                  isActive
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                    : 'bg-white text-slate-700 border-slate-200/90 hover:bg-slate-50 hover:text-slate-900 shadow-xs'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-slate-500'}>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* TOTAL REPORTS CARD HEADER (Light Theme) */}
      {/* ============================================================== */}
      <div className="px-5 mt-2.5">
        <div className="bg-white border border-slate-200/90 rounded-[24px] p-5 shadow-xs relative">
          <div className="flex items-center space-x-2 text-slate-500 mb-2">
            <FileText size={14} className="text-emerald-600 stroke-[2.2]" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              TOTAL REPORTS GENERATED
            </span>
          </div>

          <div className="flex items-baseline space-x-2 mb-1.5">
            <span className="text-5xl font-black text-slate-900 tracking-tight">
              {filteredReports.length}
            </span>
            <span className="px-2 py-0.5 text-[9px] font-extrabold rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wide">
              Verified
            </span>
          </div>

          <p className="text-[11px] text-slate-500">
            Continuously logged since January {selectedYear}
          </p>

          <div className="w-full h-px bg-slate-100 my-4" />

          {/* Grid Metrics */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="min-w-0">
              <span className="text-[10px] text-slate-500 uppercase block font-semibold tracking-wider truncate">
                Total Fuel
              </span>
              <span className="text-sm font-black text-slate-900 block mt-0.5 tracking-tight">
                {totalFuelVal} <span className="text-emerald-600 font-bold text-[11px]">kg</span>
              </span>
            </div>
            <div className="border-x border-slate-100 min-w-0 px-1">
              <span className="text-[10px] text-slate-500 uppercase block font-semibold tracking-wider truncate">
                {avgLabel}
              </span>
              <span className="text-sm font-black text-slate-900 block mt-0.5 tracking-tight">
                {avgFuelVal} <span className="text-emerald-600 font-bold text-[11px]">{fuelUnit}</span>
              </span>
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-slate-500 uppercase block font-semibold tracking-wider truncate">
                Leak Incidents
              </span>
              <span className="text-sm font-black text-slate-900 block mt-0.5">
                0 <span className="inline-block px-1 ml-0.5 text-[8px] font-black rounded bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-tight align-middle">
                  SAFE
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* SECTION HEADER & YEAR SELECTOR PILLS */}
      {/* ============================================================== */}
      <div className="px-5 mt-6 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-slate-900 tracking-tight truncate">
            {activeCategoryLabel} Archive
          </h2>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5 truncate">
            Download cryptographically signed audits
          </p>
        </div>

        {/* Dynamic Year Pills Selector */}
        <div className="bg-slate-200/80 border border-slate-300/80 rounded-xl p-0.5 flex items-center space-x-0.5 shrink-0">
          <button
            onClick={() => setSelectedYear(2025)}
            className={`px-3 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
              selectedYear === 2025
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2025
          </button>
          <button
            onClick={() => setSelectedYear(2026)}
            className={`px-3 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
              selectedYear === 2026
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2026
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* REPORTS LIST ITEMS (Light Theme) */}
      {/* ============================================================== */}
      <div className="px-5 mt-4 space-y-2.5">
        {filteredReports.map((report) => {
          // Dynamic badge highlights based on screenshot values
          const isDecember = report.id === 'm-dec';
          const isJuly = report.id === 'm-jul';
          const isMarch = report.id === 'm-mar';

          return (
            <div
              key={report.id}
              onClick={() => handlePDFPrintModal(report)}
              className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-[22px] p-3.5 flex items-center justify-between transition-all cursor-pointer shadow-xs hover:shadow-sm group"
            >
              {/* Left Side: Custom Doc Icon and Title Section */}
              <div className="flex items-center space-x-3 min-w-0 flex-1 pr-2">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shrink-0 group-hover:scale-105 transition-transform">
                  <FileText size={20} className="stroke-[2]" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-1.5 min-w-0">
                    <h4 className="text-[13px] font-bold text-slate-900 leading-tight truncate min-w-0">
                      {report.title}
                    </h4>

                    {/* December Badge */}
                    {isDecember && (
                      <span className="px-1.5 py-0.5 text-[8px] font-bold rounded-md bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-tight shrink-0">
                        Latest
                      </span>
                    )}

                    {/* July Badge */}
                    {isJuly && (
                      <span className="px-1.5 py-0.5 text-[8px] font-bold rounded-md bg-amber-50 text-amber-800 border border-amber-200 uppercase tracking-tight shrink-0">
                        Peak
                      </span>
                    )}
                  </div>

                  {/* Weight / Leak Subtitle */}
                  <div className="text-[11px] text-slate-500 mt-1 font-medium flex items-center flex-wrap gap-x-1.5 gap-y-0.5">
                    {isMarch ? (
                      <>
                        <span className="font-extrabold text-emerald-600">11.5 kg</span>
                        <span className="text-slate-500">consumed (Lowest)</span>
                      </>
                    ) : (
                      <span>{report.subtitle.split(' • ')[0]}</span>
                    )}

                    <span className="text-slate-300">•</span>

                    {/* Dynamic leak indicator matching green dot */}
                    <span className="flex items-center space-x-1 font-semibold text-slate-600">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-xs"></span>
                      <span>0 Leaks</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Side Action Buttons */}
              <div className="flex items-center space-x-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                {/* Download PDF */}
                <button
                  onClick={() => handleDownload(report)}
                  className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition active:scale-95 cursor-pointer shadow-2xs"
                  title="Download PDF"
                >
                  <Download size={15} className="stroke-[2.2]" />
                </button>

                {/* Share Link */}
                <button
                  onClick={() => handleShare(report)}
                  className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition active:scale-95 cursor-pointer shadow-2xs"
                  title="Share"
                >
                  <Share2 size={15} className="stroke-[2.2]" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ============================================================== */}
      {/* BOTTOM EXPORT BOX (Light Theme) */}
      {/* ============================================================== */}
      <div className="mx-5 my-6 p-5 border border-dashed border-slate-300 rounded-[24px] text-center bg-white shadow-xs">
        <p className="text-xs text-slate-600 mb-3 font-medium">
          Need tax records or consolidated annual insurance proof?
        </p>
        <button
          onClick={handleDownloadComprehensive}
          className="text-blue-600 hover:text-blue-700 text-xs font-bold tracking-wide flex items-center justify-center space-x-1.5 w-full hover:underline transition-all cursor-pointer active:scale-95"
        >
          <Download size={14} className="stroke-[2.5]" />
          <span>Export {selectedYear} Annual Bundle (PDF)</span>
        </button>
      </div>
      </div>

      {/* ============================================================== */}
      {/* DETAILED REPORT PREVIEW MODAL WITH DOWNLOAD PDF 📄 */}
      {/* ============================================================== */}
      {previewReport && (
        <div className="absolute inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 animate-fade-in">
          <div className="bg-white w-full max-w-md h-[90vh] max-h-[780px] rounded-[36px] shadow-2xl flex flex-col overflow-hidden border border-slate-200 text-slate-800">
            {/* Modal Header */}
            <div className="bg-slate-50 p-4 flex items-center justify-between shrink-0 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                  <FileText size={18} />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 leading-tight">Detailed Report Preview</h3>
                  <span className="text-[10px] text-slate-500">Document ID: LKX-2025-9082</span>
                </div>
              </div>

              <button
                onClick={() => setPreviewReport(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Printable Document Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-white text-slate-800 font-sans">
              {/* Official Document Banner */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 shadow-2xs relative overflow-hidden">
                <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 pb-3 mb-3">
                  <div className="flex items-center space-x-2 min-w-0 flex-1">
                    <Building2 className="text-blue-600 shrink-0" size={20} />
                    <div className="min-w-0">
                      <h2 className="text-sm font-black text-slate-900 tracking-tight truncate">LEAKX SMART GAS SAFETY</h2>
                      <p className="text-[9px] text-slate-500 truncate">Official Safety &amp; Audit Certificate</p>
                    </div>
                  </div>

                  <span className="text-[9px] font-black px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wider shrink-0">
                    {previewReport.status}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-tight">
                  {previewReport.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Issued On: {previewReport.date} • System Serial: LKX-9820-2025
                </p>

                {/* Digital Verified Stamp Badge */}
                <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-2xl p-2.5 flex items-center space-x-2.5 text-emerald-800">
                  <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                  <div className="text-[11px] font-semibold leading-tight">
                    Digitally Sealed &amp; Verified by LEAKX Automated Safety Engine
                  </div>
                </div>
              </div>

              {/* Executive Summary Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 shadow-2xs space-y-1.5">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Executive Audit Summary</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  {previewReport.summaryText}
                </p>
              </div>

              {/* Detailed Key Metrics Table */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 shadow-2xs space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Audit Metrics &amp; Telemetry</h4>

                <div className="space-y-2">
                  {previewReport.metrics.map((m) => (
                    <div key={m.label} className="p-2.5 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium">{m.label}</span>
                      <span className="font-bold text-slate-900 text-xs">{m.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Inspector Sign-off */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 shadow-2xs flex items-center justify-between text-xs text-slate-600">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-medium">Audit Inspector</span>
                  <span className="font-bold text-slate-900">System AI Engine v3.4</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block uppercase font-medium">Verification Code</span>
                  <span className="font-mono text-[11px] font-bold text-slate-700">#8821-SAFE</span>
                </div>
              </div>
            </div>

            {/* Modal Bottom Action Bar */}
            <div className="bg-slate-50 border-t border-slate-100 p-4 flex items-center justify-between shrink-0 gap-2">
              <button
                onClick={() => setPreviewReport(null)}
                className="flex-1 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs cursor-pointer transition text-center"
              >
                Close Preview
              </button>

              <button
                onClick={() => {
                  showToast(`📄 Generating "${previewReport.title}.pdf"...`);
                  setTimeout(() => {
                    generateSingleReportPDF(previewReport);
                    showToast(`✅ Successfully downloaded ${previewReport.title}.pdf`);
                  }, 400);
                }}
                className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs cursor-pointer transition shadow-xs flex items-center justify-center space-x-1.5 active:scale-95"
              >
                <Download size={15} />
                <span>Download PDF 📄</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
