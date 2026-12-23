import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '10mb' }));

// ============================================================================
// LEAKX Persistent Backend Store (JSON file backed + in-memory cache)
// ============================================================================
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.resolve(DATA_DIR, 'leakx-db.json');

interface DbState {
  users: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
    passwordHash: string;
    role: 'user' | 'manager';
    language: 'English' | 'Tamil' | 'Hindi';
    kitchenLabel: string;
    deliveryAddress: string;
    consumerNumber: string;
    preferredProvider: 'Indane' | 'Bharatgas' | 'HP Gas';
    emergencyContactName: string;
    emergencyContactPhone: string;
    familyContactPhone: string;
    notificationPrefs: {
      pushEnabled: boolean;
      smsEnabled: boolean;
      inAppEnabled: boolean;
    };
  }>;
  devices: Array<{
    id: string;
    type: 'regulator' | 'sensor' | 'stand';
    name: string;
    pairingCode: string;
    isPaired: boolean;
    connectionState: 'Connected' | 'Disconnected' | 'Unavailable';
    batteryPercent: number;
    lastSeenAt: string;
    firmwareVersion: string;
    locationLabel: string;
  }>;
  telemetry: {
    measuredTotalWeightKg: number;
    configuredTareWeightKg: number;
    ratedFillKg: number;
    averageDailyConsumptionKg: number;
    dataBasisDays: number;
    temperatureC: number;
    gasFlowRate: number;
    isChildLockActive: boolean;
    isValveLocked: boolean;
    regulator: {
      valveState: 'Open' | 'Closed' | 'Unknown';
      gasSupplyState: 'Active' | 'Isolated' | 'Unknown';
      cutoffCommanded: boolean;
      valveClosureConfirmed: boolean;
      batteryPercent: number;
      connections: {
        internet: 'Connected' | 'Disconnected' | 'Unavailable';
        bluetooth: 'Connected' | 'Disconnected' | 'Unavailable';
        simGsm: 'Connected' | 'Disconnected' | 'Unavailable';
        smsDeliveryStatus: 'Confirmed' | 'Pending' | 'Unavailable';
      };
      lastCommandState: 'idle' | 'pending' | 'confirmed' | 'failed' | 'timed-out' | 'rejected';
      lastCommandMessage: string;
    };
    sensor: {
      sensorState: 'Monitoring' | 'Leak Detected' | 'Offline';
      leakageDetected: boolean;
      severity: 'None' | 'Low' | 'Medium' | 'High';
      ppmReading: number;
      airQuality: 'Good' | 'Normal' | 'Poor';
      batteryPercent: number;
      bluetoothStatus: 'Connected' | 'Disconnected' | 'Unavailable';
      internetStatus: 'Connected' | 'Disconnected' | 'Unavailable';
      simGsmStatus: 'Connected' | 'Disconnected' | 'Unavailable';
      isOn: boolean;
      lastSignalToRegulator: {
        timestamp: string;
        severity: 'Low' | 'Medium' | 'High';
        regulatorConfirmedCutOff: boolean;
      } | null;
    };
    cylinderStand: {
      batteryPercent: number;
      connectionState: 'Connected' | 'Disconnected' | 'Unavailable';
      isOn: boolean;
      positionX?: number;
      positionY?: number;
      lastMoveDirection?: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'CENTER';
      lastValidReadingAt: string;
    };
  };
  nightMode: {
    enabled: boolean;
    startTime: string;
    endTime: string;
    dailySchedule: boolean;
  };
  pricing: {
    cylinderPriceInr: number;
    ratedFillKg: number;
  };
  sessions: Array<{
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    durationMinutes: number;
    estimatedConsumedKg: number;
    estimatedCostInr: number;
    valveOpenConfirmed: boolean;
    valveCloseConfirmed: boolean;
  }>;
  refill: {
    autoBookingEnabled: boolean; // MUST be false by default per spec 10.4
    reminderLeadDays: number;
    preferredProvider: 'Indane' | 'Bharatgas' | 'HP Gas';
    preferredCategory: 'Domestic 14.2 kg' | 'Commercial 19 kg' | 'Mini 5 kg';
    bookings: Array<{
      id: string;
      referenceNumber: string;
      provider: 'Indane' | 'Bharatgas' | 'HP Gas';
      category: 'Domestic 14.2 kg' | 'Commercial 19 kg' | 'Mini 5 kg';
      priceInr: number;
      deliveryAddress: string;
      consumerNumber: string;
      status: 'Pending Provider Confirmation' | 'Confirmed' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
      isAutoBooked: boolean;
      createdAt: string;
    }>;
  };
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    category: 'Critical' | 'Urgent' | 'Important' | 'Normal' | 'Info';
    categoryType: 'alerts' | 'refill' | 'maintenance' | 'usage' | 'device';
    categoryLabel: string;
    time: string;
    isRead: boolean;
    actionType?: 'leak_alert' | 'refill' | 'battery' | 'connectivity' | 'night_mode' | 'usage';
    actionLabel?: string;
    locationLabel?: string;
    deviceSource?: string;
    cutoffStatus?: 'Confirmed' | 'Commanded' | 'Confirmation Unavailable';
  }>;
  leaks: Array<{
    id: string;
    date: string;
    time: string;
    duration: string;
    locationLabel: string;
    reportingDevice: string;
    severity: 'Low' | 'Medium' | 'High';
    cutoffCommanded: boolean;
    valveClosureConfirmed: boolean;
    actionTaken: string;
    isResolved: boolean;
  }>;
  supportTickets: Array<{
    id: string;
    type: 'Service Booking' | 'Technician Support' | 'Technical Feedback' | 'General Support';
    subject: string;
    description: string;
    preferredDate?: string;
    status: 'Submitted' | 'Assigned' | 'In Progress' | 'Resolved';
    createdAt: string;
  }>;
  auditLog: Array<{
    id: string;
    timestamp: string;
    actor: string;
    action: string;
    result: string;
    details: string;
  }>;
  thresholds?: {
    lowBatteryPercent: number;
    calendarLowMaxGrams: number;
    calendarMedMaxGrams: number;
  };
}

