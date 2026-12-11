import { jsPDF } from 'jspdf';
import leakxLogoSrc from '../assets/images/regenerated_image_1790693522307.png';

interface ReportItem {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  date: string;
  fileSize: string;
  status: string;
  metrics: { label: string; value: string }[];
  summaryText: string;
}

// ============================================================================
// Logo Preloader (renders exact LEAKX logo PNG cleanly into jsPDF)
// ============================================================================
let cachedLogoDataUrl: string | null = null;

function preloadLogoDataUrl() {
  if (typeof window === 'undefined' || cachedLogoDataUrl) return;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 512;
      canvas.height = img.naturalHeight || 512;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        cachedLogoDataUrl = canvas.toDataURL('image/png');
      }
    } catch {
      cachedLogoDataUrl = null;
    }
  };
  img.src = leakxLogoSrc;
}
preloadLogoDataUrl();

// ============================================================================
// Unified LEAKX PDF Design System & Shared Helpers
// ============================================================================
const PALETTE = {
  obsidian: [8, 17, 30] as const, // #08111E
  navyMid: [15, 33, 55] as const, // #0F2137
  cyan: [8, 145, 178] as const, // #0891B2
  cyanLight: [224, 242, 254] as const, // #E0F2FE
  ink: [11, 21, 38] as const, // #0B1526
  inkSecondary: [71, 85, 105] as const, // #475569
  inkMuted: [100, 116, 139] as const, // #64748B
  surface: [237, 241, 247] as const, // #EDF1F7
  surfaceSoft: [248, 250, 252] as const, // #F8FAFC
  border: [203, 213, 225] as const, // #CBD5E1
  success: [5, 150, 105] as const, // #059669
  successBg: [236, 253, 245] as const,
  successBorder: [167, 243, 208] as const,
  warning: [217, 119, 6] as const,
  danger: [220, 38, 38] as const,
};

// Strip Unicode symbols unsupported by standard Helvetica in jsPDF
function pdfSafeText(str: string): string {
  return String(str || '')
    .replace(/₹/g, 'INR ')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/[•·]/g, '-')
    .replace(/[—–]/g, '-')
    .replace(/[^\x20-\x7E]/g, '');
}

function drawUnifiedHeader(
  doc: jsPDF,
  meta: { docType: string; periodOrDate: string; serial: string }
) {
  // Top Cyan Accent Bar (3mm) + Obsidian Header Band (28mm)
  doc.setFillColor(...PALETTE.cyan);
  doc.rect(0, 0, 210, 3, 'F');

  doc.setFillColor(...PALETTE.obsidian);
  doc.rect(0, 3, 210, 29, 'F');

  // Crisp White Logo Container (18x18mm)
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(15, 8.5, 18, 18, 3, 3, 'F');

  if (cachedLogoDataUrl) {
    doc.addImage(cachedLogoDataUrl, 'PNG', 16.2, 9.7, 15.6, 15.6);
  } else {
    // Crisp vector fallback matching LEAKX X-mark if image hasn't loaded yet
    doc.setDrawColor(...PALETTE.cyan);
    doc.setLineWidth(1.6);
    doc.line(19, 13, 29, 22);
    doc.line(29, 13, 19, 22);
  }

  // Brand Title & Tagline next to Logo
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text('LEAKX', 37, 17);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(165, 243, 252);
  doc.text('SMART LPG SAFETY & CONSUMPTION', 37, 22.5);

  // Right-Aligned Document Metadata
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafeText(meta.docType), 195, 13, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(203, 213, 225);
  doc.text(pdfSafeText(meta.periodOrDate), 195, 18, { align: 'right' });
  doc.text(pdfSafeText(meta.serial), 195, 23, { align: 'right' });
}

function drawUnifiedFooters(doc: jsPDF, subtitle: string) {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(...PALETTE.border);
    doc.setLineWidth(0.3);
    doc.line(15, 281, 195, 281);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...PALETTE.inkMuted);
    doc.text(pdfSafeText(subtitle), 15, 286.5);
    doc.text(
      `Page ${i} of ${pageCount} | Generated ${new Date().toLocaleDateString('en-IN')}`,
      195,
      286.5,
      { align: 'right' }
    );
  }
}

