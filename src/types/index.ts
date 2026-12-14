export type Screen =
  | 'splash'
  | 'welcome'
  | 'onboarding'
  | 'create-account'
  | 'login'
  | 'google-signin'
  | 'forgot-password'
  | 'verify-otp'
  | 'create-new-password'
  | 'biometric-login'
  | 'app-permissions'
  | 'device-scanning'
  | 'device-pairing'
  | 'wifi-setup'
  | 'device-paired'
  | 'account-created'
  | 'dashboard'
  | 'remote-control'
  | 'bluetooth-sensor'
  | 'cylinder-refill'
  | 'emergency'
  | 'night-mode'
  | 'usage'
  | 'usage-monthly-breakdown'
  | 'usage-distribution-detail'
  | 'usage-detailed-report'
  | 'day-usage-detail'
  | 'session-detail'
  | 'analytics'
  | 'reports'
  | 'leak-history'
  | 'support'
  | 'notifications'
  | 'profile'
  | 'settings'
  | 'manager-dashboard';

export type MainTab = 'home' | 'usage' | 'analytics' | 'refill' | 'profile';

export type ConnectionState = 'Connected' | 'Disconnected' | 'Unavailable';

export interface CommunicationStatus {
  internet: ConnectionState;
  bluetooth: ConnectionState;
  simGsm: ConnectionState;
  smsDeliveryStatus?: 'Confirmed' | 'Pending' | 'Unavailable';
}

export type HardwareDeviceType = 'regulator' | 'sensor' | 'stand';

export interface HardwareDevice {
  id: string;
  type: HardwareDeviceType;
  name: string;
  pairingCode: string; // 5-digit code
  isPaired: boolean;
  connectionState: ConnectionState;
  batteryPercent: number | null;
  lastSeenAt: string;
  firmwareVersion: string;
  locationLabel: string;
}

export type ValveCommandState = 'idle' | 'pending' | 'confirmed' | 'failed' | 'timed-out' | 'rejected';

export interface RegulatorTelemetry {
  valveState: 'Open' | 'Closed' | 'Unknown';
  gasSupplyState: 'Active' | 'Isolated' | 'Unknown';
  cutoffCommanded: boolean;
  valveClosureConfirmed: boolean;
  batteryPercent: number;
  connections: CommunicationStatus;
  lastCommandState: ValveCommandState;
  lastCommandMessage?: string;
}

export interface SensorTelemetry {
  sensorState: 'Monitoring' | 'Leak Detected' | 'Offline';
  leakageDetected: boolean;
  severity: 'None' | 'Low' | 'Medium' | 'High';
  ppmReading: number | null;
  airQuality: 'Good' | 'Normal' | 'Poor' | 'Unknown';
  batteryPercent: number;
  bluetoothStatus: ConnectionState;
  internetStatus?: ConnectionState;
  simGsmStatus?: ConnectionState;
  isOn: boolean;
  lastSignalToRegulator?: {
    timestamp: string;
    severity: 'Low' | 'Medium' | 'High';
    regulatorConfirmedCutOff: boolean;
  } | null;
}

export interface CylinderStandTelemetry {
  measuredTotalWeightKg: number | null;
  configuredTareWeightKg: number;
  ratedFillKg: number;
  remainingLpgKg: number | null;
  remainingLpgPercent: number | null;
  batteryPercent: number;
  connectionState: ConnectionState;
  isOn: boolean;
  positionX?: number;
  positionY?: number;
  lastMoveDirection?: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'CENTER';
  lastValidReadingAt: string | null;
  isStale: boolean;
}

export interface AppThresholds {
  lowBatteryPercent: number;
  calendarLowMaxGrams: number;
  calendarMedMaxGrams: number;
}

export interface DeviceStatus {
  gasRemainingPercent: number;
  gasRemainingKg: number;
  gasConsumedKg?: number;
  daysRunning?: number;
  measuredTotalWeightKg: number;
  configuredTareWeightKg: number;
  ratedFillKg: number;
  daysEstimated: number | null;
  estimatedEmptyDate: string | null;
  averageDailyConsumptionKg: number;
  batteryPercent: number;
  temperatureC: number;
  wifiSignal: string;
  wifiRssi: string;
  isValveOpen: boolean;
  valveState: 'Open' | 'Closed' | 'Unknown';
  cutoffCommanded: boolean;
  valveClosureConfirmed: boolean;
  gasFlowRate: number; // kg/hr
  isChildLockActive: boolean;
  isValveLocked: boolean;
  isNightModeEnabled: boolean;
  nightModeStart: string; // e.g. "9:00 PM"
  nightModeEnd: string; // e.g. "6:00 AM"
  status: 'Normal' | 'Warning' | 'Critical';
  healthStatus?: 'Normal' | 'Abnormal';
  healthIssues?: string[];
  connections: CommunicationStatus;
  regulator: RegulatorTelemetry;
  sensor: SensorTelemetry;
  cylinderStand: CylinderStandTelemetry;
  thresholds?: AppThresholds;
  lastUpdatedAt: string;
}

export interface GasSession {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  durationMinutes: number;
  estimatedConsumedKg: number;
  estimatedCostInr: number;
  valveOpenConfirmed: boolean;
  valveCloseConfirmed: boolean;
}

export type LpgProviderId = 'indane' | 'bharatgas' | 'hpgas';

export interface RefillBooking {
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
}

export type NotificationCategoryType =
  | 'all'
  | 'alerts'
  | 'refill'
  | 'maintenance'
  | 'usage'
  | 'device';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'Critical' | 'Urgent' | 'Important' | 'Normal' | 'Info';
  categoryType?: NotificationCategoryType;
  categoryLabel?: string;
  time: string;
  isRead: boolean;
  actionType?: 'leak_alert' | 'refill' | 'battery' | 'connectivity' | 'night_mode' | 'usage';
  actionLabel?: string;
  locationLabel?: string;
  deviceSource?: string;
  cutoffStatus?: 'Confirmed' | 'Commanded' | 'Confirmation Unavailable';
}

export interface LeakIncident {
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
}

export interface SupportTicket {
  id: string;
  type: 'Service Booking' | 'Technician Support' | 'Technical Feedback' | 'General Support';
  subject: string;
  description: string;
  preferredDate?: string;
  status: 'Submitted' | 'Assigned' | 'In Progress' | 'Resolved';
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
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
}