function createInitialDb(): DbState {
  const nowIso = new Date().toISOString();
  return {
    users: [
      {
        id: 'usr-aadhithya',
        name: 'Aadhithya',
        email: 'aadhi@email.com',
        phone: '+91 98765 43210',
        passwordHash: 'demo1234',
        role: 'user',
        language: 'English',
        kitchenLabel: 'Kitchen',
        deliveryAddress: '42, Anna Nagar East, Chennai - 600102',
        consumerNumber: 'IND-88421094',
        preferredProvider: 'Indane',
        emergencyContactName: 'Priya (Family)',
        emergencyContactPhone: '+91 98765 11223',
        familyContactPhone: '+91 98765 44556',
        notificationPrefs: {
          pushEnabled: true,
          smsEnabled: true,
          inAppEnabled: true,
        },
      },
      {
        id: 'mgr-leakx-01',
        name: 'LEAKX Operations Manager',
        email: 'manager@leakx.in',
        phone: '+91 90000 10001',
        passwordHash: 'manager123',
        role: 'manager',
        language: 'English',
        kitchenLabel: 'Operations HQ',
        deliveryAddress: 'LEAKX Control Center, Chennai',
        consumerNumber: 'MGR-001',
        preferredProvider: 'Indane',
        emergencyContactName: 'Fire & Safety Desk',
        emergencyContactPhone: '101',
        familyContactPhone: '112',
        notificationPrefs: {
          pushEnabled: true,
          smsEnabled: true,
          inAppEnabled: true,
        },
      },
    ],
    devices: [
      {
        id: 'dev-reg-01',
        type: 'regulator',
        name: 'Smart Gas Regulator',
        pairingCode: '48291',
        isPaired: true,
        connectionState: 'Connected',
        batteryPercent: 86,
        lastSeenAt: nowIso,
        firmwareVersion: 'v2.4.1',
        locationLabel: 'Kitchen',
      },
      {
        id: 'dev-sen-01',
        type: 'sensor',
        name: 'Bluetooth Gas Sensor',
        pairingCode: '73915',
        isPaired: true,
        connectionState: 'Connected',
        batteryPercent: 78,
        lastSeenAt: nowIso,
        firmwareVersion: 'v1.9.0',
        locationLabel: 'Kitchen',
      },
      {
        id: 'dev-std-01',
        type: 'stand',
        name: 'Smart Cylinder Stand',
        pairingCode: '61402',
        isPaired: true,
        connectionState: 'Connected',
        batteryPercent: 91,
        lastSeenAt: nowIso,
        firmwareVersion: 'v2.1.3',
        locationLabel: 'Kitchen',
      },
    ],
    telemetry: {
      measuredTotalWeightKg: 24.8,
      configuredTareWeightKg: 15.3,
      ratedFillKg: 14.2,
      averageDailyConsumptionKg: 0.38,
      dataBasisDays: 30,
      temperatureC: 28,
      gasFlowRate: 0.0,
      isChildLockActive: false,
      isValveLocked: false,
      regulator: {
        valveState: 'Closed',
        gasSupplyState: 'Isolated',
        cutoffCommanded: false,
        valveClosureConfirmed: true,
        batteryPercent: 86,
        connections: {
          internet: 'Connected',
          bluetooth: 'Connected',
          simGsm: 'Connected',
          smsDeliveryStatus: 'Confirmed',
        },
        lastCommandState: 'confirmed',
        lastCommandMessage: 'Valve closed & physically confirmed by regulator.',
      },
      sensor: {
        sensorState: 'Monitoring',
        leakageDetected: false,
        severity: 'None',
        ppmReading: 12,
        airQuality: 'Good',
        batteryPercent: 78,
        bluetoothStatus: 'Connected',
        internetStatus: 'Unavailable',
        simGsmStatus: 'Unavailable',
        isOn: true,
        lastSignalToRegulator: null,
      },
      cylinderStand: {
        batteryPercent: 91,
        connectionState: 'Connected',
        isOn: true,
        positionX: 0,
        positionY: 0,
        lastMoveDirection: 'CENTER',
        lastValidReadingAt: nowIso,
      },
    },
    nightMode: {
      enabled: true,
      startTime: '9:00 PM',
      endTime: '6:00 AM',
      dailySchedule: true,
    },
    pricing: {
      cylinderPriceInr: 903,
      ratedFillKg: 14.2,
    },
    sessions: [
      { id: 'ses-1', date: '2026-12-10', startTime: '07:15 AM', endTime: '08:05 AM', durationMinutes: 50, estimatedConsumedKg: 0.21, estimatedCostInr: 13.35, valveOpenConfirmed: true, valveCloseConfirmed: true },
      { id: 'ses-2', date: '2026-12-09', startTime: '07:40 PM', endTime: '08:30 PM', durationMinutes: 50, estimatedConsumedKg: 0.22, estimatedCostInr: 13.99, valveOpenConfirmed: true, valveCloseConfirmed: true },
      { id: 'ses-3', date: '2026-12-09', startTime: '07:30 AM', endTime: '08:10 AM', durationMinutes: 40, estimatedConsumedKg: 0.16, estimatedCostInr: 10.17, valveOpenConfirmed: true, valveCloseConfirmed: true },
      { id: 'ses-4', date: '2026-12-08', startTime: '01:00 PM', endTime: '01:45 PM', durationMinutes: 45, estimatedConsumedKg: 0.19, estimatedCostInr: 12.08, valveOpenConfirmed: true, valveCloseConfirmed: true },
      { id: 'ses-5', date: '2026-12-08', startTime: '08:00 PM', endTime: '08:35 PM', durationMinutes: 35, estimatedConsumedKg: 0.15, estimatedCostInr: 9.54, valveOpenConfirmed: true, valveCloseConfirmed: true },
    ],
    refill: {
      autoBookingEnabled: false,
      reminderLeadDays: 5,
      preferredProvider: 'Indane',
      preferredCategory: 'Domestic 14.2 kg',
      bookings: [
        {
          id: 'ref-101',
          referenceNumber: 'IND-2026-99412',
          provider: 'Indane',
          category: 'Domestic 14.2 kg',
          priceInr: 903,
          deliveryAddress: '42, Anna Nagar East, Chennai - 600102',
          consumerNumber: 'IND-88421094',
          status: 'Delivered',
          isAutoBooked: false,
          createdAt: '2026-11-15T10:20:00.000Z',
        },
      ],
    },
    notifications: [
      {
        id: 'notif-1',
        title: 'Regulator Cut-Off Verified',
        message: 'LEAKX ALERT: Historical test event in Kitchen on 02 Dec 2026 at 10:30 PM. Automatic cut-off: confirmed. Please keep away from the affected area and follow safety instructions.',
        category: 'Critical',
        categoryType: 'alerts',
        categoryLabel: 'Safety Alert',
        time: '02 Dec, 10:30 PM',
        isRead: false,
        actionType: 'leak_alert',
        actionLabel: 'View Leak Log',
        locationLabel: 'Kitchen',
        deviceSource: 'Bluetooth Gas Sensor',
        cutoffStatus: 'Confirmed',
      },
      {
        id: 'notif-2',
        title: 'Cylinder Refill Prediction',
        message: 'Your LPG cylinder has 9.5 kg (67%) remaining — estimated 25 days left.',
        category: 'Info',
        categoryType: 'refill',
        categoryLabel: 'Refill',
        time: 'Today, 8:15 AM',
        isRead: false,
        actionType: 'refill',
        actionLabel: 'Open Refill Centre',
      },
      {
        id: 'notif-3',
        title: 'Night Mode Active',
        message: 'Night Mode daily schedule (9:00 PM – 6:00 AM) is armed. Valve remains closed until authorized.',
        category: 'Normal',
        categoryType: 'device',
        categoryLabel: 'Automation',
        time: 'Yesterday, 9:00 PM',
        isRead: true,
        actionType: 'night_mode',
      },
    ],
    leaks: [
      {
        id: 'leak-01',
        date: '2026-12-02',
        time: '10:30 PM',
        duration: '0.3s cut-off',
        locationLabel: 'Kitchen',
        reportingDevice: 'Bluetooth Gas Sensor',
        severity: 'High',
        cutoffCommanded: true,
        valveClosureConfirmed: true,
        actionTaken: 'Bluetooth signal triggered Smart Gas Regulator auto cut-off; physical valve closure confirmed.',
        isResolved: true,
      },
      {
        id: 'leak-02',
        date: '2026-11-18',
        time: '06:12 PM',
        duration: '0.4s cut-off',
        locationLabel: 'Kitchen',
        reportingDevice: 'Bluetooth Gas Sensor',
        severity: 'Low',
        cutoffCommanded: true,
        valveClosureConfirmed: true,
        actionTaken: 'Minor vapour spike detected; valve isolated and user alerted via Push & SIM/GSM SMS.',
        isResolved: true,
      },
    ],
    supportTickets: [
      {
        id: 'tkt-1',
        type: 'Service Booking',
        subject: 'Annual Regulator Seal Inspection',
        description: 'Routine annual safety inspection of Smart Gas Regulator and hose.',
        preferredDate: '2026-12-18',
        status: 'Assigned',
        createdAt: '2026-12-05T09:00:00.000Z',
      },
    ],
    auditLog: [
      {
        id: 'aud-1',
        timestamp: nowIso,
        actor: 'System',
        action: 'TELEMETRY_SYNC',
        result: 'OK',
        details: 'Initial verified device state synchronized across Internet, Bluetooth & SIM/GSM.',
      },
    ],
    thresholds: {
      lowBatteryPercent: 20,
      calendarLowMaxGrams: 300,
      calendarMedMaxGrams: 600,
    },
  };
}