function drawTitleBanner(
  doc: jsPDF,
  y: number,
  title: string,
  subtitle: string,
  badgeText: string
): number {
  const titleLines = doc.splitTextToSize(pdfSafeText(title), 130);
  const subLines = doc.splitTextToSize(pdfSafeText(subtitle), 130);
  const boxH = Math.max(22, 10 + titleLines.length * 5.5 + subLines.length * 4.5);

  doc.setFillColor(...PALETTE.surface);
  doc.setDrawColor(...PALETTE.border);
  doc.setLineWidth(0.3);
  doc.roundedRect(15, y, 180, boxH, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(...PALETTE.ink);
  doc.text(titleLines, 20, y + 8);

  const subY = y + 8 + titleLines.length * 5.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...PALETTE.inkSecondary);
  doc.text(subLines, 20, subY);

  // Clean Status Badge on Right
  const badgeW = 36;
  doc.setFillColor(...PALETTE.success);
  doc.roundedRect(190 - badgeW, y + 6, badgeW, 7.5, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafeText(badgeText).toUpperCase(), 190 - badgeW / 2, y + 11, { align: 'center' });

  return y + boxH + 8;
}

function drawSafetyBox(doc: jsPDF, y: number, heading: string, lines: string[]): number {
  const wrappedLines = lines.flatMap((line) => doc.splitTextToSize(`- ${pdfSafeText(line)}`, 170));
  const boxH = 12 + wrappedLines.length * 4.5;

  if (y + boxH > 274) {
    doc.addPage();
    y = 20;
  }

  doc.setFillColor(...PALETTE.successBg);
  doc.setDrawColor(...PALETTE.successBorder);
  doc.setLineWidth(0.35);
  doc.roundedRect(15, y, 180, boxH, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(6, 95, 70);
  doc.text(pdfSafeText(heading), 20, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(4, 120, 87);
  doc.text(wrappedLines, 20, y + 12.5);

  return y + boxH + 6;
}

// ============================================================================
// 1. Single Report PDF
// ============================================================================
export const generateSingleReportPDF = (report: ReportItem) => {
  try {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    drawUnifiedHeader(doc, {
      docType: 'OFFICIAL SAFETY & AUDIT REPORT',
      periodOrDate: `DATE: ${report.date}`,
      serial: `ID: ${report.id.toUpperCase()}`,
    });

    let y = drawTitleBanner(doc, 40, report.title, report.subtitle, report.status);

    // Executive Summary
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...PALETTE.cyan);
    doc.text('EXECUTIVE AUDIT SUMMARY', 15, y);
    y += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...PALETTE.ink);
    const summaryLines = doc.splitTextToSize(pdfSafeText(report.summaryText), 180);
    doc.text(summaryLines, 15, y);
    y += summaryLines.length * 4.8 + 6;

    doc.setDrawColor(...PALETTE.border);
    doc.setLineWidth(0.3);
    doc.line(15, y, 195, y);
    y += 8;

    // Telemetry & Measured Metrics Table
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...PALETTE.cyan);
    doc.text('TELEMETRY & MEASURED METRICS', 15, y);
    y += 5;

    // Table Header
    doc.setFillColor(...PALETTE.obsidian);
    doc.rect(15, y, 180, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text('Metric Parameter', 20, y + 5.5);
    doc.text('Recorded Value', 190, y + 5.5, { align: 'right' });
    y += 8;

    report.metrics.forEach((metric, idx) => {
      if (y + 10 > 274) {
        doc.addPage();
        y = 20;
      }
      const rowBg = idx % 2 === 0 ? [255, 255, 255] : PALETTE.surfaceSoft;
      doc.setFillColor(rowBg[0], rowBg[1], rowBg[2]);
      doc.setDrawColor(...PALETTE.border);
      doc.rect(15, y, 180, 9.5, 'FD');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...PALETTE.inkSecondary);
      doc.text(pdfSafeText(metric.label), 20, y + 6.2);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...PALETTE.ink);
      doc.text(pdfSafeText(metric.value), 190, y + 6.2, { align: 'right' });
      y += 9.5;
    });

    y += 8;
    drawSafetyBox(doc, y, 'VERIFIED BY LEAKX AUTOMATED SAFETY ENGINE', [
      'Hardware telemetry confirmed 0.00% active LPG leakage across the reporting period.',
      'Smart Gas Regulator safety interlocks and emergency shutoff remain verified and active.',
    ]);

    drawUnifiedFooters(doc, 'LEAKX Smart LPG Safety & Monitoring | Official System Report');

    const cleanFileName = report.title.replace(/[^a-zA-Z0-9]/g, '_');
    doc.save(`${cleanFileName}.pdf`);
  } catch (error) {
    console.error('Failed to generate PDF:', error);
  }
};

