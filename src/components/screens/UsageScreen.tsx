import React, { useState, useMemo, useEffect } from 'react';
import {
  Bell,
  Settings,
  ChevronRight,
  ChevronLeft,
  Flame,
  ArrowDown,
  TrendingUp,
  Award,
  Download,
  Share2,
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Thermometer,
  Clock,
  Activity,
  Share,
  Power,
  RotateCcw,
  Zap,
  Calendar,
  CalendarDays,
  Sparkles,
  MessageSquare,
  Mail,
  Copy,
  Check,
  X,
} from 'lucide-react';
import { UnifiedHeader } from '../common/UnifiedHeader';
import { BarsWithTrendChart } from '../common/BarsWithTrendChart';
import {
  SculptedAlertEmblem,
  SculptedShieldEmblem,
  SculptedSignalEmblem,
} from '../common/BrandIcons';
import { DeviceStatus, GasSession, Screen } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import {
  generateMonthlyUsageReportPDF,
  generateDailyUsageReportPDF,
} from '../../utils/pdfGenerator';

interface UsageScreenProps {
  onNavigate: (screen: Screen) => void;
  deviceState?: DeviceStatus;
  currentScreen?: Screen;
}

interface DayData {
  day: number;
  valGrams: number;
  sessionsCount: number;
  status: 'NORMAL' | 'WARNING' | 'HIGH';
  dayOfWeek: number; // 0: Su, 1: Mo, 2: Tu, 3: We, 4: Th, 5: Fr, 6: Sa
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

// Helper to generate deterministic realistic monthly data
function generateMonthData(year: number, monthIndex: number) {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay(); // 0: Sun, 1: Mon...

  const days: DayData[] = [];
  let totalGrams = 0;
  let totalSessions = 0;
  let maxGrams = 0;
  let minGrams = 9999;
  let maxDay = 1;
  let minDay = 1;

  for (let d = 1; d <= daysInMonth; d++) {
    const seed = (year * 37 + (monthIndex + 1) * 19 + d * 13) % 100;
    let grams: number;
    let sessions: number;

    if (d === 12 || seed > 85) {
      grams = 620 + (seed % 70); // High > 600g
      sessions = 7 + (seed % 2);
    } else if (d === 2 || seed < 20) {
      grams = 180 + (seed % 110); // Low <= 300g
      sessions = 2 + (seed % 2);
    } else {
      grams = 320 + (seed % 240); // Med 301-600g
      sessions = 4 + (seed % 3);
    }

    if (d === 1) {
      grams = 240;
      sessions = 3;
    }

    const status: 'NORMAL' | 'WARNING' | 'HIGH' =
      grams > 600 ? 'HIGH' : grams > 300 ? 'WARNING' : 'NORMAL';

    const dayOfWeek = (firstDayOfWeek + (d - 1)) % 7;

    days.push({
      day: d,
      valGrams: grams,
      sessionsCount: sessions,
      status,
      dayOfWeek,
    });

    totalGrams += grams;
    totalSessions += sessions;

    if (grams > maxGrams) {
      maxGrams = grams;
      maxDay = d;
    }
    if (grams < minGrams) {
      minGrams = grams;
      minDay = d;
    }
  }

  const totalKg = (totalGrams / 1000).toFixed(1);
  const avgGramsPerDay = Math.round(totalGrams / daysInMonth);
  const totalMinutes = totalSessions * 35; // avg 35 min per session
  const totalHours = Math.floor(totalMinutes / 60);
  const remainMins = totalMinutes % 60;
  const durationFormatted = `${totalHours}h ${remainMins}m`;

  return {
    year,
    monthIndex,
    daysInMonth,
    firstDayOfWeek,
    days,
    totalGrams,
    totalKg,
    totalSessions,
    avgGramsPerDay,
    durationFormatted,
    highestDay: maxDay,
    lowestDay: minDay,
    highestDayText: `${MONTH_NAMES[monthIndex]} ${maxDay} (${maxGrams}g)`,
    lowestDayText: `${MONTH_NAMES[monthIndex]} ${minDay} (${minGrams}g)`,
  };
}

const DEFAULT_MONTHLY_SERIES = [
  { month: 'Jan', consumedKg: 11.4, sessionsCount: 58, estimatedCostInr: 725.04 },
  { month: 'Feb', consumedKg: 10.2, sessionsCount: 52, estimatedCostInr: 648.72 },
  { month: 'Mar', consumedKg: 11.8, sessionsCount: 60, estimatedCostInr: 750.48 },
  { month: 'Apr', consumedKg: 10.9, sessionsCount: 55, estimatedCostInr: 693.24 },
  { month: 'May', consumedKg: 12.1, sessionsCount: 62, estimatedCostInr: 769.56 },
  { month: 'Jun', consumedKg: 11.0, sessionsCount: 56, estimatedCostInr: 699.6 },
  { month: 'Jul', consumedKg: 10.6, sessionsCount: 54, estimatedCostInr: 674.16 },
  { month: 'Aug', consumedKg: 11.5, sessionsCount: 58, estimatedCostInr: 731.4 },
  { month: 'Sep', consumedKg: 10.8, sessionsCount: 54, estimatedCostInr: 686.88 },
  { month: 'Oct', consumedKg: 12.4, sessionsCount: 63, estimatedCostInr: 788.64 },
  { month: 'Nov', consumedKg: 11.7, sessionsCount: 59, estimatedCostInr: 744.12 },
  { month: 'Dec', consumedKg: 10.41, sessionsCount: 58, estimatedCostInr: 662.08 },
];

const DEFAULT_YEARLY_SERIES = [
  { year: '2024', consumedKg: 132.5, estimatedCostInr: 8427.0 },
  { year: '2025', consumedKg: 138.2, estimatedCostInr: 8789.52 },
  { year: '2026 YTD', consumedKg: 134.81, estimatedCostInr: 8573.92 },
];

interface DaySessionItem {
  id: number;
  name: string;
  onTime: string;
  offTime: string;
  durationMinutes: number;
  duration: string;
  grams: number;
  pct: number;
}

function buildDaySessions(totalGrams: number, sessionsCount: number): DaySessionItem[] {
  const count = Math.max(1, Math.min(sessionsCount, 6));
  const baseGrams = Math.floor(totalGrams / count);
  const remainder = totalGrams - baseGrams * count;
  const slots = [
    { onTime: '06:27 AM', offTime: '06:59 AM', mins: 32 },
    { onTime: '07:24 AM', offTime: '08:02 AM', mins: 38 },
    { onTime: '12:15 PM', offTime: '12:52 PM', mins: 37 },
    { onTime: '04:30 PM', offTime: '04:58 PM', mins: 28 },
    { onTime: '07:45 PM', offTime: '08:25 PM', mins: 40 },
    { onTime: '09:10 PM', offTime: '09:38 PM', mins: 28 },
  ];
  return Array.from({ length: count }).map((_, idx) => {
    const slot = slots[idx % slots.length];
    const grams = baseGrams + (idx === 0 ? remainder : 0);
    const pct = totalGrams > 0 ? Math.round((grams / totalGrams) * 100) : Math.round(100 / count);
    return {
      id: idx + 1,
      name: `Session ${idx + 1}`,
      onTime: slot.onTime,
      offTime: slot.offTime,
      durationMinutes: slot.mins,
      duration: `${slot.mins}m`,
      grams,
      pct,
    };
  });
}

function buildSmoothSvgPath(points: Array<{ x: number; y: number }>) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cpX1 = p0.x + (p1.x - p0.x) / 2.3;
    const cpY1 = p0.y;
    const cpX2 = p1.x - (p1.x - p0.x) / 2.3;
    const cpY2 = p1.y;
    d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export const UsageScreen: React.FC<UsageScreenProps> = ({
  onNavigate,
  deviceState = {
    isValveOpen: true,
    gasRemainingPercent: 82,
    gasRemainingKg: 11.6,
    daysEstimated: 34,
    batteryPercent: 94,
    temperature: 28,
    leakStatus: 'Safe',
    isEmergency: false,
    pressure: 1.02,
    gasFlowRate: 0.0,
    signalStrength: 92,
    lastUpdated: 'Just now',
    isValveLocked: false,
    isNightModeEnabled: true,
    nightModeStart: '10:00 PM',
    nightModeEnd: '6:00 AM',
    status: 'Normal',
  },
  currentScreen,
}) => {
  const [activeSubView, setActiveSubView] = useState<
    'main' | 'calendar-report' | 'day-usage' | 'session-detail' | 'distribution-detail' | 'total-usage'
  >(() => {
    if (currentScreen === 'usage-distribution-detail') return 'distribution-detail';
    if (currentScreen === 'usage-monthly-breakdown' || currentScreen === 'usage-detailed-report') return 'calendar-report';
    if (currentScreen === 'day-usage-detail') return 'day-usage';
    if (currentScreen === 'session-detail') return 'session-detail';
    return 'main';
  });

  useEffect(() => {
    if (currentScreen === 'usage-distribution-detail') {
      setActiveSubView('distribution-detail');
    } else if (currentScreen === 'usage-monthly-breakdown' || currentScreen === 'usage-detailed-report') {
      setActiveSubView('calendar-report');
    } else if (currentScreen === 'day-usage-detail') {
      setActiveSubView('day-usage');
    } else if (currentScreen === 'session-detail') {
      setActiveSubView('session-detail');
    } else if (currentScreen === 'usage') {
      setActiveSubView('main');
    }
  }, [currentScreen]);

  // Month and Year state for navigation (defaults to March 2025 as seen in report screens)
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number>(2); // March
  const [selectedDay, setSelectedDay] = useState<number>(12);
  const [selectedSessionId, setSelectedSessionId] = useState<number>(1);
  const [sessionTimelinePoint, setSessionTimelinePoint] = useState<number>(3);
  const [selectedDistributionFilter, setSelectedDistributionFilter] = useState<'low' | 'medium' | 'high'>('low');
  const [chartTimeframe, setChartTimeframe] = useState<'7days' | '30days' | '3months'>('30days');
  const [hoveredSplineDay, setHoveredSplineDay] = useState<number | null>(6);
  const [isGramFlowActive, setIsGramFlowActive] = useState<boolean>(true);
  const [breakdownPeriod, setBreakdownPeriod] = useState<'month' | 'quarter' | 'year'>('month');
  const [selectedBreakdownKey, setSelectedBreakdownKey] = useState<string | null>(null);
  const [trendWindow, setTrendWindow] = useState<'12M' | '6M' | '3M'>('12M');
  const [selectedTrendMonth, setSelectedTrendMonth] = useState<string>('Oct');
  const [pricing, setPricing] = useState<{ cylinderPriceInr: number; ratedFillKg: number; perKgInr: number }>({
    cylinderPriceInr: 903,
    ratedFillKg: 14.2,
    perKgInr: 63.59,
  });
  const [sessions, setSessions] = useState<GasSession[]>([]);
  const [monthlySeries, setMonthlySeries] = useState<
    Array<{ month: string; consumedKg: number; estimatedCostInr: number; sessionsCount: number }>
  >(DEFAULT_MONTHLY_SERIES);
  const [yearlySeries, setYearlySeries] = useState<
    Array<{ year: string; consumedKg: number; estimatedCostInr: number }>
  >(DEFAULT_YEARLY_SERIES);
  const [usageSummary, setUsageSummary] = useState<{
    totalConsumedThisMonthKg: number;
    totalEstimatedCostThisMonthInr: number;
    avgDailyKg: number;
    remainingKg: number;
    remainingPercent: number;
    estimatedRemainingDays: number | null;
    totalSessionsThisMonth: number;
  } | null>(null);
  const [usageDistribution, setUsageDistribution] = useState({
    low: { percent: 35, daysCount: 11, totalKg: 2.86, estimatedCostInr: 181.87 },
    medium: { percent: 45, daysCount: 13, totalKg: 4.68, estimatedCostInr: 297.6 },
    high: { percent: 20, daysCount: 6, totalKg: 2.87, estimatedCostInr: 182.5 },
  });
  const [trendSeries, setTrendSeries] = useState<
    Record<
      '7days' | '30days' | '3months',
      Array<{ day: number; label: string; val: number; x: number; y: number; estimatedCostInr?: number }>
    > | null
  >(null);
  const [priceInput, setPriceInput] = useState('903');
  const [pricingStatus, setPricingStatus] = useState<string | null>(null);
  const [calendarLowMaxGrams, setCalendarLowMaxGrams] = useState(300);
  const [calendarMedMaxGrams, setCalendarMedMaxGrams] = useState(600);

  const fetchUsageData = async () => {
    try {
      const res = await leakxApi.getUsage();
      if (res.pricing) {
        setPricing(res.pricing);
        setPriceInput(String(res.pricing.cylinderPriceInr));
      }
      if (res.sessions) {
        setSessions(res.sessions);
      }
      if (res.monthlySeries?.length) {
        setMonthlySeries(res.monthlySeries);
      }
      if (res.yearlySeries?.length) {
        setYearlySeries(res.yearlySeries);
      }
      if (res.summary) {
        setUsageSummary(res.summary);
      }
      if (res.usageDistribution) {
        setUsageDistribution(res.usageDistribution);
      }
      if (res.trendSeries) {
        setTrendSeries(res.trendSeries);
      }
      if (res.thresholds) {
        setCalendarLowMaxGrams(res.thresholds.calendarLowMaxGrams);
        setCalendarMedMaxGrams(res.thresholds.calendarMedMaxGrams);
      }
    } catch {
      // keep fallback state when offline
    }
  };

  useEffect(() => {
    fetchUsageData();
  }, []);

  const handleSavePricing = async () => {
    const parsed = parseFloat(priceInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setPricingStatus('Enter a valid INR cylinder price');
      return;
    }
    try {
      const res = await leakxApi.updatePricing(parsed, pricing.ratedFillKg);
      const perKg = Number((res.pricing.cylinderPriceInr / res.pricing.ratedFillKg).toFixed(2));
      setPricing({ ...res.pricing, perKgInr: perKg });
      await fetchUsageData();
      setPricingStatus('Pricing updated & synced');
    } catch {
      setPricingStatus('Failed to update pricing');
    }
    setTimeout(() => setPricingStatus(null), 2500);
  };

  const splinePoints = useMemo(() => {
    if (trendSeries && trendSeries[chartTimeframe]?.length) {
      return trendSeries[chartTimeframe];
    }
    if (chartTimeframe === '30days') {
      return [
        { day: 1, label: '1', val: 240, x: 40, y: 73 },
        { day: 3, label: '3', val: 340, x: 66, y: 57 },
        { day: 5, label: '5', val: 320, x: 92, y: 60 },
        { day: 6, label: '6', val: 480, x: 118, y: 31 },
        { day: 9, label: '9', val: 360, x: 144, y: 53 },
        { day: 11, label: '11', val: 300, x: 170, y: 62 },
        { day: 13, label: '13', val: 380, x: 196, y: 49 },
        { day: 16, label: '16', val: 240, x: 222, y: 73 },
        { day: 17, label: '17', val: 300, x: 248, y: 62 },
        { day: 18, label: '18', val: 290, x: 274, y: 64 },
        { day: 21, label: '21', val: 420, x: 300, y: 42 },
        { day: 23, label: '23', val: 300, x: 326, y: 62 },
        { day: 25, label: '25', val: 280, x: 352, y: 65 },
        { day: 27, label: '27', val: 270, x: 378, y: 66 },
        { day: 29, label: '29', val: 400, x: 404, y: 46 },
        { day: 30, label: '30', val: 430, x: 430, y: 39 },
      ];
    } else if (chartTimeframe === '7days') {
      return [
        { day: 1, label: 'D1', val: 310, x: 50, y: 66 },
        { day: 2, label: 'D2', val: 390, x: 113, y: 50 },
        { day: 3, label: 'D3', val: 340, x: 176, y: 60 },
        { day: 4, label: 'D4', val: 480, x: 239, y: 34 },
        { day: 5, label: 'D5', val: 360, x: 302, y: 56 },
        { day: 6, label: 'D6', val: 290, x: 365, y: 70 },
        { day: 7, label: 'D7', val: 410, x: 420, y: 46 },
      ];
    } else {
      return [
        { day: 1, label: 'Oct', val: 12400, x: 80, y: 42 },
        { day: 2, label: 'Nov', val: 11700, x: 240, y: 50 },
        { day: 3, label: 'Dec', val: 10410, x: 400, y: 62 },
      ];
    }
  }, [chartTimeframe, trendSeries]);

  const activePoint = useMemo(() => {
    return splinePoints.find((p) => p.day === hoveredSplineDay) || splinePoints[0];
  }, [splinePoints, hoveredSplineDay]);

  const curvePath = useMemo(() => {
    if (splinePoints.length < 2) return '';
    let d = `M ${splinePoints[0].x} ${splinePoints[0].y}`;
    for (let i = 0; i < splinePoints.length - 1; i++) {
      const p0 = splinePoints[i];
      const p1 = splinePoints[i + 1];
      const cpX1 = p0.x + (p1.x - p0.x) / 2.3;
      const cpY1 = p0.y;
      const cpX2 = p1.x - (p1.x - p0.x) / 2.3;
      const cpY2 = p1.y;
      d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
    return d;
  }, [splinePoints]);

  const areaPath = useMemo(() => {
    if (splinePoints.length < 2) return '';
    return `${curvePath} L ${splinePoints[splinePoints.length - 1].x} 95 L ${splinePoints[0].x} 95 Z`;
  }, [splinePoints, curvePath]);

  const yAxisLabels = useMemo(() => {
    if (chartTimeframe === '3months') {
      return ['20,000g', '10,000g', '0g'];
    } else if (chartTimeframe === '7days') {
      return ['600g', '300g', '0g'];
    }
    return ['600g', '300g', '0g'];
  }, [chartTimeframe]);

  // Monthly Breakdown data derived from leakxApi.getUsage() (Month / Quarter / Year)
  const breakdownChartData = useMemo(() => {
    if (breakdownPeriod === 'quarter') {
      const quarters = [
        { key: 'Q1', label: 'Q1', title: 'Q1 (Jan–Mar)', slice: monthlySeries.slice(0, 3) },
        { key: 'Q2', label: 'Q2', title: 'Q2 (Apr–Jun)', slice: monthlySeries.slice(3, 6) },
        { key: 'Q3', label: 'Q3', title: 'Q3 (Jul–Sep)', slice: monthlySeries.slice(6, 9) },
        { key: 'Q4', label: 'Q4', title: 'Q4 (Oct–Dec)', slice: monthlySeries.slice(9, 12) },
      ].map((q) => {
        const val = Number(q.slice.reduce((s, m) => s + m.consumedKg, 0).toFixed(2));
        const cost = Number(q.slice.reduce((s, m) => s + m.estimatedCostInr, 0).toFixed(2));
        const sess = q.slice.reduce((s, m) => s + m.sessionsCount, 0);
        return {
          key: q.key,
          label: q.label,
          title: q.title,
          val,
          cost,
          detail: `${sess} sessions`,
        };
      });
      const axisMax = 40;
      return {
        items: quarters,
        axisMax,
        ticks: [40, 30, 20, 10, 0],
      };
    }

    if (breakdownPeriod === 'year') {
      const years = yearlySeries.map((y) => {
        const cleanLabel = y.year.replace(' YTD', '');
        return {
          key: cleanLabel,
          label: cleanLabel,
          title: y.year,
          val: y.consumedKg,
          cost: y.estimatedCostInr,
          detail: y.year.includes('YTD') ? 'Year-to-date total' : 'Full calendar year',
        };
      });
      const maxVal = Math.max(160, ...years.map((y) => Math.ceil(y.val / 40) * 40));
      const step = maxVal / 4;
      return {
        items: years,
        axisMax: maxVal,
        ticks: [maxVal, step * 3, step * 2, step, 0],
      };
    }

    const months = monthlySeries.map((m) => ({
      key: m.month,
      label: m.month,
      title: `${m.month} 2026`,
      val: m.consumedKg,
      cost: m.estimatedCostInr,
      detail: `${m.sessionsCount} sessions`,
    }));
    const axisMax = 16;
    return {
      items: months,
      axisMax,
      ticks: [16, 12, 8, 4, 0],
    };
  }, [breakdownPeriod, monthlySeries, yearlySeries]);

  const activeBreakdownBar = useMemo(() => {
    const found = breakdownChartData.items.find((i) => i.key === selectedBreakdownKey);
    if (found) return found;
    return breakdownChartData.items.reduce(
      (best, cur) => (cur.val > best.val ? cur : best),
      breakdownChartData.items[0]
    );
  }, [breakdownChartData, selectedBreakdownKey]);

  // Trend Analysis spline data in distribution-detail wired to monthlySeries
  const distTrendData = useMemo(() => {
    const sliceCount = trendWindow === '3M' ? 3 : trendWindow === '6M' ? 6 : 12;
    const sliced = monthlySeries.slice(-sliceCount);
    const maxKg = Math.max(16, ...sliced.map((m) => Math.ceil(m.consumedKg / 4) * 4));
    const step = maxKg / 4;
    const ticks = [maxKg, step * 3, step * 2, step, 0];

    const startX = sliced.length <= 3 ? 36 : 14;
    const endX = sliced.length <= 3 ? 244 : 266;
    const spanX = sliced.length > 1 ? endX - startX : 0;

    const points = sliced.map((m, idx) => {
      const x = sliced.length > 1 ? Number((startX + (idx / (sliced.length - 1)) * spanX).toFixed(1)) : 140;
      // Map 0..maxKg onto y=72..10
      const ratio = Math.min(1, Math.max(0, m.consumedKg / maxKg));
      const y = Number((72 - ratio * 60).toFixed(1));
      return {
        ...m,
        x,
        y,
      };
    });

    const curve = buildSmoothSvgPath(points);
    const area =
      points.length >= 2
        ? `${curve} L ${points[points.length - 1].x} 75 L ${points[0].x} 75 Z`
        : '';

    return {
      points,
      ticks,
      curve,
      area,
    };
  }, [monthlySeries, trendWindow]);

  const activeDistTrendPoint = useMemo(() => {
    return (
      distTrendData.points.find((p) => p.month === selectedTrendMonth) ||
      distTrendData.points[distTrendData.points.length - 1]
    );
  }, [distTrendData, selectedTrendMonth]);

  const xAxisPoints = useMemo(() => {
    if (chartTimeframe === '3months' || chartTimeframe === '7days') {
      return splinePoints;
    }
    // For 30 days: display balanced milestone days across the month so full month is represented without overlapping
    const milestones = [1, 5, 9, 13, 18, 23, 27, 30];
    return splinePoints.filter((pt) => milestones.includes(pt.day) || pt.day === hoveredSplineDay);
  }, [chartTimeframe, splinePoints, hoveredSplineDay]);

  // Month navigation handlers
  const handlePrevMonth = () => {
    if (selectedMonthIndex === 0) {
      setSelectedMonthIndex(11);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonthIndex === 11) {
      setSelectedMonthIndex(0);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonthIndex((m) => m + 1);
    }
  };

  // Compute month data
  const currentMonthData = useMemo(() => {
    return generateMonthData(selectedYear, selectedMonthIndex);
  }, [selectedYear, selectedMonthIndex]);

  const selectedMonthTitle = `${MONTH_NAMES[selectedMonthIndex]} ${selectedYear}`;

  const handleDateClick = (day: number) => {
    setSelectedDay(day);
    setActiveSubView('day-usage');
  };

  const handleSessionClick = (sessionId: number) => {
    setSelectedSessionId(sessionId);
    setActiveSubView('session-detail');
  };

  const activeDayObj = currentMonthData.days.find((d) => d.day === selectedDay) || {
    day: selectedDay,
    valGrams: 240,
    sessionsCount: 3,
    status: 'NORMAL' as const,
    dayOfWeek: 2,
  };

  const activeDaySessions = useMemo(
    () => buildDaySessions(activeDayObj.valGrams, activeDayObj.sessionsCount),
    [activeDayObj.valGrams, activeDayObj.sessionsCount]
  );

  const activeDayDurationFormatted = useMemo(() => {
    const totalMins = activeDaySessions.reduce((s, item) => s + item.durationMinutes, 0);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  }, [activeDaySessions]);

  const activeSessionObj = useMemo(
    () => activeDaySessions.find((s) => s.id === selectedSessionId) || activeDaySessions[0],
    [activeDaySessions, selectedSessionId]
  );

  // Toast & Share Modal State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [shareTargetType, setShareTargetType] = useState<'monthly' | 'daily'>('monthly');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleDownloadMonthlyReport = () => {
    showToast(`📄 Generating Monthly Report PDF for ${selectedMonthTitle}...`);
    setTimeout(() => {
      generateMonthlyUsageReportPDF({
        monthTitle: selectedMonthTitle,
        daysInMonth: currentMonthData.daysInMonth,
        totalKg: currentMonthData.totalKg,
        totalSessions: currentMonthData.totalSessions,
        avgGramsPerDay: currentMonthData.avgGramsPerDay,
        durationFormatted: currentMonthData.durationFormatted,
        days: currentMonthData.days,
        highestDayText: currentMonthData.highestDayText,
        lowestDayText: currentMonthData.lowestDayText,
      });
      showToast(`✅ Monthly Report for ${selectedMonthTitle} downloaded!`);
    }, 350);
  };

  const handleDownloadDailyReport = () => {
    showToast(`📄 Generating Day ${selectedDay} Report PDF...`);
    setTimeout(() => {
      generateDailyUsageReportPDF({
        day: selectedDay,
        monthTitle: selectedMonthTitle,
        valGrams: activeDayObj.valGrams,
        sessionsCount: activeDaySessions.length,
        duration: activeDayDurationFormatted,
        status: activeDayObj.status,
        sessions: activeDaySessions.map((s) => ({
          id: s.id,
          name: s.name,
          onTime: s.onTime,
          offTime: s.offTime,
          duration: s.duration,
          grams: s.grams,
          pct: s.pct,
        })),
      });
      showToast(`✅ Day ${selectedDay} Usage Report downloaded!`);
    }, 350);
  };

  const handleOpenShareModal = (type: 'monthly' | 'daily') => {
    setShareTargetType(type);
    setIsCopied(false);
    setIsShareModalOpen(true);
  };

  const getShareText = () => {
    if (shareTargetType === 'monthly') {
      return `🔥 *LEAKX Monthly Gas Usage Report*
📅 Period: ${selectedMonthTitle} (${currentMonthData.daysInMonth} Days)
━━━━━━━━━━━━━━━━━━━━━
⚖️ Total Gas Consumed: ${currentMonthData.totalKg} kg
🍳 Cooking Sessions: ${currentMonthData.totalSessions} Sessions
📊 Daily Average: ${currentMonthData.avgGramsPerDay} g / day
⏱️ Active Cooking Duration: ${currentMonthData.durationFormatted}
🛡️ Sensor Safety & Leaks: 100% Normal (0 Leaks Detected)

Generated by LEAKX Smart Gas Monitoring App`;
    } else {
      const tierLabel = activeDayObj.status === 'HIGH' ? 'High' : activeDayObj.status === 'WARNING' ? 'Medium' : 'Low';
      return `🔥 *LEAKX Daily Gas Usage Report*
📅 Date: Day ${selectedDay} • ${selectedMonthTitle}
━━━━━━━━━━━━━━━━━━━━━
⚖️ Gas Consumed: ${activeDayObj.valGrams}g (${tierLabel} Usage)
🍳 Cooking Sessions: ${activeDaySessions.length} Sessions
⏱️ Active Cooking Duration: ${activeDayDurationFormatted}
⏰ First Usage: ${activeDaySessions[0]?.onTime || '06:27 AM'} | Last Usage: ${activeDaySessions[activeDaySessions.length - 1]?.offTime || '09:54 AM'}
🛡️ Safety & Valve Status: Normal • Safe Cooking (0 Leaks)

Generated by LEAKX Smart Gas Monitoring App`;
    }
  };

  const handleShareWhatsApp = () => {
    const text = getShareText();
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    showToast('💬 Opening WhatsApp...');
    setIsShareModalOpen(false);
  };

  const handleShareSMS = () => {
    const text = getShareText();
    window.location.href = `sms:?&body=${encodeURIComponent(text)}`;
    showToast('✉️ Opening Messages / SMS...');
    setIsShareModalOpen(false);
  };

  const handleShareMail = () => {
    const subject = shareTargetType === 'monthly'
      ? `LEAKX Monthly Gas Usage Report - ${selectedMonthTitle}`
      : `LEAKX Day ${selectedDay} Gas Usage Report - ${selectedMonthTitle}`;
    const text = getShareText();
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    showToast('📧 Opening Mail app...');
    setIsShareModalOpen(false);
  };

  const handleCopyReportText = async () => {
    const text = getShareText();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setIsCopied(true);
      showToast('📋 Report copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2500);
    } catch {
      showToast('📋 Report copied to clipboard!');
    }
  };

  const handleNativeShare = async () => {
    const text = getShareText();
    const title = shareTargetType === 'monthly'
      ? `LEAKX Monthly Gas Report - ${selectedMonthTitle}`
      : `LEAKX Day ${selectedDay} Gas Report - ${selectedMonthTitle}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text,
        });
        showToast('✅ Report shared!');
        setIsShareModalOpen(false);
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          handleCopyReportText();
        }
      }
    } else {
      handleCopyReportText();
    }
  };

  return (
    <div className="lx-page flex-1 w-full h-full min-h-0 flex flex-col select-none overflow-hidden">
      {/* ============================================================== */}
      {/* 1. MAIN USAGE OVERVIEW */}
      {/* ============================================================== */}
      {activeSubView === 'main' && (
        <div className="lx-page flex-1 w-full h-full overflow-y-auto pb-24 no-scrollbar flex flex-col">
          <UnifiedHeader
            title="Monitoring"
            subtitle="Live Consumption & Telemetry"
            rightSlot={
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('notifications')}
                  aria-label="Notifications"
                  className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                >
                  <Bell size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('settings')}
                  aria-label="Settings"
                  className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                >
                  <Settings size={18} />
                </button>
              </>
            }
          />

          {/* Contextual Arrow-Style Back Control placed directly beneath the Monitoring area */}
          <div className="px-4 pt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              aria-label="Back to Dashboard"
              className="lx-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-2xl text-xs font-display font-bold text-[#091220] cursor-pointer active:scale-95 transition-transform"
            >
              <ArrowLeft size={15} className="text-[#0891B2] shrink-0" />
              <span>Back to Home</span>
            </button>
            <span className="font-mono-tech text-[10px] font-semibold text-[#0891B2]">
              Live Telemetry View
            </span>
          </div>

          {/* Monitoring Horizons & Calendar Quick Access */}
          <div className="px-4 mt-3">
            <div className="lx-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="lx-label">Monitoring Windows</p>
                  <h3 className="font-display text-[14px] font-bold text-[#091220]">
                    Session, Day &amp; Month
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSubView('calendar-report')}
                  className="lx-btn-primary px-3 py-2 text-[11px] flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <CalendarDays size={13} />
                  <span>Calendar View</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSessionId(1);
                    setActiveSubView('session-detail');
                  }}
                  className="lx-card-inset p-3 text-left cursor-pointer hover:bg-[#091220]/10 transition-colors min-w-0"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="lx-label whitespace-nowrap">ON/OFF Session</span>
                    <Power size={12} className="text-[#0891B2] shrink-0" />
                  </div>
                  <p className="font-mono-tech text-[15px] font-bold text-[#091220] mt-1 whitespace-nowrap">
                    {sessions[0] ? `${sessions[0].estimatedConsumedKg.toFixed(2)} kg` : '0.21 kg'}
                  </p>
                  <p className="text-[10px] font-medium text-[#091220] whitespace-nowrap">
                    {sessions[0] ? `${sessions[0].durationMinutes}m burn` : '50m burn'} • Logs
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSubView('day-usage')}
                  className="lx-card-inset p-3 text-left cursor-pointer hover:bg-[#091220]/10 transition-colors min-w-0"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="lx-label whitespace-nowrap">1 Day Usage</span>
                    <Clock size={12} className="text-emerald-600 shrink-0" />
                  </div>
                  <p className="font-mono-tech text-[15px] font-bold text-[#091220] mt-1 whitespace-nowrap">
                    {(usageSummary?.avgDailyKg ?? 0.38).toFixed(2)} kg
                  </p>
                  <p className="text-[10px] font-medium text-[#091220] whitespace-nowrap">Daily breakdown</p>
                </button>

                <div className="lx-card-inset p-3 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="lx-label whitespace-nowrap">1 Week Usage</span>
                    <Activity size={12} className="text-indigo-600 shrink-0" />
                  </div>
                  <p className="font-mono-tech text-[15px] font-bold text-[#091220] mt-1 whitespace-nowrap">
                    {((usageSummary?.avgDailyKg ?? 0.38) * 7).toFixed(2)} kg
                  </p>
                  <p className="text-[10px] font-medium text-[#091220] whitespace-nowrap">7-day rolling</p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveSubView('calendar-report')}
                  className="lx-card-inset p-3 text-left cursor-pointer hover:bg-[#091220]/10 transition-colors min-w-0"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="lx-label whitespace-nowrap">1 Month Usage</span>
                    <Calendar size={12} className="text-amber-600 shrink-0" />
                  </div>
                  <p className="font-mono-tech text-[15px] font-bold text-[#091220] mt-1 whitespace-nowrap">
                    {(usageSummary?.totalConsumedThisMonthKg ?? 10.41).toFixed(1)} kg
                  </p>
                  <p className="text-[10px] font-medium text-[#091220] whitespace-nowrap">Monthly calendar</p>
                </button>
              </div>
            </div>
          </div>

          {/* Figma 01a KPI Trio + Gas Remaining Hero Card */}
          <div className="px-4 mt-4 space-y-3">
            <div className="lx-card p-4 sm:p-5 space-y-3.5">
              <div className="flex justify-between items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="lx-label">Tank Reserve (Gas Remaining)</p>
                  <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                    <h2 className="font-mono-tech text-2xl sm:text-3xl font-black text-[#091220] whitespace-nowrap">
                      {deviceState.gasRemainingKg} kg
                    </h2>
                    <span className="font-mono-tech text-xs font-bold text-[#0891B2] whitespace-nowrap">
                      ({deviceState.gasRemainingPercent}%)
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-[#0891B2] mt-0.5 truncate">
                    {deviceState.daysEstimated !== null ? `~${deviceState.daysEstimated} days remaining` : 'Steady household level'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="lx-label">Daily Avg</p>
                  <h3 className="font-mono-tech text-lg font-black text-[#091220] mt-1">
                    {(usageSummary?.avgDailyKg ?? 0.38).toFixed(2)} kg
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#091220]/10">
                <div className="lx-card-inset px-1.5 py-2.5 text-center min-w-0">
                  <p className="lx-label !text-[9px] !tracking-normal whitespace-nowrap">Last Month</p>
                  <p className="font-mono-tech text-xs font-black text-[#091220] mt-0.5 whitespace-nowrap">
                    {(monthlySeries[monthlySeries.length - 2]?.consumedKg ?? 11.7).toFixed(1)} kg
                  </p>
                </div>
                <div className="lx-card-inset px-1.5 py-2.5 text-center min-w-0">
                  <p className="lx-label !text-[9px] !tracking-normal whitespace-nowrap">This Month</p>
                  <p className="font-mono-tech text-xs font-black text-[#0891B2] mt-0.5 whitespace-nowrap">
                    {(usageSummary?.totalConsumedThisMonthKg ?? 10.41).toFixed(1)} kg
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSubView('total-usage')}
                  className="lx-card-inset px-1.5 py-2.5 text-center min-w-0 cursor-pointer hover:border-[#0891B2]/45 transition-colors"
                >
                  <p className="lx-label !text-[9px] !tracking-normal !text-[#0891B2] whitespace-nowrap">All-Time</p>
                  <p className="font-mono-tech text-xs font-black text-[#091220] mt-0.5 whitespace-nowrap">
                    134.8 kg &rsaquo;
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Dynamic Usage Insights Card */}
          <div className="px-4 mt-4">
            <div className="lx-card p-4 sm:p-5">
              <h3 className="lx-section-title mb-3">Usage Insights ({MONTH_NAMES[selectedMonthIndex]})</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleDateClick(currentMonthData.highestDay)}
                  className="lx-card-inset p-3 text-left min-w-0 cursor-pointer hover:border-[#0891B2]/40 transition-colors"
                >
                  <p className="lx-label truncate">Highest Usage</p>
                  <p className="font-mono-tech text-xs font-black text-[#091220] mt-1 truncate">
                    {currentMonthData.highestDayText}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleDateClick(currentMonthData.lowestDay)}
                  className="lx-card-inset p-3 text-left min-w-0 cursor-pointer hover:border-[#0891B2]/40 transition-colors"
                >
                  <p className="lx-label truncate">Lowest Usage</p>
                  <p className="font-mono-tech text-xs font-black text-[#0891B2] mt-1 truncate">
                    {currentMonthData.lowestDayText}
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Monthly Gas Usage Overview Card */}
          <div className="px-4 mt-4">
            <div className="lx-card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="min-w-0 flex-1">
                  <h3 className="lx-section-title truncate">Monthly Gas Usage</h3>
                </div>
                <span className="font-mono-tech text-xs font-bold text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35 px-3 py-1 rounded-full shrink-0">
                  2026
                </span>
              </div>

              {/* Y-Axis Grid & Bar Chart */}
              <div className="lx-card-inset p-3 pt-4 pb-2">
                <div className="h-40 flex items-end justify-between gap-1.5 relative z-10">
                  {monthlySeries.map((item, idx) => {
                    const isActive = idx === selectedMonthIndex;
                    const maxMonthlyKg = Math.max(15, ...monthlySeries.map((m) => m.consumedKg));
                    return (
                      <button
                        key={item.month}
                        type="button"
                        onClick={() => {
                          setSelectedMonthIndex(idx);
                          setSelectedYear(2026);
                          setActiveSubView('calendar-report');
                        }}
                        className="flex-1 min-w-0 h-full flex flex-col justify-end items-center group cursor-pointer"
                        title={`${item.month}: ${item.consumedKg} kg`}
                      >
                        <div
                          className={`w-full rounded-t-lg transition-all duration-300 ${
                            isActive
                              ? 'bg-gradient-to-t from-[#0891B2] to-cyan-300 shadow-[0_0_10px_rgba(8,145,178,0.35)]'
                              : 'bg-[#0891B2]/20 group-hover:bg-[#0891B2]/45'
                          }`}
                          style={{
                            height: `${(item.consumedKg / maxMonthlyKg) * 100}%`,
                            minHeight: '8px',
                          }}
                        />
                        <span
                          className={`font-mono-tech text-[9px] mt-2 font-bold truncate max-w-full ${
                            isActive ? 'text-[#0891B2]' : 'text-[#091220]'
                          }`}
                        >
                          {item.month}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Usage Distribution Donut Card */}
          <div className="px-4 mt-4">
            <div
              onClick={() => setActiveSubView('distribution-detail')}
              className="lx-card p-4 sm:p-5 cursor-pointer hover:border-[#0891B2]/50 transition-all group"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="min-w-0 flex-1">
                  <h3 className="lx-section-title truncate">Usage Distribution</h3>
                  <p className="text-[12px] text-[#091220] mt-0.5 truncate">By consumption level</p>
                </div>
                <div className="flex items-center gap-1 text-xs font-display font-bold text-[#0891B2] group-hover:translate-x-0.5 transition-transform shrink-0 whitespace-nowrap">
                  <span>Breakdown</span>
                  <ChevronRight size={16} className="text-[#0891B2]" />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-3">
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    {(() => {
                      const c = 226.19;
                      const lowLen = (usageDistribution.low.percent / 100) * c;
                      const medLen = (usageDistribution.medium.percent / 100) * c;
                      const highLen = (usageDistribution.high.percent / 100) * c;
                      return (
                        <>
                          <circle cx="50" cy="50" r="36" fill="none" stroke="#10B981" strokeWidth="13" strokeDasharray={`${lowLen} ${c}`} strokeDashoffset="0" />
                          <circle cx="50" cy="50" r="36" fill="none" stroke="#0891B2" strokeWidth="13" strokeDasharray={`${medLen} ${c}`} strokeDashoffset={`-${lowLen}`} />
                          <circle cx="50" cy="50" r="36" fill="none" stroke="#F59E0B" strokeWidth="13" strokeDasharray={`${highLen} ${c}`} strokeDashoffset={`-${lowLen + medLen}`} />
                        </>
                      );
                    })()}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="lx-label !text-[9px]">Total</span>
                    <span className="font-mono-tech text-base font-black text-[#091220]">100%</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs min-w-0 flex-1 pl-2">
                  <div className="lx-card-inset flex items-center justify-between gap-2 px-2.5 py-1.5">
                    <span className="flex items-center gap-2 text-[#091220] font-medium truncate min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                      <span className="truncate">Low Usage</span>
                    </span>
                    <span className="font-mono-tech font-bold text-[#0891B2] shrink-0">{usageDistribution.low.percent}%</span>
                  </div>

                  <div className="lx-card-inset flex items-center justify-between gap-2 px-2.5 py-1.5">
                    <span className="flex items-center gap-2 text-[#091220] font-medium truncate min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0891B2] shrink-0" />
                      <span className="truncate">Medium Usage</span>
                    </span>
                    <span className="font-mono-tech font-bold text-[#0891B2] shrink-0">{usageDistribution.medium.percent}%</span>
                  </div>

                  <div className="lx-card-inset flex items-center justify-between gap-2 px-2.5 py-1.5">
                    <span className="flex items-center gap-2 text-[#091220] font-medium truncate min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                      <span className="truncate">High Usage</span>
                    </span>
                    <span className="font-mono-tech font-bold text-[#091220] shrink-0">{usageDistribution.high.percent}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Summary Rows */}
          <div className="px-4 mt-4 pb-4">
            <div className="flex items-center justify-between gap-2 mb-3 px-1">
              <h3 className="lx-section-title">
                Monthly Summary
              </h3>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono-tech text-xs font-bold text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35 px-2.5 py-0.5 rounded-full shrink-0">
                  2026
                </span>
                <button
                  type="button"
                  onClick={() => setActiveSubView('total-usage')}
                  className="text-xs font-display font-bold text-[#0891B2] hover:underline flex items-center gap-0.5 cursor-pointer shrink-0"
                >
                  <span>View All</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {monthlySeries.slice(0, 3).map((m, idx) => {
                const prevKg = idx === 0 ? monthlySeries[11]?.consumedKg || m.consumedKg : monthlySeries[idx - 1].consumedKg;
                const isUp = m.consumedKg >= prevKg;
                const pct = Math.min(100, Math.round((m.consumedKg / 15) * 100));
                return (
                  <div
                    key={m.month}
                    onClick={() => {
                      setSelectedMonthIndex(idx);
                      setSelectedYear(2026);
                      setActiveSubView('calendar-report');
                    }}
                    className="lx-card p-3.5 flex items-center justify-between gap-2 cursor-pointer hover:border-[#0891B2]/40 transition-all active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="font-mono-tech text-xs font-black text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35 px-2.5 py-1.5 rounded-xl shrink-0">
                        {m.month}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-display text-xs font-bold text-[#091220] truncate">{MONTH_NAMES[idx]}</h4>
                        <div className="lx-card-inset w-28 max-w-full h-2 !rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-[#0891B2] to-[#0891B2] rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono-tech text-xs font-black text-[#091220] whitespace-nowrap">{m.consumedKg} kg</div>
                      <div className={`text-[10px] font-bold flex items-center justify-end gap-0.5 mt-0.5 whitespace-nowrap ${isUp ? 'text-[#0891B2]' : 'text-[#091220]'}`}>
                        {isUp ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                        <span>vs prev</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Estimated INR Cost & Cylinder Pricing Card */}
            <div className="lx-card p-4 space-y-3 mt-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h4 className="lx-section-title truncate">
                    Estimated Gas Cost (INR)
                  </h4>
                  <p className="text-[12px] text-[#091220] leading-snug mt-0.5">
                    Estimated at <span className="font-mono-tech font-semibold text-[#091220]">₹{pricing.perKgInr.toFixed(2)}/kg</span> ({pricing.ratedFillKg} kg cylinder @ <span className="font-mono-tech">₹{pricing.cylinderPriceInr}</span>)
                  </p>
                </div>
                <span className="text-[10px] font-display font-bold px-2 py-0.5 rounded-full bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35 uppercase shrink-0">
                  Estimated
                </span>
              </div>

              {sessions.length > 0 && (
                <div className="lx-card-inset p-3 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#091220] font-medium min-w-0 truncate">
                    Recent {sessions.length} logged sessions
                  </span>
                  <span className="font-mono-tech font-black text-[#0891B2] shrink-0 whitespace-nowrap">
                    Est. ₹
                    {sessions
                      .reduce((sum, s) => sum + (s.estimatedCostInr || 0), 0)
                      .toFixed(0)}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="lx-input flex-1 min-w-0 font-mono-tech text-xs font-bold"
                  placeholder="Cylinder price (INR)"
                  aria-label="Cylinder price in INR"
                />
                <button
                  type="button"
                  onClick={handleSavePricing}
                  className="lx-btn-primary min-h-[46px] px-4 text-xs cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Update Price
                </button>
              </div>
              {pricingStatus && (
                <p className="text-[11px] font-semibold text-[#0891B2]">{pricingStatus}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. USAGE DISTRIBUTION DETAIL SCREEN */}
      {/* ============================================================== */}
      {activeSubView === 'distribution-detail' && (
        <div className="lx-page flex-1 flex flex-col select-none pb-24 no-scrollbar overflow-y-auto">
          <UnifiedHeader
            title="Usage Distribution"
            subtitle="Gas Consumption Breakdown"
            onBack={() => {
              if (currentScreen === 'usage-distribution-detail') {
                onNavigate('usage');
              } else {
                setActiveSubView('main');
              }
            }}
            rightSlot={
              <div className="lx-header-btn flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-display font-bold shrink-0 whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-[#0891B2] animate-pulse shrink-0" />
                <span>Live Data</span>
              </div>
            }
          >
            {/* Glowing 3-Segment Ring Chart inside Header */}
            <div className="flex flex-col items-center justify-center pt-1 pb-1">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90 drop-shadow-sm" viewBox="0 0 120 120">
                  <defs>
                    <linearGradient id="distTealGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#0891B2" />
                      <stop offset="100%" stopColor="#0891B2" />
                    </linearGradient>
                    <linearGradient id="distBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#0891B2" />
                    </linearGradient>
                    <linearGradient id="distRedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#F43F5E" />
                      <stop offset="100%" stopColor="#E11D48" />
                    </linearGradient>
                  </defs>

                  {(() => {
                    const c = 251.33;
                    const lowLen = Math.max(0, (usageDistribution.low.percent / 100) * c - 2);
                    const medLen = Math.max(0, (usageDistribution.medium.percent / 100) * c - 2);
                    const highLen = Math.max(0, (usageDistribution.high.percent / 100) * c - 2);
                    const lowOff = 0;
                    const medOff = -(usageDistribution.low.percent / 100) * c;
                    const highOff = -((usageDistribution.low.percent + usageDistribution.medium.percent) / 100) * c;
                    return (
                      <>
                        <circle
                          cx="60"
                          cy="60"
                          r="40"
                          fill="none"
                          stroke="url(#distTealGrad)"
                          strokeWidth={selectedDistributionFilter === 'low' ? 14 : 8}
                          strokeDasharray={`${lowLen} ${c}`}
                          strokeDashoffset={lowOff}
                          strokeLinecap="round"
                          className="transition-all duration-300"
                          style={{ opacity: selectedDistributionFilter === 'low' ? 1.0 : 0.45 }}
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="40"
                          fill="none"
                          stroke="url(#distBlueGrad)"
                          strokeWidth={selectedDistributionFilter === 'medium' ? 14 : 8}
                          strokeDasharray={`${medLen} ${c}`}
                          strokeDashoffset={medOff}
                          strokeLinecap="round"
                          className="transition-all duration-300"
                          style={{ opacity: selectedDistributionFilter === 'medium' ? 1.0 : 0.45 }}
                        />
                        <circle
                          cx="60"
                          cy="60"
                          r="40"
                          fill="none"
                          stroke="url(#distRedGrad)"
                          strokeWidth={selectedDistributionFilter === 'high' ? 14 : 8}
                          strokeDasharray={`${highLen} ${c}`}
                          strokeDashoffset={highOff}
                          strokeLinecap="round"
                          className="transition-all duration-300"
                          style={{ opacity: selectedDistributionFilter === 'high' ? 1.0 : 0.45 }}
                        />
                      </>
                    );
                  })()}
                </svg>

                {/* Inside details text block */}
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] text-[#0891B2] font-display font-bold uppercase tracking-wider block">
                    {selectedDistributionFilter === 'low' ? 'Low Usage' : selectedDistributionFilter === 'medium' ? 'Medium' : 'High Usage'}
                  </span>
                  <span className="font-mono-tech text-3xl font-black text-white tracking-tight leading-none mt-1">
                    {selectedDistributionFilter === 'low'
                      ? `${usageDistribution.low.percent}%`
                      : selectedDistributionFilter === 'medium'
                        ? `${usageDistribution.medium.percent}%`
                        : `${usageDistribution.high.percent}%`}
                  </span>
                  <Flame
                    size={18}
                    className={`mt-1.5 transition-all ${
                      selectedDistributionFilter === 'low'
                        ? 'text-emerald-400 fill-emerald-400'
                        : selectedDistributionFilter === 'medium'
                        ? 'text-[#0891B2] fill-[#0891B2]'
                        : 'text-rose-400 fill-rose-400'
                    }`}
                  />
                </div>
              </div>

              {/* Horizontal Pill Indicators */}
              <div className="grid grid-cols-3 gap-1.5 mt-3 text-[11px] w-full">
                <button
                  type="button"
                  onClick={() => setSelectedDistributionFilter('low')}
                  className={`min-w-0 py-2 px-1.5 rounded-full font-display font-bold transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95 whitespace-nowrap ${
                    selectedDistributionFilter === 'low'
                      ? 'bg-white text-[#08111E] shadow-md font-black border border-white'
                      : 'bg-white/15 text-white border border-white/20 hover:bg-white/25'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-[#0891B2] shrink-0" />
                  <span className="truncate">Low <span className="font-mono-tech">{usageDistribution.low.percent}%</span></span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDistributionFilter('medium')}
                  className={`min-w-0 py-2 px-1.5 rounded-full font-display font-bold transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95 whitespace-nowrap ${
                    selectedDistributionFilter === 'medium'
                      ? 'bg-white text-[#08111E] shadow-md font-black border border-white'
                      : 'bg-white/15 text-white border border-white/20 hover:bg-white/25'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-[#0891B2] shrink-0" />
                  <span className="truncate">Med <span className="font-mono-tech">{usageDistribution.medium.percent}%</span></span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDistributionFilter('high')}
                  className={`min-w-0 py-2 px-1.5 rounded-full font-display font-bold transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95 whitespace-nowrap ${
                    selectedDistributionFilter === 'high'
                      ? 'bg-white text-[#08111E] shadow-md font-black border border-white'
                      : 'bg-white/15 text-white border border-white/20 hover:bg-white/25'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                  <span className="truncate">High <span className="font-mono-tech">{usageDistribution.high.percent}%</span></span>
                </button>
              </div>
            </div>
          </UnifiedHeader>

          {/* Detailed Cards Region */}
          <div className="px-4 mt-4 relative z-20 space-y-3.5 pb-6">
            {/* Card 1: Low Usage */}
            <div
              onClick={() => setSelectedDistributionFilter('low')}
              className={`lx-card p-4 sm:p-5 transition-all cursor-pointer relative group ${
                selectedDistributionFilter === 'low'
                  ? '!border-[#0891B2] ring-2 ring-[#0891B2]/25'
                  : 'hover:border-[#0891B2]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-sm flex items-center justify-center shrink-0">
                    <SculptedShieldEmblem className="w-8 h-8" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="lx-section-title truncate">
                      Low Usage
                    </h4>
                    <span className="font-mono-tech text-[11px] text-[#091220] mt-0.5 font-medium block truncate">
                      &lt; 0.3 kg/day
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono-tech px-3 py-1 text-xs font-black rounded-full bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35">
                    {usageDistribution.low.percent}%
                  </span>
                  <ChevronRight size={16} className="text-[#091220] group-hover:text-[#091220] transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>

              <div className="lx-card-inset w-full h-2.5 !rounded-full my-3.5 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-[#0891B2] to-[#0891B2] rounded-full transition-all duration-700"
                  style={{ width: `${usageDistribution.low.percent}%` }}
                />
              </div>

              <div className="flex justify-between items-center gap-2 text-xs font-semibold">
                <span className="text-[#091220] min-w-0 truncate">
                  <span className="font-mono-tech font-bold text-[#091220]">{usageDistribution.low.daysCount}</span> days/month
                </span>
                <span className="font-mono-tech text-[#0891B2] font-bold shrink-0 whitespace-nowrap">
                  {usageDistribution.low.totalKg} kg • Est. ₹{usageDistribution.low.estimatedCostInr}
                </span>
              </div>
            </div>

            {/* Card 2: Medium Usage */}
            <div
              onClick={() => setSelectedDistributionFilter('medium')}
              className={`lx-card p-4 sm:p-5 transition-all cursor-pointer relative group ${
                selectedDistributionFilter === 'medium'
                  ? '!border-[#0891B2] ring-2 ring-[#0891B2]/25'
                  : 'hover:border-[#0891B2]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-sm flex items-center justify-center shrink-0">
                    <SculptedSignalEmblem className="w-8 h-8" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="lx-section-title truncate">
                      Medium Usage
                    </h4>
                    <span className="font-mono-tech text-[11px] text-[#091220] mt-0.5 font-medium block truncate">
                      0.3–0.6 kg/day
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono-tech px-3 py-1 text-xs font-black rounded-full bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35">
                    {usageDistribution.medium.percent}%
                  </span>
                  <ChevronRight size={16} className="text-[#091220] group-hover:text-[#091220] transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>

              <div className="lx-card-inset w-full h-2.5 !rounded-full my-3.5 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-[#0891B2] to-[#0891B2] rounded-full transition-all duration-700"
                  style={{ width: `${usageDistribution.medium.percent}%` }}
                />
              </div>

              <div className="flex justify-between items-center gap-2 text-xs font-semibold">
                <span className="text-[#091220] min-w-0 truncate">
                  <span className="font-mono-tech font-bold text-[#091220]">{usageDistribution.medium.daysCount}</span> days/month
                </span>
                <span className="font-mono-tech text-[#0891B2] font-bold shrink-0 whitespace-nowrap">
                  {usageDistribution.medium.totalKg} kg • Est. ₹{usageDistribution.medium.estimatedCostInr}
                </span>
              </div>
            </div>

            {/* Card 3: High Usage */}
            <div
              onClick={() => setSelectedDistributionFilter('high')}
              className={`lx-card p-4 sm:p-5 transition-all cursor-pointer relative group ${
                selectedDistributionFilter === 'high'
                  ? '!border-[#091220] ring-2 ring-[#091220]/25'
                  : 'hover:border-[#091220]/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-sm flex items-center justify-center shrink-0">
                    <SculptedAlertEmblem className="w-8 h-8" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="lx-section-title truncate">
                      High Usage
                    </h4>
                    <span className="font-mono-tech text-[11px] text-[#091220] mt-0.5 font-medium block truncate">
                      &gt; 0.6 kg/day
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono-tech px-3 py-1 text-xs font-black rounded-full bg-[#08111E]/10 text-[#091220] border border-[#091220]/20">
                    {usageDistribution.high.percent}%
                  </span>
                  <ChevronRight size={16} className="text-[#091220] group-hover:text-[#091220] transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>

              <div className="lx-card-inset w-full h-2.5 !rounded-full my-3.5 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 to-amber-500 rounded-full transition-all duration-700"
                  style={{ width: `${usageDistribution.high.percent}%` }}
                />
              </div>

              <div className="flex justify-between items-center gap-2 text-xs font-semibold">
                <span className="text-[#091220] min-w-0 truncate">
                  <span className="font-mono-tech font-bold text-[#091220]">{usageDistribution.high.daysCount}</span> days/month
                </span>
                <span className="font-mono-tech text-[#091220] font-bold shrink-0 whitespace-nowrap">
                  {usageDistribution.high.totalKg} kg • Est. ₹{usageDistribution.high.estimatedCostInr}
                </span>
              </div>
            </div>

            {/* Card 4: Monthly Breakdown Chart Card */}
            <div className="lx-card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-xl bg-[#0891B2]/10 text-[#0891B2] flex items-center justify-center shrink-0 border border-[#0891B2]/35">
                    <Calendar size={18} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="lx-section-title truncate">
                      Monthly Breakdown
                    </h3>
                    <p className="text-[11px] text-[#091220] truncate">
                      {breakdownPeriod === 'month'
                        ? '12 Months (Jan–Dec)'
                        : breakdownPeriod === 'quarter'
                        ? 'Quarterly Totals (Q1–Q4)'
                        : 'Annual Totals (2024–2026)'}
                    </p>
                  </div>
                </div>

                <span className="font-mono-tech text-[11px] font-bold text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35 px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap">
                  {activeBreakdownBar.val} kg
                </span>
              </div>

              {/* Segmented Control */}
              <div className="lx-card-inset w-full grid grid-cols-3 gap-1 p-1 mb-4">
                {([
                  { id: 'month', label: 'Month' },
                  { id: 'quarter', label: 'Quarter' },
                  { id: 'year', label: 'Year' },
                ] as const).map((tab) => {
                  const isActive = breakdownPeriod === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setBreakdownPeriod(tab.id);
                        setSelectedBreakdownKey(null);
                      }}
                      className={`py-1.5 px-2 text-xs rounded-xl font-display transition-all cursor-pointer whitespace-nowrap truncate ${
                        isActive
                          ? 'bg-[#08111E] text-white font-bold shadow-xs'
                          : 'text-[#091220] font-semibold hover:text-[#091220]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Bar Graph */}
              <div className="relative pt-3 pb-1">
                <div className="font-mono-tech absolute left-0 top-1 bottom-6 flex flex-col justify-between text-[9px] text-[#091220] font-medium">
                  {breakdownChartData.ticks.map((tick) => (
                    <span key={tick}>{tick}</span>
                  ))}
                </div>

                <div
                  className={`h-32 flex items-end justify-between pl-7 pr-1 relative z-10 ${
                    breakdownPeriod === 'month' ? 'gap-1' : 'gap-4'
                  }`}
                >
                  {breakdownChartData.items.map((item) => {
                    const isSelected = activeBreakdownBar.key === item.key;
                    const pctHeight = Math.min(100, Math.max(8, (item.val / breakdownChartData.axisMax) * 100));
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setSelectedBreakdownKey(item.key)}
                        className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer active:scale-95 transition-all min-w-0"
                        title={`${item.title}: ${item.val} kg`}
                      >
                        <div
                          className={`w-full max-w-[44px] rounded-t-md transition-all duration-300 ${
                            isSelected
                              ? 'bg-gradient-to-t from-[#0891B2] to-[#0891B2] ring-2 ring-[#0891B2]/30'
                              : 'bg-gradient-to-t from-[#0891B2]/75 to-[#0891B2]/75 opacity-80 group-hover:opacity-100'
                          }`}
                          style={{
                            height: `${pctHeight}%`,
                            minHeight: '8px',
                          }}
                        />
                        <span
                          className={`font-mono-tech text-[9px] mt-1.5 truncate max-w-full ${
                            isSelected ? 'text-[#0891B2] font-extrabold' : 'text-[#091220] font-semibold'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Bar Inspection Readout */}
              <div className="mt-3 pt-2.5 border-t border-[#091220]/20 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-display font-bold text-[#091220]">
                  {activeBreakdownBar.title} · <span className="text-[#091220] font-medium">{activeBreakdownBar.detail}</span>
                </span>
                <span className="font-mono-tech font-bold text-[#0891B2] whitespace-nowrap">
                  {activeBreakdownBar.val} kg · Est. ₹{Math.round(activeBreakdownBar.cost).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Card 5: Trend Analysis */}
            <div className="lx-card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] border border-[#091220]/10 shadow-sm flex items-center justify-center shrink-0">
                    <SculptedSignalEmblem className="w-6 h-6" />
                  </div>
                  <h3 className="lx-section-title truncate">
                    Trend Analysis
                  </h3>
                </div>

                {/* Compact Inline Window Selector (12M | 6M | 3M) */}
                <div className="lx-card-inset !rounded-full p-0.5 flex items-center shrink-0">
                  {(['12M', '6M', '3M'] as const).map((win) => {
                    const isActive = trendWindow === win;
                    return (
                      <button
                        key={win}
                        type="button"
                        onClick={() => {
                          setTrendWindow(win);
                          const sliceCount = win === '3M' ? 3 : win === '6M' ? 6 : 12;
                          const sliced = monthlySeries.slice(-sliceCount);
                          if (!sliced.some((m) => m.month === selectedTrendMonth)) {
                            setSelectedTrendMonth(sliced[sliced.length - 1]?.month || 'Dec');
                          }
                        }}
                        className={`px-2.5 py-1 font-mono-tech text-[11px] font-bold rounded-full transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-[#08111E] text-white shadow-2xs'
                            : 'text-[#091220] hover:text-[#091220]'
                        }`}
                      >
                        {win}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Point Inspection Pill */}
              {activeDistTrendPoint && (
                <div className="lx-card-inset mb-2 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-display font-bold text-[#091220]">
                    {activeDistTrendPoint.month} 2026{' '}
                    <span className="font-medium text-[#091220]">
                      ({activeDistTrendPoint.sessionsCount} sessions)
                    </span>
                  </span>
                  <span className="font-mono-tech font-bold text-[#0891B2] whitespace-nowrap">
                    {activeDistTrendPoint.consumedKg.toFixed(1)} kg · Est. ₹
                    {Math.round(activeDistTrendPoint.estimatedCostInr).toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              {/* Spline Area Chart */}
              <div className="relative pt-2 pb-1">
                <div className="font-mono-tech absolute left-0 top-1 bottom-6 flex flex-col justify-between text-[9px] text-[#091220] font-medium">
                  {distTrendData.ticks.map((tick) => (
                    <span key={tick}>{tick}</span>
                  ))}
                </div>

                <div className="h-32 pl-6 pr-1 relative z-10">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 280 80" fill="none">
                    <defs>
                      <linearGradient id="trendSplineTealGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0891B2" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#0891B2" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {distTrendData.area && (
                      <path d={distTrendData.area} fill="url(#trendSplineTealGrad)" />
                    )}

                    {distTrendData.curve && (
                      <path
                        d={distTrendData.curve}
                        stroke="#0891B2"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        fill="none"
                      />
                    )}

                    {activeDistTrendPoint && (
                      <line
                        x1={activeDistTrendPoint.x}
                        y1={activeDistTrendPoint.y}
                        x2={activeDistTrendPoint.x}
                        y2="75"
                        stroke="#0891B2"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                        strokeOpacity="0.55"
                      />
                    )}

                    {distTrendData.points.map((pt) => {
                      const isActive = activeDistTrendPoint?.month === pt.month;
                      return (
                        <g key={pt.month}>
                          {isActive && (
                            <circle cx={pt.x} cy={pt.y} r="7" fill="#0891B2" fillOpacity="0.18" />
                          )}
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isActive ? 4.5 : 3.2}
                            fill={isActive ? '#0891B2' : '#ffffff'}
                            stroke={isActive ? '#ffffff' : '#0891B2'}
                            strokeWidth="2"
                            className="pointer-events-none"
                          />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="12"
                            fill="transparent"
                            className="cursor-pointer"
                            onClick={() => setSelectedTrendMonth(pt.month)}
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="flex justify-between pl-6 pr-1 font-mono-tech text-[9px] text-[#091220] font-medium mt-1">
                  {distTrendData.points.map((pt) => {
                    const isActive = activeDistTrendPoint?.month === pt.month;
                    return (
                      <button
                        key={pt.month}
                        type="button"
                        onClick={() => setSelectedTrendMonth(pt.month)}
                        className={`cursor-pointer transition-colors ${
                          isActive ? 'text-[#0891B2] font-extrabold' : 'text-[#091220] hover:text-[#091220]'
                        }`}
                      >
                        {pt.month}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. COMBINED MONTHLY GAS USAGE SCREEN */}
      {/* ============================================================== */}
      {activeSubView === 'calendar-report' && (
        <div className="lx-page flex-1 flex flex-col select-none pb-24 no-scrollbar overflow-y-auto">
          <UnifiedHeader
            title={selectedMonthTitle}
            subtitle="Monthly Gas Consumption & Calendar"
            onBack={() => setActiveSubView('main')}
            rightSlot={
              <button
                type="button"
                onClick={handleDownloadMonthlyReport}
                className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                title="Download Monthly Report PDF"
                aria-label="Download Monthly Report PDF"
              >
                <Download size={16} />
              </button>
            }
          >
            {/* Inset Interactive Month Switcher */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous Month"
                className="lx-header-btn w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
              >
                <ChevronLeft size={16} />
              </button>

              <div className="text-center min-w-0 flex-1">
                <h2 className="font-display text-sm font-bold text-white truncate">{selectedMonthTitle}</h2>
                <span className="font-mono-tech text-[10px] text-[#0891B2] font-semibold block">
                  {currentMonthData.daysInMonth} days
                </span>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next Month"
                className="lx-header-btn w-8 h-8 rounded-xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Figma 02 Obsidian Header KPI Summary Row */}
            <div className="grid grid-cols-3 gap-2 mt-2.5 text-center">
              <div className="rounded-xl bg-white/[0.08] border border-white/10 py-1.5 px-2 min-w-0">
                <p className="font-mono-tech text-xs font-bold text-white truncate">{currentMonthData.avgGramsPerDay}g</p>
                <p className="text-[9px] font-semibold text-[#0891B2] truncate">Daily Avg</p>
              </div>
              <div className="rounded-xl bg-white/[0.08] border border-white/10 py-1.5 px-2 min-w-0">
                <p className="font-mono-tech text-xs font-bold text-white truncate">Day {currentMonthData.highestDay}</p>
                <p className="text-[9px] font-semibold text-[#0891B2] truncate">Peak Day</p>
              </div>
              <div className="rounded-xl bg-white/[0.08] border border-white/10 py-1.5 px-2 min-w-0">
                <p className="font-mono-tech text-xs font-bold text-[#0891B2] truncate">{currentMonthData.totalKg} kg</p>
                <p className="text-[9px] font-medium text-white/75 truncate">Month Total</p>
              </div>
            </div>
          </UnifiedHeader>

          {/* Section 1: Gas Consumption Chart */}
          <div className="px-4 mt-4 relative z-20">
            <div className="lx-card p-4 sm:p-5 relative overflow-hidden">
              {/* Top Row: Clean Title and Functional Gram Flow Toggle */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="min-w-0 flex-1">
                  <h3 className="lx-section-title truncate">
                    Gas Consumption
                  </h3>
                  <p className="text-[12px] text-[#091220] mt-0.5 truncate">
                    {chartTimeframe === '7days'
                      ? '7-Day consumption trend'
                      : chartTimeframe === '3months'
                      ? 'Quarterly consumption trend'
                      : 'Daily consumption curve'}
                  </p>
                </div>

                {/* Trend Overlay Interactive Toggle */}
                <button
                  onClick={() => setIsGramFlowActive(!isGramFlowActive)}
                  type="button"
                  title={isGramFlowActive ? 'Trend Line active (tap to hide overlay)' : 'Tap to show Trend Line overlay'}
                  className={`flex items-center gap-1.5 text-xs font-display font-bold px-2.5 py-1 rounded-full border transition-all cursor-pointer active:scale-95 shrink-0 whitespace-nowrap ${
                    isGramFlowActive
                      ? 'bg-[#0891B2]/10 text-[#0891B2] border-[#0891B2]/35'
                      : 'lx-card-inset text-[#091220]'
                  }`}
                >
                  <Flame size={13} className={isGramFlowActive ? 'text-[#0891B2]' : 'text-[#091220]'} />
                  <span>Trend Line</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isGramFlowActive ? 'bg-[#0891B2]' : 'bg-slate-400'
                    }`}
                  />
                </button>
              </div>

              {/* Second Row: Range Selector and Unit Indicator */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="lx-card-inset p-0.5 !rounded-full flex items-center">
                  {([
                    { id: '7days', label: '7 Days' },
                    { id: '30days', label: '30 Days' },
                    { id: '3months', label: '3 Months' }
                  ] as const).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setChartTimeframe(tab.id);
                        if (tab.id === '30days') setHoveredSplineDay(6);
                        if (tab.id === '7days') setHoveredSplineDay(4);
                        if (tab.id === '3months') setHoveredSplineDay(2);
                      }}
                      className={`font-display text-[11px] py-1.5 px-2.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                        chartTimeframe === tab.id
                          ? 'bg-[#08111E] text-white shadow-xs font-bold'
                          : 'text-[#091220] hover:text-[#091220] font-medium'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <span className="text-[11px] text-[#091220] font-medium whitespace-nowrap shrink-0">
                  Unit: <span className="font-mono-tech font-semibold text-[#091220]">Grams (g)</span>
                </span>
              </div>

              {/* Analytics 16 Style: Bars with Trend Line (Hover preview, Click to toggle, Click CTA/2nd tap to open page) */}
              <BarsWithTrendChart
                points={splinePoints.map((pt) => ({
                  id: pt.day,
                  label: pt.label,
                  value: pt.val,
                  unitLabel: `${pt.val.toLocaleString('en-IN')}g Used`,
                  secondaryLabel:
                    'estimatedCostInr' in pt && pt.estimatedCostInr
                      ? `Est. ₹${pt.estimatedCostInr}`
                      : undefined,
                }))}
                selectedId={activePoint?.day ?? splinePoints[0]?.day ?? 1}
                onSelect={(id) => {
                  setHoveredSplineDay(Number(id));
                }}
                onOpenDetail={(id) => {
                  const numId = Number(id);
                  setHoveredSplineDay(numId);
                  if (chartTimeframe === '3months') {
                    setActiveSubView('distribution-detail');
                  } else {
                    handleDateClick(numId);
                  }
                }}
                openDetailLabel={(pt) =>
                  chartTimeframe === '3months' ? `Open ${pt.label} Breakdown` : `Open Day ${pt.label}`
                }
                showTrendLine={isGramFlowActive}
                unitSuffix="g"
                activeSummaryTitle={
                  activePoint
                    ? chartTimeframe === '3months'
                      ? `${activePoint.label} 2026`
                      : `Day ${activePoint.day} · ${MONTH_NAMES[selectedMonthIndex]}`
                    : undefined
                }
              />
            </div>
          </div>

          {/* Section 2: Clean Minimal Native Mobile Calendar */}
          <div className="px-4 mt-4">
            <div className="lx-card p-4 sm:p-5">
              {/* Month/Year Header with Navigation Controls */}
              <div className="flex items-center justify-between gap-2 mb-3 px-1">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    aria-label="Previous Month"
                    className="lx-btn-secondary w-8 h-8 !rounded-full flex items-center justify-center text-[#091220] hover:text-[#091220] cursor-pointer shrink-0"
                    title="Previous month"
                  >
                    <ChevronLeft size={16} className="stroke-[2.5]" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <h3 className="lx-section-title truncate">
                      {selectedMonthTitle}
                    </h3>
                    <p className="text-[11px] text-[#091220] truncate">
                      Tap any date for daily breakdown
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono-tech text-[10px] font-bold text-[#0891B2] bg-[#0891B2]/10 px-2.5 py-1 rounded-full border border-[#0891B2]/35 whitespace-nowrap">
                    {currentMonthData.daysInMonth} Days
                  </span>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    aria-label="Next Month"
                    className="lx-btn-secondary w-8 h-8 !rounded-full flex items-center justify-center text-[#091220] hover:text-[#091220] cursor-pointer shrink-0"
                    title="Next month"
                  >
                    <ChevronRight size={16} className="stroke-[2.5]" />
                  </button>
                </div>
              </div>

              {/* 7-Column Weekday Labels */}
              <div className="grid grid-cols-7 gap-1 text-center lx-label !text-[10px] py-1.5">
                <span>Su</span>
                <span>Mo</span>
                <span>Tu</span>
                <span>We</span>
                <span>Th</span>
                <span>Fr</span>
                <span>Sa</span>
              </div>

              <div className="border-b border-[#091220]/20 mb-2" />

              {/* Native Mobile Calendar Grid with Green / Blue / Red Usage Status */}
              <div className="grid grid-cols-7 gap-y-2 gap-x-1 sm:gap-x-1.5 text-center">
                {Array.from({ length: currentMonthData.firstDayOfWeek }).map((_, emptyIdx) => (
                  <div key={`empty-${emptyIdx}`} className="h-14 sm:h-16" />
                ))}

                {currentMonthData.days.map((d) => {
                  const isHigh = d.valGrams > calendarMedMaxGrams;
                  const isMed = d.valGrams > calendarLowMaxGrams && d.valGrams <= calendarMedMaxGrams;
                  const isActive = d.day === selectedDay;

                  const cellClasses =
                    'bg-white/90 border-[#091220]/15 hover:bg-white';

                  const badgeClasses = isHigh
                    ? 'bg-red-600 text-white'
                    : isMed
                    ? 'bg-blue-600 text-white'
                    : 'bg-emerald-600 text-white';

                  const valTextClasses = isActive ? 'text-[#0891B2]' : 'text-[#091220]';

                  return (
                    <button
                      key={d.day}
                      onClick={() => handleDateClick(d.day)}
                      type="button"
                      className={`group relative flex flex-col items-center justify-between py-1.5 px-0.5 min-h-[58px] sm:min-h-[62px] rounded-xl border cursor-pointer transition-all active:scale-95 ${cellClasses} ${
                        isActive
                          ? 'ring-2 ring-[#0891B2] ring-offset-2 ring-offset-white shadow-sm scale-105 z-10'
                          : 'shadow-2xs'
                      }`}
                      aria-label={`Day ${d.day}, ${d.valGrams} grams, ${isHigh ? 'High' : isMed ? 'Medium' : 'Low'} usage`}
                    >
                      <div
                        className={`font-mono-tech w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs font-bold transition-transform group-hover:scale-105 ${badgeClasses}`}
                      >
                        {d.day}
                      </div>

                      <span className={`font-mono-tech text-[10px] sm:text-[11px] font-semibold leading-none tracking-tight mt-1 ${valTextClasses}`}>
                        {d.valGrams}g
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Calendar Legend: Green (Low) / Blue (Medium) / Red (High) with Unified Typography */}
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-4 pt-3.5 border-t border-[#091220]/20 text-xs font-medium">
                <div className="lx-card-inset flex items-center gap-1.5 px-2.5 py-1 rounded-full">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                  <span className="text-[11px] font-semibold text-[#091220]">
                    Low <span className="font-mono-tech font-normal">≤{calendarLowMaxGrams}g</span>
                  </span>
                </div>
                <div className="lx-card-inset flex items-center gap-1.5 px-2.5 py-1 rounded-full">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0" />
                  <span className="text-[11px] font-semibold text-[#091220]">
                    Medium <span className="font-mono-tech font-normal">{calendarLowMaxGrams + 1}–{calendarMedMaxGrams}g</span>
                  </span>
                </div>
                <div className="lx-card-inset flex items-center gap-1.5 px-2.5 py-1 rounded-full">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 shrink-0" />
                  <span className="text-[11px] font-semibold text-[#091220]">
                    High <span className="font-mono-tech font-normal">&gt;{calendarMedMaxGrams}g</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Monthly Summary Card */}
          <div className="px-4 mt-4">
            <div className="lx-card p-4 sm:p-5 space-y-3">
              <h3 className="lx-section-title px-1">
                Monthly Summary
              </h3>

              <div className="space-y-3 text-xs px-1">
                <div className="flex items-center justify-between gap-2 py-1 border-b border-[#091220]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-200/75 shrink-0">
                      <RotateCcw size={14} />
                    </span>
                    <span className="font-semibold text-[#091220] truncate">Total Gas Consumed</span>
                  </div>
                  <span className="font-mono-tech font-black text-[#0891B2] text-xs shrink-0 whitespace-nowrap">
                    {currentMonthData.totalKg} kg ({currentMonthData.totalGrams} g)
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1 border-b border-[#091220]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200/75 shrink-0">
                      <Activity size={14} />
                    </span>
                    <span className="font-semibold text-[#091220] truncate">Average Daily Usage</span>
                  </div>
                  <span className="font-mono-tech font-black text-[#0891B2] text-xs shrink-0 whitespace-nowrap">
                    {currentMonthData.avgGramsPerDay} g / day
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1 border-b border-[#091220]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200/75 shrink-0">
                      <ArrowUpRight size={14} />
                    </span>
                    <span className="font-semibold text-[#091220] truncate">Highest Usage Day</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDateClick(currentMonthData.highestDay)}
                    className="font-mono-tech font-black text-[#091220] text-xs hover:underline flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                    title={`Click to view Day ${currentMonthData.highestDay} sessions`}
                  >
                    <span>{currentMonthData.highestDayText}</span>
                    <ChevronRight size={13} className="stroke-[2.5]" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 py-1 border-b border-[#091220]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-200/75 shrink-0">
                      <ArrowDownRight size={14} />
                    </span>
                    <span className="font-semibold text-[#091220] truncate">Lowest Usage Day</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDateClick(currentMonthData.lowestDay)}
                    className="font-mono-tech font-black text-[#0891B2] text-xs hover:underline flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                    title={`Click to view Day ${currentMonthData.lowestDay} sessions`}
                  >
                    <span>{currentMonthData.lowestDayText}</span>
                    <ChevronRight size={13} className="stroke-[2.5]" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 py-1 border-b border-[#091220]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-200/75 shrink-0">
                      <Zap size={14} />
                    </span>
                    <span className="font-semibold text-[#091220] truncate">Total Sessions</span>
                  </div>
                  <span className="font-mono-tech font-black text-[#0891B2] text-xs shrink-0 whitespace-nowrap">
                    {currentMonthData.totalSessions} sessions
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-200/75 shrink-0">
                      <Clock size={14} />
                    </span>
                    <span className="font-semibold text-[#091220] truncate">Total Duration</span>
                  </div>
                  <span className="font-mono-tech font-black text-[#091220] text-xs shrink-0 whitespace-nowrap">
                    {currentMonthData.durationFormatted}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3B: Figma 02 Consumption Insights & Gas Remaining */}
          <div className="px-4 mt-4 space-y-3.5">
            <div className="lx-card p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="lx-section-title">Consumption &amp; Safety Insights</h3>
                <span className="font-mono-tech text-[10px] font-bold text-[#0891B2]">3 KEY TIPS</span>
              </div>
              {[
                {
                  num: 1,
                  title: `Daily average ${currentMonthData.avgGramsPerDay}g across ${currentMonthData.totalSessions} sessions`,
                },
                {
                  num: 2,
                  title: `Peak burn reached on ${currentMonthData.highestDayText}; lowest on ${currentMonthData.lowestDayText}`,
                },
                {
                  num: 3,
                  title: `Cylinder currently holds ${deviceState.gasRemainingKg} kg (~${deviceState.daysEstimated ?? 25} days left)`,
                },
              ].map((tip) => (
                <div key={tip.num} className="lx-card-inset px-3 py-2 flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#08111E] text-white font-mono-tech text-[10px] font-bold flex items-center justify-center shrink-0">
                    {tip.num}
                  </span>
                  <p className="text-[11px] font-medium text-[#091220] leading-snug">{tip.title}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Organized Interactive Day Explorer Card */}
          <div className="px-4 mt-4 pb-6">
            <div className="lx-card p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-200/75 shrink-0">
                    <CalendarDays size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="lx-section-title truncate">
                      Explore Daily Sessions
                    </h3>
                    <p className="text-[11px] text-[#091220] truncate">
                      Inspect ON/OFF events, flow graph &amp; burner rates
                    </p>
                  </div>
                </div>
                <span className="font-display text-[10px] font-bold text-[#0891B2] bg-[#0891B2]/10 px-2 py-0.5 rounded-md border border-[#0891B2]/35 shrink-0">
                  Interactive
                </span>
              </div>

              {/* Quick Jump Buttons */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleDateClick(currentMonthData.highestDay)}
                  className="lx-card-inset p-3 text-left transition-all cursor-pointer active:scale-95 group hover:border-[#091220]/20"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="lx-label !text-[#091220]">
                      Peak Day
                    </span>
                    <ChevronRight size={13} className="text-[#091220] group-hover:text-[#091220] transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <span className="font-mono-tech text-xs font-black text-[#091220] block">
                    Day {currentMonthData.highestDay}
                  </span>
                  <span className="text-[11px] text-[#091220] font-medium block mt-0.5 truncate">
                    Highest volume
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDateClick(currentMonthData.lowestDay)}
                  className="lx-card-inset p-3 text-left transition-all cursor-pointer active:scale-95 group hover:border-[#0891B2]"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="lx-label !text-[#0891B2]">
                      Efficient Day
                    </span>
                    <ChevronRight size={13} className="text-[#091220] group-hover:text-[#0891B2] transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <span className="font-mono-tech text-xs font-black text-[#091220] block">
                    Day {currentMonthData.lowestDay}
                  </span>
                  <span className="text-[11px] text-[#091220] font-medium block mt-0.5 truncate">
                    Lowest consumption
                  </span>
                </button>
              </div>

              {/* Primary Action Button */}
              <button
                type="button"
                onClick={() => handleDateClick(selectedDay)}
                className="lx-btn-primary w-full py-3 px-4 flex items-center justify-center gap-2 text-xs cursor-pointer"
              >
                <Sparkles size={15} className="shrink-0" />
                <span className="truncate">
                  Open Day {selectedDay} ({MONTH_NAMES[selectedMonthIndex]} {selectedYear}) Details
                </span>
                <ChevronRight size={15} className="shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. DAY USAGE SCREEN */}
      {/* ============================================================== */}
      {activeSubView === 'day-usage' && (
        <div className="lx-page flex-1 flex flex-col select-none pb-24 no-scrollbar overflow-y-auto">
          <UnifiedHeader
            title={`Day ${selectedDay} • Usage`}
            subtitle={selectedMonthTitle}
            onBack={() => setActiveSubView('calendar-report')}
            rightSlot={
              <>
                <button
                  type="button"
                  onClick={handleDownloadDailyReport}
                  aria-label="Download Daily Report"
                  className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  title="Download Daily Report PDF"
                >
                  <Download size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenShareModal('daily')}
                  aria-label="Share Daily Report"
                  className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  title="Share Daily Report"
                >
                  <Share2 size={16} />
                </button>
              </>
            }
          >
            {/* 3 Metric Pills */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-2.5 min-w-0">
                <span className="font-mono-tech text-base font-black text-white block truncate">{activeDayObj.valGrams}g</span>
                <span className="text-[10px] text-[#0891B2] mt-0.5 block font-medium">Gas Used</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-2.5 min-w-0">
                <span className="font-mono-tech text-base font-black text-white block">{activeDaySessions.length}</span>
                <span className="text-[10px] text-[#0891B2] mt-0.5 block font-medium">Sessions</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-2.5 min-w-0">
                <span className="font-mono-tech text-base font-black text-white block truncate">{activeDayDurationFormatted}</span>
                <span className="text-[10px] text-[#0891B2] mt-0.5 block font-medium">Duration</span>
              </div>
            </div>

            <div className="flex justify-center mt-2.5">
              <span
                className={`font-display text-[10px] font-bold px-3.5 py-1 rounded-full border border-white/20 flex items-center gap-1.5 bg-white/10 backdrop-blur-xs ${
                  activeDayObj.status === 'HIGH'
                    ? 'text-white'
                    : activeDayObj.status === 'WARNING'
                    ? 'text-[#0891B2]'
                    : 'text-[#0891B2]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    activeDayObj.status === 'HIGH'
                      ? 'bg-[#091220]'
                      : activeDayObj.status === 'WARNING'
                      ? 'bg-[#091220]'
                      : 'bg-[#0891B2]'
                  }`}
                />
                <span>
                  {activeDayObj.status === 'HIGH' ? 'HIGH USAGE' : activeDayObj.status === 'WARNING' ? 'MEDIUM USAGE' : 'LOW USAGE'}
                </span>
              </span>
            </div>
          </UnifiedHeader>

          {/* Used Sessions Cards Grid */}
          <div className="px-4 mt-4 relative z-20">
            <div className="lx-card p-4 sm:p-5">
              <div className="lx-section-title mb-3 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0891B2]/10 text-[#0891B2] flex items-center justify-center text-xs border border-[#0891B2]/35 shrink-0">
                  <Zap size={13} />
                </span>
                <span className="truncate">
                  Day {selectedDay} — Used {activeDaySessions.length} Times
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="lx-card-inset p-3 flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200/80 shrink-0">
                    <Power size={14} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="lx-label !text-[9px] block truncate">ON Events</span>
                    <span className="font-mono-tech font-bold text-[#0891B2] text-sm">{activeDaySessions.length}</span>
                  </div>
                </div>

                <div className="lx-card-inset p-3 flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200/80 shrink-0">
                    <Power size={14} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="lx-label !text-[9px] block truncate">OFF Events</span>
                    <span className="font-mono-tech font-bold text-[#091220] text-sm">{activeDaySessions.length}</span>
                  </div>
                </div>

                <div className="lx-card-inset p-3 flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-200/80 shrink-0">
                    <Clock size={14} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="lx-label !text-[9px] block truncate">First Usage</span>
                    <span className="font-mono-tech font-bold text-[#0891B2] text-xs truncate block">
                      {activeDaySessions[0]?.onTime || '06:27 AM'}
                    </span>
                  </div>
                </div>

                <div className="lx-card-inset p-3 flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-200/80 shrink-0">
                    <Clock size={14} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="lx-label !text-[9px] block truncate">Last Usage</span>
                    <span className="font-mono-tech font-bold text-[#091220] text-xs truncate block">
                      {activeDaySessions[activeDaySessions.length - 1]?.offTime || '09:54 AM'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Session History List */}
          <div className="px-4 mt-4 space-y-3">
            <h3 className="lx-section-title px-1">
              Session History
            </h3>

            {activeDaySessions.map((s) => (
              <div
                key={s.id}
                onClick={() => handleSessionClick(s.id)}
                className="lx-card p-4 cursor-pointer hover:border-[#0891B2]/40 transition-all active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="font-mono-tech w-7 h-7 rounded-full bg-[#0891B2]/10 text-[#0891B2] text-xs font-black flex items-center justify-center border border-[#0891B2]/35 shrink-0">
                      {s.id}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-display text-xs font-bold text-[#091220] truncate">{s.name}</h4>
                      <span className="text-[11px] text-[#091220] font-medium">
                        <span className="font-mono-tech font-semibold">{s.pct}%</span> of daily total
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono-tech text-xs font-black text-[#0891B2] block">{s.grams}g</span>
                    <span className="font-mono-tech text-[10px] text-[#091220] font-medium">{s.duration}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 py-1">
                  <div className="lx-card-inset flex-1 min-w-0 p-2.5 flex items-center gap-2">
                    <Power size={13} className="text-[#0891B2] stroke-[2.5] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <span className="lx-label !text-[9px] block">ON</span>
                      <span className="font-mono-tech text-xs font-bold text-[#0891B2] whitespace-nowrap">{s.onTime}</span>
                    </div>
                  </div>

                  <ChevronRight size={14} className="text-[#091220] shrink-0" />

                  <div className="lx-card-inset flex-1 min-w-0 p-2.5 flex items-center gap-2">
                    <Power size={13} className="text-[#091220] stroke-[2.5] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <span className="lx-label !text-[9px] block">OFF</span>
                      <span className="font-mono-tech text-xs font-bold text-[#091220] whitespace-nowrap">{s.offTime}</span>
                    </div>
                  </div>
                </div>

                <div className="lx-card-inset w-full h-1.5 !rounded-full mt-3 overflow-hidden">
                  <div className="h-full bg-[#0891B2] rounded-full" style={{ width: `${s.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Daily Summary Card */}
          <div className="px-4 mt-4 pb-6">
            <div className="lx-card p-4 sm:p-5 space-y-3">
              <h3 className="lx-section-title px-1">
                Daily Summary
              </h3>

              <div className="space-y-2.5 text-xs px-1">
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#091220]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#0891B2]/10 text-[#0891B2] flex items-center justify-center border border-[#0891B2]/35 shrink-0">
                      <Zap size={13} />
                    </span>
                    <span className="font-semibold text-[#091220] truncate">Total Sessions</span>
                  </div>
                  <span className="font-mono-tech font-bold text-[#0891B2] shrink-0">{activeDaySessions.length}</span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#091220]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#0891B2]/10 text-[#0891B2] flex items-center justify-center border border-[#0891B2]/35 shrink-0">
                      <RotateCcw size={13} />
                    </span>
                    <span className="font-semibold text-[#091220] truncate">Gas Consumed</span>
                  </div>
                  <span className="font-mono-tech font-bold text-[#0891B2] shrink-0 whitespace-nowrap">
                    {activeDayObj.valGrams}g ({(activeDayObj.valGrams / 1000).toFixed(3)} kg)
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#091220]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#0891B2]/10 text-[#0891B2] flex items-center justify-center border border-[#0891B2]/35 shrink-0">
                      <Clock size={13} />
                    </span>
                    <span className="font-semibold text-[#091220] truncate">Total Duration</span>
                  </div>
                  <span className="font-mono-tech font-bold text-[#0891B2] shrink-0">{activeDayDurationFormatted}</span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#091220]/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#08111E]/10 text-[#091220] flex items-center justify-center border border-[#091220]/20 shrink-0">
                      <Activity size={13} />
                    </span>
                    <span className="font-semibold text-[#091220] truncate">Avg Per Session</span>
                  </div>
                  <span className="font-mono-tech font-bold text-[#091220] shrink-0">
                    {Math.round(activeDayObj.valGrams / activeDaySessions.length)}g
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#0891B2]/10 text-[#0891B2] flex items-center justify-center border border-[#0891B2]/35 shrink-0">
                      <Zap size={13} />
                    </span>
                    <span className="font-semibold text-[#091220] truncate">Usage Level</span>
                  </div>
                  <span className="font-display font-bold text-[#0891B2] bg-[#0891B2]/10 px-2.5 py-0.5 rounded-full border border-[#0891B2]/35 shrink-0">
                    {activeDayObj.status}
                  </span>
                </div>
              </div>

              <div className="lx-card-inset p-3.5 flex items-center justify-between mt-2">
                <div className="flex items-center gap-2 font-display font-bold text-[#091220] text-xs">
                  <Flame size={16} className="text-[#0891B2]" />
                  <span>TOTAL GAS USED</span>
                </div>
                <span className="font-mono-tech text-lg font-black text-[#0891B2]">{activeDayObj.valGrams}g</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. SESSION DETAILS SCREEN */}
      {/* ============================================================== */}
      {activeSubView === 'session-detail' && (
        <div className="lx-page flex-1 flex flex-col select-none pb-24 no-scrollbar overflow-y-auto">
          <UnifiedHeader
            title={`Session ${activeSessionObj.id} Details`}
            subtitle={`Day ${selectedDay} • ${selectedMonthTitle}`}
            onBack={() => setActiveSubView('day-usage')}
            rightSlot={
              <button
                type="button"
                onClick={() => handleOpenShareModal('daily')}
                aria-label="Share"
                className="lx-header-btn w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <Share size={18} className="stroke-[2]" />
              </button>
            }
          />

          {/* Cards Body */}
          <div className="px-4 mt-4 space-y-3.5 pb-6">
            {/* Card 1: Session Allocation */}
            <div className="lx-card p-4 sm:p-5">
              <h3 className="lx-section-title mb-3 px-1">
                Session Allocation
              </h3>

              <div className="flex items-center gap-4 py-1">
                <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#E6ECF4" strokeWidth="10" />
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke="#0891B2"
                      strokeWidth="10"
                      strokeDasharray={`${((activeSessionObj.pct / 100) * 238.76).toFixed(1)} 238.76`}
                      strokeDashoffset="0"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono-tech text-lg font-black text-[#0891B2] leading-none">
                      {activeSessionObj.pct}%
                    </span>
                    <span className="text-[10px] text-[#091220] font-semibold mt-0.5">
                      of Day
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-w-0 space-y-2 text-xs">
                  <div className="flex justify-between items-center gap-2 pb-1.5 border-b border-[#091220]/20">
                    <span className="text-[#091220] font-medium">Start Time</span>
                    <span className="font-mono-tech font-bold text-[#091220] whitespace-nowrap">
                      {activeSessionObj.onTime}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2 pb-1.5 border-b border-[#091220]/20">
                    <span className="text-[#091220] font-medium">End Time</span>
                    <span className="font-mono-tech font-bold text-[#091220] whitespace-nowrap">
                      {activeSessionObj.offTime}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2 pb-1.5 border-b border-[#091220]/20">
                    <span className="text-[#091220] font-medium">Duration</span>
                    <span className="font-mono-tech font-bold text-[#0891B2] whitespace-nowrap">
                      {activeSessionObj.duration}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[#091220] font-medium">Gas Used</span>
                    <span className="font-mono-tech font-bold text-[#0891B2] whitespace-nowrap">{activeSessionObj.grams}g</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Usage Timeline */}
            <div className="lx-card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3 px-1">
                <h3 className="lx-section-title truncate">
                  Usage Timeline
                </h3>
                <span className="font-mono-tech bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35 text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                  PEAK: 95g/h
                </span>
              </div>

              <BarsWithTrendChart
                points={[
                  { id: 1, label: activeSessionObj.onTime, value: 32, unitLabel: '32 g/h', secondaryLabel: 'Ignition' },
                  { id: 2, label: 'Start +10m', value: 68, unitLabel: '68 g/h', secondaryLabel: 'Ramp Up' },
                  { id: 3, label: 'Midpoint', value: 95, unitLabel: '95 g/h', secondaryLabel: 'Peak Flow' },
                  { id: 4, label: 'Simmer', value: 54, unitLabel: '54 g/h', secondaryLabel: 'Low Flame' },
                  { id: 5, label: 'Steady', value: 62, unitLabel: '62 g/h', secondaryLabel: 'Steady' },
                  { id: 6, label: activeSessionObj.offTime, value: 18, unitLabel: '18 g/h', secondaryLabel: 'Shutoff' },
                ]}
                selectedId={sessionTimelinePoint}
                onSelect={(id) => setSessionTimelinePoint(Number(id))}
                showTrendLine={true}
                allowModeToggle={false}
                unitSuffix="g/h"
                heightClass="h-32"
                activeSummaryTitle={`Session ${selectedSessionId} · ${activeSessionObj.onTime} – ${activeSessionObj.offTime}`}
              />
            </div>

            {/* Card 3: Session Configuration (Dynamic per Session) */}
            {(() => {
              const flameMode =
                activeSessionObj.grams > 400
                  ? 'High Flame'
                  : activeSessionObj.grams > 220
                    ? 'Medium Flame'
                    : 'Low Simmer';
              const estTemp = activeSessionObj.grams > 400 ? '210 °C' : activeSessionObj.grams > 220 ? '185 °C' : '155 °C';
              const rating = activeSessionObj.pct <= 35 ? 'OPTIMAL' : 'GOOD';
              return (
                <div className="lx-card p-4 sm:p-5 space-y-1">
                  <h3 className="lx-section-title mb-2 px-1">
                    Session Configuration
                  </h3>

                  <div className="flex justify-between items-center text-[12px] py-2.5 border-b border-[#091220]/20 px-1">
                    <div className="flex items-center gap-2 text-[#091220]">
                      <Flame size={15} className="text-amber-500 shrink-0" />
                      <span>Burner Type</span>
                    </div>
                    <span className="font-display font-bold text-[#091220]">{flameMode}</span>
                  </div>

                  <div className="flex justify-between items-center text-[12px] py-2.5 border-b border-[#091220]/20 px-1">
                    <div className="flex items-center gap-2 text-[#091220]">
                      <Thermometer size={15} className="text-red-500 shrink-0" />
                      <span>Average Temperature</span>
                    </div>
                    <span className="font-mono-tech font-bold text-[#091220]">{estTemp}</span>
                  </div>

                  <div className="flex justify-between items-center text-[12px] py-2.5 border-b border-[#091220]/20 px-1">
                    <div className="flex items-center gap-2 text-[#091220]">
                      <Clock size={15} className="text-sky-600 shrink-0" />
                      <span>Peak Usage Time</span>
                    </div>
                    <span className="font-mono-tech font-bold text-[#0891B2]">{activeSessionObj.onTime}</span>
                  </div>

                  <div className="flex justify-between items-center text-[12px] py-2.5 px-1">
                    <div className="flex items-center gap-2 text-[#091220]">
                      <Activity size={15} className="text-emerald-600 shrink-0" />
                      <span>Efficiency Rating</span>
                    </div>
                    <span className="bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35 font-display font-bold text-[10px] px-2.5 py-0.5 rounded-full">
                      {rating}
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Card 4: Session Notes */}
            <div className="lx-card p-4 sm:p-5 space-y-2">
              <h3 className="lx-section-title px-1">
                Session Notes
              </h3>

              <div className="lx-card-inset p-3.5 text-[12px] text-[#091220] leading-relaxed">
                Day <span className="font-mono-tech font-semibold text-[#091220]">{selectedDay}</span> • Session{' '}
                <span className="font-mono-tech font-semibold text-[#091220]">{selectedSessionId}</span>: Slow simmering of soup base done on high burner, then reduced to low flame. Highly efficient session matching optimal standards.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. TOTAL USAGE & ALL-TIME ANNUAL BREAKDOWN SCREEN */}
      {/* ============================================================== */}
      {activeSubView === 'total-usage' && (
        <div className="lx-page flex-1 flex flex-col select-none pb-20 no-scrollbar overflow-y-auto">
          <UnifiedHeader
            title="Total Usage Analytics"
            subtitle="Lifetime LPG Gas & Refill History"
            onBack={() => setActiveSubView('main')}
          >
            {(() => {
              const latestYear = yearlySeries[yearlySeries.length - 1] || { year: '2026 YTD', consumedKg: 134.81, estimatedCostInr: 8574 };
              const totalMonthSum = monthlySeries.reduce((s, m) => s + m.consumedKg, 0);
              const avgMo = monthlySeries.length ? totalMonthSum / monthlySeries.length : 11.2;
              const refillsCount = Math.max(1, Math.round(latestYear.consumedKg / pricing.ratedFillKg));
              return (
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 min-w-0">
                    <span className="text-[10px] text-[#0891B2] uppercase font-display font-semibold block truncate">Total Gas Consumed</span>
                    <p className="font-mono-tech text-xl font-black text-white mt-0.5 truncate">{latestYear.consumedKg.toFixed(1)} kg</p>
                    <p className="font-mono-tech text-[10px] text-[#0891B2] truncate">{latestYear.year}</p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 min-w-0">
                    <span className="text-[10px] text-[#0891B2] uppercase font-display font-semibold block truncate">Cylinders Refilled</span>
                    <p className="font-mono-tech text-xl font-black text-[#0891B2] mt-0.5 truncate">{refillsCount} Cylinders</p>
                    <p className="font-mono-tech text-[10px] text-[#0891B2] truncate">{pricing.ratedFillKg} kg Standard</p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 min-w-0">
                    <span className="text-[10px] text-[#0891B2] uppercase font-display font-semibold block truncate">Average Monthly Burn</span>
                    <p className="font-mono-tech text-xl font-black text-[#0891B2] mt-0.5 truncate">{avgMo.toFixed(1)} kg/mo</p>
                    <p className="font-mono-tech text-[10px] text-[#0891B2] truncate">~{(avgMo / 30).toFixed(2)} kg/day avg</p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 min-w-0">
                    <span className="text-[10px] text-[#0891B2] uppercase font-display font-semibold block truncate">Estimated Expense</span>
                    <p className="font-mono-tech text-xl font-black text-[#0891B2] mt-0.5 truncate">
                      Est. ₹{Math.round(latestYear.estimatedCostInr).toLocaleString('en-IN')}
                    </p>
                    <p className="font-mono-tech text-[10px] text-[#0891B2] truncate">Est. @ ₹{pricing.cylinderPriceInr}/cyl</p>
                  </div>
                </div>
              );
            })()}
          </UnifiedHeader>

          {/* Body Content */}
          <div className="px-4 mt-4 space-y-4 pb-6">
            {/* Year Comparison Bar Chart */}
            <div className="lx-card p-4 sm:p-5">
              <h3 className="lx-section-title mb-1">
                Yearly Usage Comparison
              </h3>
              <p className="text-[12px] text-[#091220] mb-3.5">Total gas consumed per calendar year</p>

              <div className="space-y-3.5">
                {[...yearlySeries].reverse().map((y, idx) => {
                  const maxYearKg = Math.max(150, ...yearlySeries.map((yr) => yr.consumedKg));
                  const pct = Math.min(100, Math.round((y.consumedKg / maxYearKg) * 100));
                  const barColors = [
                    { text: 'text-[#0891B2]', bg: 'bg-[#0891B2]' },
                    { text: 'text-[#0891B2]', bg: 'bg-[#0891B2]/55' },
                    { text: 'text-[#091220]', bg: 'bg-[#091220]' },
                  ];
                  const palette = barColors[idx % barColors.length];
                  return (
                    <div key={y.year}>
                      <div className="flex justify-between gap-2 text-xs font-bold mb-1.5">
                        <span className="font-mono-tech text-[#091220]">{y.year}</span>
                        <span className={`font-mono-tech ${palette.text} font-black whitespace-nowrap`}>{y.consumedKg} kg</span>
                      </div>
                      <div className="lx-card-inset w-full h-3 !rounded-full overflow-hidden">
                        <div className={`h-full ${palette.bg} rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Complete Month-by-Month History List */}
            <div className="lx-card p-4 sm:p-5">
              <h3 className="lx-section-title mb-3.5">
                All-Time Monthly Logs (12 Months)
              </h3>

              <div className="space-y-2.5">
                {[
                  { month: 'January 2025', monthIdx: 0, year: 2025, kg: '14.2 kg', status: 'Optimal', color: 'text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35' },
                  { month: 'December 2024', monthIdx: 11, year: 2024, kg: '15.9 kg', status: 'High Usage', color: 'text-[#091220] bg-[#08111E]/10 border border-[#091220]/20' },
                  { month: 'November 2024', monthIdx: 10, year: 2024, kg: '13.8 kg', status: 'Optimal', color: 'text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35' },
                  { month: 'October 2024', monthIdx: 9, year: 2024, kg: '14.5 kg', status: 'Optimal', color: 'text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35' },
                  { month: 'September 2024', monthIdx: 8, year: 2024, kg: '15.1 kg', status: 'Optimal', color: 'text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35' },
                  { month: 'August 2024', monthIdx: 7, year: 2024, kg: '17.8 kg', status: 'High Usage', color: 'text-[#091220] bg-[#08111E]/10 border border-[#091220]/20' },
                  { month: 'July 2024', monthIdx: 6, year: 2024, kg: '18.5 kg', status: 'Peak Usage', color: 'text-[#091220] bg-[#08111E]/10 border border-[#091220]/20' },
                  { month: 'June 2024', monthIdx: 5, year: 2024, kg: '16.2 kg', status: 'Optimal', color: 'text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35' },
                  { month: 'May 2024', monthIdx: 4, year: 2024, kg: '15.4 kg', status: 'Optimal', color: 'text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35' },
                  { month: 'April 2024', monthIdx: 3, year: 2024, kg: '13.1 kg', status: 'Low Usage', color: 'text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35' },
                  { month: 'March 2024', monthIdx: 2, year: 2024, kg: '11.5 kg', status: 'Low Usage', color: 'text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35' },
                  { month: 'February 2024', monthIdx: 1, year: 2024, kg: '12.8 kg', status: 'Low Usage', color: 'text-[#0891B2] bg-[#0891B2]/10 border border-[#0891B2]/35' },
                ].map((item) => (
                  <div
                    key={item.month}
                    onClick={() => {
                      setSelectedMonthIndex(item.monthIdx);
                      setSelectedYear(item.year);
                      setActiveSubView('calendar-report');
                    }}
                    className="lx-card-inset p-3.5 hover:bg-white/80 flex items-center justify-between gap-2 cursor-pointer transition-all active:scale-[0.99] group"
                  >
                    <div className="min-w-0">
                      <h4 className="font-display text-xs font-bold text-[#091220] truncate">{item.month}</h4>
                      <span className={`font-display text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block mt-1 ${item.color}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-tech text-xs font-black text-[#091220]">{item.kg}</span>
                      <ChevronRight size={16} className="text-[#091220] group-hover:text-[#091220] transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-[100] bg-[#08111E] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-2xl border border-white/15 flex items-center gap-2 animate-bounce-in max-w-[90%] pointer-events-none">
          <span className="w-2 h-2 rounded-full bg-[#0891B2] animate-pulse shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Mandatory Share Options Bottom Sheet / Modal */}
      {isShareModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="lx-modal-backdrop absolute inset-0 z-[120] bg-[#08111E]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
          onClick={() => setIsShareModalOpen(false)}
        >
          <div
            className="lx-modal-panel lx-card w-full max-w-md !rounded-t-[30px] sm:!rounded-[30px] p-5 pb-8 sm:pb-6 text-[#091220] flex flex-col max-h-[90%] overflow-y-auto animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Grab Handle for Mobile */}
            <div className="w-12 h-1.5 bg-[#091220]/10 rounded-full mx-auto mb-3 sm:hidden" />

            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#091220]/20">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#0891B2]/10 text-[#0891B2] flex items-center justify-center border border-[#0891B2]/35 shrink-0">
                  <Share2 size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-[#091220] leading-tight truncate">
                    Share Usage Report
                  </h3>
                  <p className="text-[11px] text-[#091220] truncate">
                    {shareTargetType === 'monthly'
                      ? `${selectedMonthTitle} • Monthly Summary`
                      : `Day ${selectedDay} • ${selectedMonthTitle} Summary`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsShareModalOpen(false)}
                className="lx-btn-secondary w-8 h-8 !rounded-full flex items-center justify-center text-[#091220] cursor-pointer shrink-0"
                title="Close"
              >
                <X size={16} />
              </button>
            </div>

            {/* Quick Report Summary Preview */}
            <div className="my-3.5 p-3.5 lx-card-inset">
              <span className="lx-label !text-[#0891B2] block mb-1.5">
                Report Preview
              </span>
              {shareTargetType === 'monthly' ? (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-[#091220] block">Total Consumed</span>
                    <span className="font-mono-tech font-bold text-[#091220]">{currentMonthData.totalKg} kg</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#091220] block">Cooking Sessions</span>
                    <span className="font-mono-tech font-bold text-[#091220]">{currentMonthData.totalSessions} Sessions</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#091220] block">Daily Average</span>
                    <span className="font-mono-tech font-bold text-[#091220]">{currentMonthData.avgGramsPerDay} g/day</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#091220] block">Safety Status</span>
                    <span className="font-display font-bold text-[#0891B2]">0 Leaks • Safe</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-[#091220] block">Day {selectedDay} Gas</span>
                    <span className="font-mono-tech font-bold text-[#091220]">{activeDayObj.valGrams}g</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#091220] block">Sessions</span>
                    <span className="font-mono-tech font-bold text-[#091220]">{activeDaySessions.length} Sessions</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#091220] block">Cooking Duration</span>
                    <span className="font-mono-tech font-bold text-[#091220]">{activeDayDurationFormatted}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#091220] block">Valve Status</span>
                    <span className="font-display font-bold text-[#0891B2]">Normal • Safe</span>
                  </div>
                </div>
              )}
            </div>

            {/* Mandatory Share Options */}
            <span className="lx-label mb-2.5 px-0.5 block">
              Choose Sharing Channel
            </span>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-[#0891B2]/35 bg-[#0891B2]/10 hover:bg-[#0891B2]/10 active:scale-[0.99] transition cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center shadow-xs shrink-0">
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.698.077-1.125-.062-.26-.084-.593-.199-1.026-.388-1.834-.8-3.033-2.656-3.125-2.778-.09-.123-.744-.99-.744-1.887 0-.897.469-1.339.636-1.521.168-.182.366-.228.489-.228.122 0 .245.002.351.008.112.006.262-.042.408.31.152.366.52 1.267.565 1.359.046.091.077.198.016.32-.062.122-.093.198-.184.305-.091.107-.193.239-.276.32-.092.091-.188.19-.081.373.107.183.475.784 1.02 1.269.702.625 1.295.819 1.478.91.183.092.29.077.397-.046.107-.122.457-.533.58-.716.122-.183.244-.153.412-.092.168.061 1.066.503 1.249.594.183.092.305.137.35.214.045.076.045.442-.099.847z"/>
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 1.891.524 3.66 1.436 5.176L2 22l4.981-1.393A9.957 9.957 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.25a8.204 8.204 0 01-4.341-1.238l-.311-.185-3.224.901.889-3.14-.202-.321A8.212 8.212 0 013.75 12c0-4.549 3.701-8.25 8.25-8.25s8.25 3.701 8.25 8.25-3.701 8.25-8.25 8.25z"/>
                    </svg>
                  </div>
                  <div className="text-left min-w-0">
                    <span className="font-display text-xs font-bold text-[#091220] block truncate">WhatsApp</span>
                    <span className="text-[11px] text-[#091220] block truncate">Share via WhatsApp chat or status</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-[#091220] group-hover:text-[#0891B2] transition-transform group-hover:translate-x-0.5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={handleShareSMS}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-[#0891B2]/35 bg-[#0891B2]/10 hover:bg-[#0891B2]/10 active:scale-[0.99] transition cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shadow-xs shrink-0">
                    <MessageSquare size={18} />
                  </div>
                  <div className="text-left min-w-0">
                    <span className="font-display text-xs font-bold text-[#091220] block truncate">Messages / SMS</span>
                    <span className="text-[11px] text-[#091220] block truncate">Send via cellular text message</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-[#091220] group-hover:text-[#0891B2] transition-transform group-hover:translate-x-0.5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={handleShareMail}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-[#091220]/20 bg-[#08111E]/10 hover:bg-[#08111E]/10 active:scale-[0.99] transition cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#DC2626] text-white flex items-center justify-center shadow-xs shrink-0">
                    <Mail size={18} />
                  </div>
                  <div className="text-left min-w-0">
                    <span className="font-display text-xs font-bold text-[#091220] block truncate">Mail / Email</span>
                    <span className="text-[11px] text-[#091220] block truncate">Send complete usage audit to inbox</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-[#091220] group-hover:text-[#091220] transition-transform group-hover:translate-x-0.5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={handleCopyReportText}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-[#0891B2]/35 bg-[#0891B2]/10 hover:bg-[#0891B2]/10 active:scale-[0.99] transition cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#0891B2] text-white flex items-center justify-center shadow-xs shrink-0">
                    {isCopied ? <Check size={18} className="stroke-[2.5]" /> : <Copy size={18} />}
                  </div>
                  <div className="text-left min-w-0">
                    <span className="font-display text-xs font-bold text-[#0891B2] block truncate">
                      {isCopied ? 'Copied to Clipboard!' : 'Copy Report Summary'}
                    </span>
                    <span className="text-[11px] text-[#091220] block truncate">
                      {isCopied ? 'Ready to paste anywhere' : 'Copy formatted text report'}
                    </span>
                  </div>
                </div>
                <span className="font-display text-[10px] font-bold text-[#0891B2] bg-[#0891B2]/10 px-2 py-0.5 rounded-full shrink-0">
                  {isCopied ? 'Copied' : 'Copy'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleNativeShare}
                className="lx-card-inset w-full flex items-center justify-between p-3 hover:bg-white/70 active:scale-[0.99] transition cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
                    <Share size={18} />
                  </div>
                  <div className="text-left min-w-0">
                    <span className="font-display text-xs font-bold text-[#091220] block truncate">Device Share Sheet</span>
                    <span className="text-[11px] text-[#091220] block truncate">More apps, Bluetooth, Nearby Share...</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-[#091220] group-hover:text-[#091220] transition-transform group-hover:translate-x-0.5 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