const DEFAULT_THRESHOLDS = {
  lowBatteryPercent: 20,
  calendarLowMaxGrams: 300,
  calendarMedMaxGrams: 600,
};

function loadDb(): DbState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as DbState;
      if (!parsed.thresholds) {
        parsed.thresholds = { ...DEFAULT_THRESHOLDS };
      }
      return parsed;
    }
  } catch (e) {
    console.warn('Could not read leakx-db.json, initializing fresh DB:', e);
  }
  const initial = createInitialDb();
  saveDb(initial);
  return initial;
}

function saveDb(state: DbState) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (e) {
    console.warn('Could not persist leakx-db.json:', e);
  }
}

const db: DbState = loadDb();

function computeTelemetryResponse() {
  const { telemetry } = db;
  const remainingLpgKg = Math.max(
    0,
    Number((telemetry.measuredTotalWeightKg - telemetry.configuredTareWeightKg).toFixed(2))
  );
  const rawPct = (remainingLpgKg / telemetry.ratedFillKg) * 100;
  const remainingLpgPercent = Math.min(100, Math.max(0, Math.round(rawPct)));

  const avgDaily = telemetry.averageDailyConsumptionKg;
  const hasEnoughData = avgDaily > 0 && telemetry.dataBasisDays >= 3;
  const estimatedRemainingDays = hasEnoughData
    ? Math.max(0, Math.round(remainingLpgKg / avgDaily))
    : null;

  let estimatedEmptyDate: string | null = null;
  if (estimatedRemainingDays !== null) {
    const d = new Date();
    d.setDate(d.getDate() + estimatedRemainingDays);
    estimatedEmptyDate = d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  const isValveOpen = telemetry.regulator.valveState === 'Open';
  const gasConsumedKg = Number(Math.max(0, telemetry.ratedFillKg - remainingLpgKg).toFixed(2));
  const daysRunning = Math.max(1, telemetry.dataBasisDays || 14);

  const thresholds = db.thresholds || DEFAULT_THRESHOLDS;
  const lowBatt = thresholds.lowBatteryPercent ?? 20;

  const healthIssues: string[] = [];
  if (
    telemetry.regulator.batteryPercent <= lowBatt ||
    telemetry.regulator.connections.internet === 'Unavailable' ||
    telemetry.regulator.valveState === 'Unknown'
  ) {
    healthIssues.push('Smart Gas Regulator needs attention');
  }
  if (
    !telemetry.sensor.isOn ||
    telemetry.sensor.sensorState === 'Offline' ||
    telemetry.sensor.bluetoothStatus !== 'Connected' ||
    telemetry.sensor.batteryPercent <= lowBatt ||
    telemetry.sensor.leakageDetected
  ) {
    healthIssues.push(
      telemetry.sensor.leakageDetected
        ? 'Bluetooth Gas Sensor detected active LPG leak'
        : 'Bluetooth Gas Sensor is offline or disconnected'
    );
  }
  if (
    !telemetry.cylinderStand.isOn ||
    telemetry.cylinderStand.connectionState !== 'Connected' ||
    telemetry.cylinderStand.batteryPercent <= lowBatt
  ) {
    healthIssues.push('Smart Cylinder Stand is powered off or disconnected');
  }

  const lastReadingMs = Date.parse(telemetry.cylinderStand.lastValidReadingAt || '');
  const standIsStale = Number.isNaN(lastReadingMs) ? false : Date.now() - lastReadingMs > 5 * 60 * 1000;

  const healthStatus: 'Normal' | 'Abnormal' = healthIssues.length > 0 ? 'Abnormal' : 'Normal';
  const status: 'Normal' | 'Warning' | 'Critical' = telemetry.sensor.leakageDetected
    ? 'Critical'
    : healthStatus === 'Abnormal' || remainingLpgPercent <= 20
      ? 'Warning'
      : 'Normal';

  return {
    gasRemainingPercent: remainingLpgPercent,
    gasRemainingKg: remainingLpgKg,
    gasConsumedKg,
    daysRunning,
    measuredTotalWeightKg: telemetry.measuredTotalWeightKg,
    configuredTareWeightKg: telemetry.configuredTareWeightKg,
    ratedFillKg: telemetry.ratedFillKg,
    daysEstimated: estimatedRemainingDays,
    estimatedEmptyDate,
    averageDailyConsumptionKg: avgDaily,
    dataBasisDays: telemetry.dataBasisDays,
    batteryPercent: Math.min(
      telemetry.regulator.batteryPercent,
      telemetry.sensor.batteryPercent,
      telemetry.cylinderStand.batteryPercent
    ),
    temperatureC: telemetry.temperatureC,
    wifiSignal: telemetry.regulator.connections.internet === 'Connected' ? 'Strong' : 'Offline',
    wifiRssi: telemetry.regulator.connections.internet === 'Connected' ? '-58 dBm' : 'N/A',
    isValveOpen,
    valveState: telemetry.regulator.valveState,
    cutoffCommanded: telemetry.regulator.cutoffCommanded,
    valveClosureConfirmed: telemetry.regulator.valveClosureConfirmed,
    gasFlowRate: isValveOpen ? telemetry.gasFlowRate || 0.42 : 0.0,
    isChildLockActive: telemetry.isChildLockActive,
    isValveLocked: telemetry.isValveLocked,
    isNightModeEnabled: db.nightMode.enabled,
    nightModeStart: db.nightMode.startTime,
    nightModeEnd: db.nightMode.endTime,
    status,
    healthStatus,
    healthIssues,
    connections: telemetry.regulator.connections,
    regulator: telemetry.regulator,
    sensor: telemetry.sensor,
    cylinderStand: {
      measuredTotalWeightKg: telemetry.measuredTotalWeightKg,
      configuredTareWeightKg: telemetry.configuredTareWeightKg,
      ratedFillKg: telemetry.ratedFillKg,
      remainingLpgKg,
      remainingLpgPercent,
      batteryPercent: telemetry.cylinderStand.batteryPercent,
      connectionState: telemetry.cylinderStand.connectionState,
      isOn: telemetry.cylinderStand.isOn,
      positionX: telemetry.cylinderStand.positionX ?? 0,
      positionY: telemetry.cylinderStand.positionY ?? 0,
      lastMoveDirection: telemetry.cylinderStand.lastMoveDirection ?? 'CENTER',
      lastValidReadingAt: telemetry.cylinderStand.lastValidReadingAt,
      isStale: standIsStale,
    },
    thresholds,
    lastUpdatedAt: new Date().toISOString(),
  };
}

// ============================================================================
// API Routes
// ============================================================================

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'LEAKX Smart LPG Safety Backend', timestamp: new Date().toISOString() });
});

