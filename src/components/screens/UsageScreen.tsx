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
import { LeakXLogo } from '../common/LeakXLogo';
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
    <div className="flex-1 w-full h-full bg-[#F3F6FA] text-[#172B3A] flex flex-col select-none overflow-hidden font-sans">
      {/* ============================================================== */}
      {/* 1. MAIN USAGE OVERVIEW */}
      {/* ============================================================== */}
      {activeSubView === 'main' && (
        <div className="flex-1 w-full h-full overflow-y-auto pb-24 no-scrollbar flex flex-col bg-[#F3F6FA]">
          {/* Top Header */}
          <div
            className="w-full text-[#172033] px-5 pt-4 pb-6 relative shrink-0 border-b border-[#D9E2EC] bg-[#FFFFFF] rounded-b-[32px]"
          >
            {/* Top Bar Row */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2.5">
                <LeakXLogo size="sm" showText={false} />
                <div>
                  <h1 className="text-sm font-black text-[#172033] tracking-tight">Monitoring</h1>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onNavigate('notifications')}
                  className="w-9 h-9 rounded-full bg-[#F3F6FA] flex items-center justify-center text-[#64748B] hover:bg-[#D9E2EC] transition-all"
                >
                  <Bell size={18} />
                </button>
                <button
                  onClick={() => onNavigate('settings')}
                  className="w-9 h-9 rounded-full bg-[#F3F6FA] flex items-center justify-center text-[#64748B] hover:bg-[#D9E2EC] transition-all"
                >
                  <Settings size={18} />
                </button>
              </div>
            </div>

            {/* Current Usage Overview Card */}
            <div className="bg-[#FFFFFF] rounded-2xl p-5 shadow-sm border border-[#D9E2EC]">
              <div className="flex justify-between items-start gap-3 mb-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#64748B] uppercase">Current Usage</p>
                  <h2 className="text-3xl font-black text-[#172033] mt-1">{deviceState.gasRemainingKg} kg</h2>
                  <p className="text-[10px] font-bold text-[#16A34A] mt-1">
                    {usageSummary ? `${usageSummary.totalConsumedThisMonthKg} kg used this month` : '▲ 2.5% vs last month'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                   <p className="text-xs font-semibold text-[#64748B]">Daily Avg</p>
                   <h3 className="text-lg font-black text-[#172033] mt-0.5">
                     {(usageSummary?.avgDailyKg ?? 0.38).toFixed(2)} kg
                   </h3>
                </div>
              </div>
              
              <div className="text-[11px] font-bold bg-[#D1FAE5] text-[#0F766E] border border-[#D1FAE5] px-3 py-1.5 rounded-lg text-center">
                 Status: Low Usage
              </div>
            </div>
          </div>

          {/* Compact Usage Insights Card */}
          <div className="px-4 mt-4">
            <div className="bg-[#FFFFFF] rounded-2xl p-5 shadow-sm border border-[#D9E2EC]">
              <h3 className="text-sm font-black text-[#172033] mb-4">Usage Insights</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#F3F6FA] p-3 rounded-xl">
                  <p className="text-[10px] font-bold text-[#64748B] uppercase">Highest Usage</p>
                  <p className="text-sm font-black text-[#172033] mt-0.5">Feb 18 (0.65 kg)</p>
                </div>
                <div className="bg-[#F3F6FA] p-3 rounded-xl">
                  <p className="text-[10px] font-bold text-[#64748B] uppercase">Lowest Usage</p>
                  <p className="text-sm font-black text-[#172033] mt-0.5">Feb 26 (0.18 kg)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Gas Usage Overview Card */}
          <div className="px-4 mt-4">
            <div className="bg-[#FFFFFF] rounded-3xl p-5 shadow-sm border border-[#D9E2EC]">
              <div className="flex items-center justify-between gap-2 mb-5">
                <div className="min-w-0">
                  <h3 className="text-sm font-black text-[#172033] leading-tight truncate">Monthly Gas Usage</h3>
                </div>
                <div className="flex bg-[#F3F6FA] p-1 rounded-full shrink-0">
                  <span className="text-xs font-bold text-[#172033] px-3 py-1">2026</span>
                </div>
              </div>

              {/* Y-Axis Grid & Bar Chart */}
              <div className="relative pt-3 pb-1">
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
                        className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
                        title={`${item.month}: ${item.consumedKg} kg`}
                      >
                        {/* Bar */}
                        <div
                          className={`w-full rounded-t-lg transition-all duration-300 ${
                            isActive
                              ? 'bg-[#0F766E]'
                              : 'bg-[#D1FAE5] group-hover:bg-[#99F6E4]'
                          }`}
                          style={{
                            height: `${(item.consumedKg / maxMonthlyKg) * 100}%`,
                            minHeight: '8px',
                          }}
                        />
                        {/* Month Label */}
                        <span
                          className={`text-[9px] mt-2 font-bold ${
                            isActive ? 'text-[#0F766E]' : 'text-[#64748B]'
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
              className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8] cursor-pointer hover:border-[#0D9488] transition-all group"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#172B3A] leading-tight truncate">Usage Distribution</h3>
                  <p className="text-xs text-[#526579] mt-0.5 truncate">By consumption level</p>
                </div>
                <div className="flex items-center space-x-1 text-xs text-[#0F766E] font-bold group-hover:translate-x-0.5 transition-transform shrink-0 whitespace-nowrap">
                  <span>Breakdown</span>
                  <ChevronRight size={16} className="text-[#0D9488]" />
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
                          <circle cx="50" cy="50" r="36" fill="none" stroke="#0D9488" strokeWidth="13" strokeDasharray={`${lowLen} ${c}`} strokeDashoffset="0" />
                          <circle cx="50" cy="50" r="36" fill="none" stroke="#2563EB" strokeWidth="13" strokeDasharray={`${medLen} ${c}`} strokeDashoffset={`-${lowLen}`} />
                          <circle cx="50" cy="50" r="36" fill="none" stroke="#DC2626" strokeWidth="13" strokeDasharray={`${highLen} ${c}`} strokeDashoffset={`-${lowLen + medLen}`} />
                        </>
                      );
                    })()}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xs font-bold text-[#526579]">Total</span>
                    <span className="text-base font-black text-[#172B3A]">100%</span>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs min-w-0 flex-1 pl-3">
                  <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl hover:bg-[#F3F6FA] transition-colors">
                    <span className="flex items-center space-x-2 text-[#526579] font-medium truncate">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488] shrink-0" />
                      <span className="truncate">Low Usage</span>
                    </span>
                    <span className="font-mono-tech font-bold text-[#0F766E] bg-[#D1FAE5] px-2 py-0.5 rounded-md border border-[#0D9488]/20 shrink-0">{usageDistribution.low.percent}%</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl hover:bg-[#F3F6FA] transition-colors">
                    <span className="flex items-center space-x-2 text-[#526579] font-medium truncate">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] shrink-0" />
                      <span className="truncate">Medium Usage</span>
                    </span>
                    <span className="font-mono-tech font-bold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200 shrink-0">{usageDistribution.medium.percent}%</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 p-1.5 rounded-xl hover:bg-[#F3F6FA] transition-colors">
                    <span className="flex items-center space-x-2 text-[#526579] font-medium truncate">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] shrink-0" />
                      <span className="truncate">High Usage</span>
                    </span>
                    <span className="font-mono-tech font-bold text-[#DC2626] bg-red-50 px-2 py-0.5 rounded-md border border-red-200 shrink-0">{usageDistribution.high.percent}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Summary Rows */}
          <div className="px-4 mt-4 pb-4">
            <div className="flex items-center justify-between gap-2 mb-3 px-1">
              <h3 className="text-sm font-bold text-[#172B3A]">
                Monthly Summary
              </h3>
              <span className="text-xs font-bold text-[#0F766E] bg-[#D1FAE5] border border-[#0D9488]/30 px-2.5 py-0.5 rounded-full shrink-0">2026</span>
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
                    className="bg-white rounded-2xl p-3.5 shadow-xs border border-[#D5DEE8] flex items-center justify-between gap-2 cursor-pointer hover:border-[#0D9488] transition-all active:scale-[0.99]"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <span className="text-xs font-black text-[#0F766E] bg-[#D1FAE5] border border-[#0D9488]/30 px-2.5 py-1.5 rounded-xl shrink-0">
                        {m.month}
                      </span>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-[#172B3A] truncate">{MONTH_NAMES[idx]}</h4>
                        <div className="w-28 h-2 bg-[#F3F6FA] border border-[#D5DEE8]/60 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-black text-[#172B3A] whitespace-nowrap">{m.consumedKg} kg</div>
                      <div className={`text-[10px] font-bold flex items-center justify-end space-x-0.5 mt-0.5 whitespace-nowrap ${isUp ? 'text-[#0D9488]' : 'text-[#DC2626]'}`}>
                        {isUp ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                        <span>vs prev</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Estimated INR Cost & Cylinder Pricing Card */}
            <div className="bg-white rounded-3xl p-4 shadow-xs border border-[#D5DEE8] space-y-3 mt-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-[#172B3A]">
                    Estimated Gas Cost (INR)
                  </h4>
                  <p className="text-[11px] text-[#526579] leading-snug">
                    Estimated at ₹{pricing.perKgInr.toFixed(2)}/kg ({pricing.ratedFillKg} kg cylinder @ ₹{pricing.cylinderPriceInr})
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-[#0F766E] border border-teal-200 uppercase shrink-0">
                  Estimated
                </span>
              </div>

              {sessions.length > 0 && (
                <div className="bg-[#F3F6FA] rounded-2xl p-3 flex items-center justify-between gap-2 text-xs border border-[#D5DEE8]">
                  <span className="text-[#526579] font-medium min-w-0 truncate">
                    Recent {sessions.length} logged sessions
                  </span>
                  <span className="font-black text-[#0F766E] shrink-0 whitespace-nowrap">
                    Est. ₹
                    {sessions
                      .reduce((sum, s) => sum + (s.estimatedCostInr || 0), 0)
                      .toFixed(0)}
                  </span>
                </div>
              )}

              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="flex-1 min-w-0 min-h-[44px] px-3 rounded-xl border border-[#D5DEE8] text-xs font-bold text-[#172B3A] focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  placeholder="Cylinder price (INR)"
                  aria-label="Cylinder price in INR"
                />
                <button
                  type="button"
                  onClick={handleSavePricing}
                  className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D9488] text-white text-xs font-bold cursor-pointer transition-colors shrink-0 whitespace-nowrap"
                >
                  Update Price
                </button>
              </div>
              {pricingStatus && (
                <p className="text-[11px] font-semibold text-[#0F766E]">{pricingStatus}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. USAGE DISTRIBUTION DETAIL SCREEN */}
      {/* ============================================================== */}
      {activeSubView === 'distribution-detail' && (
        <div className="flex-1 flex flex-col bg-[#F3F6FA] select-none pb-24 no-scrollbar overflow-y-auto">
          {/* Unified LEAKX Teal Gradient Header */}
          <div
            className="w-full text-white px-5 pt-3 pb-6 relative shrink-0 shadow-sm rounded-b-3xl"
            style={{
              background: 'linear-gradient(180deg, #070D1E 0%, #0A1329 55%, #060B18 100%)',
            }}
          >
            {/* Top Navigation Bar */}
            <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
              <button
                onClick={() => {
                  if (currentScreen === 'usage-distribution-detail') {
                    onNavigate('usage');
                  } else {
                    setActiveSubView('main');
                  }
                }}
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer active:scale-95 shadow-xs shrink-0"
                title="Go back"
              >
                <ChevronLeft size={20} className="stroke-[2.5]" />
              </button>

              <div className="text-center min-w-0 flex-1">
                <h1 className="font-display text-base font-bold tracking-tight text-white truncate">
                  Usage Distribution
                </h1>
                <p className="text-[11px] text-teal-100 font-semibold tracking-wide truncate">
                  Gas Consumption Breakdown
                </p>
              </div>

              {/* Live Data indicator badge */}
              <div className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-full bg-white/20 border border-white/25 text-white text-[10px] font-bold shadow-2xs shrink-0 whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-[#D1FAE5] animate-pulse shrink-0" />
                <span>Live Data</span>
              </div>
            </div>

            {/* Glowing 3-Segment Ring Chart with Clean Light Styling */}
            <div className="flex flex-col items-center justify-center relative z-10 pt-2 pb-1">
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90 drop-shadow-sm" viewBox="0 0 120 120">
                  <defs>
                    <linearGradient id="distTealGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#0D9488" />
                      <stop offset="100%" stopColor="#0F766E" />
                    </linearGradient>
                    <linearGradient id="distBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#2563EB" />
                    </linearGradient>
                    <linearGradient id="distRedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#EF4444" />
                      <stop offset="100%" stopColor="#DC2626" />
                    </linearGradient>
                  </defs>

                  {/* Dynamic 3-Segment Distribution Ring */}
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
                  <span className="text-[11px] text-teal-100 font-bold uppercase tracking-wider block">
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
                        ? 'text-[#D1FAE5] fill-[#D1FAE5]'
                        : selectedDistributionFilter === 'medium'
                        ? 'text-blue-200 fill-blue-200'
                        : 'text-red-200 fill-red-200'
                    }`}
                  />
                </div>
              </div>

              {/* Horizontal Pill Indicators */}
              <div className="flex items-center justify-center gap-1.5 mt-4 text-[11px] w-full px-1">
                {/* Low Pill */}
                <button
                  onClick={() => setSelectedDistributionFilter('low')}
                  className={`flex-1 min-w-0 py-2 px-2 rounded-full font-bold transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs active:scale-95 whitespace-nowrap ${
                    selectedDistributionFilter === 'low'
                      ? 'bg-white text-[#172B3A] shadow-md font-black border-2 border-white'
                      : 'bg-white/15 text-white border border-white/20 hover:bg-white/25'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-[#D1FAE5] shrink-0" />
                  <span>Low <span className="font-mono-tech font-extrabold">{usageDistribution.low.percent}%</span></span>
                </button>

                {/* Medium Pill */}
                <button
                  onClick={() => setSelectedDistributionFilter('medium')}
                  className={`flex-1 min-w-0 py-2 px-2 rounded-full font-bold transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs active:scale-95 whitespace-nowrap ${
                    selectedDistributionFilter === 'medium'
                      ? 'bg-white text-[#172B3A] shadow-md font-black border-2 border-white'
                      : 'bg-white/15 text-white border border-white/20 hover:bg-white/25'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-blue-300 shrink-0" />
                  <span>Med <span className="font-mono-tech font-extrabold">{usageDistribution.medium.percent}%</span></span>
                </button>

                {/* High Pill */}
                <button
                  onClick={() => setSelectedDistributionFilter('high')}
                  className={`flex-1 min-w-0 py-2 px-2 rounded-full font-bold transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs active:scale-95 whitespace-nowrap ${
                    selectedDistributionFilter === 'high'
                      ? 'bg-white text-[#172B3A] shadow-md font-black border-2 border-white'
                      : 'bg-white/15 text-white border border-white/20 hover:bg-white/25'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-red-300 shrink-0" />
                  <span>High <span className="font-mono-tech font-extrabold">{usageDistribution.high.percent}%</span></span>
                </button>
              </div>
            </div>
          </div>

          {/* Detailed Cards Region */}
          <div className="px-4 sm:px-5 mt-4 relative z-20 space-y-3.5 pb-6">
            {/* Card 1: Low Usage */}
            <div
              onClick={() => setSelectedDistributionFilter('low')}
              className={`bg-white rounded-2xl p-4 sm:p-5 shadow-xs border transition-all cursor-pointer relative group ${
                selectedDistributionFilter === 'low'
                  ? 'border-[#0F766E] ring-2 ring-[#0F766E]/20 shadow-md'
                  : 'border-[#D5DEE8] hover:border-[#0D9488]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-[#D1FAE5] text-[#0F766E] flex items-center justify-center shrink-0 border border-[#0D9488]/30">
                    <Activity size={20} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#172B3A] leading-tight truncate">
                      Low Usage
                    </h4>
                    <span className="text-xs text-[#526579] mt-0.5 font-medium block truncate">
                      &lt; 0.3 kg/day
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <span className="font-mono-tech px-3 py-1 text-xs font-black rounded-full bg-[#D1FAE5] text-[#0F766E] border border-[#0D9488]/30 tracking-wide flex items-center space-x-0.5">
                    <span>{usageDistribution.low.percent}%</span>
                  </span>
                  <ChevronRight size={16} className="text-[#526579] group-hover:text-[#172B3A] transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2.5 bg-[#F3F6FA] border border-[#D5DEE8]/60 rounded-full my-3.5 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-[#0D9488] to-[#0F766E] rounded-full transition-all duration-700"
                  style={{ width: `${usageDistribution.low.percent}%` }}
                />
              </div>

              <div className="flex justify-between items-center gap-2 text-xs font-semibold">
                <span className="text-[#526579] min-w-0 truncate">{usageDistribution.low.daysCount} days/month</span>
                <span className="font-mono-tech text-[#0F766E] font-bold shrink-0 whitespace-nowrap">{usageDistribution.low.totalKg} kg • Est. ₹{usageDistribution.low.estimatedCostInr}</span>
              </div>
            </div>

            {/* Card 2: Medium Usage */}
            <div
              onClick={() => setSelectedDistributionFilter('medium')}
              className={`bg-white rounded-2xl p-4 sm:p-5 shadow-xs border transition-all cursor-pointer relative group ${
                selectedDistributionFilter === 'medium'
                  ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-md'
                  : 'border-[#D5DEE8] hover:border-[#2563EB]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0 border border-blue-200">
                    <Activity size={20} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#172B3A] leading-tight truncate">
                      Medium Usage
                    </h4>
                    <span className="text-xs text-[#526579] mt-0.5 font-medium block truncate">
                      0.3–0.6 kg/day
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <span className="font-mono-tech px-3 py-1 text-xs font-black rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 tracking-wide flex items-center space-x-0.5">
                    <span>{usageDistribution.medium.percent}%</span>
                  </span>
                  <ChevronRight size={16} className="text-[#526579] group-hover:text-[#172B3A] transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2.5 bg-[#F3F6FA] border border-[#D5DEE8]/60 rounded-full my-3.5 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-[#0D9488] to-[#2563EB] rounded-full transition-all duration-700"
                  style={{ width: `${usageDistribution.medium.percent}%` }}
                />
              </div>

              <div className="flex justify-between items-center gap-2 text-xs font-semibold">
                <span className="text-[#526579] min-w-0 truncate">{usageDistribution.medium.daysCount} days/month</span>
                <span className="font-mono-tech text-[#2563EB] font-bold shrink-0 whitespace-nowrap">{usageDistribution.medium.totalKg} kg • Est. ₹{usageDistribution.medium.estimatedCostInr}</span>
              </div>
            </div>

            {/* Card 3: High Usage */}
            <div
              onClick={() => setSelectedDistributionFilter('high')}
              className={`bg-white rounded-2xl p-4 sm:p-5 shadow-xs border transition-all cursor-pointer relative group ${
                selectedDistributionFilter === 'high'
                  ? 'border-[#DC2626] ring-2 ring-[#DC2626]/20 shadow-md'
                  : 'border-[#D5DEE8] hover:border-[#DC2626]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-red-50 text-[#DC2626] flex items-center justify-center shrink-0 border border-red-200">
                    <Activity size={20} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#172B3A] leading-tight truncate">
                      High Usage
                    </h4>
                    <span className="text-xs text-[#526579] mt-0.5 font-medium block truncate">
                      &gt; 0.6 kg/day
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <span className="font-mono-tech px-3 py-1 text-xs font-black rounded-full bg-red-50 text-[#DC2626] border border-red-200 tracking-wide flex items-center space-x-0.5">
                    <span>{usageDistribution.high.percent}%</span>
                  </span>
                  <ChevronRight size={16} className="text-[#526579] group-hover:text-[#172B3A] transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2.5 bg-[#F3F6FA] border border-[#D5DEE8]/60 rounded-full my-3.5 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-[#F59E0B] to-[#DC2626] rounded-full transition-all duration-700"
                  style={{ width: `${usageDistribution.high.percent}%` }}
                />
              </div>

              <div className="flex justify-between items-center gap-2 text-xs font-semibold">
                <span className="text-[#526579] min-w-0 truncate">{usageDistribution.high.daysCount} days/month</span>
                <span className="font-mono-tech text-[#DC2626] font-bold shrink-0 whitespace-nowrap">{usageDistribution.high.totalKg} kg • Est. ₹{usageDistribution.high.estimatedCostInr}</span>
              </div>
            </div>

            {/* Card 4: Monthly Breakdown Chart Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8]">
              {/* Title Row */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center space-x-2.5 text-[#172B3A] min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#D1FAE5] text-[#0F766E] flex items-center justify-center shrink-0 border border-[#0D9488]/30">
                    <Calendar size={18} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold tracking-tight truncate">
                      Monthly Breakdown
                    </h3>
                    <p className="text-[11px] text-[#526579] truncate">
                      {breakdownPeriod === 'month'
                        ? '12 Months (Jan–Dec)'
                        : breakdownPeriod === 'quarter'
                        ? 'Quarterly Totals (Q1–Q4)'
                        : 'Annual Totals (2024–2026)'}
                    </p>
                  </div>
                </div>

                <span className="font-mono-tech text-[11px] font-bold text-[#0F766E] bg-[#D1FAE5] border border-[#0D9488]/30 px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap">
                  {activeBreakdownBar.val} kg
                </span>
              </div>

              {/* Segmented Control on its own full-width row */}
              <div className="w-full grid grid-cols-3 gap-1 bg-[#F3F6FA] rounded-xl p-1 border border-[#D5DEE8] mb-4">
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
                      className={`py-1.5 px-2 text-xs rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#0F766E] text-white font-bold shadow-2xs'
                          : 'text-[#526579] font-semibold hover:text-[#172B3A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Bar Graph (Month / Quarter / Year) */}
              <div className="relative pt-3 pb-1">
                <div className="absolute left-0 top-1 bottom-6 flex flex-col justify-between text-[9px] text-[#526579] font-medium">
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
                              ? 'bg-gradient-to-t from-[#115E59] to-[#14B8A6] ring-2 ring-[#0D9488]/30'
                              : 'bg-gradient-to-t from-[#0F766E] to-[#0D9488] opacity-80 group-hover:opacity-100'
                          }`}
                          style={{
                            height: `${pctHeight}%`,
                            minHeight: '8px',
                          }}
                        />
                        <span
                          className={`text-[9px] mt-1.5 truncate max-w-full ${
                            isSelected ? 'text-[#0F766E] font-extrabold' : 'text-[#526579] font-semibold'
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
              <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#172B3A]">
                  {activeBreakdownBar.title} · <span className="text-[#526579] font-medium">{activeBreakdownBar.detail}</span>
                </span>
                <span className="font-mono-tech font-bold text-[#0F766E] whitespace-nowrap">
                  {activeBreakdownBar.val} kg · Est. ₹{Math.round(activeBreakdownBar.cost).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Card 5: Trend Analysis */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center space-x-2.5 text-[#172B3A] min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#D1FAE5] text-[#0F766E] flex items-center justify-center shrink-0 border border-[#0D9488]/30">
                    <Activity size={18} className="stroke-[2.5]" />
                  </div>
                  <h3 className="text-sm font-bold tracking-tight truncate">
                    Trend Analysis
                  </h3>
                </div>

                {/* Compact Inline Window Selector (12M | 6M | 3M) */}
                <div className="bg-[#F3F6FA] border border-[#D5DEE8] rounded-full p-0.5 flex items-center shrink-0">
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
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-[#0F766E] text-white shadow-2xs'
                            : 'text-[#526579] hover:text-[#172B3A]'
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
                <div className="mb-2 px-3 py-2 rounded-xl bg-[#F3F6FA] border border-[#D5DEE8] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#172B3A]">
                    {activeDistTrendPoint.month} 2026{' '}
                    <span className="font-medium text-[#526579]">
                      ({activeDistTrendPoint.sessionsCount} sessions)
                    </span>
                  </span>
                  <span className="font-mono-tech font-bold text-[#0F766E] whitespace-nowrap">
                    {activeDistTrendPoint.consumedKg.toFixed(1)} kg · Est. ₹
                    {Math.round(activeDistTrendPoint.estimatedCostInr).toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              {/* Spline Area Chart wired to monthlySeries */}
              <div className="relative pt-2 pb-1">
                <div className="absolute left-0 top-1 bottom-6 flex flex-col justify-between text-[9px] text-[#526579] font-medium">
                  {distTrendData.ticks.map((tick) => (
                    <span key={tick}>{tick}</span>
                  ))}
                </div>

                <div className="h-32 pl-6 pr-1 relative z-10">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 280 80" fill="none">
                    <defs>
                      <linearGradient id="trendSplineTealGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0D9488" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#0D9488" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {distTrendData.area && (
                      <path d={distTrendData.area} fill="url(#trendSplineTealGrad)" />
                    )}

                    {distTrendData.curve && (
                      <path
                        d={distTrendData.curve}
                        stroke="#0F766E"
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
                        stroke="#0F766E"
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
                            <circle cx={pt.x} cy={pt.y} r="7" fill="#0F766E" fillOpacity="0.18" />
                          )}
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isActive ? 4.5 : 3.2}
                            fill={isActive ? '#0F766E' : '#ffffff'}
                            stroke={isActive ? '#ffffff' : '#0F766E'}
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

                <div className="flex justify-between pl-6 pr-1 text-[9px] text-[#526579] font-medium mt-1">
                  {distTrendData.points.map((pt) => {
                    const isActive = activeDistTrendPoint?.month === pt.month;
                    return (
                      <button
                        key={pt.month}
                        type="button"
                        onClick={() => setSelectedTrendMonth(pt.month)}
                        className={`cursor-pointer transition-colors ${
                          isActive ? 'text-[#0F766E] font-extrabold' : 'text-[#526579] hover:text-[#172B3A]'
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
        <div className="flex-1 flex flex-col bg-[#F3F6FA] select-none pb-24 no-scrollbar overflow-y-auto">
          {/* Top Header */}
          <div className="w-full bg-[#FFFFFF] px-5 pt-3 pb-6 relative shrink-0 border-b border-[#D9E2EC] rounded-b-[32px]">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2 mb-4">
              <button
                onClick={() => setActiveSubView('main')}
                className="w-9 h-9 rounded-full bg-[#F3F6FA] hover:bg-[#D9E2EC] flex items-center justify-center text-[#64748B] transition-all cursor-pointer shadow-sm shrink-0"
                title="Go back"
              >
                <ChevronLeft size={20} className="stroke-[2.5]" />
              </button>

              <h1 className="text-sm font-black text-[#172033] tracking-tight truncate min-w-0">
                {selectedMonthTitle}
              </h1>

              <div className="flex space-x-1.5 shrink-0">
                <button
                  onClick={handleDownloadMonthlyReport}
                  className="w-9 h-9 rounded-full bg-[#F3F6FA] hover:bg-[#D9E2EC] flex items-center justify-center text-[#64748B] transition-all"
                  title="Download Monthly Report PDF"
                >
                  <Download size={16} />
                </button>
              </div>
            </div>

            {/* Inset Interactive Month Switcher */}
            <div className="bg-[#F3F6FA] border border-[#D9E2EC] rounded-2xl p-2 flex items-center justify-between">
              <button
                onClick={handlePrevMonth}
                className="w-8 h-8 rounded-full bg-white hover:bg-[#D9E2EC] flex items-center justify-center text-[#64748B] shadow-sm"
              >
                <ChevronLeft size={16} />
              </button>

              <div className="text-center">
                <h2 className="text-sm font-black text-[#172033]">{selectedMonthTitle}</h2>
                <span className="text-[10px] text-[#64748B] font-semibold">{currentMonthData.daysInMonth} days</span>
              </div>

              <button
                onClick={handleNextMonth}
                className="w-8 h-8 rounded-full bg-white hover:bg-[#D9E2EC] flex items-center justify-center text-[#64748B] shadow-sm"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Section 1: Clean Native-Style Gas Consumption Chart */}
          <div className="px-4 mt-4 relative z-20">
            <div className="bg-white border border-[#E2E8F0] rounded-3xl p-4 sm:p-5 relative text-[#172B3A] shadow-xs overflow-hidden">
              {/* Top Row: Clean Title and Functional Gram Flow Toggle */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#172B3A] leading-tight truncate">
                    Gas Consumption
                  </h3>
                  <p className="text-[11px] text-[#64748B] mt-0.5 truncate">
                    {chartTimeframe === '7days'
                      ? '7-Day consumption trend'
                      : chartTimeframe === '3months'
                      ? 'Quarterly consumption trend'
                      : 'Daily consumption curve'}
                  </p>
                </div>

                {/* Gram Flow Interactive Toggle */}
                <button
                  onClick={() => setIsGramFlowActive(!isGramFlowActive)}
                  type="button"
                  title={isGramFlowActive ? 'Gram Flow active (tap to hide flow area)' : 'Tap to show Gram Flow area'}
                  className={`flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border transition-all cursor-pointer active:scale-95 shrink-0 whitespace-nowrap ${
                    isGramFlowActive
                      ? 'bg-[#D1FAE5] text-[#0F766E] border-[#0F8F83]/30 shadow-2xs'
                      : 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]'
                  }`}
                >
                  <Flame size={13} className={isGramFlowActive ? 'text-[#0F766E]' : 'text-[#64748B]'} />
                  <span>Gram Flow</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isGramFlowActive ? 'bg-[#16A34A]' : 'bg-[#94A3B8]'
                    }`}
                  />
                </button>
              </div>

              {/* Second Row: Range Selector and Unit Indicator */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="bg-[#F1F5F9] p-0.5 rounded-full flex items-center border border-[#E2E8F0] shadow-inner">
                  {([
                    { id: '7days', label: '7 Days' },
                    { id: '30days', label: '30 Days' },
                    { id: '3months', label: '3 Months' }
                  ] as const).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setChartTimeframe(tab.id);
                        if (tab.id === '30days') setHoveredSplineDay(6);
                        if (tab.id === '7days') setHoveredSplineDay(4);
                        if (tab.id === '3months') setHoveredSplineDay(2);
                      }}
                      className={`text-[11px] py-1.5 px-2.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                        chartTimeframe === tab.id
                          ? 'bg-[#0F766E] text-white shadow-xs font-bold'
                          : 'text-[#526579] hover:text-[#172B3A] font-medium'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <span className="text-[11px] text-[#64748B] font-medium whitespace-nowrap shrink-0">
                  Unit: <span className="font-semibold text-[#172B3A]">Grams (g)</span>
                </span>
              </div>

              {/* Chart Plot Area with Grid Lines and SVG Curve */}
              <div className="relative w-full h-44 mt-6 mb-2 select-none">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 460 100" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="mintAreaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0F8F83" stopOpacity={isGramFlowActive ? 0.18 : 0.0} />
                      <stop offset="70%" stopColor="#0F8F83" stopOpacity={isGramFlowActive ? 0.04 : 0.0} />
                      <stop offset="100%" stopColor="#0F8F83" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid Lines */}
                  <line x1="32" y1="20" x2="445" y2="20" stroke="#E2E8F0" strokeWidth="1" />
                  <line x1="32" y1="57.5" x2="445" y2="57.5" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="32" y1="95" x2="445" y2="95" stroke="#E2E8F0" strokeWidth="1" />

                  {/* Y-Axis Labels right-aligned before grid lines */}
                  <text x="26" y="23" textAnchor="end" fill="#64748B" fontSize="9" fontWeight="500">
                    {yAxisLabels[0]}
                  </text>
                  <text x="26" y="60.5" textAnchor="end" fill="#64748B" fontSize="9" fontWeight="500">
                    {yAxisLabels[1]}
                  </text>
                  <text x="26" y="96" textAnchor="end" fill="#64748B" fontSize="9" fontWeight="500">
                    {yAxisLabels[2]}
                  </text>

                  {/* Subtle Mint Gradient Area Fill */}
                  {areaPath && isGramFlowActive && (
                    <path d={areaPath} fill="url(#mintAreaGradient)" className="transition-opacity duration-300" />
                  )}

                  {/* Smooth Teal Line (#0F8F83) with rounded line caps and joins */}
                  {curvePath && (
                    <path
                      d={curvePath}
                      fill="none"
                      stroke="#0F8F83"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Vertical Guide Line to active point */}
                  {activePoint && (
                    <line
                      x1={activePoint.x}
                      y1={Math.max(activePoint.y - 4, 18)}
                      x2={activePoint.x}
                      y2="95"
                      stroke="#0F8F83"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                      strokeOpacity="0.6"
                    />
                  )}

                  {/* Selected Point Marker: Small white-centred teal marker */}
                  {activePoint && (
                    <g className="pointer-events-none">
                      <circle
                        cx={activePoint.x}
                        cy={activePoint.y}
                        r="8"
                        fill="#0F8F83"
                        fillOpacity="0.18"
                      />
                      <circle
                        cx={activePoint.x}
                        cy={activePoint.y}
                        r="5"
                        fill="#0F8F83"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <circle
                        cx={activePoint.x}
                        cy={activePoint.y}
                        r="2"
                        fill="#FFFFFF"
                      />
                    </g>
                  )}

                  {/* Touch Targets for all Data Points */}
                  {splinePoints.map((pt) => (
                    <circle
                      key={`hit-${pt.day}`}
                      cx={pt.x}
                      cy={pt.y}
                      r="14"
                      fill="transparent"
                      className="cursor-pointer"
                      onClick={() => {
                        setHoveredSplineDay(pt.day);
                        handleDateClick(pt.day);
                      }}
                    />
                  ))}
                </svg>

                {/* Floating Tooltip pinned above active point (clamped to prevent edge clipping) */}
                {activePoint && (
                  <div
                    className="absolute -top-4 transform -translate-x-1/2 bg-[#172B3A] text-white px-3 py-1.5 rounded-xl shadow-md border border-slate-700/60 text-center pointer-events-none transition-all duration-150 z-20 whitespace-nowrap"
                    style={{
                      left: `${Math.min(Math.max((activePoint.x / 460) * 100, 18), 82)}%`,
                    }}
                  >
                    <span className="text-[10px] text-teal-200 block font-medium leading-tight">
                      {chartTimeframe === '3months'
                        ? `${activePoint.label} 2026`
                        : `Day ${activePoint.day} · ${MONTH_NAMES[selectedMonthIndex]}`}
                    </span>
                    <span className="text-xs font-bold text-white block mt-0.5">
                      {activePoint.val.toLocaleString('en-IN')}g Used
                    </span>
                  </div>
                )}
              </div>

              {/* X-Axis Milestone Labels accurately aligned with plot points */}
              <div className="relative w-full h-5 mt-1 border-t border-[#E2E8F0] pt-1 select-none">
                {xAxisPoints.map((pt) => {
                  const isSelected = pt.day === hoveredSplineDay;
                  const leftPct = (pt.x / 460) * 100;
                  return (
                    <button
                      key={`label-${pt.day}`}
                      onClick={() => {
                        setHoveredSplineDay(pt.day);
                        handleDateClick(pt.day);
                      }}
                      type="button"
                      style={{ left: `${leftPct}%` }}
                      className={`absolute transform -translate-x-1/2 text-[10px] transition-all cursor-pointer ${
                        isSelected
                          ? 'text-[#0F766E] font-bold scale-110'
                          : 'text-[#64748B] hover:text-[#172B3A] font-medium'
                      }`}
                      title={`View Day ${pt.label}`}
                    >
                      {pt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 2: Clean Minimal Native Mobile Calendar */}
          <div className="px-4 mt-4">
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8]">
              {/* Clean Month/Year Header with Navigation Controls */}
              <div className="flex items-center justify-between gap-2 mb-3 px-1">
                <div className="flex items-center space-x-2 min-w-0">
                  <button
                    onClick={handlePrevMonth}
                    aria-label="Previous Month"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#526579] hover:text-[#172B3A] hover:bg-slate-100 active:scale-95 transition-all cursor-pointer shrink-0"
                    title="Previous month"
                  >
                    <ChevronLeft size={18} className="stroke-[2.5]" />
                  </button>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#172B3A] leading-tight truncate">
                      {selectedMonthTitle}
                    </h3>
                    <p className="text-[11px] text-[#526579] truncate">
                      Tap any date for daily breakdown
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0">
                  <span className="text-[10px] font-bold text-[#0F766E] bg-[#D1FAE5] px-2.5 py-1 rounded-full border border-[#0D9488]/30 whitespace-nowrap">
                    {currentMonthData.daysInMonth} Days
                  </span>
                  <button
                    onClick={handleNextMonth}
                    aria-label="Next Month"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#526579] hover:text-[#172B3A] hover:bg-slate-100 active:scale-95 transition-all cursor-pointer shrink-0"
                    title="Next month"
                  >
                    <ChevronRight size={18} className="stroke-[2.5]" />
                  </button>
                </div>
              </div>

              {/* 7-Column Weekday Labels in Muted Grey */}
              <div className="grid grid-cols-7 gap-1 text-center text-xs text-[#64748B] font-semibold py-1.5">
                <span>Su</span>
                <span>Mo</span>
                <span>Tu</span>
                <span>We</span>
                <span>Th</span>
                <span>Fr</span>
                <span>Sa</span>
              </div>

              {/* Subtle Divider beneath Weekday Labels */}
              <div className="border-b border-[#D5DEE8]/80 mb-2" />

              {/* Native Mobile Calendar Grid with Date Cells Filled by Usage Level */}
              <div className="grid grid-cols-7 gap-y-2 gap-x-1 sm:gap-x-1.5 text-center">
                {Array.from({ length: currentMonthData.firstDayOfWeek }).map((_, emptyIdx) => (
                  <div key={`empty-${emptyIdx}`} className="h-14 sm:h-16" />
                ))}

                {currentMonthData.days.map((d) => {
                  const isHigh = d.valGrams > 600;
                  const isMed = d.valGrams >= 301 && d.valGrams <= 600;
                  const isActive = d.day === selectedDay;

                  // Light shade styling based on low (Green), medium (Blue), and high (Red) usage
                  const cellClasses = isHigh
                    ? 'bg-[#FEF2F2] border-[#FECACA] hover:bg-[#FEE2E2]/80'
                    : isMed
                    ? 'bg-[#EFF6FF] border-[#BFDBFE] hover:bg-[#DBEAFE]/80'
                    : 'bg-[#F0FDF4] border-[#BBF7D0] hover:bg-[#DCFCE7]/80';

                  const badgeClasses = isHigh
                    ? 'bg-[#FEE2E2] text-[#991B1B]'
                    : isMed
                    ? 'bg-[#DBEAFE] text-[#1E40AF]'
                    : 'bg-[#DCFCE7] text-[#166534]';

                  const valTextClasses = isHigh
                    ? 'text-[#991B1B]'
                    : isMed
                    ? 'text-[#1E40AF]'
                    : 'text-[#166534]';

                  return (
                    <button
                      key={d.day}
                      onClick={() => handleDateClick(d.day)}
                      type="button"
                      className={`group relative flex flex-col items-center justify-between py-1.5 px-0.5 min-h-[58px] sm:min-h-[62px] rounded-xl border cursor-pointer transition-all active:scale-95 ${cellClasses} ${
                        isActive
                          ? 'ring-2 ring-[#0F766E] ring-offset-2 ring-offset-white shadow-sm scale-105 z-10'
                          : 'shadow-2xs'
                      }`}
                      aria-label={`Day ${d.day}, ${d.valGrams} grams, ${isHigh ? 'High' : isMed ? 'Medium' : 'Low'} usage`}
                    >
                      {/* Date Number Badge with Light Shade */}
                      <div
                        className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs font-bold transition-transform group-hover:scale-105 ${badgeClasses}`}
                      >
                        {d.day}
                      </div>

                      {/* Actual Daily Gas Consumption in Matching Clean Text */}
                      <span className={`text-[10px] sm:text-[11px] font-semibold leading-none tracking-tight mt-1 ${valTextClasses}`}>
                        {d.valGrams}g
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Clean Minimal Calendar Legend: Green / Blue / Red */}
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mt-4 pt-3.5 border-t border-[#D5DEE8]/80 text-xs font-medium">
                <div className="flex items-center space-x-1.5 bg-[#F0FDF4] px-2.5 py-1 rounded-full border border-[#BBF7D0]">
                  <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                  <span className="text-[11px] font-semibold text-[#166534]">Low <span className="font-normal opacity-80">≤300g</span></span>
                </div>
                <div className="flex items-center space-x-1.5 bg-[#EFF6FF] px-2.5 py-1 rounded-full border border-[#BFDBFE]">
                  <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
                  <span className="text-[11px] font-semibold text-[#1E40AF]">Medium <span className="font-normal opacity-80">301–600g</span></span>
                </div>
                <div className="flex items-center space-x-1.5 bg-[#FEF2F2] px-2.5 py-1 rounded-full border border-[#FECACA]">
                  <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                  <span className="text-[11px] font-semibold text-[#991B1B]">High <span className="font-normal opacity-80">&gt;600g</span></span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Monthly Summary Card */}
          <div className="px-4 mt-4">
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8] space-y-3">
              <h3 className="text-sm font-bold text-[#172B3A] px-1">
                Monthly Summary
              </h3>

              <div className="space-y-3 text-xs px-1">
                <div className="flex items-center justify-between gap-2 py-1 border-b border-[#D5DEE8]">
                  <div className="flex items-center space-x-2.5 text-[#526579] min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-[#D1FAE5] text-[#0F766E] flex items-center justify-center border border-[#0D9488]/30 shrink-0">
                      <RotateCcw size={14} />
                    </span>
                    <span className="font-semibold text-[#172B3A] truncate">Total Gas Consumed</span>
                  </div>
                  <span className="font-black text-[#0F766E] text-xs shrink-0 whitespace-nowrap">
                    {currentMonthData.totalKg} kg ({currentMonthData.totalGrams} g)
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1 border-b border-[#D5DEE8]">
                  <div className="flex items-center space-x-2.5 text-[#526579] min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center border border-blue-200 shrink-0">
                      <Activity size={14} />
                    </span>
                    <span className="font-semibold text-[#172B3A] truncate">Average Daily Usage</span>
                  </div>
                  <span className="font-black text-[#2563EB] text-xs shrink-0 whitespace-nowrap">
                    {currentMonthData.avgGramsPerDay} g / day
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1 border-b border-[#D5DEE8]">
                  <div className="flex items-center space-x-2.5 text-[#526579] min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-red-50 text-[#DC2626] flex items-center justify-center border border-red-200 shrink-0">
                      <ArrowUpRight size={14} />
                    </span>
                    <span className="font-semibold text-[#172B3A] truncate">Highest Usage Day</span>
                  </div>
                  <button
                    onClick={() => handleDateClick(currentMonthData.highestDay)}
                    className="font-black text-[#DC2626] text-xs hover:underline flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                    title={`Click to view Day ${currentMonthData.highestDay} sessions`}
                  >
                    <span>{currentMonthData.highestDayText}</span>
                    <ChevronRight size={13} className="stroke-[2.5]" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 py-1 border-b border-[#D5DEE8]">
                  <div className="flex items-center space-x-2.5 text-[#526579] min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-[#D1FAE5] text-[#0D9488] flex items-center justify-center border border-[#0D9488]/30 shrink-0">
                      <ArrowDownRight size={14} />
                    </span>
                    <span className="font-semibold text-[#172B3A] truncate">Lowest Usage Day</span>
                  </div>
                  <button
                    onClick={() => handleDateClick(currentMonthData.lowestDay)}
                    className="font-black text-[#0D9488] text-xs hover:underline flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                    title={`Click to view Day ${currentMonthData.lowestDay} sessions`}
                  >
                    <span>{currentMonthData.lowestDayText}</span>
                    <ChevronRight size={13} className="stroke-[2.5]" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 py-1 border-b border-[#D5DEE8]">
                  <div className="flex items-center space-x-2.5 text-[#526579] min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center border border-blue-200 shrink-0">
                      <Zap size={14} />
                    </span>
                    <span className="font-semibold text-[#172B3A] truncate">Total Sessions</span>
                  </div>
                  <span className="font-black text-[#2563EB] text-xs shrink-0 whitespace-nowrap">
                    {currentMonthData.totalSessions} sessions
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1">
                  <div className="flex items-center space-x-2.5 text-[#526579] min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-amber-50 text-[#F59E0B] flex items-center justify-center border border-amber-200 shrink-0">
                      <Clock size={14} />
                    </span>
                    <span className="font-semibold text-[#172B3A] truncate">Total Duration</span>
                  </div>
                  <span className="font-black text-[#F59E0B] text-xs shrink-0 whitespace-nowrap">
                    {currentMonthData.durationFormatted}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Organized Interactive Day Explorer Card */}
          <div className="px-4 mt-4 pb-6">
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-[#D1FAE5] text-[#0F766E] flex items-center justify-center border border-[#0D9488]/30 shrink-0">
                    <CalendarDays size={16} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#172B3A] leading-tight truncate">
                      Explore Daily Sessions
                    </h3>
                    <p className="text-[11px] text-[#526579] truncate">
                      Inspect ON/OFF events, flow graph &amp; burner rates
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#0D9488] bg-[#D1FAE5] px-2 py-0.5 rounded-md border border-[#0D9488]/20 shrink-0">
                  Interactive
                </span>
              </div>

              {/* Quick Jump Buttons for Peak & Typical Days */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  onClick={() => handleDateClick(currentMonthData.highestDay)}
                  className="bg-[#F3F6FA] hover:bg-red-50 border border-[#D5DEE8] hover:border-red-300 rounded-2xl p-3 text-left transition-all cursor-pointer active:scale-95 group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-[#DC2626] uppercase tracking-wide">
                      Peak Day
                    </span>
                    <ChevronRight size={13} className="text-[#526579] group-hover:text-[#DC2626] transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <span className="text-xs font-black text-[#172B3A] block">
                    Day {currentMonthData.highestDay}
                  </span>
                  <span className="text-[10px] text-[#526579] font-medium block mt-0.5">
                    Highest cooking volume
                  </span>
                </button>

                <button
                  onClick={() => handleDateClick(currentMonthData.lowestDay)}
                  className="bg-[#F3F6FA] hover:bg-emerald-50 border border-[#D5DEE8] hover:border-[#0D9488] rounded-2xl p-3 text-left transition-all cursor-pointer active:scale-95 group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-[#0D9488] uppercase tracking-wide">
                      Efficient Day
                    </span>
                    <ChevronRight size={13} className="text-[#526579] group-hover:text-[#0D9488] transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <span className="text-xs font-black text-[#172B3A] block">
                    Day {currentMonthData.lowestDay}
                  </span>
                  <span className="text-[10px] text-[#526579] font-medium block mt-0.5">
                    Lowest gas consumption
                  </span>
                </button>
              </div>

              {/* Primary Action Button to Open Selected Day */}
              <button
                onClick={() => handleDateClick(selectedDay)}
                className="w-full bg-[#0F766E] hover:bg-[#115E59] active:scale-98 text-white rounded-2xl py-3 px-4 flex items-center justify-center space-x-2 font-bold text-xs shadow-sm transition-all cursor-pointer"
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
        <div className="flex-1 flex flex-col bg-[#F3F6FA] select-none pb-24 no-scrollbar overflow-y-auto">
          {/* Unified Teal Gradient Header */}
          <div
            className="w-full text-white px-5 pt-3 pb-6 relative shrink-0 shadow-sm rounded-b-3xl"
            style={{
              background: 'linear-gradient(180deg, #070D1E 0%, #0A1329 55%, #060B18 100%)',
            }}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
              <button
                onClick={() => setActiveSubView('calendar-report')}
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer active:scale-95 shadow-xs shrink-0"
                title="Back to Calendar"
              >
                <ChevronLeft size={22} className="stroke-[2.5]" />
              </button>

              <div className="text-center min-w-0 flex-1">
                <span className="text-xs text-teal-100 font-medium block truncate">
                  {selectedMonthTitle}
                </span>
                <h1 className="text-base font-bold text-white tracking-tight truncate">
                  Day {selectedDay} • Usage
                </h1>
              </div>

              <div className="flex space-x-1.5 shrink-0">
                <button
                  onClick={handleDownloadDailyReport}
                  aria-label="Download Daily Report"
                  className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer active:scale-95"
                  title="Download Daily Report PDF"
                >
                  <Download size={16} />
                </button>
                <button
                  onClick={() => handleOpenShareModal('daily')}
                  aria-label="Share Daily Report"
                  className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer active:scale-95"
                  title="Share Daily Report"
                >
                  <Share2 size={16} />
                </button>
              </div>
            </div>

            {/* 3 Metric Pills */}
            <div className="grid grid-cols-3 gap-2.5 text-center mt-3.5">
              <div className="bg-white/15 backdrop-blur-xs border border-white/15 rounded-2xl p-2.5 min-w-0">
                <span className="text-base font-black text-white block truncate">{activeDayObj.valGrams}g</span>
                <span className="text-[10px] text-teal-100 mt-0.5 block font-medium">Gas Used</span>
              </div>
              <div className="bg-white/15 backdrop-blur-xs border border-white/15 rounded-2xl p-2.5 min-w-0">
                <span className="text-base font-black text-white block">{activeDaySessions.length}</span>
                <span className="text-[10px] text-teal-100 mt-0.5 block font-medium">Sessions</span>
              </div>
              <div className="bg-white/15 backdrop-blur-xs border border-white/15 rounded-2xl p-2.5 min-w-0">
                <span className="text-base font-black text-white block truncate">{activeDayDurationFormatted}</span>
                <span className="text-[10px] text-teal-100 mt-0.5 block font-medium">Duration</span>
              </div>
            </div>

            <div className="flex justify-center mt-3">
              <span className={`text-[10px] font-bold px-3.5 py-1 rounded-full border border-white/20 flex items-center space-x-1.5 bg-black/15 backdrop-blur-xs ${
                activeDayObj.status === 'HIGH' ? 'text-red-200' : activeDayObj.status === 'WARNING' ? 'text-amber-200' : 'text-[#D1FAE5]'
              }`}>
                <span className={`w-2 h-2 rounded-full ${
                  activeDayObj.status === 'HIGH' ? 'bg-[#DC2626]' : activeDayObj.status === 'WARNING' ? 'bg-[#F59E0B]' : 'bg-[#0D9488]'
                }`} />
                <span>{activeDayObj.status === 'HIGH' ? 'HIGH USAGE' : activeDayObj.status === 'WARNING' ? 'MEDIUM USAGE' : 'LOW USAGE'}</span>
              </span>
            </div>
          </div>

          {/* Today - Used Sessions Cards Grid */}
          <div className="px-4 mt-4 relative z-20">
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8]">
              <div className="text-sm font-bold text-[#172B3A] mb-3 flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-[#D1FAE5] text-[#0F766E] flex items-center justify-center text-xs border border-[#0D9488]/30 shrink-0">
                  ⚡
                </span>
                <span>Day {selectedDay} — Used {activeDaySessions.length} Times</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-[#D1FAE5]/40 border border-[#0D9488]/30 p-3 rounded-2xl flex items-center space-x-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-white text-[#0F766E] flex items-center justify-center shadow-2xs border border-[#0D9488]/20 shrink-0">
                    <Power size={14} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-[#526579] block font-medium">ON Events</span>
                    <span className="font-bold text-[#0F766E] text-sm">{activeDaySessions.length}</span>
                  </div>
                </div>

                <div className="bg-red-50 border border-red-200 p-3 rounded-2xl flex items-center space-x-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-white text-[#DC2626] flex items-center justify-center shadow-2xs border border-red-200 shrink-0">
                    <Power size={14} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-[#526579] block font-medium">OFF Events</span>
                    <span className="font-bold text-[#DC2626] text-sm">{activeDaySessions.length}</span>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 p-3 rounded-2xl flex items-center space-x-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-white text-[#2563EB] flex items-center justify-center shadow-2xs border border-blue-200 shrink-0">
                    <Clock size={14} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-[#526579] block font-medium">First Usage</span>
                    <span className="font-bold text-[#2563EB] text-xs">{activeDaySessions[0]?.onTime || '06:27 AM'}</span>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl flex items-center space-x-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-white text-[#F59E0B] flex items-center justify-center shadow-2xs border border-amber-200 shrink-0">
                    <Clock size={14} className="stroke-[2.5]" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-[#526579] block font-medium">Last Usage</span>
                    <span className="font-bold text-[#B45309] text-xs">
                      {activeDaySessions[activeDaySessions.length - 1]?.offTime || '09:54 AM'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Session History List */}
          <div className="px-4 mt-4 space-y-3">
            <h3 className="text-sm font-bold text-[#172B3A] px-1">
              Session History
            </h3>

            {activeDaySessions.map((s) => (
              <div
                key={s.id}
                onClick={() => handleSessionClick(s.id)}
                className="bg-white rounded-3xl p-4 shadow-xs border border-[#D5DEE8] cursor-pointer hover:border-[#0D9488] transition-all active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-[#D1FAE5] text-[#0F766E] text-xs font-black flex items-center justify-center border border-[#0D9488]/30 shrink-0">
                      {s.id}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[#172B3A] truncate">{s.name}</h4>
                      <span className="text-[10px] text-[#526579] font-medium">{s.pct}% of daily total</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-[#0F766E] block">{s.grams}g</span>
                    <span className="text-[10px] text-[#526579] font-medium">{s.duration}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 py-1">
                  <div className="flex-1 min-w-0 bg-[#D1FAE5]/40 border border-[#0D9488]/30 rounded-2xl p-2.5 flex items-center space-x-2">
                    <Power size={13} className="text-[#0F766E] stroke-[2.5] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[9px] text-[#526579] block font-medium">ON</span>
                      <span className="text-xs font-bold text-[#0F766E] whitespace-nowrap">{s.onTime}</span>
                    </div>
                  </div>

                  <ChevronRight size={14} className="text-[#526579] shrink-0" />

                  <div className="flex-1 min-w-0 bg-red-50 border border-red-200 rounded-2xl p-2.5 flex items-center space-x-2">
                    <Power size={13} className="text-[#DC2626] stroke-[2.5] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[9px] text-[#526579] block font-medium">OFF</span>
                      <span className="text-xs font-bold text-[#DC2626] whitespace-nowrap">{s.offTime}</span>
                    </div>
                  </div>
                </div>

                <div className="w-full h-1.5 bg-[#F3F6FA] border border-[#D5DEE8]/60 rounded-full mt-3 overflow-hidden">
                  <div className="h-full bg-[#0F766E] rounded-full" style={{ width: `${s.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Daily Summary Card */}
          <div className="px-4 mt-4 pb-6">
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8] space-y-3">
              <h3 className="text-sm font-bold text-[#172B3A] px-1">
                Daily Summary
              </h3>

              <div className="space-y-2.5 text-xs px-1">
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#D5DEE8]">
                  <div className="flex items-center space-x-2.5 text-[#526579] min-w-0">
                    <span className="w-6 h-6 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center border border-blue-200 shrink-0">
                      <Zap size={13} />
                    </span>
                    <span className="font-semibold text-[#172B3A] truncate">Total Sessions</span>
                  </div>
                  <span className="font-bold text-[#2563EB] shrink-0">{activeDaySessions.length}</span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#D5DEE8]">
                  <div className="flex items-center space-x-2.5 text-[#526579] min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#D1FAE5] text-[#0F766E] flex items-center justify-center border border-[#0D9488]/30 shrink-0">
                      <RotateCcw size={13} />
                    </span>
                    <span className="font-semibold text-[#172B3A] truncate">Gas Consumed</span>
                  </div>
                  <span className="font-bold text-[#0F766E] shrink-0 whitespace-nowrap">{activeDayObj.valGrams}g ({(activeDayObj.valGrams / 1000).toFixed(3)} kg)</span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#D5DEE8]">
                  <div className="flex items-center space-x-2.5 text-[#526579] min-w-0">
                    <span className="w-6 h-6 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center border border-blue-200 shrink-0">
                      <Clock size={13} />
                    </span>
                    <span className="font-semibold text-[#172B3A] truncate">Total Duration</span>
                  </div>
                  <span className="font-bold text-[#2563EB] shrink-0">{activeDayDurationFormatted}</span>
                </div>

                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#D5DEE8]">
                  <div className="flex items-center space-x-2.5 text-[#526579] min-w-0">
                    <span className="w-6 h-6 rounded-full bg-amber-50 text-[#F59E0B] flex items-center justify-center border border-amber-200 shrink-0">
                      <Activity size={13} />
                    </span>
                    <span className="font-semibold text-[#172B3A] truncate">Avg Per Session</span>
                  </div>
                  <span className="font-bold text-[#B45309] shrink-0">{Math.round(activeDayObj.valGrams / activeDaySessions.length)}g</span>
                </div>

                <div className="flex items-center justify-between py-1.5">
                  <div className="flex items-center space-x-2.5 text-[#526579]">
                    <span className="w-6 h-6 rounded-full bg-[#D1FAE5] text-[#0F766E] flex items-center justify-center border border-[#0D9488]/30">
                      ⚡
                    </span>
                    <span className="font-semibold text-[#172B3A]">Usage Level</span>
                  </div>
                  <span className="font-bold text-[#0F766E] bg-[#D1FAE5] px-2.5 py-0.5 rounded-full border border-[#0D9488]/30">{activeDayObj.status}</span>
                </div>
              </div>

              <div className="bg-[#D1FAE5] border border-[#0D9488]/40 rounded-2xl p-3.5 flex items-center justify-between mt-2">
                <div className="flex items-center space-x-2 font-bold text-[#0F766E] text-xs">
                  <Flame size={16} className="text-[#0F766E] fill-[#0F766E]" />
                  <span>TOTAL GAS USED</span>
                </div>
                <span className="text-lg font-black text-[#0F766E]">{activeDayObj.valGrams}g</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. SESSION DETAILS SCREEN */}
      {/* ============================================================== */}
      {activeSubView === 'session-detail' && (
        <div className="flex-1 flex flex-col bg-[#F3F6FA] select-none pb-24 no-scrollbar overflow-y-auto">
          {/* Top Teal Gradient Header */}
          <div
            className="w-full text-white px-5 pt-3 pb-5 relative shrink-0 shadow-sm rounded-b-3xl"
            style={{
              background: 'linear-gradient(180deg, #070D1E 0%, #0A1329 55%, #060B18 100%)',
            }}
          >
            <div className="flex items-center justify-between gap-2 relative z-10">
              <button
                onClick={() => setActiveSubView('day-usage')}
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer active:scale-95 shadow-xs shrink-0"
                title="Back to Day"
              >
                <ChevronLeft size={22} className="stroke-[2.5]" />
              </button>

              <h1 className="text-base font-bold text-white tracking-tight truncate min-w-0">
                Session {activeSessionObj.id} Details
              </h1>

              <button
                type="button"
                onClick={() => handleOpenShareModal('daily')}
                aria-label="Share"
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer active:scale-95 shadow-xs shrink-0"
              >
                <Share size={18} className="stroke-[2]" />
              </button>
            </div>
          </div>

          {/* Cards Body */}
          <div className="px-4 mt-4 space-y-3.5 pb-6">
            {/* Card 1: Session Allocation */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8]">
              <h3 className="text-sm font-bold text-[#172B3A] mb-3 px-1">
                Session Allocation
              </h3>

              <div className="flex items-center space-x-5 py-1">
                <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#F3F6FA" strokeWidth="10" />
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke="#0F766E"
                      strokeWidth="10"
                      strokeDasharray={`${((activeSessionObj.pct / 100) * 238.76).toFixed(1)} 238.76`}
                      strokeDashoffset="0"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-lg font-black text-[#0F766E] leading-none">
                      {activeSessionObj.pct}%
                    </span>
                    <span className="text-[10px] text-[#526579] font-semibold mt-0.5">
                      of Day
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-w-0 space-y-2 text-xs">
                  <div className="flex justify-between items-center gap-2 pb-1.5 border-b border-[#D5DEE8]">
                    <span className="text-[#526579] font-medium">Start Time</span>
                    <span className="font-bold text-[#172B3A] whitespace-nowrap">
                      {activeSessionObj.onTime}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2 pb-1.5 border-b border-[#D5DEE8]">
                    <span className="text-[#526579] font-medium">End Time</span>
                    <span className="font-bold text-[#172B3A] whitespace-nowrap">
                      {activeSessionObj.offTime}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2 pb-1.5 border-b border-[#D5DEE8]">
                    <span className="text-[#526579] font-medium">Duration</span>
                    <span className="font-bold text-[#0F766E] whitespace-nowrap">
                      {activeSessionObj.duration}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[#526579] font-medium">Gas Used</span>
                    <span className="font-bold text-[#0D9488] whitespace-nowrap">{activeSessionObj.grams}g</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Usage Timeline (Gas Flow) */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8]">
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-sm font-bold text-[#172B3A]">
                  Usage Timeline (Gas Flow)
                </h3>
                <span className="bg-[#D1FAE5] text-[#0F766E] border border-[#0D9488]/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  PEAK: 95g/h
                </span>
              </div>

              <div className="relative pt-2 pb-1">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-4">
                  <div className="border-b border-[#D5DEE8] border-dashed w-full h-0" />
                  <div className="border-b border-[#D5DEE8] border-dashed w-full h-0" />
                  <div className="border-b border-[#D5DEE8] border-dashed w-full h-0" />
                </div>

                <div className="h-24 relative z-10">
                  <svg className="w-full h-full" viewBox="0 0 300 100" fill="none">
                    <path
                      d="M 10 80 L 80 45 L 120 60 L 155 25 L 190 70 L 230 45 L 265 75 L 290 80"
                      stroke="#0F766E"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="155" cy="25" r="4" fill="#ffffff" stroke="#0F766E" strokeWidth="2.5" />
                  </svg>
                </div>

                <div className="flex justify-between text-[10px] text-[#526579] font-semibold px-1 mt-1">
                  <span>06:27 AM</span>
                  <span>07:45 AM</span>
                  <span>08:58 AM</span>
                </div>
              </div>
            </div>

            {/* Card 3: Session Configuration */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8] space-y-1">
              <h3 className="text-sm font-bold text-[#172B3A] mb-2 px-1">
                Session Configuration
              </h3>

              <div className="flex justify-between items-center text-xs py-2.5 border-b border-[#D5DEE8] px-1">
                <div className="flex items-center space-x-2 text-[#526579]">
                  <Flame size={15} className="text-[#526579]" />
                  <span>Burner Type</span>
                </div>
                <span className="font-bold text-[#172B3A]">High Flame</span>
              </div>

              <div className="flex justify-between items-center text-xs py-2.5 border-b border-[#D5DEE8] px-1">
                <div className="flex items-center space-x-2 text-[#526579]">
                  <Thermometer size={15} className="text-[#526579]" />
                  <span>Average Temperature</span>
                </div>
                <span className="font-bold text-[#172B3A]">210 °C</span>
              </div>

              <div className="flex justify-between items-center text-xs py-2.5 border-b border-[#D5DEE8] px-1">
                <div className="flex items-center space-x-2 text-[#526579]">
                  <Clock size={15} className="text-[#526579]" />
                  <span>Peak Usage Time</span>
                </div>
                <span className="font-bold text-[#0F766E]">07:15 AM</span>
              </div>

              <div className="flex justify-between items-center text-xs py-2.5 px-1">
                <div className="flex items-center space-x-2 text-[#526579]">
                  <Activity size={15} className="text-[#526579]" />
                  <span>Efficiency Rating</span>
                </div>
                <span className="bg-[#D1FAE5] text-[#0F766E] border border-[#0D9488]/30 font-bold text-[10px] px-2.5 py-0.5 rounded-full">
                  GOOD
                </span>
              </div>
            </div>

            {/* Card 4: Session Notes */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8] space-y-2">
              <h3 className="text-sm font-bold text-[#172B3A] px-1">
                Session Notes
              </h3>

              <div className="bg-[#F3F6FA] border border-[#D5DEE8] rounded-2xl p-3.5 text-xs text-[#526579] leading-relaxed">
                Day {selectedDay} • Session {selectedSessionId}: Slow simmering of soup base done on high burner, then reduced to low flame. Highly efficient session matching optimal standards.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. TOTAL USAGE & ALL-TIME ANNUAL BREAKDOWN SCREEN */}
      {/* ============================================================== */}
      {activeSubView === 'total-usage' && (
        <div className="flex-1 flex flex-col bg-[#F3F6FA] select-none pb-20 no-scrollbar overflow-y-auto">
          {/* Top Teal Gradient Header */}
          <div
            className="w-full text-white px-5 pt-3 pb-6 relative shrink-0 shadow-sm rounded-b-3xl"
            style={{
              background: 'linear-gradient(180deg, #070D1E 0%, #0A1329 55%, #060B18 100%)',
            }}
          >
            {/* Navigation Bar */}
            <div className="flex items-center space-x-3 mb-3 relative z-10">
              <button
                onClick={() => setActiveSubView('main')}
                className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer active:scale-95 shadow-xs shrink-0"
                title="Go back"
              >
                <ChevronLeft size={20} className="stroke-[2.5]" />
              </button>

              <div className="min-w-0">
                <h1 className="text-base font-bold text-white tracking-tight truncate">
                  Total Usage Analytics
                </h1>
                <p className="text-xs text-teal-100 font-medium truncate">
                  Lifetime LPG Gas &amp; Refill History
                </p>
              </div>
            </div>

            {/* Total Usage Summary Cards Banner */}
            {(() => {
              const latestYear = yearlySeries[yearlySeries.length - 1] || { year: '2026 YTD', consumedKg: 134.81, estimatedCostInr: 8574 };
              const totalMonthSum = monthlySeries.reduce((s, m) => s + m.consumedKg, 0);
              const avgMo = monthlySeries.length ? totalMonthSum / monthlySeries.length : 11.2;
              const refillsCount = Math.max(1, Math.round(latestYear.consumedKg / pricing.ratedFillKg));
              return (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="bg-white/15 backdrop-blur-xs border border-white/20 rounded-2xl p-3 min-w-0">
                    <span className="text-[10px] text-teal-100 uppercase font-semibold block truncate">Total Gas Consumed</span>
                    <p className="text-xl font-black text-white mt-0.5 truncate">{latestYear.consumedKg.toFixed(1)} kg</p>
                    <p className="text-[10px] text-teal-200 truncate">{latestYear.year}</p>
                  </div>

                  <div className="bg-white/15 backdrop-blur-xs border border-white/20 rounded-2xl p-3 min-w-0">
                    <span className="text-[10px] text-teal-100 uppercase font-semibold block truncate">Cylinders Refilled</span>
                    <p className="text-xl font-black text-amber-200 mt-0.5 truncate">{refillsCount} Cylinders</p>
                    <p className="text-[10px] text-teal-200 truncate">{pricing.ratedFillKg} kg Standard</p>
                  </div>

                  <div className="bg-white/15 backdrop-blur-xs border border-white/20 rounded-2xl p-3 min-w-0">
                    <span className="text-[10px] text-teal-100 uppercase font-semibold block truncate">Average Monthly Burn</span>
                    <p className="text-xl font-black text-cyan-200 mt-0.5 truncate">{avgMo.toFixed(1)} kg/mo</p>
                    <p className="text-[10px] text-teal-200 truncate">~{(avgMo / 30).toFixed(2)} kg/day avg</p>
                  </div>

                  <div className="bg-white/15 backdrop-blur-xs border border-white/20 rounded-2xl p-3 min-w-0">
                    <span className="text-[10px] text-teal-100 uppercase font-semibold block truncate">Estimated Expense</span>
                    <p className="text-xl font-black text-emerald-200 mt-0.5 truncate">
                      Est. ₹{Math.round(latestYear.estimatedCostInr).toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10px] text-teal-200 truncate">Est. @ ₹{pricing.cylinderPriceInr}/cyl</p>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Body Content */}
          <div className="px-4 mt-4 space-y-4 pb-6">
            {/* Year Comparison Bar Chart */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8]">
              <h3 className="text-sm font-bold text-[#172B3A] mb-1">
                Yearly Usage Comparison
              </h3>
              <p className="text-xs text-[#526579] mb-3.5">Total gas consumed per calendar year</p>

              <div className="space-y-3.5">
                {[...yearlySeries].reverse().map((y, idx) => {
                  const maxYearKg = Math.max(150, ...yearlySeries.map((yr) => yr.consumedKg));
                  const pct = Math.min(100, Math.round((y.consumedKg / maxYearKg) * 100));
                  const barColors = [
                    { text: 'text-[#0F766E]', bg: 'bg-[#0F766E]' },
                    { text: 'text-[#2563EB]', bg: 'bg-[#2563EB]' },
                    { text: 'text-[#B45309]', bg: 'bg-[#F59E0B]' },
                  ];
                  const palette = barColors[idx % barColors.length];
                  return (
                    <div key={y.year}>
                      <div className="flex justify-between gap-2 text-xs font-bold mb-1.5">
                        <span className="text-[#172B3A]">{y.year}</span>
                        <span className={`${palette.text} font-black whitespace-nowrap`}>{y.consumedKg} kg</span>
                      </div>
                      <div className="w-full h-3 bg-[#F3F6FA] border border-[#D5DEE8]/60 rounded-full overflow-hidden">
                        <div className={`h-full ${palette.bg} rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Complete Month-by-Month History List */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-xs border border-[#D5DEE8]">
              <h3 className="text-sm font-bold text-[#172B3A] mb-3.5">
                All-Time Monthly Logs (12 Months)
              </h3>

              <div className="space-y-2.5">
                {[
                  { month: 'January 2025', monthIdx: 0, year: 2025, kg: '14.2 kg', status: 'Optimal', color: 'text-[#0F766E] bg-[#D1FAE5] border border-[#0D9488]/30' },
                  { month: 'December 2024', monthIdx: 11, year: 2024, kg: '15.9 kg', status: 'High Usage', color: 'text-[#B45309] bg-amber-50 border border-amber-200' },
                  { month: 'November 2024', monthIdx: 10, year: 2024, kg: '13.8 kg', status: 'Optimal', color: 'text-[#0F766E] bg-[#D1FAE5] border border-[#0D9488]/30' },
                  { month: 'October 2024', monthIdx: 9, year: 2024, kg: '14.5 kg', status: 'Optimal', color: 'text-[#0F766E] bg-[#D1FAE5] border border-[#0D9488]/30' },
                  { month: 'September 2024', monthIdx: 8, year: 2024, kg: '15.1 kg', status: 'Optimal', color: 'text-[#0F766E] bg-[#D1FAE5] border border-[#0D9488]/30' },
                  { month: 'August 2024', monthIdx: 7, year: 2024, kg: '17.8 kg', status: 'High Usage', color: 'text-[#DC2626] bg-red-50 border border-red-200' },
                  { month: 'July 2024', monthIdx: 6, year: 2024, kg: '18.5 kg', status: 'Peak Usage', color: 'text-[#DC2626] bg-red-50 border border-red-200' },
                  { month: 'June 2024', monthIdx: 5, year: 2024, kg: '16.2 kg', status: 'Optimal', color: 'text-[#0F766E] bg-[#D1FAE5] border border-[#0D9488]/30' },
                  { month: 'May 2024', monthIdx: 4, year: 2024, kg: '15.4 kg', status: 'Optimal', color: 'text-[#0F766E] bg-[#D1FAE5] border border-[#0D9488]/30' },
                  { month: 'April 2024', monthIdx: 3, year: 2024, kg: '13.1 kg', status: 'Low Usage', color: 'text-[#2563EB] bg-blue-50 border border-blue-200' },
                  { month: 'March 2024', monthIdx: 2, year: 2024, kg: '11.5 kg', status: 'Low Usage', color: 'text-[#2563EB] bg-blue-50 border border-blue-200' },
                  { month: 'February 2024', monthIdx: 1, year: 2024, kg: '12.8 kg', status: 'Low Usage', color: 'text-[#2563EB] bg-blue-50 border border-blue-200' },
                ].map((item) => (
                  <div
                    key={item.month}
                    onClick={() => {
                      setSelectedMonthIndex(item.monthIdx);
                      setSelectedYear(item.year);
                      setActiveSubView('calendar-report');
                    }}
                    className="p-3.5 rounded-2xl bg-[#F3F6FA] hover:bg-white border border-[#D5DEE8] flex items-center justify-between cursor-pointer transition-all active:scale-[0.99] group"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-[#172B3A]">{item.month}</h4>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block mt-1 ${item.color}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-black text-[#172B3A]">{item.kg}</span>
                      <ChevronRight size={16} className="text-[#526579] group-hover:text-[#172B3A] transition-transform group-hover:translate-x-0.5" />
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
        <div className="fixed bottom-20 sm:bottom-8 left-1/2 -translate-x-1/2 z-[100] bg-[#172B3A] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-2xl border border-slate-700/60 flex items-center space-x-2 animate-bounce-in max-w-[90%] pointer-events-none">
          <span className="w-2 h-2 rounded-full bg-[#14B8A6] animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Mandatory Share Options Bottom Sheet / Modal */}
      {isShareModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
          onClick={() => setIsShareModalOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-t-[32px] sm:rounded-[32px] shadow-2xl p-5 pb-8 sm:pb-6 border border-slate-200 text-[#172B3A] flex flex-col max-h-[90vh] overflow-y-auto animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Grab Handle for Mobile */}
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-3 sm:hidden" />

            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#D5DEE8]">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-full bg-[#D1FAE5] text-[#0F766E] flex items-center justify-center border border-[#0D9488]/30 shadow-2xs">
                  <Share2 size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#172B3A] leading-tight">
                    Share Usage Report
                  </h3>
                  <p className="text-[11px] text-[#526579]">
                    {shareTargetType === 'monthly'
                      ? `${selectedMonthTitle} • Monthly Summary`
                      : `Day ${selectedDay} • ${selectedMonthTitle} Summary`}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsShareModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#526579] flex items-center justify-center cursor-pointer active:scale-95 transition"
                title="Close"
              >
                <X size={16} />
              </button>
            </div>

            {/* Quick Report Summary Preview */}
            <div className="my-3.5 p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#166534] block mb-1.5">
                Report Preview
              </span>
              {shareTargetType === 'monthly' ? (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-[#526579] block">Total Consumed</span>
                    <span className="font-bold text-[#172B3A]">{currentMonthData.totalKg} kg</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#526579] block">Cooking Sessions</span>
                    <span className="font-bold text-[#172B3A]">{currentMonthData.totalSessions} Sessions</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#526579] block">Daily Average</span>
                    <span className="font-bold text-[#172B3A]">{currentMonthData.avgGramsPerDay} g/day</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#526579] block">Safety Status</span>
                    <span className="font-bold text-[#16A34A]">0 Leaks • Safe</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-[#526579] block">Day {selectedDay} Gas</span>
                    <span className="font-bold text-[#172B3A]">{activeDayObj.valGrams}g</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#526579] block">Sessions</span>
                    <span className="font-bold text-[#172B3A]">{activeDaySessions.length} Sessions</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#526579] block">Cooking Duration</span>
                    <span className="font-bold text-[#172B3A]">{activeDayDurationFormatted}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#526579] block">Valve Status</span>
                    <span className="font-bold text-[#16A34A]">Normal • Safe</span>
                  </div>
                </div>
              )}
            </div>

            {/* Mandatory Share Options */}
            <span className="text-[11px] font-bold text-[#526579] uppercase tracking-wider mb-2.5 px-0.5">
              Choose Sharing Channel
            </span>

            <div className="space-y-2">
              {/* 1. WhatsApp Option */}
              <button
                onClick={handleShareWhatsApp}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-emerald-200/90 bg-emerald-50/60 hover:bg-emerald-100/60 active:scale-[0.99] transition cursor-pointer group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center shadow-xs">
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.698.077-1.125-.062-.26-.084-.593-.199-1.026-.388-1.834-.8-3.033-2.656-3.125-2.778-.09-.123-.744-.99-.744-1.887 0-.897.469-1.339.636-1.521.168-.182.366-.228.489-.228.122 0 .245.002.351.008.112.006.262-.042.408.31.152.366.52 1.267.565 1.359.046.091.077.198.016.32-.062.122-.093.198-.184.305-.091.107-.193.239-.276.32-.092.091-.188.19-.081.373.107.183.475.784 1.02 1.269.702.625 1.295.819 1.478.91.183.092.29.077.397-.046.107-.122.457-.533.58-.716.122-.183.244-.153.412-.092.168.061 1.066.503 1.249.594.183.092.305.137.35.214.045.076.045.442-.099.847z"/>
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 1.891.524 3.66 1.436 5.176L2 22l4.981-1.393A9.957 9.957 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.25a8.204 8.204 0 01-4.341-1.238l-.311-.185-3.224.901.889-3.14-.202-.321A8.212 8.212 0 013.75 12c0-4.549 3.701-8.25 8.25-8.25s8.25 3.701 8.25 8.25-3.701 8.25-8.25 8.25z"/>
                    </svg>
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-[#172B3A] block">WhatsApp</span>
                    <span className="text-[10px] text-[#526579]">Share via WhatsApp chat or status</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-[#526579] group-hover:text-[#25D366] transition-transform group-hover:translate-x-0.5" />
              </button>

              {/* 2. Messages / SMS Option */}
              <button
                onClick={handleShareSMS}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-blue-200/90 bg-blue-50/60 hover:bg-blue-100/60 active:scale-[0.99] transition cursor-pointer group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shadow-xs">
                    <MessageSquare size={18} />
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-[#172B3A] block">Messages / SMS</span>
                    <span className="text-[10px] text-[#526579]">Send via cellular text message</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-[#526579] group-hover:text-[#2563EB] transition-transform group-hover:translate-x-0.5" />
              </button>

              {/* 3. Mail / Email Option */}
              <button
                onClick={handleShareMail}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-rose-200/90 bg-rose-50/60 hover:bg-rose-100/60 active:scale-[0.99] transition cursor-pointer group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EA4335] text-white flex items-center justify-center shadow-xs">
                    <Mail size={18} />
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-[#172B3A] block">Mail / Email</span>
                    <span className="text-[10px] text-[#526579]">Send complete usage audit to inbox</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-[#526579] group-hover:text-[#EA4335] transition-transform group-hover:translate-x-0.5" />
              </button>

              {/* 4. Copy Report Summary Option */}
              <button
                onClick={handleCopyReportText}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-teal-200/90 bg-teal-50/60 hover:bg-teal-100/60 active:scale-[0.99] transition cursor-pointer group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shadow-xs">
                    {isCopied ? <Check size={18} className="stroke-[2.5]" /> : <Copy size={18} />}
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-[#0F766E] block">
                      {isCopied ? 'Copied to Clipboard!' : 'Copy Report Summary'}
                    </span>
                    <span className="text-[10px] text-[#526579]">
                      {isCopied ? 'Ready to paste anywhere' : 'Copy formatted text report'}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#0F766E] bg-teal-100 px-2 py-0.5 rounded-full">
                  {isCopied ? 'Copied' : 'Copy'}
                </span>
              </button>

              {/* 5. Native System Share */}
              <button
                onClick={handleNativeShare}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-[0.99] transition cursor-pointer group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-700 text-white flex items-center justify-center shadow-xs">
                    <Share size={18} />
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-[#172B3A] block">Device Share Sheet</span>
                    <span className="text-[10px] text-[#526579]">More apps, Bluetooth, Nearby Share...</span>
                  </div>
                </div>
                <ChevronRight size={16} className="text-[#526579] group-hover:text-[#172B3A] transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