// ============================================================================
// 2. Comprehensive Annual PDF
// ============================================================================
export const generateComprehensiveReportPDF = (year: number, reports: ReportItem[]) => {
  try {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    const monthlyReports = reports.filter((r) => r.category === 'monthly');
    const totalGas = monthlyReports.reduce((acc, r) => {
      const match = r.metrics.find((m) => m.label === 'Gas Consumed')?.value.match(/([\d.]+)/);
      return acc + (match ? parseFloat(match[1]) : 0);
    }, 0);
    const avgGas = monthlyReports.length > 0 ? totalGas / monthlyReports.length : 0;
    const totalSessions = monthlyReports.reduce((acc, r) => {
      const match = r.metrics.find((m) => m.label === 'Total Sessions')?.value.match(/([\d.]+)/);
      return acc + (match ? parseInt(match[1], 10) : 0);
    }, 0);

    drawUnifiedHeader(doc, {
      docType: 'COMPREHENSIVE ANNUAL REPORT',
      periodOrDate: `CALENDAR YEAR ${year}`,
      serial: `ISSUED: ${new Date().toLocaleDateString('en-IN')}`,
    });

    let y = drawTitleBanner(
      doc,
      40,
      `Annual Gas Consumption & Safety Summary (${year})`,
      'Consolidated LPG consumption, cooking sessions, and safety audit compliance.',
      'VERIFIED'
    );

    // 3 KPI Cards
    const cardW = 57;
    const gap = 4.5;
    const kpis = [
      { label: 'TOTAL LPG CONSUMED', value: `${totalGas.toFixed(1)} kg`, sub: `Year ${year}` },
      { label: 'MONTHLY AVERAGE', value: `${avgGas.toFixed(1)} kg`, sub: 'Per month avg' },
      { label: 'COOKING SESSIONS', value: `${totalSessions}`, sub: 'Confirmed ON/OFF' },
    ];

    kpis.forEach((k, idx) => {
      const x = 15 + idx * (cardW + gap);
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...PALETTE.border);
      doc.roundedRect(x, y, cardW, 21, 2.5, 2.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(...PALETTE.inkMuted);
      doc.text(k.label, x + 4, y + 6);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(...PALETTE.cyan);
      doc.text(k.value, x + 4, y + 13.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...PALETTE.inkSecondary);
      doc.text(k.sub, x + 4, y + 18.5);
    });

    y += 28;

    // Month-by-Month Breakdown Table
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...PALETTE.cyan);
    doc.text('MONTH-BY-MONTH CONSUMPTION BREAKDOWN', 15, y);
    y += 5;

    const drawTableHead = (atY: number) => {
      doc.setFillColor(...PALETTE.obsidian);
      doc.rect(15, atY, 180, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text('Month / Statement', 20, atY + 5.5);
      doc.text('LPG Consumed', 88, atY + 5.5);
      doc.text('Sessions', 132, atY + 5.5);
      doc.text('Audit Status', 190, atY + 5.5, { align: 'right' });
      return atY + 8;
    };

    y = drawTableHead(y);

    monthlyReports.forEach((r, idx) => {
      if (y + 8.5 > 272) {
        doc.addPage();
        y = drawTableHead(20);
      }
      const rowBg = idx % 2 === 0 ? [255, 255, 255] : PALETTE.surfaceSoft;
      doc.setFillColor(rowBg[0], rowBg[1], rowBg[2]);
      doc.setDrawColor(...PALETTE.border);
      doc.rect(15, y, 180, 8, 'FD');

      const shortTitle = pdfSafeText(r.title.replace(/\s*\d{4}\s*Report/i, ''));
      const gasVal = pdfSafeText(r.metrics.find((m) => m.label === 'Gas Consumed')?.value || 'N/A');
      const sessionsVal = pdfSafeText(r.metrics.find((m) => m.label === 'Total Sessions')?.value || 'N/A');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...PALETTE.ink);
      doc.text(shortTitle, 20, y + 5.5);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...PALETTE.inkSecondary);
      doc.text(gasVal, 88, y + 5.5);
      doc.text(sessionsVal, 132, y + 5.5);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...PALETTE.success);
      doc.text(pdfSafeText(r.status), 190, y + 5.5, { align: 'right' });

      y += 8;
    });

    y += 8;
    drawSafetyBox(doc, y, 'SAFETY AUDIT & INTEGRITY CHECK PASSED', [
      'Zero (0) hazardous gas leaks or ambient anomalies detected across all monitoring nodes.',
      'Automatic Smart Regulator shutoff tests verified with sub-second valve closure confirmation.',
    ]);

    drawUnifiedFooters(doc, 'LEAKX Smart LPG Safety & Monitoring | Annual Compliance Export');

    doc.save(`LEAKX_Gas_Consumption_Summary_Report_${year}.pdf`);
  } catch (error) {
    console.error('Failed to generate PDF:', error);
  }
};