// --- Auth & Profile ---
app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password, deliveryAddress, consumerNumber, preferredProvider } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }
  const existing = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const newUser = {
    id: `usr-${Date.now().toString(36)}`,
    name: String(name).trim(),
    email: String(email).trim(),
    phone: String(phone || '+91 98765 43210'),
    passwordHash: String(password || 'demo1234'),
    role: 'user' as const,
    language: 'English' as const,
    kitchenLabel: 'Kitchen',
    deliveryAddress: String(deliveryAddress || '42, Anna Nagar East, Chennai - 600102'),
    consumerNumber: String(consumerNumber || 'IND-88421094'),
    preferredProvider: (preferredProvider || 'Indane') as 'Indane' | 'Bharatgas' | 'HP Gas',
    emergencyContactName: 'Family Contact',
    emergencyContactPhone: '+91 98765 11223',
    familyContactPhone: '+91 98765 44556',
    notificationPrefs: { pushEnabled: true, smsEnabled: true, inAppEnabled: true },
  };
  db.users.push(newUser);
  db.auditLog.unshift({
    id: `aud-${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
    actor: newUser.email,
    action: 'USER_REGISTERED',
    result: 'OK',
    details: `New user account registered for ${newUser.name}`,
  });
  saveDb(db);
  const { passwordHash: _, ...safeUser } = newUser;
  return res.json({ success: true, user: safeUser });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = db.users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  if (password && user.passwordHash !== password) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const { passwordHash: _, ...safeUser } = user;
  return res.json({ success: true, user: safeUser, token: `lx-tok-${user.id}` });
});

app.get('/api/auth/profile', (req, res) => {
  const email = String(req.query.email || 'aadhi@email.com');
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || db.users[0];
  const { passwordHash: _, ...safeUser } = user;
  return res.json({ user: safeUser });
});

app.put('/api/auth/profile', (req, res) => {
  const { email, ...updates } = req.body || {};
  const idx = db.users.findIndex((u) => u.email.toLowerCase() === String(email || 'aadhi@email.com').toLowerCase());
  const targetIdx = idx >= 0 ? idx : 0;
  db.users[targetIdx] = {
    ...db.users[targetIdx],
    ...updates,
    role: db.users[targetIdx].role, // prevent privilege escalation
  };
  saveDb(db);
  const { passwordHash: _, ...safeUser } = db.users[targetIdx];
  return res.json({ success: true, user: safeUser });
});

// --- Devices & 5-Digit Pairing ---
app.get('/api/devices', (_req, res) => {
  return res.json({ devices: db.devices });
});

app.post('/api/devices/pair', (req, res) => {
  const { deviceId, pairingCode, deviceType } = req.body || {};
  const code = String(pairingCode || '').trim();

  if (!/^\d{5}$/.test(code) || code === '00000') {
    return res.status(400).json({
      success: false,
      error: 'Invalid pairing code. Please enter a valid 5-digit numeric device code (e.g. 48291).',
    });
  }

  let device = db.devices.find((d) => d.id === deviceId || d.type === deviceType || d.pairingCode === code);
  if (!device) {
    return res.status(404).json({ success: false, error: 'Device not found for pairing.' });
  }

  device.pairingCode = code;
  device.isPaired = true;
  device.connectionState = 'Connected';
  device.lastSeenAt = new Date().toISOString();

  db.auditLog.unshift({
    id: `aud-${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
    actor: 'User',
    action: 'DEVICE_PAIRED',
    result: 'OK',
    details: `Paired ${device.name} with 5-digit code ${code}`,
  });
  saveDb(db);
  return res.json({ success: true, device });
});

