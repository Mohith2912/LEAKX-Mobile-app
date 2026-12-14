import {
  AppThresholds,
  DeviceStatus,
  GasSession,
  HardwareDevice,
  LeakIncident,
  NotificationItem,
  RefillBooking,
  SupportTicket,
  UserProfile,
} from '../types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const leakxApi = {
  // Auth & Profile
  register: (payload: {
    name: string;
    email: string;
    phone?: string;
    password?: string;
    deliveryAddress?: string;
    consumerNumber?: string;
    preferredProvider?: string;
  }) => request<{ success: boolean; user: UserProfile }>('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  login: (payload: { email: string; password?: string }) =>
    request<{ success: boolean; user: UserProfile; token: string }>('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  getProfile: (email?: string) =>
    request<{ user: UserProfile }>(`/api/auth/profile${email ? `?email=${encodeURIComponent(email)}` : ''}`),

  updateProfile: (payload: Partial<UserProfile> & { email?: string }) =>
    request<{ success: boolean; user: UserProfile }>('/api/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Devices & 5-digit pairing
  getDevices: () => request<{ devices: HardwareDevice[] }>('/api/devices'),

  pairDevice: (payload: { deviceId?: string; deviceType?: 'regulator' | 'sensor' | 'stand'; pairingCode: string }) =>
    request<{ success: boolean; device: HardwareDevice }>('/api/devices/pair', { method: 'POST', body: JSON.stringify(payload) }),

  deviceAction: (id: string, action: 'disconnect' | 'reconnect' | 'unpair' | 'replace', newPairingCode?: string) =>
    request<{ success: boolean; device: HardwareDevice }>(`/api/devices/${id}/action`, {
      method: 'POST',
      body: JSON.stringify({ action, newPairingCode }),
    }),

  // Telemetry & Valve Control
  getTelemetry: () => request<DeviceStatus>('/api/telemetry'),

  controlValve: (action: 'GAS_ON' | 'GAS_OFF' | 'EMERGENCY_OFF' | 'RESTART_REGULATOR' | 'TOGGLE_CHILD_LOCK' | 'TOGGLE_VALVE_LOCK' | 'CONFIRM_REFILL', actor = 'User') =>
    request<{ success: boolean; commandState: string; telemetry: DeviceStatus }>('/api/control/valve', {
      method: 'POST',
      body: JSON.stringify({ action, actor }),
    }),

  controlDevice: (payload: {
    action: 'STAND_POWER' | 'STAND_MOVE' | 'SENSOR_POWER';
    enabled?: boolean;
    direction?: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'CENTER';
    actor?: string;
  }) =>
    request<{ success: boolean; details?: string; telemetry: DeviceStatus }>('/api/control/device', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  triggerLeakTest: (active: boolean, severity: 'Low' | 'Medium' | 'High' = 'High') =>
    request<{ success: boolean; telemetry: DeviceStatus }>('/api/telemetry/leak-test', {
      method: 'POST',
      body: JSON.stringify({ active, severity }),
    }),

  // Night Mode
  getNightMode: () => request<{ enabled: boolean; startTime: string; endTime: string; dailySchedule: boolean }>('/api/night-mode'),

  updateNightMode: (payload: { enabled?: boolean; startTime?: string; endTime?: string; dailySchedule?: boolean }) =>
    request<{ success: boolean; nightMode: { enabled: boolean; startTime: string; endTime: string; dailySchedule: boolean } }>('/api/night-mode', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Usage & Pricing
  getUsage: () =>
    request<{
      pricing: { cylinderPriceInr: number; ratedFillKg: number; perKgInr: number };
      sessions: GasSession[];
      weeklySeries: Array<{ label: string; consumedKg: number; estimatedCostInr: number; sessionsCount: number }>;
      monthlySeries: Array<{ month: string; consumedKg: number; estimatedCostInr: number; sessionsCount: number }>;
      yearlySeries: Array<{ year: string; consumedKg: number; estimatedCostInr: number }>;
      summary: {
        totalConsumedThisMonthKg: number;
        totalEstimatedCostThisMonthInr: number;
        avgDailyKg: number;
        remainingKg: number;
        remainingPercent: number;
        estimatedRemainingDays: number | null;
        totalSessionsThisMonth: number;
      };
      usageDistribution: {
        low: { percent: number; daysCount: number; totalKg: number; estimatedCostInr: number };
        medium: { percent: number; daysCount: number; totalKg: number; estimatedCostInr: number };
        high: { percent: number; daysCount: number; totalKg: number; estimatedCostInr: number };
      };
      trendSeries: Record<
        '7days' | '30days' | '3months',
        Array<{ day: number; label: string; val: number; x: number; y: number; estimatedCostInr: number }>
      >;
      thresholds?: AppThresholds;
      telemetry: DeviceStatus;
    }>('/api/usage'),

  getThresholds: () => request<{ thresholds: AppThresholds }>('/api/settings/thresholds'),

  updateThresholds: (payload: Partial<AppThresholds>) =>
    request<{ success: boolean; thresholds: AppThresholds }>('/api/settings/thresholds', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updatePricing: (cylinderPriceInr: number, ratedFillKg?: number) =>
    request<{ success: boolean; pricing: { cylinderPriceInr: number; ratedFillKg: number } }>('/api/usage/pricing', {
      method: 'PUT',
      body: JSON.stringify({ cylinderPriceInr, ratedFillKg }),
    }),

  // Refill
  getRefill: () =>
    request<{
      prediction: {
        remainingKg: number;
        remainingPercent: number;
        estimatedRemainingDays: number | null;
        estimatedEmptyDate: string | null;
        dataBasisDays: number;
        isEstimate: boolean;
      };
      providers: Array<{
        id: string;
        name: 'Indane' | 'Bharatgas' | 'HP Gas';
        categories: Array<{ name: 'Domestic 14.2 kg' | 'Commercial 19 kg' | 'Mini 5 kg'; priceInr: number }>;
      }>;
      autoBookingEnabled: boolean;
      reminderLeadDays: number;
      preferredProvider: 'Indane' | 'Bharatgas' | 'HP Gas';
      preferredCategory: 'Domestic 14.2 kg' | 'Commercial 19 kg' | 'Mini 5 kg';
      defaultConsumerNumber?: string;
      defaultDeliveryAddress?: string;
      bookings: RefillBooking[];
    }>('/api/refill'),

  bookRefill: (payload: {
    provider: 'Indane' | 'Bharatgas' | 'HP Gas';
    category: 'Domestic 14.2 kg' | 'Commercial 19 kg' | 'Mini 5 kg';
    priceInr: number;
    deliveryAddress: string;
    consumerNumber: string;
    isAutoBooked?: boolean;
  }) => request<{ success: boolean; booking: RefillBooking }>('/api/refill/book', { method: 'POST', body: JSON.stringify(payload) }),

  cancelRefillBooking: (id: string) =>
    request<{ success: boolean; booking: RefillBooking }>(`/api/refill/bookings/${id}/cancel`, { method: 'POST' }),

  confirmRefillDelivery: (id: string) =>
    request<{ success: boolean; booking: RefillBooking; telemetry: DeviceStatus }>(`/api/refill/bookings/${id}/confirm-delivery`, { method: 'POST' }),

  updateAutoBooking: (payload: {
    autoBookingEnabled?: boolean;
    reminderLeadDays?: number;
    preferredProvider?: string;
    preferredCategory?: string;
  }) => request<{ success: boolean; autoBookingEnabled: boolean; reminderLeadDays: number }>('/api/refill/auto-booking', {
    method: 'PUT',
    body: JSON.stringify(payload),
  }),

  // Notifications & Leaks
  getNotifications: () => request<{ notifications: NotificationItem[]; unreadCount: number }>('/api/notifications'),
  markNotificationRead: (id: string) => request<{ success: boolean }>(`/api/notifications/${id}/read`, { method: 'POST' }),
  markAllNotificationsRead: () => request<{ success: boolean }>('/api/notifications/read-all', { method: 'POST' }),
  getLeaks: () => request<{ leaks: LeakIncident[] }>('/api/leaks'),

  // Support & Emergency
  getSupportTickets: () => request<{ tickets: SupportTicket[] }>('/api/support'),
  createSupportTicket: (payload: {
    type: SupportTicket['type'];
    subject: string;
    description: string;
    preferredDate?: string;
  }) => request<{ success: boolean; ticket: SupportTicket }>('/api/support/tickets', { method: 'POST', body: JSON.stringify(payload) }),

  logEmergency: (action: string, details: string) =>
    request<{ success: boolean }>('/api/emergency/log', { method: 'POST', body: JSON.stringify({ action, details }) }),

  // Manager
  getManagerOverview: (role: 'user' | 'manager') =>
    request<{
      users: UserProfile[];
      devices: HardwareDevice[];
      telemetry: DeviceStatus;
      leaks: LeakIncident[];
      supportTickets: SupportTicket[];
      bookings: RefillBooking[];
      consumptionSummary?: {
        monthKg: number;
        yearTotalKg: number;
        avgDailyKg: number;
        estimatedCostInr: number;
        peakMonth: string;
        sessionsCount: number;
      };
      emergencyEvents?: Array<{ id: string; timestamp: string; actor: string; action: string; details: string }>;
      auditLog: Array<{ id: string; timestamp: string; actor: string; action: string; result: string; details: string }>;
    }>('/api/manager/overview', {
      headers: { 'x-leakx-role': role },
    }),
};