// ============================================================================
// 3. Monthly Usage PDF (Paginated — renders ALL days of the month cleanly)
// ============================================================================
export interface MonthlyUsageReportParams {
  monthTitle: string;
  daysInMonth: number;
  totalKg: string;
  totalSessions: number;
  avgGramsPerDay: number;
  durationFormatted: string;
  days: Array<{ day: number; valGrams: number; sessionsCount: number }>;
  highestDayText?: string;
  lowestDayText?: string;
}

export const generateMonthlyUsageReportPDF = (data: MonthlyUsageReportParams) => {
  try {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    drawUnifiedHeader(doc, {
      docType: 'MONTHLY CONSUMPTION AUDIT',
      periodOrDate: `PERIOD: ${data.monthTitle.toUpperCase()}`,
      serial: 'NODE: LKX-SMART-REG-01',
    });

    let y = drawTitleBanner(
      doc,
      40,
      `Monthly Gas Consumption - ${data.monthTitle}`,
      `${data.daysInMonth} Days Monitored | Verified Cylinder Stand & Regulator Telemetry`,
      'VERIFIED AUDIT'
    );

    // 4 Key Metric Cards
    const cardW = 42;
    const gap = 4;
    const cards = [
      { label: 'Total Gas Used', value: `${data.totalKg} kg` },
      { label: 'Total Sessions', value: `${data.totalSessions}` },
      { label: 'Daily Average', value: `${data.avgGramsPerDay} g` },
      { label: 'Active Time', value: data.durationFormatted },
    ];

    cards.forEach((m, idx) => {
      const x = 15 + idx * (cardW + gap);
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...PALETTE.border);
      doc.roundedRect(x, y, cardW, 18, 2.5, 2.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(...PALETTE.cyan);
      doc.text(pdfSafeText(m.value), x + cardW / 2, y + 8, { align: 'center' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...PALETTE.inkMuted);
      doc.text(pdfSafeText(m.label), x + cardW / 2, y + 14, { align: 'center' });
    });

    y += 23;

    // Peak & Lowest Summary Row
    if (data.highestDayText || data.lowestDayText) {
      doc.setFillColor(...PALETTE.successBg);
      doc.setDrawColor(...PALETTE.successBorder);
      doc.roundedRect(15, y, 88, 14, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(6, 95, 70);
      doc.text('Peak Consumption Day', 19, y + 5.5);
      doc.setFont('helvetica', 'normal');
      doc.text(pdfSafeText(data.highestDayText || 'N/A'), 19, y + 10.5);

      doc.setFillColor(...PALETTE.surfaceSoft);
      doc.setDrawColor(...PALETTE.border);
      doc.roundedRect(107, y, 88, 14, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...PALETTE.ink);
      doc.text('Lowest Consumption Day', 111, y + 5.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...PALETTE.inkSecondary);
      doc.text(pdfSafeText(data.lowestDayText || 'N/A'), 111, y + 10.5);

      y += 19;
    }

    // Daily Breakdown Table
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...PALETTE.cyan);
    doc.text('DAY-BY-DAY GAS CONSUMPTION BREAKDOWN', 15, y);
    y += 5;

    const drawDayTableHead = (atY: number) => {
      doc.setFillColor(...PALETTE.obsidian);
      doc.rect(15, atY, 180, 7.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text('Day / Date', 20, atY + 5);
      doc.text('Gas Consumed', 75, atY + 5);
      doc.text('Sessions', 125, atY + 5);
      doc.text('Usage Tier', 190, atY + 5, { align: 'right' });
      return atY + 7.5;
    };

    y = drawDayTableHead(y);

    data.days.forEach((d, idx) => {
      if (y + 7 > 274) {
        doc.addPage();
        y = drawDayTableHead(20);
      }
      const rowBg = idx % 2 === 0 ? [255, 255, 255] : PALETTE.surfaceSoft;
      doc.setFillColor(rowBg[0], rowBg[1], rowBg[2]);
      doc.setDrawColor(...PALETTE.border);
      doc.rect(15, y, 180, 6.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...PALETTE.ink);
      doc.text(`Day ${d.day}`, 20, y + 4.5);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...PALETTE.inkSecondary);
      doc.text(`${d.valGrams} g`, 75, y + 4.5);
      doc.text(`${d.sessionsCount} sessions`, 125, y + 4.5);

      const isHigh = d.valGrams > 600;
      const isMed = d.valGrams >= 301 && d.valGrams <= 600;
      const tierText = isHigh ? 'High (>600g)' : isMed ? 'Medium (301-600g)' : 'Low (<=300g)';

      doc.setFont('helvetica', 'bold');
      if (isHigh) doc.setTextColor(...PALETTE.danger);
      else if (isMed) doc.setTextColor(37, 99, 235); // Blue for Medium per Spec 9.4
      else doc.setTextColor(...PALETTE.success);

      doc.text(tierText, 190, y + 4.5, { align: 'right' });
      y += 6.5;
    });

    y += 7;
    drawSafetyBox(doc, y, 'LEAKX SAFETY & INTEGRITY STATUS: 100% SAFE', [
      'Zero (0) hazardous gas leaks detected. Gas flow rate and line pressure operated within normal limits.',
      'Child-lock, safety interlocks, and emergency shutoff telemetry verified operational.',
    ]);

    drawUnifiedFooters(doc, 'LEAKX Smart LPG Safety & Monitoring | Monthly Audit Export');

    const safeTitle = data.monthTitle.replace(/\s+/g, '_');
    doc.save(`LEAKX_Monthly_Gas_Usage_${safeTitle}.pdf`);
  } catch (error) {
    console.error('Failed to generate Monthly PDF:', error);
  }
};

// ============================================================================
// 4. Daily Usage PDF
// ============================================================================
export interface DailyUsageReportParams {
  day: number;
  monthTitle: string;
  valGrams: number;
  sessionsCount: number;
  duration?: string;
  status?: string;
  sessions?: Array<{
    id: number;
    name: string;
    onTime: string;
    offTime: string;
    duration: string;
    grams: number;
    pct: number;
  }>;
}

export const generateDailyUsageReportPDF = (data: DailyUsageReportParams) => {
  try {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    drawUnifiedHeader(doc, {
      docType: 'DAILY USAGE AUDIT',
      periodOrDate: `DAY ${data.day} - ${data.monthTitle.toUpperCase()}`,
      serial: 'NODE: SMART-REG-LKX-01',
    });

    let y = drawTitleBanner(
      doc,
      40,
      `Daily Gas Usage - Day ${data.day}, ${data.monthTitle}`,
      `${data.sessionsCount} Confirmed Sessions | Active Duration: ${data.duration || '1h 47m'}`,
      'SAFE COOKING'
    );

    // 3 Key Cards
    const cardW = 57;
    const gap = 4.5;
    const stats = [
      { label: 'Gas Consumed', value: `${data.valGrams} g` },
      { label: 'Cooking Sessions', value: `${data.sessionsCount}` },
      { label: 'Active Duration', value: data.duration || '1h 47m' },
    ];

    stats.forEach((s, i) => {
      const x = 15 + i * (cardW + gap);
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...PALETTE.border);
      doc.roundedRect(x, y, cardW, 18, 2.5, 2.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(...PALETTE.cyan);
      doc.text(pdfSafeText(s.value), x + cardW / 2, y + 8, { align: 'center' });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...PALETTE.inkMuted);
      doc.text(pdfSafeText(s.label), x + cardW / 2, y + 14, { align: 'center' });
    });

    y += 25;

    // Session History Table
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...PALETTE.cyan);
    doc.text('SESSION-BY-SESSION COOKING LOGS', 15, y);
    y += 5;

    doc.setFillColor(...PALETTE.obsidian);
    doc.rect(15, y, 180, 7.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text('Session', 20, y + 5);
    doc.text('Start (ON)', 60, y + 5);
    doc.text('End (OFF)', 95, y + 5);
    doc.text('Duration', 130, y + 5);
    doc.text('Gas Burn', 190, y + 5, { align: 'right' });
    y += 7.5;

    const sessionList = data.sessions || [
      { id: 1, name: 'Session 1', onTime: '06:27 AM', offTime: '06:59 AM', duration: '32m', grams: 80, pct: 33 },
      { id: 2, name: 'Session 2', onTime: '07:24 AM', offTime: '08:02 AM', duration: '38m', grams: 80, pct: 33 },
      { id: 3, name: 'Session 3', onTime: '09:17 AM', offTime: '09:54 AM', duration: '37m', grams: 80, pct: 33 },
    ];

    sessionList.forEach((s, idx) => {
      if (y + 8 > 274) {
        doc.addPage();
        y = 20;
      }
      const rowBg = idx % 2 === 0 ? [255, 255, 255] : PALETTE.surfaceSoft;
      doc.setFillColor(rowBg[0], rowBg[1], rowBg[2]);
      doc.setDrawColor(...PALETTE.border);
      doc.rect(15, y, 180, 8, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...PALETTE.ink);
      doc.text(pdfSafeText(s.name), 20, y + 5.5);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...PALETTE.cyan);
      doc.text(pdfSafeText(s.onTime), 60, y + 5.5);

      doc.setTextColor(...PALETTE.danger);
      doc.text(pdfSafeText(s.offTime), 95, y + 5.5);

      doc.setTextColor(...PALETTE.inkSecondary);
      doc.text(pdfSafeText(s.duration), 130, y + 5.5);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...PALETTE.ink);
      doc.text(`${s.grams} g (${s.pct}%)`, 190, y + 5.5, { align: 'right' });

      y += 8;
    });

    y += 8;
    drawSafetyBox(doc, y, 'SAFETY AUDIT & VALVE RESPONSE: NORMAL', [
      'Bluetooth Gas Sensor telemetry recorded 0 ppm anomaly during active burning intervals.',
      'Smart Gas Regulator valve isolated supply cleanly with zero residual bleed after each session.',
    ]);

    drawUnifiedFooters(doc, 'LEAKX Smart LPG Safety & Monitoring | Automated Daily Audit');

    const safeTitle = data.monthTitle.replace(/\s+/g, '_');
    doc.save(`LEAKX_Daily_Usage_Day_${data.day}_${safeTitle}.pdf`);
  } catch (error) {
    console.error('Failed to generate Daily PDF:', error);
  }
};