app.post('/api/devices/:id/action', (req, res) => {
  const { id } = req.params;
  const { action, newPairingCode } = req.body || {};
  const device = db.devices.find((d) => d.id === id);
  if (!device) {
    return res.status(404).json({ error: 'Device not found.' });
  }

  if (action === 'disconnect') {
    device.connectionState = 'Disconnected';
  } else if (action === 'reconnect') {
    if (!device.isPaired) {
      return res.status(400).json({ error: 'Device must be paired before reconnecting.' });
    }
    device.connectionState = 'Connected';
    device.lastSeenAt = new Date().toISOString();
  } else if (action === 'unpair') {
    device.isPaired = false;
    device.connectionState = 'Disconnected';
  } else if (action === 'replace') {
    const code = String(newPairingCode || '').trim();
    if (!/^\d{5}$/.test(code) || code === '00000') {
      return res.status(400).json({ error: 'Replacement requires a valid 5-digit pairing code.' });
    }
    device.pairingCode = code;
    device.isPaired = true;
    device.connectionState = 'Connected';
    device.lastSeenAt = new Date().toISOString();
  } else {
    return res.status(400).json({ error: 'Unsupported device action.' });
  }

  db.auditLog.unshift({
    id: `aud-${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
    actor: 'User',
    action: `DEVICE_${String(action).toUpperCase()}`,
    result: 'OK',
    details: `${device.name} (${device.id}) -> ${action}`,
  });
  saveDb(db);
  return res.json({ success: true, device });
});

// --- Telemetry & Safety Control ---
app.get('/api/telemetry', (_req, res) => {
  return res.json(computeTelemetryResponse());
});

app.post('/api/control/valve', (req, res) => {
  const { action, actor = 'User' } = req.body || {};
  const { telemetry } = db;

  let auditDetails = telemetry.regulator.lastCommandMessage || `Executed ${action}`;

  if (action === 'GAS_ON') {
    // Mandatory Safety Interlock (Section 18)
    if (telemetry.sensor.leakageDetected) {
      telemetry.regulator.lastCommandState = 'rejected';
      telemetry.regulator.lastCommandMessage = 'BLOCKED: Active gas leakage detected. Clear leakage before opening valve.';
      db.auditLog.unshift({
        id: `aud-${Date.now().toString(36)}`,
        timestamp: new Date().toISOString(),
        actor,
        action: 'GAS_ON',
        result: 'REJECTED_INTERLOCK',
        details: 'Blocked unsafe GAS_ON during active leakage condition.',
      });
      saveDb(db);
      return res.status(409).json({
        success: false,
        commandState: 'rejected',
        error: 'Safety Interlock: Gas ON blocked because an active gas leakage is detected.',
        telemetry: computeTelemetryResponse(),
      });
    }
    if (telemetry.isValveLocked) {
      telemetry.regulator.lastCommandState = 'rejected';
      telemetry.regulator.lastCommandMessage = 'BLOCKED: Valve safety lock is engaged.';
      saveDb(db);
      return res.status(409).json({
        success: false,
        commandState: 'rejected',
        error: 'Safety Interlock: Valve Lock is active. Unlock valve before turning gas ON.',
        telemetry: computeTelemetryResponse(),
      });
    }

    telemetry.regulator.valveState = 'Open';
    telemetry.regulator.gasSupplyState = 'Active';
    telemetry.regulator.cutoffCommanded = false;
    telemetry.regulator.valveClosureConfirmed = false;
    telemetry.regulator.lastCommandState = 'confirmed';
    telemetry.regulator.lastCommandMessage = 'Gas ON confirmed by Smart Gas Regulator.';
    telemetry.gasFlowRate = 0.42;
    auditDetails = telemetry.regulator.lastCommandMessage;
  } else if (action === 'GAS_OFF' || action === 'EMERGENCY_OFF') {
    telemetry.regulator.valveState = 'Closed';
    telemetry.regulator.gasSupplyState = 'Isolated';
    telemetry.regulator.cutoffCommanded = true;
    telemetry.regulator.valveClosureConfirmed = true;
    telemetry.regulator.lastCommandState = 'confirmed';
    telemetry.regulator.lastCommandMessage =
      action === 'EMERGENCY_OFF'
        ? 'EMERGENCY OFF: Gas supply isolated & physical valve closure confirmed.'
        : 'Gas OFF confirmed: Gas supply isolated.';
    telemetry.gasFlowRate = 0.0;
    if (action === 'EMERGENCY_OFF') {
      telemetry.isValveLocked = true;
    }
    auditDetails = telemetry.regulator.lastCommandMessage;
  } else if (action === 'RESTART_REGULATOR') {
    telemetry.regulator.connections.internet = 'Connected';
    telemetry.regulator.connections.bluetooth = 'Connected';
    telemetry.regulator.lastCommandState = 'confirmed';
    telemetry.regulator.lastCommandMessage = 'Smart Gas Regulator rebooted & diagnostics OK.';
    telemetry.cylinderStand.lastValidReadingAt = new Date().toISOString();
    auditDetails = telemetry.regulator.lastCommandMessage;
  } else if (action === 'TOGGLE_CHILD_LOCK') {
    telemetry.isChildLockActive = !telemetry.isChildLockActive;
    auditDetails = `Child Lock ${telemetry.isChildLockActive ? 'enabled' : 'disabled'}.`;
  } else if (action === 'TOGGLE_VALVE_LOCK') {
    telemetry.isValveLocked = !telemetry.isValveLocked;
    auditDetails = `Valve Lock ${telemetry.isValveLocked ? 'enabled' : 'disabled'}.`;
  } else if (action === 'CONFIRM_REFILL') {
    // Start a new cylinder cycle cleanly without distorting consumption history
    telemetry.measuredTotalWeightKg = Number((telemetry.configuredTareWeightKg + telemetry.ratedFillKg).toFixed(2));
    telemetry.cylinderStand.lastValidReadingAt = new Date().toISOString();
    auditDetails = `New cylinder refill confirmed. Stand weight: ${telemetry.measuredTotalWeightKg} kg (100% LPG).`;
    db.notifications.unshift({
      id: `notif-${Date.now().toString(36)}`,
      title: 'New Cylinder Cycle Started',
      message: `Cylinder replacement confirmed. Stand weight: ${telemetry.measuredTotalWeightKg} kg (100% LPG).`,
      category: 'Normal',
      categoryType: 'refill',
      categoryLabel: 'Refill',
      time: 'Just now',
      isRead: false,
      actionType: 'refill',
    });
  } else {
    return res.status(400).json({ error: 'Invalid control action.' });
  }

  db.auditLog.unshift({
    id: `aud-${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
    actor,
    action: String(action),
    result: 'CONFIRMED',
    details: auditDetails,
  });
  saveDb(db);
  return res.json({
    success: true,
    commandState: 'confirmed',
    telemetry: computeTelemetryResponse(),
  });
});

// Device Power & Cylinder Stand Positioning Controls
app.post('/api/control/device', (req, res) => {
  const { action, enabled, direction, actor = 'User' } = req.body || {};
  const { telemetry } = db;
  let details = '';

  if (action === 'STAND_POWER') {
    const nextOn = typeof enabled === 'boolean' ? enabled : !telemetry.cylinderStand.isOn;
    telemetry.cylinderStand.isOn = nextOn;
    telemetry.cylinderStand.connectionState = nextOn ? 'Connected' : 'Disconnected';
    telemetry.cylinderStand.lastValidReadingAt = new Date().toISOString();
    details = `Smart Cylinder Stand powered ${nextOn ? 'ON' : 'OFF'}.`;
  } else if (action === 'STAND_MOVE') {
    if (!telemetry.cylinderStand.isOn) {
      return res.status(409).json({
        success: false,
        error: 'Turn ON Smart Cylinder Stand power before adjusting position.',
        telemetry: computeTelemetryResponse(),
      });
    }
    const dir = String(direction || 'CENTER').toUpperCase() as 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'CENTER';
    let x = telemetry.cylinderStand.positionX ?? 0;
    let y = telemetry.cylinderStand.positionY ?? 0;
    const step = 10;
    if (dir === 'UP') y = Math.min(100, y + step);
    else if (dir === 'DOWN') y = Math.max(-100, y - step);
    else if (dir === 'RIGHT') x = Math.min(100, x + step);
    else if (dir === 'LEFT') x = Math.max(-100, x - step);
    else if (dir === 'CENTER') {
      x = 0;
      y = 0;
    } else {
      return res.status(400).json({ error: 'Invalid direction.' });
    }
    telemetry.cylinderStand.positionX = x;
    telemetry.cylinderStand.positionY = y;
    telemetry.cylinderStand.lastMoveDirection = dir;
    telemetry.cylinderStand.lastValidReadingAt = new Date().toISOString();
    details = `Cylinder Stand moved ${dir} -> Position (${x}, ${y}).`;
  } else if (action === 'SENSOR_POWER') {
    const nextOn = typeof enabled === 'boolean' ? enabled : !telemetry.sensor.isOn;
    telemetry.sensor.isOn = nextOn;
    telemetry.sensor.sensorState = nextOn
      ? telemetry.sensor.leakageDetected
        ? 'Leak Detected'
        : 'Monitoring'
      : 'Offline';
    telemetry.sensor.bluetoothStatus = nextOn ? 'Connected' : 'Disconnected';
    telemetry.regulator.connections.bluetooth = nextOn ? 'Connected' : 'Disconnected';
    details = `Bluetooth Gas Sensor turned ${nextOn ? 'ON' : 'OFF'}.`;
  } else {
    return res.status(400).json({ error: 'Invalid device control action.' });
  }

  db.auditLog.unshift({
    id: `aud-${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
    actor,
    action: String(action),
    result: 'CONFIRMED',
    details,
  });
  saveDb(db);
  return res.json({
    success: true,
    details,
    telemetry: computeTelemetryResponse(),
  });
});

// Hardware Leak Test / Clear Endpoint (for hardware verification)
app.post('/api/telemetry/leak-test', (req, res) => {
  const { active = true, severity = 'High' } = req.body || {};
  const { telemetry } = db;
  const nowStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const dateStr = new Date().toISOString().split('T')[0];

  if (active) {
    telemetry.sensor.leakageDetected = true;
    telemetry.sensor.sensorState = 'Leak Detected';
    telemetry.sensor.severity = severity;
    telemetry.sensor.ppmReading = severity === 'High' ? 1450 : severity === 'Medium' ? 680 : 280;
    telemetry.sensor.airQuality = 'Poor';
    // Hardware Sensor-to-Regulator Automatic Cut-Off
    telemetry.regulator.valveState = 'Closed';
    telemetry.regulator.gasSupplyState = 'Isolated';
    telemetry.regulator.cutoffCommanded = true;
    telemetry.regulator.valveClosureConfirmed = true;
    telemetry.regulator.lastCommandState = 'confirmed';
    telemetry.regulator.lastCommandMessage = 'Automatic leakage cut-off confirmed by Smart Gas Regulator.';
    telemetry.gasFlowRate = 0.0;
    telemetry.sensor.lastSignalToRegulator = {
      timestamp: new Date().toISOString(),
      severity,
      regulatorConfirmedCutOff: true,
    };

    db.leaks.unshift({
      id: `leak-${Date.now().toString(36)}`,
      date: dateStr,
      time: nowStr,
      duration: '0.3s cut-off',
      locationLabel: 'Kitchen',
      reportingDevice: 'Bluetooth Gas Sensor',
      severity,
      cutoffCommanded: true,
      valveClosureConfirmed: true,
      actionTaken: 'Sensor sent Bluetooth leak signal; Smart Gas Regulator isolated supply.',
      isResolved: false,
    });

    db.notifications.unshift({
      id: `notif-${Date.now().toString(36)}`,
      title: `LEAKX ALERT: ${severity} Gas Leakage`,
      message: `LEAKX ALERT: Gas leakage detected in Kitchen on ${dateStr} at ${nowStr}. Automatic cut-off: confirmed. Please keep away from the affected area and follow the safety instructions.`,
      category: 'Critical',
      categoryType: 'alerts',
      categoryLabel: 'Safety Alert',
      time: 'Just now',
      isRead: false,
      actionType: 'leak_alert',
      actionLabel: 'Emergency SOS',
      locationLabel: 'Kitchen',
      deviceSource: 'Bluetooth Gas Sensor',
      cutoffStatus: 'Confirmed',
    });
  } else {
    telemetry.sensor.leakageDetected = false;
    telemetry.sensor.sensorState = 'Monitoring';
    telemetry.sensor.severity = 'None';
    telemetry.sensor.ppmReading = 12;
    telemetry.sensor.airQuality = 'Good';
    db.leaks = db.leaks.map((l) => ({ ...l, isResolved: true }));
  }

  saveDb(db);
  return res.json({ success: true, telemetry: computeTelemetryResponse() });
});

// --- Night Mode ---
app.get('/api/night-mode', (_req, res) => {
  return res.json(db.nightMode);
});

app.put('/api/night-mode', (req, res) => {
  const { enabled, startTime, endTime, dailySchedule } = req.body || {};
  db.nightMode = {
    enabled: typeof enabled === 'boolean' ? enabled : db.nightMode.enabled,
    startTime: startTime || db.nightMode.startTime,
    endTime: endTime || db.nightMode.endTime,
    dailySchedule: typeof dailySchedule === 'boolean' ? dailySchedule : db.nightMode.dailySchedule,
  };
  saveDb(db);
  return res.json({ success: true, nightMode: db.nightMode });
});

// --- Usage & Cost Estimation (Sequenced Time-Series) ---
app.get('/api/usage', (_req, res) => {
  const perKgInr = Number((db.pricing.cylinderPriceInr / db.pricing.ratedFillKg).toFixed(2));
  const telemetry = computeTelemetryResponse();

  const weeklySeries = [
    { label: 'W1', consumedKg: 2.55, estimatedCostInr: Number((2.55 * perKgInr).toFixed(2)), sessionsCount: 14 },
    { label: 'W2', consumedKg: 2.78, estimatedCostInr: Number((2.78 * perKgInr).toFixed(2)), sessionsCount: 16 },
    { label: 'W3', consumedKg: 2.42, estimatedCostInr: Number((2.42 * perKgInr).toFixed(2)), sessionsCount: 13 },
    { label: 'W4', consumedKg: 2.66, estimatedCostInr: Number((2.66 * perKgInr).toFixed(2)), sessionsCount: 15 },
  ];

  const monthlyRawKg = [
    { month: 'Jan', consumedKg: 11.4, sessionsCount: 58 },
    { month: 'Feb', consumedKg: 10.2, sessionsCount: 52 },
    { month: 'Mar', consumedKg: 11.8, sessionsCount: 60 },
    { month: 'Apr', consumedKg: 10.9, sessionsCount: 55 },
    { month: 'May', consumedKg: 12.1, sessionsCount: 62 },
    { month: 'Jun', consumedKg: 11.0, sessionsCount: 56 },
    { month: 'Jul', consumedKg: 10.6, sessionsCount: 54 },
    { month: 'Aug', consumedKg: 11.5, sessionsCount: 58 },
    { month: 'Sep', consumedKg: 10.8, sessionsCount: 54 },
    { month: 'Oct', consumedKg: 12.4, sessionsCount: 63 },
    { month: 'Nov', consumedKg: 11.7, sessionsCount: 59 },
    { month: 'Dec', consumedKg: 10.41, sessionsCount: 58 },
  ];

  const monthlySeries = monthlyRawKg.map((m) => ({
    ...m,
    estimatedCostInr: Number((m.consumedKg * perKgInr).toFixed(2)),
  }));

  const yearlySeries = [
    { year: '2024', consumedKg: 132.5, estimatedCostInr: Number((132.5 * perKgInr).toFixed(2)) },
    { year: '2025', consumedKg: 138.2, estimatedCostInr: Number((138.2 * perKgInr).toFixed(2)) },
    { year: '2026 YTD', consumedKg: 134.81, estimatedCostInr: Number((134.81 * perKgInr).toFixed(2)) },
  ];

  const sortedSessions = [...db.sessions].sort((a, b) => b.date.localeCompare(a.date));

  return res.json({
    pricing: { ...db.pricing, perKgInr },
    sessions: sortedSessions,
    weeklySeries,
    monthlySeries,
    yearlySeries,
    summary: {
      totalConsumedThisMonthKg: 10.41,
      totalEstimatedCostThisMonthInr: Number((10.41 * perKgInr).toFixed(2)),
      avgDailyKg: telemetry.averageDailyConsumptionKg,
      remainingKg: telemetry.gasRemainingKg,
      remainingPercent: telemetry.gasRemainingPercent,
      estimatedRemainingDays: telemetry.daysEstimated,
      totalSessionsThisMonth: 58,
    },
    usageDistribution: {
      low: { percent: 35, daysCount: 11, totalKg: 2.86, estimatedCostInr: Number((2.86 * perKgInr).toFixed(2)) },
      medium: { percent: 45, daysCount: 13, totalKg: 4.68, estimatedCostInr: Number((4.68 * perKgInr).toFixed(2)) },
      high: { percent: 20, daysCount: 6, totalKg: 2.87, estimatedCostInr: Number((2.87 * perKgInr).toFixed(2)) },
    },
    trendSeries: {
      '7days': [
        { day: 1, label: 'D1', val: 310, x: 50, y: 66, estimatedCostInr: Number((0.31 * perKgInr).toFixed(2)) },
        { day: 2, label: 'D2', val: 390, x: 113, y: 50, estimatedCostInr: Number((0.39 * perKgInr).toFixed(2)) },
        { day: 3, label: 'D3', val: 340, x: 176, y: 60, estimatedCostInr: Number((0.34 * perKgInr).toFixed(2)) },
        { day: 4, label: 'D4', val: 480, x: 239, y: 34, estimatedCostInr: Number((0.48 * perKgInr).toFixed(2)) },
        { day: 5, label: 'D5', val: 360, x: 302, y: 56, estimatedCostInr: Number((0.36 * perKgInr).toFixed(2)) },
        { day: 6, label: 'D6', val: 290, x: 365, y: 70, estimatedCostInr: Number((0.29 * perKgInr).toFixed(2)) },
        { day: 7, label: 'D7', val: 410, x: 420, y: 46, estimatedCostInr: Number((0.41 * perKgInr).toFixed(2)) },
      ],
      '30days': [
        { day: 1, label: '1', val: 240, x: 40, y: 73, estimatedCostInr: Number((0.24 * perKgInr).toFixed(2)) },
        { day: 3, label: '3', val: 340, x: 66, y: 57, estimatedCostInr: Number((0.34 * perKgInr).toFixed(2)) },
        { day: 5, label: '5', val: 320, x: 92, y: 60, estimatedCostInr: Number((0.32 * perKgInr).toFixed(2)) },
        { day: 6, label: '6', val: 480, x: 118, y: 31, estimatedCostInr: Number((0.48 * perKgInr).toFixed(2)) },
        { day: 9, label: '9', val: 360, x: 144, y: 53, estimatedCostInr: Number((0.36 * perKgInr).toFixed(2)) },
        { day: 11, label: '11', val: 300, x: 170, y: 62, estimatedCostInr: Number((0.30 * perKgInr).toFixed(2)) },
        { day: 13, label: '13', val: 380, x: 196, y: 49, estimatedCostInr: Number((0.38 * perKgInr).toFixed(2)) },
        { day: 16, label: '16', val: 240, x: 222, y: 73, estimatedCostInr: Number((0.24 * perKgInr).toFixed(2)) },
        { day: 17, label: '17', val: 300, x: 248, y: 62, estimatedCostInr: Number((0.30 * perKgInr).toFixed(2)) },
        { day: 18, label: '18', val: 290, x: 274, y: 64, estimatedCostInr: Number((0.29 * perKgInr).toFixed(2)) },
        { day: 21, label: '21', val: 420, x: 300, y: 42, estimatedCostInr: Number((0.42 * perKgInr).toFixed(2)) },
        { day: 23, label: '23', val: 300, x: 326, y: 62, estimatedCostInr: Number((0.30 * perKgInr).toFixed(2)) },
        { day: 25, label: '25', val: 280, x: 352, y: 65, estimatedCostInr: Number((0.28 * perKgInr).toFixed(2)) },
        { day: 27, label: '27', val: 270, x: 378, y: 66, estimatedCostInr: Number((0.27 * perKgInr).toFixed(2)) },
        { day: 29, label: '29', val: 400, x: 404, y: 46, estimatedCostInr: Number((0.40 * perKgInr).toFixed(2)) },
        { day: 30, label: '30', val: 430, x: 430, y: 39, estimatedCostInr: Number((0.43 * perKgInr).toFixed(2)) },
      ],
      '3months': [
        { day: 1, label: 'Oct', val: 12400, x: 80, y: 42, estimatedCostInr: Number((12.4 * perKgInr).toFixed(2)) },
        { day: 2, label: 'Nov', val: 11700, x: 240, y: 50, estimatedCostInr: Number((11.7 * perKgInr).toFixed(2)) },
        { day: 3, label: 'Dec', val: 10410, x: 400, y: 62, estimatedCostInr: Number((10.41 * perKgInr).toFixed(2)) },
      ],
    },
    thresholds: db.thresholds || DEFAULT_THRESHOLDS,
    telemetry,
  });
});

app.get('/api/settings/thresholds', (_req, res) => {
  return res.json({ thresholds: db.thresholds || DEFAULT_THRESHOLDS });
});

app.put('/api/settings/thresholds', (req, res) => {
  const { lowBatteryPercent, calendarLowMaxGrams, calendarMedMaxGrams } = req.body || {};
  const next = { ...(db.thresholds || DEFAULT_THRESHOLDS) };
  if (typeof lowBatteryPercent === 'number' && lowBatteryPercent >= 10 && lowBatteryPercent <= 40) {
    next.lowBatteryPercent = Math.round(lowBatteryPercent);
  }
  if (typeof calendarLowMaxGrams === 'number' && calendarLowMaxGrams >= 100 && calendarLowMaxGrams <= 800) {
    next.calendarLowMaxGrams = Math.round(calendarLowMaxGrams);
  }
  if (typeof calendarMedMaxGrams === 'number' && calendarMedMaxGrams > next.calendarLowMaxGrams) {
    next.calendarMedMaxGrams = Math.round(calendarMedMaxGrams);
  }
  db.thresholds = next;
  saveDb(db);
  return res.json({ success: true, thresholds: db.thresholds });
});

app.put('/api/usage/pricing', (req, res) => {
  const { cylinderPriceInr, ratedFillKg } = req.body || {};
  if (typeof cylinderPriceInr === 'number' && cylinderPriceInr > 0) {
    db.pricing.cylinderPriceInr = cylinderPriceInr;
  }
  if (typeof ratedFillKg === 'number' && ratedFillKg > 0) {
    db.pricing.ratedFillKg = ratedFillKg;
  }
  saveDb(db);
  return res.json({ success: true, pricing: db.pricing });
});

// --- Smart Cylinder Refill ---
app.get('/api/refill', (_req, res) => {
  const telemetry = computeTelemetryResponse();
  const activeUser = db.users[0];
  return res.json({
    prediction: {
      remainingKg: telemetry.gasRemainingKg,
      remainingPercent: telemetry.gasRemainingPercent,
      estimatedRemainingDays: telemetry.daysEstimated,
      estimatedEmptyDate: telemetry.estimatedEmptyDate,
      dataBasisDays: telemetry.dataBasisDays,
      isEstimate: true,
    },
    providers: [
      { id: 'indane', name: 'Indane', categories: [{ name: 'Domestic 14.2 kg', priceInr: 903 }, { name: 'Commercial 19 kg', priceInr: 1768 }, { name: 'Mini 5 kg', priceInr: 342 }] },
      { id: 'bharatgas', name: 'Bharatgas', categories: [{ name: 'Domestic 14.2 kg', priceInr: 905 }, { name: 'Commercial 19 kg', priceInr: 1772 }, { name: 'Mini 5 kg', priceInr: 345 }] },
      { id: 'hpgas', name: 'HP Gas', categories: [{ name: 'Domestic 14.2 kg', priceInr: 903 }, { name: 'Commercial 19 kg', priceInr: 1765 }, { name: 'Mini 5 kg', priceInr: 340 }] },
    ],
    autoBookingEnabled: db.refill.autoBookingEnabled,
    reminderLeadDays: db.refill.reminderLeadDays,
    preferredProvider: db.refill.preferredProvider,
    preferredCategory: db.refill.preferredCategory,
    defaultConsumerNumber: activeUser?.consumerNumber || 'IND-88421094',
    defaultDeliveryAddress: activeUser?.deliveryAddress || '42, Anna Nagar East, Chennai - 600102',
    bookings: db.refill.bookings,
  });
});

app.post('/api/refill/book', (req, res) => {
  const { provider, category, priceInr, deliveryAddress, consumerNumber, isAutoBooked = false } = req.body || {};
  if (isAutoBooked && !db.refill.autoBookingEnabled) {
    return res.status(403).json({
      error: 'Automatic refill booking is disabled. Explicit user authorization is required.',
    });
  }
  if (!provider || !category || !deliveryAddress || !consumerNumber) {
    return res.status(400).json({ error: 'Provider, category, consumer number, and delivery address are required.' });
  }
  const refPrefix = provider === 'Indane' ? 'IND' : provider === 'Bharatgas' ? 'BHG' : 'HPG';
  const booking = {
    id: `ref-${Date.now().toString(36)}`,
    referenceNumber: `${refPrefix}-2026-${Math.floor(10000 + Math.random() * 89999)}`,
    provider,
    category,
    priceInr: Number(priceInr || 903),
    deliveryAddress: String(deliveryAddress).trim(),
    consumerNumber: String(consumerNumber).trim(),
    status: 'Pending Provider Confirmation' as const,
    isAutoBooked: Boolean(isAutoBooked),
    createdAt: new Date().toISOString(),
  };
  db.refill.bookings.unshift(booking);
  db.notifications.unshift({
    id: `notif-${Date.now().toString(36)}`,
    title: 'Refill Booking Submitted',
    message: `${provider} (${category}) booking ${booking.referenceNumber} submitted. Awaiting provider confirmation.`,
    category: 'Normal',
    categoryType: 'refill',
    categoryLabel: 'Refill',
    time: 'Just now',
    isRead: false,
    actionType: 'refill',
  });
  saveDb(db);
  return res.json({ success: true, booking });
});

app.post('/api/refill/bookings/:id/cancel', (req, res) => {
  const booking = db.refill.bookings.find((b) => b.id === req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Refill booking not found.' });
  }
  if (booking.status === 'Delivered') {
    return res.status(400).json({ error: 'Delivered bookings cannot be cancelled.' });
  }
  booking.status = 'Cancelled';
  saveDb(db);
  return res.json({ success: true, booking });
});

app.post('/api/refill/bookings/:id/confirm-delivery', (req, res) => {
  const booking = db.refill.bookings.find((b) => b.id === req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Refill booking not found.' });
  }
  booking.status = 'Delivered';
  db.telemetry.measuredTotalWeightKg = Number(
    (db.telemetry.configuredTareWeightKg + db.telemetry.ratedFillKg).toFixed(2)
  );
  db.telemetry.cylinderStand.lastValidReadingAt = new Date().toISOString();
  db.auditLog.unshift({
    id: `aud-${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
    actor: 'User',
    action: 'REFILL_DELIVERY_CONFIRMED',
    result: 'OK',
    details: `Booking ${booking.referenceNumber} marked delivered; new cylinder cycle started.`,
  });
  saveDb(db);
  return res.json({ success: true, booking, telemetry: computeTelemetryResponse() });
});

app.put('/api/refill/auto-booking', (req, res) => {
  const { autoBookingEnabled, reminderLeadDays, preferredProvider, preferredCategory } = req.body || {};
  if (typeof autoBookingEnabled === 'boolean') {
    db.refill.autoBookingEnabled = autoBookingEnabled;
  }
  if (typeof reminderLeadDays === 'number' && reminderLeadDays >= 1 && reminderLeadDays <= 15) {
    db.refill.reminderLeadDays = reminderLeadDays;
  }
  if (preferredProvider) db.refill.preferredProvider = preferredProvider;
  if (preferredCategory) db.refill.preferredCategory = preferredCategory;
  saveDb(db);
  return res.json({
    success: true,
    autoBookingEnabled: db.refill.autoBookingEnabled,
    reminderLeadDays: db.refill.reminderLeadDays,
  });
});

// --- Notifications & Leaks ---
app.get('/api/notifications', (_req, res) => {
  return res.json({
    notifications: db.notifications,
    unreadCount: db.notifications.filter((n) => !n.isRead).length,
  });
});

app.post('/api/notifications/:id/read', (req, res) => {
  const { id } = req.params;
  db.notifications = db.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n));
  saveDb(db);
  return res.json({ success: true });
});

app.post('/api/notifications/read-all', (_req, res) => {
  db.notifications = db.notifications.map((n) => ({ ...n, isRead: true }));
  saveDb(db);
  return res.json({ success: true });
});

app.get('/api/leaks', (_req, res) => {
  return res.json({ leaks: db.leaks });
});

// --- Support & Emergency ---
app.get('/api/support', (_req, res) => {
  return res.json({ tickets: db.supportTickets });
});

app.post('/api/support/tickets', (req, res) => {
  const { type, subject, description, preferredDate } = req.body || {};
  if (!subject || !description) {
    return res.status(400).json({ error: 'Subject and description are required.' });
  }
  const ticket = {
    id: `tkt-${Date.now().toString(36)}`,
    type: type || 'Technical Feedback',
    subject,
    description,
    preferredDate,
    status: 'Submitted' as const,
    createdAt: new Date().toISOString(),
  };
  db.supportTickets.unshift(ticket);
  saveDb(db);
  return res.json({ success: true, ticket });
});

app.post('/api/emergency/log', (req, res) => {
  const { action, details } = req.body || {};
  db.auditLog.unshift({
    id: `aud-${Date.now().toString(36)}`,
    timestamp: new Date().toISOString(),
    actor: 'User (SOS)',
    action: String(action || 'EMERGENCY_SOS'),
    result: 'LOGGED',
    details: String(details || 'Emergency SOS action triggered'),
  });
  saveDb(db);
  return res.json({ success: true });
});

// --- Manager Access & Management (Role-Based) ---
app.get('/api/manager/overview', (req, res) => {
  const role = String(req.headers['x-leakx-role'] || req.query.role || 'user');
  if (role !== 'manager') {
    return res.status(403).json({ error: 'Manager role required to access operations console.' });
  }
  const perKgInr = Number((db.pricing.cylinderPriceInr / db.pricing.ratedFillKg).toFixed(2));
  const telemetry = computeTelemetryResponse();
  const emergencyEvents = db.auditLog
    .filter((e) => e.action.includes('EMERGENCY') || e.action.includes('SOS'))
    .slice(0, 10)
    .map(({ id, timestamp, actor, action, details }) => ({ id, timestamp, actor, action, details }));

  return res.json({
    users: db.users.map(({ passwordHash: _, ...u }) => u),
    devices: db.devices,
    telemetry,
    leaks: db.leaks,
    supportTickets: db.supportTickets,
    bookings: db.refill.bookings,
    consumptionSummary: {
      monthKg: 10.41,
      yearTotalKg: 134.81,
      avgDailyKg: telemetry.averageDailyConsumptionKg,
      estimatedCostInr: Number((10.41 * perKgInr).toFixed(2)),
      peakMonth: 'Oct (12.4 kg)',
      sessionsCount: 58,
    },
    emergencyEvents,
    auditLog: db.auditLog.slice(0, 30),
  });
});

// ============================================================================
// Vite / Static Server Setup
// ============================================================================
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = fs.existsSync(path.resolve(__dirname, 'dist'))
      ? path.resolve(__dirname, 'dist')
      : path.resolve(process.cwd(), 'dist');

    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        const indexPath = path.resolve(distPath, 'index.html');
        if (fs.existsSync(indexPath)) {
          res.sendFile(indexPath);
        } else {
          res.status(200).send('LEAKX Application is compiling or starting up.');
        }
      });
    } else {
      console.warn(`Production dist folder not found at ${distPath}. Please run npm run build.`);
      app.get('*', (_req, res) => {
        res.status(200).send('LEAKX Application starting up.');
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LEAKX Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
